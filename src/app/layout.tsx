import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Avorria — The Immersive Digital Universe",
  description:
    "Avorria technical foundation: Next.js App Router, React Three Fiber, Motion, and GSAP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={workSans.variable}>
      <body className="min-h-screen bg-background text-navy font-light antialiased selection:bg-electric selection:text-white">
        {children}
      </body>
    </html>
  );
}
