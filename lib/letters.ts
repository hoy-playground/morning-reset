// Kannada, Telugu and Hindi in plain English letters, by rule. The three scripts share one layout in Unicode,
// so a letter's position in its block says which sound it is.
import type { Lang } from "./config.ts";

const START: Partial<Record<Lang, number>> = { hi: 0x0900, te: 0x0c00, kn: 0x0c80 };
const VOWEL: Record<number, string> = { 0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ee", 0x09: "u", 0x0a: "oo", 0x0b: "ru", 0x0d: "e", 0x0e: "e", 0x0f: "e", 0x10: "ai", 0x11: "o", 0x12: "o", 0x13: "o", 0x14: "au" };
const SIGN: Record<number, string> = { 0x3e: "aa", 0x3f: "i", 0x40: "ee", 0x41: "u", 0x42: "oo", 0x43: "ru", 0x45: "e", 0x46: "e", 0x47: "e", 0x48: "ai", 0x49: "o", 0x4a: "o", 0x4b: "o", 0x4c: "au" };
const SOUND = ["k", "kh", "g", "gh", "ng", "ch", "chh", "j", "jh", "ny", "t", "th", "d", "dh", "n", "t", "th", "d", "dh", "n", "n", "p", "ph", "b", "bh", "m", "y", "r", "r", "l", "l", "l", "v", "sh", "sh", "s", "h"];

type Unit = { c: string; v: string; own: boolean };

export function byRule(text: string, lang: Lang): string {
  const base = START[lang];
  if (!base) return text;
  const word = (w: string) => {
    const at = [...w].map((ch) => ch.codePointAt(0)! - base), units: Unit[] = [];
    at.forEach((p, i) => {
      const last = units.at(-1);
      if (p >= 0x15 && p <= 0x39) units.push({ c: SOUND[p - 0x15], v: "a", own: true });
      else if (p >= 0x5b && p <= 0x5e) units.push({ c: ["z", "r", "rh", "f"][p - 0x5b], v: "a", own: true });
      else if (VOWEL[p]) units.push({ c: "", v: VOWEL[p], own: false });
      else if (SIGN[p] && last) { last.v = SIGN[p]; last.own = false; }
      else if (p === 0x4d && last) { last.v = ""; last.own = false; }
      else if (p === 0x3c && last) last.c = ({ d: "r", dh: "rh", j: "z", ph: "f" } as Record<string, string>)[last.c] ?? last.c;
      else if (p === 0x02 || p === 0x01) units.push({ c: at[i + 1] >= 0x2a && at[i + 1] <= 0x2e || (lang !== "hi" && i === at.length - 1) ? "m" : "n", v: "", own: false });
      else if (p === 0x03) units.push({ c: "h", v: "", own: false });
    });
    if (lang === "hi") units.forEach((u, i) => {
      // Hindi drops the unspoken "a" at the end of a word, and between two sounded syllables.
      const before = units[i - 1], after = units[i + 1];
      if (u.own && i > 0 && (!after || (before.v && after.c && after.v && !(after.own && !units[i + 2])))) { u.v = ""; u.own = false; }
    });
    return units.map((u) => u.c + u.v).join("");
  };
  const end = base + 0x7f, letters = new RegExp(`[${String.fromCodePoint(base)}-${String.fromCodePoint(end)}]+`, "g");
  return text.replace(/[\u200c\u200d]/g, "").replace(/।/g, ".").replace(letters, word)
    .replace(/(^|[.?!]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
}

const bones = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace(/[aeiouhy]/g, "").replace(/w/g, "v").replace(/f/g, "p").replace(/z/g, "j").replace(/m/g, "n").replace(/(.)\1+/g, "$1");

/** How closely two spellings carry the same consonants, from 0 to 1. */
export function agreement(a: string, b: string): number {
  const x = bones(a), y = bones(b);
  let row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const next = [i];
    for (let j = 1; j <= y.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)));
    row = next;
  }
  return 1 - row[y.length] / Math.max(1, x.length, y.length);
}
