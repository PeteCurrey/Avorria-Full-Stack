"use client";

/**
 * AVORRIA — the capability chapters (`#cap`).
 *
 * The section pins for 320% of the viewport while four chapters hand
 * over, and the world field behind rebuilds itself into each shape.
 * Ported from the prototype, including the hand-over shaping: a
 * chapter holds until 70% of its slice has passed, then crosses.
 *
 * The morph is published on `window.__capMorph` rather than passed
 * through React, because the field renders on its own rAF loop and
 * should never wait on a re-render to know what to draw.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";
import { CAPABILITIES } from "@/lib/capabilities";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Smoothstep between two edges — the prototype's `sstep`. */
const sstep = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

export default function Capabilities() {
  const secRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    gsap.registerPlugin(ScrollTrigger);
    const chaps = Array.from(sec.querySelectorAll<HTMLElement>(".cap__chap"));
    const rails = Array.from(sec.querySelectorAll<HTMLElement>(".cap__rail > div"));
    const first = chaps[0];
    if (first) first.classList.add("is-on");

    /* Reduced motion: no pin, no scrub. Every chapter is shown at once
       as stacked text (without `pinmode` the CSS already does this) and
       the field is parked on its last shape. */
    if (prefersReducedMotion()) {
      chaps.forEach((c) => c.classList.add("is-on"));
      rails.forEach((d) => {
        d.style.setProperty("--f", "1");
        d.classList.add("is-on");
      });
      /* The map, held still — §6 asks for a static map, and parking the
         field on a capability shape would be a frozen frame of an
         animation the visitor never sees run. */
      window.__capMorph = 0;
      window.__capDone = 0;
      return () => {
        delete window.__capMorph;
        delete window.__capDone;
      };
    }

    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "+=320%",
      pin: true,
      anticipatePin: 1,
    });

    let chapOn = 0;
    let raf = 0;

    const frame = () => {
      const p = st.progress;
      const q = p * 4;
      const k = Math.min(3, Math.floor(q));
      const fr = q - k;

      /* Field morph: shape 1 is the first capability, so the map (0)
         has already handed over by the time this section pins. Before
         the pin starts, the map melts into shape 1 as the section
         climbs the viewport. */
      const rect = sec.getBoundingClientRect();
      const approach = clamp(1 - rect.top / window.innerHeight);
      window.__capMorph =
        p <= 0 ? approach : 1 + k + (k < 3 ? sstep(0.7, 1, fr) : 0);

      /* How far past the pin we are, so the field knows when to leave. */
      window.__capDone = clamp(
        (window.scrollY - st.end) / (window.innerHeight * 0.6),
      );

      const ci = Math.min(3, k + (k < 3 && fr > 0.86 ? 1 : 0));
      if (ci !== chapOn) {
        chaps[chapOn]?.classList.remove("is-on");
        chaps[ci]?.classList.add("is-on");
        chapOn = ci;
      }
      rails.forEach((d, j) => {
        d.style.setProperty("--f", clamp(q - j).toFixed(3));
        d.classList.toggle("is-on", j === ci);
      });

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      st.kill();
      delete window.__capMorph;
      delete window.__capDone;
    };
  }, []);

  return (
    <section className="cap" id="cap" ref={secRef} aria-label="Capabilities">
      <div className="cap__in">
        <p className="cap__head">What we build</p>

        <div className="cap__chaps">
          {CAPABILITIES.map((c) => (
            <article className="cap__chap" key={c.id} id={c.id}>
              <p className="cap__k cap__i" style={{ "--d": 0 } as React.CSSProperties}>
                {c.kicker}
              </p>
              <h3 className="cap__i" style={{ "--d": 1 } as React.CSSProperties}>
                {c.title}
              </h3>
              <p className="cap__d cap__i" style={{ "--d": 2 } as React.CSSProperties}>
                {c.body}
              </p>
              <ul className="cap__chips cap__i" style={{ "--d": 3 } as React.CSSProperties}>
                {c.chips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="cap__rail" aria-hidden="true">
          {CAPABILITIES.map((c) => (
            <div key={c.id}>{c.rail}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
