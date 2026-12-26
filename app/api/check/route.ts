import { isLang } from "../../../lib/config.ts";
import { LINES } from "../../../lib/lines.ts";
import { readMood, speakBulbul, speakCloned, speechToEnglish, translate, writeLines } from "../../../lib/sarvam.ts";

export const maxDuration = 60;

/** Tries each Sarvam product once, for the /test page. Cached so it can't drain credits. */
export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get("lang");
  if (!isLang(lang)) return Response.json({ error: "bad request" }, { status: 400 });

  const run = async (product: string, job: () => Promise<{ text?: string; audio?: string }>) => {
    const start = Date.now();
    try { const made = await job(); return { product, ok: true, ...made, took: Date.now() - start }; }
    catch (e) { return { product, ok: false, took: Date.now() - start, text: (e as Error).message.replace(" returned 0:", ":") }; }
  };
  const sample = LINES[lang].meet.lift;
  let bulbul = "", written: string[] = [];
  const first = await Promise.all([
    run("Sarvam 105B", async () => {
      const lines = Object.values(await writeLines("lift", "Sunday", "I slept late and my head is full"));
      written = lines.filter((l) => l !== null);
      const text = lines.map((l) => l ?? "(rejected)").join(" / ");
      if (written.length < 3) throw new Error(`Some lines were unusable: ${text}`);
      return { text };
    }),
    run("Voice cloning", async () => ({ text: sample, audio: await speakCloned(sample, lang) })),
    run("Bulbul (backup voice)", async () => ({ text: sample, audio: (bulbul = await speakBulbul(sample, lang)) })),
    run("Prism", async () => { const m = await readMood("I did not sleep well and I am very tired"); return { text: `Mood: ${m.mood}. Distress: ${m.distress ? "yes" : "no"}` }; }),
  ]);
  const saaras = await run("Saaras", async () => {
    if (!bulbul) throw new Error("Needs the Bulbul sample to listen to");
    return { text: await speechToEnglish(new Blob([Buffer.from(bulbul, "base64")], { type: "audio/mpeg" }), lang) };
  });
  const mayura = await run("Mayura", async () => {
    if (lang === "en") return { text: "Not needed for English" };
    const lines = written.length ? written : ["Today, a gentle pace is enough."];
    return { text: (await Promise.all(lines.map((l) => translate(l, lang)))).join(" / ") };
  });
  const rows = [first[0], mayura, ...first.slice(1), saaras];
  // Keep a good result for ten minutes, but let a failed one be retried soon.
  const keep = rows.every((r) => r.ok) ? 600 : 20;
  return Response.json(rows, { headers: { "Cache-Control": `public, max-age=0, s-maxage=${keep}` } });
}
