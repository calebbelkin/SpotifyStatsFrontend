import { useEffect, useState } from "react";
import type { DragEvent, MouseEvent as ReactMouseEvent } from "react";

interface QuizTrack {
  id: number;
  name: string;
  artist: string;
  coverArt: string;
  score: number;
  rank: number;
}

interface MockTrackRecord {
  Artist?: string;
  Score?: string;
  Rank?: string;
  CoverArt?: string;
  Name?: string;
}

const MOCK_TRACKS: MockTrackRecord[] = [
  { Artist: "underscores", Score: "1.0", Rank: "1", CoverArt: "https://i.scdn.co/image/ab67616d0000b273cab898cdda3ee7d1e9b25646", Name: "The Peace" },
  { Artist: "ISOKNOCK", Score: "0.98989898989899", Rank: "2", CoverArt: "https://i.scdn.co/image/ab67616d0000b2732e7065930b54a5ff3a04e08e", Name: "4EVR" },
  { Artist: "underscores", Score: "0.9797979797979798", Rank: "3", CoverArt: "https://i.scdn.co/image/ab67616d0000b273cab898cdda3ee7d1e9b25646", Name: "Music" },
  { Artist: "underscores", Score: "0.9696969696969697", Rank: "4", CoverArt: "https://i.scdn.co/image/ab67616d0000b273cab898cdda3ee7d1e9b25646", Name: "Tell Me (U Want It)" },
  { Artist: "Yeat", Score: "0.9595959595959596", Rank: "5", CoverArt: "https://i.scdn.co/image/ab67616d0000b2737f18c4658caa4a3d47f2d978", Name: "Kant changë" },
  { Artist: "Justin Bieber", Score: "0.9494949494949495", Rank: "6", CoverArt: "https://i.scdn.co/image/ab67616d0000b273f46b9d202509a8f7384b90de", Name: "No Pressure" },
  { Artist: "xtcsyyy", Score: "0.9393939393939394", Rank: "7", CoverArt: "https://i.scdn.co/image/ab67616d0000b273abaddbd5dc9e3df0d9546d67", Name: "Watch Dis" },
  { Artist: "Justin Bieber", Score: "0.9292929292929293", Rank: "8", CoverArt: "https://i.scdn.co/image/ab67616d0000b273f46b9d202509a8f7384b90de", Name: "Mark My Words" },
  { Artist: "Yeat", Score: "0.9191919191919192", Rank: "9", CoverArt: "https://i.scdn.co/image/ab67616d0000b2738bec48cd14271058a813467d", Name: "Diëd B4" },
  { Artist: "King Krule", Score: "0.9090909090909091", Rank: "10", CoverArt: "https://i.scdn.co/image/ab67616d0000b2731fd868fb45d4f7715bfb3a7b", Name: "Seagirl" }
];

function normalizeMockTracks(records: MockTrackRecord[]): QuizTrack[] {
  return records
    .map((track, index) => {
      const name = track.Name?.trim();
      const artist = track.Artist?.trim();
      const coverArt = track.CoverArt?.trim() ?? "";
      const rank = Number(track.Rank);
      const score = Number(track.Score);

      if (!name || !artist || !Number.isFinite(rank)) {
        return null;
      }

      return {
        id: rank || index + 1,
        name,
        artist,
        coverArt,
        score: Number.isFinite(score) ? score : 0,
        rank,
      };
    })
    .filter((track): track is QuizTrack => track !== null)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 10);
}

async function fetchQuizTracks(): Promise<QuizTrack[]> {
  const searchParams = new URLSearchParams({
    category: "tracks",
    timeRange: "short_term",
    limit: "10",
  });
  const response = await fetch(`/me?${searchParams.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch quiz tracks: ${response.status}`);
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("Quiz tracks response was not an array");
  }

  return normalizeMockTracks(payload);
}

