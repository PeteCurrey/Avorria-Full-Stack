"use client";

/**
 * AVORRIA — the map hero (`#top`).
 *
 * A faithful port of reference/prototype `#top`: centred, anchored to
 * the bottom of the viewport, with the particle map full-bleed behind
 * it. The copy fades in on the last of the movement's iris, which that
 * component publishes as `--hero-in` on the root element.
 */

import { STUDIO_LIST, clockIn, isOpen, studioState } from "@/lib/studios";
import { useClock } from "@/hooks/useClock";

/* The prototype splits both headline lines into per-character spans sharing
   one counter, so the stagger (--c * 28ms) runs continuously across the two
   lines rather than restarting. `.pre .ch` holds them below the mask until
   the loader lifts. */
const HEADLINE = ["Built here.", "Running everywhere."];
let charIndex = 0;
const LINES = HEADLINE.map((line) =>
  [...line].map((ch) => ({ ch, c: ch === " " ? -1 : charIndex++ })),
);

export default function Hero() {
  const now = useClock();

  return (
    <section className="hero" id="top" data-field="0">
      <h1 className="hero__hl">
        {LINES.map((line, i) => (
          <span
            className={`hero__line${i === 1 ? " hero__line--it" : ""}`}
            key={i}
          >
            <span>
              {line.map(({ ch, c }, j) =>
                c < 0 ? (
                  " "
                ) : (
                  <span
                    className="ch"
                    style={{ "--c": c } as React.CSSProperties}
                    key={j}
                  >
                    {ch}
                  </span>
                ),
              )}
            </span>
          </span>
        ))}
      </h1>

      <div className="hero__foot">
        <p className="hero__lede">
          One senior team working from Chicago and London. What we build runs
          for clients across the UK, US and Europe, around the clock.
        </p>

        <div className="hero__live" aria-label="Studio status">
          {STUDIO_LIST.map((s) => (
            <div className="hero__lv" key={s.key}>
              <em>{s.name}</em>
              <span>{now ? clockIn(s.key, now) : "--:--"}</span>
              <small>
                <i className="live" data-on={now ? isOpen(s.key, now) : false} />
                {now ? studioState(s.key, now) : " "}
              </small>
            </div>
          ))}
          <p>Daylight on the map is live. Move the cursor over it to look closer.</p>
        </div>
      </div>
    </section>
  );
}
