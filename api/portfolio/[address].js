import { dbQuery } from "../_db.js";

const POL_AMOY_RPC =
  process.env.POL_RPC_URL || "https://polygon-amoy-bor-rpc.publicnode.com";
const ETH_MAINNET_RPC = "https://ethereum-rpc.publicnode.com";
const POL_MAINNET_RPC = "https://polygon-bor-rpc.publicnode.com";
const ARB_MAINNET_RPC = "https://arb1.arbitrum.io/rpc";
const BASE_MAINNET_RPC = "https://base-rpc.publicnode.com";

const XET_AMOY_TOKEN =
  process.env.POL_XET_TOKEN_ADDRESS || "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195";

const TOKENS = {
  ethUsdc: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  ethUsdt: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  polUsdc: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
  polUsdce: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
  polUsdt: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
  arbUsdc: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
  arbUsdt: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
  baseUsdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
};

async function rpcCall(rpcUrl, method, params) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const r = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!r.ok) return null;
    const j = await r.json();
    return j?.result ?? null;
  } catch {
    return null;
  }
}

async function getErc20Balance(rpcUrl, token, wallet, decimals) {
  const padded = wallet.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  const hex = await rpcCall(rpcUrl, "eth_call", [{ to: token, data: `0x70a08231${padded}` }, "latest"]);
  if (!hex || hex === "0x") return 0;
  try {
    return Number(BigInt(hex)) / 10 ** decimals;
  } catch {
    return 0;
  }
}

async function getNativeBalance(rpcUrl, wallet) {
  const hex = await rpcCall(rpcUrl, "eth_getBalance", [wallet, "latest"]);
  if (!hex || hex === "0x") return 0;
  try {
    return Number(BigInt(hex)) / 1e18;
  } catch {
    return 0;
  }
}

