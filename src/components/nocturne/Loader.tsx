"use client";

/**
 * AVORRIA — entrance loader.
 *
 * Port of `#loader` in reference/prototype/index.html. The count runs for
 * 1700 ms on an eased curve (1 - (1-p)^3), the hairline fills with it, and
 * 200 ms after it lands `loaded` is added to <html> and `pre` removed, which
 * is what releases the nav, the hero characters and the hero foot.
 *
 * Reduced motion skips the count entirely, exactly as the prototype does.
 * layout.tsx carries a 6 s inline fallback so a JS failure can never leave
 * the panel sitting over the page.
 */

import { useEffect, useRef } from "react";
import { useClock } from "@/hooks/useClock";
import { clockIn } from "@/lib/studios";

export default function Loader() {
  const numRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const now = useClock(30_000);

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      root.classList.add("loaded");
      root.classList.remove("pre");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const num = numRef.current;
    const bar = barRef.current;
    const t0 = performance.now();
    const dur = 1700;
    let raf = 0;
    let done = 0;

    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      if (num) num.textContent = String(Math.round(e * 100));
      bar?.style.setProperty("--p", String(e));
      if (p < 1) raf = requestAnimationFrame(step);
      else done = window.setTimeout(finish, 200);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, []);

  return (
    <div id="loader" aria-hidden="true">
      <div />
      <div>
        <div className="ld-row">
          <span>Chicago {now ? clockIn("chi", now) : "--:--"}</span>
          <span>London {now ? clockIn("ldn", now) : "--:--"}</span>
        </div>
        <div className="ld-line">
          <i ref={barRef} id="ldBar" />
        </div>
        <div className="ld-row">
          <span>Avorria</span>
          <span>Establishing signal</span>
        </div>
      </div>
      <div className="ld-num" id="ldNum" ref={numRef}>
        0
      </div>
    </div>
  );
}
