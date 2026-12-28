export const LANGS = ["kn", "hi", "te", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const MOODS = ["glad", "even", "settle", "lift", "focus", "ease"] as const;
export type Mood = (typeof MOODS)[number];

export const LANG_CODE: Record<Lang, string> = { kn: "kn-IN", hi: "hi-IN", te: "te-IN", en: "en-IN" };
export const LANG_NAME: Record<Lang, string> = { kn: "ಕನ್ನಡ", hi: "हिन्दी", te: "తెలుగు", en: "English" };
export const LANG_ENGLISH: Record<Lang, string> = { kn: "Kannada", hi: "Hindi", te: "Telugu", en: "English" };

export type Pose = "sit" | "lie";

export const BREATHS = ["gentle", "box"] as const;
export type Breath = (typeof BREATHS)[number];
export const FEELINGS = ["calm", "fresh", "focused", "heavy"] as const;
export type Feeling = (typeof FEELINGS)[number];
export const isFeeling = (x: unknown): x is Feeling => FEELINGS.includes(x as Feeling);

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);
export const isMood = (x: unknown): x is Mood => MOODS.includes(x as Mood);

type Bowl = "low" | "mid" | "high";
export type MoodPlan = {
  color: string; deep: string; shape: string;
  inhale: number; exhale: number;
  /** Bowl struck as the session opens. */
  opening: Bowl;
  /** Strikes in the sound bath: [seconds from its start, bowl, loudness]. */
  bath: [number, Bowl, number][];
};

export const PLAN: Record<Mood, MoodPlan> = {
  glad: { color: "#A8584F", deep: "#2F1F27", shape: "52% 48% 50% 50% / 50% 46% 54% 50%", inhale: 4, exhale: 6, opening: "mid",
    bath: [[1, "mid", 0.7], [12, "high", 0.4], [30, "mid", 0.7], [41, "high", 0.4], [58, "mid", 0.6]] },
  even: { color: "#3F6475", deep: "#1A2831", shape: "50% 50% 52% 48% / 48% 52% 48% 52%", inhale: 5, exhale: 7, opening: "low",
    bath: [[1, "low", 0.7], [20, "low", 0.6], [34, "low", 0.7], [53, "mid", 0.5]] },
  settle: { color: "#55704A", deep: "#1E2C22", shape: "54% 46% 48% 52% / 48% 54% 46% 52%", inhale: 5, exhale: 7, opening: "low",
    bath: [[1, "low", 0.8], [19, "low", 0.7], [37, "mid", 0.5], [54, "low", 0.6]] },
  lift: { color: "#9A5235", deep: "#38261B", shape: "46% 54% 53% 47% / 54% 47% 53% 46%", inhale: 4, exhale: 6, opening: "mid",
    bath: [[1, "mid", 0.7], [10, "high", 0.4], [21, "mid", 0.7], [31, "high", 0.45], [43, "mid", 0.6], [54, "high", 0.4]] },
  focus: { color: "#47595C", deep: "#1D292C", shape: "50% 50% 45% 55% / 46% 52% 48% 54%", inhale: 4, exhale: 6, opening: "mid",
    bath: [[1, "mid", 0.7], [15, "high", 0.4], [29, "mid", 0.7], [43, "high", 0.4], [57, "mid", 0.5]] },
  ease: { color: "#5A4636", deep: "#2A211B", shape: "55% 45% 51% 49% / 52% 48% 52% 48%", inhale: 5, exhale: 7, opening: "low",
    bath: [[1, "low", 0.7], [16, "mid", 0.5], [33, "low", 0.7], [50, "mid", 0.45]] },
};

export type Timeline = {
  /** When the guide helps people settle into their position. */
  pose: number;
  lines: number; breathe: number; rounds: number; bath: number; bathLength: number;
  intention: number;
  /** The affirmations: an invitation, then each one with a silence after it to repeat it in. */
  affirm: number[];
  /** The last bowl, then the guide bringing people back, then a while with nature alone. */
  close: number; back: number;
  /** The earliest the session may end. The player waits longer if anything is still sounding. */
  end: number;
};

export type Phase = "in" | "hold" | "out";
/** One round of breathing. Code owns the counts. Box breathing holds the breath, so people choose it themselves; it is never suggested. */
export function phases(mood: Mood, breath: Breath): [Phase, number][] {
  if (breath === "box") return [["in", 4], ["hold", 4], ["out", 4], ["hold", 4]];
  return [["in", PLAN[mood].inhale], ["out", PLAN[mood].exhale]];
}
const lengthOf = (round: [Phase, number][]) => round.reduce((sum, [, seconds]) => sum + seconds, 0);

/** The session clock, in seconds. Code owns every duration; the language model never sets one. */
export function timeline(mood: Mood, breath: Breath = "gentle", quick = false): Timeline {
  const round = lengthOf(phases(mood, breath));
  // The last out-breath always finishes, and a few quiet seconds follow it before the first bowl.
  const after = (breathe: number, rounds: number) => breathe + rounds * round + 4;
  if (!quick) {
    const rounds = Math.round(120 / round), bath = after(60, rounds), intention = bath + 77;
    return { pose: 17, lines: 40, breathe: 60, rounds, bath, bathLength: 75, intention, affirm: [15, 22, 31, 40].map((x) => intention + x), close: intention + 51, back: intention + 68, end: intention + 90 };
  }
  // A short preview for testing and demos: add ?quick=1 to the address.
  const breathe = 40, rounds = breath === "box" ? 1 : 2, bath = after(breathe, rounds), intention = bath + 16;
  return { pose: 13, lines: 23, breathe, rounds, bath, bathLength: 14, intention, affirm: [10, 16].map((x) => intention + x), close: intention + 25, back: intention + 35, end: intention + 50 };
}

