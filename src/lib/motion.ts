/**
 * One place to ask whether the visitor wants motion.
 *
 * HANDOFF.md §6 is specific about what "reduced" means here: nothing
 * scrubs, the films show their poster with the captions as plain
 * stacked text, the map renders static, and Lenis never starts. Every
 * scroll-driven component checks this before registering a trigger,
 * rather than registering one and then neutering it — a pin that never
 * animates still rewrites the document's layout.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Adds `reduced-motion` to <html> so CSS can answer the same question. */
export function markReducedMotion(): boolean {
  const reduced = prefersReducedMotion();
  document.documentElement.classList.toggle("reduced-motion", reduced);
  return reduced;
}
