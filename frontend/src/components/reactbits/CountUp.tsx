"use client";
import { useEffect, useRef, useState } from "react";

/** ReactBits-style animated number counter (easeOutCubic). */
export function CountUp({
  to,
  from = 0,
  duration = 1.2,
  decimals = 0,
  suffix = "",
  className,
}: {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const [val, setVal] = useState(from);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(from + (to - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [to, from, duration]);

  return (
    <span className={className}>
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}
