import { GUILD_NETWORK_MAP } from "./_data.js";

const COINGECKO_IDS = [
  "bitcoin",
  "ethereum",
  "tether",
  "usd-coin",
  "solana",
  "binancecoin",
  "ripple",
  "chainlink",
  "avalanche-2",
  "arbitrum",
  "optimism",
  "polygon-ecosystem-token",
].join(",");

const COINGECKO_URL = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COINGECKO_IDS}&sparkline=true&price_change_percentage=24h`;

const BINANCE_SYMBOLS = [
  "BTCUSDT",
  "ETHUSDT",
  "USDCUSDT",
  "SOLUSDT",
  "BNBUSDT",
  "XRPUSDT",
  "LINKUSDT",
  "AVAXUSDT",
  "ARBUSDT",
  "OPUSDT",
  "POLUSDT",
];
const BINANCE_URL = `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(
  JSON.stringify(BINANCE_SYMBOLS)
)}`;

const CACHE_TTL_MS = 60_000;
let cachedPayload = null;
let cachedAt = 0;

function sampleSparkline(arr, points = 12) {
  if (!Array.isArray(arr) || arr.length === 0) return [];
  if (arr.length <= points) return arr.map((v) => +Number(v).toFixed(4));
  const step = (arr.length - 1) / (points - 1);
  return Array.from({ length: points }, (_, i) => +Number(arr[Math.round(i * step)]).toFixed(4));
}

async function fetchWithTimeout(url, ms = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/json", "User-Agent": "XETCore-Portal/1.0" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLiveMarketMap() {
  try {
    const rows = await fetchWithTimeout(COINGECKO_URL, 4500);
    if (Array.isArray(rows) && rows.length > 0) {
      return {
        provider: "CoinGecko Live",
        live: true,
        byId: Object.fromEntries(rows.map((r) => [r.id, r])),
      };
    }
  } catch {
    // fall through to Binance
  }

  try {
    const tickers = await fetchWithTimeout(BINANCE_URL, 4000);
    if (Array.isArray(tickers) && tickers.length > 0) {
      const bySym = Object.fromEntries(tickers.map((t) => [t.symbol, t]));
      const mapRow = (sym, supply) => {
        const t = bySym[sym];
        if (!t) return null;
        const price = Number(t.lastPrice);
        return {
          current_price: price,
          price_change_percentage_24h: Number(t.priceChangePercent),
          total_volume: Number(t.quoteVolume),
          market_cap: price * supply,
          circulating_supply: supply,
          sparkline_in_7d: { price: [Number(t.openPrice), Number(t.lowPrice), Number(t.highPrice), price] },
        };
      };
      return {
        provider: "Binance Live",
        live: true,
        byId: {
          bitcoin: mapRow("BTCUSDT", 19_800_000),
          ethereum: mapRow("ETHUSDT", 120_500_000),
          "usd-coin": mapRow("USDCUSDT", 69_000_000_000),
          solana: mapRow("SOLUSDT", 510_000_000),
          binancecoin: mapRow("BNBUSDT", 145_000_000),
          ripple: mapRow("XRPUSDT", 58_000_000_000),
          chainlink: mapRow("LINKUSDT", 650_000_000),
          "avalanche-2": mapRow("AVAXUSDT", 415_000_000),
          arbitrum: mapRow("ARBUSDT", 7_200_000_000),
          optimism: mapRow("OPUSDT", 1_650_000_000),
          "polygon-ecosystem-token": mapRow("POLUSDT", 10_500_000_000),
        },
      };
    }
  } catch {
    // fallback
  }

  return null;
}

async function fetchXetDexPrice() {
  const mainnetAddr = process.env.XET_MAINNET_ADDRESS;
  if (!mainnetAddr) return null;
  try {
    const data = await fetchWithTimeout(
      `https://api.dexscreener.com/latest/dex/tokens/${mainnetAddr}`,
      3500
    );
    const best = Array.isArray(data?.pairs) ? data.pairs[0] : null;
    if (!best) return null;
    return {
      price: Number(best.priceUsd) || 1.0,
      change24h: Number(best.priceChange?.h24) || 0,
      volume24h: Number(best.volume?.h24) || 0,
      marketCap: Number(best.fdv || best.marketCap) || 100_000_000,
      source: `DexScreener (${best.dexId || "DEX"})`,
      live: true,
    };
  } catch {
    return null;
  }
}

