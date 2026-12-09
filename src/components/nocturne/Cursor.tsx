"use client";

/**
 * AVORRIA — the custom cursor.
 *
 * Port of `.cur` / `.cur-dot` from the prototype. A hard dot tracks the
 * pointer exactly; the ring lerps behind it at 0.2 and stretches along its
 * own direction of travel, up to 1.35 × / 0.79 ×. Over a link the ring grows
 * and calms; over anything carrying `data-cursor` it fills and shows that
 * word. Pointer-coarse devices get nothing — `has-cursor` is only added on
 * a fine pointer, and that class is what makes the real cursor disappear.
 */

import { useEffect, useRef } from "react";

export default function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;

    const root = document.documentElement;
    const doc = document;
    const cur = ringRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!cur || !dot || !label) return;

    root.classList.add("has-cursor");

    let px = window.innerWidth / 2;
    let py = window.innerHeight / 2;
    let cx = px;
    let cy = py;

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const l = t?.closest<HTMLElement>("[data-cursor]") ?? null;
      const a = t?.closest("a,button,label,input,textarea,.chips li") ?? null;
      cur.classList.toggle("label", !!l);
      if (l) label.textContent = l.dataset.cursor ?? "";
      cur.classList.toggle("link", !l && !!a);
    };
    const down = () => cur.classList.add("down");
    const up = () => cur.classList.remove("down");

    addEventListener("pointermove", onMove, { passive: true });
    doc.addEventListener("pointerover", onOver);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);

    let raf = 0;
    const frame = () => {
      cx += (px - cx) * 0.2;
      cy += (py - cy) * 0.2;
      const vx = px - cx;
      const vy = py - cy;
      const calm =
        cur.classList.contains("label") || cur.classList.contains("link");
      const sp = calm ? 0 : Math.min(Math.hypot(vx, vy) / 120, 0.35);
      const ang = calm ? 0 : Math.atan2(vy, vx);
      cur.style.transform = `translate(${cx}px,${cy}px) rotate(${ang}rad) scale(${
        1 + sp
      },${1 - sp * 0.6})`;
      dot.style.transform = `translate(${px}px,${py}px)`;
      label.style.transform = `rotate(${-ang}rad)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      doc.removeEventListener("pointerover", onOver);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div className="cur" aria-hidden="true" ref={ringRef}>
        <div className="cur-r">
          <span id="curLabel" ref={labelRef}>
            View
          </span>
        </div>
      </div>
      <div className="cur-dot" aria-hidden="true" ref={dotRef} />
    </>
  );
}
