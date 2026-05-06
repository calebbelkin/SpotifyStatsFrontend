import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, "dist");
const railwayBaseUrl = process.env.RAILWAY_BASE_URL || "https://spotifyuserstats-production.up.railway.app";
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "spotify-app-ui-server" });
});

async function handleInsightsRequest(req, res) {
  const upstreamUrl = new URL("/insights", railwayBaseUrl);
  const userId = typeof req.query.userId === "string" ? req.query.userId : null;
  if (userId) {
    upstreamUrl.searchParams.set("userId", userId);
  }

  try {
    const response = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        error: "Failed to fetch weekly data",
        upstreamUrl: upstreamUrl.toString(),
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
      upstreamUrl: userId ? `${railwayBaseUrl}/insights?userId=${encodeURIComponent(userId)}` : `${railwayBaseUrl}/insights`,
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleMeRequest(req, res) {
  const upstreamUrl = new URL("/me", railwayBaseUrl);
  const category = typeof req.query.category === "string" ? req.query.category : "tracks";
  const timeRange = typeof req.query.timeRange === "string" ? req.query.timeRange : "short_term";
  const limit = typeof req.query.limit === "string" ? req.query.limit : "10";

  upstreamUrl.searchParams.set("category", category);
  upstreamUrl.searchParams.set("timeRange", timeRange);
  upstreamUrl.searchParams.set("limit", limit);

  try {
    const response = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        error: "Failed to fetch quiz tracks",
        upstreamUrl: upstreamUrl.toString(),
        upstreamStatus: response.status,
        upstreamBody: errorText.slice(0, 500),
      });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Failed to proxy /me request", error);
    res.status(500).json({
      error: "Failed to fetch quiz tracks",
      upstreamUrl: upstreamUrl.toString(),
      details: error instanceof Error ? error.message : String(error),
    });
  }
}

app.get("/api/insights", handleInsightsRequest);
app.get("/api/databyweek", handleInsightsRequest);
app.get("/me", handleMeRequest);
app.get("/login", (_req, res) => {
  //res.redirect(`${railwayBaseUrl}/insights`);
  res.redirect(`${railwayBaseUrl}/quiz`);
});

app.use(express.static(distDir));

app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, () => {
  console.log(`Express server listening on http://localhost:${port}`);
});
