"use client";
import { useRef, useState } from "react";
import { LANGS, LANG_NAME, type Lang, type Mood } from "../lib/config.ts";
import { COPY } from "../lib/copy.ts";
import { Recorder } from "../lib/recorder.ts";
import { toWav } from "../lib/wav.ts";
import { Ear } from "./App.tsx";

type Row = { product: string; ok: boolean; took: number; text?: string; audio?: string; clip?: string };
type Heard = { mood: Mood | null; own: string; lang: Lang; distress: boolean };

const send = async (audio: Blob, lang: Lang): Promise<Heard | null> => {
  const form = new FormData();
  form.set("audio", audio); form.set("lang", lang);
  const res = await fetch("/api/listen", { method: "POST", body: form });
  return res.ok ? res.json() : null;
};

/** One page to see that the microphone and every Sarvam product work. */
export function Check() {
  const [rows, setRows] = useState<Row[]>([]);
  const [state, setState] = useState("Pick a language to test.");
  const [mic, setMic] = useState<"off" | "on" | "busy">("off");
  const [found, setFound] = useState<{ text: string; own?: string; clip?: string } | null>(null);
  const recorder = useRef<Recorder | null>(null);

  const listen = async () => {
    const r = (recorder.current = new Recorder());
    setFound(null); setMic("on");
    const answer = await r.record();
    if ("none" in answer) {
      setMic("off");
      return setFound({ text: answer.none === "blocked"
        ? "The microphone is blocked. On an iPhone, open Settings, find your browser (Chrome or Safari) and turn Microphone on. Then reload this page."
        : "The microphone is on, but no sound arrived. End any call, disconnect Bluetooth and try again." });
    }
    setMic("busy");
    const clip = URL.createObjectURL(answer.audio), heard = await send(answer.audio, "en").catch(() => null);
    setMic("off");
    if (!heard) return setFound({ clip, text: "Your voice was recorded, but Sarvam could not be reached. Wait a minute and try again." });
    setFound({ clip, own: heard.own, text: heard.distress ? "The app would show the help screen." : heard.mood
      ? `The app would choose: ${COPY.en[heard.mood]}. Language: ${LANG_NAME[heard.lang]}.` : "The words did not match a mood, so the app would ask for a tap." });
  };

  const run = async (lang: Lang) => {
    setRows([]); setState("Testing. This can take up to a minute.");
    try {
      const res = await fetch(`/api/check?lang=${lang}`);
      const got: Row[] = await res.json();
      const show = (all: Row[]) => { setRows(all); setState(`${LANG_NAME[lang]}: ${all.filter((r) => r.ok).length} of ${all.length} working.`); };
      show(got);
      // The same two steps the phone takes for a meditation: ask for the words, then for the voice.
      const post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      let start = Date.now();
      const made = await post("/api/meditate", { style: "breath", mood: "focus", lang, minutes: 3, day: 0, quick: true }).then((r) => (r.ok ? r.json() : null));
      const line = made?.steps?.find(Boolean), voice = line && await post("/api/say", { text: line.text, lang, until: line.until, pass: line.pass });
      const clip = voice?.ok ? await voice.blob() : null;
      const more: Row[] = [...got, { product: "Meditation, as the phone plays it", ok: !!clip && clip.size > 5000, took: Date.now() - start, clip: clip ? URL.createObjectURL(clip) : undefined }];
      show(more);
      // Plays the guide's own "Tired is fine" through the whole listening path, in the format the microphone makes.
      start = Date.now();
      const spoken = got.find((r) => r.product.startsWith("Bulbul"))?.audio;
      let heard: Heard | null = null;
      if (spoken) {
        const ctx = new AudioContext(), sound = await ctx.decodeAudioData(await (await fetch(`data:audio/mpeg;base64,${spoken}`)).arrayBuffer());
        heard = await send(toWav(sound.getChannelData(0), sound.sampleRate), lang === "en" ? "hi" : "en").catch(() => null);
        void ctx.close();
      }
      show([...more, { product: "Listening, from sound to mood", ok: heard?.mood === "lift" && heard?.lang === lang, took: Date.now() - start }]);
    } catch { setState("The test did not finish. Wait a minute and try again."); }
  };

  return (
    <main className="page notice" lang="en">
      <h1 className="h-inner">Test your microphone</h1>
      <p>Tap the button, allow the microphone, and say how you feel in any of the four languages. The circle should grow as you speak.</p>
      {mic !== "off" && <Ear on={mic === "on"} level={() => recorder.current?.level ?? 0} />}
      <p role="status"><b>{mic === "on" ? "Listening. Speak now." : mic === "busy" ? "Working out what you said." : ""}</b></p>
      {mic === "off" ? <button className="solid" onClick={() => void listen()}>{found ? "Try again" : "Start the test"}</button>
        : mic === "on" && <button className="solid" onClick={() => recorder.current?.finish()}>I have finished speaking</button>}
      {found && <section className="row">
        {found.own && <p>You said: <b>{found.own}</b></p>}
        <p>{found.text}</p>
        {found.clip && <><p>Your recording, kept only on this page:</p><audio controls src={found.clip} /></>}
      </section>}
      <h1 className="h-inner">Check Sarvam</h1>
      <nav className="langs">{LANGS.map((l) => <button key={l} onClick={() => run(l)}>{LANG_NAME[l]}</button>)}</nav>
      <p role="status"><b>{state}</b></p>
      {rows.map((r) => (
        <section key={r.product} className="row">
          <h2>{r.ok ? "Working" : "Not working"}: {r.product} <small>({(r.took / 1000).toFixed(1)} s)</small></h2>
          {r.text && <p>{r.text}</p>}
          {r.clip && <audio controls src={r.clip} />}
          {r.audio && <audio controls src={`data:audio/mpeg;base64,${r.audio}`} />}
        </section>
      ))}
    </main>
  );
}
