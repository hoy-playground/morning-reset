"use client";
import { useState } from "react";
import type { Lang } from "../lib/config.ts";
import type { Copy } from "../lib/copy.ts";
import { soundsLikeCrisis } from "../lib/guard.ts";

const LINK = "https://morning-reset-i9n5.vercel.app";

/** One line of feedback, sent by the person from their own apps. This app never receives or keeps it. */
export function Feedback({ t, lang, onHelp }: { t: Copy; lang: Lang; onHelp: () => void }) {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState("");
  const [result, setResult] = useState("");

  const send = async () => {
    const said = words.trim();
    if (!said) return;
    if (soundsLikeCrisis(said)) return onHelp();
    const text = `“${said}”\n\nMorning Reset by Align Wellness\n${LINK}`;
    try {
      if (navigator.share) { await navigator.share({ text }); return setResult(t.thanks); }
    } catch (e) { if ((e as Error).name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); setResult(t.copied); } catch { setResult(t.notSent); }
  };

  if (!open) return <button className="link" onClick={() => setOpen(true)}>{t.feedback}</button>;
  return (
    <form className="feedback" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <label htmlFor="feedback">{t.feedbackAsk}</label>
      <textarea id="feedback" lang={lang} rows={3} maxLength={300} autoFocus value={words} onChange={(e) => { setWords(e.target.value); setResult(""); }} />
      <small>{t.feedbackHow}</small>
      <button className="solid" disabled={!words.trim()}>{t.send}</button>
      <p role="status">{result}</p>
    </form>
  );
}
