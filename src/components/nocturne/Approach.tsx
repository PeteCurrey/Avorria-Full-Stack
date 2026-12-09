"use client";

/**
 * AVORRIA — how we work (`#how`).
 *
 * A horizontal track of five cards. Each carries a small line diagram
 * that redraws on hover; these are the prototype's own SVGs, and they
 * are diagrams rather than photographs, which is what the no-drawing
 * rule in CLAUDE.md is about — it governs the watch, the city and the
 * map, not a line icon.
 */

const STEPS: Array<{
  n: string;
  h: string;
  p: string;
  svg: React.ReactNode;
}> = [
  {
    n: "Embed",
    h: "Inside your team",
    p: "Shared channels, your stand-ups, your numbers. We work as part of the business, not as a supplier on a list.",
    svg: (
      <>
        <circle className="dr" pathLength="1" cx="44" cy="44" r="30" />
        <circle className="dr ac" pathLength="1" cx="76" cy="44" r="30" />
      </>
    ),
  },
  {
    n: "Architect",
    h: "One plan",
    p: "Site, data, AI and growth designed as one system, so every part makes the others stronger.",
    svg: (
      <>
        <path className="dr" pathLength="1" d="M16 20h88M16 44h88M16 68h88M30 10v68M60 10v68M90 10v68" />
        <circle className="dr ac" pathLength="1" cx="60" cy="44" r="7" />
      </>
    ),
  },
  {
    n: "Build",
    h: "Weekly, visibly",
    p: "Small senior squads ship working increments every week that you can see, use and steer.",
    svg: (
      <>
        <path className="dr" pathLength="1" d="M14 78V58h18v20M42 78V40h18v38M70 78V26h18v52" />
        <path className="dr ac" pathLength="1" d="M98 78V10h12v68" />
      </>
    ),
  },
  {
    n: "Evolve",
    h: "Better every month",
    p: "After launch we keep measuring, testing and improving. That is where most of the value is made.",
    svg: (
      <>
        <path className="dr" pathLength="1" d="M60 44m-34 0a34 34 0 1 0 68 0a34 34 0 1 0-68 0" />
        <path className="dr ac" pathLength="1" d="M60 44m-18 0a18 18 0 1 0 36 0" />
        <path className="dr ac" pathLength="1" d="M94 44l-6-8M94 44l7-7" />
      </>
    ),
  },
];

export default function Approach() {
  return (
    <section className="how" id="how" aria-label="How we work">
      <div className="how__in">
        <div className="how__head">
          <div>
            <p className="kicker">Approach</p>
            <h2 className="h2">We don&rsquo;t hand over and walk away.</h2>
          </div>
          <p>
            Four ways of working that stay the same whether you are in Chicago,
            London or anywhere between.
          </p>
        </div>

        <div className="track">
          {STEPS.map((s) => (
            <article className="step" key={s.n}>
              <svg viewBox="0 0 120 88" aria-hidden="true">
                {s.svg}
              </svg>
              <div>
                <p className="n">{s.n}</p>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            </article>
          ))}

          <article className="step step--end">
            <div>
              <p className="n">Next</p>
              <h3>Your project</h3>
              <p>
                Tell us what you are building and where your team sits.
                We&rsquo;ll show you how we&rsquo;d plug in.
              </p>
            </div>
            <a className="btn" href="#contact">
              <span>Start a project</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
