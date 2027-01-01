import { dbQuery } from "../_db.js";
import { daoStore } from "../_data.js";
import { checkGlobalRateLimit, getClientIp } from "../_security.js";

function mapProposal(row, votesMap = {}) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    author: row.author,
    status: row.status,
    result: row.result || undefined,
    createdAt: new Date(row.created_at).toISOString(),
    endsAt: new Date(row.ends_at).toISOString(),
    votesFor: Number(row.votes_for),
    votesAgainst: Number(row.votes_against),
    votesAbstain: Number(row.votes_abstain),
    quorum: Number(row.quorum),
    voters: votesMap[row.id] || {},
  };
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const ip = getClientIp(req);
      const rl = await checkGlobalRateLimit({
        key: `dao_prop_ip:${ip}`,
        limit: 3,
        windowSeconds: 3600,
      });
      if (!rl.allowed) {
        return res
          .status(429)
          .json({ error: "Límite de propuestas DAO alcanzado (máx. 3/hora)." });
      }
      const { title, description, category, author } = req.body || {};
      if (!title || !description) {
        return res.status(400).json({ error: "El título y la descripción son obligatorios." });
      }

      const countRes = await dbQuery("SELECT COUNT(*)::int AS c FROM xetcore_dao_proposals");
      const nextNum = String((countRes?.rows[0]?.c ?? daoStore.proposals.length) + 1).padStart(2, "0");
      const id = `XIP-${nextNum}`;
      const endsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

      const ins = await dbQuery(
        `INSERT INTO xetcore_dao_proposals
          (id, title, description, category, author, status, votes_for, votes_against, votes_abstain, quorum, ends_at)
         VALUES ($1,$2,$3,$4,$5,'active',1000,0,0,150000,$6)
         RETURNING *`,
        [
          id,
          String(title).trim(),
          String(description).trim(),
          String(category || "Protocolo").trim(),
          String(author || "Miembro XETCore").trim(),
          endsAt,
        ]
      );

      if (ins?.rows[0]) {
        return res.status(201).json({ success: true, proposal: mapProposal(ins.rows[0]) });
      }
    }

    const [propRes, votesRes, xetUsersCount] = await Promise.all([
      dbQuery("SELECT * FROM xetcore_dao_proposals ORDER BY created_at DESC"),
      dbQuery("SELECT proposal_id, voter, choice FROM xetcore_dao_votes"),
      dbQuery("SELECT COUNT(*)::int AS c FROM xetcore_users").catch(() => null),
    ]);

    if (propRes) {
      const votesMap = {};
      const uniqueVoters = new Set();
      for (const v of votesRes?.rows || []) {
        if (!votesMap[v.proposal_id]) votesMap[v.proposal_id] = {};
        votesMap[v.proposal_id][v.voter] = v.choice;
        uniqueVoters.add(String(v.voter).toLowerCase());
      }

      const proposals = propRes.rows.map((r) => mapProposal(r, votesMap));
      const activeProposals = proposals.filter((p) => p.status === "active").length;
      const approvedProposals = proposals.filter((p) => p.result === "approved").length;
      const avgParticipation = proposals.length
        ? Math.round(
            proposals.reduce((acc, p) => {
              const total = p.votesFor + p.votesAgainst + p.votesAbstain;
              return acc + Math.min(100, (total / (p.quorum || 150000)) * 100);
            }, 0) / proposals.length
          )
        : 0;

      const registeredUsers = xetUsersCount?.rows[0]?.c ?? 0;
      const realParticipants = Math.max(registeredUsers, uniqueVoters.size);

      return res.status(200).json({
        persistent: true,
        governanceModel: "consultative-xip-council",
        bindingExecution: false,
        network: "Polygon Amoy Testnet (80002)",
        metrics: {
          totalMembers: realParticipants,
          uniqueVoters: uniqueVoters.size,
          activeProposals,
          approvedProposals,
          avgParticipation,
        },
        proposals,
      });
    }
  } catch (err) {
    console.error("[api/dao/proposals]", err);
  }

  return res.status(200).json({
    network: "Polygon Amoy Testnet (80002)",
    metrics: {
      totalMembers: 0,
      uniqueVoters: 0,
      activeProposals: daoStore.proposals.filter((p) => p.status === "active").length,
      approvedProposals: daoStore.proposals.filter((p) => p.result === "approved").length,
      avgParticipation: 0,
    },
    proposals: daoStore.proposals,
  });
}
