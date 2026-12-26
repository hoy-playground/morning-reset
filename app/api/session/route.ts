import { isLang, isMood } from "../../../lib/config.ts";
import { allow, caller } from "../../../lib/guard.ts";
import { romanise, speak, writeLines } from "../../../lib/sarvam.ts";

export const maxDuration = 45;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Three new lines for this morning, written, checked and spoken. Nothing is stored or logged. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !isMood(body.mood) || !isLang(body.lang)) return Response.json({ error: "bad request" }, { status: 400 });
  if (!allow("session", caller(req), 12) || !allow("session", "everyone", 300)) return Response.json({ error: "too many sessions" }, { status: 429 });

  const weekday = DAYS[Number(body.day)] ?? "today";
  const said = typeof body.said === "string" ? body.said : "";
  try {
    const written = await writeLines(body.mood, weekday, said, body.lang);
    // Each line stands alone: if one fails, the phone plays its fixed line instead.
    const make = async (text: string | null) => {
      if (!text) return null;
      try {
        const [{ audio }, roman] = await Promise.all([
          speak(text, body.lang),
          body.roman === true ? romanise(text, body.lang).catch(() => text) : text,
        ]);
        return { text: roman, audio };
      } catch (e) {
        console.warn("One line was skipped:", (e as Error).message);
        return null;
      }
    };
    const [meet, settle, intention] = await Promise.all([make(written.meet), make(written.settle), make(written.intention)]);
    return Response.json({ meet, settle, intention }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.warn("Session lines unavailable:", (e as Error).message);
    return Response.json({ error: "lines unavailable" }, { status: 502 });
  }
}
