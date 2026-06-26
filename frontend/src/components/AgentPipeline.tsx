"use client";
import { motion } from "framer-motion";
import { AlertTriangle, Check, Circle, Loader2 } from "lucide-react";
import type { AgentMeta, AgentStatus, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const roleStyle: Record<Role, { ring: string; text: string; label: string }> = {
  scout: { ring: "border-cyan-500/40", text: "text-cyan-300", label: "Scout" },
  critic: { ring: "border-amber-500/40", text: "text-amber-300", label: "Critic" },
  delivery: { ring: "border-emerald-500/40", text: "text-emerald-300", label: "Delivery" },
  synthesizer: { ring: "border-violet-500/40", text: "text-violet-300", label: "Synthesizer" },
};

function StatusIcon({ status }: { status: AgentStatus }) {
  if (status === "complete") return <Check className="h-4 w-4 text-emerald-400" />;
  if (status === "running") return <Loader2 className="h-4 w-4 animate-spin text-violet-400" />;
  if (status === "error") return <AlertTriangle className="h-4 w-4 text-rose-400" />;
  return <Circle className="h-3 w-3 text-zinc-600" />;
}

const statusLabel: Record<AgentStatus, string> = {
  pending: "Queued",
  running: "Working…",
  complete: "Complete",
  error: "Failed",
};

export function AgentPipeline({
  agents,
  statuses,
}: {
  agents: AgentMeta[];
  statuses: Record<string, AgentStatus>;
}) {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {agents.map((a, i) => {
        const status = statuses[a.id] ?? "pending";
        const rs = roleStyle[a.role];
        return (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-zinc-900/50 p-4 transition-colors",
              status === "running"
                ? "border-violet-600/50 glow-violet"
                : status === "complete"
                  ? "border-emerald-700/40"
                  : status === "error"
                    ? "border-rose-700/40"
                    : "border-zinc-800",
            )}
          >
            {status === "running" && (
              <div className="shimmer pointer-events-none absolute inset-0" aria-hidden />
            )}
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide",
                  rs.ring,
                  rs.text,
                )}
              >
                {rs.label}
              </span>
              <StatusIcon status={status} />
            </div>
            <div className="mt-3 text-sm font-semibold text-zinc-100">
              <span className="mr-1 text-zinc-600">{i + 1}.</span>
              {a.name}
            </div>
            <div className="mt-1 text-xs text-zinc-500">{statusLabel[status]}</div>
          </motion.div>
        );
      })}
    </div>
  );
}
