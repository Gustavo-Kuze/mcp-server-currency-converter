# Conversor de Moedas MCP - Deno Edition

Um servidor MCP (Model Context Protocol) que fornece ferramentas de conversão de moedas e cotações usando a [Brasil API](https://brasilapi.com.br/), desenvolvido para integração com Claude AI e outros assistentes compatíveis.

**🆕 Migrado para Deno com Hono Framework!**

## 🎯 Objetivo

Este projeto permite que assistentes de IA consultem cotações históricas e realizem conversões de moedas em tempo real usando dados da Brasil API. O projeto oferece duas interfaces:

- **MCP Server**: Para integração direta com Claude AI e outros assistentes
- **API REST Hono**: Para desenvolvimento e testes rápidos

## 🚀 Funcionalidades

### Tools MCP Disponíveis:

1. **`get_exchange_rate_at_date`**
   - Obter cotação de uma moeda em data específica
   - Prioriza taxas PTAX quando disponíveis
   - Fornece taxas de compra e venda

2. **`convert_currency_at_date`** 
   - Converter valores entre BRL e moedas estrangeiras
   - Suporte para conversão bidirecional (BRL ↔ Moeda estrangeira)
   - Usa taxas apropriadas (compra/venda) conforme direção

### Moedas Suportadas:

Consulte o endpoint da Brasil API para ver as moedas suportadas:
```bash
curl --location 'https://brasilapi.com.br/api/cambio/v1/moedas'
```

## 📋 Requisitos

- **Deno 1.40+** 
- Conexão com internet para acessar Brasil API

## 🛠️ Instalação

1. **Instale o Deno:**
```bash
# macOS/Linux
curl -fsSL https://deno.land/install.sh | sh

# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex

# Ou usando package managers
# macOS com Homebrew
brew install deno

# Windows com Chocolatey  
choco install deno

# Ubuntu/Debian
sudo snap install deno
```

2. **Clone o repositório:**
```bash
git clone <repository-url>
cd conversor-moeda-mcp-deno
```

## 🏃 Como Rodar Localmente

### Opção 1: API Hono (Recomendado para Desenvolvimento)

```bash
# Iniciar a API Hono na porta 3000
deno task dev:api

# Ou em produção
deno task start:api
```

A API estará disponível em: `http://localhost:3000`

**Endpoints disponíveis:**
- `GET /health` - Health check
- `POST /api/get-exchange-rate-at-date` - Obter cotação
- `POST /api/convert-currency-at-date` - Converter moeda
- `GET /api-docs` - **Documentação Swagger interativa**
- `GET /swagger.json` - Especificação OpenAPI JSON

### Opção 2: MCP Server

```bash
# Iniciar o MCP Server
deno task dev:mcp

# Ou em produção  
deno task start:mcp
```

## 🔌 Como Conectar o MCP

### No Claude Desktop App

1. **Localize o arquivo de configuração:**
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

2. **Adicione a configuração MCP:**
```json
{
  "mcpServers": {
    "conversor-moeda": {
      "command": "deno",
      "args": [
        "run",
        "--allow-net",
        "--allow-env",
        "--allow-read",
        "--allow-write",
        "/caminho/para/conversor-moeda-mcp-deno/src/index.ts"
      ],
      "env": {}
    }
  }
}
```

3. **Substitua o caminho:**
   - Altere `/caminho/para/conversor-moeda-mcp-deno/src/index.ts` pelo caminho real do arquivo
   - Use barras duplas `\\` no Windows ou barras simples `/` no macOS/Linux

4. **Reinicie o Claude Desktop**

### Verificação da Conexão

Após reiniciar o Claude, você deve ver as ferramentas disponíveis:
- 🔨 `get_exchange_rate_at_date`
- 🔨 `convert_currency_at_date`

## 📖 Exemplos de Uso

### API Hono (HTTP)

**Obter cotação do USD:**
```bash
curl -X POST http://localhost:3000/api/get-exchange-rate-at-date \
  -H "Content-Type: application/json" \
  -d '{"currency":"USD","date":"2024-01-15"}'
```

**Converter 100 USD para BRL:**
```bash
curl -X POST http://localhost:3000/api/convert-currency-at-date \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "currency": "USD", 
    "date": "2024-01-15",
    "direction": "to_brl"
  }'
```

### 📚 Documentação Swagger

A API inclui documentação Swagger completa e interativa:

- **Interface Web**: `http://localhost:3000/api-docs`
- **JSON Spec**: `http://localhost:3000/swagger.json`

### Claude AI (MCP)

Após conectar o MCP, você pode fazer perguntas como:

- "Qual era a cotação do dólar em 15 de janeiro de 2024?"
- "Converta 500 dólares para reais usando a cotação de ontem"
- "Quanto custava 1000 euros em reais no dia 10 de dezembro de 2023?"

## 🏗️ Estrutura do Projeto

```
├── src/
│   ├── services/
│   │   └── currency.ts      # Lógica de negócio
│   ├── index.ts             # MCP Server
│   ├── server.ts            # API Hono
│   └── swagger.ts           # Configuração OpenAPI
├── docs/
│   ├── DEVELOPMENT.md       # Guia de desenvolvimento
│   └── REFACTORING_SUMMARY.md
├── deno.json                # Configuração do Deno
└── package.json             # Metadados do projeto
```

## 🚀 Tasks Disponíveis

```bash
# Desenvolvimento
deno task dev:api      # API Hono + Swagger em http://localhost:3000/api-docs
deno task dev:mcp      # MCP Server + watch mode

# Produção  
deno task start:api    # API Hono + Swagger
deno task start:mcp    # MCP Server

# Utilidades
deno task check        # Verificar tipos TypeScript
deno task fmt          # Formatar código
deno task lint         # Linter
```

## 📝 Formato das Datas

- Use sempre o formato `YYYY-MM-DD`
- Exemplo: `2024-01-15` para 15 de janeiro de 2024
- A Brasil API fornece dados a partir de 2020

## 🔍 Troubleshooting

### MCP não aparece no Claude:
1. Verifique se o caminho no `claude_desktop_config.json` está correto
2. Confirme que o Deno está instalado: `deno --version`
3. Reinicie completamente o Claude Desktop
4. Verifique logs de erro no console do Claude

### API não responde:
1. Confirme que a porta 3000 não está em uso
2. Verifique se `deno task dev:api` não mostrou erros
3. Teste o health check: `curl http://localhost:3000/health`

### Cotação não encontrada:
1. Verifique o formato da data (YYYY-MM-DD)
2. Confirme que a data não é fim de semana/feriado
3. Teste com datas recentes (dados mais confiáveis)

## ✨ Vantagens da Migração para Deno

- **Sem Node.js**: Runtime moderno e seguro por padrão
- **TypeScript nativo**: Sem necessidade de compilação separada
- **Fetch nativo**: Sem dependências para HTTP requests
- **Hono Framework**: Mais rápido e leve que Express
- **Permissões granulares**: Controle fino sobre acessos do sistema
- **Imports modernos**: URLs e especificadores JSR/npm

## 🚧 Roadmap

- [ ] Adicionar ferramenta/endpoint para listar moedas suportadas
- [ ] Implementar cache de cotações
- [ ] Adicionar testes automatizados

## 🤝 Contribuições

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🔗 Links Úteis

- [Deno](https://deno.land/)
- [Hono Framework](https://hono.dev/)
- [Brasil API](https://brasilapi.com.br/)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)
- [Claude AI](https://claude.ai/)
- [Documentação de Desenvolvimento](docs/DEVELOPMENT.md)
