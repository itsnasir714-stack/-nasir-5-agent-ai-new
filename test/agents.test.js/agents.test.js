
import test from "node:test";
import assert from "node:assert/strict";

import { createDemoWallet } from "../src/agent-runner.js";
import { checkTokenSafety } from "../src/safety.js";
import { analyzeToken } from "../src/analysis.js";
import {
  checkRisk,
  checkExitRisk
} from "../src/risk-manager.js";
import {
  openPaperTrade,
  closePaperTrade
} from "../src/trading.js";
import { scanSolanaTokens } from "../src/scanner.js";

test("Scanner Agent function exists", () => {
  assert.equal(typeof scanSolanaTokens, "function");
});

test("Safety Agent blocks unverified tokens", () => {
  const result = checkTokenSafety({
    address: "TEST_TOKEN"
  });

  assert.equal(result.status, "UNVERIFIED");
  assert.equal(result.eligibleForPaperTrading, false);
  assert.equal(result.realTrading, false);
});

test("Analysis Agent scores valid token data", () => {
  const result = analyzeToken({
    address: "TEST_TOKEN",
    symbol: "TEST",
    liquidityUsd: 50000,
    volume24hUsd: 50000,
    ageDays: 1,
    change24h: 0
  });

  assert.equal(result.score, 100);
  assert.equal(result.status, "PAPER_WATCH");
  assert.equal(result.realTrading, false);
});

test("Analysis Agent rejects invalid token data", () => {
  assert.throws(() => analyzeToken(null));
});

test("Trading and Risk Manager functions exist", () => {
  assert.equal(typeof openPaperTrade, "function");
  assert.equal(typeof closePaperTrade, "function");
  assert.equal(typeof checkRisk, "function");
  assert.equal(typeof checkExitRisk, "function");
});

test("Demo wallet starts with $100 and no positions", () => {
  const wallet = createDemoWallet();

  assert.equal(wallet.cash, 100);
  assert.equal(wallet.positions.length, 0);
  assert.equal(wallet.realTrading, false);
});
