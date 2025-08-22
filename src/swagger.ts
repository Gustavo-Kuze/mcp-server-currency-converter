// Manual OpenAPI specification instead of using swagger-jsdoc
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
            description: 'Foreign currency code (e.g. USD, EUR, GBP)',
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
            description: 'Conversion direction: to_brl (foreign currency → BRL) or from_brl (BRL → foreign currency)',
            example: 'to_brl',
          },
        },
      },
      ExchangeRateData: {
        type: 'object',
        properties: {
          currency: {
            type: 'string',
            description: 'Currency code',
            example: 'USD',
          },
          date: {
            type: 'string',
            format: 'date',
            description: 'Date of the exchange rate',
            example: '2024-01-15',
          },
          buyRate: {
            type: 'number',
            description: 'Buy rate (what banks pay when buying the currency from you)',
            example: 4.8759,
          },
          sellRate: {
            type: 'number',
            description: 'Sell rate (what you pay when buying the currency from banks)',
            example: 4.8765,
          },
          rateType: {
            type: 'string',
            description: 'Type of rate bulletin',
            example: 'FECHAMENTO PTAX',
          },
          time: {
            type: 'string',
            description: 'Time when the rate was published',
            example: '2024-01-15 13:38:08.191',
          },
          message: {
            type: 'string',
            description: 'Formatted message with all exchange rate details',
          },
        },
      },
      ConversionData: {
        type: 'object',
        properties: {
          originalAmount: {
            type: 'number',
            description: 'Original amount to convert',
            example: 100,
          },
          convertedAmount: {
            type: 'number',
            description: 'Converted amount result',
            example: 487.65,
          },
          currency: {
            type: 'string',
            description: 'Currency code',
            example: 'USD',
          },
          date: {
            type: 'string',
            format: 'date',
            description: 'Date of the conversion rate',
            example: '2024-01-15',
          },
          direction: {
            type: 'string',
            enum: ['to_brl', 'from_brl'],
            description: 'Direction of conversion',
            example: 'to_brl',
          },
          explanation: {
            type: 'string',
            description: 'Mathematical explanation of the conversion',
            example: '100 USD × R$ 4.8765 (sell rate) = R$ 487.65',
          },
          rateDetails: {
            type: 'object',
            properties: {
              buyRate: {
                type: 'number',
                example: 4.8759,
              },
              sellRate: {
                type: 'number',
                example: 4.8765,
              },
              rateType: {
                type: 'string',
                example: 'FECHAMENTO PTAX',
              },
              time: {
                type: 'string',
                example: '2024-01-15 13:38:08.191',
              },
            },
          },
          message: {
            type: 'string',
            description: 'Formatted message with all conversion details',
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
            oneOf: [
              { $ref: '#/components/schemas/ExchangeRateData' },
              { $ref: '#/components/schemas/ConversionData' },
            ],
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
            description: 'Error message',
            example: 'Invalid date format. Use YYYY-MM-DD format',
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
  tags: [
    {
      name: 'Health',
      description: 'Server health check',
    },
    {
      name: 'Currency',
      description: 'Currency exchange rates and conversions',
    },
  ],
  paths: {
    '/health': {
      get: {
        summary: 'Health check endpoint',
        description: 'Check if the API server is running and healthy',
        tags: ['Health'],
        responses: {
          '200': {
            description: 'Server is healthy and running',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthResponse'
                },
                example: {
                  status: 'OK',
                  message: 'Brasil API MCP Server is running'
                }
              }
            }
          }
        }
      }
    },
    '/api/get-exchange-rate-at-date': {
      post: {
        summary: 'Get currency exchange rate at specific date',
        description: 'Retrieve the exchange rate for a specific currency on a given date.\n\n**Rate Types:**\n- Prioritizes PTAX closing rates when available\n- Falls back to the last available rate for the day\n\n**Supported Currencies:** USD, EUR, GBP, JPY, CAD, AUD, and many others\n\n**Date Range:** Data available from 2020 onwards',
        tags: ['Currency'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/GetExchangeRateRequest'
              },
              examples: {
                usd_example: {
                  summary: 'Get USD exchange rate',
                  value: {
                    currency: 'USD',
                    date: '2024-01-15'
                  }
                },
                eur_example: {
                  summary: 'Get EUR exchange rate',
                  value: {
                    currency: 'EUR',
                    date: '2024-01-15'
                  }
                }
              }
            }
          }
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
                          $ref: '#/components/schemas/ExchangeRateData'
                        }
                      }
                    }
                  ]
                },
                example: {
                  success: true,
                  data: {
                    currency: 'USD',
                    date: '2024-01-15',
                    buyRate: 4.8759,
                    sellRate: 4.8765,
                    rateType: 'FECHAMENTO PTAX',
                    time: '2024-01-15 13:38:08.191',
                    message: 'Exchange rates for USD on 2024-01-15:\n• Buy rate (cotação compra): R$ 4.8759\n• Sell rate (cotação venda): R$ 4.8765\n• Rate type: FECHAMENTO PTAX\n• Time: 2024-01-15 13:38:08.191\n\nNote: Buy rate is what banks pay when buying USD from you.\nSell rate is what you pay when buying USD from banks.'
                  }
                }
              }
            }
          },
          '400': {
            description: 'Invalid request parameters',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                examples: {
                  missing_fields: {
                    summary: 'Missing required fields',
                    value: {
                      success: false,
                      error: 'Missing required fields: currency and date are required'
                    }
                  },
                  invalid_date: {
                    summary: 'Invalid date format',
                    value: {
                      success: false,
                      error: 'Invalid date format. Use YYYY-MM-DD format'
                    }
                  }
                }
              }
            }
          },
          '404': {
            description: 'Exchange rate not found for the specified date/currency',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                example: {
                  success: false,
                  error: 'Failed to retrieve exchange rate or no quotations available for this date'
                }
              }
            }
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                example: {
                  success: false,
                  error: 'Internal server error'
                }
              }
            }
          }
        }
      }
    },
    '/api/convert-currency-at-date': {
      post: {
        summary: 'Convert currency amount at specific date',
        description: 'Convert an amount between BRL and a foreign currency using historical exchange rates.\n\n**Conversion Logic:**\n- `to_brl`: Uses sell rate (what you pay when buying BRL)\n- `from_brl`: Uses buy rate (what banks pay when buying foreign currency)\n\n**Rate Types:**\n- Prioritizes PTAX closing rates when available\n- Falls back to the last available rate for the day\n\n**Supported Currencies:** USD, EUR, GBP, JPY, CAD, AUD, and many others',
        tags: ['Currency'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ConvertCurrencyRequest'
              },
              examples: {
                usd_to_brl: {
                  summary: 'Convert USD to BRL',
                  value: {
                    amount: 100,
                    currency: 'USD',
                    date: '2024-01-15',
                    direction: 'to_brl'
                  }
                },
                brl_to_usd: {
                  summary: 'Convert BRL to USD',
                  value: {
                    amount: 500,
                    currency: 'USD',
                    date: '2024-01-15',
                    direction: 'from_brl'
                  }
                }
              }
            }
          }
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
                          $ref: '#/components/schemas/ConversionData'
                        }
                      }
                    }
                  ]
                },
                example: {
                  success: true,
                  data: {
                    originalAmount: 100,
                    convertedAmount: 487.65,
                    currency: 'USD',
                    date: '2024-01-15',
                    direction: 'to_brl',
                    explanation: '100 USD × R$ 4.8765 (sell rate) = R$ 487.65',
                    rateDetails: {
                      buyRate: 4.8759,
                      sellRate: 4.8765,
                      rateType: 'FECHAMENTO PTAX',
                      time: '2024-01-15 13:38:08.191'
                    },
                    message: 'Currency conversion for 2024-01-15:\n\n100 USD × R$ 4.8765 (sell rate) = R$ 487.65\n\nRate details:\n• Buy rate: R$ 4.8759\n• Sell rate: R$ 4.8765\n• Rate type: FECHAMENTO PTAX\n• Time: 2024-01-15 13:38:08.191\n\nNote: Buy rate is used when converting BRL to USD.\nSell rate is used when converting USD to BRL.'
                  }
                }
              }
            }
          },
          '400': {
            description: 'Invalid request parameters',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                examples: {
                  missing_fields: {
                    summary: 'Missing required fields',
                    value: {
                      success: false,
                      error: 'Missing required fields: amount, currency, date, and direction are required'
                    }
                  },
                  invalid_amount: {
                    summary: 'Invalid amount',
                    value: {
                      success: false,
                      error: 'Amount must be greater than 0'
                    }
                  },
                  invalid_direction: {
                    summary: 'Invalid direction',
                    value: {
                      success: false,
                      error: 'Invalid direction. Must be \'to_brl\' or \'from_brl\''
                    }
                  }
                }
              }
            }
          },
          '404': {
            description: 'Exchange rate not found for conversion',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                example: {
                  success: false,
                  error: 'Failed to retrieve exchange rate or no quotations available for this date'
                }
              }
            }
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse'
                },
                example: {
                  success: false,
                  error: 'Internal server error'
                }
              }
            }
          }
        }
      }
    }
  }
};

export default swaggerSpec;
