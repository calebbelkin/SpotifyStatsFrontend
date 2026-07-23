import { useState, useEffect, useRef } from "react";
import { getInsightTrackColors, hexToRgba, type InsightData as SharedInsightData } from "./insightColors";

interface InsightTrack {
  Name: string;
  Artist: string;
  CoverArt: string;
  previewUrl?: string | null;
  weeks?: number;
  date?: string | null;
  weekStartDate?: string | null;
  weekNumber?: number | null;
}

interface InsightMetric {
  track?: InsightTrack | null;
  tracks?: InsightTrack[];
  weeks: number;
  relevantWeeks: number[];
  startWeek: number | null;
  endWeek: number | null;
  count?: number;
}

interface InsightData extends SharedInsightData {
  chartRoyalty: InsightMetric;
  longestStreak: InsightMetric;
  undisputed: InsightMetric;
  comebackKid: InsightMetric;
  freshStart?: InsightMetric | null;
  rocketship?: InsightMetric | null;
  earlyAdopter?: InsightMetric | null;
}

export interface ActiveInsight {
  trackName: string | null;
  trackNames?: string[];
  kind: "chartRoyalty" | "longestStreak" | "undisputed" | "comebackKid" | "freshStart" | "rocketship" | "earlyAdopter";
  relevantWeeks: number[];
  startWeek: number | null;
}

interface InsightCardsProps {
  data: InsightData;
  onActiveInsightChange?: (insight: ActiveInsight | null) => void;
  onPageStateChange?: (state: { isLastPage: boolean }) => void;
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@400;700;900&family=Instrument+Serif:ital@0;1&family=DM+Mono:wght@400;500&display=swap');

  .ic-carousel-wrapper {
    width: 100%;
    max-width: 380px;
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
    margin-top: 24px;
  }

