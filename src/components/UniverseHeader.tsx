"use client";

import { motion } from "motion/react";
import { AVORRIA_EASE, MOTION_TIMING } from "@/animations/presets";
import { AVORRIA_CHAPTERS, type DisciplineChapter } from "@/lib/chapters";

interface UniverseHeaderProps {
  activeChapter: DisciplineChapter;
  isDarkSpace: boolean;
  onNavigate: (anchor: string) => void;
  onOpenEnquiry: () => void;
}

export function UniverseHeader({
  activeChapter,
  isDarkSpace,
  onNavigate,
  onOpenEnquiry,
}: UniverseHeaderProps) {
  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 border-b transition-colors duration-500 ${
        isDarkSpace
          ? "border-white/10 bg-navy/85 text-white backdrop-blur-md"
          : "border-navy/10 bg-white/85 text-navy backdrop-blur-md"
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

        <nav aria-label="Primary disciplines" className="hidden items-center gap-8 md:flex">
          {AVORRIA_CHAPTERS.slice(1, 4).map((item) => {
            const active = activeChapter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.anchor)}
                className={`relative py-1 text-xs font-normal tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric ${
                  active
                    ? isDarkSpace
                      ? "text-white"
                      : "text-electric"
                    : isDarkSpace
                      ? "text-white/60 hover:text-white"
                      : "text-charcoal/70 hover:text-navy"
                }`}
              >
                <span className="mr-2 opacity-50">{item.code}</span>
                {item.title}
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
        </nav>

        <div className="flex items-center gap-5">
          <span
            className={`hidden text-[11px] font-normal tracking-[0.16em] uppercase sm:inline ${
              isDarkSpace ? "text-white/60" : "text-charcoal/60"
            }`}
          >
            {AVORRIA_CHAPTERS[activeChapter]?.code ?? "00"} / 04
          </span>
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
