import { useState, useRef, useEffect } from "react";

interface SongCardProps {
  song: {
    name: string;
    artist: string;
    coverArt: string;
    previewUrl: string | null;
    score?: number | null;
    rank?: number | null;
  } | null;
  onClose: () => void;
  alignLeft?: boolean;
}

export default function SongCard({ song, onClose, alignLeft = false }: SongCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // Trigger entrance animation
  useEffect(() => {
    if (song) {
      setVisible(false);
      setIsPlaying(false);
      setProgress(0);
      setTimeout(() => setVisible(true), 10);
    } else {
      setVisible(false);
    }
  }, [song]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
    setProgress(0);
  }, [song?.previewUrl]);

  // Progress tracking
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

  const togglePlay = () => {
    if (!song?.previewUrl) return;
    if(audioRef.current && !isPlaying) {
      audioRef.current = null;    
    }

    if (!audioRef.current) {
      audioRef.current = new Audio(song.previewUrl);
      audioRef.current.onended = () => { setIsPlaying(false); setProgress(0); };
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleClose = () => {
    console.log(song)

    setVisible(false);
    audioRef.current?.pause();
    audioRef.current = null;
    setIsPlaying(false);
    setProgress(0);
    setTimeout(onClose, 300);
  };

  if (!song) return null;

  const circumference = 2 * Math.PI * 22;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap');

        .sc-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          pointer-events: none;
        }

        .sc-card {
          position: fixed;
          bottom: 32px;
          width: 320px;
          background: #0a0a0a;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 4px;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04);
          pointer-events: all;
          transform: translateY(20px) scale(0.97);
          opacity: 0;
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                      opacity 0.28s ease;
          z-index: 101;
        }

        .sc-card.visible {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .sc-art-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          overflow: hidden;
        }

        .sc-art {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: brightness(0.85);
          transition: filter 0.4s ease, transform 0.6s ease;
        }

        .sc-card:hover .sc-art {
          filter: brightness(0.75);
          transform: scale(1.02);
        }

        .sc-rank-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 11px;
          letter-spacing: 0.15em;
          color: rgba(255,255,255,0.5);
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(8px);
          padding: 4px 8px;
          border-radius: 2px;
          border: 1px solid rgba(255,255,255,0.08);
        }

        .sc-close {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 28px;
          height: 28px;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s, border-color 0.2s;
          color: rgba(255,255,255,0.6);
        }

        .sc-close:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.2);
          color: #fff;
        }

        .sc-art-gradient {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 60%;
          background: linear-gradient(to top, #0a0a0a, transparent);
          pointer-events: none;
        }

        .sc-body {
          padding: 16px 20px 20px;
        }

        .sc-meta {
          margin-bottom: 16px;
        }

        .sc-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          letter-spacing: 0.04em;
          color: #fff;
          line-height: 1.05;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sc-artist {
          font-size: 12px;
          font-weight: 400;
          color: rgba(255,255,255,0.4);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .sc-controls {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sc-play-btn {
          position: relative;
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
        }

        .sc-play-btn svg.ring {
          position: absolute;
          inset: 0;
          transform: rotate(-90deg);
        }

        .sc-progress-track {
          stroke: rgba(255,255,255,0.08);
          fill: none;
          stroke-width: 1.5;
        }

        .sc-progress-fill {
          fill: none;
          stroke: #fff;
          stroke-width: 1.5;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.1s linear;
        }

        .sc-play-inner {
          position: absolute;
          inset: 6px;
          background: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s, transform 0.15s;
        }

        .sc-play-btn:hover .sc-play-inner {
          background: #e0e0e0;
          transform: scale(1.05);
        }

        .sc-play-icon {
          color: #0a0a0a;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: 2px;
        }

        .sc-play-icon.pause {
          margin-left: 0;
        }

        .sc-waveform {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 3px;
          height: 28px;
        }

        .sc-bar {
          flex: 1;
          border-radius: 2px;
          background: rgba(255,255,255,0.12);
          transition: background 0.2s;
          animation: none;
        }

        .sc-bar.active {
          background: rgba(255,255,255,0.7);
          animation: wave 0.8s ease-in-out infinite;
        }

        .sc-no-preview {
          flex: 1;
          font-size: 11px;
          color: rgba(255,255,255,0.2);
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        @keyframes wave {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1); }
        }

        .sc-score-bar {
          margin-top: 14px;
          height: 1px;
          background: rgba(255,255,255,0.06);
          border-radius: 1px;
          overflow: hidden;
        }

        .sc-score-fill {
          height: 100%;
          background: linear-gradient(90deg, rgba(255,255,255,0.3), rgba(255,255,255,0.7));
          border-radius: 1px;
          transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .sc-score-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 6px;
        }

        .sc-score-text {
          font-size: 10px;
          color: rgba(255,255,255,0.2);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .sc-score-val {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 13px;
          color: rgba(255,255,255,0.35);
          letter-spacing: 0.05em;
        }
      `}</style>

      <div className="sc-overlay">
        <div
          className={`sc-card ${visible ? "visible" : ""}`}
          style={alignLeft ? { left: 32, right: "auto" } : { right: 32, left: "auto" }}
        >
          {/* Art */}
          <div className="sc-art-wrapper">
            {song.coverArt ? (
              <img src={song.coverArt} alt={song.name} className="sc-art" />
            ) : (
              <div style={{ width: "100%", height: "100%", background: "#1a1a1a" }} />
            )}
            {song.rank != null && (
              <div className="sc-rank-badge">#{Math.round(song.rank)}</div>
            )}
            <button className="sc-close" onClick={handleClose} aria-label="Close">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
            <div className="sc-art-gradient" />
          </div>

          {/* Body */}
          <div className="sc-body">
            <div className="sc-meta">
              <div className="sc-name" title={song.name}>{song.name}</div>
              <div className="sc-artist">{song.artist}</div>
            </div>

            <div className="sc-controls">
              {/* Play button with progress ring */}
              <button
                className="sc-play-btn"
                onClick={togglePlay}
                disabled={!song.previewUrl}
                aria-label={isPlaying ? "Pause" : "Play"}
                style={{ opacity: song.previewUrl ? 1 : 0.3, cursor: song.previewUrl ? "pointer" : "not-allowed" }}
              >
                <svg className="ring" width="52" height="52" viewBox="0 0 52 52">
                  <circle className="sc-progress-track" cx="26" cy="26" r="22" />
                  <circle
                    className="sc-progress-fill"
                    cx="26"
                    cy="26"
                    r="22"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                  />
                </svg>
                <div className="sc-play-inner">
                  {isPlaying ? (
                    <div className={`sc-play-icon pause`}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <rect x="1.5" y="1" width="3" height="10" rx="1" fill="#0a0a0a"/>
                        <rect x="7.5" y="1" width="3" height="10" rx="1" fill="#0a0a0a"/>
                      </svg>
                    </div>
                  ) : (
                    <div className="sc-play-icon">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M3 1.5l7 4.5-7 4.5V1.5z" fill="#0a0a0a"/>
                      </svg>
                    </div>
                  )}
                </div>
              </button>

              {/* Waveform / no preview */}
              {song.previewUrl ? (
                <div className="sc-waveform">
                  {Array.from({ length: 18 }).map((_, i) => {
                    const heights = [40, 60, 80, 55, 90, 70, 45, 85, 65, 75, 50, 95, 60, 40, 80, 55, 70, 45];
                    return (
                      <div
                        key={i}
                        className={`sc-bar ${isPlaying ? "active" : ""}`}
                        style={{
                          height: `${heights[i % heights.length]}%`,
                          animationDelay: isPlaying ? `${(i * 0.05) % 0.8}s` : "0s",
                        }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="sc-no-preview">No preview available</div>
              )}
            </div>

            {/* Score bar */}
            {song.score != null && (
              <>
                <div className="sc-score-bar">
                  <div
                    className="sc-score-fill"
                    style={{ width: visible ? `${Math.min((song.score / 8) * 100, 100)}%` : "0%" }}
                  />
                </div>
                <div className="sc-score-label">
                  <span className="sc-score-text">Score</span>
                  <span className="sc-score-val">{song.score.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
