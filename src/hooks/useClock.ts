"use client";

import { useEffect, useState } from "react";

/**
 * A shared ticking clock.
 *
 * Returns null on the first render so the server and client markup agree;
 * every consumer renders a placeholder until the first client tick. This
 * avoids a hydration mismatch on a page whose whole premise is live time.
 */
export function useClock(intervalMs = 10_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
