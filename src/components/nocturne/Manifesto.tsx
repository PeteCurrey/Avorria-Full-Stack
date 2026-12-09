"use client";

/**
 * AVORRIA — the manifesto scrub (`#manifesto`).
 *
 * Ported from the prototype: each word lifts from 16% to full opacity
 * as the block crosses the viewport, driven by a scrubbed ScrollTrigger.
 * Two words carry the signal colour.
 *
 * Only opacity and colour change — no blur, no transform on the glyph
 * box — so every word is rasterised once and stays sharp throughout.
 */

import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

const TEXT =
  "Most agencies launch and leave. We stay. Avorria builds the platforms, " +
  "AI systems and growth engines your business runs on, then works inside " +
  "your team to keep them getting better.";

/** The two words the prototype tints. Matched on the exact token. */
const SIGNAL = new Set(["stay.", "inside"]);

export default function Manifesto() {
  const ref = useRef<HTMLElement | null>(null);
  const words = useMemo(() => TEXT.trim().split(/\s+/), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mws = Array.from(el.querySelectorAll<HTMLElement>(".mf__w"));
    if (!mws.length) return;

    /* Reduced motion: every word is simply lit. No trigger is created,
       so there is nothing to scrub. */
    if (prefersReducedMotion()) {
      mws.forEach((w) => (w.style.opacity = "1"));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 75%",
      end: "bottom 70%",
      scrub: true,
      onUpdate: (s) => {
        const n = s.progress * mws.length * 1.15;
        mws.forEach((w, i) => {
          w.style.opacity = (0.16 + 0.84 * Math.min(1, Math.max(0, n - i))).toFixed(2);
        });
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section className="mf" id="manifesto" ref={ref} aria-label="About Avorria">
      <p className="mf__body">
        {words.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className="mf__w"
            data-signal={SIGNAL.has(w) || undefined}
          >
            {w}{" "}
          </span>
        ))}
      </p>
      <div className="mf__foot">
        <p>
          <span>Chicago</span> 41.88° N, 87.63° W
        </p>
        <p>
          <span>London</span> 51.51° N, 0.13° W
        </p>
        <p>One team, one plan, two time zones</p>
      </div>
    </section>
  );
}
