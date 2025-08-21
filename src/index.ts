import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Types for Brasil API response
interface Cotacao {
  paridade_compra: number;
  paridade_venda: number;
  cotacao_compra: number;
  cotacao_venda: number;
  data_hora_cotacao: string;
  tipo_boletim: string;
}

interface ExchangeRateResponse {
  cotacoes: Cotacao[];
  moeda: string;
  data: string;
}

async function brasilApiRequest<T>(path: string): Promise<T | null> {
  const BASE_URL = "https://brasilapi.com.br/api";
  const headers = {
    Accept: "application/json",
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

// Create server instance
const server = new McpServer({
  name: "conversor-moeda-mcp",
  version: "1.0.0",
  capabilities: {
    resources: {},
    tools: {},
  },
});

server.tool(
  "get_exchange_rate_at_date",
  "Get currency exchange rate at a specific date",
  {
    currency: z.string().describe("Currency code (e.g. USD, EUR)"),
    date: z.string().describe("Date in YYYY-MM-DD format"),
  },
  async ({ currency, date }) => {
    const exchangeRateData = await brasilApiRequest<ExchangeRateResponse>(
      `/cambio/v1/cotacao/${currency}/${date}`,
    );

    if (!exchangeRateData || !exchangeRateData.cotacoes.length) {
      return {
        content: [
          {
            type: "text",
            text: "Failed to retrieve exchange rate or no quotations available for this date",
          },
        ],
      };
    }

    // Try to find PTAX closing rate first, otherwise use the last available rate
    const ptaxRate = exchangeRateData.cotacoes.find(
      (cotacao) => cotacao.tipo_boletim === "FECHAMENTO PTAX"
    );
    const selectedRate = ptaxRate || exchangeRateData.cotacoes[exchangeRateData.cotacoes.length - 1];

    const buyRate = selectedRate.cotacao_compra;
    const sellRate = selectedRate.cotacao_venda;
    
    return {
      content: [
        {
          type: "text",
          text: `Exchange rates for ${currency} on ${date}:
• Buy rate (cotação compra): R$ ${buyRate}
• Sell rate (cotação venda): R$ ${sellRate}
• Rate type: ${selectedRate.tipo_boletim}
• Time: ${selectedRate.data_hora_cotacao}

Note: Buy rate is what banks pay when buying ${currency} from you.
Sell rate is what you pay when buying ${currency} from banks.`,
        },
      ],
    };
  },
);

server.tool(
  "convert_currency_at_date",
  "Convert an amount from one currency to BRL (Brazilian Real) or from BRL to another currency at a specific date",
  {
    amount: z.number().describe("Amount to convert"),
    currency: z.string().describe("Currency code (e.g. USD, EUR) - the foreign currency"),
    date: z.string().describe("Date in YYYY-MM-DD format"),
    direction: z.enum(["to_brl", "from_brl"]).describe("Direction: 'to_brl' converts foreign currency to BRL, 'from_brl' converts BRL to foreign currency"),
  },
  async ({ amount, currency, date, direction }) => {
    const exchangeRateData = await brasilApiRequest<ExchangeRateResponse>(
      `/cambio/v1/cotacao/${currency}/${date}`,
    );

    if (!exchangeRateData || !exchangeRateData.cotacoes.length) {
      return {
        content: [
          {
            type: "text",
            text: "Failed to retrieve exchange rate or no quotations available for this date",
          },
        ],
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

    return {
      content: [
        {
          type: "text",
          text: `Currency conversion for ${date}:

${explanation}

Rate details:
• Buy rate: R$ ${selectedRate.cotacao_compra}
• Sell rate: R$ ${selectedRate.cotacao_venda}
• Rate type: ${selectedRate.tipo_boletim}
• Time: ${selectedRate.data_hora_cotacao}

Note: Buy rate is used when converting BRL to ${currency}.
Sell rate is used when converting ${currency} to BRL.`,
        },
      ],
    };
  },
);

// Start the server
const transport = new StdioServerTransport();
server.connect(transport).catch((error) => {
  console.error("Failed to start server:", error);
});