  .ic-nav-btn {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.1);
    background: rgba(255,255,255,0.04);
    color: rgba(255,255,255,0.5);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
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
    width: 8px; height: 8px; border-radius: 50%;
    background: rgba(255,255,255,0.15); border: none;
    cursor: pointer; padding: 0; transition: all 0.25s ease;
  }

  .ic-nav-dot.active { width: 22px; border-radius: 4px; background: rgba(255,255,255,0.5); }

  .ic-card {
    position: relative;
    background: #0d0d0f;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 22px;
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
    transition: opacity 0.4s ease; pointer-events: none; border-radius: 22px;
  }
  .ic-card:hover::before { opacity: 1; }

  .ic-art-strip { position: relative; width: 100%; height: 156px; overflow: hidden; }

  .ic-art-blur {
    position: absolute; inset: -20px; background-size: cover; background-position: center;
    filter: blur(24px) brightness(0.4) saturate(1.5); transform: scale(1.1); transition: filter 0.4s ease;
  }
  .ic-card:hover .ic-art-blur { filter: blur(20px) brightness(0.5) saturate(1.8); }

  .ic-art-img {
    position: absolute; bottom: -18px; left: 24px;
    width: 92px; height: 92px; border-radius: 12px; object-fit: cover;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6); border: 2px solid rgba(255,255,255,0.08);
    transition: transform 0.3s ease;
  }
  .ic-card:hover .ic-art-img { transform: scale(1.04); }

  .ic-badge {
    position: absolute; top: 16px; right: 16px;
    font-family: 'DM Mono', monospace; font-size: 10px;
    letter-spacing: 0.12em; text-transform: uppercase;
    padding: 6px 12px; border-radius: 100px; border: 1px solid; backdrop-filter: blur(8px);
  }

  .ic-body { padding: 38px 24px 24px 24px; }

  .ic-label {
    font-family: 'DM Mono', monospace; font-size: 10px;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(255,255,255,0.25); margin-bottom: 16px;
    display: flex; align-items: center; gap: 8px;
  }
  .ic-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.06); }

  .ic-track-name {
    font-family: 'Unbounded', sans-serif; font-size: 18px; font-weight: 700;
    color: #f0ede8; line-height: 1.2; margin-bottom: 4px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  .ic-artist {
    font-family: 'Instrument Serif', serif; font-style: italic;
    font-size: 16px; color: rgba(255,255,255,0.35); margin-bottom: 16px;
  }

  .ic-controls {
    display: flex; align-items: center; gap: 14px; margin-bottom: 18px;
  }

  .ic-play-btn {
    position: relative; width: 52px; height: 52px;
    flex-shrink: 0; cursor: pointer; background: none; border: none; padding: 0;
  }
  .ic-play-btn:disabled { opacity: 0.3; cursor: not-allowed; }

  .ic-play-btn svg.ic-ring { position: absolute; inset: 0; transform: rotate(-90deg); }

  .ic-progress-track { stroke: rgba(255,255,255,0.08); fill: none; stroke-width: 1.5; }
  .ic-progress-fill { fill: none; stroke-width: 1.5; stroke-linecap: round; transition: stroke-dashoffset 0.1s linear; }

  .ic-play-inner {
    position: absolute; inset: 6px; background: #fff; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.2s, transform 0.15s;
  }
  .ic-play-btn:hover:not(:disabled) .ic-play-inner { background: #e0e0e0; transform: scale(1.05); }

  .ic-play-icon { color: #0a0a0a; display: flex; align-items: center; justify-content: center; margin-left: 2px; }
  .ic-play-icon.pause { margin-left: 0; }

  .ic-waveform { flex: 1; display: flex; align-items: center; gap: 4px; height: 32px; }

  .ic-bar {
    flex: 1; border-radius: 2px; background: rgba(255,255,255,0.1);
  }
  .ic-bar.active {
    animation: icWave 0.8s ease-in-out infinite;
  }

  .ic-no-preview {
    flex: 1; font-size: 11px; color: rgba(255,255,255,0.2);
    letter-spacing: 0.05em; text-transform: uppercase;
    font-family: 'DM Mono', monospace;
  }

  @keyframes icWave {
    0%, 100% { transform: scaleY(0.35); }
    50% { transform: scaleY(1); }
  }

  .ic-stat { display: flex; align-items: baseline; gap: 8px; }

  .ic-stat-number { font-family: 'Unbounded', sans-serif; font-weight: 900; line-height: 1; }

  .ic-stat-unit {
    font-family: 'DM Mono', monospace; font-size: 11px;
    letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.3);
  }

  .ic-week-range {
    display: inline-flex; align-items: center; gap: 6px; margin-top: 10px;
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);
    border-radius: 8px; padding: 7px 12px;
  }

  .ic-week-dot { width: 5px; height: 5px; border-radius: 50%; }

  .ic-week-text {
    font-family: 'DM Mono', monospace; font-size: 11px;
    letter-spacing: 0.06em; color: rgba(255,255,255,0.4);
  }

  .ic-comeback-pips { display: flex; gap: 6px; margin-top: 12px; flex-wrap: wrap; }

  .ic-pip { width: 10px; height: 10px; border-radius: 3px; background: rgba(255,255,255,0.12); }

  .ic-pip.filled { animation: pipFill 0.3s ease forwards; }

  @keyframes pipFill {
    from { transform: scale(0); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  @media (max-width: 900px) {
    .ic-carousel-wrapper {
      max-width: 100%;
    }
  }

  @media (max-width: 640px) {
    .ic-nav {
      margin-top: 18px;
      gap: 10px;
    }

    .ic-nav-btn {
      width: 38px;
      height: 38px;
      font-size: 15px;
    }

    .ic-card {
      border-radius: 18px;
    }

    .ic-card::before {
      border-radius: 18px;
    }

    .ic-art-strip {
      height: 136px;
    }

    .ic-art-img {
      width: 82px;
      height: 82px;
      left: 18px;
    }

    .ic-badge {
      top: 12px;
      right: 12px;
      font-size: 9px;
      padding: 5px 10px;
    }

    .ic-body {
      padding: 32px 18px 18px 18px;
    }

    .ic-track-name {
      font-size: 16px;
    }

    .ic-artist {
      font-size: 14px;
      margin-bottom: 14px;
    }

    .ic-controls {
      gap: 12px;
      margin-bottom: 16px;
    }

    .ic-play-btn {
      width: 48px;
      height: 48px;
    }

    .ic-waveform {
      height: 28px;
    }
  }

  @media (max-width: 480px) {
    .ic-art-strip {
      height: 126px;
    }

    .ic-art-img {
      width: 74px;
      height: 74px;
      bottom: -14px;
      left: 16px;
    }

    .ic-body {
      padding: 28px 16px 16px 16px;
    }

    .ic-label {
      font-size: 9px;
      margin-bottom: 12px;
    }

    .ic-track-name {
      font-size: 15px;
    }

    .ic-artist {
      font-size: 13px;
    }

    .ic-stat-unit,
    .ic-week-text,
    .ic-no-preview {
      font-size: 10px;
    }
  }

  .ic-adopter-list {
    margin-top: 14px;
    border-top: 1px solid rgba(255,255,255,0.05);
  }

  .ic-adopter-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .ic-adopter-art {
    width: 34px;
    height: 34px;
    border-radius: 6px;
    object-fit: cover;
    flex-shrink: 0;
  }

  .ic-adopter-text {
    flex: 1;
    min-width: 0;
  }

  .ic-adopter-name {
    font-size: 12px;
    font-weight: 600;
    color: #f0ede8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
  }

  .ic-adopter-sub {
    font-size: 10px;
    color: rgba(240,237,232,0.44);
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ic-adopter-week {
    font-size: 10px;
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.06em;
    padding: 3px 8px;
    border-radius: 100px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.08);
    flex-shrink: 0;
    white-space: nowrap;
  }

  .ic-show-more {
    width: 100%;
    margin-top: 8px;
    padding: 8px 12px;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    background: none;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 8px;
    color: rgba(240,237,232,0.4);
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease;
  }

  .ic-show-more:hover {
    border-color: rgba(255,255,255,0.16);
    color: rgba(240,237,232,0.7);
  }
`;

interface CardConfig {
  kind: "chartRoyalty" | "longestStreak" | "undisputed" | "comebackKid" | "freshStart" | "rocketship" | "earlyAdopter";
  label: string;
  icon: string;
  accentColor: string;
  glowColor: string;
  badgeText: string;
  track: InsightTrack;
  statNumber: string | number;
  statUnit: string;
  weekRange?: { start: number; end: number };
  relevantWeeks?: number[];
  startWeek?: number | null;
  comebackCount?: number;
  highlightTrackNames?: string[];
  earlyAdopterTracks?: InsightTrack[];
  delay: number;
}

function formatReleaseDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function gapLabel(releaseDate: string, streamDate: string): string {
  const days = Math.max(0, Math.floor(
    (new Date(streamDate).getTime() - new Date(releaseDate).getTime()) / 86_400_000
  ));
  if (days === 0) return "day of";
  if (days === 1) return "+1 day";
  return `+${days} days`;
}

const ADOPTER_INITIAL_COUNT = 3;

function EarlyAdopterTrackList({ tracks, accentColor }: { tracks: InsightTrack[]; accentColor: string }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? tracks : tracks.slice(0, ADOPTER_INITIAL_COUNT);
  const hiddenCount = tracks.length - ADOPTER_INITIAL_COUNT;

  return (
    <div className="ic-adopter-list">
      {shown.map((track, i) => (
        <div key={i} className="ic-adopter-row">
          <img src={track.CoverArt} alt={track.Name} className="ic-adopter-art" />
          <div className="ic-adopter-text">
            <div className="ic-adopter-name">{track.Name}</div>
            <div className="ic-adopter-sub">
              {track.Artist}{track.date ? ` · Released ${formatReleaseDate(track.date)}` : ""}
            </div>
          </div>
          {track.date && track.weekStartDate && (
            <div className="ic-adopter-week" style={{ color: accentColor }}>
              {gapLabel(track.date, track.weekStartDate)}
            </div>
          )}
        </div>
      ))}
      {!expanded && hiddenCount > 0 && (
        <button className="ic-show-more" onClick={() => setExpanded(true)}>
          Show {hiddenCount} more
        </button>
      )}
    </div>
  );
}

function hasInsightTrack(track: InsightMetric["track"]): track is InsightTrack {
  return Boolean(track && typeof track.Name === "string" && track.Name.length > 0);
}

function getWeekRange(metric: InsightMetric): { start: number; end: number } | undefined {
  if (typeof metric.startWeek === "number" && typeof metric.endWeek === "number") {
    return { start: metric.startWeek, end: metric.endWeek };
  }

  return undefined;
}

function formatRelevantWeeks(weeks: number[]): string | null {
  if (weeks.length === 0) return null;
  return `Weeks ${weeks.join(", ")}`;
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
        <div className="ic-art-blur" style={{ backgroundImage: `url(${config.track.CoverArt})` }} />
        <img src={config.track.CoverArt} alt={config.track.Name} className="ic-art-img" />
        <div className="ic-badge" style={{ color: config.accentColor, borderColor: `${config.accentColor}40`, background: `${config.accentColor}15` }}>
          {config.badgeText}
        </div>
      </div>

      <div className="ic-body">
        <div className="ic-label"><span>{config.icon}</span>{config.label}</div>
        <div className="ic-track-name" title={config.track.Name}>{config.track.Name}</div>
        <div className="ic-artist">{config.track.Artist}</div>

        {/* Play button + waveform */}
        <div className="ic-controls">
          <button
            className="ic-play-btn"
            onClick={togglePlay}
            disabled={!hasPreview}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <svg className="ic-ring" width="52" height="52" viewBox="0 0 52 52">
              <circle className="ic-progress-track" cx="26" cy="26" r="18" />
              <circle
                className="ic-progress-fill"
                cx="26" cy="26" r="18"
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
          <span className="ic-stat-unit" style={config.statNumber === "" ? {
            fontFamily: "'Instrument Serif', serif",
            fontStyle: "italic",
            fontSize: "24px",
            fontWeight: 400,
            color: config.accentColor,
            letterSpacing: "0em",
            textTransform: "none",
            lineHeight: 1.3,
          } : undefined}>{config.statUnit}</span>
        </div>

        {config.weekRange && (
          <div className="ic-week-range">
            <div className="ic-week-dot" style={{ background: config.accentColor }} />
            <span className="ic-week-text">Wk {config.weekRange.start} — Wk {config.weekRange.end}</span>
          </div>
        )}

        {config.relevantWeeks && config.relevantWeeks.length > 0 && (
          <div className="ic-week-range">
            <div className="ic-week-dot" style={{ background: config.accentColor }} />
            <span className="ic-week-text">{formatRelevantWeeks(config.relevantWeeks)}</span>
          </div>
        )}

        {config.kind === "comebackKid" && typeof config.startWeek === "number" && (
          <div className="ic-week-range">
            <span className="ic-week-text">First week · Wk {config.startWeek}</span>
          </div>
        )}

        {config.comebackCount !== undefined && (
          <div className="ic-comeback-pips">
            {Array.from({ length: Math.min(config.comebackCount, 12) }).map((_, i) => (
              <div
                key={i}
                className="ic-pip filled"
                style={{ background: config.accentColor, animationDelay: `${i * 80}ms` }}
              />
            ))}
          </div>
        )}

        {config.kind === "earlyAdopter" && config.earlyAdopterTracks && config.earlyAdopterTracks.length > 0 && (
          <EarlyAdopterTrackList tracks={config.earlyAdopterTracks} accentColor={config.accentColor} />
        )}
      </div>
    </div>
  );
}

export default function InsightCards({ data, onActiveInsightChange, onPageStateChange }: InsightCardsProps) {
  const [page, setPage] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const insightTrackColors = getInsightTrackColors(data);

  const goToPage = (nextPage: number) => {
    setResetSignal((value) => value + 1);
    setPage(nextPage);
  };

  const cards: CardConfig[] = [];

  if (hasInsightTrack(data.chartRoyalty.track)) {
    const accentColor = insightTrackColors.get(data.chartRoyalty.track.Name) ?? "#f5c842";
    cards.push({
      kind: "chartRoyalty",
      label: "Chart Royalty",
      icon: "♛",
      accentColor,
      glowColor: hexToRgba(accentColor, 0.12),
      badgeText: "Most #1 Weeks",
      track: data.chartRoyalty.track,
      statNumber: data.chartRoyalty.weeks,
      statUnit: `week${data.chartRoyalty.weeks !== 1 ? "s" : ""} at #1`,
      delay: 0,
    });
  }

  if (hasInsightTrack(data.longestStreak.track)) {
    const accentColor = insightTrackColors.get(data.longestStreak.track.Name) ?? "#6ee7b7";
    cards.push({
      kind: "longestStreak",
      label: "Unbreakable",
      icon: "⬡",
      accentColor,
      glowColor: hexToRgba(accentColor, 0.1),
      badgeText: "Longest Streak",
      track: data.longestStreak.track,
      statNumber: data.longestStreak.weeks,
      statUnit: `consecutive week${data.longestStreak.weeks !== 1 ? "s" : ""}`,
      weekRange: getWeekRange(data.longestStreak),
      delay: 80,
    });
  }

  if (hasInsightTrack(data.undisputed.track)) {
    const accentColor = insightTrackColors.get(data.undisputed.track.Name) ?? "#f87171";
    cards.push({
      kind: "undisputed",
      label: "Undisputed",
      icon: "◈",
      accentColor,
      glowColor: hexToRgba(accentColor, 0.1),
      badgeText: "Consecutive #1s",
      track: data.undisputed.track,
      statNumber: data.undisputed.weeks,
      statUnit: `week${data.undisputed.weeks !== 1 ? "s" : ""} straight at #1`,
      weekRange: getWeekRange(data.undisputed),
      delay: 0,
    });
  }

  if (hasInsightTrack(data.comebackKid.track)) {
    const accentColor = insightTrackColors.get(data.comebackKid.track.Name) ?? "#a78bfa";
    cards.push({
      kind: "comebackKid",
      label: "Comeback Kid",
      icon: "↺",
      accentColor,
      glowColor: hexToRgba(accentColor, 0.1),
      badgeText: "Most Re-entries",
      track: data.comebackKid.track,
      statNumber: data.comebackKid.weeks,
      statUnit: `re-entr${data.comebackKid.weeks !== 1 ? "ies" : "y"} into top 10`,
      relevantWeeks: data.comebackKid.relevantWeeks,
      startWeek: data.comebackKid.startWeek,
      comebackCount: data.comebackKid.relevantWeeks.length || data.comebackKid.weeks,
      delay: 80,
    });
  }

  if (data.freshStart) {
    const freshTracks = data.freshStart.tracks?.filter(hasInsightTrack) ?? [];
    const primaryTrack = freshTracks[0] ?? data.freshStart.track;
    if (hasInsightTrack(primaryTrack)) {
      const accentColor = "#38bdf8";
      const freshWeek = data.freshStart.relevantWeeks[0] ?? data.freshStart.startWeek;
      cards.push({
        kind: "freshStart",
        label: "Fresh Start",
        icon: "+",
        accentColor,
        glowColor: hexToRgba(accentColor, 0.1),
        badgeText: "Most New Tracks",
        track: {
          ...primaryTrack,
          Name: typeof freshWeek === "number" ? `Week ${freshWeek}` : "Fresh Start",
          Artist: `${data.freshStart.count ?? freshTracks.length} track${(data.freshStart.count ?? freshTracks.length) !== 1 ? "s" : ""} joined this week`,
        },
        statNumber: data.freshStart.count ?? freshTracks.length,
        statUnit: `new track${(data.freshStart.count ?? freshTracks.length) !== 1 ? "s" : ""} introduced`,
        relevantWeeks: data.freshStart.relevantWeeks,
        highlightTrackNames: freshTracks.map((track) => track.Name),
        delay: 0,
      });
    }
  }

  if (data.rocketship && hasInsightTrack(data.rocketship.track)) {
    const accentColor = "#fb7185";
    cards.push({
      kind: "rocketship",
      label: "Rocketship",
      icon: "↑",
      accentColor,
      glowColor: hexToRgba(accentColor, 0.1),
      badgeText: "Shot To #1",
      track: data.rocketship.track,
      statNumber: "",
      statUnit: "You played this straight to #1",
      relevantWeeks: data.rocketship.relevantWeeks,
      startWeek: data.rocketship.startWeek,
      highlightTrackNames: [data.rocketship.track.Name],
      delay: 80,
    });
  }

  if (data.earlyAdopter) {
    const earlyTracks = data.earlyAdopter.tracks?.filter(hasInsightTrack) ?? [];
    const primaryTrack = earlyTracks[0] ?? data.earlyAdopter.track;
    if (hasInsightTrack(primaryTrack)) {
      const accentColor = "#818cf8";
      const count = data.earlyAdopter.count ?? earlyTracks.length;
      cards.push({
        kind: "earlyAdopter",
        label: "Early Adopter",
        icon: "◈",
        accentColor,
        glowColor: hexToRgba(accentColor, 0.12),
        badgeText: "Before The Hype",
        track: primaryTrack,
        statNumber: count,
        statUnit: `track${count !== 1 ? "s" : ""} before they were mainstream`,
        earlyAdopterTracks: earlyTracks,
        highlightTrackNames: earlyTracks.map((t) => t.Name),
        delay: 0,
      });
    }
  }

  const totalPages = cards.length;

  useEffect(() => {
    if (page >= totalPages) {
      setPage(0);
    }
  }, [page, totalPages]);

  useEffect(() => {
    onPageStateChange?.({ isLastPage: totalPages > 0 && page === totalPages - 1 });
  }, [onPageStateChange, page, totalPages]);

  useEffect(() => {
    const activeCard = cards[page];
    if (!activeCard) {
      onActiveInsightChange?.(null);
      return;
    }

    onActiveInsightChange?.({
      trackName: activeCard.track.Name,
      trackNames: activeCard.highlightTrackNames ?? [activeCard.track.Name],
      kind: activeCard.kind,
      relevantWeeks: activeCard.relevantWeeks ?? [],
      startWeek: activeCard.startWeek ?? null,
    });

    return () => {
      onActiveInsightChange?.(null);
    };
  }, [cards, onActiveInsightChange, page]);

  if (totalPages === 0) {
    return null;
  }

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
