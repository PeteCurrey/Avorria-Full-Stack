"use client";

/**
 * AVORRIA — the client portal, previewed.
 *
 * What a client sees every day: one roadmap, what the agents did, what we
 * shipped, and anything they have asked for. Sample data, labelled as
 * sample data.
 */

import { useState } from "react";
import { PORTAL_TABS } from "@/lib/estate";

export function PortalPreview() {
  const [tab, setTab] = useState(0);
  const cur = PORTAL_TABS[tab]!;

  return (
    <section className="es" id="portal" aria-labelledby="portal-h">
      <header className="es__head">
        <p className="es__k">Tool · The client portal</p>
        <h2 id="portal-h" className="es__h">
          Everything we do, <em>visible every day.</em>
        </h2>
        <p className="es__lede">
          No monthly PDF, no status call to find out where things are. The
          roadmap, the agent log, the releases and your requests all live in
          one place that you can open at any hour.
        </p>
      </header>

      <div className="pt">
        <div className="pt__chrome">
          <span className="pt__dot" aria-hidden="true" />
          <span className="pt__url u-mono-num">portal.avorria.com</span>
          <span className="pt__demo">Demo account · sample data</span>
        </div>

        <div className="pt__tabs" role="tablist" aria-label="Portal views">
          {PORTAL_TABS.map((t, i) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              id={`portal-tab-${t.id}`}
              aria-selected={tab === i}
              aria-controls={`portal-panel-${t.id}`}
              data-on={tab === i}
              onClick={() => setTab(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          className="pt__panel"
          role="tabpanel"
          id={`portal-panel-${cur.id}`}
          aria-labelledby={`portal-tab-${cur.id}`}
        >
          <p className="pt__cap">{cur.caption}</p>
          <ul className="pt__rows">
            {cur.rows.map((row, i) => (
              <li key={row.label} style={{ animationDelay: `${i * 70}ms` }}>
                <span>{row.label}</span>
                <b data-tone={row.tone ?? "default"}>{row.state}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
