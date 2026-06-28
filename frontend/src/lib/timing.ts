"use client";
import { useEffect, useState } from "react";

/** Re-renders every `interval` ms while `active` so live timers tick. */
export function useNow(active: boolean, interval = 100): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [active, interval]);
  return now;
}

/** "12.3s" or "1m 05s". */
export function fmtDuration(ms: number): string {
  const safe = ms < 0 ? 0 : ms;
  const s = safe / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${m}m ${rem.toString().padStart(2, "0")}s`;
}

export type Timing = { start: number; end?: number };
