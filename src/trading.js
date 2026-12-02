
const PAPER_CONFIG = {
  startingCash: 100,
  tradeAmount: 5,
  maxOpenPositions: 5,
  realTrading: false
};

function openPaperTrade(wallet, token) {
  if (!wallet || !Array.isArray(wallet.positions)) {
    throw new Error("Invalid paper wallet");
  }

  if (!token || !token.address) {
    throw new Error("Invalid token");
  }

  const price = Number(token.priceUsd);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Invalid token price");
  }

  if (
    wallet.positions.some(
      position => position.address === token.address
    )
  ) {
    return { success: false, message: "Position already open" };
  }

  if (wallet.positions.length >= PAPER_CONFIG.maxOpenPositions) {
    return { success: false, message: "Maximum positions reached" };
  }

  if (Number(wallet.cash) < PAPER_CONFIG.tradeAmount) {
    return { success: false, message: "Insufficient demo cash" };
  }

  const quantity = PAPER_CONFIG.tradeAmount / price;

  const position = {
    name: token.name || "Unknown",
    symbol: token.symbol || "Unknown",
    address: token.address,
    entryPrice: price,
    quantity,
    investedUsd: PAPER_CONFIG.tradeAmount,
    mode: "PAPER_ONLY"
  };

  wallet.cash = Number(wallet.cash) - PAPER_CONFIG.tradeAmount;
  wallet.positions.push(position);

  return {
    success: true,
    message: "Paper trade opened",
    position,
    realTrading: false
  };
}

function closePaperTrade(wallet, address, currentPrice) {
  if (!wallet || !Array.isArray(wallet.positions)) {
    throw new Error("Invalid paper wallet");
  }

  const price = Number(currentPrice);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Invalid closing price");
  }

  const index = wallet.positions.findIndex(
    position => position.address === address
  );

  if (index === -1) {
    return { success: false, message: "Position not found" };
  }

  const position = wallet.positions[index];
  const receivedUsd = position.quantity * price;
  const profitLoss = receivedUsd - position.investedUsd;

  wallet.cash = Number(wallet.cash) + receivedUsd;
  wallet.realizedPL =
    Number(wallet.realizedPL || 0) + profitLoss;

  wallet.positions.splice(index, 1);

  return {
    success: true,
    message: "Paper trade closed",
    receivedUsd,
    profitLoss,
    realTrading: false
  };
}

export {
  PAPER_CONFIG,
  openPaperTrade,
  closePaperTrade
};
