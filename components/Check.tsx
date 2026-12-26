"use client";
import { useState } from "react";
import { LANGS, LANG_NAME, type Lang } from "../lib/config.ts";

type Row = { product: string; ok: boolean; took: number; text?: string; audio?: string };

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
          {r.audio && <audio controls src={`data:audio/mpeg;base64,${r.audio}`} />}
        </section>
      ))}
    </main>
  );
}
