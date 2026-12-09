"use client";

/**
 * AVORRIA — the world field, mounted once.
 *
 * One WebGL context serves the whole upper page. The placement is the
 * prototype's, verbatim: four section rects (#manifesto, #cap, #handoff,
 * #contact) give four progress values, those give the field's opacity,
 * target shape, offset and camera distance, and each target is chased at
 * 0.09 per frame so nothing snaps. Once the watch section is in view the
 * field stops being driven at all and simply fades out.
 *
 * The hero also carries the 24-hour ring and the two city jewels, both
 * positioned from the scene's own projection rather than guessed in CSS,
 * so they stay locked to the map as it rotates under the cursor.
 *
 * SHARPNESS
 * The canvas is fixed and sized in CSS pixels, then rendered at device
 * pixel ratio (capped at 2). It is never scaled by a transform, so the
 * framebuffer maps 1:1 onto the display grid.
 */

import { useEffect, useRef, useState } from "react";
import {
  createWorldField,
  type WorldFieldHandles,
} from "@/scenes/WorldFieldScene";
import { STUDIO_LIST, clockIn } from "@/lib/studios";
import { useClock } from "@/hooks/useClock";
import { clamp, lerp } from "@/lib/sharp";
import { heroRingMarkup, ringRotation } from "@/lib/heroRing";

