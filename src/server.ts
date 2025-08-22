import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import { getExchangeRateAtDate, convertCurrencyAtDate } from "./services/currency.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Brasil API MCP - Currency Converter API',
  swaggerOptions: {
    persistAuthorization: true,
  },
}));

// Swagger JSON endpoint
app.get('/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Brasil API MCP Server is running" });
});

// Get exchange rate at specific date
app.post("/api/get-exchange-rate-at-date", async (req, res) => {
  try {
    const { currency, date } = req.body;

    // Validate input
    if (!currency || !date) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: currency and date are required"
      });
    }

    if (typeof currency !== "string" || typeof date !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid field types: currency and date must be strings"
      });
    }

    // Date validation (basic YYYY-MM-DD format check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        error: "Invalid date format. Use YYYY-MM-DD format"
      });
    }

    const result = await getExchangeRateAtDate(currency.toUpperCase(), date);
    
    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error("Error in get-exchange-rate-at-date:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// Convert currency at specific date
app.post("/api/convert-currency-at-date", async (req, res) => {
  try {
    const { amount, currency, date, direction } = req.body;

    // Validate input
    if (amount === undefined || !currency || !date || !direction) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: amount, currency, date, and direction are required"
      });
    }

    if (typeof amount !== "number" || typeof currency !== "string" || typeof date !== "string" || typeof direction !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid field types: amount must be number, currency, date, and direction must be strings"
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        error: "Amount must be greater than 0"
      });
    }

    // Date validation (basic YYYY-MM-DD format check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        error: "Invalid date format. Use YYYY-MM-DD format"
      });
    }

    // Direction validation
    if (direction !== "to_brl" && direction !== "from_brl") {
      return res.status(400).json({
        success: false,
        error: "Invalid direction. Must be 'to_brl' or 'from_brl'"
      });
    }

    const result = await convertCurrencyAtDate(
      amount,
      currency.toUpperCase(),
      date,
      direction as "to_brl" | "from_brl"
    );
    
    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error("Error in convert-currency-at-date:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found"
  });
});

// Error handler
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled error:", error);
  res.status(500).json({
    success: false,
    error: "Internal server error"
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Brasil API MCP Server running on port ${PORT}`);
  console.log(`📖 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 Swagger docs: http://localhost:${PORT}/api-docs`);
  console.log(`💱 Get exchange rate: POST http://localhost:${PORT}/api/get-exchange-rate-at-date`);
  console.log(`🔄 Convert currency: POST http://localhost:${PORT}/api/convert-currency-at-date`);
});
