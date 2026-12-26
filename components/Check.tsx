"use client";
import { useState } from "react";
import { LANGS, LANG_NAME, type Lang } from "../lib/config.ts";

type Row = { product: string; ok: boolean; took: number; text?: string; audio?: string; clip?: string };

/** One page to see that every Sarvam product works, language by language. */
export function Check() {
  const [rows, setRows] = useState<Row[]>([]);
  const [state, setState] = useState("Pick a language to test.");
  const run = async (lang: Lang) => {
    setRows([]); setState("Testing. This can take up to a minute.");
    try {
      const res = await fetch(`/api/check?lang=${lang}`);
      const got: Row[] = await res.json();
      setRows(got);
      setState(`${LANG_NAME[lang]}: ${got.filter((r) => r.ok).length} of ${got.length} working.`);
      // The same two steps the phone takes for a meditation: ask for the words, then for the voice.
      const start = Date.now(), post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const made = await post("/api/meditate", { style: "breath", mood: "focus", lang, minutes: 3, day: 0, quick: true }).then((r) => (r.ok ? r.json() : null));
      const line = made?.steps?.find(Boolean), voice = line && await post("/api/say", { text: line.text, lang, until: line.until, pass: line.pass });
      const clip = voice?.ok ? await voice.blob() : null;
      setRows([...got, { product: "Meditation, as the phone plays it", ok: !!clip && clip.size > 5000, took: Date.now() - start, text: line?.text ?? "No line arrived", clip: clip ? URL.createObjectURL(clip) : undefined }]);
    } catch { setState("The test did not finish. Wait a minute and try again."); }
  };
  return (
    <main className="page notice" lang="en">
      <h1 className="h-inner">Check Sarvam</h1>
      <nav className="langs">{LANGS.map((l) => <button key={l} onClick={() => run(l)}>{LANG_NAME[l]}</button>)}</nav>
      <p role="status"><b>{state}</b></p>
      {rows.map((r) => (
        <section key={r.product} className="row">
          <h2>{r.ok ? "Working" : "Not working"}: {r.product} <small>({(r.took / 1000).toFixed(1)} s)</small></h2>
          <p>{r.text}</p>
          {r.clip && <audio controls src={r.clip} />}
          {r.audio && <audio controls src={`data:audio/mpeg;base64,${r.audio}`} />}
        </section>
      ))}
    </main>
  );
}
