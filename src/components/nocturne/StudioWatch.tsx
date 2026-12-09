"use client";

/**
 * AVORRIA — the studio watch (`#handoff`).
 *
 * The dial is the photograph `public/img/dial-face.jpg`. Everything
 * over it — bezel, ticks, numerals, studio-hour arcs, hands and the
 * city markers — is SVG registered to that photo's own geometry.
 *
 * The section pins for 240% while a scrubbed GSAP timeline assembles
 * it: the case arrives, the bezel ring draws, the ticks and numerals
 * appear, the crystal irises open over the dial, the cities fade up
 * and each studio's hours sweep onto the rehaut in turn.
 *
 * Everything the watch states is derived from the live clock through
 * src/lib/studios.ts. No hardcoded hours, no fallback figures.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";
import { watchFaceMarkup } from "@/lib/watchFace";
import {
  clockIn,
  hhmm,
  handoverLine,

  sunSpan,
  type SunSpan,
} from "@/lib/studios";
import { useClock } from "@/hooks/useClock";

/** A mutable bag the timeline tweens and the rAF loop reads. */
interface Dial {
  bez: number;
  sweep: number;
  count: number;
  tx: number;
  ty: number;
  ttx: number;
  tty: number;
  lx: number;
  ly: number;
}

export default function StudioWatch() {
  const secRef = useRef<HTMLElement | null>(null);
  const [span, setSpan] = useState<SunSpan | null>(null);
  const now = useClock(20_000);

  /* Rendered client-side only: the face is built from the live clock,
     and server markup would disagree with it on hydration. */
  useEffect(() => {
    setSpan(sunSpan(new Date()));
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec || !span) return;

    const reduced = prefersReducedMotion();
    gsap.registerPlugin(ScrollTrigger);

    const q = <T extends Element>(s: string) => sec.querySelector<T>(s);
    const wrap = q<HTMLElement>(".watch__wrap");
    const watch = q<HTMLElement>(".watch");
    const faceImg = q<HTMLElement>(".watch__face img");
    const crystal = q<HTMLElement>(".watch__crystal");
    const bezel = q<SVGGElement>("#bezel");
    const gmt = q<SVGGElement>("#gmt");
    const sec1 = q<SVGGElement>("#secH");
    const coverEl = q<HTMLElement>(".watch__cover");
    const overEl = q<HTMLElement>(".watch__over");
    const beats = Array.from(sec.querySelectorAll<HTMLElement>(".beat"));
    if (!wrap || !watch || !bezel || !gmt) return;

    const dial: Dial = {
      bez: 0,
      sweep: reduced ? 1 : 0,
      count: reduced ? 1 : 0,
      tx: 0,
      ty: 0,
      ttx: 0,
      tty: 0,
      lx: 32,
      ly: 24,
    };

    sec.querySelectorAll<SVGElement>("#wsvg .ring, #wsvg .seg").forEach((p) => {
      p.style.strokeDashoffset = "1";
    });

    /* Reduced motion: the dial is shown assembled and all three beats
       are lit, with no pin and nothing to scrub. The live hands below
       still move — they are a clock, not decoration. */
    if (reduced) {
      sec.querySelectorAll<SVGElement>("#wsvg .ring, #wsvg .seg").forEach((p) => {
        p.style.strokeDashoffset = "0";
      });
      wrap.style.transform = "none";
      wrap.style.opacity = "1";
      beats.forEach((b) => b.classList.add("is-on"));
      const face = q<HTMLElement>(".watch__face");
      face?.style.setProperty("--iris", "50%");
      sec.querySelectorAll<HTMLElement>(".watch__city").forEach((c) => {
        c.style.opacity = "1";
      });
      if (coverEl) coverEl.textContent = String(Math.round(span.coverage));
      if (overEl) overEl.textContent = String(Math.round(span.overlap));
      return;
    }

    let bOn = 0;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: sec,
        start: "top top",
        end: "+=240%",
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        onUpdate: (s) => {
          const i = s.progress < 0.5 ? 0 : s.progress < 0.74 ? 1 : 2;
          if (i !== bOn) {
            beats[bOn]?.classList.remove("is-on");
            beats[i]?.classList.add("is-on");
            bOn = i;
          }
        },
      },
    });

    tl.fromTo(
      wrap,
      { scale: 0.62, rotate: -28, y: 70, opacity: 0 },
      { scale: 1, rotate: 0, y: 0, opacity: 1, duration: 1, ease: "power2.out" },
      0,
    )
      .to("#wsvg .ring", { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut" }, 0.15)
      .from("#ticks line", { opacity: 0, duration: 0.25, stagger: 0.007 }, 0.35)
      .from("#wsvg .num", { opacity: 0, duration: 0.2, stagger: 0.04 }, 0.6)
      .fromTo(dial, { bez: -120 }, { bez: 0, duration: 1.6, ease: "power2.out" }, 0.3)
      .fromTo(
        ".watch__face",
        { "--iris": "0%" },
        { "--iris": "50%", duration: 0.9, ease: "power2.inOut" },
        0.7,
      )
      .from("#cities", { opacity: 0, duration: 0.5 }, 1.4)
      .to("#segL", { strokeDashoffset: 0, duration: 0.6 }, 1.9)
      .to("#segC", { strokeDashoffset: 0, duration: 0.6 }, 2.55)
      .to("#wsvg .seg.ov", { strokeDashoffset: 0, duration: 0.4 }, 3.1)
      .to(dial, { sweep: 1, count: 1, duration: 1, ease: "power2.inOut" }, 2.4)
      .to({}, { duration: 0.7 });

    /* Pointer tilt. The dial photo shifts against the crystal, which is
       what sells the glass as having thickness. */
    const onMove = (e: PointerEvent) => {
      if (!window.matchMedia("(pointer: fine)").matches) return;
      const b = wrap.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      dial.tty = x * 16;
      dial.ttx = -y * 16;
      dial.lx = 50 + x * 90;
      dial.ly = 50 + y * 90;
    };
    const onLeave = () => {
      dial.ttx = 0;
      dial.tty = 0;
      dial.lx = 32;
      dial.ly = 24;
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    let ukNow = span.ukNow;
    const clock = window.setInterval(() => {
      ukNow = sunSpan(new Date()).ukNow;
    }, 20_000);

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    let raf = 0;
    const frame = (t: number) => {
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top < vh * 1.2 && r.bottom > -vh * 0.2) {
        dial.tx = lerp(dial.tx, dial.ttx, 0.07);
        dial.ty = lerp(dial.ty, dial.tty, 0.07);
        const ix = reduced ? 0 : Math.sin(t * 0.0005) * 1.6;
        const iy = reduced ? 0 : Math.cos(t * 0.0004) * 1.6;

        watch.style.setProperty("--tx", `${(dial.tx + ix).toFixed(2)}deg`);
        watch.style.setProperty("--ty", `${(dial.ty + iy).toFixed(2)}deg`);
        faceImg?.style.setProperty("--fx", `${(-(dial.ty + iy) * 0.9).toFixed(1)}px`);
        faceImg?.style.setProperty("--fy", `${((dial.tx + ix) * 0.9).toFixed(1)}px`);
        crystal?.style.setProperty("--lx", `${dial.lx.toFixed(1)}%`);
        crystal?.style.setProperty("--ly", `${dial.ly.toFixed(1)}%`);

        /* The bezel clicks in 3.75° steps — 96 positions, one per
           quarter hour. A dive bezel does not rotate smoothly and the
           quantisation is most of why this reads as a real object. */
        bezel.setAttribute("transform", `rotate(${Math.round(dial.bez / 3.75) * 3.75})`);
        gmt.setAttribute(
          "transform",
          `rotate(${((ukNow / 24) * 360 * dial.sweep).toFixed(2)})`,
        );
        if (sec1) {
          const nd = new Date();
          const s = nd.getSeconds() + Math.floor(nd.getMilliseconds() / 125) / 8;
          sec1.setAttribute("transform", `rotate(${(s * 6).toFixed(2)})`);
        }
        if (coverEl) {
          coverEl.textContent = String(Math.round(span.coverage * dial.count));
        }
        if (overEl) {
          overEl.textContent = String(Math.round(span.overlap * dial.count));
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(clock);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [span]);

  const chiTime = now ? clockIn("chi", now) : "--:--";
  const ldnTime = now ? clockIn("ldn", now) : "--:--";

  return (
    <section className="sun" id="handoff" ref={secRef} aria-label="Two studios">
      <div className="sun__in">
        <div className="watch__wrap">
          <div className="watch">
            <div className="watch__shadow" />
            <div className="watch__face">
              {/* The dial is a photograph, never a drawing. Intrinsic
                  size, not `fill`: the face's own CSS overscans it by 3%
                  on every side, which fill's inline insets would undo. */}
              <Image
                src="/img/dial-face.jpg"
                alt=""
                width={1100}
                height={1100}
                sizes="(max-width: 900px) 86vw, 52vh"
                loading="lazy"
              />
            </div>
            <svg
              className="watch__svg"
              id="wsvg"
              viewBox="-500 -500 1000 1000"
              role="img"
              aria-label="A 24-hour watch face set to UK time, showing the London and Chicago studio hours and a hand pointing to the current time"
              dangerouslySetInnerHTML={{
                __html: span ? watchFaceMarkup(span, chiTime, ldnTime) : "",
              }}
            />
            <div className="watch__crystal" />
          </div>
        </div>

        <div className="sun__copy">
          <p className="kicker">The studio</p>
          <h2 className="h2">The studio follows the sun.</h2>

          <ol className="beats">
            <li className="beat is-on">
              <span className="bt">{span ? hhmm(span.london[0]) : "--:--"}</span>
              <div>
                <b>London opens the day.</b>
                <p>The UK studio picks up overnight messages and sets the day&rsquo;s work.</p>
              </div>
            </li>
            <li className="beat">
              <span className="bt">{span ? hhmm(span.chicago[0]) : "--:--"}</span>
              <div>
                <b>Chicago takes the handover.</b>
                <p>
                  {span
                    ? `${hhmm(span.chicago[0])} UK time is 09:00 in Chicago. Both studios are in the room for ${span.overlap} hours.`
                    : "Both studios are in the room together for the overlap."}
                </p>
              </div>
            </li>
            <li className="beat">
              <span className="bt">{span ? hhmm(span.chicago[1]) : "--:--"}</span>
              <div>
                <b>The work keeps moving.</b>
                <p>Chicago carries it through the UK evening, so you wake up to progress.</p>
              </div>
            </li>
          </ol>

          <dl className="stats">
            <div className="sx">
              <dt>
                <i className="key" />
                London now
              </dt>
              <dd>{ldnTime}</dd>
            </div>
            <div className="sx">
              <dt>
                <i className="key key--r" />
                Chicago now
              </dt>
              <dd>{chiTime}</dd>
            </div>
            <div>
              <dt>
                <i className="key key--o" />
                Both in the room
              </dt>
              <dd>
                <span className="watch__over">-</span>
                <small>h a day</small>
              </dd>
            </div>
            <div>
              <dt>Studio coverage</dt>
              <dd>
                <span className="watch__cover">-</span>
                <small>h a day</small>
              </dd>
            </div>
          </dl>

          <p className="status">
            <i />
            <span>{now ? handoverLine(now) : "Checking both studios"}</span>
          </p>
          <p className="sm sun__note">
            Bezel reads UK time. Hours are worked out live from each city&rsquo;s
            clock, assuming 9 to 6 local studio hours.
          </p>
        </div>
      </div>
    </section>
  );
}
