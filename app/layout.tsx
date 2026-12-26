import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Morning Reset by Align Wellness",
  description: "A five-minute morning ritual with singing bowls and a guide in Kannada, Hindi, Telugu and English.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#D9E0CC", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kn">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400;500;600&family=Anek+Kannada:wght@400;500;600&family=Anek+Latin:wght@400;500;600&family=Anek+Telugu:wght@400;500;600&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
