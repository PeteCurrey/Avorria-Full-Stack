"use client";

/**
 * AVORRIA — the two studios.
 *
 * Every number here is derived from the system clock through lib/studios,
 * so "follow the sun" is literally true at the moment you read it. The
 * 24-hour bezel is SVG, drawn in UK hours, with both studio days laid on
 * it as arcs and the overlap marked in signal.
 */

import { useState } from "react";
import { useClock } from "@/hooks/useClock";
import {
  clockIn,
  handoverLine,
  hhmm,
  isOpen,
  studioState,
  sunSpan,
  STUDIOS,
} from "@/lib/studios";
import { STUDIO_PROFILES } from "@/lib/estate";

const R = 150;
const CX = 180;
const CY = 180;

/** UK hour → point on the bezel. 00:00 at the top, clockwise. */
function polar(hour: number, radius: number): [number, number] {
  const a = ((hour / 24) * Math.PI * 2) - Math.PI / 2;
  // Rounded to two places so the server and the client agree exactly:
  // raw doubles stringify differently across engines and React calls
  // that a hydration mismatch.
  const round = (n: number) => Math.round(n * 100) / 100;
  return [round(CX + Math.cos(a) * radius), round(CY + Math.sin(a) * radius)];
}

function arc(from: number, to: number, radius: number): string {
  const sweep = ((to - from) % 24 + 24) % 24;
  const [x1, y1] = polar(from, radius);
  const [x2, y2] = polar(from + sweep, radius);
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${
    sweep > 12 ? 1 : 0
  } 1 ${x2} ${y2}`;
}

export function StudioPair() {
  const now = useClock(10_000);
  const [open, setOpen] = useState<0 | 1>(0);
  const at = now ?? new Date(Date.UTC(2026, 0, 1, 12, 0, 0));
  const span = sunSpan(at);

  const ticks = Array.from({ length: 24 }, (_, h) => {
    const [x1, y1] = polar(h, R + 10);
    const [x2, y2] = polar(h, h % 6 === 0 ? R - 6 : R - 1);
    return (
      <line
        key={h}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={h % 6 === 0 ? "var(--signal)" : "rgba(228,232,238,.34)"}
        strokeWidth={h % 6 === 0 ? 1.6 : 1}
      />
    );
  });

  const nowHand = polar(span.ukNow, R - 22);
  const profile = STUDIO_PROFILES[open]!;
  const key = profile.key;

  return (
    <section className="es" id="locations" aria-labelledby="locations-h">
      <header className="es__head">
        <p className="es__k">Locations</p>
        <h2 id="locations-h" className="es__h">
          Two studios on <em>one line of light.</em>
        </h2>
        <p className="es__lede">
          Avorria runs from Chicago and London. Not an office and a mailbox: two
          working desks, nine hours apart, with a real overlap in the middle of
          the day where the work hands over.
        </p>
      </header>

      <div className="es__sun">
        <svg viewBox="0 0 360 360" className="es__dial" role="img" aria-label="A 24-hour dial showing both studio days in UK time.">
          <circle cx={CX} cy={CY} r={R + 10} fill="none" stroke="var(--line)" />
          <circle cx={CX} cy={CY} r={R - 46} fill="none" stroke="var(--line)" />
          {ticks}

          {/* London's day */}
          <path d={arc(span.london[0], span.london[1], R - 18)} fill="none" stroke="var(--ink-soft)" strokeWidth="6" strokeLinecap="butt" />
          {/* Chicago's day, shifted into UK hours */}
          <path d={arc(span.chicago[0], span.chicago[1], R - 30)} fill="none" stroke="var(--brass)" strokeWidth="6" strokeLinecap="butt" />
          {/* Overlap: the handover */}
          {span.overlapRuns.map((run, i) => (
            <path key={i} d={arc(run[0], run[1], R - 24)} fill="none" stroke="var(--signal)" strokeWidth="14" opacity="0.9" />
          ))}

          {/* Now */}
          <line x1={CX} y1={CY} x2={nowHand[0]} y2={nowHand[1]} stroke="var(--live)" strokeWidth="1.6" />
          <circle cx={CX} cy={CY} r="3.5" fill="var(--live)" />

          {[0, 6, 12, 18].map((h) => {
            const [x, y] = polar(h, R + 26);
            return (
              <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="var(--mute)" style={{ font: "300 12px var(--f-text)" }}>
                {String(h).padStart(2, "0")}
              </text>
            );
          })}
        </svg>

        <div className="es__sunfacts">
          <p className="es__handover">{now ? handoverLine(at) : " "}</p>
          <dl className="es__dl">
            <div>
              <dt>Coverage</dt>
              <dd className="u-mono-num">{span.coverage.toFixed(1)} h / day</dd>
            </div>
            <div>
              <dt>Overlap</dt>
              <dd className="u-mono-num">{span.overlap.toFixed(1)} h / day</dd>
            </div>
            <div>
              <dt>London day, UK time</dt>
              <dd className="u-mono-num">
                {hhmm(span.london[0])} &ndash; {hhmm(span.london[1])}
              </dd>
            </div>
            <div>
              <dt>Chicago day, UK time</dt>
              <dd className="u-mono-num">
                {hhmm(span.chicago[0])} &ndash; {hhmm(span.chicago[1])}
              </dd>
            </div>
          </dl>
          <p className="es__legend" aria-hidden="true">
            <span><i data-c="ldn" />London</span>
            <span><i data-c="chi" />Chicago</span>
            <span><i data-c="ov" />Handover</span>
            <span><i data-c="now" />Now</span>
          </p>
        </div>
      </div>

      <div className="es__studios">
        <div className="es__tabs" role="tablist" aria-label="Studios">
          {STUDIO_PROFILES.map((s, i) => (
            <button
              key={s.key}
              role="tab"
              type="button"
              id={`studio-tab-${s.key}`}
              aria-selected={open === i}
              aria-controls={`studio-panel-${s.key}`}
              data-on={open === i}
              onClick={() => setOpen(i as 0 | 1)}
            >
              <b>{s.name}</b>
              <span className="u-mono-num">{now ? clockIn(s.key, at) : "--:--"}</span>
              <i data-live={now ? isOpen(s.key, at) : false} />
            </button>
          ))}
        </div>

        <div
          className="es__panel"
          role="tabpanel"
          id={`studio-panel-${key}`}
          aria-labelledby={`studio-tab-${key}`}
        >
          <div className="es__panelhead">
            <p className="es__k">
              {profile.region}, {profile.country} · {profile.role}
            </p>
            <h3>{profile.blurb}</h3>
          </div>

          <div className="es__cols">
            <div>
              <p className="es__sub">Run from this desk</p>
              <ul className="es__list">
                {profile.runs.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="es__sub">Markets served</p>
              <ul className="es__list">
                {profile.markets.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <p className="es__sub es__sub--gap">Contracted in</p>
              <p className="es__note u-mono-num">{profile.billing}</p>
            </div>
            <div>
              <p className="es__sub">Right now</p>
              <p className="es__note">
                {now
                  ? `${studioState(key, at)} — local time ${clockIn(key, at)}, open ${hhmm(
                      STUDIOS[key].opens,
                    )}–${hhmm(STUDIOS[key].closes)}.`
                  : " "}
              </p>
              <p className="es__note es__note--dim">{profile.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
