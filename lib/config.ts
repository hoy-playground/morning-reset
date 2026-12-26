export const LANGS = ["kn", "hi", "te", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const MOODS = ["settle", "lift", "focus", "ease"] as const;
export type Mood = (typeof MOODS)[number];

export const LANG_CODE: Record<Lang, string> = { kn: "kn-IN", hi: "hi-IN", te: "te-IN", en: "en-IN" };
export const LANG_NAME: Record<Lang, string> = { kn: "ಕನ್ನಡ", hi: "हिन्दी", te: "తెలుగు", en: "English" };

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
  /** Seconds between soft strikes while breathing. */
  breatheEvery: number;
};

export const PLAN: Record<Mood, MoodPlan> = {
  settle: { color: "#55704A", deep: "#1E2C22", shape: "54% 46% 48% 52% / 48% 54% 46% 52%", inhale: 5, exhale: 7, opening: "low", breatheEvery: 36,
    bath: [[1, "low", 0.8], [19, "low", 0.7], [37, "mid", 0.5], [54, "low", 0.6]] },
  lift: { color: "#9A5235", deep: "#38261B", shape: "46% 54% 53% 47% / 54% 47% 53% 46%", inhale: 4, exhale: 6, opening: "mid", breatheEvery: 20,
    bath: [[1, "mid", 0.7], [10, "high", 0.4], [21, "mid", 0.7], [31, "high", 0.45], [43, "mid", 0.6], [54, "high", 0.4]] },
  focus: { color: "#47595C", deep: "#1D292C", shape: "50% 50% 45% 55% / 46% 52% 48% 54%", inhale: 4, exhale: 6, opening: "mid", breatheEvery: 30,
    bath: [[1, "mid", 0.7], [15, "high", 0.4], [29, "mid", 0.7], [43, "high", 0.4], [57, "mid", 0.5]] },
  ease: { color: "#5A4636", deep: "#2A211B", shape: "55% 45% 51% 49% / 52% 48% 52% 48%", inhale: 5, exhale: 7, opening: "low", breatheEvery: 36,
    bath: [[1, "low", 0.7], [16, "mid", 0.5], [33, "low", 0.7], [50, "mid", 0.45]] },
};

export type Timeline = {
  lines: number; breathe: number; rounds: number; bath: number; bathLength: number;
  intention: number; close: number; end: number;
};

/** The session clock, in seconds. Code owns every duration; the language model never sets one. */
export function timeline(mood: Mood, quick = false): Timeline {
  const round = PLAN[mood].inhale + PLAN[mood].exhale;
  if (!quick) return { lines: 40, breathe: 60, rounds: 120 / round, bath: 180, bathLength: 75, intention: 255, close: 275, end: 300 };
  // A one-minute preview for testing and demos: add ?quick=1 to the address.
  const breathe = 32, bath = breathe + round;
  return { lines: 15, breathe, rounds: 1, bath, bathLength: 14, intention: bath + 14, close: bath + 22, end: bath + 28 };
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
