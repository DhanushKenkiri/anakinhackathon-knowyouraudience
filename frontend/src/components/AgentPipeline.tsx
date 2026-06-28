"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Check, Circle, Clock, Loader2 } from "lucide-react";
import type { AgentMeta, AgentStatus, Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { fmtDuration, useNow, type Timing } from "@/lib/timing";

const roleMeta: Record<Role, { label: string; className: string }> = {
  scout: { label: "Scout", className: "bg-blue-50 text-blue-700 ring-blue-200" },
  critic: { label: "Critic", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  delivery: { label: "Delivery", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  synthesizer: { label: "Planner", className: "bg-violet-50 text-violet-700 ring-violet-200" },
};

const statusMeta: Record<AgentStatus, { label: string; className: string }> = {
  pending: { label: "Queued", className: "text-zinc-500" },
  running: { label: "Running", className: "text-blue-700" },
  complete: { label: "Complete", className: "text-emerald-700" },
  error: { label: "Failed", className: "text-rose-700" },
};

const EXPECTED_MS = 60_000;

function StatusIcon({ status }: { status: AgentStatus }) {
  if (status === "complete") return <Check className="h-4 w-4 text-emerald-600" />;
  if (status === "running") return <Loader2 className="h-4 w-4 animate-spin text-blue-600" />;
  if (status === "error") return <AlertTriangle className="h-4 w-4 text-rose-600" />;
  return <Circle className="h-3.5 w-3.5 text-zinc-300" />;
}

export function AgentPipeline({
  agents,
  statuses,
  timings,
  startedAt,
  finishedAt,
  running,
}: {
  agents: AgentMeta[];
  statuses: Record<string, AgentStatus>;
  timings: Record<string, Timing>;
  startedAt: number | null;
  finishedAt: number | null;
  running: boolean;
}) {
  const now = useNow(running);
  const done = agents.filter((agent) => statuses[agent.id] === "complete").length;
  const total = Math.max(agents.length, 1);
  const completionPct = Math.round((done / total) * 100);
  const totalMs = startedAt ? (finishedAt ?? now) - startedAt : 0;
  const hintedPct = Math.min(96, Math.round((totalMs / EXPECTED_MS) * 100));
  const barWidth = finishedAt ? 100 : Math.max(completionPct, hintedPct);

  return (
    <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-zinc-100 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">Pipeline</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {finishedAt ? "Run complete" : running ? "Agents are working" : "Waiting"}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950">
            <Clock className="h-4 w-4 text-zinc-400" />
            <span className="tabular">{fmtDuration(totalMs)}</span>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
            <span>{done} complete</span>
            <span>{completionPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
            <motion.div
              className="h-full rounded-full bg-zinc-950"
              animate={{ width: `${barWidth}%` }}
              transition={{ ease: "easeOut", duration: 0.45 }}
            />
          </div>
        </div>
      </div>

      <div className="divide-y divide-zinc-100">
        {agents.map((agent, index) => {
          const status = statuses[agent.id] ?? "pending";
          const timing = timings[agent.id];
          const elapsed = timing ? (timing.end ?? now) - timing.start : 0;

          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className={cn(
                "grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3",
                status === "running" && "bg-blue-50/55",
                status === "error" && "bg-rose-50/60",
              )}
            >
              <div className="flex items-center justify-center">
                <StatusIcon status={status} />
              </div>

              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium text-zinc-950">{agent.name}</span>
                  <span
                    className={cn(
                      "hidden rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset sm:inline-flex",
                      roleMeta[agent.role].className,
                    )}
                  >
                    {roleMeta[agent.role].label}
                  </span>
                </div>
                <div className={cn("mt-0.5 text-xs font-medium", statusMeta[status].className)}>
                  {statusMeta[status].label}
                </div>
              </div>

              <div className="tabular text-xs font-medium text-zinc-500">
                {timing ? fmtDuration(elapsed) : `0${index + 1}`}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
