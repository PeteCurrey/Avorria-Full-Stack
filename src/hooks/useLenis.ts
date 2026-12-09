/**
 * AVORRIA — scrolling to a target.
 *
 * The scroller itself is Lenis, set up in ScrollProvider. This module
 * is only the "take me there" helper, so any component can ask for a
 * scroll without importing or owning the instance.
 */

import type Lenis from "lenis";

/**
 * Scroll to a target, through Lenis when it is running.
 * Accepts a CSS selector, an element, or a document offset.
 */
export function scrollToTarget(
  target: Element | number | string,
  duration = 1.2,
) {
  const resolved: Element | number | null =
    typeof target === "string" ? document.querySelector(target) : target;
  if (resolved === null) return;

  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(resolved as Element | number, { duration });
    return;
  }
  if (typeof resolved === "number") {
    window.scrollTo({ top: resolved, behavior: "smooth" });
  } else {
    resolved.scrollIntoView({ behavior: "smooth" });
  }
}

/** Current scroll velocity, 0 when nothing is publishing it. */
export function scrollVelocity(): number {
  return window.__scrollVel ?? 0;
}

export type { Lenis };
