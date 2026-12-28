"use client";
import { useEffect, useRef, useState } from "react";
import { PLAN, breathAt, partAt, type Mood, type Pose } from "../lib/config.ts";
import type { Copy } from "../lib/copy.ts";
import type { Player } from "../lib/player.ts";
import { BreathScene, SitScene } from "./Practice.tsx";
import { Scene } from "./Scene.tsx";

type Props = { player: Player; mood: Mood; pose: Pose; t: Copy; onEnd: (whole: boolean) => void };

export function Session({ player, mood, pose, t, onEnd }: Props) {
  const [caption, setCaption] = useState<string>(t[pose]);
  const [paused, setPaused] = useState(false);
  const [dim, setDim] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const awake = useRef(0);
  const still = useRef(false);
  still.current = paused;
  const end = useRef(onEnd);
  end.current = onEnd;
  const plan = PLAN[mood];

  useEffect(() => {
    let over = false, leave: ReturnType<typeof setTimeout> | undefined;
    // The picture sinks into the dark before the next screen rises out of it.
    const finish = () => { over = true; setLeaving(true); leave = setTimeout(() => end.current(true), 2600); };
    const step = () => {
      if (over) return;
      const now = player.t, tl = player.tl, text = player.text, part = partAt(now, tl);
      if (player.finished) return finish();
      if (player.script.length) {
        setDim(player.kind !== "breathing" && tl.end >= 180 && now > 70 && now < tl.close && now > awake.current);
        const breath = breathAt(now, tl, player.round);
        if (breath) { setCaption(t[breath.phase]); return; }
        if (now > tl.breathe && now < tl.back) { setCaption(t.listen); return; }
        setCaption(player.script.findLast((c) => c.at <= now && c.text)?.text ?? t[pose]);
        return;
      }
      setBreathing(now > tl.breathe - 1.5 && now < tl.bath - 1);
      // In the sound bath the screen darkens, because eyes are closed. A tap brings it back for a while.
      setDim(tl.end >= 300 && now > tl.bath + 12 && now < tl.back - 3 && now > awake.current);
      if (part === "arrive") setCaption(now < 4 ? t[pose] : now < tl.pose ? text.greet : text.pose);
      else if (part === "settle") setCaption(now < (tl.lines + tl.breathe) / 2 ? text.meet : text.settle);
      else if (part === "breathe") { const at = breathAt(now, tl, player.round); setCaption(at ? t[at.phase] : t.listen); }
      else if (part === "bath") setCaption(t.listen);
      else setCaption(now >= tl.back ? text.back : player.affirm.findLast((a) => a.at <= now)?.text ?? text.intention);
    };
    step();
    const timer = setInterval(step, 100);
    return () => { over = true; clearInterval(timer); clearTimeout(leave); };
  }, [player, plan, pose, t]);

  useEffect(() => {
    let lock: { release(): Promise<void> } | null = null, gone = false;
    const keep = async () => {
      try {
        const l = await navigator.wakeLock.request("screen");
        if (gone) void l.release(); else lock = l;
      } catch { /* not supported, or battery saver */ }
    };
    const again = () => { if (document.visibilityState !== "visible") return; void keep(); if (!still.current) void player.resume(); };
    void keep();
    document.addEventListener("visibilitychange", again);
    return () => { gone = true; void lock?.release(); document.removeEventListener("visibilitychange", again); };
  }, [player]);

  const toggle = () => { void (paused ? player.resume() : player.pause()); setPaused(!paused); };
  return (
    <main className="session" style={{ background: plan.deep }} onClick={() => { awake.current = player.t + 12; setDim(false); }}>
      {player.kind === "bath" ? (
        <div className="stage">
          <Scene player={player} mood={mood} pose={pose} />
          {breathing && <div className="over" style={{ background: plan.deep }}><BreathScene player={player} mood={mood} t={t} /></div>}
        </div>
      ) : player.kind === "breathing" ? <BreathScene player={player} mood={mood} t={t} /> : <SitScene style={player.kind} player={player} mood={mood} pose={pose} />}
      <p className="caption">{caption}</p>
      <div className="controls">
        <button onClick={toggle}>{paused ? t.resume : t.pause}</button>
        <button onClick={() => onEnd(false)}>{t.end}</button>
      </div>
      <div className={leaving ? "veil gone" : dim && !paused ? "veil down" : "veil"} />
    </main>
  );
}
