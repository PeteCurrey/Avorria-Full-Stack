"use client";

/**
 * AVORRIA — selected work (`#work`) and the marquee.
 *
 * Ported from the prototype, including the staggered grid spans and
 * the two scrubbed image tweens: a scale settle from 1.32 to 1.06 on
 * entry, and a -9% to 9% parallax across the full pass.
 *
 * NOTE ON SHARPNESS — the scale and the 120% frame height mean these
 * photographs are drawn above 1:1 on a 2× display: entirefm.jpg is
 * 1200px wide and lands in a column that wants roughly 1650 device
 * pixels. The treatment is the approved design so it is reproduced
 * here as specified; the real fix is larger source files, not a
 * smaller layout. Raised with Pete rather than changed unilaterally.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";
import { MARQUEE, WORK } from "@/lib/work";
import { scrollVelocity } from "@/hooks/useLenis";

export default function Work() {
  const secRef = useRef<HTMLElement | null>(null);
  const mqRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const reduced = prefersReducedMotion();
    gsap.registerPlugin(ScrollTrigger);

    const triggers: ScrollTrigger[] = [];
    sec.querySelectorAll<HTMLElement>(".wfig").forEach((f) => {
      const im = f.querySelector("img");
      if (!im) return;

      /* Reduced motion: the photographs sit at their settled framing
         rather than scrubbing between two. */
      if (reduced) {
        im.style.setProperty("--sc", "1.06");
        im.style.setProperty("--py", "0%");
        return;
      }
      const a = gsap.fromTo(
        im,
        { "--sc": 1.32 },
        {
          "--sc": 1.06,
          ease: "none",
          scrollTrigger: { trigger: f, start: "top 94%", end: "top 30%", scrub: 0.7 },
        },
      );
      const b = gsap.fromTo(
        im,
        { "--py": "-9%" },
        {
          "--py": "9%",
          ease: "none",
          scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
      if (a.scrollTrigger) triggers.push(a.scrollTrigger);
      if (b.scrollTrigger) triggers.push(b.scrollTrigger);
    });

    /* A glow that follows the pointer across each card, so the cards
       feel lit rather than flat. Set as plain custom properties. */
    const onCard = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".step, .wc");
      if (!card) return;
      const b = card.getBoundingClientRect();
      card.style.setProperty("--x", `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`);
      card.style.setProperty("--y", `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`);
    };
    document.addEventListener("pointermove", onCard, { passive: true });

    return () => {
      document.removeEventListener("pointermove", onCard);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  /* The marquee drifts with scroll direction and skews with speed. */
  useEffect(() => {
    const mq = mqRef.current;
    if (!mq) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let raf = 0;
    const frame = () => {
      const vel = scrollVelocity();
      const dir = vel < 0 ? -1 : 1;
      x -= (reduced ? 0 : 0.7 + Math.min(Math.abs(vel) * 0.35, 14)) * dir;
      const half = mq.scrollWidth / 2;
      if (half) {
        if (x < -half) x += half;
        if (x > 0) x -= half;
      }
      const skew = Math.min(10, Math.max(-10, -vel * 0.25));
      mq.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const row = (key: string) =>
    MARQUEE.map((t) => (
      <span className="mq__item" key={`${key}-${t}`}>
        <span>{t}</span>
        <i />
      </span>
    ));

  return (
    <>
      <section className="band work" id="work" ref={secRef} aria-label="Selected work">
        <div className="work__head">
          <div>
            <p className="kicker">Selected work</p>
            <h2 className="h2">The capabilities, out in the field.</h2>
          </div>
          <p className="sm work__note">
            Working list taken from current Avorria builds. Confirm each
            client&rsquo;s permission before this goes live.
          </p>
        </div>

        <div className="wlist">
          {WORK.map((p) => (
            <a className={`wc wc--${p.span}`} href="#contact" key={p.id} data-cursor="View">
              <figure className="wfig">
                {/* Intrinsic size, not `fill`: `.wfig img` carries the
                    parallax overscan (top -10%, height 120%) that fill's
                    inline inset rules would overwrite. */}
                <Image
                  src={p.img}
                  alt=""
                  width={p.w}
                  height={p.h}
                  sizes="(max-width: 900px) 94vw, 58vw"
                  loading="lazy"
                />
                <figcaption className="wov">
                  <h3>{p.title}</h3>
                  <span className="wtags">
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </span>
                </figcaption>
              </figure>
              <div className="wfoot">
                <span className="wn">{p.sector}</span>
                <p>{p.body}</p>
                <span className="go">
                  Case study <i />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <div className="mq" aria-label="What we do">
        <div className="mq__row" ref={mqRef}>
          {row("a")}
          {row("b")}
        </div>
      </div>
    </>
  );
}
