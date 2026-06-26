"use client";
import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { SearchHero } from "@/components/SearchHero";
import { AgentPipeline } from "@/components/AgentPipeline";
import { Dashboard } from "@/components/Dashboard";
import { Button } from "@/components/ui/button";
import { analyzeStream } from "@/lib/api";
import type { AgentMeta, AgentStatus, GTMReport, PipelineEvent } from "@/lib/types";

const DEFAULT_AGENTS: AgentMeta[] = [
  { id: "product", name: "Product Intelligence", role: "scout" },
  { id: "community", name: "Community Discovery", role: "scout" },
  { id: "competitor", name: "Competitor Opportunity", role: "scout" },
  { id: "intent", name: "Buying Intent", role: "critic" },
  { id: "outreach", name: "Outreach Strategy", role: "delivery" },
  { id: "planner", name: "GTM Planner", role: "synthesizer" },
];

type Phase = "idle" | "running" | "done";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [agents, setAgents] = useState<AgentMeta[]>(DEFAULT_AGENTS);
  const [statuses, setStatuses] = useState<Record<string, AgentStatus>>({});
  const [report, setReport] = useState<GTMReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const analyze = useCallback(async (value: string) => {
    setInput(value);
    setPhase("running");
    setReport(null);
    setError(null);
    setStatuses(Object.fromEntries(DEFAULT_AGENTS.map((a) => [a.id, "pending"])));

    const body = /^https?:\/\//i.test(value) ? { url: value } : { description: value };
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      await analyzeStream(
        body,
        (e: PipelineEvent) => {
          if (e.type === "pipeline_start") setAgents(e.agents);
          else if (e.type === "agent_status")
            setStatuses((prev) => ({ ...prev, [e.agent]: e.status }));
          else if (e.type === "report") setReport(e.data);
          else if (e.type === "done") setPhase("done");
          else if (e.type === "error") setError(e.message);
        },
        ctrl.signal,
      );
      setPhase("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatuses((prev) =>
        Object.fromEntries(
          Object.entries(prev).map(([k, v]) => [k, v === "running" ? "error" : v]),
        ),
      );
    }
  }, []);

  const reset = () => {
    abortRef.current?.abort();
    setPhase("idle");
    setReport(null);
    setError(null);
    setStatuses({});
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 aurora" />
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg btn-primary">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Signal<span className="gradient-text">AI</span>
          </span>
        </div>
        {phase !== "idle" && (
          <Button variant="outline" onClick={reset} className="px-3 py-1.5 text-xs">
            New analysis
          </Button>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-24">
        {phase === "idle" ? (
          <div className="flex min-h-[72vh] items-center justify-center">
            <SearchHero onAnalyze={analyze} busy={false} />
          </div>
        ) : (
          <div className="space-y-8 pt-2">
            <div>
              <div className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                {report ? "Analyzed" : "Analyzing"}
              </div>
              <div className="truncate text-lg font-medium text-zinc-100">{input}</div>
            </div>

            <AgentPipeline agents={agents} statuses={statuses} />

            {error && (
              <div className="rounded-xl border border-rose-800/50 bg-rose-950/30 p-4 text-sm text-rose-200">
                {error}
              </div>
            )}

            {report && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Dashboard report={report} />
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
