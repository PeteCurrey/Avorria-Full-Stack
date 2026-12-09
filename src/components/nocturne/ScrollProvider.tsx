"use client";

/**
 * AVORRIA — scroll foundation.
 *
 * GSAP ScrollTrigger driven by Lenis, wired exactly as the prototype
 * does it: Lenis publishes to ScrollTrigger.update, and GSAP's ticker
 * drives Lenis's rAF with lag smoothing off. HANDOFF.md §3 requires
 * this pairing; nothing scroll-driven in the build should use an
 * IntersectionObserver.
 *
 * Adding `pinmode` to <html> is the prototype's own switch: the pinned
 * layouts only apply once ScrollTrigger is known to be running, so a
 * failure to load GSAP degrades to a readable stacked page rather than
 * a stack of invisible absolutely-positioned chapters.
 */

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { markReducedMotion } from "@/lib/motion";

declare global {
  interface Window {
    __lenis?: Lenis;
    __capMorph?: number;
    __capDone?: number;
    __scrollVel?: number;
  }
}

export default function ScrollProvider() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = markReducedMotion();

    gsap.registerPlugin(ScrollTrigger);

    /* `pinmode` is what switches the chapters and captions from stacked
       text to absolutely-positioned layers. Under reduced motion there
       is nothing pinning them, so the class stays off and the page
       reads as plain stacked text — HANDOFF.md §6. */
    if (!reduced) root.classList.add("pinmode");

    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      root.classList.add("lenis", "lenis-smooth");
    }

    /* Velocity is read by the marquee and the hero glow. Published here
       so those components never need to know which scroller is live. */
    let last = window.scrollY;
    const vel = () => {
      const y = window.scrollY;
      window.__scrollVel = lenis ? lenis.velocity : y - last;
      last = y;
      raf = requestAnimationFrame(vel);
    };
    let raf = requestAnimationFrame(vel);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      delete window.__lenis;
      root.classList.remove("pinmode", "lenis", "lenis-smooth", "reduced-motion");
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return null;
}
