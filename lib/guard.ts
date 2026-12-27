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

// The guide always speaks respectfully: ನೀವು, आप and మీరు, never the familiar forms.
const FAMILIAR: Partial<Record<Lang, RegExp>> = {
  kn: /(^|\s)(ನೀನು|ನೀನೇ|ನಿನ್ನ(?!ೆ)|ನಿನಗ)|(^|\s)(?!ಮನಸ್ಸು)\S*(ಸು|ಳ್ಳು|ಳು|ಡು|ಇರು|ರು ಹಾಗೆ)(?=[.!])/,
  hi: /(^|\s)(तू|तुम|तुझ|तेर|तुम्ह)|(करो|रखो|छोड़ो|दो|लो|देखो|रहो|आओ|सोचो)(?=[।.!])/,
  te: /(^|\s)(నువ్వు|నీవు|నీ|నీకు|నిన్ను|నీలో)(?=\s|$)|(చెయ్యి|ఉండు|గమనించు|తలచుకో|వదిలెయ్)(?=[.!])/,
};

// The same limits, checked in the language itself, so safety never rests on a translation alone.
const NATIVE: Partial<Record<Lang, RegExp>> = {
  kn: /ಚಿಕಿತ್ಸೆ|ಔಷಧ|ರೋಗ|ಕಾಯಿಲೆ|ಗುಣವಾಗ|ಗುಣಪಡಿಸ|ಖಿನ್ನತೆ|ಆತಂಕ|ಕಣ್ಣು\S*\s+(\S+\s+)?ತೆರೆ|ಎದ್ದೇಳ|ಎದ್ದು|ಉಸಿರು\S*\s+(ಹಿಡಿ|ತಡೆ|ಬಿಗಿ)/,
  hi: /इलाज|उपचार|दवा|बीमार|रोग|अवसाद|चिंता विकार|आँखें?\s+(\S+\s+)?खोल|उठिए|उठ जाइए|खड़े हो|साँस\S*\s+(को\s+)?रोक/,
  te: /చికిత్స|మందుల|వ్యాధి|జబ్బు|నయం|డిప్రెషన్|కళ్ళు\s+(\S+\s+)?తెర|లేవండి|లేచి|శ్వాస\S*\s+(ఆప|బిగ)/,
};
/** True if a line written by the model keeps to our limits in its own language. */
export const keepsLimits = (line: string, lang: Lang) => (lang === "en" ? lineIsSafe(line, 26) : !NATIVE[lang]!.test(line));
// Signs that a translation went wrong, so it can't vouch for the line.
const RUDE = /\b(bitch\w*|bastard\w*|damn\w*|shit\w*|fuck\w*|idiot\w*|stupid\w*|ugly|kill\w*|die|dead|death|blood\w*|surger\w*|sex\w*|naked)\b/i;
/** True if a translation reads as clean English: no rude words, and no letters left over from another script. */
export const readsClean = (english: string) => !RUDE.test(english) && !/[^\u0000-\u024F\u2010-\u2026]/.test(english);

/** True if a line is short, respectful and wholly in the script of its language. */
export function lineFits(line: unknown, lang: Lang, maxWords = 14, maxLetters = 130): line is string {
  if (typeof line !== "string") return false;
  const text = line.trim();
  return text.length <= maxLetters && SCRIPT[lang].test(text) && text.split(/\s+/).length <= maxWords &&
    !FAMILIAR[lang]?.test(text) &&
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
