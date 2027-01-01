import { dbQuery } from "../../../_db.js";
import { checkGlobalRateLimit, getClientIp, verifyWalletSignature } from "../../../_security.js";

const POL_AMOY_RPC =
  process.env.POL_RPC_URL || "https://polygon-amoy-bor-rpc.publicnode.com";
const XET_AMOY_TOKEN =
  process.env.POL_XET_TOKEN_ADDRESS || "0xea439FBD0426890dC0fd7Ce0aDb9eb98c2Ae7195";

async function getOnChainXetWeight(voter) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(voter)) return 1000;
  try {
    const padded = voter.toLowerCase().replace(/^0x/, "").padStart(64, "0");
    const r = await fetch(POL_AMOY_RPC, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_call",
        params: [{ to: XET_AMOY_TOKEN, data: `0x70a08231${padded}` }, "latest"],
      }),
    });
    const j = await r.json();
    if (j?.result && j.result !== "0x") {
      const bal = Math.floor(Number(BigInt(j.result)) / 1e18);
      if (bal > 0) return Math.min(bal, 100000);
    }
  } catch {
    // fallback below
  }
  return 1000;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const ip = getClientIp(req);
  const rl = await checkGlobalRateLimit({
    key: `dao_vote_ip:${ip}`,
    limit: 10,
    windowSeconds: 3600,
  });
  if (!rl.allowed) {
    return res.status(429).json({ error: "Límite de votos por hora alcanzado." });
  }

  const { id } = req.query || {};
  const { voter, choice, signature, signedMessage } = req.body || {};
  const cleanVoter = String(voter || "").trim().toLowerCase();

  if (!cleanVoter || !["for", "against", "abstain"].includes(choice)) {
    return res
      .status(400)
      .json({ error: "Votante y opción (for/against/abstain) son requeridos." });
  }

  try {
    const propRes = await dbQuery("SELECT * FROM xetcore_dao_proposals WHERE id = $1 LIMIT 1", [
      id,
    ]);
    const prop = propRes?.rows[0];
    if (!prop) {
      return res.status(404).json({ error: "Propuesta no encontrada." });
    }
    if (prop.status !== "active") {
      return res.status(400).json({ error: "La votación para esta propuesta está cerrada." });
    }

    // Anti-spoofing: only grant on-chain XET weight if caller cryptographically signed with that wallet
    const signatureVerified =
      /^0x[a-fA-F0-9]{40}$/.test(cleanVoter) &&
      verifyWalletSignature(cleanVoter, signedMessage, signature);
    const votePower = signatureVerified ? await getOnChainXetWeight(cleanVoter) : 100;

    // Check previous vote by this voter
    const prevRes = await dbQuery(
      "SELECT choice, weight FROM xetcore_dao_votes WHERE proposal_id = $1 AND voter = $2",
      [id, cleanVoter]
    );
    const prev = prevRes?.rows[0];

    let vFor = Number(prop.votes_for);
    let vAgainst = Number(prop.votes_against);
    let vAbstain = Number(prop.votes_abstain);

    if (prev) {
      const pw = Number(prev.weight);
      if (prev.choice === "for") vFor = Math.max(0, vFor - pw);
      if (prev.choice === "against") vAgainst = Math.max(0, vAgainst - pw);
      if (prev.choice === "abstain") vAbstain = Math.max(0, vAbstain - pw);
    }

    if (choice === "for") vFor += votePower;
    if (choice === "against") vAgainst += votePower;
    if (choice === "abstain") vAbstain += votePower;

    await dbQuery(
      `INSERT INTO xetcore_dao_votes (proposal_id, voter, choice, weight)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (proposal_id, voter)
       DO UPDATE SET choice = $3, weight = $4, created_at = NOW()`,
      [id, cleanVoter, choice, votePower]
    );

    const upd = await dbQuery(
      `UPDATE xetcore_dao_proposals
       SET votes_for = $1, votes_against = $2, votes_abstain = $3
       WHERE id = $4
       RETURNING *`,
      [vFor, vAgainst, vAbstain, id]
    );

    const row = upd.rows[0];
    return res.status(200).json({
      success: true,
      votePower,
      proposal: {
        id: row.id,
        title: row.title,
        description: row.description,
        category: row.category,
        author: row.author,
        status: row.status,
        createdAt: new Date(row.created_at).toISOString(),
        endsAt: new Date(row.ends_at).toISOString(),
        votesFor: Number(row.votes_for),
        votesAgainst: Number(row.votes_against),
        votesAbstain: Number(row.votes_abstain),
        quorum: Number(row.quorum),
      },
    });
  } catch (err) {
    console.error("[api/dao/vote]", err);
    return res.status(500).json({ error: "Error registrando voto DAO." });
  }
}
