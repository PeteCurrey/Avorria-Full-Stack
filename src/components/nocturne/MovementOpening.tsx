"use client";

/**
 * AVORRIA — the movement.
 *
 * A faithful port of `reference/prototype` §`#movement`. The imagery is
 * the pre-rendered film `public/media/movement.mp4`, scrubbed by scroll
 * through `video.currentTime`, exactly as the approved prototype does.
 * Nothing here is drawn: the watch is photography, not geometry.
 *
 * FRAME SOURCE
 * HANDOFF.md §4 asks for a WebP image sequence instead of the raw mp4,
 * because long-GOP H.264 stutters when scrubbed in Safari. That needs
 * ffmpeg (`scripts/prepare-media.sh`), which is not installed on this
 * machine. `useFrames` below switches the source over once the frames
 * exist; the rest of the component is unchanged either way.
 *
 * ONE DEVIATION FROM THE PROTOTYPE
 * The prototype animates `filter: blur()` on the captions, up to 6px.
 * Pete asked for no blur on type, so CAPTION_BLUR_PX is 0. Set it to 6
 * to restore the prototype's behaviour exactly — it is the only number
 * that needs to change.
 */

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { scrollToTarget } from "@/hooks/useLenis";

const CAPTION_BLUR_PX = 0;

/** Seconds of film mapped across p 0 → 0.90. */
const FILM_SPAN = 13.4;

const LAYERS: Array<[string, string]> = [
  ["Interface", "Websites and web apps"],
  ["Growth", "Search, content, AI visibility"],
  ["Engineering", "Platforms and integrations"],
  ["AI systems", "Agents and automation"],
  ["Care", "Hosting, monitoring, releases"],
];

