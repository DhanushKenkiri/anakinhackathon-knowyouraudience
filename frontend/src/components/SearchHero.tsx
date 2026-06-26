"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXAMPLES = [
  "https://linear.app",
  "An AI tool that writes cold emails for B2B sales teams",
  "https://cal.com",
];

export function SearchHero({
  onAnalyze,
  busy,
}: {
  onAnalyze: (input: string) => void;
  busy: boolean;
}) {
  const [value, setValue] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mx-auto flex w-full max-w-2xl flex-col items-center text-center"
    >
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs text-zinc-400">
        <Sparkles className="h-3.5 w-3.5 text-violet-400" /> Multi-agent GTM intelligence · ADK · Gemini · Nasiko
      </div>
      <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
        Find customers who are <span className="gradient-text">already asking</span> for you
      </h1>
      <p className="mt-4 max-w-xl text-zinc-400">
        Paste your landing page or describe your startup. SignalAI dispatches a team of agents to
        surface the highest-intent conversations across Reddit, X, Quora &amp; Hacker News — and tells
        you exactly what to say.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onAnalyze(value.trim());
        }}
        className="mt-8 w-full"
      >
        <div className="flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2 shadow-2xl transition-colors focus-within:border-violet-600/60">
          <Search className="ml-2 h-5 w-5 shrink-0 text-zinc-500" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={busy}
            placeholder="https://your-startup.com   or   describe your product…"
            className="w-full bg-transparent px-1 py-2 text-zinc-100 outline-none placeholder:text-zinc-600"
          />
          <Button type="submit" disabled={busy || !value.trim()} className="shrink-0 px-5 py-2.5">
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Analyze<span className="hidden sm:inline">&nbsp;Startup</span>
              </>
            )}
          </Button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
        <span>Try:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setValue(ex)}
            className="rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
          >
            {ex.length > 34 ? ex.slice(0, 34) + "…" : ex}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
