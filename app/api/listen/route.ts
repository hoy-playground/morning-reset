import { isLang } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { identify, readMood, transcribe } from "../../../lib/sarvam.ts";

export const maxDuration = 30;

/** A spoken answer in, a mood out. The recording and its text are used once and never stored or logged. */
export async function POST(req: Request) {
  if (!allow("listen", caller(req), 12) || !allow("listen", "everyone", 300)) return Response.json({ error: "too many requests" }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio"), lang = form?.get("lang");
  if (!(audio instanceof Blob) || !isLang(lang) || audio.size > 3_000_000) return Response.json({ error: "bad request" }, { status: 400 });
  try {
    const [english, own] = await Promise.all([transcribe(audio, "translate"), transcribe(audio, "transcribe").catch(() => "")]);
    if (!english) return Response.json({ mood: null, distress: false, said: "", own: "", lang });
    // The guide answers in the language the person used, or stays as it was if that's unclear.
    const [{ mood, distress }, spoken] = await Promise.all([readMood(english), own ? identify(own).catch(() => null) : null]);
    return Response.json({ mood, distress, said: distress ? "" : english, own: distress ? "" : own || english, lang: spoken ?? lang }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Listening unavailable:", (e as Error).message);
    return Response.json({ error: "listening unavailable" }, { status: 502 });
  }
}
