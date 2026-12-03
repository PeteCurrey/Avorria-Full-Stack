"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { AVORRIA_EASE, MOTION_TIMING } from "@/animations/presets";
import { AVORRIA_CHAPTERS, type DisciplineChapter } from "@/lib/chapters";

interface UniverseHeaderProps {
  activeChapter: DisciplineChapter;
  isDarkSpace: boolean;
  showChapterRail?: boolean;
  onNavigate: (anchor: string) => void;
  onOpenEnquiry: () => void;
}

const SITE_LINKS = [
  { href: "/capabilities", label: "Capabilities" },
  { href: "/work", label: "Work" },
  { href: "/experiments", label: "Experiments" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/about", label: "About" },
] as const;

export function UniverseHeader({
  activeChapter,
  isDarkSpace,
  showChapterRail = true,
  onNavigate,
  onOpenEnquiry,
}: UniverseHeaderProps) {
  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 border-b transition-colors duration-500 ${
        isDarkSpace
          ? "border-white/10 bg-navy/90 text-white backdrop-blur-md"
          : "border-navy/10 bg-white/90 text-navy backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
        <button
          type="button"
          onClick={() => onNavigate("universe")}
          className="text-left text-xs font-normal tracking-[0.28em] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
        >
          Avorria
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {SITE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-xs font-normal tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric ${
                isDarkSpace
                  ? "text-white/70 hover:text-white"
                  : "text-charcoal/75 hover:text-electric"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {showChapterRail && (
            <div className="hidden items-center gap-3 md:flex">
              {AVORRIA_CHAPTERS.slice(1, 4).map((item) => {
                const active = activeChapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.anchor)}
                    aria-label={`Jump to ${item.code} ${item.title}`}
                    className={`relative px-1 py-1 text-[11px] font-normal tracking-[0.14em] uppercase transition-colors ${
                      active
                        ? isDarkSpace
                          ? "text-white"
                          : "text-electric"
                        : isDarkSpace
                          ? "text-white/45 hover:text-white"
                          : "text-charcoal/45 hover:text-navy"
                    }`}
                  >
                    {item.code}
                    {active && (
                      <motion.span
                        layoutId="avorria-nav-underline"
                        transition={{ duration: MOTION_TIMING.fast, ease: AVORRIA_EASE }}
                        className={`absolute right-0 bottom-0 left-0 h-px ${
                          isDarkSpace ? "bg-white" : "bg-electric"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
              <span
                className={`text-[11px] font-normal tracking-[0.16em] uppercase ${
                  isDarkSpace ? "text-white/50" : "text-charcoal/50"
                }`}
              >
                / 04
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenEnquiry}
            className={`border px-4 py-2 text-xs font-normal tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric ${
              isDarkSpace
                ? "border-white/30 text-white hover:border-white hover:bg-white hover:text-navy"
                : "border-navy/20 text-navy hover:border-electric hover:bg-electric hover:text-white"
            }`}
          >
            Enquire
          </button>
        </div>
      </div>
    </header>
  );
}
