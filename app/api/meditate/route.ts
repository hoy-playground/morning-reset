import { isLang, isMood } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { LONGEST, SHORTEST, isStyle, stepCount } from "../../../lib/meditation.ts";
import { givePass } from "../../../lib/pass.ts";
import { romanise, writeMeditation } from "../../../lib/sarvam.ts";

export const maxDuration = 45;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** A new guided meditation, written and checked. The phone then asks for each step's voice in turn. Nothing is stored or logged. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null), minutes = Number(body?.minutes);
  if (!body || !isStyle(body.style) || !isMood(body.mood) || !isLang(body.lang) || !Number.isInteger(minutes) || minutes < SHORTEST || minutes > LONGEST)
    return Response.json({ error: "bad request" }, { status: 400 });
  if (!allow("meditate", caller(req), 10) || !allow("meditate", "everyone", 200)) return Response.json({ error: "too many sittings" }, { status: 429 });
  const { lang } = body;
  try {
    const lines = await writeMeditation(body.style, body.mood, DAYS[Number(body.day)] ?? "today", typeof body.said === "string" ? body.said : "", stepCount(minutes, body.quick === true), lang);
    const steps = await Promise.all(lines.map(async (text) => text && {
      text, shown: body.roman === true ? await romanise(text, lang).catch(() => text) : text, ...givePass(text, lang),
    }));
    return Response.json({ steps }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Meditation unavailable:", (e as Error).message);
    return Response.json({ error: "meditation unavailable" }, { status: 502 });
  }
}
