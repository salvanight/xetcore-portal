import { GUILD_NETWORK_MAP } from "./_data.js";

export default function handler(_req, res) {
  res.status(200).json({
    status: "ok",
    relayerAddress: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    networks: {
      arbitrum: {
        rpc: "https://sepolia-rollup.arbitrum.io/rpc",
        oracle: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
        latestBlock: "Orbit L3 Ready",
      },
      polygon: {
        rpc: "https://polygon-rpc.com",
        oracle: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
        latestBlock: "Polygon PoS Ready",
      },
    },
    guildRouter: GUILD_NETWORK_MAP,
  });
}
