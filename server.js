
import http from "node:http";
import {
  createDemoWallet,
  runAgentPipeline
} from "./src/agent-runner.js";

const PORT = Number(process.env.PORT) || 3000;

const wallet = createDemoWallet();

let scanRunning = false;

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  res.end(JSON.stringify(data, null, 2));
}

function getWalletSummary() {
  const openPL = wallet.positions.reduce(
    (total, position) => {
      const currentPrice = Number(position.currentPrice);

      if (!Number.isFinite(currentPrice)) {
        return total;
      }

      return total +
        (currentPrice - position.entryPrice) *
        position.quantity;
    },
    0
  );

  return {
    cash: wallet.cash,
    realizedPL: wallet.realizedPL,
    openPositions: wallet.positions.length,
    openPL,
    totalEquity: wallet.cash +
      wallet.positions.reduce(
        (total, position) => total + position.investedUsd,
        0
      ) + openPL,
    mode: "PAPER_ONLY",
    realTrading: false
  };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(
      req.url,
      `http://${req.headers.host || "localhost"}`
    );

    if (req.method === "GET" && url.pathname === "/") {
      return sendJSON(res, 200, {
        name: "NASIR 5 AGENT AI",
        status: "ONLINE",
        mode: "PAPER_ONLY",
        realTrading: false,
        agents: [
          "Scanner Agent",
          "Safety Agent",
          "Analysis Agent",
          "Trading Agent",
          "Risk Manager"
        ],
        endpoints: [
          "GET /api/status",
          "GET /api/wallet",
          "POST /api/scan"
        ]
      });
    }

    if (req.method === "GET" && url.pathname === "/api/status") {
      return sendJSON(res, 200, {
        status: scanRunning ? "SCANNING" : "READY",
        mode: "PAPER_ONLY",
        realTrading: false
      });
    }

    if (req.method === "GET" && url.pathname === "/api/wallet") {
      return sendJSON(res, 200, getWalletSummary());
    }

    if (req.method === "POST" && url.pathname === "/api/scan") {
      if (scanRunning) {
        return sendJSON(res, 409, {
          error: "A scan is already running"
        });
      }

      scanRunning = true;

      try {
        const result = await runAgentPipeline(wallet);

        return sendJSON(res, 200, result);
      } finally {
        scanRunning = false;
      }
    }

    return sendJSON(res, 404, {
      error: "Route not found"
    });
  } catch (error) {
    console.error("Server error:", error.message);

    return sendJSON(res, 500, {
      error: "Internal server error",
      mode: "PAPER_ONLY",
      realTrading: false
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`NASIR 5 AGENT AI running on port ${PORT}`);
  console.log("Mode: PAPER ONLY");
  console.log("Real trading: DISABLED");
});
