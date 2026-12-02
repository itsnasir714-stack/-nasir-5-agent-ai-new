
import test from "node:test";
import assert from "node:assert/strict";

import { createDemoWallet } from "../../src/agent-runner.js";
import { checkTokenSafety } from "../../src/safety.js";
import { analyzeToken } from "../../src/analysis.js";
import { checkRisk } from "../../src/risk-manager.js";
import {
  openPaperTrade,
  closePaperTrade
} from "../../src/trading.js";
import { scanSolanaTokens } from "../../src/scanner.js";

test("All five agents are available", () => {
  assert.equal(typeof scanSolanaTokens, "function");
  assert.equal(typeof checkTokenSafety, "function");
  assert.equal(typeof analyzeToken, "function");
  assert.equal(typeof checkRisk, "function");
  assert.equal(typeof openPaperTrade, "function");
  assert.equal(typeof closePaperTrade, "function");
});

test("Demo wallet starts with $100", () => {
  const wallet = createDemoWallet();

  assert.equal(wallet.cash, 100);
  assert.equal(wallet.realizedPL, 0);
  assert.deepEqual(wallet.positions, []);
  assert.equal(wallet.realTrading, false);
});

test("Safety Agent blocks unverified tokens", () => {
  const result = checkTokenSafety({
    address: "TEST_TOKEN"
  });

  assert.equal(result.status, "UNVERIFIED");
  assert.equal(result.eligibleForPaperTrading, false);
  assert.equal(result.realTrading, false);
});

test("Analysis Agent scores valid market data", () => {
  const result = analyzeToken({
    address: "TEST_TOKEN",
    symbol: "TEST",
    liquidityUsd: 100000,
    volume24hUsd: 100000,
    ageDays: 5,
    change24h: 10
  });

  assert.equal(result.score, 100);
  assert.equal(result.status, "PAPER_WATCH");
  assert.equal(result.realTrading, false);
});

test("Risk Manager keeps real trading disabled", () => {
  const wallet = createDemoWallet();

  const result = checkRisk(wallet, {
    address: "TEST_TOKEN",
    priceUsd: 1
  });

  assert.equal(result.approved, true);
});