function shuffle(arr: QuizTrack[]): QuizTrack[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function ScoreDisplay({ userOrder, actualOrder }: { userOrder: QuizTrack[]; actualOrder: QuizTrack[] }) {
  const scores = userOrder.map((track, index) => {
    const actualIndex = actualOrder.findIndex((t: QuizTrack) => t.id === track.id);
    const diff = Math.abs(index - actualIndex);
    const points = Math.max(0, 10 - diff * 2);
    return { track, guessedRank: index + 1, actualRank: actualIndex + 1, points, diff };
  });
  const total = scores.reduce((sum: number, s) => sum + s.points, 0);
  const max = 100;
  const pct = Math.round((total / max) * 100);

  return (
    <div style={{ width: "100%", maxWidth: 5000 }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 80, fontFamily: "'Playfair Display', serif", color: "#f0c060", lineHeight: 1 }}>
          {total}<span style={{ fontSize: 32, color: "#888" }}>/{max}</span>
        </div>
        <div style={{ fontSize: 14, color: "#888", letterSpacing: 4, textTransform: "uppercase", marginTop: 8 }}>
          {pct >= 80 ? "You know yourself well" : pct >= 50 ? "Pretty good memory" : "Surprising results"}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {scores.map(({ track, guessedRank, actualRank, points, diff }) => (
          <div key={track.id} style={{
            display: "flex", alignItems: "center", gap: 14,
            background: diff === 0 ? "rgba(100,200,100,0.08)" : diff <= 1 ? "rgba(240,192,96,0.08)" : "rgba(200,80,80,0.08)",
            border: `1px solid ${diff === 0 ? "rgba(100,200,100,0.2)" : diff <= 1 ? "rgba(240,192,96,0.2)" : "rgba(200,80,80,0.2)"}`,
            borderRadius: 12, padding: "12px 16px"
          }}>
            <img src={track.coverArt} alt={track.name} style={{ width: 44, height: 44, borderRadius: 6, objectFit: "cover" }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: "#eee", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{track.name}</div>
              <div style={{ fontSize: 12, color: "#666" }}>{track.artist}</div>
            </div>
            <div style={{ textAlign: "center", minWidth: 60 }}>
              <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1 }}>you</div>
              <div style={{ fontSize: 18, color: "#aaa", fontFamily: "'Playfair Display', serif" }}>#{guessedRank}</div>
            </div>
            <div style={{ fontSize: 18, color: "#333" }}>→</div>
            <div style={{ textAlign: "center", minWidth: 60 }}>
              <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1 }}>actual</div>
              <div style={{ fontSize: 18, fontFamily: "'Playfair Display', serif", color: diff === 0 ? "#6dc87a" : diff <= 1 ? "#f0c060" : "#e06060" }}>#{actualRank}</div>
            </div>
            <div style={{ minWidth: 36, textAlign: "right", fontSize: 14, fontWeight: 700, color: points === 10 ? "#6dc87a" : points >= 6 ? "#f0c060" : "#888" }}>
              +{points}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DraggableList({ tracks, onOrderChange }: { tracks: QuizTrack[]; onOrderChange: (tracks: QuizTrack[]) => void }) {
  const [items, setItems] = useState(tracks);
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  useEffect(() => {
    onOrderChange(items);
  }, [items, onOrderChange]);

  const onDragStart = (e: DragEvent<HTMLDivElement>, idx: number) => {
    setDragging(idx);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    setOver(idx);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    if (dragging === null || dragging === idx) return;
    const next = [...items];
    const [moved] = next.splice(dragging, 1);
    next.splice(idx, 0, moved);
    setItems(next);
    setDragging(null);
    setOver(null);
  };

  const onDragEnd = () => { setDragging(null); setOver(null); };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    onOrderChange(next);
  };

  return (
    <div style={{ width: "100%", maxWidth: 600, display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((track, idx) => (
        <div
          key={track.id}
          draggable
          onDragStart={(e: DragEvent<HTMLDivElement>) => onDragStart(e, idx)}
          onDragOver={(e: DragEvent<HTMLDivElement>) => onDragOver(e, idx)}
          onDrop={(e: DragEvent<HTMLDivElement>) => onDrop(e, idx)}
          onDragEnd={onDragEnd}
          style={{
            display: "flex", alignItems: "center", gap: 14,
            background: dragging === idx ? "rgba(240,192,96,0.12)" : over === idx ? "rgba(240,192,96,0.07)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${over === idx ? "rgba(240,192,96,0.4)" : "rgba(255,255,255,0.08)"}`,
            borderRadius: 12, padding: "12px 16px",
            cursor: "grab", transition: "all 0.15s ease",
            transform: dragging === idx ? "scale(1.02)" : "scale(1)",
            opacity: dragging === idx ? 0.7 : 1,
            userSelect: "none"
          }}
        >
          <div style={{ fontSize: 13, color: "#555", fontFamily: "'Playfair Display', serif", minWidth: 24, textAlign: "center" }}>
            {idx + 1}
          </div>
          <img src={track.coverArt} alt={track.name} style={{ width: 46, height: 46, borderRadius: 8, objectFit: "cover" }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: "#eee", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{track.name}</div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{track.artist}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <button onClick={() => move(idx, idx - 1)} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#888", borderRadius: 4, width: 24, height: 20, cursor: "pointer", fontSize: 10 }}>▲</button>
            <button onClick={() => move(idx, idx + 1)} style={{ background: "rgba(255,255,255,0.06)", border: "none", color: "#888", borderRadius: 4, width: 24, height: 20, cursor: "pointer", fontSize: 10 }}>▼</button>
          </div>
          <div style={{ color: "#444", fontSize: 16, paddingLeft: 4 }}>⠿</div>
        </div>
      ))}
    </div>
  );
}

interface SpotifyQuizProps {
  variant?: "default" | "firstTime";
}

export default function SpotifyQuiz({ variant = "default" }: SpotifyQuizProps) {
  const [phase, setPhase] = useState<"intro" | "quiz" | "results">("intro");
  const [tracks, setTracks] = useState<QuizTrack[]>(() => normalizeMockTracks(MOCK_TRACKS));
  const [userOrder, setUserOrder] = useState<QuizTrack[]>([]);
  const [usingMockData, setUsingMockData] = useState(true);
  const isFirstTimeVariant = variant === "firstTime";

  useEffect(() => {
    setUserOrder(shuffle(tracks));
  }, [tracks]);

  useEffect(() => {
    let cancelled = false;

    const loadQuizTracks = async () => {
      try {
        const nextTracks = await fetchQuizTracks();
        if (cancelled || nextTracks.length === 0) return;
        setTracks(nextTracks);
        setUsingMockData(false);
      } catch (error) {
        console.error("Failed to load quiz tracks from /me", error);
        if (!cancelled) {
          setTracks(normalizeMockTracks(MOCK_TRACKS));
          setUsingMockData(true);
        }
      }
    };

    void loadQuizTracks();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d0d0d",
      color: "#eee",
      fontFamily: "'DM Sans', sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "60px 24px",
      position: "relative",
      overflow: "hidden"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />

      {/* background grain */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
        opacity: 0.4
      }} />

      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 700, display: "flex", flexDirection: "column", alignItems: "center" }}>

        {/* INTRO */}
        {phase === "intro" && (
          <div style={{ textAlign: "center", animation: "fadeUp 0.6s ease both" }}>
            <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }`}</style>
            <div style={{ fontSize: 11, letterSpacing: 6, textTransform: "uppercase", color: "#f0c060", marginBottom: 24 }}>
              {isFirstTimeVariant ? "Welcome To Spotify Insights" : "Your Listening History"}
            </div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(40px, 8vw, 72px)", fontWeight: 400, lineHeight: 1.1, margin: "0 0 20px", color: "#fff" }}>
              {isFirstTimeVariant ? (
                <>
                  Thanks for signing up.
                  <br />
                </>
              ) : (
                <>
                  How well do you
                  <br />
                  <em>know yourself?</em>
                </>
              )}
            </h1>
            <p style={{ color: "#666", fontSize: 16, lineHeight: 1.7, maxWidth: 420, margin: "0 auto 48px" }}>
              {isFirstTimeVariant
                ? "Check back in a week to see your data. In the meantime, take your top tracks quiz and see how well you know your listening history."
                : usingMockData
                  ? "We pulled your top 10 tracks from the mock fallback dataset. Drag them into what you think is the right order, then see how well your memory matches reality."
                  : "We pulled your top 10 tracks from Spotify this month. Drag them into what you think is the right order, then see how well your memory matches reality."}
            </p>
            <button
              onClick={() => setPhase("quiz")}
              disabled={tracks.length === 0}
              style={{
                background: "#f0c060", color: "#0d0d0d", border: "none",
                padding: "16px 48px", borderRadius: 100, fontSize: 14,
                fontWeight: 600, letterSpacing: 2, textTransform: "uppercase",
                cursor: tracks.length === 0 ? "not-allowed" : "pointer", transition: "transform 0.15s ease, box-shadow 0.15s ease",
                boxShadow: "0 0 40px rgba(240,192,96,0.2)",
                opacity: tracks.length === 0 ? 0.5 : 1,
              }}
              onMouseEnter={(e: ReactMouseEvent<HTMLButtonElement>) => {
                if (tracks.length > 0) e.currentTarget.style.transform = "scale(1.04)";
              }}
              onMouseLeave={(e: ReactMouseEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              {isFirstTimeVariant ? "Take The Quiz" : "Start Quiz"}
            </button>
          </div>
        )}

        {/* QUIZ */}
        {phase === "quiz" && (
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", animation: "fadeUp 0.5s ease both" }}>
            <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }`}</style>
            <div style={{ fontSize: 11, letterSpacing: 6, textTransform: "uppercase", color: "#f0c060", marginBottom: 12 }}>Rank Your Tracks</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 28, marginBottom: 8, textAlign: "center" }}>
              Order these from <em>#1 to #10</em>
            </h2>
            <p style={{ color: "#555", fontSize: 13, marginBottom: 36, textAlign: "center" }}>Drag to reorder, or use the arrows</p>

            <DraggableList tracks={userOrder} onOrderChange={setUserOrder} />

            <button
              onClick={() => setPhase("results")}
              style={{
                marginTop: 36, background: "#f0c060", color: "#0d0d0d",
                border: "none", padding: "14px 44px", borderRadius: 100,
                fontSize: 13, fontWeight: 600, letterSpacing: 2,
                textTransform: "uppercase", cursor: "pointer",
                boxShadow: "0 0 30px rgba(240,192,96,0.15)"
              }}
              onMouseEnter={(e: ReactMouseEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = "scale(1.04)"; }}
              onMouseLeave={(e: ReactMouseEvent<HTMLButtonElement>) => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              Reveal Results
            </button>
          </div>
        )}

        {/* RESULTS */}
        {phase === "results" && (
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", animation: "fadeUp 0.5s ease both" }}>
            <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }`}</style>
            <div style={{ fontSize: 11, letterSpacing: 6, textTransform: "uppercase", color: "#f0c060", marginBottom: 12 }}>Results</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 28, marginBottom: 36, textAlign: "center" }}>
              Here's how you did
            </h2>

            <ScoreDisplay userOrder={userOrder} actualOrder={tracks} />

            <button
              onClick={() => setPhase("intro")}
              style={{
                marginTop: 44, background: "transparent", color: "#f0c060",
                border: "1px solid rgba(240,192,96,0.3)", padding: "12px 36px",
                borderRadius: 100, fontSize: 12, fontWeight: 500,
                letterSpacing: 2, textTransform: "uppercase", cursor: "pointer"
              }}
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