async function getLiveSpotPrices() {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,usd-coin,tether,polygon-ecosystem-token&vs_currencies=usd",
      { headers: { Accept: "application/json" } }
    );
    if (res.ok) {
      const d = await res.json();
      return {
        eth: Number(d?.ethereum?.usd) || 2500,
        usdc: Number(d?.["usd-coin"]?.usd) || 1.0,
        usdt: Number(d?.tether?.usd) || 1.0,
        pol: Number(d?.["polygon-ecosystem-token"]?.usd) || 0.4,
      };
    }
  } catch {
    // fallback below
  }
  return { eth: 2500, usdc: 1.0, usdt: 1.0, pol: 0.4 };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const { address } = req.query || {};
  const wallet = String(address || "").trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
    return res.status(400).json({ error: "Dirección Ethereum inválida" });
  }

  const [
    prices,
    ethMain,
    ethUsdc,
    ethUsdt,
    polMain,
    polUsdc,
    polUsdce,
    polUsdt,
    arbEth,
    arbUsdc,
    arbUsdt,
    baseEth,
    baseUsdc,
    xetAmoy,
    polAmoy,
    dbInstances,
  ] = await Promise.all([
    getLiveSpotPrices(),
    getNativeBalance(ETH_MAINNET_RPC, wallet),
    getErc20Balance(ETH_MAINNET_RPC, TOKENS.ethUsdc, wallet, 6),
    getErc20Balance(ETH_MAINNET_RPC, TOKENS.ethUsdt, wallet, 6),
    getNativeBalance(POL_MAINNET_RPC, wallet),
    getErc20Balance(POL_MAINNET_RPC, TOKENS.polUsdc, wallet, 6),
    getErc20Balance(POL_MAINNET_RPC, TOKENS.polUsdce, wallet, 6),
    getErc20Balance(POL_MAINNET_RPC, TOKENS.polUsdt, wallet, 6),
    getNativeBalance(ARB_MAINNET_RPC, wallet),
    getErc20Balance(ARB_MAINNET_RPC, TOKENS.arbUsdc, wallet, 6),
    getErc20Balance(ARB_MAINNET_RPC, TOKENS.arbUsdt, wallet, 6),
    getNativeBalance(BASE_MAINNET_RPC, wallet),
    getErc20Balance(BASE_MAINNET_RPC, TOKENS.baseUsdc, wallet, 6),
    getErc20Balance(POL_AMOY_RPC, XET_AMOY_TOKEN, wallet, 18),
    getNativeBalance(POL_AMOY_RPC, wallet),
    dbQuery(
      `SELECT tx_hash, guild_id, incoterm, currency, created_at
       FROM xetcore_instances
       WHERE LOWER(creator_wallet) = LOWER($1) OR creator_wallet = ''
       ORDER BY created_at DESC
       LIMIT 10`,
      [wallet]
    ).catch(() => null),
  ]);

  const rawMainnet = [
    { symbol: "ETH", name: "Ether", balance: +ethMain.toFixed(6), price: prices.eth, network: "Ethereum Mainnet", isTestnet: false },
    { symbol: "USDC", name: "USD Coin", balance: +ethUsdc.toFixed(2), price: prices.usdc, network: "Ethereum Mainnet", isTestnet: false },
    { symbol: "USDT", name: "Tether USD", balance: +ethUsdt.toFixed(2), price: prices.usdt, network: "Ethereum Mainnet", isTestnet: false },
    { symbol: "POL", name: "Polygon", balance: +polMain.toFixed(4), price: prices.pol, network: "Polygon PoS", isTestnet: false },
    { symbol: "USDC", name: "USD Coin", balance: +(polUsdc + polUsdce).toFixed(2), price: prices.usdc, network: "Polygon PoS", isTestnet: false },
    { symbol: "USDT", name: "Tether USD", balance: +polUsdt.toFixed(2), price: prices.usdt, network: "Polygon PoS", isTestnet: false },
    { symbol: "ETH", name: "Ether", balance: +arbEth.toFixed(6), price: prices.eth, network: "Arbitrum One", isTestnet: false },
    { symbol: "USDC", name: "USD Coin", balance: +arbUsdc.toFixed(2), price: prices.usdc, network: "Arbitrum One", isTestnet: false },
    { symbol: "USDT", name: "Tether USD", balance: +arbUsdt.toFixed(2), price: prices.usdt, network: "Arbitrum One", isTestnet: false },
    { symbol: "ETH", name: "Ether", balance: +baseEth.toFixed(6), price: prices.eth, network: "Base Mainnet", isTestnet: false },
    { symbol: "USDC", name: "USD Coin", balance: +baseUsdc.toFixed(2), price: prices.usdc, network: "Base Mainnet", isTestnet: false },
  ].map((h) => ({
    ...h,
    valueUsd: +(h.balance * h.price).toFixed(2),
  }));

  // Show all non-zero mainnet balances, or the 4 core mainnet slots if wallet is empty
  const nonZeroMainnet = rawMainnet.filter((h) => h.balance > 0);
  const mainnetHoldings =
    nonZeroMainnet.length > 0
      ? nonZeroMainnet.sort((a, b) => b.valueUsd - a.valueUsd)
      : [rawMainnet[0], rawMainnet[3], rawMainnet[4], rawMainnet[6]];

  const testnetHoldings = [
    {
      symbol: "XET",
      name: "XETCore Token (Testnet)",
      balance: +xetAmoy.toFixed(4),
      price: 0,
      valueUsd: 0,
      network: "Polygon Amoy (80002)",
      isTestnet: true,
    },
    {
      symbol: "POL",
      name: "Polygon Gas (Testnet)",
      balance: +polAmoy.toFixed(4),
      price: 0,
      valueUsd: 0,
      network: "Polygon Amoy (80002)",
      isTestnet: true,
    },
  ];

  const totalUsd = +rawMainnet.reduce((acc, h) => acc + h.valueUsd, 0).toFixed(2);

  const transactions = (dbInstances?.rows || []).map((row) => ({
    hash: row.tx_hash,
    type: `Fincoterm ${row.incoterm}`,
    guild: row.guild_id,
    network: "polygon",
    amount: row.currency,
    status: "Confirmada On-Chain",
    timestamp: new Date(row.created_at).toISOString(),
  }));

  res.status(200).json({
    address: wallet,
    liveOnChain: true,
    networksScanned: ["Ethereum Mainnet", "Polygon PoS", "Arbitrum One", "Base Mainnet", "Polygon Amoy (Testnet)"],
    totalUsd,
    xetTestnetBalance: +xetAmoy.toFixed(4),
    holdings: mainnetHoldings,
    testnetHoldings,
    transactions,
  });
}
