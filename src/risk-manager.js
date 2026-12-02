
const RISK_RULES = Object.freeze({
  stopLossPercent: 10,
  takeProfitPercent: 20,
  maxOpenPositions: 5,
  maxTradeAmountUsd: 5,
  realTrading: false
});

function checkRisk(wallet, token) {
  if (!wallet || !Array.isArray(wallet.positions)) {
    throw new Error("Invalid paper wallet");
  }

  if (!token || typeof token.address !== "string" ||
      !token.address.trim()) {
    throw new Error("Invalid token address");
  }

  const cash = Number(wallet.cash);
  const price = Number(token.priceUsd);

  if (!Number.isFinite(cash) || cash < 0) {
    throw new Error("Invalid wallet balance");
  }

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Invalid token price");
  }

  const duplicate = wallet.positions.some(
    position => position.address === token.address
  );

  const checks = {
    validBalance: true,
    validPrice: true,
    noDuplicatePosition: !duplicate,
    positionLimit:
      wallet.positions.length < RISK_RULES.maxOpenPositions,
    sufficientCash:
      cash >= RISK_RULES.maxTradeAmountUsd
  };

  const approved = Object.values(checks).every(
    result => result === true
  );

  return {
    agent: "Risk Manager",
    approved,
    checks,
    tradeAmountUsd: RISK_RULES.maxTradeAmountUsd,
    realTrading: false,
    mode: "PAPER_ONLY"
  };
}

function checkExitRisk(position, currentPrice) {
  if (!position) {
    throw new Error("Invalid position");
  }

  const entryPrice = Number(position.entryPrice);
  const price = Number(currentPrice);

  if (
    !Number.isFinite(entryPrice) ||
    entryPrice <= 0 ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    throw new Error("Invalid price data");
  }

  const changePercent =
    ((price - entryPrice) / entryPrice) * 100;

  let action = "HOLD";

  if (changePercent <= -RISK_RULES.stopLossPercent) {
    action = "STOP_LOSS";
  } else if (changePercent >= RISK_RULES.takeProfitPercent) {
    action = "TAKE_PROFIT";
  }

  return {
    agent: "Risk Manager",
    action,
    changePercent: Number(changePercent.toFixed(2)),
    realTrading: false,
    mode: "PAPER_ONLY"
  };
}

export {
  RISK_RULES,
  checkRisk,
  checkExitRisk
};
