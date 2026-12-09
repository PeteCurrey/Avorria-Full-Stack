/**
 * AVORRIA — the two studios, and the maths that keeps them honest.
 *
 * Every clock, status light and watch-hand angle on the site is derived
 * from the live system clock through this module. Nothing is hard-coded,
 * so the "follow the sun" story is always literally true.
 */

export type StudioKey = "chi" | "ldn";

export interface Studio {
  key: StudioKey;
  name: string;
  zone: string;
  lat: number;
  lon: number;
  /** Local studio hours, 24h. */
  opens: number;
  closes: number;
}

export const STUDIOS: Record<StudioKey, Studio> = {
  chi: {
    key: "chi",
    name: "Chicago",
    zone: "America/Chicago",
    lat: 41.88,
    lon: -87.63,
    opens: 9,
    closes: 18,
  },
  ldn: {
    key: "ldn",
    name: "London",
    zone: "Europe/London",
    lat: 51.51,
    lon: -0.13,
    opens: 9,
    closes: 18,
  },
};

export const STUDIO_LIST = [STUDIOS.chi, STUDIOS.ldn];

/* ------------------------------------------------------------------ */
/* Clocks                                                              */
/* ------------------------------------------------------------------ */

const timeFormatters = new Map<string, Intl.DateTimeFormat>();

function timeFormatter(zone: string) {
  let f = timeFormatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: zone,
    });
    timeFormatters.set(zone, f);
  }
  return f;
}

/** "14:05" in the given studio's zone. */
export function clockIn(key: StudioKey, at: Date = new Date()): string {
  return timeFormatter(STUDIOS[key].zone).format(at);
}

/** Local hour as a float, e.g. 14.0833 */
export function hourIn(key: StudioKey, at: Date = new Date()): number {
  const [h, m] = clockIn(key, at).split(":");
  return Number(h) + Number(m) / 60;
}

/** A zone's UTC offset in hours, DST-aware, resolved from the date itself. */
export function offsetHours(zone: string, at: Date = new Date()): number {
  const parts: Record<string, string> = {};
  new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
    .formatToParts(at)
    .forEach((p) => {
      parts[p.type] = p.value;
    });

  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) % 24,
    Number(parts.minute),
    Number(parts.second),
  );

  // Quarter-hour resolution covers every real-world zone offset.
  return Math.round((asUtc - at.getTime()) / 9e5) / 4;
}

export function isOpen(key: StudioKey, at: Date = new Date()): boolean {
  const h = hourIn(key, at);
  const s = STUDIOS[key];
  return h >= s.opens && h < s.closes;
}

export function studioState(key: StudioKey, at: Date = new Date()): string {
  const h = hourIn(key, at);
  const s = STUDIOS[key];
  if (h >= s.opens && h < s.closes) return "In the studio";
  if (h >= s.opens - 2 && h < s.opens) return "Opening soon";
  return "After hours";
}

/** Format a float hour as "09:00". */
export function hhmm(h: number): string {
  const hour = Math.floor(((h % 24) + 24) % 24);
  const min = Math.round((h % 1) * 60);
  return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Follow the sun                                                      */
/* ------------------------------------------------------------------ */

export interface SunSpan {
  /** London studio hours expressed in UK time. */
  london: [number, number];
  /** Chicago studio hours expressed in UK time. */
  chicago: [number, number];
  /** Hours per day both studios are working. */
  overlap: number;
  /** Hours per day at least one studio is working. */
  coverage: number;
  /** Overlap runs, in UK hours, for drawing arcs. */
  overlapRuns: Array<[number, number]>;
  /** Current UK hour as a float. */
  ukNow: number;
}

/**
 * Works out the shared day. The bezel reads UK time, so Chicago's local
 * 9-6 is shifted into UK hours before anything is drawn.
 */
export function sunSpan(at: Date = new Date()): SunSpan {
  const offLdn = offsetHours(STUDIOS.ldn.zone, at);
  const offChi = offsetHours(STUDIOS.chi.zone, at);

  const london: [number, number] = [STUDIOS.ldn.opens, STUDIOS.ldn.closes];
  const chicago: [number, number] = [
    STUDIOS.chi.opens - offChi + offLdn,
    STUDIOS.chi.closes - offChi + offLdn,
  ];

  const within = (h: number, range: [number, number]) =>
    (((h - range[0]) % 24) + 24) % 24 < range[1] - range[0];

  // Sample the day in quarter hours.
  const STEPS = 96;
  let overlapSteps = 0;
  let coverageSteps = 0;
  const overlapIdx: number[] = [];

  for (let s = 0; s < STEPS; s++) {
    const h = s / 4 + 0.125;
    const a = within(h, london);
    const b = within(h, chicago);
    if (a && b) {
      overlapSteps++;
      overlapIdx.push(s);
    }
    if (a || b) coverageSteps++;
  }

  // Collapse adjacent quarter-hours into continuous runs.
  const runs: Array<[number, number]> = [];
  overlapIdx.forEach((s) => {
    const last = runs[runs.length - 1];
    if (last && last[1] === s) last[1] = s + 1;
    else runs.push([s, s + 1]);
  });

  return {
    london,
    chicago,
    overlap: overlapSteps / 4,
    coverage: coverageSteps / 4,
    overlapRuns: runs.map((r) => [r[0] / 4, r[1] / 4] as [number, number]),
    ukNow: hourIn("ldn", at),
  };
}

/** A sentence describing who has the work right now. */
export function handoverLine(at: Date = new Date()): string {
  const span = sunSpan(at);
  const ldnIn = isOpen("ldn", at);
  const chiIn = isOpen("chi", at);

  if (ldnIn && chiIn)
    return "Right now both studios are in, and the work is handing over.";
  if (ldnIn)
    return `Right now London has the brief. Chicago picks it up at ${hhmm(
      span.chicago[0],
    )} UK time.`;
  if (chiIn)
    return "Right now Chicago is carrying the work. London is offline for the night.";
  return "Right now both studios are offline. London opens next.";
}

/* ------------------------------------------------------------------ */
/* Solar position — drives the daylight terminator on the world field  */
/* ------------------------------------------------------------------ */

/** Returns [declination, subsolar longitude] in radians. */
export function sunPosition(at: Date = new Date()): [number, number] {
  const yearStart = Date.UTC(at.getUTCFullYear(), 0, 0);
  const dayOfYear = (at.getTime() - yearStart) / 864e5;
  const declination =
    (-23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365) * Math.PI) / 180;
  const utcHours = at.getUTCHours() + at.getUTCMinutes() / 60;
  const subsolar = (-(utcHours - 12) * 15 * Math.PI) / 180;
  return [declination, subsolar];
}
