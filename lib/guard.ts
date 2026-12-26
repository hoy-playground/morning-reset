import type { Lang } from "./config.ts";

// Checks on what the guide may say, and on how often the paid endpoints may be used.

const AVOID = /\b(heal\w*|cure\w*|treat\w*|therap\w*|detox\w*|anxiety|depress\w*|disorder|diagnos\w*|medic\w*|symptom\w*|guarantee\w*|promise\w*|hold your breath|hold the breath)\b/i;

// The guide speaks to "you". These words mean the model is describing its task instead.
const ECHO = /\b(acknowledge|sentence|own words|own_words|the person|if given|starting with|help them|how they|one part of)\b/i;

// Eyes are closed and the body is at rest, so nothing may call people out of it.
const STIR = /\b(open\w* (your |the )?eyes|eyes (\w+ )?open|(get|stand|sit|rise) up|walk around)\b/i;

/** True if an English line is short, plain and free of medical claims. */
export function lineIsSafe(line: unknown, maxWords = 18): line is string {
  if (typeof line !== "string") return false;
  const text = line.trim();
  const words = text.split(/\s+/).length;
  return text.length > 0 && words <= maxWords && !AVOID.test(text) && !ECHO.test(text) && !STIR.test(text) && !/[<>{}[\]#*]/.test(text);
}

const SCRIPT: Record<Lang, RegExp> = { kn: /[\u0C80-\u0CFF]/, hi: /[\u0900-\u097F]/, te: /[\u0C00-\u0C7F]/, en: /[A-Za-z]/ };
const TODAY: Record<Lang, RegExp> = { kn: /ಇವತ್ತು|ಇಂದು|ಈ ದಿನ/, hi: /आज/, te: /ఈ ?రోజు|ఇవాళ|నేడు/, en: /\bToday\b/ };

/** True if a line is short and wholly in the script of its language. */
export function lineFits(line: unknown, lang: Lang, maxWords = 14, maxLetters = 130): line is string {
  if (typeof line !== "string") return false;
  const text = line.trim();
  return text.length <= maxLetters && SCRIPT[lang].test(text) && text.split(/\s+/).length <= maxWords &&
    (lang === "en" || !/[A-Za-z]/.test(text)) && !/[<>{}[\]#*?]/.test(text);
}
export const namesToday = (line: string, lang: Lang) => TODAY[lang].test(line);

const DISTRESS = /\b(suicid\w*|kill (myself|me)|end (my|it all|this) ?(life)?|want to die|wanna die|don'?t want to (live|be alive)|hurt(ing)? myself|harm(ing)? myself|no reason to live|better off dead)\b/i;

/** A plain-word backstop, used alongside Sarvam Prism and never instead of it. */
export const soundsLikeCrisis = (text: string) => DISTRESS.test(text);

// Counts are per server instance: a brake on casual overuse, not a full defence.
const hits = new Map<string, number[]>();
export function allow(bucket: string, who: string, limit: number, windowMs = 3_600_000, now = Date.now()): boolean {
  const key = `${bucket}:${who}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size <= 4000) break; }
  return true;
}

export const caller = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
