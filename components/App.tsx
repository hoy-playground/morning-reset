"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BREATHS, FEELINGS, LANGS, LANG_ENGLISH, LANG_NAME, MOODS, PLAN, streak, type Breath, type Feeling, type Lang, type Mood, type Pose } from "../lib/config.ts";
import { COPY, type Copy } from "../lib/copy.ts";
import { byRule } from "../lib/letters.ts";
import { allFixed } from "../lib/lines.ts";
import { LONGEST, SHORTEST, STYLES, SUGGEST, minutesFor, sitsToGo, type Style } from "../lib/meditation.ts";
import { Player } from "../lib/player.ts";
import { Recorder } from "../lib/recorder.ts";
import { consentNow, load, save, today, type Saved } from "../lib/store.ts";
import { Air, Backdrop, BreathArt, SoundArt, StyleArt, View, Welcome } from "./Air.tsx";
import { Card } from "./Card.tsx";
import { Feedback } from "./Feedback.tsx";
import { Session } from "./Session.tsx";
import { Figure } from "./Figure.tsx";
import { Notice } from "./Notice.tsx";

type Screen = "welcome" | "home" | "voice" | "listen" | "choose" | "pose" | "session" | "end" | "card" | "help" | "safety" | "notice";

/** What people chose after their mood: the sound bath, breathing by itself, or one of the meditations. */
type Practice = "bath" | "breathing" | Style;

const Mic = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);

