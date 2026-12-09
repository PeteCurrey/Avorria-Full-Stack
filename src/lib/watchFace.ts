/**
 * AVORRIA — the watch face markup.
 *
 * Built as a string because it is static once drawn: the bezel, the
 * ticks, the numerals and the arcs are rendered once from live studio
 * hours, and only transforms change afterwards. Ported from
 * reference/prototype `buildWatch()`.
 *
 * The dial itself is NOT drawn here. It is the photograph
 * public/img/dial-face.jpg, sitting behind this overlay.
 */

import { type SunSpan } from "@/lib/studios";

/** Hour on a 24h dial to an angle, 00 at the bottom, 12 at the top. */
const A = (h: number) => (h / 24) * Math.PI * 2 - Math.PI / 2;

const P = (r: number, h: number): [string, string] => [
  (r * Math.cos(A(h))).toFixed(1),
  (r * Math.sin(A(h))).toFixed(1),
];

const arc = (r: number, a: number, b: number) => {
  const p = P(r, a);
  const q = P(r, b);
  return `M${p[0]} ${p[1]}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${q[0]} ${q[1]}`;
};

/** Photo-space pixel to viewBox unit. The dial art is 1000 wide. */
const fx = (x: number) => (x / 1000) * 800 - 400;

/* Pinned to the two cities as they sit in the dial photograph. */
const CHI: [number, number] = [fx(148), fx(508)];
const LDN: [number, number] = [fx(803), fx(446)];

function city(
  c: [number, number],
  name: string,
  time: string,
  dy: number,
) {
  return `<g class="jw" transform="translate(${c[0]} ${c[1]})">
    <circle class="halo" r="26" fill="url(#jg)"/>
    <circle r="17" fill="none" stroke="#E4E8EE" stroke-opacity=".8" stroke-width="1.5"/>
    <rect x="-62" y="${dy - 24}" width="124" height="58" rx="10" fill="rgba(5,8,13,.72)"/>
    <text class="cl" y="${dy - 1}" text-anchor="middle">${name}</text>
    <text class="ct" y="${dy + 24}" text-anchor="middle">${time}</text>
  </g>`;
}

export function watchFaceMarkup(S: SunSpan, chiTime: string, ldnTime: string) {
  let ticks = "";
  for (let i = 0; i < 96; i++) {
    const h = i / 4;
    const big = i % 4 === 0;
    const p = P(490, h);
    const q = P(big ? 466 : 478, h);
    ticks += `<line class="tk" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke-width="${big ? 3 : 1.4}"/>`;
  }

  let nums = "";
  for (let h = 0; h < 24; h += 2) {
    nums += `<text class="num" transform="rotate(${h * 15}) translate(0 -441)" text-anchor="middle" dominant-baseline="middle">${String(h).padStart(2, "0")}</text>`;
  }

  const overlap = S.overlapRuns
    .map(
      (r) =>
        `<path class="seg ov" pathLength="1" d="${arc(415, r[0], r[1])}" stroke="#D8A58C" stroke-opacity=".5" stroke-width="30"/>`,
    )
    .join("");

  return `<defs>
  <linearGradient id="gold" x1="0" y1="-1" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#F5F7FA"/><stop offset=".22" stop-color="#BFC6D0"/><stop offset=".45" stop-color="#5E6774"/><stop offset=".62" stop-color="#E3E8EE"/><stop offset=".8" stop-color="#8A93A1"/><stop offset="1" stop-color="#F0F3F6"/></linearGradient>
  <linearGradient id="hand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#77808D"/><stop offset=".5" stop-color="#F3F6F9"/><stop offset="1" stop-color="#8D96A3"/></linearGradient>
  <radialGradient id="jg"><stop offset="0" stop-color="#9CC0FF" stop-opacity=".9"/><stop offset=".4" stop-color="#3D7BFF" stop-opacity=".45"/><stop offset="1" stop-color="#3D7BFF" stop-opacity="0"/></radialGradient>
  <radialGradient id="pg"><stop offset="0" stop-color="#F2F7FF"/><stop offset=".25" stop-color="#9FC2FF" stop-opacity=".9"/><stop offset="1" stop-color="#9FC2FF" stop-opacity="0"/></radialGradient>
  </defs>
  <g id="cities">${city(CHI, "Chicago", chiTime, 62)}${city(LDN, "London", ldnTime, -74)}
  <path id="tr" d="M${CHI[0]} ${CHI[1]} Q -12 -142 ${LDN[0]} ${LDN[1]}" fill="none"/>
  <circle r="16" fill="url(#pg)"><animateMotion dur="3.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"><mpath href="#tr"/></animateMotion></circle></g>
  <circle r="415" fill="none" stroke="#070A10" stroke-width="30"/>
  <circle r="400" fill="none" stroke="rgba(242,237,230,.18)" stroke-width="1"/>
  <g id="segs"><path class="seg" id="segL" pathLength="1" d="${arc(408, S.london[0], S.london[1])}" stroke="#E4E8EE" stroke-width="9"/><path class="seg" id="segC" pathLength="1" d="${arc(422, S.chicago[0], S.chicago[1])}" stroke="#9FC2FF" stroke-width="9"/>${overlap}</g>
  <g id="bezel"><circle class="ring" pathLength="1" r="465" fill="none" stroke="url(#gold)" stroke-width="70"/><circle r="499" fill="none" stroke="rgba(235,242,255,.55)" stroke-width="2"/><circle r="430" fill="none" stroke="rgba(10,14,20,.7)" stroke-width="3"/><g id="ticks">${ticks}</g>${nums}</g>
  <path d="M0 -432 L-9 -446 L9 -446Z" fill="#E4E8EE"/>
  <g id="gmt"><path d="M-7 70 L7 70 L3 -300 L0 -392 L-3 -300Z" fill="url(#hand)"/><path d="M0 -402 L-13 -370 L13 -370Z" fill="#9FC2FF"/><circle cy="70" r="15" fill="none" stroke="url(#hand)" stroke-width="5"/></g>
  <g id="secH"><line y1="90" y2="-388" stroke="#E4E8EE" stroke-width="2"/><circle cy="-318" r="7" fill="#0B0A0A" stroke="#3D7BFF" stroke-width="2.5"/></g>
  <circle r="20" fill="url(#gold)"/><circle r="6" fill="#1A1F27"/>`;
}
