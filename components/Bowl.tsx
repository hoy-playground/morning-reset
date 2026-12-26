/** The metal of the bowls. Goes inside a <defs>. */
export const Brass = () => (
  <linearGradient id="brass" x1="0" x2="1">
    <stop offset="0" stopColor="#7A5526" /><stop offset=".3" stopColor="#D9A650" /><stop offset=".48" stopColor="#F2CF8A" /><stop offset=".7" stopColor="#B9813A" /><stop offset="1" stopColor="#6B4820" />
  </linearGradient>
);

export function Bowl({ width: w }: { width: number }) {
  const h = w * 0.5, rim = w * 0.12;
  return (
    <g>
      <ellipse cx="0" cy="3" rx={w * 0.4} ry={w * 0.09} fill="#7A3B2A" />
      <path d={`M${-w / 2} ${-h}C${-w / 2} ${-h * 0.2} ${-w * 0.32} 0 0 0C${w * 0.32} 0 ${w / 2} ${-h * 0.2} ${w / 2} ${-h}Z`} fill="url(#brass)" />
      <path d={`M${-w * 0.42} ${-h * 0.55}C${-w * 0.2} ${-h * 0.42} ${w * 0.2} ${-h * 0.42} ${w * 0.42} ${-h * 0.55}`} fill="none" stroke="#6E4A1F" strokeOpacity=".55" strokeWidth="1.5" />
      <ellipse cx="0" cy={-h} rx={w / 2} ry={rim} fill="#4A3216" stroke="#F0CC85" strokeWidth="2" />
    </g>
  );
}
