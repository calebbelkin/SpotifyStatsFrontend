import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import SongCard from "./SongCard";
import InsightCards, { type ActiveInsight } from "./InsightCards";
import { getInsightTrackColors } from "./insightColors";

interface Track {
  name: string;
  artist: string;
  score: number;
  coverArt: string;
  previewUrl: string | null;
}

interface TrackLike {
  name?: unknown;
  Name?: unknown;
  songName?: unknown;
  title?: unknown;
  artist?: unknown;
  Artist?: unknown;
  artistName?: unknown;
  score?: unknown;
  Score?: unknown;
  value?: unknown;
  coverArt?: unknown;
  CoverArt?: unknown;
  albumArt?: unknown;
  image?: unknown;
  previewUrl?: unknown;
  preview_url?: unknown;
  Rank?: unknown;
}

interface InsightTrack {
  Name: string;
  Artist: string;
  CoverArt: string;
  previewUrl?: string | null;
  weeks?: number;
}

interface InsightMetric {
  track: InsightTrack;
  weeks: number;
  relevantWeeks: number[];
  startWeek: number | null;
  endWeek: number | null;
}

interface InsightData {
  chartRoyalty: InsightMetric;
  longestStreak: InsightMetric;
  undisputed: InsightMetric;
  comebackKid: InsightMetric;
}

interface WeeklyPayload {
  weekData: unknown;
  insights?: InsightData | null;
}

function getAllTracks(weeks: Track[][]) {
  const map = new Map<string, { artist: string; coverArt: string; previewUrl: string | null }>();
  weeks.forEach(w => w.forEach(t => {
    if (!map.has(t.name)) map.set(t.name, { artist: t.artist, coverArt: t.coverArt, previewUrl: t.previewUrl });
  }));
  return map;
}

function rankAt(weeks: Track[][], name: string, wi: number): number | null {
  if (wi < 0 || wi >= weeks.length) return null;
  const idx = weeks[wi].findIndex(t => t.name === name);
  return idx === -1 ? null : idx + 1;
}

function normalizeTrack(input: unknown): Track | null {
  if (!input || typeof input !== "object") return null;

  const raw = input as TrackLike;
  const name = typeof raw.name === "string"
    ? raw.name
    : typeof raw.Name === "string"
      ? raw.Name
    : typeof raw.songName === "string"
      ? raw.songName
      : typeof raw.title === "string"
        ? raw.title
        : null;

  if (!name) return null;

  return {
    name,
    artist: typeof raw.artist === "string"
      ? raw.artist
      : typeof raw.Artist === "string"
        ? raw.Artist
      : typeof raw.artistName === "string"
        ? raw.artistName
        : "Unknown Artist",
    score: typeof raw.score === "number"
      ? raw.score
      : typeof raw.Score === "number"
        ? raw.Score
      : typeof raw.value === "number"
        ? raw.value
        : 0,
    coverArt: typeof raw.coverArt === "string"
      ? raw.coverArt
      : typeof raw.CoverArt === "string"
        ? raw.CoverArt
      : typeof raw.albumArt === "string"
        ? raw.albumArt
        : typeof raw.image === "string"
          ? raw.image
          : "",
    previewUrl: typeof raw.previewUrl === "string"
      ? raw.previewUrl
      : typeof raw.preview_url === "string"
        ? raw.preview_url
        : null,
  };
}

function normalizeWeeksData(data: unknown): Track[][] | null {
  if (Array.isArray(data)) {
    if (data.every((week) => Array.isArray(week))) {
      const weeks = data
        .map((week) => week.map(normalizeTrack).filter((track): track is Track => track !== null))
        .filter((week) => week.length > 0);
      return weeks.length > 0 ? weeks : null;
    }

    const singleWeek = data.map(normalizeTrack).filter((track): track is Track => track !== null);
    return singleWeek.length > 0 ? [singleWeek] : null;
  }

  if (data && typeof data === "object") {
    const values = Object.values(data);
    if (values.every((week) => Array.isArray(week))) {
      const weeks = values
        .map((week) => week.map(normalizeTrack).filter((track): track is Track => track !== null))
        .filter((week) => week.length > 0);
      return weeks.length > 0 ? weeks : null;
    }
  }

  return null;
}

