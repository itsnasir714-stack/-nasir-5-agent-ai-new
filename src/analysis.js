
function analyzeToken(token) {
  const liquidity = Number(token?.liquidityUsd || 0);
  const volume = Number(token?.volume24hUsd || 0);
  const age = Number(token?.ageDays || 0);
  const change = Number(token?.change24h || 0);

  let score = 0;

  if (liquidity >= 50000) score += 30;
  if (volume >= 50000) score += 30;
  if (age >= 1) score += 20;
  if (change >= -20 && change <= 100) score += 20;

  let status = "HIGH_RISK";

  if (score >= 80) {
    status = "PAPER_WATCH";
  } else if (score >= 50) {
    status = "CAUTION";
  }

  return {
    agent: "Analysis Agent",
    token: token?.symbol || "Unknown",
    score,
    status,
    realTrading: false,
    mode: "PAPER_ONLY"
  };
}

export { analyzeToken };
