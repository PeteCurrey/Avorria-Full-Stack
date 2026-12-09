import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

/* Manrope for text, Cormorant Garamond for display — the pairing the
   direction calls for. Both self-hosted by next/font, so there is no
   FOUT reflow and no third-party request. */

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://avorria.com"),
  title: {
    default: "Avorria — Engineered to keep running",
    template: "%s — Avorria",
  },
  description:
    "A senior digital studio in Chicago and London. We design and build the websites, growth engines and AI systems behind international brands, then stay inside the team to keep them running.",
  openGraph: {
    type: "website",
    siteName: "Avorria",
    title: "Avorria — Engineered to keep running",
    description:
      "Websites, growth engines and AI systems, built and kept running by one senior team across Chicago and London.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* The inline script below adds `js` to <html> before React hydrates,
       so the class list is expected to differ from the server's. */
    <html
      lang="en"
      className={`pre ${manrope.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* The prototype's own safety net: if the loader script never runs,
            the panel still lifts after 6 s rather than covering the page. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');setTimeout(function(){var h=document.documentElement;h.classList.add('loaded');h.classList.remove('pre')},6000)",
          }}
        />
      </head>
      <body className="u-grain">{children}</body>
    </html>
  );
}
