"use client";

import { useCallback, useRef, useState, type PointerEvent, type TouchEvent } from "react";
import { useScrollUniverse } from "@/animations/useScrollUniverse";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  AVORRIA_CHAPTERS,
  type DisciplineChapter,
  type DisciplinePreviewId,
  type UniverseRuntimeState,
} from "@/lib/chapters";
import { LivingFormDynamic } from "@/scenes/LivingFormDynamic";
import { EnquiryPanel } from "./EnquiryPanel";
import { LobbyCommercialSections } from "./LobbyCommercialSections";
import { SiteFooter } from "./SiteFooter";
import { UniverseHeader } from "./UniverseHeader";

export function UniverseExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [activeChapter, setActiveChapter] = useState<DisciplineChapter>(0);
  const [previewDiscipline, setPreviewDiscipline] =
    useState<DisciplinePreviewId | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const runtimeRef = useRef<UniverseRuntimeState>({
    progress: 0,
    chapter: 0,
    pointerX: 0,
    pointerY: 0,
    previewDiscipline: null,
    hoverDiscipline: null,
  });

  const handleChapterChange = useCallback((chapter: DisciplineChapter) => {
    setActiveChapter(chapter);
    if (chapter !== 0) {
      runtimeRef.current.previewDiscipline = null;
      setPreviewDiscipline(null);
    }
  }, []);

  useScrollUniverse({
    containerRef: galleryRef,
    runtimeRef,
    onChapterChange: handleChapterChange,
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = -((event.clientY / window.innerHeight) * 2 - 1);
    runtimeRef.current.pointerX = x;
    runtimeRef.current.pointerY = y;
  };

  const handleTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (reducedMotion || event.touches.length === 0) return;
    const touch = event.touches[0];
    if (!touch) return;
    const x = ((touch.clientX / window.innerWidth) * 2 - 1) * 0.45;
    const y = -((touch.clientY / window.innerHeight) * 2 - 1) * 0.25;
    runtimeRef.current.pointerX = x;
    runtimeRef.current.pointerY = y;
  };

  const selectDisciplinePreview = (id: DisciplinePreviewId | null) => {
    const next = previewDiscipline === id ? null : id;
    runtimeRef.current.previewDiscipline = next;
    setPreviewDiscipline(next);
  };

  const setDisciplineHover = (id: DisciplinePreviewId | null) => {
    runtimeRef.current.hoverDiscipline = id;
  };

  const scrollToAnchor = (anchor: string) => {
    const target = document.getElementById(anchor);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  const currentChapterSpec = AVORRIA_CHAPTERS[activeChapter] ?? AVORRIA_CHAPTERS[0]!;
  const currentTheme = currentChapterSpec.theme;
  const isDarkSpace = currentTheme === "intelligence";

  const surfaceClass =
    currentTheme === "intelligence"
      ? "bg-navy text-white"
      : currentTheme === "laboratory"
        ? "bg-surface text-navy"
        : "bg-white text-navy";

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onTouchMove={handleTouchMove}
      className={`relative overflow-x-clip transition-colors duration-700 ${surfaceClass}`}
    >
      <UniverseHeader
        activeChapter={activeChapter}
        isDarkSpace={isDarkSpace}
        onNavigate={scrollToAnchor}
        onOpenEnquiry={() => setEnquiryOpen(true)}
      />

      {/* Chrome Gallery & 5-Chapter Spatial Living Form Region */}
      <div ref={galleryRef} className="relative">
        {/* Full-bleed 3D Architectural Gallery Stage */}
        <div
          aria-hidden="true"
          className={`pointer-events-none sticky top-[65px] z-10 border-b transition-colors duration-700 lg:top-0 lg:h-screen lg:w-full lg:border-b-0 ${
            isDarkSpace
              ? "border-white/10 bg-navy"
              : currentTheme === "laboratory"
                ? "border-navy/10 bg-surface"
                : "border-navy/10 bg-white"
          }`}
        >
          <div className="h-[24vh] w-full overflow-hidden sm:h-[28vh] lg:h-screen">
            <LivingFormDynamic
              runtimeRef={runtimeRef}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>

        {/* Editorial Narrative Floating Over Left Gallery Space */}
        <div className="relative z-20 mx-auto max-w-7xl px-6 sm:px-10 lg:-mt-[100vh]">
          <div className="lg:max-w-[42vw]">
            {AVORRIA_CHAPTERS.map((chapter) => {
              const isOpening = chapter.id === 0;
              const isClosing = chapter.id === 4;
              const isIntel = chapter.theme === "intelligence";

              return (
                <section
                  key={chapter.id}
                  id={chapter.anchor}
                  data-chapter={chapter.id}
                  className={`flex scroll-mt-[28vh] flex-col justify-center pt-[22vh] pb-10 lg:min-h-screen lg:scroll-mt-0 lg:py-28 ${
                    isOpening ? "min-h-[64vh]" : "min-h-[76vh]"
                  }`}
                >
                  <div
                    className={`space-y-4 sm:space-y-6 lg:p-8 lg:backdrop-blur-md ${
                      isIntel
                        ? "lg:bg-navy/75"
                        : chapter.theme === "laboratory"
                          ? "lg:bg-surface/82"
                          : "lg:bg-white/82"
                    }`}
                  >
                    <p
                      className={`text-xs font-normal tracking-[0.22em] uppercase ${
                        isIntel ? "text-[#93C5FD]" : "text-electric"
                      }`}
                    >
                      {chapter.code} &mdash; {chapter.subtitle}
                    </p>

                    {isOpening ? (
                      <h1 className="text-4xl font-extralight leading-[1.06] tracking-tight sm:text-6xl lg:text-[4rem]">
                        {chapter.title}
                      </h1>
                    ) : (
                      <h2 className="text-3xl font-extralight leading-[1.1] tracking-tight sm:text-5xl">
                        {chapter.title}
                      </h2>
                    )}

                    <p
                      className={`max-w-lg text-sm font-light leading-relaxed sm:text-lg ${
                        isIntel ? "text-white/80" : "text-charcoal/85"
                      }`}
                    >
                      {chapter.description}
                    </p>

                    {isOpening ? (
                      <div className="border-t border-navy/12 pt-3">
                        <ul className="divide-y divide-navy/8">
                          {chapter.pillars.map((pillar, idx) => {
                            const dId = (idx + 1) as DisciplinePreviewId;
                            const isSelected = previewDiscipline === dId;
                            return (
                              <li key={pillar}>
                                <button
                                  type="button"
                                  aria-pressed={isSelected}
                                  onClick={() => selectDisciplinePreview(dId)}
                                  onMouseEnter={() => setDisciplineHover(dId)}
                                  onMouseLeave={() => setDisciplineHover(null)}
                                  onFocus={() => setDisciplineHover(dId)}
                                  onBlur={() => setDisciplineHover(null)}
                                  className={`group flex min-h-[44px] w-full items-center justify-between gap-4 py-2 text-left text-sm font-light transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
                                    isSelected
                                      ? "border-l-2 border-electric pl-3 text-electric"
                                      : "text-navy/90 hover:border-l-2 hover:border-navy/35 hover:pl-3"
                                  }`}
                                >
                                  <span>{pillar}</span>
                                  <span
                                    className={`text-[11px] font-normal tracking-[0.16em] ${
                                      isSelected
                                        ? "text-electric"
                                        : "text-charcoal/45 group-hover:text-navy"
                                    }`}
                                  >
                                    {isSelected ? "ACTIVE · 0" : "0"}
                                    {idx + 1}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>

                        {previewDiscipline !== null && (
                          <div className="mt-2 flex items-center justify-between border-t border-electric/20 pt-2 text-xs">
                            <span className="font-light text-charcoal/75">
                              Previewing 0{previewDiscipline} &mdash;{" "}
                              {AVORRIA_CHAPTERS[previewDiscipline]?.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => selectDisciplinePreview(null)}
                              className="font-normal tracking-[0.12em] text-electric uppercase hover:underline focus-visible:outline-2 focus-visible:outline-electric"
                            >
                              Reset Form
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <ul
                        className={`space-y-3 border-t pt-6 text-sm font-light ${
                          isIntel
                            ? "border-white/15 text-white/85"
                            : "border-navy/12 text-navy/90"
                        }`}
                      >
                        {chapter.pillars.map((pillar, idx) => (
                          <li key={pillar} className="flex items-center justify-between gap-4">
                            <span>{pillar}</span>
                            <span
                              className={`text-[11px] font-normal tracking-[0.16em] ${
                                idx === 0 && !isClosing
                                  ? "text-accent"
                                  : isIntel
                                    ? "text-white/45"
                                    : "text-charcoal/45"
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {isOpening && (
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => scrollToAnchor("digital-growth")}
                          className="min-h-[44px] border border-navy bg-navy px-6 py-3 text-xs font-normal tracking-[0.18em] text-white uppercase transition-colors hover:border-electric hover:bg-electric focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                        >
                          Explore Disciplines
                        </button>
                        <button
                          type="button"
                          onClick={() => setEnquiryOpen(true)}
                          className="min-h-[44px] border border-navy/20 px-6 py-3 text-xs font-normal tracking-[0.18em] text-navy uppercase transition-colors hover:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                        >
                          Start a Project
                        </button>
                      </div>
                    )}

                    {isClosing && (
                      <div className="pt-4">
                        <button
                          type="button"
                          onClick={() => setEnquiryOpen(true)}
                          className="min-h-[44px] border border-electric bg-electric px-7 py-3.5 text-xs font-normal tracking-[0.18em] text-white uppercase transition-colors hover:border-navy hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
                        >
                          Initiate Project Enquiry
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop Spatial Chapter Rail */}
      <aside
        aria-label="Chapter progress"
        className="fixed right-6 bottom-8 z-30 hidden flex-col items-end gap-2 lg:flex"
      >
        {AVORRIA_CHAPTERS.map((item) => {
          const active = activeChapter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToAnchor(item.anchor)}
              aria-label={`Jump to ${item.code} ${item.title}`}
              className="group flex items-center gap-3 py-0.5 focus-visible:outline-2 focus-visible:outline-electric"
            >
              <span
                className={`text-[10px] tracking-[0.18em] uppercase transition-opacity ${
                  active
                    ? isDarkSpace
                      ? "text-white opacity-100"
                      : "text-electric opacity-100"
                    : isDarkSpace
                      ? "text-white/50 opacity-0 group-hover:opacity-100"
                      : "text-charcoal/60 opacity-0 group-hover:opacity-100"
                }`}
              >
                {item.code}
              </span>
              <span
                className={`block h-px transition-all duration-300 ${
                  active
                    ? isDarkSpace
                      ? "w-7 bg-white"
                      : "w-7 bg-electric"
                    : isDarkSpace
                      ? "w-3 bg-white/30 group-hover:w-5"
                      : "w-3 bg-navy/25 group-hover:w-5"
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Complete Lobby Commercial Journey */}
      <main>
        <LobbyCommercialSections onOpenEnquiry={() => setEnquiryOpen(true)} />
      </main>

      <SiteFooter />

      <EnquiryPanel open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </div>
  );
}
