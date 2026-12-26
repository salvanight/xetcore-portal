// In-memory serverless catalog for Vercel production demo (local dev proxies to real Hardhat node via Relayer!)
export const serverlessTemplates = [
  {
    templateId: "0x0480d00ac4f3b19c3a2884003c49c50f431bc978463948a0e456964bf570807c",
    guildId: "LOGISTICS",
    incoterm: "CIP",
    currency: "USDC.e",
    tranchePcts: [100],
    conditionCount: 1,
    implementation: "0x5E3d0fdE6f793B3115A9E7f5EBC195bbeeD35d6C",
    creator: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    createdAt: 1798410349,
    usageCount: 3,
  },
  {
    templateId: "0x8067a7b9f23554aa816f09a7e9560e1323cff4924c0661f461ebf5bda7914ec7",
    guildId: "PERISHABLES",
    incoterm: "DAP",
    currency: "USDC.e",
    tranchePcts: [40, 60],
    conditionCount: 2,
    implementation: "0x5E3d0fdE6f793B3115A9E7f5EBC195bbeeD35d6C",
    creator: "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9",
    createdAt: 1798410382,
    usageCount: 5,
  },
  {
    templateId: "0x3c91f4d28b71a04e66c81d9a42e501bc7712e9a104f58d12c30a9f8b71e24c10",
    guildId: "FOOD_DRY",
    incoterm: "CIP",
    currency: "USDC.e",
    tranchePcts: [30, 50, 20],
    conditionCount: 3,
    implementation: "0x5E3d0fdE6f793B3115A9E7f5EBC195bbeeD35d6C",
    creator: "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9",
    createdAt: 1798410410,
    usageCount: 8,
  },
];

export let serverlessDeploymentCount = 16;
export function incrementDeployments() {
  serverlessDeploymentCount += 1;
  return serverlessDeploymentCount;
}
