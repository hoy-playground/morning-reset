// Everything the app remembers stays in this browser.
import { isLang, type Lang } from "./config.ts";

export const NOTICE_VERSION = 3;
type Consent = { version: number; at: string } | null;
export type Saved = { lang: Lang; roman: boolean; agreed: Consent; voice: Consent; sits: number; days: string[]; after: { day: string; answer: string }[] };
const KEY = "morning-reset";
const EMPTY: Saved = { lang: "kn", roman: false, agreed: null, voice: null, sits: 0, days: [], after: [] };

export function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const consent = (c: Consent) => (c?.version === NOTICE_VERSION ? c : null);
    return {
      lang: isLang(s.lang) ? s.lang : EMPTY.lang, roman: s.roman === true, agreed: consent(s.agreed), voice: consent(s.voice),
      sits: Number.isInteger(s.sits) && s.sits > 0 ? s.sits : 0, days: Array.isArray(s.days) ? s.days : [], after: Array.isArray(s.after) ? s.after : [],
    };
  } catch { return EMPTY; }
}
export function save(s: Saved) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private browsing */ } }
export const consentNow = (): Consent => ({ version: NOTICE_VERSION, at: new Date().toISOString() });
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