/** The listening circle. It grows with the voice, so people can see that they are heard. */
export function Ear({ on, level }: { on: boolean; level: () => number }) {
  const ear = useRef<HTMLDivElement>(null), now = useRef(level);
  now.current = level;
  useEffect(() => {
    if (!on) return;
    let frame = 0, shown = 0;
    const draw = () => {
      shown += (now.current() - shown) * 0.25;
      ear.current?.style.setProperty("--loud", shown.toFixed(3));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [on]);
  return <div ref={ear} className={on ? "ear on" : "ear"}><i /><i /><i /><u /><div><Mic size={60} /></div></div>;
}

const LEAVES = [
  "M44 119C36 96 44 78 62 66C70 88 64 106 44 119Z", "M92 107C98 128 114 138 136 136C130 116 114 106 92 107Z",
  "M140 90C130 70 136 50 152 36C162 58 158 76 140 90Z", "M190 85C198 104 214 112 236 108C228 90 212 82 190 85Z",
  "M232 74C220 56 224 36 238 22C250 42 248 62 232 74Z", "M272 60C282 78 298 84 318 78C308 62 292 56 272 60Z",
  "M306 44C294 30 296 14 308 4C320 20 320 34 306 44Z",
];

export function App() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [from, setFrom] = useState<Screen>("home");
  const [ticked, setTicked] = useState(false);
  const [mood, setMood] = useState<Mood>("ease");
  const [low, setLow] = useState(false);
  const [pose, setPose] = useState<Pose>("sit");
  const said = useRef("");
  const [after, setAfter] = useState<Feeling | null>(null);
  const [breath, setBreath] = useState<Breath>("gentle");
  const [practice, setPractice] = useState<Practice>("bath");
  const [followed, setFollowed] = useState(""); // what the person said, when they chose by voice
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const player = useRef<Player | null>(null);
  const recorder = useRef<Recorder | null>(null);

  useEffect(() => {
    const s = load();
    setSaved(s);
    setScreen(s.agreed ? "home" : "welcome");
    return () => { recorder.current?.cancel(); player.current?.stop(); };
  }, []);
  useEffect(() => { if (saved) document.documentElement.lang = saved.lang; }, [saved]);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const update = useCallback((change: Partial<Saved>) => setSaved((s) => {
    const next = { ...s!, ...change };
    save(next);
    return next;
  }), []);

  if (!saved) return <main className="page" />;
  const lang: Lang = saved.lang, roman = saved.roman && lang !== "en";
  // English letters for people who speak a language but can't read its script.
  const spell = <T extends Record<string, string>>(x: T) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, byRule(v, lang)])) as T;
  const t: Copy = roman ? spell(COPY[lang]) : COPY[lang];

  // Meditation grows with practice. ?minutes=10 in the address previews a longer one.
  const asked = Number(new URLSearchParams(location.search).get("minutes"));
  const minutes = asked >= SHORTEST && asked <= LONGEST ? Math.round(asked) : minutesFor(saved.sits);

  const quiet = () => { recorder.current?.cancel(); recorder.current = null; player.current?.stop(); player.current = null; };
  const go = (next: Screen) => () => { quiet(); setBusy(false); setMessage(""); setScreen(next); };

  /** The mood is known, so the sound bath is ready. The other practices are one tap away. */
  const choose = (next: Mood, feltLow: boolean, words = "", own = words) => {
    setPractice("bath");
    setFollowed(own);
    player.current ??= new Player(); // starts loading the bowls straight away
    player.current.mode("playback");
    said.current = words;
    setMood(next); setLow(feltLow); setAfter(null); setBreath("gentle"); setMessage(""); setScreen("pose");
  };
  const begin = (how: Pose) => {
    const p = player.current ?? new Player();
    player.current = p;
    void p.resume();
    setPose(how); setScreen("session");
    const quick = new URLSearchParams(location.search).has("quick"), letters = roman ? spell(allFixed(lang)) : null;
    if (practice === "breathing") void p.breathe(breath, mood, how, lang, quick, letters);
    else if (practice !== "bath") void p.meditate(practice, minutes, mood, how, lang, said.current, quick, letters);
    else void p.start(mood, how, breath, lang, said.current, quick, letters);
  };

  const listen = async () => {
    // Created during the tap, so sound is allowed later without another one.
    const p = player.current ?? new Player(), r = new Recorder();
    player.current = p; recorder.current = r;
    p.mode("auto");
    setMessage(""); setBusy(false); setScreen("listen");
    const giveUp = (why = t.unclear) => { if (recorder.current !== r) return; quiet(); setBusy(false); setMessage(why); setScreen("home"); };
    try {
      const answer = await r.record();
      if (recorder.current !== r) return;
      if ("none" in answer) return giveUp(answer.none === "blocked" ? t.micBlocked : t.micQuiet);
      setBusy(true);
      const form = new FormData();
      form.set("audio", answer.audio); form.set("lang", lang);
      const res = await fetch("/api/listen", { method: "POST", body: form, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) return giveUp(t.micDown);
      const heard = await res.json();
      if (recorder.current !== r) return;
      if (heard?.distress) { quiet(); setBusy(false); setScreen("help"); return; }
      if (!heard?.mood) return giveUp();
      recorder.current = null; setBusy(false);
      if (heard.lang !== lang) update({ lang: heard.lang });
      choose(heard.mood, heard.mood === "ease", heard.said, heard.own);
    } catch { giveUp(t.micDown); }
  };

  const finish = (whole: boolean) => {
    player.current?.stop(whole); player.current = null;
    if (whole) update({ sits: saved.sits + (practice !== "bath" && practice !== "breathing" ? 1 : 0), days: saved.days.includes(today()) ? saved.days : [...saved.days, today()].slice(-400) });
    setScreen("end");
  };

  if (screen === "session" && player.current)
    return <Session player={player.current} mood={mood} pose={pose} t={t} onEnd={finish} />;

  const languages = (
    <nav className="langs" aria-label="Language">
      {LANGS.map((l) => <button key={l} lang={l} aria-pressed={l === lang} onClick={() => { setMessage(""); update({ lang: l }); }}>{LANG_NAME[l]}</button>)}
      {lang !== "en" && <button className="abc" lang="en" title={`Show ${LANG_ENGLISH[lang]} in English letters`} aria-label={`Show ${LANG_ENGLISH[lang]} in English letters`} aria-pressed={saved.roman} onClick={() => update({ roman: !saved.roman })}>Abc</button>}
    </nav>
  );
  const brand = <p className="brand" lang="en"><b>Morning Reset</b> by Align Wellness</p>;
  const back = (to: Screen = "home") => <button className="back" onClick={go(saved.agreed ? to : "welcome")}>{t.back}</button>;
  const talk = <button className="quiet" onClick={go("help")}>{t.talk}</button>;
  const openNotice = () => { setFrom(screen); setScreen("notice"); };

  if (screen === "welcome") return (
    <main className="page">
      <Air />
      {languages}{brand}
      <Welcome />
      <h1 className="h-first">{t.first}</h1>
      <div className="points"><p><b>{t.s4}</b></p><p>{t.s1}</p><p>{t.s2}</p><p>{t.s3}</p><p>{t.data}</p></div>
      <button className="link left" onClick={openNotice}>{t.full}</button>
      <div className="foot">
        <label className="tick"><input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />{t.agree}</label>
        <button className="solid" disabled={!ticked} onClick={() => { update({ agreed: consentNow() }); setScreen("home"); }}>{t.go}</button>
        {talk}
      </div>
    </main>
  );

  if (screen === "home") return (
    <main className="page">
      <Air />
      {languages}{brand}
      <h1 className="h-home">{t.hello}</h1>
      <p className="ask">{t.ask}</p>
      <p className="message" role="status">{message}</p>
      <div className="stones">
        {MOODS.map((m) => <button key={m} style={{ "--deep": PLAN[m].deep } as React.CSSProperties} onClick={() => choose(m, m === "ease")}><View mood={m} /><span>{t[m]}</span></button>)}
      </div>
      <button className="outline" onClick={() => (saved.voice ? void listen() : setScreen("voice"))}><Mic /><span>{t.say}</span></button>
      <button className="link" onClick={() => choose("ease", false)}>{t.just}</button>
      <div className="foot centre"><button className="quiet" onClick={go("safety")}>{t.before}</button>{talk}</div>
    </main>
  );

  if (screen === "voice") return (
    <main className="page">
      <Air />
      {back()}
      <h1 className="h-inner">{t.vTitle}</h1>
      <div className="points big"><p>{t.v1}</p><p>{t.v2}</p><p>{t.v3}</p><p>{t.v4}</p></div>
      <div className="foot">
        <button className="solid" onClick={() => { update({ voice: consentNow() }); void listen(); }}>{t.allow}</button>
        <button className="outline" onClick={go("home")}>{t.deny}</button>
      </div>
    </main>
  );

  if (screen === "listen") return (
    <main className="page">
      <Air />
      {back()}
      <Ear on={!busy} level={() => recorder.current?.level ?? 0} />
      <h1 className="h-centre" aria-live="polite">{busy ? t.moment : t.hear}</h1>
      <p className="ask centre">{t.ask}</p>
      <div className="foot"><button className="solid" disabled={busy} onClick={() => recorder.current?.finish()}>{t.done}</button></div>
    </main>
  );

  if (screen === "choose") {
    const names: Record<Style, string> = { breath: t.sBreath, body: t.sBody, kindness: t.sKindness, gratitude: t.sGratitude };
    const length = (n: number) => t.mins.replace("{n}", String(n)), left = sitsToGo(saved.sits);
    const pick = (p: Practice, b: Breath = "gentle") => () => { setPractice(p); setBreath(b); setScreen("pose"); };
    return (
      <main className="page night">
        <Backdrop mood={mood} />
        <button className="back" onClick={() => { setPractice("bath"); setBreath("gentle"); setScreen("pose"); }}>{t.back}</button>
        <h1 className="h-inner">{t.more}</h1>
        <section className="offer sit">
          <h2>{t.breathName}</h2>
          <p>{length(3)}</p>
          <div className="styles two">
            {BREATHS.map((b) => <button key={b} className={`style-${b}`} onClick={pick("breathing", b)}><BreathArt box={b === "box"} /><b>{t[b]}</b>{b === "gentle" ? <small>{t.suggested}</small> : <small>4 · 4 · 4 · 4</small>}</button>)}
          </div>
        </section>
        <section className="offer sit">
          <h2>{t.sitName}</h2>
          <p>{length(minutes)}{left > 0 && <small>{t.grow.replace("{n}", String(left)).replace("{m}", String(minutesFor(saved.sits) + 1))}</small>}</p>
          <div className="path" aria-hidden="true">{Array.from({ length: LONGEST - SHORTEST + 1 }, (_, i) => <i key={i} className={i + SHORTEST <= minutes ? "on" : ""} />)}</div>
          <div className="styles">
            {STYLES.map((s) => <button key={s} className={`style-${s}`} onClick={pick(s)}><StyleArt style={s} /><b>{names[s]}</b>{SUGGEST[mood] === s && <small>{t.suggested}</small>}</button>)}
          </div>
          <p className="soft">{t.ease2}</p>
        </section>
      </main>
    );
  }

  if (screen === "pose") {
    const names: Record<Practice, string> = { bath: t.resetName, breathing: t[breath], breath: t.sBreath, body: t.sBody, kindness: t.sKindness, gratitude: t.sGratitude };
    return (
    <main className="page night">
      <Backdrop mood={mood} />
      {practice === "bath" ? back() : <button className="back" onClick={() => setScreen("choose")}>{t.back}</button>}
      {followed && languages}
      {followed && <p className="heard">“{roman ? byRule(followed, lang) : followed}” → {t[mood]}</p>}
      {practice === "bath" ? (
        <div className="offer main"><SoundArt /><span><b>{t.resetName}</b><small>{t.mins.replace("{n}", new URLSearchParams(location.search).has("quick") ? "2" : "6")}</small></span></div>
      ) : (
        <p className={`chosen style-${practice === "breathing" ? breath : practice}`}>
          {practice === "breathing" ? <BreathArt box={breath === "box"} /> : <StyleArt style={practice} />}
          <b>{names[practice]}</b><small>{t.mins.replace("{n}", String(practice === "breathing" ? 3 : minutes))}</small>
        </p>
      )}
      <h1 className="h-pose">{t.poseTitle}</h1>
      <p className="ask">{t.poseBody}</p>
      <p className="phones"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 15v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="2" /><rect x="17" y="14" width="4" height="6" rx="2" /></svg><span><b>{t.phones}</b><button onClick={() => void player.current?.test()}>{t.test}</button></span></p>
      {practice === "breathing" && breath === "box" && <p className="caution" role="status">{t.boxNote}</p>}
      <div className="poses" style={{ "--deep": PLAN[mood].deep } as React.CSSProperties}>
        {(["sit", "lie"] as const).map((how) => (
          <button key={how} onClick={() => begin(how)}>
            <svg viewBox={how === "sit" ? "-160 -128 320 160" : "-160 -112 320 144"} aria-hidden="true">
              <ellipse className="halo" cx="0" cy={how === "sit" ? -52 : -34} rx={how === "sit" ? 92 : 134} ry={how === "sit" ? 80 : 58} fill={PLAN[mood].color} opacity=".55" />
              <Figure pose={how} />
            </svg>
            {t[how]}
          </button>
        ))}
      </div>
      {practice === "bath" && <button className="more" onClick={() => setScreen("choose")}>{t.more}</button>}
    </main>
  );
  }

  if (screen === "end") {
    const n = streak(saved.days, today()), offer = low;
    return (
      <main className="page night slow">
        <Backdrop mood={mood} bowls={practice === "bath"} />
        <svg className="vine" viewBox="0 0 342 150" aria-hidden="true">
          <path d="M10 120C80 124 110 84 170 86S270 60 332 30" fill="none" stroke="#DDE6CF" strokeWidth="2.5" strokeLinecap="round" />
          {LEAVES.map((d, i) => <path key={i} d={d} className={i < Math.min(n, 7) ? "leaf grown" : "leaf"} style={{ animationDelay: `${0.6 + i * 0.25}s` }} />)}
        </svg>
        <p className="days">{n > 1 ? t.streak.replace("{n}", String(n)) : n === 1 ? t.first1 : ""}</p>
        <h1 className="h-end">{t.now}</h1>
        <div className="answers">
          {FEELINGS.map((a) => (
            <button key={a} className={`feel-${a}`} aria-pressed={after === a} onClick={() => { setAfter(a); setScreen("card"); update({ after: [...saved.after.filter((x) => x.day !== today()), { day: today(), answer: a }].slice(-60) }); }}>{t[a]}</button>
          ))}
        </div>
        {offer && <button className="solid clay" onClick={go("help")}>{t.talk}</button>}
        <div className="foot"><button className="solid" onClick={go("home")}>{t.done}</button>{!offer && talk}</div>
      </main>
    );
  }

  if (screen === "card" && after) return (
    <main className="page night">
      <Backdrop mood={mood} />
      <h1 className="h-card">{t.cardTitle}</h1>
      <Card feeling={after} mood={mood} lang={lang} roman={roman} t={t} />
      {(low || after === "heavy") && <button className="solid clay" onClick={go("help")}>{t.talk}</button>}
      <Feedback t={t} lang={lang} onHelp={go("help")} />
      <button className="outline last" onClick={go("home")}>{t.done}</button>
    </main>
  );

  if (screen === "help") return (
    <main className="page">
      <Air />
      {back()}
      <h1 className="h-inner">{t.talk}</h1>
      <p className="help">{t.helpBody}</p>
      <a className="call" href="tel:14416"><span>Tele MANAS</span><strong>14416</strong></a>
      <a className="outline tall" href="tel:112">{t.danger}</a>
    </main>
  );

  if (screen === "notice") return <Notice back={t.back} onBack={() => setScreen(from)} />;

  return (
    <main className="page">
      <Air />
      {back()}
      <h1 className="h-inner">{t.before}</h1>
      <div className="points big"><p>{t.s1}</p><p>{t.s2}</p><p>{t.s3}</p><p>{t.s4}</p></div>
      <div className="foot">
        <button className="outline" onClick={openNotice}>{t.full}</button>
        {saved.voice && <button className="solid clay" onClick={() => update({ voice: null })}>{t.micOff}</button>}
      </div>
    </main>
  );
}
