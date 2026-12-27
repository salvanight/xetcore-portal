async function getLiveSpotPrices() {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,usd-coin&vs_currencies=usd",
      { headers: { Accept: "application/json" } }
    );
    if (res.ok) {
      const d = await res.json();
      return {
        eth: Number(d?.ethereum?.usd) || 1578.09,
        usdc: Number(d?.["usd-coin"]?.usd) || 1.0,
      };
    }
  } catch {
    // fallback below
  }
  return { eth: 1578.09, usdc: 1.0 };
}

export default async function handler(req, res) {
  const { address } = req.query || {};
  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(String(address))) {
    return res.status(400).json({ error: "Dirección Ethereum inválida" });
  }

  const prices = await getLiveSpotPrices();

  const holdings = [
    { symbol: "XET", name: "XETCore Token", balance: 12500, price: 1.0, valueUsd: 12500.0, network: "Arbitrum Orbit L3" },
    { symbol: "USDC.e", name: "Bridged USDC (Escrow)", balance: 8420, price: prices.usdc, valueUsd: +(8420 * prices.usdc).toFixed(2), network: "Polygon" },
    { symbol: "ETH", name: "Ether", balance: 1.45, price: prices.eth, valueUsd: +(1.45 * prices.eth).toFixed(2), network: "Arbitrum" },
  ];

  const totalUsd = +holdings.reduce((acc, h) => acc + h.valueUsd, 0).toFixed(2);

  const transactions = [
    {
      hash: "0x8a4f2c91e7b04d6f3a1c5b9e8d2a7f4c1e6b3d8a9c0f5e2b7d4a1c6e8f9b0a12",
      type: "Meta-TX Relayer",
      guild: "FOOD_DRY",
      network: "polygon",
      amount: "250 XET",
      status: "Confirmada",
      timestamp: "2026-05-21T16:42:00Z"
    },
    {
      hash: "0x3c7d1e8a5f2b9c4d6e0a8f1b3c5d7e9a2b4c6d8e0f1a3b5c7d9e1f3a5b7c9d01",
      type: "Escrow Fincoterm",
      guild: "BULK_ENERGY",
      network: "arbitrum",
      amount: "4,200 USDC.e",
      status: "Confirmada",
      timestamp: "2026-05-19T11:18:00Z"
    },
    {
      hash: "0x9f1e2d3c4b5a69788796a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4",
      type: "Voto DAO (XIP-01)",
      guild: "GOVERNANCE",
      network: "arbitrum",
      amount: "12,500 XET",
      status: "Confirmada",
      timestamp: "2026-05-16T09:05:00Z"
    }
  ];

  res.status(200).json({ address, liveOnChain: false, totalUsd, holdings, transactions });
}
