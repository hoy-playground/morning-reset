// Checks on what the guide may say, and on how often the paid endpoints may be used.

const AVOID = /\b(heal\w*|cure\w*|treat\w*|therap\w*|detox\w*|anxiety|depress\w*|disorder|diagnos\w*|medic\w*|symptom\w*|guarantee\w*|promise\w*|hold your breath|hold the breath)\b/i;

// The guide speaks to "you". These words mean the model is describing its task instead.
const ECHO = /\b(they|them|their|theirs|acknowledge|sentence|own words|own_words|the person|if given|starting with)\b/i;

/** True if an English line is short, plain and free of medical claims. */
export function lineIsSafe(line: unknown, maxWords = 18): line is string {
  if (typeof line !== "string") return false;
  const text = line.trim();
  const words = text.split(/\s+/).length;
  return text.length > 0 && words <= maxWords && !AVOID.test(text) && !ECHO.test(text) && !/[<>{}[\]#*]/.test(text);
}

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
