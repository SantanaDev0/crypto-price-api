# 📊 Crypto Price API

API REST para consultar preços de criptomoedas em tempo real usando a API pública do CoinGecko.

## 🚀 Funcionalidades

- ✅ Consulta de preços em múltiplas moedas (USD, BRL, EUR)
- ✅ Sistema de cache inteligente (60 segundos)
- ✅ Comparação entre criptomoedas
- ✅ Listagem de criptomoedas em alta
- ✅ Variação de preço em 24h
- ✅ Market cap em tempo real
- ✅ CORS habilitado
- ✅ API totalmente documentada

## 📦 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Axios** - Cliente HTTP
- **Node-Cache** - Sistema de cache em memória
- **CoinGecko API** - Fonte de dados de criptomoedas

## 🛠️ Instalação

```bash
# Clone o repositório
git clone https://github.com/SantanaDev0/crypto-price-api.git

# Entre no diretório
cd crypto-price-api

# Instale as dependências
npm install

# Copie o arquivo de ambiente
cp .env.example .env

# Inicie o servidor
npm start
```

## 🔧 Configuração

Edite o arquivo `.env`:

```env
PORT=3000
```

## 📚 Endpoints da API

### `GET /`
Documentação da API

### `GET /api/coins`
Lista todas as criptomoedas suportadas

**Resposta:**
```json
{
  "supported_coins": ["bitcoin", "ethereum", "cardano", ...],
  "total": 10
}
```

### `GET /api/price/:coin`
Obtém o preço de uma criptomoeda específica

**Exemplo:** `/api/price/bitcoin`

**Resposta:**
```json
{
  "coin": "bitcoin",
  "prices": {
    "usd": 43250.50,
    "brl": 215432.80,
    "eur": 39876.20
  },
  "market_cap_usd": 845621453210,
  "change_24h": 2.45,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "from_cache": false
}
```

### `GET /api/prices`
Obtém preços de todas as criptomoedas suportadas

**Resposta:**
```json
{
  "data": [
    {
      "coin": "bitcoin",
      "usd": 43250.50,
      "brl": 215432.80,
      "change_24h": 2.45
    },
    ...
  ],
  "total": 10,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### `GET /api/trending`
Obtém as 7 criptomoedas mais buscadas do momento

**Resposta:**
```json
{
  "trending": [
    {
      "name": "Bitcoin",
      "symbol": "BTC",
      "market_cap_rank": 1,
      "thumb": "https://..."
    },
    ...
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### `GET /api/compare/:coin1/:coin2`
Compara duas criptomoedas

**Exemplo:** `/api/compare/bitcoin/ethereum`

**Resposta:**
```json
{
  "comparison": {
    "bitcoin": {
      "usd": 43250.50,
      "brl": 215432.80,
      "change_24h": 2.45,
      "market_cap": 845621453210
    },
    "ethereum": {
      "usd": 2280.30,
      "brl": 11356.20,
      "change_24h": 3.12,
      "market_cap": 274532156320
    }
  },
  "ratio": {
    "usd": "18.962345",
    "brl": "18.962345"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🎯 Exemplos de Uso

### JavaScript (Fetch)
```javascript
// Obter preço do Bitcoin
fetch('http://localhost:3000/api/price/bitcoin')
  .then(res => res.json())
  .then(data => console.log(data));

// Comparar Bitcoin e Ethereum
fetch('http://localhost:3000/api/compare/bitcoin/ethereum')
  .then(res => res.json())
  .then(data => console.log(data));
```

### cURL
```bash
# Obter preço do Bitcoin
curl http://localhost:3000/api/price/bitcoin

# Obter todas as cotações
curl http://localhost:3000/api/prices

# Criptomoedas em alta
curl http://localhost:3000/api/trending
```

## 🔄 Sistema de Cache

A API implementa um sistema de cache em memória que armazena os resultados por 60 segundos, reduzindo chamadas desnecessárias à API do CoinGecko e melhorando a performance.

## 📝 Moedas Suportadas

- Bitcoin (BTC)
- Ethereum (ETH)
- Cardano (ADA)
- Solana (SOL)
- Polkadot (DOT)
- Dogecoin (DOGE)
- Ripple (XRP)
- Litecoin (LTC)
- Chainlink (LINK)
- Polygon (MATIC)

## 🚦 Status Codes

- `200` - Sucesso
- `400` - Requisição inválida (moeda não suportada)
- `500` - Erro no servidor ou API externa

## 📄 Licença

MIT

## 👨‍💻 Autor

Desenvolvido por SantanaDev

---

⭐ Se este projeto foi útil, considere dar uma estrela!
