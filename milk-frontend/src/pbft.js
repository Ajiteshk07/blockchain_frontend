export function runPBFTConsensus(batch) {
  const nodes = [
    { id: 1, status: "agree" },
    { id: 2, status: Math.random() > 0.2 ? "agree" : "disagree" },
    { id: 3, status: Math.random() > 0.1 ? "agree" : "disagree" },
    { id: 4, status: Math.random() > 0.3 ? "agree" : "disagree" },
  ];

  const approvals = nodes.filter(n => n.status === "agree").length;
  const consensusReached = approvals >= 3; // ≥ 3 of 4 nodes = 75%

  return {
    nodes,
    consensusReached,
  };
}
