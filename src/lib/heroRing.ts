/**
 * The hero's 24-hour ring — the graticule the prototype draws over the
 * map, rotated so UTC noon sits under the marker.
 *
 * 96 ticks (one per quarter hour), a heavier one every hour, numerals
 * every three hours, and the two concentric rails. The transition
 * delays are the prototype's: the rails draw first, the ticks follow
 * one by one, the numerals land last.
 */

export function heroRingMarkup(rotation: number): string {
  let ticks = "";
  for (let i = 0; i < 96; i++) {
    const a = i * 3.75;
    const big = i % 4 === 0;
    ticks +=
      `<line class="tk" x1="0" y1="-498" x2="0" y2="${big ? -478 : -488}" ` +
      `transform="rotate(${a})" ` +
      `stroke="${big ? "#9FC2FF" : "rgba(228,232,238,.55)"}" ` +
      `stroke-width="${big ? 2 : 1}" ` +
      `style="transition-delay:${(1 + i * 0.012).toFixed(2)}s"/>`;
  }

  let nums = "";
  for (let k = 0; k < 24; k += 3) {
    nums +=
      `<text class="tk" transform="rotate(${k * 15}) translate(0 -455)" ` +
      `text-anchor="middle" dominant-baseline="middle" ` +
      `fill="rgba(228,232,238,.6)" ` +
      `style="font:300 15px Manrope,sans-serif;transition-delay:2s">` +
      `${String(k).padStart(2, "0")}</text>`;
  }

  return (
    `<svg viewBox="-500 -500 1000 1000">` +
    `<circle class="rg" pathLength="1" r="499" fill="none" ` +
    `stroke="rgba(190,200,214,.75)" stroke-width="1.5"/>` +
    `<circle class="rg" pathLength="1" r="470" fill="none" ` +
    `stroke="rgba(228,232,238,.18)" stroke-width="1"/>` +
    ticks +
    nums +
    `<path d="M0 -470 l-6 -12 h12z" fill="#E4E8EE" ` +
    `transform="rotate(${rotation})"/>` +
    `</svg>`
  );
}

/** Degrees of rotation for the marker: UTC hour of day × 15. */
export function ringRotation(at: Date = new Date()): number {
  return (at.getUTCHours() + at.getUTCMinutes() / 60) * 15;
}
