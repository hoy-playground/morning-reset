import { isLang } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { fixedLine } from "../../../lib/lines.ts";
import { speak } from "../../../lib/sarvam.ts";

export const maxDuration = 30;

/** Fixed lines in the guide's voice. Made once, then served from the edge cache until the next deploy. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const lang = q.get("lang"), text = isLang(lang) ? fixedLine(lang, q.get("line") ?? "") : null;
  if (!isLang(lang) || !text) return new Response("Not found", { status: 404 });
  if (!allow("voice", caller(req), 80)) return new Response("Too many requests", { status: 429 });
  try {
    const { audio, cloned } = await speak(/[.!?।]$/.test(text) ? text : `${text}.`, lang); // a full stop, so the last word is said to its end
    const keep = cloned ? 31_536_000 : 300; // retry the cloned voice soon if the backup had to step in
    return new Response(new Uint8Array(Buffer.from(audio, "base64")), {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": `public, max-age=${cloned ? 86_400 : 60}, s-maxage=${keep}` },
    });
  } catch (e) {
    console.warn("Fixed line unavailable:", (e as Error).message);
    return new Response("Voice unavailable", { status: 502 });
  }
}
