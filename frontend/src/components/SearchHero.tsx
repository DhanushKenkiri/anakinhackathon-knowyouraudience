"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  FileText,
  Globe2,
  Link2,
  Loader2,
  MessageSquare,
  Play,
  Radio,
  Search,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type InputMode = "url" | "brief";

const EXAMPLES: Array<{ label: string; mode: InputMode; value: string }> = [
  { label: "Linear", mode: "url", value: "https://linear.app" },
  { label: "Cal.com", mode: "url", value: "https://cal.com" },
  {
    label: "Cold email AI",
    mode: "brief",
    value: "An AI workspace that writes personalized outbound emails for B2B sales teams",
  },
];

const AGENTS = [
  { name: "Product", detail: "ICP, pains, keywords", icon: Target },
  { name: "Community", detail: "Reddit, HN, Quora, X", icon: Users },
  { name: "Intent", detail: "Scoring and urgency", icon: Radio },
  { name: "Outreach", detail: "Replies and DMs", icon: MessageSquare },
];

function normalizeInput(value: string, mode: InputMode) {
  const trimmed = value.trim();
  if (mode !== "url" || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function SearchHero({
  onAnalyze,
  busy,
}: {
  onAnalyze: (input: string) => void;
  busy: boolean;
}) {
  const [mode, setMode] = useState<InputMode>("url");
  const [value, setValue] = useState("");

  const normalized = useMemo(() => normalizeInput(value, mode), [mode, value]);
  const canSubmit = normalized.length > 0;

  return (
    <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="soft-shadow rounded-lg border border-zinc-200 bg-white">
        <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
                New audience analysis
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-zinc-500">
                Start with a startup URL or a tight product brief. knowyouraudience.ai returns the GTM
                workspace after the agent run finishes.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live pipeline
            </div>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (canSubmit) onAnalyze(normalized);
          }}
          className="p-5 sm:p-6"
        >
          <div className="grid gap-5">
            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                Source
              </div>
              <div className="grid w-full max-w-sm grid-cols-2 rounded-lg bg-zinc-100 p-1">
                {(
                  [
                    { id: "url", label: "URL", icon: Link2 },
                    { id: "brief", label: "Brief", icon: FileText },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMode(item.id);
                        setValue("");
                      }}
                      className={cn(
                        "focus-ring flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
                        mode === item.id
                          ? "bg-white text-zinc-950 shadow-sm"
                          : "text-zinc-500 hover:text-zinc-900",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="analysis-input"
                className="mb-2 block text-xs font-medium uppercase tracking-wide text-zinc-500"
              >
                {mode === "url" ? "Website" : "Product brief"}
              </label>
              {mode === "url" ? (
                <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-white px-3 shadow-sm transition-colors focus-within:border-zinc-500">
                  <Globe2 className="h-4 w-4 shrink-0 text-zinc-400" />
                  <input
                    id="analysis-input"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    disabled={busy}
                    placeholder="your-startup.com"
                    className="focus-ring h-12 min-w-0 flex-1 bg-transparent text-base text-zinc-950 placeholder:text-zinc-400"
                  />
                </div>
              ) : (
                <textarea
                  id="analysis-input"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  disabled={busy}
                  placeholder="An AI workspace for..."
                  rows={7}
                  className="focus-ring w-full resize-none rounded-lg border border-zinc-300 bg-white p-3 text-base leading-7 text-zinc-950 shadow-sm placeholder:text-zinc-400 focus:border-zinc-500"
                />
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-500">Examples</span>
                {EXAMPLES.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => {
                      setMode(example.mode);
                      setValue(example.value);
                    }}
                    className="focus-ring rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950"
                  >
                    {example.label}
                  </button>
                ))}
              </div>

              <Button type="submit" size="lg" disabled={busy || !canSubmit}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Start analysis
                {!busy && <ArrowRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </form>
      </section>

      <aside className="grid gap-4">
        <section className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">Agent roster</h2>
            <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">
              6 agents
            </span>
          </div>
          <div className="mt-4 grid gap-3">
            {AGENTS.map((agent) => {
              const Icon = agent.icon;
              return (
                <div key={agent.name} className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-zinc-950">{agent.name}</div>
                    <div className="mt-0.5 text-sm text-zinc-500">{agent.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-zinc-950 p-4 text-white shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Search className="h-4 w-4" />
            Output shape
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Intent", "0-100"],
              ["Channels", "4"],
              ["Drafts", "Replies"],
              ["Plan", "10 steps"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-zinc-400">{label}</div>
                <div className="mt-1 text-sm font-semibold">{value}</div>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
