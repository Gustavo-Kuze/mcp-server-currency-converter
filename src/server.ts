import { Hono } from "@hono/hono";
import { swaggerUI } from "@hono/swagger-ui";
import { cors } from "@hono/hono/cors";
import { logger } from "@hono/hono/logger";
import { prettyJSON } from "@hono/hono/pretty-json";
import swaggerSpec from "./swagger.ts";
import { getExchangeRateAtDate, convertCurrencyAtDate } from "./services/currency.ts";

const app = new Hono();

// Middleware
app.use("*", cors());
app.use("*", logger());
app.use("*", prettyJSON());

// Swagger Documentation
app.get("/api-docs", swaggerUI({ url: "/swagger.json" }));

// Swagger JSON endpoint
app.get("/swagger.json", (c) => {
  return c.json(swaggerSpec);
});

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ 
    status: "OK", 
    message: "Brasil API MCP Server is running" 
  });
});

// Get exchange rate at specific date
app.post("/api/get-exchange-rate-at-date", async (c) => {
  try {
    const body = await c.req.json();
    const { currency, date } = body;

    // Validate input
    if (!currency || !date) {
      return c.json({
        success: false,
        error: "Missing required fields: currency and date are required"
      }, 400);
    }

    if (typeof currency !== "string" || typeof date !== "string") {
      return c.json({
        success: false,
        error: "Invalid field types: currency and date must be strings"
      }, 400);
    }

    // Date validation (basic YYYY-MM-DD format check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return c.json({
        success: false,
        error: "Invalid date format. Use YYYY-MM-DD format"
      }, 400);
    }

    const result = await getExchangeRateAtDate(currency.toUpperCase(), date);
    
    if (!result.success) {
      return c.json(result, 404);
    }

    return c.json(result);
  } catch (error) {
    console.error("Error in get-exchange-rate-at-date:", error);
    return c.json({
      success: false,
      error: "Internal server error"
    }, 500);
  }
});

// Convert currency at specific date
app.post("/api/convert-currency-at-date", async (c) => {
  try {
    const body = await c.req.json();
    const { amount, currency, date, direction } = body;

    // Validate input
    if (amount === undefined || !currency || !date || !direction) {
      return c.json({
        success: false,
        error: "Missing required fields: amount, currency, date, and direction are required"
      }, 400);
    }

    if (typeof amount !== "number" || typeof currency !== "string" || typeof date !== "string" || typeof direction !== "string") {
      return c.json({
        success: false,
        error: "Invalid field types: amount must be number, currency, date, and direction must be strings"
      }, 400);
    }

    if (amount <= 0) {
      return c.json({
        success: false,
        error: "Amount must be greater than 0"
      }, 400);
    }

    // Date validation (basic YYYY-MM-DD format check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return c.json({
        success: false,
        error: "Invalid date format. Use YYYY-MM-DD format"
      }, 400);
    }

    // Direction validation
    if (direction !== "to_brl" && direction !== "from_brl") {
      return c.json({
        success: false,
        error: "Invalid direction. Must be 'to_brl' or 'from_brl'"
      }, 400);
    }

    const result = await convertCurrencyAtDate(
      amount,
      currency.toUpperCase(),
      date,
      direction as "to_brl" | "from_brl"
    );
    
    if (!result.success) {
      return c.json(result, 404);
    }

    return c.json(result);
  } catch (error) {
    console.error("Error in convert-currency-at-date:", error);
    return c.json({
      success: false,
      error: "Internal server error"
    }, 500);
  }
});

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    error: "Endpoint not found"
  }, 404);
});

// Error handler
app.onError((error, c) => {
  console.error("Unhandled error:", error);
  return c.json({
    success: false,
    error: "Internal server error"
  }, 500);
});

const PORT = Number(Deno.env.get("PORT")) || 3000;

console.log(`🚀 Brasil API MCP Server running on port ${PORT}`);
console.log(`📖 Health check: http://localhost:${PORT}/health`);
console.log(`📚 Swagger docs: http://localhost:${PORT}/api-docs`);
console.log(`💱 Get exchange rate: POST http://localhost:${PORT}/api/get-exchange-rate-at-date`);
console.log(`🔄 Convert currency: POST http://localhost:${PORT}/api/convert-currency-at-date`);

Deno.serve({ port: PORT }, app.fetch);