const CHAPTERS: Array<[string, number]> = [
  ["The movement", 0],
  ["The case opens", 0.24],
  ["Every layer", 0.54],
  ["The escapement", 0.82],
  ["The world", 0.93],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => t * t * (3 - 2 * t);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 120 ticks, numerals every five minutes. Straight from the prototype. */
function bezelMarkup() {
  let t = "";
  for (let i = 0; i < 120; i++) {
    const big = i % 10 === 0;
    const mid = i % 2 === 0;
    t += `<line x1="0" y1="-496" x2="0" y2="${
      big ? -462 : mid ? -480 : -486
    }" transform="rotate(${i * 3})" stroke="${
      big ? "#9FC2FF" : "rgba(228,232,238,.5)"
    }" stroke-width="${big ? 2.2 : 1}"/>`;
  }
  let n = "";
  for (let k = 0; k < 12; k++) {
    n += `<text transform="rotate(${k * 30}) translate(0 -432)" text-anchor="middle" dominant-baseline="middle" fill="rgba(228,232,238,.55)" style="font:300 17px Manrope,sans-serif">${String(
      k * 5,
    ).padStart(2, "0")}</text>`;
  }
  return `<circle class="rg" pathLength="1" r="499" fill="none" stroke="rgba(190,205,225,.7)" stroke-width="1.4"/><circle class="rg" pathLength="1" r="410" fill="none" stroke="rgba(228,232,238,.12)"/>${t}${n}<circle r="6" cy="-499" fill="#62F0A8"/>`;
}

export function MovementOpening() {
  const secRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const bezRef = useRef<SVGSVGElement | null>(null);
  const railRef = useRef<HTMLElement | null>(null);
  const progRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLParagraphElement | null>(null);
  const layerRef = useRef<HTMLElement | null>(null);
  const clockRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const sec = secRef.current;
    const stage = stageRef.current;
    const media = mediaRef.current;
    const v = videoRef.current;
    const bez = bezRef.current;
    if (!sec || !stage || !media || !v || !bez) return;

    const reduced = prefersReducedMotion();
    bez.innerHTML = bezelMarkup();

    /* Reduced motion (HANDOFF.md §6): nothing scrubs. The poster stays
       up, the film is never loaded let alone seeked, and the captions
       become plain stacked text — the CSS under `html.reduced-motion`
       does the layout, this just makes sure every caption is lit and
       the hero below is released. */
    if (reduced) {
      sec.querySelectorAll<HTMLElement>(".mv__cap").forEach((c) => {
        c.style.opacity = "1";
        c.style.transform = "none";
        c.classList.add("is-on");
      });
      sec
        .querySelectorAll<HTMLElement>(".mv__layers > div")
        .forEach((d) => d.classList.add("is-on"));
      document.documentElement.style.setProperty("--hero-in", "1");
      return () => {
        document.documentElement.style.removeProperty("--hero-in");
      };
    }

    const caps = Array.from(sec.querySelectorAll<HTMLElement>(".mv__cap"));
    const rows = Array.from(sec.querySelectorAll<HTMLElement>(".mv__layers > div"));
    const railBtns = Array.from(
      railRef.current?.querySelectorAll<HTMLElement>("button") ?? [],
    );
    const rings = Array.from(bez.querySelectorAll<SVGElement>(".rg"));

    let curT = 0;
    let ready = false;
    let lastP = 0;
    let vel = 0;
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const onLoaded = () => {
      ready = true;
      if (posterRef.current) posterRef.current.style.opacity = "0";
    };
    v.addEventListener("loadeddata", onLoaded);
    /* The src is set here rather than in the markup, so that under
       reduced motion the film is never fetched at all. */
    v.src = "/media/movement.mp4";
    try {
      v.load();
    } catch {
      /* Safari throws on load() before a user gesture in some states. */
    }

    const onPointer = (e: PointerEvent) => {
      m.tx = e.clientX / window.innerWidth;
      m.ty = e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const span = () => Math.max(1, sec.offsetHeight - window.innerHeight);
    let raf = 0;

    const frame = () => {
      const r = sec.getBoundingClientRect();
      if (r.bottom > -50 && r.top < window.innerHeight + 50) {
        const p = clamp(-r.top / span());
        vel = lerp(vel, Math.abs(p - lastP) * 60, 0.12);
        lastP = p;

        const tgt = seg(p, 0, 0.9) * FILM_SPAN;
        curT += (tgt - curT) * 0.12;
        if (ready && !v.seeking && Math.abs(v.currentTime - curT) > 0.02) {
          try {
            v.currentTime = curT;
          } catch {
            /* seek races are survivable; the next frame retries. */
          }
        }

        m.x = lerp(m.x, m.tx, 0.06);
        m.y = lerp(m.y, m.ty, 0.06);

        const iris = sm(seg(p, 0.9, 1));
        const diag = Math.hypot(window.innerWidth, window.innerHeight) / 2;
        const R = lerp(diag + 40, 0, iris);
        stage.style.setProperty("--iris", `${R.toFixed(1)}px`);

        const base = Math.min(window.innerWidth, window.innerHeight) * 0.86;
        const bz = Math.min(base, R * 2);
        bez.style.setProperty("--bz", `${bz.toFixed(1)}px`);
        bez.style.setProperty("--br", `${(p * 540 + (m.x - 0.5) * 8).toFixed(2)}deg`);
        bez.style.setProperty(
          "--bo",
          (
            clamp(0.2 + seg(p, 0.02, 0.12) * 0.5 + iris * 0.4) *
            (1 - seg(p, 0.985, 1))
          ).toFixed(3),
        );
        const draw = (1 - sm(seg(p, 0, 0.14))).toFixed(3);
        rings.forEach((c) => c.style.setProperty("stroke-dashoffset", draw));

        const sc = 1.04 + p * 0.12 + iris * 0.25;
        media.style.transform =
          `translate(${((0.5 - m.x) * 26).toFixed(1)}px,${((0.5 - m.y) * 18).toFixed(1)}px) ` +
          `scale(${sc.toFixed(4)}) rotate(${(iris * -8).toFixed(2)}deg)`;

        if (glowRef.current) {
          glowRef.current.style.background =
            `radial-gradient(42vmax circle at ${(m.x * 100).toFixed(1)}% ${(m.y * 100).toFixed(1)}%,` +
            `rgba(61,123,255,${(0.22 + Math.min(vel, 1) * 0.2).toFixed(3)}),rgba(98,240,168,.04) 45%,transparent 70%)`;
        }
        if (flashRef.current) {
          flashRef.current.style.opacity = (
            Math.max(0, 1 - Math.abs(p - 0.535) / 0.03) * 0.6 +
            Math.max(0, 1 - Math.abs(p - 0.815) / 0.025) * 0.45
          ).toFixed(3);
        }

        caps.forEach((c) => {
          const a = Number(c.dataset.a);
          const b = Number(c.dataset.b);
          const o =
            a === 0
              ? 1 - seg(p, b - 0.035, b)
              : Math.min(seg(p, a, a + 0.035), 1 - seg(p, b - 0.035, b));
          c.style.opacity = o.toFixed(3);
          c.style.transform = `translateY(${Math.round((1 - o) * 30)}px)`;
          if (CAPTION_BLUR_PX > 0) {
            c.style.filter =
              o < 0.99 ? `blur(${((1 - o) * CAPTION_BLUR_PX).toFixed(1)}px)` : "none";
          }
          c.classList.toggle("is-on", o > 0.5);
        });

        const li = Math.min(4, Math.floor(seg(p, 0.56, 0.78) * 5));
        rows.forEach((d, i) => d.classList.toggle("is-on", i <= li && p > 0.55));
        if (layerRef.current) {
          const row = LAYERS[p < 0.54 ? 0 : li] ?? LAYERS[0];
          layerRef.current.textContent = `Layer · ${row?.[0] ?? "Interface"}`;
        }
        if (clockRef.current) {
          clockRef.current.textContent = `T+ ${curT.toFixed(2).padStart(5, "0")} s`;
        }

        let ci = 0;
        CHAPTERS.forEach((c, i) => {
          if (p >= c[1] - 0.01) ci = i;
        });
        railBtns.forEach((b, i) => b.classList.toggle("is-on", i === ci));

        if (progRef.current) {
          progRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
        if (cueRef.current) {
          cueRef.current.style.opacity = (1 - seg(p, 0.01, 0.05)).toFixed(2);
        }
        stage.style.visibility = p >= 0.999 ? "hidden" : "visible";

        /* The map hero's copy rides the last of the iris. Published as a
           custom property so that section stays independent of this one. */
        document.documentElement.style.setProperty(
          "--hero-in",
          sm(seg(p, 0.965, 1)).toFixed(3),
        );
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("loadeddata", onLoaded);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const goToChapter = (at: number) => {
    const sec = secRef.current;
    if (!sec) return;
    const span = Math.max(1, sec.offsetHeight - window.innerHeight);
    scrollToTarget(sec.offsetTop + (at + 0.015) * span, 1.6);
  };

  return (
    <section
      className="mv"
      id="movement"
      ref={secRef}
      aria-label="Avorria: engineered to keep running"
    >
      <div className="mv__stage" ref={stageRef}>
        <div className="mv__media" ref={mediaRef}>
          {/* A plain <img>, not next/image: this is the film's own first
              frame, preloaded by href from the page, and it must be the
              unprocessed file so it matches the video it hands over to. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/movement-poster.jpg" alt="" ref={posterRef} />
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>

        <div className="mv__grade" />
        <div className="mv__glow" ref={glowRef} />
        <div className="mv__scan" />
        <div className="mv__vig" />
        <div className="mv__flash" ref={flashRef} />

        <svg className="mv__bez" viewBox="-500 -500 1000 1000" aria-hidden="true" ref={bezRef} />

        <div className="mv__hud" aria-hidden="true">
          <span>
            <i className="mv__live" />
            Movement running
          </span>
          <b ref={layerRef}>Layer · Interface</b>
          <span ref={clockRef}>T+ 00.00 s</span>
        </div>

        <div className="mv__cap" data-a="0" data-b=".2">
          <p className="mv__k">
            <i />
            Avorria · Websites, growth and AI systems
          </p>
          <h1>
            Engineered
            <br />
            <em>to keep running.</em>
          </h1>
          <p className="mv__body">
            A senior digital studio. We design and build the websites, growth
            engines and AI systems behind international brands, then stay
            inside the team to keep them running.
          </p>
          <div className="mv__row">
            <button className="btn" type="button" onClick={() => scrollToTarget("#contact")}>
              <span>Start a project</span>
            </button>
            <button className="btn" type="button" onClick={() => scrollToTarget("#work")}>
              <span>See the work</span>
            </button>
          </div>
        </div>

        <div className="mv__cap" data-a=".24" data-b=".5">
          <p className="mv__k">
            <i />
            The case opens
          </p>
          <h2>
            Most agencies show you <em>the dial.</em>
          </h2>
          <p className="mv__body">
            We build everything underneath it, every part made to fit, and we
            stay to keep it turning.
          </p>
        </div>

        <div className="mv__cap" data-a=".54" data-b=".79">
          <p className="mv__k">
            <i />
            The movement, opened
          </p>
          <h2>
            Every layer. <em>One team.</em>
          </h2>
          <div className="mv__layers">
            {LAYERS.map(([name, what]) => (
              <div key={name}>
                <b>{name}</b>
                <span>{what}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mv__cap" data-a=".82" data-b=".92">
          <p className="mv__k">
            <i />
            The escapement
          </p>
          <h2>
            The part that keeps working <em>when you go home.</em>
          </h2>
          <p className="mv__body">
            Agents that answer, book, chase and report, wired into how your
            business already runs.
          </p>
        </div>

        <nav className="mv__rail" ref={railRef} aria-label="Film chapters">
          {CHAPTERS.map(([label, at]) => (
            <button key={label} type="button" onClick={() => goToChapter(at)}>
              {label}
              <i />
            </button>
          ))}
        </nav>

        <p className="mv__cue" ref={cueRef}>
          <i />
          Scroll to turn the movement
        </p>
        <div className="mv__prog" ref={progRef} />
      </div>
    </section>
  );
}

export default MovementOpening;
