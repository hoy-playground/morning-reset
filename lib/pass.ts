import { createHmac, timingSafeEqual } from "node:crypto";

// The guide has a real person's voice, so /api/say speaks only words this server has just checked.
// Each line carries a pass that proves it, and that runs out after twenty minutes.
const stamp = (text: string, lang: string, until: number) => createHmac("sha256", `say:${process.env.SARVAM_API_KEY ?? ""}`).update(`${lang}|${until}|${text}`).digest("hex");

export function givePass(text: string, lang: string, now = Date.now()) {
  const until = now + 20 * 60_000;
  return { until, pass: stamp(text, lang, until) };
}
export function passIsGood(text: string, lang: string, until: number, pass: string, now = Date.now()): boolean {
  if (!process.env.SARVAM_API_KEY || !(until > now)) return false;
  const want = Buffer.from(stamp(text, lang, until)), got = Buffer.from(pass);
  return want.length === got.length && timingSafeEqual(want, got);
}
