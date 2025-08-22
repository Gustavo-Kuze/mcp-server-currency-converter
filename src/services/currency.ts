// Types for Brasil API response
export interface Cotacao {
  paridade_compra: number;
  paridade_venda: number;
  cotacao_compra: number;
  cotacao_venda: number;
  data_hora_cotacao: string;
  tipo_boletim: string;
}

export interface ExchangeRateResponse {
  cotacoes: Cotacao[];
  moeda: string;
  data: string;
}

export interface GetExchangeRateResult {
  success: boolean;
  data?: {
    currency: string;
    date: string;
    buyRate: number;
    sellRate: number;
    rateType: string;
    time: string;
    message: string;
  };
  error?: string;
}

export interface ConvertCurrencyResult {
  success: boolean;
  data?: {
    originalAmount: number;
    convertedAmount: number;
    currency: string;
    date: string;
    direction: string;
    explanation: string;
    rateDetails: {
      buyRate: number;
      sellRate: number;
      rateType: string;
      time: string;
    };
    message: string;
  };
  error?: string;
}

async function brasilApiRequest<T>(path: string): Promise<T | null> {
  const BASE_URL = "https://brasilapi.com.br/api";
  const headers = {
    Accept: "application/json",
    "User-Agent": "Deno-Brasil-API-MCP/1.0.0",
  };

  try {
    const response = await fetch(`${BASE_URL}${path}`, { headers });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error("Error making request:", error);
    return null;
  }
}

export async function getExchangeRateAtDate(
  currency: string,
  date: string
): Promise<GetExchangeRateResult> {
  const exchangeRateData = await brasilApiRequest<ExchangeRateResponse>(
    `/cambio/v1/cotacao/${currency}/${date}`,
  );

  if (!exchangeRateData || !exchangeRateData.cotacoes.length) {
    return {
      success: false,
      error: "Failed to retrieve exchange rate or no quotations available for this date"
    };
  }

  // Try to find PTAX closing rate first, otherwise use the last available rate
  const ptaxRate = exchangeRateData.cotacoes.find(
    (cotacao) => cotacao.tipo_boletim === "FECHAMENTO PTAX"
  );
  const selectedRate = ptaxRate || exchangeRateData.cotacoes[exchangeRateData.cotacoes.length - 1];

  const buyRate = selectedRate.cotacao_compra;
  const sellRate = selectedRate.cotacao_venda;
  
  const message = `Exchange rates for ${currency} on ${date}:
• Buy rate (cotação compra): R$ ${buyRate}
• Sell rate (cotação venda): R$ ${sellRate}
• Rate type: ${selectedRate.tipo_boletim}
• Time: ${selectedRate.data_hora_cotacao}

Note: Buy rate is what banks pay when buying ${currency} from you.
Sell rate is what you pay when buying ${currency} from banks.`;

  return {
    success: true,
    data: {
      currency,
      date,
      buyRate,
      sellRate,
      rateType: selectedRate.tipo_boletim,
      time: selectedRate.data_hora_cotacao,
      message
    }
  };
}

export async function convertCurrencyAtDate(
  amount: number,
  currency: string,
  date: string,
  direction: "to_brl" | "from_brl"
): Promise<ConvertCurrencyResult> {
  const exchangeRateData = await brasilApiRequest<ExchangeRateResponse>(
    `/cambio/v1/cotacao/${currency}/${date}`,
  );

  if (!exchangeRateData || !exchangeRateData.cotacoes.length) {
    return {
      success: false,
      error: "Failed to retrieve exchange rate or no quotations available for this date"
    };
  }

  // Try to find PTAX closing rate first, otherwise use the last available rate
  const ptaxRate = exchangeRateData.cotacoes.find(
    (cotacao) => cotacao.tipo_boletim === "FECHAMENTO PTAX"
  );
  const selectedRate = ptaxRate || exchangeRateData.cotacoes[exchangeRateData.cotacoes.length - 1];

  let convertedAmount: number;
  let explanation: string;

  if (direction === "to_brl") {
    // Converting foreign currency to BRL - use sell rate (what you pay when buying BRL)
    convertedAmount = amount * selectedRate.cotacao_venda;
    explanation = `${amount} ${currency} × R$ ${selectedRate.cotacao_venda} (sell rate) = R$ ${convertedAmount.toFixed(2)}`;
  } else {
    // Converting BRL to foreign currency - use buy rate (what banks pay when buying foreign currency)
    convertedAmount = amount / selectedRate.cotacao_compra;
    explanation = `R$ ${amount} ÷ R$ ${selectedRate.cotacao_compra} (buy rate) = ${convertedAmount.toFixed(4)} ${currency}`;
  }

  const message = `Currency conversion for ${date}:

${explanation}

Rate details:
• Buy rate: R$ ${selectedRate.cotacao_compra}
• Sell rate: R$ ${selectedRate.cotacao_venda}
• Rate type: ${selectedRate.tipo_boletim}
• Time: ${selectedRate.data_hora_cotacao}

Note: Buy rate is used when converting BRL to ${currency}.
Sell rate is used when converting ${currency} to BRL.`;

  return {
    success: true,
    data: {
      originalAmount: amount,
      convertedAmount,
      currency,
      date,
      direction,
      explanation,
      rateDetails: {
        buyRate: selectedRate.cotacao_compra,
        sellRate: selectedRate.cotacao_venda,
        rateType: selectedRate.tipo_boletim,
        time: selectedRate.data_hora_cotacao
      },
      message
    }
  };
}
