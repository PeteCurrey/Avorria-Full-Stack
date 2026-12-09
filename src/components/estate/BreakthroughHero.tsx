"use client";

/**
 * AVORRIA — the About page opening act.
 *
 * A scroll-scrubbed camera move through chicago_world.glb: penthouse,
 * curtain wall, broken glass, Chicago. The DOM layer over it carries the
 * argument in real text — captions, a chapter rail, a HUD reading the
 * live studio clocks — so the page is legible with WebGL switched off.
 *
 * SHARPNESS NOTE
 * Captions arrive on opacity and a whole-pixel translate. There is no
 * blur anywhere: the fallback still is painted inside a `.plate`, at or
 * under its intrinsic 1400px width, and never scaled above 1.
 */

import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { BreakthroughWorld, type BreakthroughRuntime } from "@/scenes/BreakthroughWorld";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { supportsWebGL2 } from "@/lib/webgl";
import { clamp, crispDpr, lerp, span, RENDERER_SETTINGS } from "@/lib/sharp";
import { clockIn, studioState } from "@/lib/studios";
import { useClock } from "@/hooks/useClock";

interface Act {
  kicker: string;
  heading: React.ReactNode;
  body?: string;
  from: number;
  to: number;
  actions?: boolean;
}

const ACTS: Act[] = [
  {
    kicker: "Avorria · Chicago and London",
    heading: (
      <>
        We don&rsquo;t stop
        <br />
        <em>at the glass.</em>
      </>
    ),
    body: "Two studios, five layers, one team. This is who we are, where we work, and what we are willing to be measured on.",
    from: 0,
    to: 0.2,
    actions: true,
  },
  {
    kicker: "Most agencies stop here",
    heading: (
      <>
        At <em>the screen.</em>
      </>
    ),
    body: "A website. A dashboard. A demo that lives behind glass, admired once and never used again.",
    from: 0.22,
    to: 0.38,
  },
  {
    kicker: "Avorria",
    heading: (
      <>
        We <em>break through.</em>
      </>
    ),
    from: 0.41,
    to: 0.5,
  },
  {
    kicker: "Into the real world",
    heading: (
      <>
        Your city. Your streets.
        <br />
        <em>Your customers.</em>
      </>
    ),
    body: "The systems we build run your real operation: the enquiries, the bookings, the vans, the invoices, the numbers your board asks about.",
    from: 0.55,
    to: 0.78,
  },
  {
    kicker: "One estate, connected",
    heading: (
      <>
        Built in Chicago.
        <br />
        <em>Directed from London.</em>
      </>
    ),
    body: "The sun never sets on the work. When London closes the day, Chicago already has it.",
    from: 0.82,
    to: 1.01,
  },
];

const CHAPTERS: Array<[string, number]> = [
  ["The gallery", 0],
  ["The wall", 0.24],
  ["Breakthrough", 0.41],
  ["The city", 0.55],
  ["Two studios", 0.82],
];

/* ------------------------------------------------------------------ */

