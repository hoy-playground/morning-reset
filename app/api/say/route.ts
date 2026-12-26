import { isLang } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { passIsGood } from "../../../lib/pass.ts";
import { speak } from "../../../lib/sarvam.ts";

export const maxDuration = 30;

/** Speaks one line of a meditation this server has just written. Any other words are refused. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !isLang(body.lang) || typeof body.text !== "string" || typeof body.pass !== "string" || !passIsGood(body.text, body.lang, Number(body.until), body.pass))
    return Response.json({ error: "not allowed" }, { status: 403 });
  if (!allow("say", caller(req), 100)) return Response.json({ error: "too many requests" }, { status: 429 });
  try {
    const { audio } = await speak(body.text, body.lang);
    return new Response(new Uint8Array(Buffer.from(audio, "base64")), { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Step unavailable:", (e as Error).message);
    return new Response("Voice unavailable", { status: 502 });
  }
}
