import { daoStore } from "../../../_data.js";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { id } = req.query || {};
  const { voter, choice, weight } = req.body || {};
  if (!voter || !["for", "against", "abstain"].includes(choice)) {
    return res.status(400).json({ error: "Votante y opción (for/against/abstain) son requeridos." });
  }

  const proposal = daoStore.proposals.find((p) => p.id === id);
  if (!proposal) {
    return res.status(404).json({ error: "Propuesta no encontrada." });
  }
  if (proposal.status !== "active") {
    return res.status(400).json({ error: "La votación para esta propuesta está cerrada." });
  }

  const votePower = Number(weight) > 0 ? Number(weight) : 2500;
  const prevChoice = proposal.voters?.[voter];
  if (prevChoice === "for") proposal.votesFor = Math.max(0, proposal.votesFor - votePower);
  if (prevChoice === "against") proposal.votesAgainst = Math.max(0, proposal.votesAgainst - votePower);
  if (prevChoice === "abstain") proposal.votesAbstain = Math.max(0, proposal.votesAbstain - votePower);

  if (choice === "for") proposal.votesFor += votePower;
  if (choice === "against") proposal.votesAgainst += votePower;
  if (choice === "abstain") proposal.votesAbstain += votePower;

  proposal.voters = proposal.voters || {};
  proposal.voters[voter] = choice;

  res.status(200).json({ success: true, proposal });
}
