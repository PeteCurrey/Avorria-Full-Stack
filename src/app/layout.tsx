import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  variable: "--font-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Avorria — The Immersive Digital Universe",
  description:
    "Avorria is a creative technology company delivering Digital Growth, Digital Experiences, and Intelligent Systems.",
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
