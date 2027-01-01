import { GUILD_NETWORK_MAP } from "./_data.js";
import { dbQuery } from "./_db.js";

async function fetchBlockNumber(rpcUrl) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const r = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!r.ok) return null;
    const j = await r.json();
    return j?.result ? parseInt(j.result, 16) : null;
  } catch {
    return null;
  }
}

async function probeL3Node(id, label, region, role, baseUrl) {
  if (!baseUrl || baseUrl === "standby" || baseUrl === "disabled") {
    return { id, label, region, role, status: "standby", latencyMs: null };
  }
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const r = await fetch(`${cleanUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    const latencyMs = Date.now() - start;
    if (!r.ok) {
      return { id, label, region, role, status: "degraded", latencyMs, httpStatus: r.status };
    }
    const body = await r.json().catch(() => ({}));
    return {
      id,
      label,
      region: body?.region || region,
      role: body?.role || role,
      status: body?.status === "ok" ? "online" : "degraded",
      latencyMs,
      timestamp: body?.timestamp || new Date().toISOString(),
    };
  } catch {
    return { id, label, region, role, status: "offline", latencyMs: Date.now() - start };
  }
}

export default async function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");
  const arbRpc = process.env.ARB_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc";
  const polRpc = process.env.POL_RPC_URL || "https://polygon-amoy-bor-rpc.publicnode.com";
  const node2Url = process.env.XETCORE_NODE2_URL || "https://node2.xetcore.com";
  const node3Url = process.env.XETCORE_NODE3_URL ?? "standby";

  const [arbBlock, polBlock, node2, node3, statsRes] = await Promise.all([
    fetchBlockNumber(arbRpc),
    fetchBlockNumber(polRpc),
    probeL3Node("node2-gcp", "Watchdog / Relayer Node 2 (US-Central)", "us-central1", "health-watchdog", node2Url),
    probeL3Node("node3-aws", "Watchdog / Relayer Node 3 (US-East · Standby)", "us-east-1", "standby-backup", node3Url),
    dbQuery(
      `SELECT
        (SELECT COUNT(*)::int FROM xetcore_templates) AS templates,
        (SELECT COUNT(*)::int FROM xetcore_instances) AS instances,
        (SELECT COUNT(*)::int FROM xetcore_dao_proposals) AS proposals`
    ).catch(() => null),
  ]);

  const l3Nodes = [node2, node3];
  const activeNodes = l3Nodes.filter((n) => n.status !== "standby");
  const onlineNodes = activeNodes.filter((n) => n.status === "online").length;

  res.status(200).json({
    status: "ok",
    executionMode: "polygon-amoy-testnet",
    l3RollupStatus: "roadmap-staging",
    relayerAddress:
      process.env.XETCORE_RELAYER_ADDRESS || "0x96969Bc4290C8f8B86358bF17854f1e3b9E4Eba9",
    l3Cluster: {
      onlineNodes,
      totalActiveNodes: activeNodes.length,
      failoverReady: onlineNodes >= 1,
      nodes: l3Nodes,
    },
    metrics: statsRes?.rows?.[0] || { templates: 0, instances: 0, proposals: 0 },
    networks: {
      arbitrum: {
        rpc: arbRpc,
        chainId: 421614,
        oracle: process.env.ARB_ORACLE_ADDRESS || "Pending Arbitrum Sepolia Faucet",
        latestBlock: arbBlock ?? "Arbitrum Sepolia Ready",
      },
      polygon: {
        rpc: polRpc,
        chainId: Number(process.env.POL_CHAIN_ID || 80002),
        oracle:
          process.env.POL_ORACLE_ADDRESS || "0x48fb5bAE2C63008DB631BC29777d392CD08cE852",
        xetToken:
          process.env.POL_XET_TOKEN_ADDRESS || "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195",
        latestBlock: polBlock ?? "Polygon Amoy Ready",
      },
    },
    contracts: {
      XetcoreGasToken:
        process.env.POL_XET_TOKEN_ADDRESS || "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195",
      XetcoreOptimisticOracle:
        process.env.POL_ORACLE_ADDRESS || "0x48fb5bAE2C63008DB631BC29777d392CD08cE852",
      SafeInverMirror:
        process.env.XETCORE_SAFEINVER_MIRROR || "0x1C882427f722d80F74bB4e25325cBD270F31fd7A",
      WrapSPVAndOTCMirror:
        process.env.XETCORE_WRAPSPV_MIRROR || "0x33ac9eEe11b94912B1ad601190B5eb1697Cc538E",
      UbicatedEcosystemAnchor:
        process.env.XETCORE_ECOSYSTEM_ANCHOR || "0xDb8651ED54Dc021e464FE201beFeDCb4dC171091",
    },
    guildRouter: GUILD_NETWORK_MAP,
  });
}
