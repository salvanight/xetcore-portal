import { GUILD_NETWORK_MAP } from "./_data.js";

export default function handler(_req, res) {
  const tokens = [
    {
      id: "xet",
      symbol: "XET",
      name: "XETCore Token",
      network: "Arbitrum Orbit L3 / Polygon",
      contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
      price: 1.42,
      change24h: 4.85,
      volume24h: 18450000,
      marketCap: 142000000,
      totalSupply: 100000000,
      onChainSynced: true,
      category: "Gobernanza & Oráculo",
      sparkline: [1.28, 1.31, 1.30, 1.35, 1.38, 1.40, 1.42]
    },
    {
      id: "usdc-e",
      symbol: "USDC.e",
      name: "Bridged USD Coin (Fincoterm Escrow)",
      network: "Polygon / Arbitrum",
      contractAddress: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
      price: 1.00,
      change24h: 0.02,
      volume24h: 94200000,
      marketCap: 420000000,
      totalSupply: 420000000,
      onChainSynced: true,
      category: "Liquidación Trade Finance",
      sparkline: [1.0, 1.0, 0.999, 1.0, 1.001, 1.0, 1.0]
    },
    {
      id: "arb",
      symbol: "ARB",
      name: "Arbitrum Settlement Gas",
      network: "Arbitrum Sepolia / Orbit",
      contractAddress: "0x912CE59144191C1204E64559FE8253a0e49E6548",
      price: 0.96,
      change24h: 2.14,
      volume24h: 312000000,
      marketCap: 3840000000,
      totalSupply: 10000000000,
      onChainSynced: true,
      category: "Capa L2/L3",
      sparkline: [0.91, 0.92, 0.94, 0.93, 0.95, 0.95, 0.96]
    },
    {
      id: "pol",
      symbol: "POL",
      name: "Polygon Ecosystem Token",
      network: "Polygon PoS / zkEVM",
      contractAddress: "0x0000000000000000000000000000000000001010",
      price: 0.54,
      change24h: -1.12,
      volume24h: 198400000,
      marketCap: 5400000000,
      totalSupply: 10000000000,
      onChainSynced: true,
      category: "Capa L2/L3",
      sparkline: [0.56, 0.55, 0.55, 0.54, 0.55, 0.53, 0.54]
    },
    {
      id: "eth",
      symbol: "ETH",
      name: "Ethereum (DA & Settlement)",
      network: "Ethereum / Arbitrum",
      contractAddress: "0x0000000000000000000000000000000000000000",
      price: 3285.50,
      change24h: 1.76,
      volume24h: 14200000000,
      marketCap: 394000000000,
      totalSupply: 120200000,
      onChainSynced: true,
      category: "Liquidación L1",
      sparkline: [3190, 3210, 3240, 3220, 3260, 3275, 3285.5]
    }
  ];

  res.status(200).json({
    updatedAt: new Date().toISOString(),
    networks: {
      arbitrumBlock: null,
      polygonBlock: null,
      guildsSupported: Object.keys(GUILD_NETWORK_MAP).length,
    },
    tokens,
  });
}
