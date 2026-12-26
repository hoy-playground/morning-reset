import { isLang, type Lang } from "../../../lib/config.ts";
import { COPY } from "../../../lib/copy.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { allFixed } from "../../../lib/lines.ts";
import { romanise } from "../../../lib/sarvam.ts";

export const maxDuration = 60;

/** Every screen text and fixed line of one language, in English letters. Made once, then served from the edge cache. */
export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get("lang");
  if (!isLang(lang) || lang === "en") return new Response("Not found", { status: 404 });
  if (!allow("roman", caller(req), 6)) return new Response("Too many requests", { status: 429 });
  try {
    const [copy, lines] = [await convert(COPY[lang], lang), await convert(allFixed(lang), lang)];
    return Response.json({ copy, lines }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=31536000" } });
  } catch (e) {
    console.warn("English letters unavailable:", (e as Error).message);
    return new Response("Unavailable", { status: 502 });
  }
}

/** Sends many short texts together, one per line, and falls back to one at a time if the lines don't match up. */
async function convert(texts: Record<string, string>, lang: Lang): Promise<Record<string, string>> {
  const groups: [string, string][][] = [[]];
  let size = 0;
  for (const [key, text] of Object.entries(texts)) {
    if (size + text.length > 700) { groups.push([]); size = 0; }
    groups.at(-1)!.push([key, text]);
    size += text.length + 1;
  }
  const done = await Promise.all(groups.map(async (group) => {
    const out = (await romanise(group.map(([, text]) => text).join("\n"), lang)).split("\n").map((x) => x.trim()).filter(Boolean);
    if (out.length === group.length) return group.map(([key], i) => [key, out[i]]);
    const single: string[][] = [];
    for (const [key, text] of group) single.push([key, await romanise(text, lang)]);
    return single;
  }));
  const all = Object.fromEntries(done.flat()) as Record<string, string>;
  // A text that lost its number placeholder keeps its original letters.
  for (const [key, text] of Object.entries(texts)) if (text.includes("{n}") && !all[key].includes("{n}")) all[key] = text;
  return all;
}
