/**
 * AVORRIA — the world field.
 *
 * One live particle system that sits behind the whole upper page. It
 * opens as the North Atlantic — Chicago and London joined by a line of
 * light — then rebuilds itself into each capability as you scroll.
 *
 * Shapes, in order:
 *   0  the two cities and the signal arc
 *   1  a browser  — web platforms
 *   2  a network  — AI systems
 *   3  a surface  — growth
 *   4  an orbit   — ecosystems
 *
 * SHARPNESS
 * Points are drawn as hard-edged discs. The reference implementation
 * used a squared smoothstep falloff, which makes every particle a soft
 * glow — pretty, but it is blur by another name and it is what makes
 * fields like this read as mush at high density. Here the edge is
 * resolved with fwidth() so each dot gets exactly one pixel of
 * antialiasing and no more: crisp at any density, at any DPR.
 */

import * as THREE from "three";
import { RENDERER_SETTINGS, clamp, crispDpr, lerp } from "@/lib/sharp";
import { STUDIOS, sunPosition } from "@/lib/studios";

/* ------------------------------------------------------------------ */
/* Projection — a Mercator strip framed on the North Atlantic          */
/* ------------------------------------------------------------------ */

const MERC = {
  /** World units per degree of longitude. */
  k: 4.7 / 87.5,
  /** Longitude placed at x = 0. */
  lon0: -43.88,
};

const mercY = (latDeg: number) =>
  Math.log(Math.tan(Math.PI / 4 + (latDeg * Math.PI) / 360));

/** Scale for the vertical axis, so the projection stays conformal. */
const MERC_KM = (MERC.k * 180) / Math.PI;
/** Mercator y placed at z = 0 — midway between the two studios. */
const MERC_Y0 = (mercY(STUDIOS.chi.lat) + mercY(STUDIOS.ldn.lat)) / 2;

export const projectLon = (lon: number) => MERC.k * (lon - MERC.lon0);
export const projectLat = (lat: number) => -MERC_KM * (mercY(lat) - MERC_Y0);

/** Inverse, for the coordinate readout under the loupe. */
export function unproject(gx: number, gz: number): [number, number] {
  const lon = gx / MERC.k + MERC.lon0;
  const lat = (Math.atan(Math.sinh(-gz / MERC_KM + MERC_Y0)) * 180) / Math.PI;
  return [lon, lat];
}

/* ------------------------------------------------------------------ */

export interface WorldFieldHandles {
  update(state: {
    /** 0..4, the shape being shown (fractional = mid-morph). */
    morph: number;
    /** Overall opacity of the field. */
    opacity: number;
    /** Opacity of the engraved world plate. */
    plateOpacity: number;
    /** Group offset, so the field can sit beside copy. */
    offsetX: number;
    offsetY: number;
    /** 0 -> 1 entrance: points fly in from their scatter positions. */
    intro: number;
    /** Camera distance; the prototype pulls in to 6.2 over the brief. */
    cameraZ: number;
    elapsed: number;
    /** Lerped pointer in clip space, as the prototype's state.mx/my. */
    pointer: { x: number; y: number; active: boolean };
  }): void;
  /** Screen position of a studio, for the DOM labels. */
  projectStudio(index: number): { x: number; y: number };
  /** Screen position of the plate's centre, for the hero ring. */
  projectOrigin(): { x: number; y: number };
  /** Where the pointer meets the map plane, in lon/lat. Null if off-map. */
  pointerLonLat(): [number, number] | null;
  resize(width: number, height: number): void;
  dispose(): void;
}

const YO = 1.12; // the plate's height in the scene
const CX = 2.35; // how far each city cluster sits from centre