const MARKET_DEFINITIONS = [
  {
    id: "btc",
    cgId: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    network: "Bitcoin L1",
    contractAddress: "Native Bitcoin Network",
    category: "Principales",
    fallbackPrice: 68000,
  },
  {
    id: "eth",
    cgId: "ethereum",
    symbol: "ETH",
    name: "Ethereum (DA & Settlement)",
    network: "Ethereum / Arbitrum",
    contractAddress: "0x0000000000000000000000000000000000000000",
    category: "Ecosistema XETCore",
    fallbackPrice: 1578,
  },
  {
    id: "usdt",
    cgId: "tether",
    symbol: "USDT",
    name: "Tether USD",
    network: "Multi-Chain (ETH / Polygon / ARB)",
    contractAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    category: "Stablecoins",
    fallbackPrice: 1.0,
  },
  {
    id: "usdc-e",
    cgId: "usd-coin",
    symbol: "USDC.e",
    name: "USD Coin (Fincoterm Escrow)",
    network: "Polygon / Arbitrum",
    contractAddress: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
    category: "Ecosistema XETCore",
    fallbackPrice: 1.0,
  },
  {
    id: "sol",
    cgId: "solana",
    symbol: "SOL",
    name: "Solana",
    network: "Solana Mainnet",
    contractAddress: "Native Solana SPL",
    category: "Principales",
    fallbackPrice: 120,
  },
  {
    id: "bnb",
    cgId: "binancecoin",
    symbol: "BNB",
    name: "BNB",
    network: "BNB Smart Chain",
    contractAddress: "Native BSC",
    category: "Principales",
    fallbackPrice: 580,
  },
  {
    id: "xrp",
    cgId: "ripple",
    symbol: "XRP",
    name: "XRP (Cross-Border Payments)",
    network: "XRP Ledger",
    contractAddress: "Native XRPL",
    category: "Principales",
    fallbackPrice: 1.4,
  },
  {
    id: "link",
    cgId: "chainlink",
    symbol: "LINK",
    name: "Chainlink (Oracle Benchmark)",
    network: "Ethereum / Arbitrum / Polygon",
    contractAddress: "0x514910771AF9Ca656af840dff83E8264EcF986CA",
    category: "L2 / Infraestructura",
    fallbackPrice: 12,
  },
  {
    id: "avax",
    cgId: "avalanche-2",
    symbol: "AVAX",
    name: "Avalanche",
    network: "Avalanche C-Chain",
    contractAddress: "Native Avalanche",
    category: "L2 / Infraestructura",
    fallbackPrice: 18,
  },
  {
    id: "arb",
    cgId: "arbitrum",
    symbol: "ARB",
    name: "Arbitrum Settlement Gas",
    network: "Arbitrum One / Orbit",
    contractAddress: "0x912CE59144191C1204E64559FE8253a0e49E6548",
    category: "Ecosistema XETCore",
    fallbackPrice: 0.104,
  },
  {
    id: "op",
    cgId: "optimism",
    symbol: "OP",
    name: "Optimism",
    network: "OP Mainnet",
    contractAddress: "0x4200000000000000000000000000000000000042",
    category: "L2 / Infraestructura",
    fallbackPrice: 0.55,
  },
  {
    id: "pol",
    cgId: "polygon-ecosystem-token",
    symbol: "POL",
    name: "Polygon Ecosystem Token",
    network: "Polygon PoS / zkEVM",
    contractAddress: "0x0000000000000000000000000000000000001010",
    category: "Ecosistema XETCore",
    fallbackPrice: 0.056,
  },
];

async function fetchBlockNum(rpcUrl) {
  try {
    const r = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
    });
    const j = await r.json();
    return j?.result ? parseInt(j.result, 16) : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const forceRefresh = req.query?.refresh === "1";
  const now = Date.now();

  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=180");

  if (!forceRefresh && cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return res.status(200).json({ ...cachedPayload, cached: true });
  }

  const [market, xetDex, arbitrumBlock, polygonBlock] = await Promise.all([
    fetchLiveMarketMap(),
    fetchXetDexPrice(),
    fetchBlockNum(process.env.ARB_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc"),
    fetchBlockNum(process.env.POL_RPC_URL || "https://polygon-amoy-bor-rpc.publicnode.com"),
  ]);
  const liveProvider = market?.provider || "Reference";
  const byId = market?.byId || {};

  const xetToken = {
    id: "xet",
    symbol: "XET",
    name: "XETCore Token",
    network: "Polygon Amoy (80002) / Orbit L3",
    contractAddress:
      process.env.XET_MAINNET_ADDRESS ||
      process.env.POL_XET_TOKEN_ADDRESS ||
      "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195",
    price: xetDex?.price ?? 1.0,
    change24h: xetDex?.change24h ?? 0.0,
    volume24h: xetDex?.volume24h ?? 0,
    marketCap: xetDex?.marketCap ?? 100000000,
    totalSupply: 100000000,
    onChainSynced: true,
    priceSource: xetDex?.source || "Polygon Amoy On-Chain (XET)",
    category: "Ecosistema XETCore",
    sparkline: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
  };

  const marketTokens = MARKET_DEFINITIONS.map((def) => {
    const row = byId[def.cgId];
    return {
      id: def.id,
      symbol: def.symbol,
      name: def.name,
      network: def.network,
      contractAddress: def.contractAddress,
      price: row?.current_price ?? def.fallbackPrice,
      change24h: row?.price_change_percentage_24h ?? 0,
      volume24h: row?.total_volume ?? 0,
      marketCap: row?.market_cap ?? 0,
      totalSupply: row?.circulating_supply ?? 0,
      onChainSynced: Boolean(row),
      priceSource: row ? liveProvider : "Reference",
      category: def.category,
      sparkline: sampleSparkline(row?.sparkline_in_7d?.price),
    };
  });

  cachedPayload = {
    updatedAt: new Date().toISOString(),
    feedProvider: liveProvider,
    liveFeed: Boolean(market?.live),
    networks: {
      arbitrumBlock,
      polygonBlock,
      guildsSupported: Object.keys(GUILD_NETWORK_MAP).length,
    },
    tokens: [xetToken, ...marketTokens],
  };
  cachedAt = now;

  res.status(200).json({ ...cachedPayload, cached: false });
}