export default function WorldField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const coordRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const now = useClock(30_000);

  /* The ring's markup only changes once a minute, so it is rebuilt on
     the clock rather than in the frame loop. */
  useEffect(() => {
    const el = ringRef.current;
    if (el) el.innerHTML = heroRingMarkup(ringRotation(now ?? new Date()));
  }, [now]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let handles: WorldFieldHandles | null = null;
    let raf = 0;
    let disposed = false;
    const t0 = performance.now();

    /* Pointer in clip space, chased at 0.05 like the prototype's
       state.mx / state.my. */
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, active: false };
    let lastCoord = "";

    /* What is currently shown, chased towards the desired values. */
    const shown = { m: 0, x: 0, y: 0 };
    let intro = 0;
    const introStart = performance.now();

    let heroTop = 0;
    const sections: {
      manifesto: HTMLElement | null;
      cap: HTMLElement | null;
      handoff: HTMLElement | null;
      contact: HTMLElement | null;
    } = { manifesto: null, cap: null, handoff: null, contact: null };

    function measure() {
      const hero = document.querySelector<HTMLElement>("#top");
      heroTop = hero ? hero.getBoundingClientRect().top + window.scrollY : 0;
      sections.manifesto = document.querySelector("#manifesto");
      sections.cap = document.querySelector("#cap");
      sections.handoff = document.querySelector("#handoff");
      sections.contact = document.querySelector("#contact");
      if (handles) handles.resize(wrap!.clientWidth, wrap!.clientHeight);
    }

    const topOf = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY;

    const onPointer = (e: PointerEvent) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      ptr.active = true;
      pointerPx.x = e.clientX;
      pointerPx.y = e.clientY;
    };
    const pointerPx = { x: 0, y: 0 };
    const onLeave = () => {
      ptr.active = false;
    };

    let parked = false;
    let hidden = false;

    function frame() {
      if (disposed || !handles) return;
      const elapsed = (performance.now() - t0) / 1000;
      const vh = window.innerHeight;
      const wide = window.innerWidth > 900;

      /* The entrance: 2.8 s on an expo.out curve once the loader has
         lifted, matching the prototype's gsap tween on state.intro. */
      if (reducedMotion) intro = 1;
      else {
        const e = clamp((performance.now() - introStart - 200) / 2800);
        intro = 1 - Math.pow(2, -10 * e);
      }

      /* ---- the four handover points ---- */
      const mT = topOf(sections.manifesto);
      const cT = topOf(sections.cap);
      const hT = topOf(sections.handoff);
      const kT = topOf(sections.contact);

      const t1 = clamp((vh - mT) / (vh * 0.7)); // manifesto dims the field
      const t2 = clamp(1 - cT / vh); //            capabilities bring it back
      const t3 = clamp((vh * 0.9 - hT) / (vh * 0.5)); // the watch takes over
      const t4 = clamp((vh - kT) / (vh * 0.8)); //  the brief brings it back low

      /* Reduced motion: the field is only ever the map, and only behind
         the hero. The handover curve below is a morph sequence the
         visitor will never see run, so rather than park on a frozen
         frame of it the map simply holds its shape and leaves with the
         hero — after which the parking branch stops the renderer for the
         rest of the page. */
      const op = reducedMotion
        ? intro * (1 - t1)
        : lerp(
            lerp(lerp(lerp(1, 0.3, t1), 1, t2), 0, t3),
            wide ? 0.5 : 0.1,
            t4,
          );

      /* Past the watch the field is not driven at all — it holds its
         last shape and fades, so scrolling the lower page costs nothing. */
      const after = hT < vh * 0.42;
      const capMorph = window.__capMorph ?? 0;
      const desM = reducedMotion
        ? 0
        : after
          ? 0
          : capMorph > 0 || t2 > 0.995
            ? capMorph
            : t2;
      const desX = reducedMotion ? 0 : after ? 0 : wide ? 1.75 * t2 : 0;
      const desY = reducedMotion
        ? 0
        : after
          ? wide
            ? 0
            : 0.4
          : wide
            ? 0
            : 0.95 * t2;

      const ease = reducedMotion ? 1 : 0.09;
      if (!after || op < 0.05) {
        shown.m = lerp(shown.m, desM, ease);
        shown.x = lerp(shown.x, desX, ease);
        shown.y = lerp(shown.y, desY, ease);
      }
      ptr.x = lerp(ptr.x, ptr.active ? ptr.tx : 0, 0.05);
      ptr.y = lerp(ptr.y, ptr.active ? ptr.ty : 0, 0.05);

      /* The plate — land and daylight — only belongs to the map,
         so it leaves as soon as the first capability shape arrives. */
      const plate = intro * (1 - clamp(shown.m * 1.6)) * op * (1 - t1 * 0.85);

      /* HANDOFF.md §6: pause three.js when it is off screen. The field is
         a fixed full-viewport canvas, so "off screen" means faded out —
         between the watch and the brief, and below the brief. Nothing is
         drawn and no DOM is written while that holds and the eased values
         have caught up with their targets, so the lower half of the page
         scrolls with no WebGL work at all. The loop keeps ticking (it is
         one rAF with no draw) so the field comes back the instant the
         brief brings it up. */
      const settled =
        Math.abs(shown.m - desM) < 0.002 &&
        Math.abs(shown.x - desX) < 0.002 &&
        Math.abs(shown.y - desY) < 0.002;
      if (op < 0.004 && settled) {
        if (!parked) {
          parked = true;
          wrap!.style.visibility = "hidden";
          handles.update({
            morph: shown.m,
            opacity: 0,
            plateOpacity: 0,
            offsetX: shown.x,
            offsetY: shown.y,
            intro,
            cameraZ: lerp(7, 6.2, t4),
            elapsed,
            pointer: { x: ptr.x, y: ptr.y, active: false },
          });
        }
        raf = requestAnimationFrame(frame);
        return;
      }
      if (parked) {
        parked = false;
        wrap!.style.visibility = "";
      }

      handles.update({
        morph: shown.m,
        opacity: op,
        plateOpacity: plate,
        offsetX: shown.x,
        offsetY: shown.y,
        intro,
        cameraZ: lerp(7, 6.2, t4),
        elapsed,
        pointer: { x: ptr.x, y: ptr.y, active: ptr.active },
      });

      /* ---- the city jewels ---- */
      const labelOp =
        clamp(intro * 1.4 - 0.3) * clamp(1 - shown.m * 2) * op * (1 - t1);
      const screen: Array<{ x: number; y: number }> = [];
      labelRefs.current.forEach((el, i) => {
        const p = handles!.projectStudio(i);
        screen.push(p);
        if (!el) return;
        el.style.transform = `translate(${Math.min(
          p.x - 7,
          window.innerWidth - el.offsetWidth - 10,
        ).toFixed(1)}px, ${(p.y - 7).toFixed(1)}px)`;
        el.style.opacity = labelOp.toFixed(3);
      });

      /* ---- the 24-hour ring, sized from the span between the two ---- */
      const ring = ringRef.current;
      const scrolledPastHero = window.scrollY - heroTop;
      if (ring && screen.length === 2 && scrolledPastHero < vh * 1.2) {
        const o = handles.projectOrigin();
        const a = screen[0]!;
        const b = screen[1]!;
        const r = Math.hypot(a.x - b.x, a.y - b.y) * 0.74;
        ring.style.width = ring.style.height = `${(r * 2).toFixed(0)}px`;
        /* No scroll term here: unlike the prototype's, this ring lives in
           the fixed field wrapper, so the projection is already in
           viewport coordinates. */
        ring.style.transform = `translate(${(o.x - r).toFixed(1)}px, ${(
          o.y - r
        ).toFixed(1)}px)`;
        ring.style.setProperty("--rr", `${(-ringRotation() + ptr.x * 6).toFixed(2)}deg`);
        ring.style.opacity = (0.85 * plate).toFixed(3);
      } else if (ring) {
        ring.style.opacity = "0";
      }

      /* ---- the coordinate readout under the pointer ---- */
      const coord = coordRef.current;
      if (coord) {
        const show = labelOp > 0.25 && ptr.active;
        const ll = show ? handles.pointerLonLat() : null;
        const text = ll
          ? `${Math.abs(ll[1]).toFixed(1)}° ${ll[1] >= 0 ? "N" : "S"}, ` +
            `${Math.abs(ll[0]).toFixed(1)}° ${ll[0] >= 0 ? "E" : "W"}`
          : "";
        if (text !== lastCoord) {
          coord.textContent = text;
          lastCoord = text;
        }
        coord.style.opacity = text ? "1" : "0";
        coord.style.transform = `translate(${pointerPx.x}px, ${pointerPx.y + 26}px)`;
      }

      raf = requestAnimationFrame(frame);
    }

    (async () => {
      handles = await createWorldField(canvas, { reducedMotion });
      if (!handles) return;
      if (disposed) {
        handles.dispose();
        return;
      }
      measure();
      setReady(true);
      frame();
    })();

    /* A background tab gets no frames worth drawing, and rAF in a hidden
       tab is throttled rather than stopped. Drop out of the loop entirely
       and pick it up again on return. */
    const onVisibility = () => {
      if (document.hidden) {
        hidden = true;
        cancelAnimationFrame(raf);
      } else if (hidden) {
        hidden = false;
        if (!disposed && handles) frame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      handles?.dispose();
    };
  }, []);

  return (
    <div className="wf" ref={wrapRef} aria-hidden="true">
      <canvas className="wf__canvas" ref={canvasRef} />
      <div className="hero-ring" ref={ringRef} />
      <div className="wf__labels" data-ready={ready}>
        {STUDIO_LIST.map((s, i) => (
          <div
            key={s.key}
            className="city-lab"
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
          >
            <i className="jewel" />
            <div className="cl-card">
              <em>{s.name}</em>
              <span>
                {now ? clockIn(s.key, now) : "--:--"} · {s.lat.toFixed(2)}° N
              </span>
            </div>
          </div>
        ))}
        <div className="wf__coord" ref={coordRef} />
      </div>
    </div>
  );
}
