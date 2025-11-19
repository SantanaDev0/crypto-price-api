const express = require('express');
const axios = require('axios');
const cors = require('cors');
const NodeCache = require('node-cache');
require('dotenv').config();

const app = express();
const cache = new NodeCache({ stdTTL: 60 }); // Cache por 60 segundos

// Configurações
const PORT = process.env.PORT || 3000;
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Middlewares
app.use(cors());
app.use(express.json());

// Lista de criptomoedas suportadas
const SUPPORTED_COINS = [
  'bitcoin', 'ethereum', 'cardano', 'solana', 'polkadot',
  'dogecoin', 'ripple', 'litecoin', 'chainlink', 'polygon'
];

// ======= ROTAS =======

// Rota inicial com documentação
app.get('/', (req, res) => {
  res.json({
    message: 'API de Cotação de Criptomoedas',
    version: '1.0.0',
    endpoints: {
      '/api/price/:coin': 'Obter preço de uma criptomoeda específica',
      '/api/prices': 'Obter preços de todas as criptomoedas suportadas',
      '/api/trending': 'Obter criptomoedas em alta',
      '/api/compare/:coin1/:coin2': 'Comparar duas criptomoedas',
      '/api/coins': 'Listar todas as moedas suportadas'
    },
    examples: [
      '/api/price/bitcoin',
      '/api/prices',
      '/api/compare/bitcoin/ethereum'
    ]
  });
});

// Listar moedas suportadas
app.get('/api/coins', (req, res) => {
  res.json({
    supported_coins: SUPPORTED_COINS,
    total: SUPPORTED_COINS.length
  });
});

// Obter preço de uma criptomoeda
app.get('/api/price/:coin', async (req, res) => {
  try {
    const coin = req.params.coin.toLowerCase();
    
    if (!SUPPORTED_COINS.includes(coin)) {
      return res.status(400).json({
        error: 'Moeda não suportada',
        supported_coins: SUPPORTED_COINS
      });
    }

    // Verificar cache
    const cacheKey = `price_${coin}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json({
        ...cachedData,
        from_cache: true
      });
    }

    // Buscar da API
    const response = await axios.get(
      `${COINGECKO_API}/simple/price?ids=${coin}&vs_currencies=usd,brl,eur&include_24hr_change=true&include_market_cap=true`
    );

    const data = response.data[coin];
    const result = {
      coin: coin,
      prices: {
        usd: data.usd,
        brl: data.brl,
        eur: data.eur
      },
      market_cap_usd: data.usd_market_cap,
      change_24h: data.usd_24h_change,
      timestamp: new Date().toISOString(),
      from_cache: false
    };

    // Armazenar no cache
    cache.set(cacheKey, result);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao buscar cotação',
      message: error.message
    });
  }
});

// Obter preços de todas as moedas
app.get('/api/prices', async (req, res) => {
  try {
    const cacheKey = 'all_prices';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json({
        data: cachedData,
        from_cache: true
      });
    }

    const coinsString = SUPPORTED_COINS.join(',');
    const response = await axios.get(
      `${COINGECKO_API}/simple/price?ids=${coinsString}&vs_currencies=usd,brl&include_24hr_change=true`
    );

    const result = Object.entries(response.data).map(([coin, data]) => ({
      coin,
      usd: data.usd,
      brl: data.brl,
      change_24h: data.usd_24h_change
    }));

    cache.set(cacheKey, result);

    res.json({
      data: result,
      total: result.length,
      timestamp: new Date().toISOString(),
      from_cache: false
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao buscar cotações',
      message: error.message
    });
  }
});

// Obter criptomoedas em alta
app.get('/api/trending', async (req, res) => {
  try {
    const cacheKey = 'trending';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return res.json({
        ...cachedData,
        from_cache: true
      });
    }

    const response = await axios.get(`${COINGECKO_API}/search/trending`);
    
    const result = {
      trending: response.data.coins.slice(0, 7).map(item => ({
        name: item.item.name,
        symbol: item.item.symbol,
        market_cap_rank: item.item.market_cap_rank,
        thumb: item.item.thumb
      })),
      timestamp: new Date().toISOString(),
      from_cache: false
    };

    cache.set(cacheKey, result);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao buscar moedas em alta',
      message: error.message
    });
  }
});

// Comparar duas criptomoedas
app.get('/api/compare/:coin1/:coin2', async (req, res) => {
  try {
    const coin1 = req.params.coin1.toLowerCase();
    const coin2 = req.params.coin2.toLowerCase();

    if (!SUPPORTED_COINS.includes(coin1) || !SUPPORTED_COINS.includes(coin2)) {
      return res.status(400).json({
        error: 'Uma ou mais moedas não são suportadas',
        supported_coins: SUPPORTED_COINS
      });
    }

    const response = await axios.get(
      `${COINGECKO_API}/simple/price?ids=${coin1},${coin2}&vs_currencies=usd,brl&include_24hr_change=true&include_market_cap=true`
    );

    const data1 = response.data[coin1];
    const data2 = response.data[coin2];

    res.json({
      comparison: {
        [coin1]: {
          usd: data1.usd,
          brl: data1.brl,
          change_24h: data1.usd_24h_change,
          market_cap: data1.usd_market_cap
        },
        [coin2]: {
          usd: data2.usd,
          brl: data2.brl,
          change_24h: data2.usd_24h_change,
          market_cap: data2.usd_market_cap
        }
      },
      ratio: {
        usd: (data1.usd / data2.usd).toFixed(6),
        brl: (data1.brl / data2.brl).toFixed(6)
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erro ao comparar moedas',
      message: error.message
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 API de Criptomoedas disponível em http://localhost:${PORT}`);
  console.log(`📖 Documentação disponível em http://localhost:${PORT}`);
});
