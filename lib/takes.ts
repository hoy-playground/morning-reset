/** How long an MP3 lasts, from its first frame. All our clips have one steady bitrate. */
export function mp3Seconds(bytes: Uint8Array): number {
  const V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  // Some files open with a tag, which has its own length and may hold bytes that look like a frame.
  let i = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33 ? 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]) : 0;
  const from = i;
  for (; i + 2 < bytes.length; i++) {
    if (bytes[i] !== 0xff || (bytes[i + 1] & 0xe6) !== 0xe2) continue; // the start of a Layer III frame
    const rate = ((bytes[i + 1] >> 3) & 3) === 3 ? V1[bytes[i + 2] >> 4] : V2[bytes[i + 2] >> 4];
    if (rate) return ((bytes.length - from) * 8) / (rate * 1000);
  }
  return 0;
}

/** Spelling differs a little between what we write and what speech recognition hears, so near is good enough. */
const plain = (s: string) => s.toLowerCase().normalize("NFC").replace(/\u0901/g, "\u0902").replace(/[^\p{L}\p{M}]/gu, "");
export function saysIt(heard: string, wanted: string): boolean {
  const a = [...plain(heard)], b = [...plain(wanted)];
  if (!a.length || !b.length) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] / b.length <= 0.25;
}