export async function createWorldField(
  canvas: HTMLCanvasElement,
  opts: { reducedMotion: boolean; landUrl?: string },
): Promise<WorldFieldHandles | null> {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, ...RENDERER_SETTINGS });
  } catch {
    return null;
  }

  const dpr = crispDpr(2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.z = 7;

  /* ---- deterministic RNG, so the field is identical every load ---- */
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => {
    let u = 0;
    while (!u) u = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * rnd());
  };

  const COUNT = window.innerWidth < 760 ? 7000 : 13000;
  const TINT_FROM = Math.floor(COUNT * 0.85); // the last slice is accent-coloured

  const alloc = () => new Float32Array(COUNT * 3);
  const P0 = alloc();
  const P1 = alloc();
  const P2 = alloc();
  const P3 = alloc();
  const P4 = alloc();
  const PS = alloc(); // scatter, used for the intro and the morph bulge
  const ATTR = new Float32Array(COUNT * 4);

  const put = (arr: Float32Array, i: number, x: number, y: number, z: number) => {
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  };

  /* ---- shape 0: the two cities ---- */
  const GZ_CHI = projectLat(STUDIOS.chi.lat);
  const GZ_LDN = projectLat(STUDIOS.ldn.lat);

  /** How wide a city cluster is drawn, in world units. This is the
      prototype's 0.6: a narrower cluster was tried and it collapses
      Chicago's street grid into a blob, which is the whole point of
      drawing the grid. */
  const CITY_R = 0.6;

  const placeCity = (
    arr: Float32Array,
    i: number,
    cx: number,
    gzOffset: number,
    gx: number,
    gy: number,
    gz: number,
  ) => {
    const x = gx * CITY_R;
    const z = gz * CITY_R + gzOffset;
    put(arr, i, cx + x, YO + gy * 0.8 - z * 0.5, z * 0.8);
  };

  // A few tall structures per city, so the clusters read as places.
  const towersChi: Array<[number, number, number]> = [
    [0.05, 0, 0.55],
    [-0.12, 0.08, 0.42],
    [0.2, -0.12, 0.36],
    [-0.05, -0.2, 0.3],
    [0.3, 0.15, 0.26],
    [-0.3, -0.05, 0.22],
    [0.12, 0.3, 0.2],
  ];
  const towersLdn: Array<[number, number, number]> = [
    [0.35, -0.05, 0.34],
    [0.45, 0.05, 0.26],
    [0.28, 0.08, 0.22],
    [-0.45, 0.12, 0.18],
  ];

  /* ---- segment sampler, used by the wireframe shapes ---- */
  type Seg = [number, number, number, number, number, number];
  const sampler = (segs: Seg[]) => {
    let total = 0;
    const cum = segs.map((s) => {
      total += Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) || 0.001;
      return total;
    });
    return (): [number, number, number] => {
      const r = rnd() * total;
      let lo = 0;
      let hi = cum.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((cum[mid] as number) < r) lo = mid + 1;
        else hi = mid;
      }
      const s = segs[lo] as Seg;
      const t = rnd();
      return [
        lerp(s[0], s[3], t),
        lerp(s[1], s[4], t),
        lerp(s[2], s[5], t),
      ];
    };
  };

  const rect = (x1: number, y1: number, x2: number, y2: number, z: number): Seg[] => [
    [x1, y1, z, x2, y1, z],
    [x2, y1, z, x2, y2, z],
    [x2, y2, z, x1, y2, z],
    [x1, y2, z, x1, y1, z],
  ];
  const hline = (x1: number, x2: number, y: number, z: number): Seg[] => [
    [x1, y, z, x2, y, z],
  ];
  const circle = (x: number, y: number, r: number, z: number, n = 14): Seg[] => {
    const o: Seg[] = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.2832;
      const b = ((k + 1) / n) * 6.2832;
      o.push([
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        z,
        x + Math.cos(b) * r,
        y + Math.sin(b) * r,
        z,
      ]);
    }
    return o;
  };

  /* ---- shape 1: a browser ---- */
  const browserMain: Seg[] = [
    ...rect(-2, -1.3, 2, 1.3, 0),
    ...hline(-2, 2, 0.98, 0),
    ...rect(-1.75, 0.08, 0.25, 0.82, 0.35),
    ...hline(-1.6, -0.2, 0.66, 0.35),
    ...hline(-1.6, -0.6, 0.52, 0.35),
    ...hline(-1.6, -0.9, 0.4, 0.35),
    ...rect(0.45, 0.08, 1.8, 0.82, 0.6),
    [0.45, 0.08, 0.6, 1.8, 0.82, 0.6],
    [0.45, 0.82, 0.6, 1.8, 0.08, 0.6],
    ...rect(-1.8, -1.12, -0.68, -0.22, 0.85),
    ...rect(-0.56, -1.12, 0.56, -0.22, 0.85),
    ...rect(0.68, -1.12, 1.8, -0.22, 0.85),
    ...hline(-1.65, -1.1, -0.42, 0.85),
    ...hline(-0.42, 0.2, -0.42, 0.85),
    ...hline(0.82, 1.4, -0.42, 0.85),
  ];
  const browserAccent: Seg[] = [
    ...circle(-1.82, 1.14, 0.045, 0, 8),
    ...circle(-1.67, 1.14, 0.045, 0, 8),
    ...circle(-1.52, 1.14, 0.045, 0, 8),
    ...rect(-1.2, 1.06, 0.9, 1.22, 0),
  ];
  const sampleBrowser = sampler(browserMain);
  const sampleBrowserAccent = sampler(browserAccent);

  /* ---- shape 2: a network ---- */
  const layerX = [-2.1, -0.7, 0.7, 2.1];
  const layerCount = [5, 8, 8, 4];
  const nodes: Array<[number, number, number, number]> = [];
  layerX.forEach((x, l) => {
    const c = layerCount[l] as number;
    for (let j = 0; j < c; j++) {
      const a = (j / c) * 6.2832 + l * 0.4;
      const r = 0.45 + c * 0.09;
      nodes.push([x, Math.sin(a) * r * 0.95, Math.cos(a) * r * 0.55, l]);
    }
  });
  const edges: Seg[] = [];
  nodes.forEach((a) =>
    nodes.forEach((b) => {
      if (b[3] === a[3] + 1) edges.push([a[0], a[1], a[2], b[0], b[1], b[2]]);
    }),
  );
  const sampleEdge = sampler(edges);

  /* ---- shape 3: a growth surface ---- */
  const surfaceY = (u: number, v: number) =>
    -1.05 +
    ((u + 2.4) / 4.8) * 1.9 +
    0.22 * Math.sin(u * 1.7 - v * 1.5) +
    0.08 * Math.sin(u * 4.1 + v * 2.3);

  /* ---- shape 4: an ecosystem ---- */
  const rings: Array<[number, number, number]> = [
    [1.3, 0.35, 0.1],
    [1.85, -0.5, 0.3],
    [2.4, 0.15, -0.45],
  ];
  const rotate = (
    x: number,
    y: number,
    z: number,
    ax: number,
    az: number,
  ): [number, number, number] => {
    let c = Math.cos(ax);
    let s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(az);
    s = Math.sin(az);
    [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  };
  const satellites: Array<[number, number, number]> = [];
  rings.forEach((r, k) => {
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + k;
      satellites.push(
        rotate(Math.cos(a) * r[0], 0, Math.sin(a) * r[0], r[1], r[2]),
      );
    }
  });

  const cityA: [number, number, number] = [-CX, YO - GZ_CHI * 0.5 + 0.06, GZ_CHI * 0.8];
  const cityB: [number, number, number] = [CX, YO - GZ_LDN * 0.5 + 0.06, GZ_LDN * 0.8];

  /* ---- fill the buffers ---- */
  for (let i = 0; i < COUNT; i++) {
    const tinted = i >= TINT_FROM;
    let arcT = -1;

    /* shape 0 */
    if (tinted) {
      // The tinted slice rides the signal arc between the two cities.
      arcT = rnd();
      put(P0, i, gauss() * 0.035, gauss() * 0.035, gauss() * 0.035);
    } else if (i < TINT_FROM * 0.5) {
      const r = rnd();
      let gx: number;
      let gy = 0;
      let gz: number;
      if (r < 0.55) {
        // Chicago's grid is famously rectilinear — so draw it that way.
        const k = Math.floor(rnd() * 13) - 6;
        const t = (rnd() * 2 - 1) * 0.9;
        if (rnd() < 0.5) {
          gx = t;
          gz = k * 0.14;
        } else {
          gx = k * 0.14;
          gz = t;
        }
        if (gx > 0.82) gx = 0.82 - rnd() * 0.1;
      } else if (r < 0.7) {
        // the lakefront
        gz = (rnd() * 2 - 1) * 0.95;
        gx = 0.9 + 0.05 * Math.sin(gz * 7) + gauss() * 0.012;
      } else if (r < 0.9) {
        const tw = towersChi[Math.floor(rnd() * towersChi.length)] as [
          number,
          number,
          number,
        ];
        gx = tw[0] + gauss() * 0.025;
        gz = tw[1] + gauss() * 0.025;
        gy = rnd() * tw[2];
      } else {
        gx = gauss() * 0.45;
        gz = gauss() * 0.45;
      }
      placeCity(P0, i, -CX, GZ_CHI, gx, gy, gz);
    } else {
      const r = rnd();
      let gx: number;
      let gy = 0;
      let gz: number;
      if (r < 0.3) {
        // the river
        const t = rnd() * 2 - 1;
        gx = t * 1.05;
        gz =
          0.26 * Math.sin(t * 3.2) +
          0.08 * Math.sin(t * 7) +
          (rnd() < 0.5 ? -0.05 : 0.05) +
          gauss() * 0.01;
      } else if (r < 0.78) {
        // London's radial sprawl
        let a = rnd() * 6.2832;
        if (rnd() < 0.4) a = Math.round(a / (Math.PI / 8)) * (Math.PI / 8);
        const rr = Math.min(0.95, Math.abs(gauss()) * 0.42);
        gx = Math.cos(a) * rr;
        gz = Math.sin(a) * rr;
      } else if (r < 0.92) {
        // the orbital
        const a = rnd() * 6.2832;
        const rr = 0.88 + gauss() * 0.015;
        gx = Math.cos(a) * rr;
        gz = Math.sin(a) * rr;
      } else {
        const tw = towersLdn[Math.floor(rnd() * towersLdn.length)] as [
          number,
          number,
          number,
        ];
        gx = tw[0] + gauss() * 0.02;
        gz = tw[1] + gauss() * 0.02;
        gy = rnd() * tw[2];
      }
      placeCity(P0, i, CX, GZ_LDN, gx, gy, gz);
    }

    /* shape 1 */
    const b = tinted
      ? sampleBrowserAccent()
      : rnd() < 0.1
        ? ([lerp(0.45, 1.8, rnd()), lerp(0.08, 0.82, rnd()), 0.6] as [
            number,
            number,
            number,
          ])
        : sampleBrowser();
    put(P1, i, b[0] + gauss() * 0.008, b[1] + gauss() * 0.008, b[2]);

    /* shape 2 */
    if (tinted || rnd() < 0.18) {
      const n = nodes[Math.floor(rnd() * nodes.length)] as [
        number,
        number,
        number,
        number,
      ];
      put(P2, i, n[0] + gauss() * 0.05, n[1] + gauss() * 0.05, n[2] + gauss() * 0.05);
    } else {
      const e = sampleEdge();
      put(P2, i, e[0] + gauss() * 0.006, e[1] + gauss() * 0.006, e[2] + gauss() * 0.006);
    }

    /* shape 3 */
    {
      let u: number;
      let v: number;
      if (tinted) {
        u = rnd() * 4.8 - 2.4;
        v = -1.2;
      } else if (rnd() < 0.68) {
        v = (Math.floor(rnd() * 9) / 8) * 2.4 - 1.2;
        u = rnd() * 4.8 - 2.4;
      } else {
        u = (Math.floor(rnd() * 19) / 18) * 4.8 - 2.4;
        v = rnd() * 2.4 - 1.2;
      }
      put(P3, i, u, surfaceY(u, v) - v * 0.35 + (tinted ? 0.02 : 0), v * 0.9);
    }

    /* shape 4 */
    if (tinted) {
      const s = satellites[Math.floor(rnd() * satellites.length)] as [
        number,
        number,
        number,
      ];
      put(P4, i, s[0] + gauss() * 0.06, s[1] + gauss() * 0.06, s[2] + gauss() * 0.06);
    } else if (rnd() < 0.42) {
      const y = rnd() * 2 - 1;
      const rr = Math.sqrt(1 - y * y);
      const a = rnd() * 6.2832;
      const k = rnd() < 0.85 ? 0.78 : rnd() * 0.7;
      put(P4, i, Math.cos(a) * rr * k, y * k, Math.sin(a) * rr * k);
    } else {
      const rg = rings[Math.floor(rnd() * 3)] as [number, number, number];
      const a = rnd() * 6.2832;
      const q = rotate(Math.cos(a) * rg[0], gauss() * 0.01, Math.sin(a) * rg[0], rg[1], rg[2]);
      put(P4, i, q[0], q[1], q[2]);
    }

    /* scatter */
    {
      const y = rnd() * 2 - 1;
      const rr = Math.sqrt(1 - y * y);
      const a = rnd() * 6.2832;
      const k = 5 + rnd() * 7;
      put(PS, i, Math.cos(a) * rr * k, y * k, Math.sin(a) * rr * k - 2);
    }

    ATTR[i * 4] = rnd();
    ATTR[i * 4 + 1] = tinted ? 0.7 + rnd() * 0.9 : Math.pow(rnd(), 2.2) * 1.3;
    ATTR[i * 4 + 2] = tinted ? 1 : rnd() < 0.04 ? 0.6 : 0;
    ATTR[i * 4 + 3] = arcT;
  }

  /* ---- field geometry + material ---- */
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(P0, 3));
  geo.setAttribute("p1", new THREE.BufferAttribute(P1, 3));
  geo.setAttribute("p2", new THREE.BufferAttribute(P2, 3));
  geo.setAttribute("p3", new THREE.BufferAttribute(P3, 3));
  geo.setAttribute("p4", new THREE.BufferAttribute(P4, 3));
  geo.setAttribute("pS", new THREE.BufferAttribute(PS, 3));
  geo.setAttribute("aR", new THREE.BufferAttribute(ATTR, 4));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uIntro: { value: 0 },
    uPix: { value: 2.1 * dpr },
    uOp: { value: 1 },
    uMouse: { value: new THREE.Vector3(99, 99, 99) },
    uA: { value: new THREE.Vector3(...cityA) },
    uB: { value: new THREE.Vector3(...cityB) },
    uInk: { value: new THREE.Color("#e4e8ee") },
    uSignal: { value: new THREE.Color("#9fc2ff") },
    uBrass: { value: new THREE.Color("#f0b89c") },
  };

  const fieldMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uMorph, uIntro, uPix;
      uniform vec3 uMouse, uA, uB;
      attribute vec3 p1, p2, p3, p4, pS;
      attribute vec4 aR;
      varying float vTint, vAlpha, vAccent;

      vec3 shape(float i, vec3 q0) {
        if (i < 0.5) return q0;
        if (i < 1.5) return p1;
        if (i < 2.5) return p2;
        if (i < 3.5) return p3;
        return p4;
      }

      void main() {
        vec3 q0 = position;

        // The tinted slice travels the great-circle arc between studios.
        if (aR.w >= 0.0) {
          float t = fract(aR.w + uTime * 0.045);
          vec3 a = mix(uA, uB, t);
          a.y += sin(t * 3.14159) * 1.05;
          a.z += sin(t * 3.14159) * 0.6;
          q0 = a + position;
        }

        float m = clamp(uMorph, 0.0, 4.0);
        float i = floor(m);
        float f = m - i;
        if (i > 3.5) { i = 3.0; f = 1.0; }

        // Stagger each particle's transition so the shape dissolves
        // and reforms rather than sliding as one rigid body.
        float g = clamp((f - aR.x * 0.35) / 0.65, 0.0, 1.0);
        g = g * g * (3.0 - 2.0 * g);

        vec3 p = mix(shape(i, q0), shape(i + 1.0, q0), g);
        p += normalize(pS + vec3(0.001)) * sin(g * 3.14159) * 0.55 * aR.x;

        float w = uTime * 0.55 + aR.x * 6.2832;
        p += vec3(sin(w), cos(w * 1.3), sin(w * 0.7)) * 0.022 * (0.6 + aR.y);

        // The entrance: every point starts at its scatter position and
        // flies to the map as uIntro runs 0 -> 1.
        p = mix(pS, p, uIntro);

        // Pointer pushes the field aside.
        vec3 d = p - uMouse;
        float dl = length(d);
        p += normalize(d + vec3(0.0001)) * smoothstep(1.25, 0.0, dl) * 0.42;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPix * (0.55 + aR.y) * (7.0 / -mv.z);

        vTint = aR.z;
        vAccent = step(0.86, aR.x) * step(0.99, aR.z);
        vAlpha = (0.38 + 0.5 * aR.y) * (0.25 + 0.75 * uIntro)
          + smoothstep(0.9, 0.0, dl) * 0.35;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSignal, uBrass;
      uniform float uOp;
      varying float vTint, vAlpha, vAccent;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);

        /* The prototype's own falloff. A hard-edged disc was tried and
           it reads as a coarser, brighter field than the approved
           design; this squared smoothstep is what gives the map its
           fine grain at 2.1 px sprites. */
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        float alpha = a * a;

        vec3 col = mix(mix(uInk, uSignal, vTint), uBrass, vAccent);
        gl_FragColor = vec4(col, alpha * vAlpha * uOp * (1.0 + vAccent * 0.4));
      }
    `,
  });

  const points = new THREE.Points(geo, fieldMat);
  scene.add(points);

  /* ---- the engraved plate: the land raster + a graticule ---- */
  const plateUniforms = {
    uPix: uniforms.uPix,
    uTime: uniforms.uTime,
    uMouse: uniforms.uMouse,
    uOp: { value: 0 },
    uFade: { value: 1 },
    uDecl: { value: 0 },
    uSub: { value: 0 },
    uDay: { value: new THREE.Color("#dce6f5") },
    uNight: { value: new THREE.Color("#3a475c") },
    uEdge: { value: new THREE.Color("#7fb2ff") },
  };

  const plateMat = new THREE.ShaderMaterial({
    uniforms: plateUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uPix, uFade, uDecl, uSub;
      uniform vec3 uMouse;
      attribute vec2 aLL;   // longitude, latitude in radians
      attribute vec2 aKind; // x: 0 = land, 1 = graticule. y: random
      varying float vBright, vDay, vTwilight;

      void main() {
        vec3 p = position;

        // Solar elevation at this point, from the real subsolar position.
        float cz = sin(aLL.y) * sin(uDecl)
                 + cos(aLL.y) * cos(uDecl) * cos(aLL.x - uSub);
        vDay = smoothstep(-0.08, 0.2, cz);
        vTwilight = exp(-pow(cz / 0.06, 2.0));

        // Scatter outward as the field morphs away from the world.
        float f = clamp((uFade - aKind.y * 0.4) / 0.6, 0.0, 1.0);
        f = f * f;
        p += vec3(sin(aKind.y * 91.0), cos(aKind.y * 57.0) + 0.6, sin(aKind.y * 33.0)) * f * 2.6;

        float dl = length(p - uMouse);
        float lift = smoothstep(0.85, 0.0, dl);
        p.y += lift * 0.07;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPix * (aKind.x > 0.5 ? 0.42 : 0.9 + lift * 0.35) * (7.0 / -mv.z);

        vBright = (aKind.x > 0.5
          ? 0.2
          : mix(0.42, 1.25, vDay) + vTwilight * 0.6 + lift * 0.6) * (1.0 - f);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDay, uNight, uEdge;
      uniform float uOp;
      varying float vBright, vDay, vTwilight;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        /* A plateau to 0.15 rather than a point: the plate reads as
           engraved rather than as a cloud of soft dots. */
        float alpha = smoothstep(0.5, 0.15, d);

        vec3 col = mix(mix(uNight, uDay, vDay), uEdge, clamp(vTwilight * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha * vBright * uOp);
      }
    `,
  });

  /* Load the land raster, then build the plate. The field renders without
     it in the meantime, so a slow network never blocks first paint. */
  let plate: THREE.Points | null = null;

  async function buildPlate() {
    /* The approved design draws a filled-landmass raster, not a
       coastline outline — that is what gives the plate its lattice.
       scripts/extract-land.mjs lifts it from the prototype verbatim.
       Int16LE pairs, lon x 10 then lat x 10. */
    const url = opts.landUrl ?? "/data/land.bin";
    let coast: Int16Array;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      coast = new Int16Array(await res.arrayBuffer());
    } catch {
      coast = new Int16Array(0);
    }

    const landCount = Math.floor(coast.length / 2);

    // Graticule: meridians every 15deg, parallels every 10deg, across
    // the slice of the world this projection actually shows.
    const grat: number[] = [];
    for (let lon = -135; lon <= 45; lon += 15)
      for (let lat = 14; lat <= 72; lat += 0.55) grat.push(lon, lat);
    for (let lat = 20; lat <= 70; lat += 10)
      for (let lon = -138; lon <= 52; lon += 0.75) grat.push(lon, lat);

    const total = landCount + grat.length / 2;
    const pos = new Float32Array(total * 3);
    const ll = new Float32Array(total * 2);
    const kind = new Float32Array(total * 2);

    let n = 0;
    const emit = (lon: number, lat: number, isGrat: number) => {
      // Skip anything outside the framed strip; the camera never sees it
      // and the points would only cost fill rate.
      if (lon < -142 || lon > 56 || lat < 10 || lat > 76) return;
      const gx = projectLon(lon);
      const gz = projectLat(lat);
      pos[n * 3] = gx;
      pos[n * 3 + 1] = YO - gz * 0.5;
      pos[n * 3 + 2] = gz * 0.8;
      ll[n * 2] = (lon * Math.PI) / 180;
      ll[n * 2 + 1] = (lat * Math.PI) / 180;
      kind[n * 2] = isGrat;
      kind[n * 2 + 1] = rnd();
      n++;
    };

    for (let i = 0; i < landCount; i++) {
      emit((coast[i * 2] as number) / 10, (coast[i * 2 + 1] as number) / 10, 0);
    }
    for (let i = 0; i < grat.length / 2; i++) {
      emit(grat[i * 2] as number, grat[i * 2 + 1] as number, 1);
    }

    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos.subarray(0, n * 3), 3));
    pg.setAttribute("aLL", new THREE.BufferAttribute(ll.subarray(0, n * 2), 2));
    pg.setAttribute("aKind", new THREE.BufferAttribute(kind.subarray(0, n * 2), 2));

    plate = new THREE.Points(pg, plateMat);
    plate.renderOrder = -1;
    points.add(plate);
  }

  await buildPlate();

  /* ---- pointer picking against the map plane ---- */
  const raycaster = new THREE.Raycaster();
  const mapPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
    new THREE.Vector3(0, 0.8, 0.5).normalize(),
    new THREE.Vector3(0, YO, 0),
  );
  const hit = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  const invMatrix = new THREE.Matrix4();
  const localRay = new THREE.Ray();
  let hasHit = false;

  const studioPoints = [
    new THREE.Vector3(-CX, YO - GZ_CHI * 0.5, GZ_CHI * 0.8),
    new THREE.Vector3(CX, YO - GZ_LDN * 0.5, GZ_LDN * 0.8),
  ];
  const tmp = new THREE.Vector3();

  let width = 1;
  let height = 1;
  const reduced = opts.reducedMotion;
  let sun = sunPosition(new Date());
  let sunAt = 0;

  function resize(w: number, h: number) {
    width = Math.max(1, w);
    height = Math.max(1, h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function update(state: Parameters<WorldFieldHandles["update"]>[0]) {
    const {
      morph,
      opacity,
      plateOpacity,
      offsetX,
      offsetY,
      intro,
      cameraZ,
      elapsed,
      pointer,
    } = state;

    // Refresh the solar position once a minute; it does not move faster.
    if (elapsed - sunAt > 60) {
      sun = sunPosition(new Date());
      sunAt = elapsed;
    }

    /* Placement is the prototype's, verbatim: the aspect fit, the
       narrow-screen compensation that eases as the shapes arrive, and
       the floor of 0.28 so the field never collapses. */
    const wide = window.innerWidth > 900;
    const scale =
      Math.min(1, camera.aspect / 1.3) *
      (wide ? 1 : 1.12 * lerp(0.78, 1, clamp(morph)));
    points.scale.setScalar(Math.max(0.28, scale));
    points.position.set(offsetX, offsetY, 0);
    points.rotation.y =
      pointer.x * 0.32 +
      (reduced ? 0 : Math.sin(elapsed * 0.12) * 0.12) +
      (morph > 3.2 ? (morph - 3.2) * elapsed * 0.08 : 0);
    points.rotation.x =
      -pointer.y * 0.14 + (morph > 0.5 && morph < 1.5 ? 0.08 : 0);
    camera.position.z = cameraZ;
    points.updateMatrixWorld();

    uniforms.uTime.value = reduced ? 0 : elapsed;
    uniforms.uMorph.value = morph;
    uniforms.uIntro.value = intro;
    uniforms.uOp.value = opacity;

    hasHit = false;
    if (pointer.active) {
      ndc.set(pointer.x, pointer.y);
      raycaster.setFromCamera(ndc, camera);
      invMatrix.copy(points.matrixWorld).invert();
      localRay.copy(raycaster.ray).applyMatrix4(invMatrix);
      if (localRay.intersectPlane(mapPlane, hit)) {
        hasHit = true;
        uniforms.uMouse.value.lerp(hit, 0.25);
      }
    }
    if (!hasHit) uniforms.uMouse.value.set(99, 99, 99);

    plateUniforms.uOp.value = plateOpacity;
    plateUniforms.uFade.value = Math.max(1 - intro, clamp(morph * 1.4));
    plateUniforms.uDecl.value = sun[0];
    plateUniforms.uSub.value = sun[1];

    renderer.render(scene, camera);
  }

  function projectStudio(index: number) {
    const src = studioPoints[index] ?? studioPoints[0];
    tmp.copy(src as THREE.Vector3);
    tmp.y += 0.03;
    tmp.applyMatrix4(points.matrixWorld).project(camera);
    return {
      x: ((tmp.x + 1) / 2) * width,
      y: ((1 - tmp.y) / 2) * height,
    };
  }

  function projectOrigin() {
    tmp.set(0, YO, 0).applyMatrix4(points.matrixWorld).project(camera);
    return {
      x: ((tmp.x + 1) / 2) * width,
      y: ((1 - tmp.y) / 2) * height,
    };
  }

  function pointerLonLat(): [number, number] | null {
    if (!hasHit) return null;
    return unproject(hit.x, hit.z / 0.8);
  }

  function dispose() {
    geo.dispose();
    fieldMat.dispose();
    plateMat.dispose();
    plate?.geometry.dispose();
    renderer.dispose();
  }

  return {
    update,
    resize,
    dispose,
    projectStudio,
    projectOrigin,
    pointerLonLat,
  };
}
