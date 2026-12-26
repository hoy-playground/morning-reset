"use client";
import { useEffect, useRef, useState } from "react";
import { LANG_CODE, PLAN, type Feeling, type Lang, type Mood } from "../lib/config.ts";
import type { Copy } from "../lib/copy.ts";
import { byRule } from "../lib/letters.ts";
import { LINES } from "../lib/lines.ts";
import { Place } from "./Place.tsx";

const W = 1080, H = 1350, INK = "#2B3B2A", PAPER = "#F3EDDA";
const ARCH = { x: 90, y: 90, w: 900, h: 700 };
const FONT: Record<Lang, string> = { kn: "Anek Kannada", hi: "Anek Devanagari", te: "Anek Telugu", en: "Anek Latin" };

type Props = { feeling: Feeling; mood: Mood; lang: Lang; roman: boolean; t: Copy };

/** Today's card: the chosen place and one line, drawn as a picture people can keep or send. */
export function Card({ feeling, mood, lang, roman, t }: Props) {
  const art = useRef<SVGSVGElement>(null);
  const file = useRef<File | null>(null);
  const [card, setCard] = useState<{ url: string; line: string } | null>(null);

  useEffect(() => {
    let gone = false, url = "";
    void (async () => {
      const fresh = await fetch("/api/card", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feeling, mood, lang, day: new Date().getDay() }), signal: AbortSignal.timeout(12_000),
      }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      const own: string = fresh?.line ?? LINES[lang].card[feeling], line = roman ? byRule(own, lang) : own;
      const date = new Date().toLocaleDateString(roman ? "en-IN" : LANG_CODE[lang], { weekday: "long", day: "numeric", month: "long" });
      if (gone || !art.current) return;
      const blob = await paint(art.current, line, date, mood, `"Anek Latin", "${FONT[lang]}", sans-serif`).catch(() => null);
      if (gone) return;
      if (blob) { file.current = new File([blob], "morning-reset-card.png", { type: "image/png" }); url = URL.createObjectURL(blob); }
      setCard({ url, line });
    })();
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [feeling, mood, lang, roman]);

  const share = async () => {
    const f = file.current;
    if (!f || !card) return;
    try {
      if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] });
    } catch (e) { if ((e as Error).name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = card.url; a.download = f.name; a.click();
  };

  return (
    <>
      <svg ref={art} className="hidden-art" width={ARCH.w} height={ARCH.h} viewBox="-20 -36 430 334" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <Place mood={mood} ground={PLAN[mood].deep} />
      </svg>
      <div className="card" aria-live="polite">
        {!card ? <p>{t.moment}</p> : card.url ? <img src={card.url} width={W} height={H} alt={card.line} /> : <p className="plain">{card.line}</p>}
      </div>
      <button className="solid" disabled={!card?.url} onClick={() => void share()}>{t.share}</button>
    </>
  );
}

/** Breaks a line to fit. All four languages put spaces between words. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const rows: string[] = [];
  for (const word of text.split(/\s+/)) {
    const joined = rows.length ? `${rows.at(-1)} ${word}` : word;
    if (rows.length && ctx.measureText(joined).width <= width) rows[rows.length - 1] = joined; else rows.push(word);
  }
  return rows;
}

async function paint(svg: SVGSVGElement, line: string, date: string, mood: Mood, family: string): Promise<Blob | null> {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d")!;
  canvas.width = W; canvas.height = H;
  await Promise.all([document.fonts.load(`600 60px ${family}`, line), document.fonts.load(`500 34px ${family}`, date), document.fonts.load('600 34px "Anek Latin"', "Morning")]).catch(() => undefined);
  const picture = new Image(ARCH.w, ARCH.h);
  picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await picture.decode();

  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const arch = (grow: number) => {
    const { x, y, w, h } = ARCH, r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x - grow, y + h + grow); ctx.lineTo(x - grow, y + r * 0.72);
    ctx.bezierCurveTo(x - grow, y + r * 0.2, x + r * 0.45, y - grow, x + r, y - grow);
    ctx.bezierCurveTo(x + w - r * 0.45, y - grow, x + w + grow, y + r * 0.2, x + w + grow, y + r * 0.72);
    ctx.lineTo(x + w + grow, y + h + grow); ctx.closePath();
  };
  ctx.save(); arch(0); ctx.clip(); ctx.drawImage(picture, ARCH.x, ARCH.y, ARCH.w, ARCH.h); ctx.restore();
  arch(16); ctx.strokeStyle = PLAN[mood].color; ctx.lineWidth = 3; ctx.stroke();

  // A sprig of leaves on either side of the date.
  ctx.fillStyle = "#8AA477";
  for (const side of [-1, 1]) for (const [dx, dy, turn] of [[250, 0, 0.35], [286, -8, -0.4], [322, 2, 0.35]]) {
    ctx.save(); ctx.translate(W / 2 + side * dx, 868 + dy); ctx.rotate(side * turn); ctx.beginPath(); ctx.ellipse(0, 0, 19, 7.5, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = INK;
  ctx.font = `500 34px ${family}`; ctx.fillText(date, W / 2, 870, 440);
  let size = 64, rows: string[] = [];
  do { size -= 4; ctx.font = `600 ${size}px ${family}`; rows = wrap(ctx, line, 880); } while (rows.length > 3 && size > 40);
  const step = size * 1.42;
  rows.forEach((row, i) => ctx.fillText(row, W / 2, 1058 + (i - (rows.length - 1) / 2) * step, 900));
  ctx.font = '600 32px "Anek Latin", sans-serif'; ctx.fillStyle = "#566650"; ctx.fillText("Morning Reset by Align Wellness", W / 2, 1268);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