export type Moment = { phase: Phase; full: number; step: number; done: number; left: number };
/** Where in the breath a moment falls: the phase, how full the lungs are (0 to 1), and how much of the phase is done. Null outside the rounds. */
export function breathAt(t: number, tl: Timeline, round: [Phase, number][]): Moment | null {
  const length = lengthOf(round), since = t - tl.breathe;
  if (since < 0 || since >= tl.rounds * length) return null;
  let p = since % length, full = 0;
  for (const [step, [phase, seconds]] of round.entries()) {
    const end = phase === "in" ? 1 : phase === "out" ? 0 : full;
    if (p < seconds) return { phase, step, done: p / seconds, left: Math.ceil(seconds - p), full: full + (end - full) * (0.5 - 0.5 * Math.cos((Math.PI * p) / seconds)) };
    p -= seconds; full = end;
  }
  return null;
}

/** A breathing exercise by itself: about three minutes, with nature and the guide, and no bowls. */
export function breathingOnly(mood: Mood, breath: Breath, quick = false): Timeline {
  const round = lengthOf(phases(mood, breath)), breathe = 28, rounds = quick ? 2 : Math.round(130 / round), after = breathe + rounds * round;
  return { pose: 13, lines: Infinity, breathe, rounds, bath: Infinity, bathLength: 0, intention: Infinity, affirm: [], close: Infinity, back: after + 4, end: after + 24 };
}

/** A bowl being struck, for the picture: when, which of the seven bowls (0 is the lowest), and how hard. */
export type Strike = { at: number; bowl: number; force: number };

/** Where each bowl sits, from -1 (far left) to 1 (far right), matching the picture. */
export const PAN = [0, -0.45, 0.45, -0.65, 0.65, -0.75, 0.75];

// Measured from the recordings, in seconds from the start of each one.
const BATH_STRIKES: Record<Mood, [number, number][]> = {
  glad: [[1, 3], [6.7, 5], [12, 6], [18.7, 4], [24.3, 5], [30.1, 3], [35.4, 4], [40.7, 6], [46.7, 5], [51.9, 3], [57.6, 4], [63.5, 2], [68.2, 1]],
  even: [[1, 1], [12.1, 3], [19.8, 2], [27.1, 4], [34.2, 0], [41.1, 1], [47.1, 5], [52.5, 1], [59.1, 2], [64.4, 3], [70, 1]],
  settle: [[0, 1], [12, 2], [20.2, 3], [28.7, 4], [36.7, 5], [42.9, 6], [49.8, 5], [55.9, 4], [62.1, 3], [68.1, 2]],
  focus: [[2.5, 4], [10.5, 5], [16.7, 6], [23.5, 5], [29.6, 4], [35.9, 3], [41.9, 2], [47.7, 1], [53.3, 0], [61.1, 1], [68, 2]],
  lift: [[2.5, 4], [8.8, 3], [14.8, 2], [20.6, 1], [26.2, 0], [34, 1], [40.9, 2], [46.5, 3], [53, 4], [59.3, 5], [65.4, 6]],
  ease: [[2.4, 3], [8.8, 4], [15.2, 5], [21, 6], [28.6, 5], [35.3, 4], [42.1, 3], [48.5, 2], [54.6, 1], [62.1, 0]],
};
export const SINGLE: Record<Bowl, number> = { low: 1, mid: 3, high: 6 };

/** Every strike in a session, in order, so the picture matches the sound. The breathing has none: nature carries it. */
export function strikesFor(mood: Mood, tl: Timeline): Strike[] {
  return [
    { at: 0, bowl: SINGLE[PLAN[mood].opening], force: 1 },
    ...BATH_STRIKES[mood].filter(([at]) => at < tl.bathLength - 1).map(([at, bowl]) => ({ at: tl.bath + at, bowl, force: 0.9 })),
    { at: tl.close, bowl: 0, force: 1 },
  ].sort((a, b) => a.at - b.at);
}

export type Part = "arrive" | "settle" | "breathe" | "bath" | "intention" | "close" | "done";
export function partAt(t: number, tl: Timeline): Part {
  if (t < tl.lines) return "arrive";
  if (t < tl.breathe) return "settle";
  if (t < tl.bath) return "breathe";
  if (t < tl.intention) return "bath";
  if (t < tl.close) return "intention";
  if (t < tl.end) return "close";
  return "done";
}

/** Consecutive days ending today (or yesterday, if today isn't done yet). Days are YYYY-MM-DD. */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  const back = (d: string) => new Date(Date.parse(d + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
  let d = set.has(today) ? today : back(today), n = 0;
  while (set.has(d)) { n++; d = back(d); }
  return n;
}
