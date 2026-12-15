import type { Metadata } from "next";
import { Shippori_Antique_B1, Shippori_Mincho, Yuji_Syuku, Zen_Kaku_Gothic_New } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const display = Shippori_Mincho({ weight: ["600", "800"], subsets: ["latin"], variable: "--font-display" });
const body = Zen_Kaku_Gothic_New({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-body" });
// Blood Crow Condensed — Iconian Fonts, free for non-commercial use (see fonts/blood-crow-LICENSE.txt)
const title = localFont({ src: "./fonts/blood-crow-condensed.ttf", weight: "400", display: "swap", variable: "--font-title" });
const antique = Shippori_Antique_B1({ weight: "400", subsets: ["latin"], variable: "--font-antique" });
// Brush kanji on the Techniques scrolls (the kanji glyphs load on demand, so no preload)
const brush = Yuji_Syuku({ weight: "400", subsets: ["latin"], variable: "--font-brush", preload: false });

export const metadata: Metadata = {
  title: "Ananya Ghosh — Portfolio",
  description: "Ananya Ghosh — Full Stack Developer (MERN, Docker, Kafka, Redis).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${title.variable} ${antique.variable} ${brush.variable}`}>
      <body>
        {/* Section intros hide content until JS reveals it — show everything when JS is off */}
        <noscript dangerouslySetInnerHTML={{ __html: "<style>.intro section > .wrap{opacity:1!important;transform:none!important}.kk-hang{visibility:visible!important}.um-canopy{scale:1!important}.um-text{opacity:1!important;pointer-events:auto!important}</style>" }} />
        {children}
      </body>
    </html>
  );
}
