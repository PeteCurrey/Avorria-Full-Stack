"use client";

/**
 * AVORRIA — the Ecosystem Builder.
 *
 * Three questions. Your estate assembles on the right, layer by layer, in
 * the order we would actually build it, with the phasing named. The whole
 * assembly is a pure function of the three answers (see buildEstate in
 * lib/estate), so there is no hidden state and the same answers always
 * produce the same estate.
 *
 * Motion: each building arrives on opacity and a whole-pixel translate,
 * staggered by index. Nothing is scaled, nothing is blurred.
 */

import { useMemo, useState } from "react";
import {
  buildEstate,
  CAPABILITY_LAYERS,
  INDUSTRIES,
  PROBLEMS,
  TOOLS,
} from "@/lib/estate";

const MAX_PROBLEMS = 3;

export function EcosystemBuilder() {
  const [industry, setIndustry] = useState(0);
  const [tools, setTools] = useState<number[]>([0, 2]);
  const [problems, setProblems] = useState<number[]>([0, 2, 3]);
  const [built, setBuilt] = useState(false);
  const [run, setRun] = useState(0);

  const estate = useMemo(
    () => buildEstate(industry, tools, problems),
    [industry, tools, problems],
  );

  const toggle = (
    list: number[],
    set: (next: number[]) => void,
    i: number,
    max = 0,
  ) => {
    let next = list.includes(i) ? list.filter((x) => x !== i) : [...list, i];
    if (max && next.length > max) next = next.slice(next.length - max);
    set(next);
    setBuilt(false);
  };

  /* A single running index so the reveal staggers across all five layers. */
  let order = 0;

  return (
    <section className="es" id="builder" aria-labelledby="builder-h">
      <header className="es__head">
        <p className="es__k">Tool · Ecosystem Builder</p>
        <h2 id="builder-h" className="es__h">
          Build your estate <em>in ninety seconds.</em>
        </h2>
        <p className="es__lede">
          Three questions. Your buildings rise on the right, grouped by layer
          and phased in the order we would put them up. Nothing is sent
          anywhere — this runs in your browser.
        </p>
      </header>

      <div className="bd">
        {/* ---------------- questions ---------------- */}
        <form
          className="bd__form"
          onSubmit={(e) => {
            e.preventDefault();
            setBuilt(true);
            setRun((r) => r + 1);
          }}
        >
          <fieldset className="bd__q">
            <legend>
              <span className="bd__n u-mono-num">1</span> Your industry
            </legend>
            <div className="bd__chips">
              {INDUSTRIES.map((it, i) => (
                <button
                  key={it.label}
                  type="button"
                  className="chip"
                  data-on={industry === i}
                  aria-pressed={industry === i}
                  onClick={() => {
                    setIndustry(i);
                    setBuilt(false);
                  }}
                >
                  {it.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="bd__q">
            <legend>
              <span className="bd__n u-mono-num">2</span> Tools you already use
            </legend>
            <div className="bd__chips">
              {TOOLS.map((t, i) => (
                <button
                  key={t.label}
                  type="button"
                  className="chip"
                  data-on={tools.includes(i)}
                  aria-pressed={tools.includes(i)}
                  onClick={() => toggle(tools, setTools, i)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="bd__hint">We connect to these rather than replace them.</p>
          </fieldset>

          <fieldset className="bd__q">
            <legend>
              <span className="bd__n u-mono-num">3</span> Your three biggest problems
            </legend>
            <div className="bd__chips">
              {PROBLEMS.map((p, i) => (
                <button
                  key={p.label}
                  type="button"
                  className="chip chip--wide"
                  data-on={problems.includes(i)}
                  aria-pressed={problems.includes(i)}
                  onClick={() => toggle(problems, setProblems, i, MAX_PROBLEMS)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="bd__hint" aria-live="polite">
              {problems.length} of {MAX_PROBLEMS} picked
            </p>
          </fieldset>

          <button type="submit" className="btn btn--solid">
            <span>{built ? "Rebuild my ecosystem" : "Build my ecosystem"}</span>
          </button>
        </form>

        {/* ---------------- the estate ---------------- */}
        <div className="bd__out" aria-live="polite">
          {!built ? (
            <div className="bd__empty">
              <svg viewBox="0 0 320 180" aria-hidden="true">
                <line x1="0" y1="150" x2="320" y2="150" stroke="var(--line-strong)" />
                {[40, 90, 140, 190, 240].map((x, i) => (
                  <rect
                    key={x}
                    x={x}
                    y={150 - 8 - i * 2}
                    width="34"
                    height={8 + i * 2}
                    fill="none"
                    stroke="var(--line)"
                    strokeDasharray="2 3"
                  />
                ))}
                <rect x={286} y={96} width="22" height="54" fill="none" stroke="var(--signal)" />
              </svg>
              <p className="es__note es__note--dim">
                An empty plateau and the Core. Answer the three questions and
                your buildings rise here.
              </p>
            </div>
          ) : (
            <div className="bd__estate" key={run}>
              <div className="bd__eh">
                <p className="es__k">{estate.headline}</p>
                <p className="es__note es__note--dim">
                  <span className="u-mono-num">{estate.count}</span> buildings
                  across five layers. {estate.lead}
                </p>
              </div>

              {CAPABILITY_LAYERS.map((layer, li) => {
                const items = estate.layers[li] ?? [];
                if (!items.length) return null;
                return (
                  <div className="bd__layer" key={layer.code}>
                    <p className="bd__lname">
                      <span className="u-mono-num">{layer.code}</span> {layer.name}
                    </p>
                    <ul>
                      {items.map((item) => (
                        <li
                          key={item}
                          className="bd__brick"
                          style={{ animationDelay: `${(order++) * 90}ms` }}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <div className="bd__phases">
                {estate.phases.map((ph) => (
                  <div key={ph.code} className="bd__phase">
                    <p className="es__k">
                      {ph.code} · {ph.name}
                    </p>
                    <p className="es__note">{ph.note}</p>
                    <p className="es__note es__note--dim u-mono-num">
                      {ph.items.length} building{ph.items.length === 1 ? "" : "s"}
                    </p>
                  </div>
                ))}
              </div>

              <p className="bd__foot es__note es__note--dim">
                This is the shape, not the quote. We price it after Week 1,
                once we have seen how your work actually flows.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
