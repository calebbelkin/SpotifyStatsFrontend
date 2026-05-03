import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, "dist");
const railwayBaseUrl = process.env.RAILWAY_BASE_URL || "https://spotifyuserstats-production.up.railway.app";
const weeklyDataUrl = `${railwayBaseUrl}/insights`;

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "spotify-app-ui-server" });
});

async function handleInsightsRequest(_req, res) {
  try {
    const response = await fetch(weeklyDataUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        error: "Failed to fetch weekly data",
        upstreamUrl: weeklyDataUrl,
        upstreamStatus: response.status,
        upstreamBody: errorText.slice(0, 500),
      });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Failed to proxy insights request", error);
    res.status(500).json({
      error: "Failed to fetch weekly data",
      upstreamUrl: weeklyDataUrl,
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

app.get("/api/insights", handleInsightsRequest);
app.get("/api/databyweek", handleInsightsRequest);
app.get("/login", (_req, res) => {
  res.redirect(`${railwayBaseUrl}/insights`);
});

app.use(express.static(distDir));

app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, () => {
  console.log(`Express server listening on http://localhost:${port}`);
});
