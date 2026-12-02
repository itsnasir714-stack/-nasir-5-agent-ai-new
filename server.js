import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createDemoWallet, runAgentPipeline } from "./src/agent-runner.js";

const PORT = Number(process.env.PORT || 3000);
const dashboardPath = new URL("./public/index.html", import.meta.url);

const wallet = createDemoWallet();

function sendJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function getWalletSummary() {
  const invested = wallet.positions.reduce(
    (total, position) =>
      total + Number(position.amountUsd || 0),
    0
  );

  return {
    cash: wallet.cash,
    realizedPL: wallet.realizedPL,
    positions: wallet.positions,
    totalEquity: wallet.cash + invested,
    mode: "PAPER_ONLY",
    realTrading: false
  };
}

const server = createServer(async (req, res) => {
  const pathname = new URL(
    req.url,
    `http://${req.headers.host || "localhost"}`
  ).pathname;

  try {
    if (req.method === "GET" && pathname === "/") {
      const html = await readFile(dashboardPath);

      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      });

      return res.end(html);
    }

    if (req.method === "GET" && pathname === "/api/status") {
      return sendJSON(res, 200, {
        status: "ONLINE",
        project: "NASIR 5 AGENT AI",
        mode: "PAPER_ONLY",
        realTrading: false
      });
    }

    if (req.method === "GET" && pathname === "/api/wallet") {
      return sendJSON(res, 200, getWalletSummary());
    }

    if (req.method === "POST" && pathname === "/api/scan") {
      const result = await runAgentPipeline(wallet);

      return sendJSON(res, 200, {
        ...result,
        wallet: getWalletSummary()
      });
    }

    return sendJSON(res, 404, {
      error: "Route not found"
    });

  } catch (error) {
    console.error("Server error:", error);

    return sendJSON(res, 500, {
      error: "Server error",
      message: error.message
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`NASIR 5 AGENT AI running on port ${PORT}`);
  console.log("Mode: PAPER ONLY");
});
