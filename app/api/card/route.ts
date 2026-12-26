import { isFeeling, isLang, isMood } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { writeCard } from "../../../lib/sarvam.ts";

export const maxDuration = 30;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** One line for today's card, to suit how the person feels after the session. Nothing is stored or logged. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !isFeeling(body.feeling) || !isMood(body.mood) || !isLang(body.lang)) return Response.json({ error: "bad request" }, { status: 400 });
  if (!allow("card", caller(req), 20) || !allow("card", "everyone", 400)) return Response.json({ error: "too many cards" }, { status: 429 });
  try {
    return Response.json({ line: await writeCard(body.feeling, body.mood, DAYS[Number(body.day)] ?? "today", body.lang) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Card line unavailable:", (e as Error).message);
    return Response.json({ error: "card unavailable" }, { status: 502 });
  }
}