export function BreakthroughHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const capRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cueRef = useRef<HTMLParagraphElement | null>(null);
  const zoneRef = useRef<HTMLElement | null>(null);
  const runtimeRef = useRef<BreakthroughRuntime>({ p: 0, px: 0, py: 0 });

  const [chapter, setChapter] = useState(0);
  const [live, setLive] = useState(false);
  const reduced = usePrefersReducedMotion();
  const now = useClock(15_000);

  /* WebGL is a decision we make once, on the client. */
  useEffect(() => {
    setLive(!reduced && supportsWebGL2());
  }, [reduced]);

  /* ---- the scroll loop ---- */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    let lastChapter = -1;
    const target = { px: 0, py: 0 };

    const onPointer = (e: PointerEvent) => {
      target.px = (e.clientX / window.innerWidth) * 2 - 1;
      target.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const frame = () => {
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / travel);

      const rt = runtimeRef.current;
      rt.p = p;
      rt.px = lerp(rt.px, target.px, 0.055);
      rt.py = lerp(rt.py, target.py, 0.055);

      if (rect.bottom > -40 && rect.top < window.innerHeight + 40) {
        ACTS.forEach((a, i) => {
          const el = capRefs.current[i];
          if (!el) return;
          const o =
            a.from === 0
              ? 1 - span(p, a.to - 0.035, a.to)
              : Math.min(
                  span(p, a.from, a.from + 0.035),
                  1 - span(p, a.to - 0.035, a.to),
                );
          el.style.opacity = o.toFixed(3);
          el.style.transform = `translate3d(0, ${Math.round((1 - o) * 26)}px, 0)`;
          el.style.pointerEvents = o > 0.5 ? "auto" : "none";
        });

        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
        if (cueRef.current) {
          cueRef.current.style.opacity = (1 - span(p, 0.01, 0.06)).toFixed(2);
        }
        if (zoneRef.current) {
          zoneRef.current.textContent =
            p < 0.4 ? "Zone A · Penthouse gallery" : p < 0.55 ? "Zone B · Curtain wall" : "Zone C · Chicago loop";
        }

        let ci = 0;
        CHAPTERS.forEach((c, i) => {
          if (p >= c[1] - 0.01) ci = i;
        });
        if (ci !== lastChapter) {
          lastChapter = ci;
          setChapter(ci);
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const jumpTo = useCallback((at: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.offsetTop + (at + 0.012) * travel;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [reduced]);

  return (
    <section ref={sectionRef} className="bk" id="breakthrough" aria-label="Avorria: we don't stop at the glass">
      <div className="bk__stage" ref={stageRef}>
        {live ? (
          <Canvas
            className="bk__canvas"
            dpr={crispDpr()}
            gl={RENDERER_SETTINGS}
            camera={{ fov: 42, near: 0.1, far: 400, position: [0, 1.85, 4.3] }}
            frameloop="always"
          >
            <Suspense fallback={null}>
              <BreakthroughWorld runtimeRef={runtimeRef} />
            </Suspense>
          </Canvas>
        ) : (
          <figure className="plate bk__still">
            {/* 1400px intrinsic, never painted larger, never scaled. The
                sharpness contract forbids a resampled bitmap, so this is a
                plain <img> at its own size rather than next/image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="plate__img"
              src="/img/chicago.jpg"
              alt="The Chicago loop at dusk, seen from the penthouse gallery."
              width={1400}
              height={962}
            />
            <div className="plate__scrim" />
          </figure>
        )}

        <div className="bk__vignette" aria-hidden="true" />
        <div className="bk__scan" aria-hidden="true" />

        <div className="bk__hud" aria-hidden="true">
          <span>
            <i className="bk__live" />
            {live ? "Camera live" : "Still frame"}
          </span>
          <b ref={zoneRef}>Zone A · Penthouse gallery</b>
          <span className="u-mono-num">
            {now ? `CHI ${clockIn("chi", now)} · LDN ${clockIn("ldn", now)}` : "CHI --:-- · LDN --:--"}
          </span>
          <span className="u-mono-num">
            {now ? `${studioState("chi", now)} / ${studioState("ldn", now)}` : " "}
          </span>
        </div>

        {ACTS.map((a, i) => (
          <div
            key={i}
            className="bk__cap"
            ref={(el) => {
              capRefs.current[i] = el;
            }}
          >
            <p className="bk__k">
              <i />
              {a.kicker}
            </p>
            {i === 0 ? <h1>{a.heading}</h1> : <h2>{a.heading}</h2>}
            {a.body ? <p className="bk__body">{a.body}</p> : null}
            {a.actions ? (
              <div className="bk__row">
                <a className="btn" href="#capabilities">
                  <span>What we do</span>
                </a>
                <a className="btn" href="#builder">
                  <span>Build your estate</span>
                </a>
              </div>
            ) : null}
          </div>
        ))}

        <nav className="bk__rail" aria-label="Chapters">
          {CHAPTERS.map(([label, at], i) => (
            <button key={label} type="button" data-on={i === chapter} onClick={() => jumpTo(at)}>
              {label}
              <i />
            </button>
          ))}
        </nav>

        <p className="bk__cue" ref={cueRef}>
          <i />
          Scroll to drive the camera
        </p>

        <div className="bk__prog" ref={progressRef} />
      </div>
    </section>
  );
}
