export interface InsightTrack {
  Name: string;
  date?: string | null;
  weekStartDate?: string | null;
  weekNumber?: number | null;
}

export interface InsightMetric {
  track?: InsightTrack | null;
  tracks?: InsightTrack[];
}

export interface InsightData {
  chartRoyalty: InsightMetric;
  longestStreak: InsightMetric;
  undisputed: InsightMetric;
  comebackKid: InsightMetric;
  freshStart?: InsightMetric | null;
  rocketship?: InsightMetric | null;
  earlyAdopter?: InsightMetric | null;
}

const INSIGHT_COLORS = [
  "#f5c842",
  "#6ee7b7",
  "#f87171",
  "#a78bfa",
  "#38bdf8",
  "#fb7185",
] as const;

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace("#", "");
  const expanded = normalized.length === 3
    ? normalized.split("").map((char) => `${char}${char}`).join("")
    : normalized;

  const value = Number.parseInt(expanded, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;

  return `rgba(${r},${g},${b},${alpha})`;
}

export function getInsightTrackColors(data: InsightData): Map<string, string> {
  const map = new Map<string, string>();
  const insightTracks = [
    data.chartRoyalty.track?.Name,
    data.longestStreak.track?.Name,
    data.undisputed.track?.Name,
    data.comebackKid.track?.Name,
    data.freshStart?.track?.Name,
    ...(data.freshStart?.tracks?.map((track) => track.Name) ?? []),
    data.rocketship?.track?.Name,
    ...(data.earlyAdopter?.tracks?.map((t) => t.Name) ?? []),
  ].filter((trackName): trackName is string => typeof trackName === "string" && trackName.length > 0);

  let colorIndex = 0;
  insightTracks.forEach((trackName) => {
    if (!map.has(trackName)) {
      map.set(trackName, INSIGHT_COLORS[colorIndex % INSIGHT_COLORS.length]);
      colorIndex += 1;
    }
  });

  return map;
}
