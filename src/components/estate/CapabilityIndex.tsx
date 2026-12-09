"use client";

/**
 * AVORRIA — the capability index.
 *
 * Five layers of the estate, each one a building. Open one and it reports
 * what we do, what you get, how it is measured, and which desk leads it.
 * Plain disclosure, keyboard-operable, no accordion library.
 */

import { useState } from "react";
import { CAPABILITY_LAYERS } from "@/lib/estate";
import { STUDIOS } from "@/lib/studios";

export function CapabilityIndex() {
  const [open, setOpen] = useState(0);

  return (
    <section className="es" id="capabilities" aria-labelledby="capabilities-h">
      <header className="es__head">
        <p className="es__k">Capabilities</p>
        <h2 id="capabilities-h" className="es__h">
          Five layers. <em>One estate.</em>
        </h2>
        <p className="es__lede">
          Every business we work with has the same five layers, whether or not
          anybody has named them. We build them in order, we join them up, and
          we stay to run them.
        </p>
      </header>

      <div className="cap">
        {CAPABILITY_LAYERS.map((layer, i) => {
          const isOpen = open === i;
          return (
            <article key={layer.code} className="cap__row" data-on={isOpen}>
              <h3 className="cap__h">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`cap-${layer.code}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className="cap__code u-mono-num">{layer.code}</span>
                  <span className="cap__name">{layer.name}</span>
                  <span className="cap__building">{layer.building}</span>
                  <span className="cap__mark" aria-hidden="true" />
                </button>
              </h3>

              <div className="cap__body" id={`cap-${layer.code}`} hidden={!isOpen}>
                <p className="cap__summary">{layer.summary}</p>

                <div className="cap__grid">
                  <div>
                    <p className="es__sub">What we do</p>
                    <ul className="es__list">
                      {layer.disciplines.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="es__sub">What you get</p>
                    <ul className="es__list">
                      {layer.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="es__sub">How it is measured</p>
                    <ul className="es__list es__list--signal">
                      {layer.measures.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                    <p className="es__sub es__sub--gap">Led from</p>
                    <p className="es__note u-mono-num">{STUDIOS[layer.lead].name}</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
