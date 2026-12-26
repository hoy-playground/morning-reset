"use client";
import { useEffect, useRef, useState } from "react";
import { PLAN, partAt, type Mood } from "../lib/config.ts";
import type { Copy } from "../lib/copy.ts";
import type { Player } from "../lib/player.ts";

const RINGS = [0, 1, 2, 3];

export function Session({ player, mood, t, onEnd }: { player: Player; mood: Mood; t: Copy; onEnd: (whole: boolean) => void }) {
  const [caption, setCaption] = useState<string>(t.eyes);
  const [paused, setPaused] = useState(false);
  const stone = useRef<HTMLDivElement>(null);
  const rings = useRef<(HTMLDivElement | null)[]>([]);
  const end = useRef(onEnd);
  end.current = onEnd;
  const plan = PLAN[mood];

  useEffect(() => {
    let frame = 0, over = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const round = plan.inhale + plan.exhale;
    const step = () => {
      if (over) return;
      const now = player.t, tl = player.tl, part = partAt(now, tl);
      if (part === "done") { over = true; end.current(true); return; }
      let size = 0.7, line = "";
      if (part === "arrive") line = now > 4 ? player.text.greet : t.eyes;
      else if (part === "settle") line = now < (tl.lines + tl.breathe) / 2 ? player.text.meet : player.text.settle;
      else if (part === "breathe") {
        const p = (now - tl.breathe) % round, up = p < plan.inhale;
        line = up ? t.in : t.out;
        const k = up ? p / plan.inhale : 1 - (p - plan.inhale) / plan.exhale;
        size = 0.7 + 0.6 * (0.5 - 0.5 * Math.cos(Math.PI * k));
      } else if (part === "bath") line = t.listen;
      else line = player.text.intention;
      setCaption(line);
      if (stone.current) stone.current.style.transform = `scale(${still ? 1 : size})`;
      const flow = !still && (part === "arrive" || part === "bath" || part === "close");
      rings.current.forEach((r, i) => {
        if (!r) return;
        const d = flow ? 0.75 + ((now * 0.13 + i * 0.35) % 1.4) : 1.15 + i * 0.25;
        r.style.transform = `scale(${d})`;
        r.style.opacity = String(flow ? Math.max(0, 0.6 * (1 - (d - 0.75) / 1.4)) : 0.3 - i * 0.06);
      });
    };
    const draw = () => { step(); if (!over) frame = requestAnimationFrame(draw); };
    draw();
    const slow = setInterval(step, 1000); // keeps time if the screen is off and frames stop
    return () => { over = true; cancelAnimationFrame(frame); clearInterval(slow); };
  }, [player, plan, t]);

  useEffect(() => {
    let lock: { release(): Promise<void> } | null = null, gone = false;
    const keep = async () => {
      try {
        const l = await navigator.wakeLock.request("screen");
        if (gone) void l.release(); else lock = l;
      } catch { /* not supported, or battery saver */ }
    };
    const again = () => { if (document.visibilityState === "visible") void keep(); };
    void keep();
    document.addEventListener("visibilitychange", again);
    return () => { gone = true; void lock?.release(); document.removeEventListener("visibilitychange", again); };
  }, []);

  const toggle = () => { void (paused ? player.resume() : player.pause()); setPaused(!paused); };
  return (
    <main className="session" style={{ background: plan.deep }}>
      <div className="pool" aria-hidden="true">
        {RINGS.map((i) => <div key={i} className="ring" ref={(el) => { rings.current[i] = el; }} />)}
        <div className="stone" ref={stone} style={{ background: plan.color }} />
      </div>
      <p className="caption">{caption}</p>
      <div className="controls">
        <button onClick={toggle}>{paused ? t.resume : t.pause}</button>
        <button onClick={() => onEnd(false)}>{t.end}</button>
      </div>
    </main>
  );
}
