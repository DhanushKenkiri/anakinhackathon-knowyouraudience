"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { Activity, RefreshCw, Radio, Search, Timer } from "lucide-react";
import { AgentPipeline } from "@/components/AgentPipeline";
import { Dashboard } from "@/components/Dashboard";
import { SearchHero } from "@/components/SearchHero";
import { Button } from "@/components/ui/button";
import { analyzeStream } from "@/lib/api";
import type { AgentMeta, AgentStatus, GTMReport, PipelineEvent } from "@/lib/types";
import { fmtDuration, useNow, type Timing } from "@/lib/timing";

const DEFAULT_AGENTS: AgentMeta[] = [
  { id: "product", name: "Product Intelligence", role: "scout" },
  { id: "community", name: "Community Discovery", role: "scout" },
  { id: "competitor", name: "Competitor Opportunity", role: "scout" },
  { id: "intent", name: "Buying Intent", role: "critic" },
  { id: "outreach", name: "Outreach Strategy", role: "delivery" },
  { id: "planner", name: "GTM Planner", role: "synthesizer" },
];

type Phase = "idle" | "running" | "done";

function isUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

function ShellMetric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="min-w-0 border-l border-zinc-200 pl-4 first:border-l-0 first:pl-0">
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-1 truncate text-sm font-semibold text-zinc-950">{value}</div>
    </div>
  );
}

function WaitingPanel() {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950">Report workspace</h2>
          <p className="mt-1 text-sm text-zinc-500">The final GTM report will appear here.</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-zinc-950 text-white">
          <Search className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-5 grid gap-3">
        {["Audience summary", "High-intent discussions", "Outreach drafts", "Action plan"].map(
          (label, index) => (
            <div key={label} className="flex items-center gap-3 rounded-md bg-zinc-50 p-3">
              <div className="h-7 w-7 rounded-md bg-white ring-1 ring-zinc-200" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-zinc-700">{label}</div>
                <div
                  className="mt-2 h-2 rounded-full bg-zinc-200"
                  style={{ width: `${78 - index * 9}%` }}
                />
              </div>
            </div>
          ),
        )}
      </div>
    </section>
  );
}

export default function AppPage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [agents, setAgents] = useState<AgentMeta[]>(DEFAULT_AGENTS);
  const [statuses, setStatuses] = useState<Record<string, AgentStatus>>({});
  const [report, setReport] = useState<GTMReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [timings, setTimings] = useState<Record<string, Timing>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const analyze = useCallback(async (value: string) => {
    setInput(value);
    setPhase("running");
    setAgents(DEFAULT_AGENTS);
    setReport(null);
    setError(null);
    setStatuses(Object.fromEntries(DEFAULT_AGENTS.map((a) => [a.id, "pending"])));
    setTimings({});
    setStartedAt(Date.now());
    setFinishedAt(null);

    const body = isUrl(value) ? { url: value } : { description: value };
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      await analyzeStream(
        body,
        (e: PipelineEvent) => {
          if (ctrl.signal.aborted) return;

          if (e.type === "pipeline_start") {
            setAgents(e.agents);
          } else if (e.type === "agent_status") {
            setStatuses((prev) => ({ ...prev, [e.agent]: e.status }));
            if (e.status === "running") {
              setTimings((prev) => ({ ...prev, [e.agent]: { start: Date.now() } }));
            } else if (e.status === "complete" || e.status === "error") {
              setTimings((prev) => ({
                ...prev,
                [e.agent]: { start: prev[e.agent]?.start ?? Date.now(), end: Date.now() },
              }));
            }
          } else if (e.type === "report") {
            setReport(e.data);
          } else if (e.type === "done") {
            setPhase("done");
            setFinishedAt(Date.now());
          } else if (e.type === "error") {
            setError(e.message);
          }
        },
        ctrl.signal,
      );

      if (!ctrl.signal.aborted) {
        setPhase("done");
        setFinishedAt((finished) => finished ?? Date.now());
      }
    } catch (err) {
      if (ctrl.signal.aborted) return;

      setError(err instanceof Error ? err.message : "Something went wrong");
      setFinishedAt(Date.now());
      setStatuses((prev) =>
        Object.fromEntries(
          Object.entries(prev).map(([key, status]) => [
            key,
            status === "running" ? "error" : status,
          ]),
        ),
      );
      setPhase("done");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
    }
  }, []);

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase("idle");
    setAgents(DEFAULT_AGENTS);
    setReport(null);
    setError(null);
    setStatuses({});
    setTimings({});
    setStartedAt(null);
    setFinishedAt(null);
  };

  const now = useNow(phase === "running");
  const elapsed = startedAt ? (finishedAt ?? now) - startedAt : 0;
  const completeCount = agents.filter((agent) => statuses[agent.id] === "complete").length;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="surface-grid pointer-events-none absolute inset-x-0 top-0 h-[420px]" />

      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/88 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-white">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold leading-none text-zinc-950">
                knowyouraudience.ai
              </div>
              <div className="mt-1 text-xs leading-none text-zinc-500">Audience intelligence</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="focus-ring inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
            >
              Home
            </Link>
            {phase !== "idle" && (
              <Button variant="outline" size="sm" onClick={reset}>
                <RefreshCw className="h-3.5 w-3.5" />
                New analysis
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {phase === "idle" ? (
          <SearchHero onAnalyze={analyze} busy={false} />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Current analysis
                </div>
                <div className="mt-2 line-clamp-3 text-sm font-semibold leading-6 text-zinc-950">
                  {input}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <ShellMetric
                    label="Source"
                    value={isUrl(input) ? "URL crawl" : "Brief"}
                    icon={Search}
                  />
                  <ShellMetric
                    label="Agents"
                    value={`${completeCount}/${agents.length}`}
                    icon={Radio}
                  />
                  <ShellMetric
                    label="Runtime"
                    value={fmtDuration(elapsed)}
                    icon={Timer}
                  />
                  <ShellMetric
                    label="Status"
                    value={report ? "Ready" : error ? "Needs review" : "Running"}
                    icon={Activity}
                  />
                </div>
              </section>

              <AgentPipeline
                agents={agents}
                statuses={statuses}
                timings={timings}
                startedAt={startedAt}
                finishedAt={finishedAt}
                running={phase === "running"}
              />
            </aside>

            <div className="min-w-0 space-y-4">
              {error && (
                <section className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  {error}
                </section>
              )}

              {report ? <Dashboard report={report} /> : <WaitingPanel />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
