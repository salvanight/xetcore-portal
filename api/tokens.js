import { GUILD_NETWORK_MAP } from "./_data.js";

const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=ethereum,arbitrum,polygon-ecosystem-token,usd-coin&sparkline=true&price_change_percentage=24h";

const BINANCE_URL =
  'https://api.binance.com/api/v3/ticker/24hr?symbols=["ETHUSDT","ARBUSDT","POLUSDT","USDCUSDT"]';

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
  // 1. Primary: CoinGecko (includes marketCap, volume, 24h change, and 7d sparkline)
  try {
    const rows = await fetchWithTimeout(COINGECKO_URL, 4500);
    if (Array.isArray(rows) && rows.length > 0) {
      const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
      return {
        provider: "CoinGecko Live",
        live: true,
        eth: byId["ethereum"],
        usdc: byId["usd-coin"],
        arb: byId["arbitrum"],
        pol: byId["polygon-ecosystem-token"],
      };
    }
  } catch {
    // fall through to Binance fallback
  }

  // 2. Fallback: Binance 24h ticker
  try {
    const tickers = await fetchWithTimeout(BINANCE_URL, 4000);
    if (Array.isArray(tickers) && tickers.length > 0) {
      const bySym = Object.fromEntries(tickers.map((t) => [t.symbol, t]));
      const toRow = (sym, fallbackMcap, fallbackSupply) => {
        const t = bySym[sym];
        if (!t) return null;
        const price = Number(t.lastPrice);
        return {
          current_price: price,
          price_change_percentage_24h: Number(t.priceChangePercent),
          total_volume: Number(t.quoteVolume),
          market_cap: fallbackMcap || price * fallbackSupply,
          circulating_supply: fallbackSupply,
          sparkline_in_7d: { price: [Number(t.openPrice), Number(t.lowPrice), Number(t.highPrice), price] },
        };
      };
      return {
        provider: "Binance Live",
        live: true,
        eth: toRow("ETHUSDT", 0, 120_500_000),
        usdc: toRow("USDCUSDT", 0, 69_000_000_000),
        arb: toRow("ARBUSDT", 0, 4_500_000_000),
        pol: toRow("POLUSDT", 0, 10_000_000_000),
      };
    }
  } catch {
    // fall through to cached/baseline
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

export default async function handler(req, res) {
  const forceRefresh = req.query?.refresh === "1";
  const now = Date.now();

  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=180");

  if (!forceRefresh && cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return res.status(200).json({ ...cachedPayload, cached: true });
  }

  const [market, xetDex] = await Promise.all([fetchLiveMarketMap(), fetchXetDexPrice()]);

  const liveProvider = market?.provider || "Fallback";
  const pick = (row, fallback) => ({
    price: row?.current_price ?? fallback.price,
    change24h: row?.price_change_percentage_24h ?? fallback.change24h,
    volume24h: row?.total_volume ?? fallback.volume24h,
    marketCap: row?.market_cap ?? fallback.marketCap,
    totalSupply: row?.circulating_supply ?? fallback.totalSupply,
    sparkline: sampleSparkline(row?.sparkline_in_7d?.price) || fallback.sparkline,
    priceSource: row ? liveProvider : "Cached Reference",
  });

  const ethData = pick(market?.eth, {
    price: 1578.09,
    change24h: 1.53,
    volume24h: 4123136667,
    marketCap: 193065379084,
    totalSupply: 120500000,
    sparkline: [1540, 1555, 1562, 1578.09],
  });
  const usdcData = pick(market?.usdc, {
    price: 1.0,
    change24h: 0.0,
    volume24h: 5439045741,
    marketCap: 69258674508,
    totalSupply: 69258674508,
    sparkline: [1.0, 0.9999, 1.0, 0.9998],
  });
  const arbData = pick(market?.arb, {
    price: 0.1039,
    change24h: -1.99,
    volume24h: 64165530,
    marketCap: 748272338,
    totalSupply: 7200000000,
    sparkline: [0.106, 0.105, 0.104, 0.1039],
  });
  const polData = pick(market?.pol, {
    price: 0.0561,
    change24h: -0.58,
    volume24h: 24117018,
    marketCap: 593701573,
    totalSupply: 10000000000,
    sparkline: [0.057, 0.0565, 0.0562, 0.0561],
  });

  const tokens = [
    {
      id: "xet",
      symbol: "XET",
      name: "XETCore Token",
      network: "Arbitrum Orbit L3 / Polygon",
      contractAddress: process.env.XET_MAINNET_ADDRESS || "0x9A676e781A523b5d0C0e43731313A708CB607508",
      price: xetDex?.price ?? 1.0,
      change24h: xetDex?.change24h ?? 0.0,
      volume24h: xetDex?.volume24h ?? 0,
      marketCap: xetDex?.marketCap ?? 100000000,
      totalSupply: 100000000,
      onChainSynced: Boolean(xetDex?.live),
      priceSource: xetDex?.source || "Oracle Ref (Pre-Mainnet)",
      category: "Gobernanza & Oráculo",
      sparkline: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
    },
    {
      id: "usdc-e",
      symbol: "USDC.e",
      name: "USD Coin (Fincoterm Escrow)",
      network: "Polygon / Arbitrum",
      contractAddress: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
      ...usdcData,
      onChainSynced: Boolean(market?.live),
      category: "Liquidación Trade Finance",
    },
    {
      id: "arb",
      symbol: "ARB",
      name: "Arbitrum Settlement Gas",
      network: "Arbitrum One / Orbit",
      contractAddress: "0x912CE59144191C1204E64559FE8253a0e49E6548",
      ...arbData,
      onChainSynced: Boolean(market?.live),
      category: "Capa L2/L3",
    },
    {
      id: "pol",
      symbol: "POL",
      name: "Polygon Ecosystem Token",
      network: "Polygon PoS / zkEVM",
      contractAddress: "0x0000000000000000000000000000000000001010",
      ...polData,
      onChainSynced: Boolean(market?.live),
      category: "Capa L2/L3",
    },
    {
      id: "eth",
      symbol: "ETH",
      name: "Ethereum (DA & Settlement)",
      network: "Ethereum / Arbitrum",
      contractAddress: "0x0000000000000000000000000000000000000000",
      ...ethData,
      onChainSynced: Boolean(market?.live),
      category: "Liquidación L1",
    },
  ];

  cachedPayload = {
    updatedAt: new Date().toISOString(),
    feedProvider: liveProvider,
    liveFeed: Boolean(market?.live),
    networks: {
      arbitrumBlock: null,
      polygonBlock: null,
      guildsSupported: Object.keys(GUILD_NETWORK_MAP).length,
    },
    tokens,
  };
  cachedAt = now;

  res.status(200).json({ ...cachedPayload, cached: false });
}
