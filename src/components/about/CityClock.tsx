"use client";

import { useClock } from "@/hooks/useClock";
import { clockIn, type StudioKey } from "@/lib/studios";

/** The live local time in a city card's caption. */
export default function CityClock({ studio }: { studio: StudioKey }) {
  const now = useClock(30_000);
  return <b>{now ? clockIn(studio, now) : "--:--"}</b>;
}
