"use client";
import { cn } from "@/lib/utils";

/** ReactBits-style animated gradient text. */
export function GradientText({
  children,
  className,
  colors = ["#a78bfa", "#22d3ee", "#34d399", "#a78bfa"],
  speed = 6,
}: {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  speed?: number;
}) {
  return (
    <span
      className={cn("inline-block bg-clip-text text-transparent", className)}
      style={{
        backgroundImage: `linear-gradient(90deg, ${colors.join(", ")})`,
        backgroundSize: "200% auto",
        animation: `gradient-move ${speed}s linear infinite`,
      }}
    >
      {children}
    </span>
  );
}
