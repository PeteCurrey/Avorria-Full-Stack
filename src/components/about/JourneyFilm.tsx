"use client";

/**
 * AVORRIA — the journey film (`#film`) and the nav that drives it.
 *
 * A faithful port of reference/prototype/about.html. The film is the real
 * pre-rendered journey.mp4: 900vh of scroll seeks it frame by frame with a
 * 0.14 lerp, nine captions cross-fade on their own progress windows, the
 * chapter rail lights the current chapter, and the last 4.5% washes the
 * film into the page background so the bands below arrive out of it.
 *
 * "Play the film" hands control the other way: the video plays at its own
 * rate and the page is scrolled to follow it, and any wheel, touch or key
 * stops it. The nav lives here because the button and the film share state.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { markReducedMotion } from "@/lib/motion";

const CH: Array<[string, number]> = [
  ["Digital", 0],
  ["Breakthrough", 0.075],
  ["Real world", 0.215],
  ["Operations", 0.45],
  ["Intelligence", 0.6],
  ["Twin", 0.74],
  ["Who we are", 0.875],
];

interface Caption {
  a: number;
  b: number;
  eyebrow: string;
  head: string;
  body?: string;
  h1?: boolean;
}

const CAPS: Caption[] = [
  { a: 0, b: 0.07, eyebrow: "About Avorria", head: "A digital studio that doesn't stay on the screen.", body: "Scroll to drive the camera, or play the film.", h1: true },
  { a: 0.075, b: 0.13, eyebrow: "Most agencies stop here", head: "At the screen.", body: "A website. A dashboard. A demo behind glass." },
  { a: 0.135, b: 0.2, eyebrow: "Avorria", head: "We break through." },
  { a: 0.215, b: 0.29, eyebrow: "Into the real world", head: "Your city. Your streets. Your customers.", body: "We work from Chicago and London, close to the businesses we build for." },
  { a: 0.31, b: 0.41, eyebrow: "One business", head: "Office, depot, shopfront. Connected.", body: "Your website, your systems and your team, joined into one estate." },
  { a: 0.45, b: 0.555, eyebrow: "Operations", head: "AI agents doing real work.", body: "Booking, routing, confirming, chasing. Every light is a job moving through your business." },
  { a: 0.6, b: 0.7, eyebrow: "Intelligence", head: "The whole operation, in one view.", body: "Live numbers from the systems we run, in one place." },
  { a: 0.74, b: 0.84, eyebrow: "The digital twin", head: "Built twice. Real and digital, in sync.", body: "We model your business, build it, run it, and keep the two connected." },
  { a: 0.875, b: 0.95, eyebrow: "Who we are", head: "A senior team that stays.", body: "Keep scrolling to meet the studio." },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export default function JourneyFilm() {
  const filmRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const capRefs = useRef<Array<HTMLDivElement | null>>([]);
  const railRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const curRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  /* `playing` is mirrored in a ref so the rAF loop and the global stop
     listeners can read it without re-subscribing every render. */
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const stopRef = useRef<() => void>(() => {});
  const goToRef = useRef<(y: number, imm?: boolean) => void>(() => {});
  const seekRef = useRef<(p: number) => void>(() => {});

  useEffect(() => {
    const reduced = markReducedMotion();
    const film = filmRef.current;
    const v = videoRef.current;
    if (!film || !v) return;

    /* Reduced motion (HANDOFF.md §6): the film does not scrub. The
       poster stays, the video is never loaded, and the nine captions
       become plain stacked text under the poster. `html.reduced-motion`
       collapses the 900vh scroller and unsticks the stage; this lights
       every caption and clears the chrome that only scrubbing needs. */
    if (reduced) {
      document.documentElement.classList.remove("pre");
      document.documentElement.classList.add("loaded");
      capRefs.current.forEach((c) => {
        if (!c) return;
        c.style.opacity = "1";
        c.style.transform = "none";
        c.classList.add("on");
      });
      preRef.current?.classList.add("out");
      navRef.current?.classList.add("solid");
      return;
    }

    /* This page has its own preloader, so release the homepage's `pre`
       gate rather than leaving it on the root element. */
    document.documentElement.classList.remove("pre");
    document.documentElement.classList.add("loaded");

    /* Set here, not in the markup: under reduced motion the effect has
       already returned above, so the film is never fetched. */
    v.src = "/media/journey.mp4";

    const span = () => film.offsetHeight - window.innerHeight;
    const goTo = (y: number, imm?: boolean) => {
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(y, { duration: imm ? 0 : 1.4, immediate: !!imm });
      else window.scrollTo({ top: y, behavior: reduced || imm ? "auto" : "smooth" });
    };
    goToRef.current = goTo;
    seekRef.current = (p) => goTo(film.offsetTop + (p + 0.005) * span());

    let dur = 41.4;
    let curT = 0;
    let ready = false;
    const pm = { x: 50, y: 40, tx: 50, ty: 40 };

    const onMeta = () => {
      dur = v.duration || dur;
    };
    const onData = () => {
      ready = true;
      const poster = posterRef.current;
      if (poster) {
        poster.style.transition = "opacity .6s";
        poster.style.opacity = "0";
      }
    };
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("loadeddata", onData);
    try {
      v.load();
    } catch {
      /* some browsers refuse an explicit load on a preloading element */
    }

    const stop = () => {
      if (!playingRef.current) return;
      playingRef.current = false;
      setPlaying(false);
      v.pause();
    };
    stopRef.current = stop;
    const onEnded = () => stop();
    v.addEventListener("ended", onEnded);

    const bail = (e: Event) => {
      if (playingRef.current && !(e.type === "keydown" && e.target === document.getElementById("play")))
        stop();
    };
    (["wheel", "touchstart", "keydown"] as const).forEach((ev) =>
      addEventListener(ev, bail, { passive: true }),
    );

    const onPointer = (e: PointerEvent) => {
      pm.tx = (e.clientX / window.innerWidth) * 100;
      pm.ty = (e.clientY / window.innerHeight) * 100;
    };
    addEventListener("pointermove", onPointer, { passive: true });

    /* Nav turns solid as the film hands over to the page. */
    const onNav = () =>
      navRef.current?.classList.toggle(
        "solid",
        window.scrollY > film.offsetHeight - window.innerHeight * 0.9,
      );
    addEventListener("scroll", onNav, { passive: true });
    onNav();

    /* Cursor: the hard dot is exact, the ring trails it at 0.15. */
    const fine = window.matchMedia("(hover: hover)").matches;
    const m = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rp = { ...m };
    const onCur = (e: PointerEvent) => {
      m.x = e.clientX;
      m.y = e.clientY;
      if (curRef.current)
        curRef.current.style.transform = `translate(${m.x - 3}px,${m.y - 3}px)`;
    };
    if (fine) addEventListener("pointermove", onCur, { passive: true });

    const enter = () => ringRef.current?.classList.add("big");
    const leave = () => ringRef.current?.classList.remove("big");
    const hotspots = Array.from(document.querySelectorAll("a,button"));
    hotspots.forEach((el) => {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
    });

    /* Magnetic buttons: 0.22 of the cursor's offset horizontally, 0.3
       vertically, springing back on leave. */
    const mags = fine && !reduced ? Array.from(document.querySelectorAll<HTMLElement>(".mag")) : [];
    const magMove = (e: PointerEvent) => {
      const b = e.currentTarget as HTMLElement;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${
        (e.clientY - r.top - r.height / 2) * 0.3
      }px)`;
    };
    const magLeave = (e: PointerEvent) => {
      const b = e.currentTarget as HTMLElement;
      b.style.transition = "transform .7s cubic-bezier(.3,1.5,.4,1),background .5s,color .5s";
      b.style.transform = "";
      setTimeout(() => (b.style.transition = ""), 700);
    };
    mags.forEach((b) => {
      b.addEventListener("pointermove", magMove as EventListener);
      b.addEventListener("pointerleave", magLeave as EventListener);
    });

    let raf = 0;
    const frame = () => {
      let p: number;
      if (playingRef.current) {
        p = clamp(v.currentTime / dur);
        curT = v.currentTime;
        goTo(film.offsetTop + p * span(), true);
      } else {
        p = clamp(-film.getBoundingClientRect().top / span());
        const tgt = p * (dur - 0.05);
        curT += (tgt - curT) * (reduced ? 1 : 0.14);
        if (ready && !v.seeking && Math.abs(v.currentTime - curT) > 0.02) {
          try {
            v.currentTime = curT;
          } catch {
            /* a seek before the buffer is ready simply lands on the next frame */
          }
        }
      }

      capRefs.current.forEach((c, i) => {
        const cap = CAPS[i];
        if (!c || !cap) return;
        const o =
          cap.a === 0
            ? 1 - seg(p, cap.b - 0.015, cap.b)
            : Math.min(seg(p, cap.a, cap.a + 0.015), 1 - seg(p, cap.b - 0.015, cap.b));
        c.style.opacity = o.toFixed(3);
        c.style.transform = `translateY(${((1 - o) * 22).toFixed(1)}px)`;
        c.classList.toggle("on", o > 0.5);
      });

      let ci = 0;
      CH.forEach((c, i) => {
        if (p >= c[1] - 0.003) ci = i;
      });
      railRefs.current.forEach((b, i) => b?.classList.toggle("on", i === ci));

      if (progRef.current) progRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (hintRef.current) hintRef.current.style.opacity = (1 - seg(p, 0.005, 0.03)).toFixed(2);
      if (washRef.current) washRef.current.style.opacity = ease(seg(p, 0.955, 1)).toFixed(3);

      pm.x += (pm.tx - pm.x) * 0.06;
      pm.y += (pm.ty - pm.y) * 0.06;
      if (sunRef.current)
        sunRef.current.style.background = `radial-gradient(520px circle at ${pm.x.toFixed(
          1,
        )}% ${pm.y.toFixed(1)}%,rgba(246,214,204,.2),rgba(231,189,184,.05) 40%,transparent 70%)`;
      const tr = `translate(${((50 - pm.x) * 0.25).toFixed(1)}px,${(
        (50 - pm.y) *
        0.18
      ).toFixed(1)}px)`;
      v.style.transform = tr;
      if (posterRef.current) posterRef.current.style.transform = tr;

      if (fine && ringRef.current) {
        rp.x += (m.x - rp.x) * 0.15;
        rp.y += (m.y - rp.y) * 0.15;
        ringRef.current.style.transform = `translate(${rp.x}px,${rp.y}px) translate(-50%,-50%)`;
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* Boot: the bar follows how much of the film is actually buffered, and
       lifts either when the first frame is decoded or after 3.5 s. */
    const pre = preRef.current;
    let ld = 0;
    const bump = (x: number) => {
      ld = Math.max(ld, x);
      pre?.style.setProperty("--load", String(ld));
    };
    bump(0.15);
    const onProgress = () => {
      try {
        if (v.buffered.length && v.duration)
          bump(0.15 + (0.85 * v.buffered.end(v.buffered.length - 1)) / v.duration);
      } catch {
        /* buffered can throw before metadata lands */
      }
    };
    v.addEventListener("progress", onProgress);
    let outT = 0;
    const done = () => {
      bump(1);
      outT = window.setTimeout(() => pre?.classList.add("out"), 350);
    };
    const onFirst = () => window.setTimeout(done, 700);
    v.addEventListener("loadeddata", onFirst, { once: true });
    const fallback = window.setTimeout(done, 3500);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(outT);
      clearTimeout(fallback);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("loadeddata", onData);
      v.removeEventListener("loadeddata", onFirst);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("progress", onProgress);
      (["wheel", "touchstart", "keydown"] as const).forEach((ev) =>
        removeEventListener(ev, bail),
      );
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointermove", onCur);
      removeEventListener("scroll", onNav);
      hotspots.forEach((el) => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
      });
      mags.forEach((b) => {
        b.removeEventListener("pointermove", magMove as EventListener);
        b.removeEventListener("pointerleave", magLeave as EventListener);
      });
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    const film = filmRef.current;
    if (!v || !film) return;
    if (playingRef.current) {
      stopRef.current();
      return;
    }
    const spanPx = film.offsetHeight - window.innerHeight;
    let p = clamp(-film.getBoundingClientRect().top / spanPx);
    if (p > 0.97 || window.scrollY > film.offsetTop + spanPx) {
      p = 0;
      goToRef.current(film.offsetTop, true);
    }
    try {
      v.currentTime = p * (v.duration || 41.4);
    } catch {
      /* ignore a seek the browser is not ready for; playback starts anyway */
    }
    playingRef.current = true;
    setPlaying(true);
    v.play().catch(() => stopRef.current());
  };

  return (
    <>
      <div id="pre" aria-hidden="true" ref={preRef}>
        <div className="mark">
          <i />
          Avorria
        </div>
        <div className="bar" />
      </div>
      <div id="cur" ref={curRef} />
      <div id="ring" ref={ringRef} />

      <nav className="top" id="nav" ref={navRef}>
        <Link className="ab-logo" href="/">
          <i />
          Avorria
        </Link>
        <div className="links">
          <Link href="/#cap">Capabilities</Link>
          <Link href="/#work">Work</Link>
          <a href="#how">How we work</a>
          <a href="/about" aria-current="page">
            About
          </a>
        </div>
        {/* With no scrubbing there is no film to drive, so the control
            goes away rather than sitting there inert. The CSS hides it
            under `html.reduced-motion`, which is set before paint by the
            film's own effect, so there is no flash of a dead button. */}
        <button
          className="btn play mag"
          id="play"
          type="button"
          aria-pressed={playing}
          onClick={togglePlay}
        >
          {playing ? "Pause the film" : "Play the film"}
        </button>
        <Link className="btn solid mag solid-cta" href="/#contact">
          Start a project
        </Link>
      </nav>

      <section
        id="film"
        ref={filmRef}
        aria-label="The Avorria film: from the digital world into a real city and a real business"
      >
        <div className="stage" id="stage">
          {/* A plain <img>: next/image's fill mode sets inline position
              styles that would override the stage's own 106% overscan. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="poster"
            id="poster"
            ref={posterRef}
            src="/media/journey-poster.jpg"
            alt=""
          />
          {/* The src is set imperatively once the effect has decided
              whether anything will scrub this. Putting it in the markup
              would start the 24 MB fetch on the first paint, before the
              reduced-motion check had run. */}
          <video
            id="jv"
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
          />
          <div className="sun" id="sun" ref={sunRef} />
          <div className="shade" />

          {CAPS.map((c, i) => (
            <div
              className="cap"
              key={i}
              ref={(el) => {
                capRefs.current[i] = el;
              }}
            >
              <small>{c.eyebrow}</small>
              {c.h1 ? <h1>{c.head}</h1> : <h2>{c.head}</h2>}
              {c.body ? <p>{c.body}</p> : null}
            </div>
          ))}

          <nav className="rail" id="rail" aria-label="Film chapters">
            {CH.map(([label, at], i) => (
              <button
                type="button"
                key={label}
                ref={(el) => {
                  railRefs.current[i] = el;
                }}
                onClick={() => {
                  stopRef.current();
                  seekRef.current(at);
                }}
              >
                {label}
                <i />
              </button>
            ))}
          </nav>

          <p className="hint" id="hint" ref={hintRef}>
            Scroll to drive the camera
          </p>
          <div className="progress" id="prog" ref={progRef} />
          <div className="wash" id="wash" ref={washRef} />
        </div>
      </section>
    </>
  );
}
