import { BrowserRouter, Routes, Route } from "react-router-dom";
import RevealLineChart from "./RevealLineChart";

function LandingPage() {
  const handleLoginClick = () => {
    window.location.assign("/login");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        boxSizing: "border-box",
        background:
          "radial-gradient(circle at top, rgba(30, 215, 96, 0.18), transparent 34%), linear-gradient(160deg, #07110b 0%, #0c1710 45%, #111111 100%)",
        color: "#f4f1e8",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
        rel="stylesheet"
      />

      <div
        style={{
          width: "100%",
          maxWidth: 1040,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)",
          gap: 28,
          alignItems: "stretch",
        }}
      >
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 32,
            padding: "48px 40px",
            background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 30px 90px rgba(0,0,0,0.35)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "auto -60px -90px auto",
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(30,215,96,0.28), transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 14px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(244,241,232,0.78)",
              fontSize: 12,
              letterSpacing: 1.8,
              textTransform: "uppercase",
            }}
          >
            Spotify Insights
          </div>

          <h1
            style={{
              margin: "28px 0 16px",
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(40px, 7vw, 76px)",
              lineHeight: 0.94,
              letterSpacing: "-0.04em",
            }}
          >
            Turn your listening
            <br />
            history into a story.
          </h1>

          <p
            style={{
              margin: 0,
              maxWidth: 560,
              fontSize: 18,
              lineHeight: 1.65,
              color: "rgba(244,241,232,0.72)",
            }}
          >
            Log in with Spotify to generate a visual recap of your top songs, streaks,
            re-entries, and weekly chart movement.
          </p>

          <div
            style={{
              marginTop: 34,
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              alignItems: "center",
            }}
          >
            <button
              onClick={handleLoginClick}
              style={{
                border: "none",
                borderRadius: 999,
                background: "#1ed760",
                color: "#07110b",
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: 0.4,
                padding: "18px 26px",
                cursor: "pointer",
                boxShadow: "0 16px 40px rgba(30,215,96,0.28)",
              }}
            >
              Log In With Spotify
            </button>

            <span
              style={{
                color: "rgba(244,241,232,0.46)",
                fontSize: 13,
                letterSpacing: 0.6,
              }}
            >
              You&apos;ll be redirected to Spotify securely.
            </span>
          </div>
        </section>

        <aside
          style={{
            borderRadius: 32,
            padding: "32px 28px",
            background: "linear-gradient(180deg, rgba(18,32,23,0.92), rgba(9,14,11,0.9))",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 26px 70px rgba(0,0,0,0.3)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div>
            <div
              style={{
                color: "#1ed760",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 2.2,
                marginBottom: 14,
              }}
            >
              What you get
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              {[
                "Weekly top 10 chart progression",
                "Highlight cards for streaks and re-entries",
                "Song artwork, previews, and rank movement",
              ].map((item) => (
                <div
                  key={item}
                  style={{
                    padding: "14px 16px",
                    borderRadius: 18,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    color: "rgba(244,241,232,0.82)",
                    lineHeight: 1.5,
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: "18px 18px 20px",
              borderRadius: 22,
              background:
                "linear-gradient(135deg, rgba(30,215,96,0.14), rgba(255,255,255,0.03))",
              border: "1px solid rgba(30,215,96,0.2)",
            }}
          >
            <div
              style={{
                color: "rgba(244,241,232,0.56)",
                textTransform: "uppercase",
                fontSize: 11,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              Next step
            </div>
            <div
              style={{
                fontSize: 20,
                fontFamily: "'Fraunces', serif",
                lineHeight: 1.15,
              }}
            >
              Connect your Spotify account and let the recap build itself.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/chart" element={<RevealLineChart />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;