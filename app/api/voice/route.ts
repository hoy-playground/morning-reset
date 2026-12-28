import { isLang } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { fixedLine } from "../../../lib/lines.ts";
import { speak, speakCue } from "../../../lib/sarvam.ts";
import { mp3Seconds } from "../../../lib/takes.ts";

export const maxDuration = 30;

/** Fixed lines in the guide's voice. Made once, then served from the edge cache until the next deploy. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const lang = q.get("lang"), line = q.get("line") ?? "", text = isLang(lang) ? fixedLine(lang, line) : null;
  if (!isLang(lang) || !text) return new Response("Not found", { status: 404 });
  if (!allow("voice", caller(req), 80)) return new Response("Too many requests", { status: 429 });
  try {
    // A full stop, so the last word is said to its end.
    const full = /[.!?।]$/.test(text) ? text : `${text}.`, cue = line === "in" || line === "out" || line === "hold";
    const { audio, cloned } = await (cue ? speakCue : speak)(full, lang);
    const keep = cloned ? 31_536_000 : 300; // retry the cloned voice soon if the backup had to step in
    const bytes = new Uint8Array(Buffer.from(audio, "base64"));
    // Add &length to the address to see how long a clip is, in seconds.
    if (q.has("length")) return new Response(`${line} ${lang}: ${mp3Seconds(bytes).toFixed(2)}`);
    return new Response(bytes, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": `public, max-age=${cloned ? 86_400 : 60}, s-maxage=${keep}` },
    });
  } catch (e) {
    console.warn("Fixed line unavailable:", (e as Error).message);
    return new Response("Voice unavailable", { status: 502 });
  }
}
