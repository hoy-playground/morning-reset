import type { NextConfig } from "next";

const config: NextConfig = {
  // The first Vercel copy has no guide's voice, so its address opens the main app.
  redirects: async () => [{ source: "/:path*", has: [{ type: "host", value: "morning-reset-pi.vercel.app" }], destination: "https://morning-reset-i9n5.vercel.app/:path*", permanent: false }],
  headers: async () => [{ source: "/(.*)", headers: [
    { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=()" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ] }],
};
export default config;
