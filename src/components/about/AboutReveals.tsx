"use client";

/**
 * Entrance reveals for the about page's bands.
 *
 * The prototype runs one `gsap.from` per element with a ScrollTrigger at
 * `top 92%`, plus a staggered lift on the first caption once the preloader
 * is out of the way. Reduced motion skips both.
 */

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const TARGETS = ".band h2, .lede, .big, .facts div, .card, .city, .p, .person";

export default function AboutReveals() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from('#film .cap:first-of-type > *', {
        y: 34,
        opacity: 0,
        duration: 1.4,
        stagger: 0.12,
        delay: 0.9,
        ease: "expo.out",
      });
      gsap.utils.toArray<HTMLElement>(TARGETS).forEach((el) =>
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        }),
      );
    });

    const t = window.setTimeout(() => ScrollTrigger.refresh(), 1500);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
  }, []);

  return null;
}
