"use client";
import { cn } from "@/lib/utils";

/** ReactBits-style shimmering text. */
export function ShinyText({
  text,
  className,
  speed = 4,
}: {
  text: string;
  className?: string;
  speed?: number;
}) {
  return (
    <span className={cn("shiny-text", className)} style={{ animationDuration: `${speed}s` }}>
      {text}
    </span>
  );
}