const PALETTE = [
  "#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#f4a261",
  "#c77dff","#48cae4","#f72585","#06d6a0","#fb8500",
  "#e8a87c","#85cdca","#e27d60","#41b3a3","#c38d9e",
  "#a8dadc","#f1c0e8","#cfbaf0","#90dbf4","#ffb347",
];
const colorMap = new Map<string, string>();
let ci = 0;
function getColor(name: string) {
  if (!colorMap.has(name)) colorMap.set(name, PALETTE[ci++ % PALETTE.length]);
  return colorMap.get(name)!;
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function buildSegmentPath(
  lineGen: (points: [number, number][]) => string | null,
  segments: [number, number][][]
): string | null {
  const paths = segments
    .map((segment) => {
      if (segment.length === 0) return null;
      if (segment.length === 1) {
        const [[x, y]] = segment;
        return `M${x},${y}`;
      }
      return lineGen(segment);
    })
    .filter((path): path is string => Boolean(path));

  return paths.length > 0 ? paths.join(" ") : null;
}

function getComebackBridgePath({
  lineGen,
  weeks,
  trackName,
  startWeek,
  relevantWeeks,
  xs,
  ys,
  chartHeight,
}: {
  lineGen: (points: [number, number][]) => string | null;
  weeks: Track[][];
  trackName: string;
  startWeek: number | null;
  relevantWeeks: number[];
  xs: (value: number) => number;
  ys: (value: number) => number;
  chartHeight: number;
}): string | null {
  if (typeof startWeek !== "number" || relevantWeeks.length === 0) return null;

  const startIndex = startWeek - 1;
  const comebackIndex = [...relevantWeeks]
    .sort((a, b) => a - b)
    .map((week) => week - 1)
    .find((weekIndex) => weekIndex > startIndex);

  if (comebackIndex === undefined) return null;

  const startRank = rankAt(weeks, trackName, startIndex);
  const comebackRank = rankAt(weeks, trackName, comebackIndex);
  if (startRank === null || comebackRank === null) return null;

  const startPoint: [number, number] = [xs(startIndex), ys(startRank)];
  const comebackPoint: [number, number] = [xs(comebackIndex), ys(comebackRank)];
  const span = comebackPoint[0] - startPoint[0];
  const hiddenDepth = chartHeight + 88;
  const leftDropPoint: [number, number] = [
    startPoint[0] + span * 0.18,
    hiddenDepth,
  ];
  const rightRisePoint: [number, number] = [
    comebackPoint[0] - span * 0.18,
    hiddenDepth,
  ];

  return lineGen([startPoint, leftDropPoint, rightRisePoint, comebackPoint]);
}

function getInsightAnchorPoint({
  weeks,
  trackName,
  activeInsight,
  maxWeekIndex,
}: {
  weeks: Track[][];
  trackName: string;
  activeInsight: ActiveInsight | null;
  maxWeekIndex: number;
}): { weekIndex: number; rank: number } | null {
  if (!activeInsight || activeInsight.trackName !== trackName || maxWeekIndex < 0) return null;

  const preferredWeekIndexes = [
    ...activeInsight.relevantWeeks.map((week) => week - 1),
    activeInsight.startWeek !== null ? activeInsight.startWeek - 1 : null,
  ]
    .filter((weekIndex): weekIndex is number => weekIndex !== null && weekIndex >= 0 && weekIndex <= maxWeekIndex)
    .sort((a, b) => b - a);

  for (const weekIndex of preferredWeekIndexes) {
    const rank = rankAt(weeks, trackName, weekIndex);
    if (rank !== null) {
      return { weekIndex, rank };
    }
  }

  for (let weekIndex = maxWeekIndex; weekIndex >= 0; weekIndex -= 1) {
    const rank = rankAt(weeks, trackName, weekIndex);
    if (rank !== null) {
      return { weekIndex, rank };
    }
  }

  return null;
}

const MARGIN = { top: 24, right: 80, bottom: 44, left: 48 };
const ART = 26;
const ANIM_MS = 1500;

export default function RevealLineChart() {
  const svgRef       = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [weeks, setWeeks] = useState<Track[][]>([]);
  const [insights, setInsights] = useState<InsightData | null>(null);
  const allTracks = useMemo(() => getAllTracks(weeks), [weeks]);
  const insightTrackColors = useMemo(
    () => (insights ? getInsightTrackColors(insights) : new Map<string, string>()),
    [insights]
  );
  const weekCount = weeks.length;

  const getTrackColor = useCallback((name: string) => {
    return insightTrackColors.get(name) ?? getColor(name);
  }, [insightTrackColors]);

  // All animation state in refs — zero re-renders during animation
  const progressRef  = useRef(0);
  const targetRef    = useRef(0);
  const animFromRef  = useRef(0);
  const animStartRef = useRef<number | null>(null);
  const rafRef       = useRef<number | null>(null);
  const playingRef   = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insightsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredRef   = useRef<string | null>(null);
  const dimsRef      = useRef({ W: 900, H: 500, iW: 772, iH: 432 });

  // Minimal React state only for UI labels
  const [displayWeek, setDisplayWeek] = useState(0);
  const [playing, setPlaying]         = useState(false);
  const [, setHovered]                = useState<string | null>(null);
  const [insightsPromptVisible, setInsightsPromptVisible] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [activeInsight, setActiveInsight] = useState<ActiveInsight | null>(null);
  const [selectedSong, setSelectedSong] = useState<{
    name: string;
    artist: string;
    coverArt: string;
    previewUrl: string | null;
    score?: number | null;
    rank?: number | null;
  } | null>(null);
  const isInsightsPanelOpen =
    weekCount > 0 &&
    displayWeek === weekCount - 1 &&
    (insightsPromptVisible || showInsights);
  // ── Build scales (memoised in ref) ──────────────────────────────────────
  const scales = useRef({ x: d3.scaleLinear(), y: d3.scaleLinear() });
  const drawRef = useRef<(progress: number) => void>(() => {});

  useEffect(() => {
    const loadWeeks = async () => {
      try {
        const response = await fetch("/api/insights", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("application/json")) {
          const bodyPreview = (await response.text()).slice(0, 120);
          throw new Error(`Expected JSON from /api/insights but received ${contentType || "unknown content type"}: ${bodyPreview}`);
        }

        const payload = await response.json() as WeeklyPayload;
        if (!payload || typeof payload !== "object" || !("weekData" in payload)) {
          console.error("Missing weekData in payload", payload);
          return;
        }

        const normalizedWeeks = normalizeWeeksData(payload.weekData);

        if (normalizedWeeks) {
          setWeeks(normalizedWeeks);
        } else {
          console.error("Weekly chart data had an unexpected shape", payload.weekData);
        }

        setInsights(payload.insights ?? null);
      } catch (error) {
        console.error("Failed to load weekly chart data", error);
      }

      
    };

    void loadWeeks();
  }, []);

  useEffect(() => {
    if (weekCount === 0) {
      if (svgRef.current) {
        d3.select(svgRef.current).selectAll("*").remove();
      }
      return;
    }

    progressRef.current = 0;
    targetRef.current = 0;
    animFromRef.current = 0;
    animStartRef.current = null;
    playingRef.current = false;
    setPlaying(false);
    setDisplayWeek(0);
    setInsightsPromptVisible(false);
    setShowInsights(false);
    setActiveInsight(null);
    setSelectedSong(null);
    hoveredRef.current = null;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    if (insightsTimerRef.current) clearTimeout(insightsTimerRef.current);
  }, [weeks]);

  useEffect(() => {
    if (weekCount === 0) return;

    if (insightsTimerRef.current) {
      clearTimeout(insightsTimerRef.current);
      insightsTimerRef.current = null;
    }

    if (displayWeek !== weekCount - 1) {
      setInsightsPromptVisible(false);
      setShowInsights(false);
      setActiveInsight(null);
      return;
    }

    if (!showInsights) {
      setInsightsPromptVisible(false);
      insightsTimerRef.current = setTimeout(() => {
        setInsightsPromptVisible(true);
      }, 100);
    }
  }, [displayWeek, weekCount]);

  useEffect(() => {
    return () => {
      if (insightsTimerRef.current) clearTimeout(insightsTimerRef.current);
    };
  }, []);

  // ── One-time SVG scaffold ────────────────────────────────────────────────
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || weekCount === 0) return;

    let frameId: number | null = null;

    const init = () => {
      if (!svgRef.current || !containerRef.current) return;
      const bounds = containerRef.current.getBoundingClientRect();
      const W = Math.max(bounds.width - 40, 560);
      const H = 500;
      const iW = W - MARGIN.left - MARGIN.right;
      const iH = H - MARGIN.top - MARGIN.bottom;
      dimsRef.current = { W, H, iW, iH };

      scales.current.x = d3.scaleLinear().domain([0, weekCount - 1]).range([0, iW]);
      scales.current.y = d3.scaleLinear().domain([0.5, 10.5]).range([0, iH]);

      const svg = d3.select(svgRef.current)
        .attr("width", W)
        .attr("height", H)
        .style("width", `${W}px`)
        .style("height", `${H}px`)
        .style("max-width", "100%");
      svg.selectAll("*").remove();

      svg.append("defs").append("clipPath").attr("id", "chart-clip")
        .append("rect").attr("width", iW).attr("height", iH + 2);

      const root = svg.append("g").attr("class", "root")
        .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

      root.append("g").attr("class", "grid");
      root.append("g").attr("class", "lines-group").attr("clip-path", "url(#chart-clip)");
      root.append("g").attr("class", "dots-group");
      root.append("g").attr("class", "x-axis").attr("transform", `translate(0,${iH})`);
      root.append("g").attr("class", "y-axis");
      root.append("line").attr("class", "now-line")
        .attr("stroke", "rgba(255,255,255,0.15)").attr("stroke-dasharray", "4,6")
        .attr("y1", 0).attr("y2", iH);

      const { x: xs, y: ys } = scales.current;

      root.select("g.grid")
        .selectAll("line").data(d3.range(1, 11)).join("line")
        .attr("x1", 0).attr("x2", iW)
        .attr("y1", (d: number) => ys(d)).attr("y2", (d: number) => ys(d))
        .attr("stroke", "rgba(255,255,255,0.04)").attr("stroke-dasharray", "3,6");

      root.select("g.x-axis")
        .call(d3.axisBottom(xs).ticks(weekCount).tickFormat((d: number) => `Wk ${+d + 1}`))
        .call((g: any) => {
          g.select(".domain").attr("stroke", "rgba(255,255,255,0.08)");
          g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.08)");
          g.selectAll(".tick text").attr("fill", "#444")
            .style("font-family", "'DM Mono', monospace").style("font-size", "11px");
        });

      root.select("g.y-axis")
        .call(d3.axisLeft(ys).tickValues(d3.range(1, 11)).tickFormat((d: number) => `#${d}`))
        .call((g: any) => {
          g.select(".domain").remove();
          g.selectAll(".tick line").remove();
          g.selectAll(".tick text").attr("fill", "#333")
            .style("font-family", "'DM Mono', monospace").style("font-size", "11px");
        });

      const linesG = root.select("g.lines-group");
      const dotsG = root.select("g.dots-group");
      const defs = svg.select("defs");

      allTracks.forEach((meta, name) => {
        const safeId = name.replace(/[^a-zA-Z0-9]/g, "_");

        linesG.append("path")
          .attr("data-track", name).attr("fill", "none")
          .attr("stroke", getTrackColor(name)).attr("stroke-linecap", "round")
          .attr("stroke-linejoin", "round").attr("opacity", 0);

        defs.append("clipPath").attr("id", `clip-${safeId}`)
          .append("rect").attr("width", ART).attr("height", ART).attr("rx", 4);

        const g = dotsG.append("g").attr("data-track", name).style("opacity", 0)
          .style("pointer-events", "none")
          .style("cursor", "pointer")
          .on("mouseenter", () => { hoveredRef.current = name; setHovered(name); })
          .on("mouseleave", () => { hoveredRef.current = null; setHovered(null); })
          .on("click", () => {
            const lastWeek = weeks[weekCount - 1];
            const track = lastWeek.find(t => t.name === name);
            setSelectedSong({
              name,
              artist: meta.artist,
              coverArt: meta.coverArt,
              previewUrl: meta.previewUrl ?? null,
              score: track?.score ?? null,
            });
          });

        g.append("circle").attr("class", "dot").attr("r", 5)
          .attr("fill", getTrackColor(name)).attr("stroke", "#0f0f11").attr("stroke-width", 1.5);

        g.append("line").attr("class", "leader")
          .attr("stroke", getTrackColor(name)).attr("stroke-width", 1)
          .attr("stroke-dasharray", "2,4").attr("opacity", 0);

        g.append("image").attr("class", "art")
          .attr("href", meta.coverArt)
          .attr("width", ART).attr("height", ART)
          .attr("clip-path", `url(#clip-${safeId})`)
          .attr("preserveAspectRatio", "xMidYMid slice");

        g.append("rect").attr("class", "art-border")
          .attr("width", ART).attr("height", ART).attr("rx", 4)
          .attr("fill", "none").attr("stroke", getTrackColor(name))
          .attr("stroke-width", 1.5).attr("opacity", 0.5);

        g.append("text").attr("class", "label-name")
          .attr("text-anchor", "middle").attr("fill", getTrackColor(name))
          .style("font-family", "'DM Sans', sans-serif")
          .style("font-size", "10px").style("font-weight", "600");
      });

      drawRef.current(progressRef.current);

    };

    const scheduleInit = () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(init);
    };

    const observer = new ResizeObserver(scheduleInit);
    observer.observe(containerRef.current);
    scheduleInit();

    return () => {
      observer.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [allTracks, getTrackColor, setHovered, weekCount, weeks, isInsightsPanelOpen]);

  // ── Core draw — runs every rAF frame ─────────────────────────────────────
  const draw = useCallback((progress: number) => {
    if (!svgRef.current || weekCount === 0) return;
    const { x: xs, y: ys } = scales.current;

    const floorW = Math.floor(progress);
    const fracT  = progress - floorW;
    const cappedProgress = Math.min(progress, weekCount - 1);

    const svg  = d3.select(svgRef.current);
    const root = svg.select("g.root");

    // "Now" vertical line
    root.select("line.now-line").attr("x1", xs(cappedProgress)).attr("x2", xs(cappedProgress));

    // Interpolated rank at fractional progress
    function interpRank(name: string): number | null {
      const r0 = rankAt(weeks, name, floorW);
      const r1 = rankAt(weeks, name, floorW + 1);
      if (r0 === null && r1 === null) return null;
      if (r0 === null) return r1;
      if (r1 === null) return r0;
      return r0 + (r1 - r0) * fracT;
    }

    // Active tracks at this moment (with fade alpha)
    const activeNow: { name: string; rank: number; alpha: number }[] = [];
    allTracks.forEach((_, name) => {
      const r0 = rankAt(weeks, name, floorW);
      const r1 = rankAt(weeks, name, floorW + 1);
      const iRank = interpRank(name);
      if (iRank === null) return;
      let alpha = 1;
      if (r0 === null) alpha = fracT;          // fade in
      else if (r1 === null) alpha = 1 - fracT; // fade out
      activeNow.push({ name, rank: iRank, alpha });
    });

    // ── Line paths ─────────────────────────────────────────────────────────
    const lineGen = d3.line()
      .x((d: [number, number]) => d[0]).y((d: [number, number]) => d[1])
      .curve(d3.curveCatmullRom.alpha(0.5));

    allTracks.forEach((_, name) => {
      const highlightedTrack = hoveredRef.current ?? activeInsight?.trackName ?? null;
      const isHov    = highlightedTrack === name;
      const isActive = activeNow.some(a => a.name === name);
      const path     = root.select(`g.lines-group path[data-track="${CSS.escape(name)}"]`);

      // Build contiguous visible segments so re-entries don't connect across hidden gaps.
      const segments: [number, number][][] = [];
      let currentSegment: [number, number][] = [];
      for (let w = 0; w <= Math.min(floorW, weekCount - 1); w++) {
        const r = rankAt(weeks, name, w);
        if (r === null) {
          if (currentSegment.length > 0) {
            segments.push(currentSegment);
            currentSegment = [];
          }
          continue;
        }

        currentSegment.push([xs(w), ys(r)]);
      }

      // Add live interpolated tip
      const r0 = rankAt(weeks, name, floorW);
      const r1 = rankAt(weeks, name, floorW + 1);
      const tipRank = interpRank(name);
      if (tipRank !== null && fracT > 0 && floorW < weekCount - 1) {
        const tipPoint: [number, number] = [xs(cappedProgress), ys(tipRank)];

        if (r0 !== null) {
          currentSegment.push(tipPoint);
        } else if (r1 !== null) {
          if (currentSegment.length > 0) {
            segments.push(currentSegment);
          }
          currentSegment = [tipPoint];
        }
      }

      if (currentSegment.length > 0) {
        segments.push(currentSegment);
      }

      const pathData = buildSegmentPath(lineGen, segments);
      if (!pathData) { path.attr("opacity", 0); return; }

      const comebackBridgePath =
        activeInsight?.kind === "comebackKid" && activeInsight.trackName === name
          ? getComebackBridgePath({
              lineGen,
              weeks,
              trackName: name,
              startWeek: activeInsight.startWeek,
              relevantWeeks: activeInsight.relevantWeeks,
              xs,
              ys,
              chartHeight: dimsRef.current.iH,
            })
          : null;

      const baseOpacity = highlightedTrack
        ? (isHov ? 1 : 0.05)
        : (isActive ? 0.82 : 0.15);

      path
        .attr("d", comebackBridgePath ? `${pathData} ${comebackBridgePath}` : pathData)
        .attr("stroke-width", isHov ? 3.5 : 2)
        .attr("opacity", baseOpacity);
    });

    // ── Dots + album art labels ────────────────────────────────────────────
    const sorted    = [...activeNow].sort((a, b) => a.rank - b.rank);
    const resolvedY = sorted.map((d) => clamp(ys(d.rank) - ART / 2, 0, dimsRef.current.iH - ART));
    const OFFSET_X  = 10;

    sorted.forEach((d, i) => {
      const safeId = d.name.replace(/[^a-zA-Z0-9]/g, "_");
      const g      = root.select(`g.dots-group g[data-track="${CSS.escape(d.name)}"]`);
      if (g.empty()) return;

      const highlightedTrack = hoveredRef.current ?? activeInsight?.trackName ?? null;
      const isHov   = highlightedTrack === d.name;
      const dotX    = xs(cappedProgress);
      const dotY    = ys(d.rank);
      const labelY  = resolvedY[i];
      const labelX  = dotX + OFFSET_X;
      const hasGap  = Math.abs(dotY - (labelY + ART / 2)) > 8;
      const alpha   = highlightedTrack ? (isHov ? 1 : 0.06) : d.alpha;
      const label   = d.name;

      g.style("opacity", alpha);
      g.style("pointer-events", alpha > 0.001 ? "auto" : "none");

      g.select("circle.dot")
        .attr("cx", dotX).attr("cy", dotY).attr("r", isHov ? 7 : 5);

      g.select("line.leader")
        .attr("x1", dotX + 6).attr("y1", dotY)
        .attr("x2", labelX).attr("y2", labelY + ART / 2)
        .attr("opacity", hasGap ? 0.35 : 0);

      // move clip rect
      svg.select(`#clip-${safeId} rect`).attr("x", labelX).attr("y", labelY);

      g.select("image.art").attr("x", labelX).attr("y", labelY);
      g.select("rect.art-border")
        .attr("x", labelX).attr("y", labelY).attr("opacity", isHov ? 1 : 0.45);

      g.select("text.label-name")
        .text(label)
        .attr("x", labelX + ART / 2)
        .attr("y", labelY + ART + 11);
    });

    const highlightedTrack = hoveredRef.current ?? activeInsight?.trackName ?? null;
    const inactiveHighlightedTrack =
      highlightedTrack && !activeNow.some((track) => track.name === highlightedTrack)
        ? highlightedTrack
        : null;

    if (inactiveHighlightedTrack) {
      const anchor = getInsightAnchorPoint({
        weeks,
        trackName: inactiveHighlightedTrack,
        activeInsight,
        maxWeekIndex: Math.min(floorW, weekCount - 1),
      });

      if (anchor) {
        const safeId = inactiveHighlightedTrack.replace(/[^a-zA-Z0-9]/g, "_");
        const g = root.select(`g.dots-group g[data-track="${CSS.escape(inactiveHighlightedTrack)}"]`);

        if (!g.empty()) {
          const dotX = xs(anchor.weekIndex);
          const dotY = ys(anchor.rank);
          const labelY = clamp(dotY - ART / 2, 0, dimsRef.current.iH - ART);
          const labelX = dotX + OFFSET_X;
          const hasGap = Math.abs(dotY - (labelY + ART / 2)) > 8;

          g.style("opacity", 1);
          g.style("pointer-events", "auto");

          g.select("circle.dot")
            .attr("cx", dotX)
            .attr("cy", dotY)
            .attr("r", 7);

          g.select("line.leader")
            .attr("x1", dotX + 6)
            .attr("y1", dotY)
            .attr("x2", labelX)
            .attr("y2", labelY + ART / 2)
            .attr("opacity", hasGap ? 0.35 : 0);

          svg.select(`#clip-${safeId} rect`).attr("x", labelX).attr("y", labelY);

          g.select("image.art").attr("x", labelX).attr("y", labelY);
          g.select("rect.art-border")
            .attr("x", labelX)
            .attr("y", labelY)
            .attr("opacity", 1);

          g.select("text.label-name")
            .text(inactiveHighlightedTrack)
            .attr("x", labelX + ART / 2)
            .attr("y", labelY + ART + 11)
            .attr("opacity", 1);
        }
      }
    }

    // Hide inactive tracks
    allTracks.forEach((_, name) => {
      if (!activeNow.some(a => a.name === name)) {
        if (name === inactiveHighlightedTrack) return;
        root.select(`g.dots-group g[data-track="${CSS.escape(name)}"]`)
          .style("opacity", 0)
          .style("pointer-events", "none");
      }
    });
  }, [activeInsight, allTracks, weekCount, weeks]);

  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  useEffect(() => {
    draw(progressRef.current);
  }, [activeInsight, draw]);

  // ── Animate to a target week ──────────────────────────────────────────────
  const animateTo = useCallback((target: number) => {
    if (weekCount === 0) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);

    targetRef.current    = target;
    animFromRef.current  = progressRef.current;
    animStartRef.current = null;

    const step = (ts: number) => {
      if (animStartRef.current === null) animStartRef.current = ts;
      const rawT   = Math.min((ts - animStartRef.current) / ANIM_MS, 1);
      const easedT = easeInOut(rawT);

      progressRef.current = animFromRef.current + (target - animFromRef.current) * easedT;
      draw(progressRef.current);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        progressRef.current = target;
        draw(target);
        setDisplayWeek(target);

        if (playingRef.current && target < weekCount - 1) {
          autoTimerRef.current = setTimeout(() => animateTo(target + 1), 400);
        } else if (target >= weekCount - 1) {
          playingRef.current = false;
          setPlaying(false);
        }
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
  }, []);

  // ── Control handlers ──────────────────────────────────────────────────────
  const goTo = (w: number) => {
    playingRef.current = false;
    setPlaying(false);
    animateTo(w);
  };

  const togglePlay = () => {
    if (weekCount === 0) return;

    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    if (next) {
      const from = targetRef.current >= weekCount - 1 ? 0 : targetRef.current + 1;
      if (targetRef.current >= weekCount - 1) {
        progressRef.current = 0;
        targetRef.current   = 0;
        setDisplayWeek(0);
      }
      animateTo(from);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    }
  };

  return (
    <div className="rlc-shell" style={{ minHeight: "100vh", width: "100%", boxSizing: "border-box", background: "#0f0f11", display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px 64px", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,700;1,400&display=swap" rel="stylesheet" />
      <style>{`
        .rlc-main {
          transition: gap 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rlc-side-shell {
          flex: 0 0 auto;
          overflow: hidden;
          transition: width 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
        }

        .rlc-side-shell[data-open="false"] {
          width: 0 !important;
          opacity: 0;
          pointer-events: none;
        }

        .rlc-side-shell[data-open="true"] {
          opacity: 1;
        }

        .rlc-side-content {
          width: 360px;
          transform: translateX(-26px);
          opacity: 0;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
        }

        .rlc-side-shell[data-open="true"] .rlc-side-content {
          transform: translateX(0);
          opacity: 1;
        }

        .rlc-chart {
          min-width: 0;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
        }

        .rlc-chart.with-side {
          transform: translateX(8px);
        }

        .rlc-prompt {
          animation: rlcPromptIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes rlcPromptIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 980px) {
          .rlc-shell {
            padding: 36px 18px 52px !important;
          }

          .rlc-main {
            flex-direction: column;
            align-items: stretch !important;
          }

          .rlc-side {
            width: 100% !important;
            max-width: 520px;
            margin: 0 auto;
          }

          .rlc-side-shell[data-open="true"] {
            width: 100% !important;
          }

          .rlc-side-content {
            width: 100%;
          }

          .rlc-chart {
            width: 100%;
            transform: none !important;
          }

          .rlc-controls {
            flex-wrap: wrap;
            justify-content: center;
          }
        }

        @media (max-width: 640px) {
          .rlc-shell {
            padding: 28px 14px 42px !important;
          }

          .rlc-heading {
            margin-bottom: 28px !important;
          }

          .rlc-prompt {
            min-height: 220px !important;
            padding: 22px 18px !important;
          }

          .rlc-prompt-title {
            font-size: 28px !important;
          }

          .rlc-prompt-copy {
            max-width: none !important;
            font-size: 13px !important;
          }

          .rlc-chart {
            padding: 20px 14px !important;
          }

          .rlc-controls {
            gap: 10px !important;
            margin-top: 28px !important;
          }

          .rlc-controls button {
            min-width: auto !important;
          }

          .rlc-weekbar,
          .rlc-weeklabels {
            max-width: 100% !important;
          }

          .rlc-weeklabels {
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center !important;
          }
        }
      `}</style>

      <div className="rlc-heading" style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 10, letterSpacing: 6, textTransform: "uppercase", color: "#e8a87c", marginBottom: 12 }}>Caleb's Listening History</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px,5vw,46px)", fontWeight: 700, color: "#f0ede8", margin: "0 0 10px", lineHeight: 1.1 }}>
          Caleb's Listening History
        </h1>
        <p style={{ color: "#3a3a3a", fontSize: 12, letterSpacing: 3, margin: 0 }}>
          {weekCount > 0 ? `TOP 10 · RANK OVER TIME · WEEK ${displayWeek + 1} OF ${weekCount}` : "Loading listening history..."}
        </p>
      </div>

      <div className="rlc-main" style={{ display: "flex", alignItems: "flex-start", gap: 20, width: "100%", maxWidth: 980 }}>
  
      {/* Cards on the left — gated behind a reveal prompt */}
      {weekCount > 0 && displayWeek === weekCount - 1 && (
        <div className="rlc-side-shell" data-open={isInsightsPanelOpen ? "true" : "false"} style={{ width: isInsightsPanelOpen ? 360 : 0 }}>
          <div className="rlc-side-content rlc-side">
      {!showInsights && insightsPromptVisible && (
          <button
            className="rlc-prompt"
            onClick={() => {
              setInsightsPromptVisible(true);
              setShowInsights(true);
            }}
            style={{
              width: "100%",
              minHeight: 260,
              padding: "28px 24px",
              borderRadius: 22,
              border: "1px solid rgba(232,168,124,0.18)",
              background: "linear-gradient(180deg, rgba(232,168,124,0.12) 0%, rgba(255,255,255,0.03) 100%)",
              boxShadow: "0 28px 60px rgba(0,0,0,0.32)",
              color: "#f0ede8",
              cursor: "pointer",
              textAlign: "left",
              transition: "transform 0.2s ease, border-color 0.2s ease, background 0.2s ease",
            }}
          >
            <div style={{ fontSize: 10, letterSpacing: 5, textTransform: "uppercase", color: "#e8a87c", marginBottom: 18 }}>
              Final Reveal
            </div>
            <div className="rlc-prompt-title" style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, lineHeight: 1.05, marginBottom: 14 }}>
              Your insights are ready
            </div>
            <p className="rlc-prompt-copy" style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "rgba(240,237,232,0.58)", maxWidth: 260 }}>
              See the biggest patterns from your listening history, including streaks, re-entries, and chart royalty.
            </p>
            <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 10, color: "#0f0f11", background: "#e8a87c", borderRadius: 999, padding: "12px 18px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
              Click to view
              <span style={{ fontSize: 14 }}>→</span>
            </div>
          </button>
      )}

      {showInsights && insights && (
      <InsightCards data={insights} onActiveInsightChange={setActiveInsight} />
      )}
          </div>
        </div>
      )}

      {/* Chart on the right */}
      <div className={`rlc-chart ${isInsightsPanelOpen ? "with-side" : ""}`} ref={containerRef} style={{ flex: 1, background: "rgba(255,255,255,0.015)", borderRadius: 20, padding: "28px 20px", border: "1px solid rgba(255,255,255,0.04)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
        <svg ref={svgRef} style={{ display: "block", overflow: "visible" }} />
        {weekCount === 0 && (
          <div style={{ minHeight: 444, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(240,237,232,0.55)", fontSize: 14, letterSpacing: 1 }}>
            Waiting for fresh week data
          </div>
        )}
      </div>

    </div>

      <div className="rlc-controls" style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 36 }}>
        <button onClick={() => goTo(0)} disabled={weekCount === 0 || displayWeek === 0} style={ghostBtn(weekCount === 0 || displayWeek === 0)}>↺ Reset</button>
        <button onClick={() => goTo(Math.max(0, targetRef.current - 1))} disabled={weekCount === 0 || displayWeek === 0} style={ghostBtn(weekCount === 0 || displayWeek === 0)}>‹ Prev</button>
        <button onClick={togglePlay} style={{
          background: playing ? "rgba(232,168,124,0.15)" : "#e8a87c",
          color: playing ? "#e8a87c" : "#0f0f11",
          border: playing ? "1px solid #e8a87c" : "none",
          borderRadius: 100, padding: "13px 40px", fontSize: 12, fontWeight: 700,
          letterSpacing: 3, textTransform: "uppercase" as const, cursor: "pointer", minWidth: 120,
          transition: "all 0.2s ease",
          opacity: weekCount === 0 ? 0.4 : 1,
          pointerEvents: weekCount === 0 ? "none" : "auto",
        }}>{playing ? "⏸ Pause" : "▶ Play"}</button>
        <button onClick={() => goTo(Math.min(weekCount - 1, targetRef.current + 1))} disabled={weekCount === 0 || displayWeek === weekCount - 1} style={ghostBtn(weekCount === 0 || displayWeek === weekCount - 1)}>Next ›</button>
      </div>

      <div className="rlc-weekbar" style={{ width: "100%", maxWidth: 980, marginTop: 24, display: "flex", gap: 4 }}>
        {weeks.map((_, i) => (
          <button key={i} onClick={() => goTo(i)} style={{
            flex: 1, height: 3, border: "none", borderRadius: 100, padding: 0, cursor: "pointer",
            background: i <= displayWeek ? "#e8a87c" : "rgba(255,255,255,0.08)",
            transition: "background 0.4s ease",
          }} />
        ))}
      </div>
      <div className="rlc-weeklabels" style={{ width: "100%", maxWidth: 980, display: "flex", justifyContent: "space-between", marginTop: 8 }}>
        {weeks.map((_, i) => (
          <span key={i} style={{ fontSize: 10, color: i === displayWeek ? "#e8a87c" : "#2a2a2a", letterSpacing: 1, fontFamily: "'DM Mono', monospace", transition: "color 0.3s ease" }}>Wk {i + 1}</span>
        ))}
      </div>
      <SongCard
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
        alignLeft={isInsightsPanelOpen}
      /> 
    </div>
  );
}

function ghostBtn(disabled: boolean) {
  return {
    background: "transparent", color: disabled ? "#2a2a2a" : "#555",
    border: `1px solid ${disabled ? "#1e1e1e" : "#2a2a2a"}`, borderRadius: 100,
    padding: "10px 22px", fontSize: 11, letterSpacing: 2,
    textTransform: "uppercase" as const, cursor: disabled ? "not-allowed" : "pointer",
  };
}
