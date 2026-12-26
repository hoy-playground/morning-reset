import type { Pose } from "../lib/config.ts";

/** A resting person, drawn around the point where they touch the ground. */
export function Figure({ pose }: { pose: Pose }) {
  if (pose === "lie") return (
    <g>
      <ellipse cx="0" cy="4" rx="128" ry="17" fill="#2E3D2A" />
      <ellipse cx="0" cy="1" rx="122" ry="14" fill="#6B8560" />
      <path d="M-114 -4C-116 -16 -100 -20 -88 -17C-78 -15 -76 -8 -80 -2Z" fill="#E6EBDC" />
      <circle cx="-88" cy="-24" r="14" fill="#8A5A3C" />
      <path d="M-102 -26C-101 -40 -84 -43 -77 -34C-86 -34 -92 -28 -96 -18Z" fill="#2B1D14" />
      <path className="chest" d="M-76 -3C-76 -22 -58 -33 -34 -31C-6 -29 10 -24 34 -21C62 -18 84 -15 96 -14C101 -21 109 -20 109 -10L109 -1C60 3 -30 3 -76 -3Z" fill="#D8CDB4" />
      <path d="M-50 -12C-34 -6 -14 -5 8 -7" fill="none" stroke="#B3A586" strokeWidth="6" strokeLinecap="round" />
      <circle cx="11" cy="-7" r="4.5" fill="#8A5A3C" />
    </g>
  );
  return (
    <g>
      <ellipse cx="0" cy="8" rx="92" ry="17" fill="#2E3D2A" />
      <ellipse cx="0" cy="5" rx="86" ry="14" fill="#6B8560" />
      <path d="M-11 -72H11V-58H-11Z" fill="#7C4F34" />
      <circle cx="0" cy="-88" r="17" fill="#8A5A3C" />
      <path d="M-18 -87C-20 -108 -8 -112 0 -112C8 -112 20 -108 18 -87C13 -99 -13 -99 -18 -87Z" fill="#2B1D14" />
      <circle cx="0" cy="-113" r="7" fill="#2B1D14" />
      <path d="M-9 -87C-7 -85 -4 -85 -3 -87M3 -87C4 -85 7 -85 9 -87" fill="none" stroke="#3A2416" strokeWidth="1.5" strokeLinecap="round" />
      <path className="chest" d="M-13 -64C-32 -61 -34 -44 -32 -14H32C34 -44 32 -61 13 -64C6 -59 -6 -59 -13 -64Z" fill="#D8CDB4" />
      <path d="M-28 -52C-42 -38 -48 -22 -48 -8M28 -52C42 -38 48 -22 48 -8" fill="none" stroke="#C7BA9C" strokeWidth="11" strokeLinecap="round" />
      <path d="M-34 -16C-62 -14 -78 -4 -70 4C-60 11 -20 9 0 4C20 9 60 11 70 4C78 -4 62 -14 34 -16Z" fill="#B3A586" />
      <path d="M-44 6C-20 6 4 0 18 -6" fill="none" stroke="#998B6D" strokeWidth="2" strokeLinecap="round" />
      <circle cx="-49" cy="-5" r="5.5" fill="#8A5A3C" /><circle cx="49" cy="-5" r="5.5" fill="#8A5A3C" />
    </g>
  );
}
