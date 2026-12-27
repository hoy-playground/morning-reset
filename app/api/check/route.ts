import { isLang } from "../../../lib/config.ts";
import { LINES } from "../../../lib/lines.ts";
import { identify, readMood, romanise, speakBulbul, speakCloned, transcribe, transliterate, writeCard, writeLines, writeMeditation, type Written } from "../../../lib/sarvam.ts";

export const maxDuration = 60;

/**
 * Tries each Sarvam product once, for the /test page. Cached so it can't drain credits.
 * The page is public, so it says what worked, and never shows drafts, translations or scores.
 */
export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get("lang");
  if (!isLang(lang)) return Response.json({ error: "bad request" }, { status: 400 });

  const run = async (product: string, job: () => Promise<{ text?: string; audio?: string }>) => {
    const start = Date.now();
    try { const made = await job(); return { product, ok: true, ...made, took: Date.now() - start }; }
    catch (e) { return { product, ok: false, took: Date.now() - start, text: (e as Error).message.replace(" returned 0:", ":") }; }
  };
  const sample = LINES[lang].meet.lift;
  let bulbul = "", written: Written | null = null;
  const first = await Promise.all([
    run("Sarvam 105B", async () => {
      written = await writeLines("lift", "Sunday", "I slept late and my head is full", lang);
      return { text: `${[written.meet, written.settle, written.intention].filter(Boolean).length} of 3 lines written new` };
    }),
    run("Sarvam 105B (card)", async () => {
      const cards = await Promise.all((["fresh", "heavy"] as const).map((f) => writeCard(f, "settle", "Sunday", lang)));
      return { text: `${cards.filter(Boolean).length} of 2 cards written new` };
    }),
    run("Sarvam 105B (meditation)", async () => {
      const steps = await writeMeditation("kindness", "lift", "Sunday", "", 7, lang);
      if (steps.filter(Boolean).length < 4) throw new Error("Too few usable steps");
      return { text: `${steps.filter(Boolean).length} of 7 steps written new` };
    }),
    run("Voice cloning", async () => ({ audio: await speakCloned(sample, lang) })),
    run("Bulbul (backup voice)", async () => ({ audio: (bulbul = await speakBulbul(sample, lang)) })),
    run("Prism (mood)", async () => { const m = await readMood("I did not sleep well and I am very tired"); if (m.mood !== "lift" || m.distress) throw new Error("Unexpected answer"); return {}; }),
    run("Transliteration (Hindi)", async () => {
      const line = LINES.hi.meet.lift;
      if (!(await transliterate(line, "hi")) || !(await romanise(line, "hi"))) throw new Error("Empty answer");
      return {};
    }),
    run("Language identification", async () => {
      const found = await identify(sample);
      if (found !== lang) throw new Error(`Expected ${lang}, got ${found}`);
      return {};
    }),
  ]);
  const saaras = await run("Saaras", async () => {
    if (!bulbul) throw new Error("Needs the Bulbul sample to listen to");
    const clip = new Blob([Buffer.from(bulbul, "base64")], { type: "audio/mpeg" });
    if (!(await Promise.all([transcribe(clip, "transcribe"), transcribe(clip, "translate")])).every(Boolean)) throw new Error("Empty transcript");
    return {};
  });
  // Assigned inside the job above, which the type checker can't follow.
  const report = (written as Written | null)?.report ?? [];
  const mayura = await run("Mayura and Prism (safety check)", async () => {
    if (!report.some((r) => r.english)) throw new Error("No line could be checked");
    return { text: `${report.filter((r) => r.safe).length} of ${report.length} drafts passed` };
  });
  const judge = await run("Prism (line judge)", async () => {
    const scored = report.filter((r) => r.score !== null);
    if (!scored.length) throw new Error("No line was scored");
    return { text: `${scored.length} drafts scored` };
  });
  const rows = [first[0], mayura, judge, ...first.slice(1), saaras];
  // Keep a good result for ten minutes, but let a failed one be retried soon.
  const keep = rows.every((r) => r.ok) ? 600 : 20;
  return Response.json(rows, { headers: { "Cache-Control": `public, max-age=0, s-maxage=${keep}` } });
}
