import { daoStore } from "../_data.js";

export default function handler(req, res) {
  if (req.method === "POST") {
    const { title, description, category, author } = req.body || {};
    if (!title || !description) {
      return res.status(400).json({ error: "El título y la descripción son obligatorios." });
    }
    const nextNum = String(daoStore.proposals.length + 1).padStart(2, "0");
    const newProposal = {
      id: `XIP-${nextNum}`,
      title: String(title).trim(),
      description: String(description).trim(),
      category: category || "Protocolo",
      author: author || "Miembro XETCore",
      status: "active",
      createdAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      votesFor: 1000,
      votesAgainst: 0,
      votesAbstain: 0,
      quorum: 150000,
      voters: {},
    };
    daoStore.proposals.unshift(newProposal);
    return res.status(201).json({ success: true, proposal: newProposal });
  }

  const activeCount = daoStore.proposals.filter((p) => p.status === "active").length;
  const approvedCount = daoStore.proposals.filter((p) => p.result === "approved").length;
  const avgParticipation = daoStore.proposals.length
    ? Math.round(
        daoStore.proposals.reduce((acc, p) => {
          const totalVotes = p.votesFor + p.votesAgainst + p.votesAbstain;
          return acc + Math.min(100, (totalVotes / (p.quorum || 150000)) * 100);
        }, 0) / daoStore.proposals.length
      )
    : 0;

  res.status(200).json({
    metrics: {
      totalMembers: daoStore.totalMembers,
      activeProposals: activeCount,
      approvedProposals: approvedCount,
      avgParticipation,
    },
    proposals: daoStore.proposals,
  });
}
