import { useState, useEffect, useRef } from "react";

interface InsightTrack {
  songName: string;
  artist: string;
  coverArt: string;
  previewUrl?: string | null;
  score?: number;
}

interface InsightData {
  chartRoyalty: { track: InsightTrack; weeksAtNumber1: number };
  longestStreak: { track: InsightTrack; weeks: number; startWeek: number; endWeek: number };
  undisputed: { track: InsightTrack; consecutiveWeeks: number; startWeek: number; endWeek: number };
  comebackKid: { track: InsightTrack; reEntries: number };
}

interface InsightCardsProps {
  data: InsightData;
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@400;700;900&family=Instrument+Serif:ital@0;1&family=DM+Mono:wght@400;500&display=swap');

  .ic-carousel-wrapper {
    width: 100%;
    max-width: 980px;
    margin: 0 auto;
    position: relative;
  }

  .ic-carousel-track {
    display: flex;
    gap: 16px;
    overflow: hidden;
  }

  .ic-carousel-slide {
    flex: 0 0 100%;
    min-width: 0;
  }

  .ic-nav {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-top: 20px;
  }

  .ic-nav-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.1);
    background: rgba(255,255,255,0.04);
    color: rgba(255,255,255,0.5);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.2s ease;
  }

  .ic-nav-btn:hover:not(:disabled) {
    border-color: rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.08);
    color: #fff;
  }

  .ic-nav-btn:disabled { opacity: 0.2; cursor: not-allowed; }

  .ic-nav-dots { display: flex; gap: 6px; align-items: center; }

  .ic-nav-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: rgba(255,255,255,0.15); border: none;
    cursor: pointer; padding: 0; transition: all 0.25s ease;
  }

  .ic-nav-dot.active { width: 18px; border-radius: 3px; background: rgba(255,255,255,0.5); }

  .ic-card {
    position: relative;
    background: #0d0d0f;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px;
    overflow: hidden;
    cursor: default;
    transition: border-color 0.3s ease, transform 0.3s ease;
    opacity: 0;
    transform: translateY(16px);
  }

  .ic-card.visible {
    opacity: 1; transform: translateY(0);
    transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.22,1,0.36,1), border-color 0.3s ease;
  }

  .ic-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-2px) !important; }

  .ic-card::before {
    content: ''; position: absolute; inset: 0;
    background: var(--card-glow); opacity: 0;
    transition: opacity 0.4s ease; pointer-events: none; border-radius: 16px;
  }
  .ic-card:hover::before { opacity: 1; }

  .ic-art-strip { position: relative; width: 100%; height: 120px; overflow: hidden; }

  .ic-art-blur {
    position: absolute; inset: -20px; background-size: cover; background-position: center;
    filter: blur(24px) brightness(0.4) saturate(1.5); transform: scale(1.1); transition: filter 0.4s ease;
  }
  .ic-card:hover .ic-art-blur { filter: blur(20px) brightness(0.5) saturate(1.8); }

  .ic-art-img {
    position: absolute; bottom: -12px; left: 20px;
    width: 72px; height: 72px; border-radius: 8px; object-fit: cover;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6); border: 2px solid rgba(255,255,255,0.08);
    transition: transform 0.3s ease;
  }
  .ic-card:hover .ic-art-img { transform: scale(1.04); }

  .ic-badge {
    position: absolute; top: 12px; right: 12px;
    font-family: 'DM Mono', monospace; font-size: 9px;
    letter-spacing: 0.12em; text-transform: uppercase;
    padding: 4px 10px; border-radius: 100px; border: 1px solid; backdrop-filter: blur(8px);
  }

  .ic-body { padding: 28px 20px 20px 20px; }

  .ic-label {
    font-family: 'DM Mono', monospace; font-size: 9px;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(255,255,255,0.25); margin-bottom: 14px;
    display: flex; align-items: center; gap: 8px;
  }
  .ic-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.06); }

  .ic-track-name {
    font-family: 'Unbounded', sans-serif; font-size: 15px; font-weight: 700;
    color: #f0ede8; line-height: 1.2; margin-bottom: 4px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  .ic-artist {
    font-family: 'Instrument Serif', serif; font-style: italic;
    font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 12px;
  }

  .ic-controls {
    display: flex; align-items: center; gap: 12px; margin-bottom: 14px;
  }

  .ic-play-btn {
    position: relative; width: 44px; height: 44px;
    flex-shrink: 0; cursor: pointer; background: none; border: none; padding: 0;
  }
  .ic-play-btn:disabled { opacity: 0.3; cursor: not-allowed; }

  .ic-play-btn svg.ic-ring { position: absolute; inset: 0; transform: rotate(-90deg); }

  .ic-progress-track { stroke: rgba(255,255,255,0.08); fill: none; stroke-width: 1.5; }
  .ic-progress-fill { fill: none; stroke-width: 1.5; stroke-linecap: round; transition: stroke-dashoffset 0.1s linear; }

  .ic-play-inner {
    position: absolute; inset: 5px; background: #fff; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.2s, transform 0.15s;
  }
  .ic-play-btn:hover:not(:disabled) .ic-play-inner { background: #e0e0e0; transform: scale(1.05); }

  .ic-play-icon { color: #0a0a0a; display: flex; align-items: center; justify-content: center; margin-left: 2px; }
  .ic-play-icon.pause { margin-left: 0; }

  .ic-waveform { flex: 1; display: flex; align-items: center; gap: 3px; height: 24px; }

  .ic-bar {
    flex: 1; border-radius: 2px; background: rgba(255,255,255,0.1);
  }
  .ic-bar.active {
    animation: icWave 0.8s ease-in-out infinite;
  }

  .ic-no-preview {
    flex: 1; font-size: 10px; color: rgba(255,255,255,0.2);
    letter-spacing: 0.05em; text-transform: uppercase;
    font-family: 'DM Mono', monospace;
  }

  @keyframes icWave {
    0%, 100% { transform: scaleY(0.35); }
    50% { transform: scaleY(1); }
  }

  .ic-stat { display: flex; align-items: baseline; gap: 6px; }

  .ic-stat-number { font-family: 'Unbounded', sans-serif; font-weight: 900; line-height: 1; }

  .ic-stat-unit {
    font-family: 'DM Mono', monospace; font-size: 10px;
    letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.3);
  }

  .ic-week-range {
    display: inline-flex; align-items: center; gap: 6px; margin-top: 10px;
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);
    border-radius: 6px; padding: 5px 10px;
  }

  .ic-week-dot { width: 5px; height: 5px; border-radius: 50%; }

  .ic-week-text {
    font-family: 'DM Mono', monospace; font-size: 10px;
    letter-spacing: 0.06em; color: rgba(255,255,255,0.4);
  }

  .ic-comeback-pips { display: flex; gap: 5px; margin-top: 10px; flex-wrap: wrap; }

  .ic-pip { width: 8px; height: 8px; border-radius: 2px; background: rgba(255,255,255,0.12); }

  .ic-pip.filled { animation: pipFill 0.3s ease forwards; }

  @keyframes pipFill {
    from { transform: scale(0); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
`;

interface CardConfig {
  label: string;
  icon: string;
  accentColor: string;
  glowColor: string;
  badgeText: string;
  track: InsightTrack;
  statNumber: string | number;
  statUnit: string;
  weekRange?: { start: number; end: number };
  comebackCount?: number;
  delay: number;
}

const BAR_HEIGHTS = [40, 60, 80, 55, 90, 70, 45, 85, 65, 75, 50, 95, 60, 40, 80, 55, 70, 45];

function InsightCard({
  config,
  active,
  resetSignal,
}: {
  config: CardConfig;
  active: boolean;
  resetSignal: number;
}) {
  const [visible, setVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const circumference = 2 * Math.PI * 18;
  const hasPreview = !!config.track.previewUrl;

  const clearAudio = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    audioRef.current?.pause();
    audioRef.current?.load();
    audioRef.current = null;
    setIsPlaying(false);
    setProgress(0);
  };

  const startAudio = async () => {
    const url = config.track.previewUrl;
    if (!url) return;

    if (!audioRef.current) {
      const audio = new Audio(url);
      audio.onended = () => {
        setIsPlaying(false);
        setProgress(0);
      };
      audio.onerror = () => {
        setIsPlaying(false);
        setProgress(0);
      };
      audioRef.current = audio;
    }

    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    if (!active) { setVisible(false); return; }
    const timer = setTimeout(() => setVisible(true), config.delay);
    return () => clearTimeout(timer);
  }, [active, config.delay]);

  // stop audio when page changes
  useEffect(() => {
    if (!active) {
      clearAudio();
    }
  }, [active]);

  useEffect(() => {
    clearAudio();
  }, [resetSignal]);

  useEffect(() => {
    return () => {
      clearAudio();
    };
  }, []);

  useEffect(() => {
    if (!active || !hasPreview) return;
    void startAudio();
  }, [active, hasPreview, config.track.previewUrl, resetSignal]);

  // progress rAF
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    const tick = () => {
      if (audioRef.current) {
        const { currentTime, duration } = audioRef.current;
        if (duration) setProgress(currentTime / duration);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying]);

  const togglePlay = async () => {
    if (!hasPreview) return;
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      await startAudio();
    }
  };

  return (
    <div
      className={`ic-card ${visible ? "visible" : ""}`}
      style={{ ["--card-glow" as string]: `radial-gradient(ellipse at 50% 0%, ${config.glowColor} 0%, transparent 70%)` }}
    >
      <div className="ic-art-strip">
        <div className="ic-art-blur" style={{ backgroundImage: `url(${config.track.coverArt})` }} />
        <img src={config.track.coverArt} alt={config.track.songName} className="ic-art-img" />
        <div className="ic-badge" style={{ color: config.accentColor, borderColor: `${config.accentColor}40`, background: `${config.accentColor}15` }}>
          {config.badgeText}
        </div>
      </div>

      <div className="ic-body">
        <div className="ic-label"><span>{config.icon}</span>{config.label}</div>
        <div className="ic-track-name" title={config.track.songName}>{config.track.songName}</div>
        <div className="ic-artist">{config.track.artist}</div>

        {/* Play button + waveform */}
        <div className="ic-controls">
          <button
            className="ic-play-btn"
            onClick={togglePlay}
            disabled={!hasPreview}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <svg className="ic-ring" width="44" height="44" viewBox="0 0 44 44">
              <circle className="ic-progress-track" cx="22" cy="22" r="18" />
              <circle
                className="ic-progress-fill"
                cx="22" cy="22" r="18"
                stroke={config.accentColor}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
            </svg>
            <div className="ic-play-inner">
              {isPlaying ? (
                <div className="ic-play-icon pause">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <rect x="1" y="1" width="2.5" height="8" rx="1" fill="#0a0a0a"/>
                    <rect x="6.5" y="1" width="2.5" height="8" rx="1" fill="#0a0a0a"/>
                  </svg>
                </div>
              ) : (
                <div className="ic-play-icon">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 1.5l7 3.5-7 3.5V1.5z" fill="#0a0a0a"/>
                  </svg>
                </div>
              )}
            </div>
          </button>

          {hasPreview ? (
            <div className="ic-waveform">
              {BAR_HEIGHTS.map((h, i) => (
                <div
                  key={i}
                  className={`ic-bar ${isPlaying ? "active" : ""}`}
                  style={{
                    height: `${h}%`,
                    background: isPlaying ? config.accentColor : undefined,
                    opacity: isPlaying ? 0.7 : 1,
                    animationDelay: `${(i * 0.05) % 0.8}s`,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="ic-no-preview">No preview available</div>
          )}
        </div>

        {/* Stat */}
        <div className="ic-stat">
          <span className="ic-stat-number" style={{ fontSize: typeof config.statNumber === "number" && config.statNumber >= 10 ? "28px" : "36px", color: config.accentColor }}>
            {config.statNumber}
          </span>
          <span className="ic-stat-unit">{config.statUnit}</span>
        </div>

        {config.weekRange && (
          <div className="ic-week-range">
            <div className="ic-week-dot" style={{ background: config.accentColor }} />
            <span className="ic-week-text">Wk {config.weekRange.start} — Wk {config.weekRange.end}</span>
          </div>
        )}

        {config.comebackCount !== undefined && (
          <div className="ic-comeback-pips">
            {Array.from({ length: Math.min(config.comebackCount + 1, 12) }).map((_, i) => (
              <div
                key={i}
                className={`ic-pip ${i <= config.comebackCount! ? "filled" : ""}`}
                style={{ background: i <= config.comebackCount! ? config.accentColor : undefined, animationDelay: `${i * 80}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function InsightCards({ data }: InsightCardsProps) {
  const [page, setPage] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const totalPages = 4;

  const goToPage = (nextPage: number) => {
    setResetSignal((value) => value + 1);
    setPage(nextPage);
  };

  const cards: CardConfig[] = [
    {
      label: "Chart Royalty", icon: "♛", accentColor: "#f5c842", glowColor: "rgba(245,200,66,0.12)",
      badgeText: "Most #1 Weeks", track: data.chartRoyalty.track,
      statNumber: data.chartRoyalty.weeksAtNumber1,
      statUnit: `week${data.chartRoyalty.weeksAtNumber1 !== 1 ? "s" : ""} at #1`, delay: 0,
    },
    {
      label: "Unbreakable", icon: "⬡", accentColor: "#6ee7b7", glowColor: "rgba(110,231,183,0.10)",
      badgeText: "Longest Streak", track: data.longestStreak.track,
      statNumber: data.longestStreak.weeks,
      statUnit: `consecutive week${data.longestStreak.weeks !== 1 ? "s" : ""}`,
      weekRange: { start: data.longestStreak.startWeek, end: data.longestStreak.endWeek }, delay: 80,
    },
    {
      label: "Undisputed", icon: "◈", accentColor: "#f87171", glowColor: "rgba(248,113,113,0.10)",
      badgeText: "Consecutive #1s", track: data.undisputed.track,
      statNumber: data.undisputed.consecutiveWeeks,
      statUnit: `week${data.undisputed.consecutiveWeeks !== 1 ? "s" : ""} straight at #1`,
      weekRange: { start: data.undisputed.startWeek, end: data.undisputed.endWeek }, delay: 0,
    },
    {
      label: "Comeback Kid", icon: "↺", accentColor: "#a78bfa", glowColor: "rgba(167,139,250,0.10)",
      badgeText: "Most Re-entries", track: data.comebackKid.track,
      statNumber: data.comebackKid.reEntries,
      statUnit: `re-entr${data.comebackKid.reEntries !== 1 ? "ies" : "y"} into top 10`,
      comebackCount: data.comebackKid.reEntries, delay: 80,
    },
  ];

  return (
    <>
      <style>{STYLES}</style>
      <div className="ic-carousel-wrapper">
        <div className="ic-carousel-track">
          <div key={page} className="ic-carousel-slide">
            <InsightCard config={cards[page]} active={true} resetSignal={resetSignal} />
          </div>
        </div>

        <div className="ic-nav">
          <button className="ic-nav-btn" onClick={() => goToPage(Math.max(0, page - 1))} disabled={page === 0}>‹</button>
          <div className="ic-nav-dots">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button key={i} className={`ic-nav-dot ${i === page ? "active" : ""}`} onClick={() => goToPage(i)} />
            ))}
          </div>
          <button className="ic-nav-btn" onClick={() => goToPage(Math.min(totalPages - 1, page + 1))} disabled={page === totalPages - 1}>›</button>
        </div>
      </div>
    </>
  );
}
