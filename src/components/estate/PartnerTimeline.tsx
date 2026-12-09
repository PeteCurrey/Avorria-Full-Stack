"use client";

/**
 * AVORRIA — how we partner.
 *
 * The engagement, as a timeline you can step through: what happens, what
 * you see, and the rhythm it settles into. Below it, the three ways to
 * work together.
 */

import { useEffect, useRef, useState } from "react";
import { PARTNER_STAGES, ENGAGEMENT_MODELS } from "@/lib/estate";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const DWELL = 7000;

export function PartnerTimeline() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);

  /* Only advance on its own while it is actually on screen. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setSeen(entries.some((e) => e.isIntersecting)),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || reduced || !seen) return;
    const id = setInterval(
      () => setStage((s) => (s + 1) % PARTNER_STAGES.length),
      DWELL,
    );
    return () => clearInterval(id);
  }, [auto, reduced, seen]);

  const cur = PARTNER_STAGES[stage]!;

  return (
    <section className="es" id="partner" ref={sectionRef} aria-labelledby="partner-h">
      <header className="es__head">
        <p className="es__k">How we partner</p>
        <h2 id="partner-h" className="es__h">
          We join your team. <em>Then we stay.</em>
        </h2>
        <p className="es__lede">
          Most studios hand over a project and move on. We run the website, the
          growth engine and the systems with you, on one roadmap, every week.
        </p>
      </header>

      <div className="tl">
        <div className="tl__rail" role="tablist" aria-label="Engagement stages">
          {PARTNER_STAGES.map((s, i) => (
            <button
              key={s.when}
              role="tab"
              type="button"
              id={`stage-tab-${i}`}
              aria-selected={stage === i}
              aria-controls="stage-panel"
              data-on={stage === i}
              data-done={i < stage}
              onClick={() => {
                setStage(i);
                setAuto(false);
              }}
            >
              <i aria-hidden="true" />
              {s.when}
            </button>
          ))}
          <div className="tl__bar" aria-hidden="true">
            <span
              style={{
                transform: `scaleX(${((stage + 1) / PARTNER_STAGES.length).toFixed(3)})`,
              }}
            />
          </div>
        </div>

        <div className="tl__panel" id="stage-panel" role="tabpanel" aria-labelledby={`stage-tab-${stage}`}>
          <p className="es__k">{cur.when}</p>
          <h3 className="tl__title">{cur.title}</h3>
          <p className="tl__happens">{cur.happens}</p>
          <div className="tl__meta">
            <div>
              <p className="es__sub">What you see</p>
              <p className="es__note">{cur.see}</p>
            </div>
            <div>
              <p className="es__sub">The rhythm</p>
              <p className="es__note">{cur.rhythm}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="models">
        <p className="es__sub es__sub--wide">Three ways to work together</p>
        <div className="models__grid">
          {ENGAGEMENT_MODELS.map((m) => (
            <article key={m.code} className="models__card" data-rec={m.recommended ?? false}>
              <p className="es__k">
                {m.shape}
                {m.recommended ? <em> · Recommended</em> : null}
              </p>
              <h3>{m.name}</h3>
              <p className="es__note">{m.detail}</p>
              <ul className="es__list">
                {m.includes.map((inc) => (
                  <li key={inc}>{inc}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
