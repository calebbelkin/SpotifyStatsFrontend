export interface Track {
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
}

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

export interface InsightData {
  chartRoyalty: InsightMetric;
  longestStreak: InsightMetric;
  undisputed: InsightMetric;
  comebackKid: InsightMetric;
  freshStart?: InsightMetric | null;
  rocketship?: InsightMetric | null;
  earlyAdopter?: InsightMetric | null;
}

export interface WeeklyPayload {
  weekData: unknown;
  insights?: InsightData | null;
  hasData?: boolean;
  userId?: string | null;
}

export function normalizeTrack(input: unknown): Track | null {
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

export function normalizeWeeksData(data: unknown): Track[][] | null {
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

export function hasUsableChartData(payload: WeeklyPayload | null): boolean {
  if (!payload) return false;
  if (payload.hasData === false) return false;
  return normalizeWeeksData(payload.weekData) !== null;
}
