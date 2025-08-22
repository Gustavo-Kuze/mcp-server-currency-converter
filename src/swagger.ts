// Manual OpenAPI specification for Deno/Hono
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Currency Converter MCP',
    version: '1.0.0',
    description: `
A REST API server that provides currency exchange rates and conversions using Brasil API data.

This API offers the same functionality as the MCP tools for AI assistants, allowing you to:
- Get currency exchange rates for specific dates
- Convert amounts between BRL and foreign currencies

**Data Source:** [Brasil API](https://brasilapi.com.br/)

**Note:** All exchange rates use official data from Brazil's Central Bank (PTAX rates when available).
    `,
    contact: {
      name: 'Currency Converter MCP',
      url: 'https://github.com/your-repo/conversor-moeda-mcp',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  components: {
    schemas: {
      GetExchangeRateRequest: {
        type: 'object',
        required: ['currency', 'date'],
        properties: {
          currency: {
            type: 'string',
            description: 'Currency code (e.g. USD, EUR, GBP)',
            example: 'USD',
            pattern: '^[A-Z]{3}$',
          },
          date: {
            type: 'string',
            format: 'date',
            description: 'Date in YYYY-MM-DD format',
            example: '2024-01-15',
            pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          },
        },
      },
      ConvertCurrencyRequest: {
        type: 'object',
        required: ['amount', 'currency', 'date', 'direction'],
        properties: {
          amount: {
            type: 'number',
            minimum: 0.01,
            description: 'Amount to convert (must be greater than 0)',
            example: 100,
          },
          currency: {
            type: 'string',
            description: 'Currency code (e.g. USD, EUR, GBP)',
            example: 'USD',
            pattern: '^[A-Z]{3}$',
          },
          date: {
            type: 'string',
            format: 'date',
            description: 'Date in YYYY-MM-DD format',
            example: '2024-01-15',
            pattern: '^\\d{4}-\\d{2}-\\d{2}$',
          },
          direction: {
            type: 'string',
            enum: ['to_brl', 'from_brl'],
            description: 'Conversion direction: "to_brl" converts foreign currency to BRL, "from_brl" converts BRL to foreign currency',
            example: 'to_brl',
          },
        },
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: {
            type: 'object',
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'string',
            description: 'Error message describing what went wrong',
            example: 'Invalid date format. Use YYYY-MM-DD format',
          },
        },
      },
      ExchangeRateData: {
        type: 'object',
        properties: {
          currency: {
            type: 'string',
            example: 'USD',
          },
          date: {
            type: 'string',
            example: '2024-01-15',
          },
          buyRate: {
            type: 'number',
            description: 'Rate at which banks buy the foreign currency',
            example: 4.9234,
          },
          sellRate: {
            type: 'number',
            description: 'Rate at which banks sell the foreign currency',
            example: 4.9240,
          },
          rateType: {
            type: 'string',
            description: 'Type of rate bulletin',
            example: 'FECHAMENTO PTAX',
          },
          time: {
            type: 'string',
            description: 'Time when the rate was recorded',
            example: '2024-01-15 13:07:14.025',
          },
          message: {
            type: 'string',
            description: 'Human-readable explanation of the exchange rates',
          },
        },
      },
      ConversionData: {
        type: 'object',
        properties: {
          originalAmount: {
            type: 'number',
            example: 100,
          },
          convertedAmount: {
            type: 'number',
            example: 492.40,
          },
          currency: {
            type: 'string',
            example: 'USD',
          },
          date: {
            type: 'string',
            example: '2024-01-15',
          },
          direction: {
            type: 'string',
            enum: ['to_brl', 'from_brl'],
            example: 'to_brl',
          },
          explanation: {
            type: 'string',
            description: 'Mathematical explanation of the conversion',
            example: '100 USD × R$ 4.9240 (sell rate) = R$ 492.40',
          },
          rateDetails: {
            type: 'object',
            properties: {
              buyRate: {
                type: 'number',
                example: 4.9234,
              },
              sellRate: {
                type: 'number',
                example: 4.9240,
              },
              rateType: {
                type: 'string',
                example: 'FECHAMENTO PTAX',
              },
              time: {
                type: 'string',
                example: '2024-01-15 13:07:14.025',
              },
            },
          },
          message: {
            type: 'string',
            description: 'Human-readable explanation of the conversion',
          },
        },
      },
      HealthResponse: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'OK',
          },
          message: {
            type: 'string',
            example: 'Brasil API MCP Server is running',
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check endpoint',
        description: 'Check if the server is running properly',
        responses: {
          '200': {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthResponse',
                },
              },
            },
          },
        },
      },
    },
    '/api/get-exchange-rate-at-date': {
      post: {
        tags: ['Currency Exchange'],
        summary: 'Get exchange rate at specific date',
        description: `
Get the exchange rate for a specific currency on a given date.

**Important Notes:**
- Uses official data from Brazil's Central Bank
- Prefers PTAX closing rates when available
- Buy rate: what banks pay when buying foreign currency from you
- Sell rate: what you pay when buying foreign currency from banks
        `,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/GetExchangeRateRequest',
              },
              examples: {
                usd_example: {
                  summary: 'Get USD exchange rate',
                  value: {
                    currency: 'USD',
                    date: '2024-01-15',
                  },
                },
                eur_example: {
                  summary: 'Get EUR exchange rate',
                  value: {
                    currency: 'EUR',
                    date: '2024-01-15',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Exchange rate retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          $ref: '#/components/schemas/ExchangeRateData',
                        },
                      },
                    },
                  ],
                },
                examples: {
                  success_response: {
                    summary: 'Successful response',
                    value: {
                      success: true,
                      data: {
                        currency: 'USD',
                        date: '2024-01-15',
                        buyRate: 4.9234,
                        sellRate: 4.9240,
                        rateType: 'FECHAMENTO PTAX',
                        time: '2024-01-15 13:07:14.025',
                        message: 'Exchange rates for USD on 2024-01-15:\n• Buy rate (cotação compra): R$ 4.9234\n• Sell rate (cotação venda): R$ 4.9240\n• Rate type: FECHAMENTO PTAX\n• Time: 2024-01-15 13:07:14.025\n\nNote: Buy rate is what banks pay when buying USD from you.\nSell rate is what you pay when buying USD from banks.',
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Bad request - invalid input',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
                examples: {
                  missing_fields: {
                    summary: 'Missing required fields',
                    value: {
                      success: false,
                      error: 'Missing required fields: currency and date are required',
                    },
                  },
                  invalid_date: {
                    summary: 'Invalid date format',
                    value: {
                      success: false,
                      error: 'Invalid date format. Use YYYY-MM-DD format',
                    },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Exchange rate not found for the specified date/currency',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
                examples: {
                  not_found: {
                    summary: 'Exchange rate not found',
                    value: {
                      success: false,
                      error: 'Failed to retrieve exchange rate or no quotations available for this date',
                    },
                  },
                },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
                examples: {
                  server_error: {
                    summary: 'Server error',
                    value: {
                      success: false,
                      error: 'Internal server error',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/convert-currency-at-date': {
      post: {
        tags: ['Currency Exchange'],
        summary: 'Convert currency at specific date',
        description: `
Convert an amount between BRL and a foreign currency on a given date.

**Conversion Logic:**
- **to_brl**: Foreign currency → BRL (uses sell rate)
- **from_brl**: BRL → Foreign currency (uses buy rate)

**Rate Usage:**
- Buy rate: Used when converting BRL to foreign currency
- Sell rate: Used when converting foreign currency to BRL

This reflects real-world banking practices where you get different rates depending on the direction of conversion.
        `,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ConvertCurrencyRequest',
              },
              examples: {
                usd_to_brl: {
                  summary: 'Convert USD to BRL',
                  value: {
                    amount: 100,
                    currency: 'USD',
                    date: '2024-01-15',
                    direction: 'to_brl',
                  },
                },
                brl_to_usd: {
                  summary: 'Convert BRL to USD',
                  value: {
                    amount: 500,
                    currency: 'USD',
                    date: '2024-01-15',
                    direction: 'from_brl',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Currency converted successfully',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/SuccessResponse' },
                    {
                      type: 'object',
                      properties: {
                        data: {
                          $ref: '#/components/schemas/ConversionData',
                        },
                      },
                    },
                  ],
                },
                examples: {
                  to_brl_response: {
                    summary: 'USD to BRL conversion',
                    value: {
                      success: true,
                      data: {
                        originalAmount: 100,
                        convertedAmount: 492.40,
                        currency: 'USD',
                        date: '2024-01-15',
                        direction: 'to_brl',
                        explanation: '100 USD × R$ 4.9240 (sell rate) = R$ 492.40',
                        rateDetails: {
                          buyRate: 4.9234,
                          sellRate: 4.9240,
                          rateType: 'FECHAMENTO PTAX',
                          time: '2024-01-15 13:07:14.025',
                        },
                        message: 'Currency conversion for 2024-01-15:\n\n100 USD × R$ 4.9240 (sell rate) = R$ 492.40\n\nRate details:\n• Buy rate: R$ 4.9234\n• Sell rate: R$ 4.9240\n• Rate type: FECHAMENTO PTAX\n• Time: 2024-01-15 13:07:14.025\n\nNote: Buy rate is used when converting BRL to USD.\nSell rate is used when converting USD to BRL.',
                      },
                    },
                  },
                  from_brl_response: {
                    summary: 'BRL to USD conversion',
                    value: {
                      success: true,
                      data: {
                        originalAmount: 500,
                        convertedAmount: 101.5544,
                        currency: 'USD',
                        date: '2024-01-15',
                        direction: 'from_brl',
                        explanation: 'R$ 500 ÷ R$ 4.9234 (buy rate) = 101.5544 USD',
                        rateDetails: {
                          buyRate: 4.9234,
                          sellRate: 4.9240,
                          rateType: 'FECHAMENTO PTAX',
                          time: '2024-01-15 13:07:14.025',
                        },
                        message: 'Currency conversion for 2024-01-15:\n\nR$ 500 ÷ R$ 4.9234 (buy rate) = 101.5544 USD\n\nRate details:\n• Buy rate: R$ 4.9234\n• Sell rate: R$ 4.9240\n• Rate type: FECHAMENTO PTAX\n• Time: 2024-01-15 13:07:14.025\n\nNote: Buy rate is used when converting BRL to USD.\nSell rate is used when converting USD to BRL.',
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Bad request - invalid input',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
                examples: {
                  missing_fields: {
                    summary: 'Missing required fields',
                    value: {
                      success: false,
                      error: 'Missing required fields: amount, currency, date, and direction are required',
                    },
                  },
                  invalid_amount: {
                    summary: 'Invalid amount',
                    value: {
                      success: false,
                      error: 'Amount must be greater than 0',
                    },
                  },
                  invalid_direction: {
                    summary: 'Invalid direction',
                    value: {
                      success: false,
                      error: 'Invalid direction. Must be \'to_brl\' or \'from_brl\'',
                    },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Exchange rate not found for the specified date/currency',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
              },
            },
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Health',
      description: 'Health check endpoints',
    },
    {
      name: 'Currency Exchange',
      description: 'Currency exchange rate and conversion endpoints',
    },
  ],
};

export default swaggerSpec;
