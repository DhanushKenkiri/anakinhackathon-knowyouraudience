"use client";
import { motion } from "framer-motion";

export function ScoreRing({
  score,
  size = 132,
  label = "GTM Score",
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, Math.round(score)));
  const offset = c - (pct / 100) * c;
  const color = pct >= 75 ? "#34d399" : pct >= 50 ? "#818cf8" : pct >= 25 ? "#fbbf24" : "#f87171";
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#27272a" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-zinc-50">{pct}</span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</span>
      </div>
    </div>
  );
}
