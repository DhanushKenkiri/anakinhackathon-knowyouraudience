import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-zinc-100 after:absolute after:inset-0 after:-translate-x-full after:animate-pulse after:bg-white/70",
        className,
      )}
    />
  );
}
