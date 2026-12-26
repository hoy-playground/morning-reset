import { isLang } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { readMood, speechToEnglish } from "../../../lib/sarvam.ts";

export const maxDuration = 30;

/** A spoken answer in, a mood out. The recording and its text are used once and never stored or logged. */
export async function POST(req: Request) {
  if (!allow("listen", caller(req), 12) || !allow("listen", "everyone", 300)) return Response.json({ error: "too many requests" }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio"), lang = form?.get("lang");
  if (!(audio instanceof Blob) || !isLang(lang) || audio.size > 3_000_000) return Response.json({ error: "bad request" }, { status: 400 });
  try {
    const said = await speechToEnglish(audio, lang);
    if (!said) return Response.json({ mood: null, distress: false, said: "" });
    const { mood, distress } = await readMood(said);
    return Response.json({ mood, distress, said: distress ? "" : said }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Listening unavailable:", (e as Error).message);
    return Response.json({ error: "listening unavailable" }, { status: 502 });
  }
}
