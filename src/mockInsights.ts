import type { Track, WeeklyPayload } from "./chartData";

const albumArt = {
  peace: "https://i.scdn.co/image/ab67616d0000b273cab898cdda3ee7d1e9b25646",
  evr: "https://i.scdn.co/image/ab67616d0000b2732e7065930b54a5ff3a04e08e",
  bieber: "https://i.scdn.co/image/ab67616d0000b273f46b9d202509a8f7384b90de",
  yeat: "https://i.scdn.co/image/ab67616d0000b2737f18c4658caa4a3d47f2d978",
  krule: "https://i.scdn.co/image/ab67616d0000b2731fd868fb45d4f7715bfb3a7b",
  xtc: "https://i.scdn.co/image/ab67616d0000b273abaddbd5dc9e3df0d9546d67",
  die: "https://i.scdn.co/image/ab67616d0000b2738bec48cd14271058a813467d",
};

type MockTrackInput = Omit<Track, "score" | "previewUrl"> & {
  previewUrl?: string | null;
};

const tracks: Record<string, MockTrackInput> = {
  peace: { name: "The Peace", artist: "underscores", coverArt: albumArt.peace },
  evr: { name: "4EVR", artist: "ISOKNOCK", coverArt: albumArt.evr },
  music: { name: "Music", artist: "underscores", coverArt: albumArt.peace },
  tellMe: { name: "Tell Me (U Want It)", artist: "underscores", coverArt: albumArt.peace },
  kant: { name: "Kant Change", artist: "Yeat", coverArt: albumArt.yeat },
  noPressure: { name: "No Pressure", artist: "Justin Bieber", coverArt: albumArt.bieber },
  watchDis: { name: "Watch Dis", artist: "xtcsyyy", coverArt: albumArt.xtc },
  markMyWords: { name: "Mark My Words", artist: "Justin Bieber", coverArt: albumArt.bieber },
  diedB4: { name: "Died B4", artist: "Yeat", coverArt: albumArt.die },
  seagirl: { name: "Seagirl", artist: "King Krule", coverArt: albumArt.krule },
  comet: { name: "Comet", artist: "Sam Gellaitry", coverArt: albumArt.evr },
  blue: { name: "Blue Light", artist: "Jayda G", coverArt: albumArt.xtc },
  shelter: { name: "Shelter", artist: "Porter Robinson", coverArt: albumArt.evr },
  midnight: { name: "Midnight", artist: "Terror Jr", coverArt: albumArt.xtc },
  bloom: { name: "Bloom", artist: "Oklou", coverArt: albumArt.krule },
  nova: { name: "Nova", artist: "RL Grime", coverArt: albumArt.yeat },
  afterburner: { name: "Afterburner", artist: "AG Cook", coverArt: albumArt.die },
};

function rankedWeek(trackKeys: Array<keyof typeof tracks>): Track[] {
  return trackKeys.map((key, index) => ({
    ...tracks[key],
    score: Number((1 - index * 0.037).toFixed(3)),
    previewUrl: tracks[key].previewUrl ?? null,
  }));
}

export const mockWeeklyPayload: WeeklyPayload = {
  userId: "mock-user",
  hasData: true,
  weekData: [
    rankedWeek(["noPressure", "evr", "music", "peace", "tellMe", "kant", "watchDis", "markMyWords", "diedB4", "seagirl"]),
    rankedWeek(["noPressure", "peace", "evr", "tellMe", "kant", "watchDis", "markMyWords", "diedB4", "seagirl", "comet"]),
    rankedWeek(["noPressure", "peace", "evr", "tellMe", "watchDis", "kant", "markMyWords", "seagirl", "comet", "blue"]),
    rankedWeek(["peace", "noPressure", "evr", "watchDis", "shelter", "midnight", "bloom", "nova", "tellMe", "kant"]),
    rankedWeek(["peace", "evr", "noPressure", "music", "watchDis", "tellMe", "kant", "comet", "blue", "shelter"]),
    rankedWeek(["afterburner", "peace", "evr", "music", "watchDis", "noPressure", "tellMe", "kant", "blue", "shelter"]),
  ],
  insights: {
    chartRoyalty: {
      track: {
        Name: "The Peace",
        Artist: "underscores",
        CoverArt: albumArt.peace,
      },
      weeks: 3,
      relevantWeeks: [4, 5, 6],
      startWeek: 4,
      endWeek: 6,
    },
    longestStreak: {
      track: {
        Name: "4EVR",
        Artist: "ISOKNOCK",
        CoverArt: albumArt.evr,
      },
      weeks: 6,
      relevantWeeks: [1, 2, 3, 4, 5, 6],
      startWeek: 1,
      endWeek: 6,
    },
    undisputed: {
      track: {
        Name: "No Pressure",
        Artist: "Justin Bieber",
        CoverArt: albumArt.bieber,
      },
      weeks: 3,
      relevantWeeks: [1, 2, 3],
      startWeek: 1,
      endWeek: 3,
    },
    comebackKid: {
      track: {
        Name: "Music",
        Artist: "underscores",
        CoverArt: albumArt.peace,
      },
      weeks: 2,
      relevantWeeks: [5, 6],
      startWeek: 1,
      endWeek: 6,
    },
    freshStart: {
      track: {
        Name: "Shelter",
        Artist: "Porter Robinson",
        CoverArt: albumArt.evr,
      },
      tracks: [
        { Name: "Shelter", Artist: "Porter Robinson", CoverArt: albumArt.evr },
        { Name: "Midnight", Artist: "Terror Jr", CoverArt: albumArt.xtc },
        { Name: "Bloom", Artist: "Oklou", CoverArt: albumArt.krule },
        { Name: "Nova", Artist: "RL Grime", CoverArt: albumArt.yeat },
      ],
      weeks: 1,
      count: 4,
      relevantWeeks: [4],
      startWeek: 4,
      endWeek: 4,
    },
    rocketship: {
      track: {
        Name: "Afterburner",
        Artist: "AG Cook",
        CoverArt: albumArt.die,
      },
      weeks: 1,
      relevantWeeks: [6],
      startWeek: 6,
      endWeek: 6,
    },
    earlyAdopter: {
      track: {
        Name: "Shelter",
        Artist: "Porter Robinson",
        CoverArt: albumArt.evr,
      },
      tracks: [
        { Name: "Shelter", Artist: "Porter Robinson", CoverArt: albumArt.evr, date: "2026-06-10T07:00:00.000+00:00", weekStartDate: "2026-06-17T07:00:00.000+00:00" },
        { Name: "Bloom", Artist: "Oklou", CoverArt: albumArt.krule, date: "2026-05-22T07:00:00.000+00:00", weekStartDate: "2026-06-03T07:00:00.000+00:00" },
        { Name: "Watch Dis", Artist: "xtcsyyy", CoverArt: albumArt.xtc, date: "2026-04-30T07:00:00.000+00:00", weekStartDate: "2026-05-05T07:00:00.000+00:00" },
        { Name: "Died B4", Artist: "Yeat", CoverArt: albumArt.die, date: "2026-03-14T07:00:00.000+00:00", weekStartDate: "2026-03-17T07:00:00.000+00:00" },
      ],
      weeks: 4,
      count: 4,
      relevantWeeks: [],
      startWeek: null,
      endWeek: null,
    },
  },
};
