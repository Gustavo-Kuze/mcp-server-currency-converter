import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getExchangeRateAtDate, convertCurrencyAtDate } from "./services/currency.ts";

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
    const result = await getExchangeRateAtDate(currency, date);
    
    if (!result.success) {
      return {
        content: [
          {
            type: "text",
            text: result.error || "Failed to retrieve exchange rate",
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: result.data!.message,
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
    const result = await convertCurrencyAtDate(amount, currency, date, direction);
    
    if (!result.success) {
      return {
        content: [
          {
            type: "text",
            text: result.error || "Failed to convert currency",
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: result.data!.message,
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

