"use client";

import { CountUp } from "@/components/reactbits/CountUp";

function scoreColor(score: number) {
  if (score >= 75) return "#059669";
  if (score >= 50) return "#2563eb";
  if (score >= 25) return "#d97706";
  return "#dc2626";
}

export function ScoreRing({
  score,
  size = 116,
  label = "GTM score",
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, Math.round(score)));
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e4e7ec"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="score-arc"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={scoreColor(pct)}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <CountUp to={pct} duration={0.9} className="tabular text-3xl font-semibold text-zinc-950" />
        <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
          {label}
        </span>
      </div>
    </div>
  );
}
