"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type MutableRefObject, type RefObject } from "react";
import type { DisciplineChapter, UniverseRuntimeState } from "@/lib/chapters";

gsap.registerPlugin(ScrollTrigger);

interface UseScrollUniverseOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
  onChapterChange: (chapter: DisciplineChapter) => void;
}

/**
 * Coordinates GSAP ScrollTrigger progress with the 3D Living Form runtime ref
 * and discrete chapter state transitions, with full unmount cleanup.
 */
export function useScrollUniverse({
  containerRef,
  runtimeRef,
  onChapterChange,
}: UseScrollUniverseOptions) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          runtimeRef.current.progress = self.progress;
        },
      });

      const sections = gsap.utils.toArray<HTMLElement>("[data-chapter]");
      sections.forEach((section) => {
        const raw = Number(section.dataset.chapter ?? "0");
        const chapter = (raw >= 0 && raw <= 4 ? raw : 0) as DisciplineChapter;

        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => {
            runtimeRef.current.chapter = chapter;
            onChapterChange(chapter);
          },
          onEnterBack: () => {
            runtimeRef.current.chapter = chapter;
            onChapterChange(chapter);
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, [containerRef, runtimeRef, onChapterChange]);
}
