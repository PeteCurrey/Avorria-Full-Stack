"use client";

/**
 * AVORRIA — the footer.
 *
 * The wordmark is live text letterspaced across the full width, not
 * an image: it stays sharp at any viewport and is still readable to
 * a screen reader as one word.
 */

import { scrollToTarget } from "@/hooks/useLenis";

export default function SiteFooter() {
  return (
    <footer className="foot">
      <div className="frow">
        <span>
          Web platforms, AI systems, growth and the ecosystems that join them.
        </span>
        <a
          href="#movement"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(0);
          }}
        >
          Back to top
        </a>
      </div>

      <div className="wordmark" aria-label="Avorria">
        {"AVORRIA".split("").map((c, i) => (
          <span key={`${c}-${i}`} aria-hidden="true">
            {c}
          </span>
        ))}
      </div>

      <div className="frow">
        <span>© 2026 Avorria. Chicago and London.</span>
        <span>Chicago and London, around the clock.</span>
      </div>
    </footer>
  );
}
