"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Gauge,
  MessagesSquare,
  Rocket,
  Swords,
  Target,
  Users,
} from "lucide-react";
import type { GTMReport, ScoredDiscussion } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "./ScoreRing";
import { cn } from "@/lib/utils";

const TABS = [
  "Overview",
  "ICP",
  "Pain Points",
  "Communities",
  "Buying Intent",
  "Competitors",
  "Replies",
  "Action Plan",
] as const;
type Tab = (typeof TABS)[number];

const sourceMeta: Record<string, { label: string; color: string }> = {
  reddit: { label: "Reddit", color: "text-orange-400" },
  x: { label: "X", color: "text-zinc-200" },
  quora: { label: "Quora", color: "text-red-400" },
  hackernews: { label: "Hacker News", color: "text-amber-400" },
};

function intentColor(score: number) {
  return score >= 75
    ? "text-emerald-400"
    : score >= 50
      ? "text-violet-300"
      : score >= 25
        ? "text-amber-300"
        : "text-zinc-400";
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="inline-flex items-center gap-1 rounded-md border border-zinc-700/70 px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-100"
    >
      {done ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="grid gap-4"
    >
      {children}
    </motion.div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <Badge className="border-zinc-700/60 bg-zinc-800/40">{children}</Badge>;
}

export function Dashboard({ report }: { report: GTMReport }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const { product, communities, intent, competitors, outreach, plan } = report;
  const scored = [...intent.scored].sort((a, b) => b.intent_score - a.intent_score);

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* tab bar */}
      <div className="sticky top-0 z-10 -mx-2 mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-1.5 backdrop-blur">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
              tab === t ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:text-zinc-200",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <Section>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="flex flex-col items-center justify-center gap-3 py-8">
              <ScoreRing score={plan.gtm_score} />
              <p className="px-6 text-center text-sm text-zinc-400">{product.product_summary}</p>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="h-4 w-4 text-violet-400" /> GTM Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-zinc-300">
                <p>{plan.summary}</p>
                <div className="rounded-xl border border-violet-700/30 bg-violet-950/20 p-4">
                  <div className="mb-1 text-xs uppercase tracking-wide text-violet-300">
                    Fastest acquisition path
                  </div>
                  <p className="text-zinc-200">{plan.fastest_acquisition_path}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Discussions", value: scored.length },
                    { label: "Outreach drafts", value: outreach.suggestions.length },
                    { label: "Competitor gaps", value: competitors.opportunities.length },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 py-4">
                      <div className="text-2xl font-bold text-zinc-50">{s.value}</div>
                      <div className="text-xs text-zinc-500">{s.label}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-cyan-400" /> Top recommended actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {plan.recommended_actions.map((a, i) => (
                <div key={i} className="flex gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-sm text-zinc-300">
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  <span>{a}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </Section>
      )}

      {tab === "ICP" && (
        <Section>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-violet-400" /> Product &amp; Value
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-zinc-300">
                <p>{product.product_summary}</p>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
                  <div className="text-xs uppercase tracking-wide text-zinc-500">Value proposition</div>
                  <p className="mt-1 text-zinc-200">{product.value_proposition}</p>
                </div>
                <div>
                  <div className="mb-1.5 text-xs uppercase tracking-wide text-zinc-500">Industries</div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.industries.map((x) => (
                      <Chip key={x}>{x}</Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-xs uppercase tracking-wide text-zinc-500">Keywords</div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.keywords.map((x) => (
                      <Chip key={x}>{x}</Chip>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-cyan-400" /> Customer personas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {product.customer_personas.map((p, i) => (
                  <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-100">{p.name}</span>
                      <Badge>{p.role}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{p.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </Section>
      )}

      {tab === "Pain Points" && (
        <Section>
          <div className="grid gap-3 sm:grid-cols-2">
            {product.pain_points.map((p, i) => (
              <Card key={i}>
                <CardContent className="flex gap-3 p-4 text-sm text-zinc-300">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <span>{p}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {tab === "Communities" && (
        <Section>
          <div className="grid gap-3">
            {communities.discussions.map((d, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="mb-1 flex items-center gap-2 text-xs">
                    <span className={cn("font-medium", sourceMeta[d.source]?.color)}>
                      {sourceMeta[d.source]?.label ?? d.source}
                    </span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">{d.community}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-100">{d.post_title}</p>
                    <a href={d.url} target="_blank" rel="noreferrer" className="shrink-0 text-zinc-500 hover:text-violet-300">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{d.why_relevant}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {tab === "Buying Intent" && (
        <Section>
          <div className="grid gap-3">
            {scored.map((d: ScoredDiscussion, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2 text-xs">
                        <span className={cn("font-medium", sourceMeta[d.source]?.color)}>
                          {sourceMeta[d.source]?.label ?? d.source}
                        </span>
                        <span className="text-zinc-600">·</span>
                        <span className="truncate text-zinc-500">{d.community}</span>
                      </div>
                      <p className="text-sm font-medium text-zinc-100">{d.post_title}</p>
                      <p className="mt-1 text-xs text-zinc-500">{d.rationale}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className={cn("text-2xl font-bold", intentColor(d.intent_score))}>
                        {d.intent_score}
                      </div>
                      <div className="text-[10px] uppercase tracking-wide text-zinc-600">intent</div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                    {(
                      [
                        ["Urgency", d.urgency],
                        ["Freshness", d.freshness],
                        ["Engagement", d.engagement],
                        ["Wants fix", d.likelihood_wants_solution],
                      ] as const
                    ).map(([label, v]) => (
                      <div key={label}>
                        <div className="mb-1 flex justify-between text-[10px] text-zinc-500">
                          <span>{label}</span>
                          <span>{v}</span>
                        </div>
                        <Progress value={v} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {tab === "Competitors" && (
        <Section>
          <div className="grid gap-3 sm:grid-cols-2">
            {competitors.opportunities.map((o, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="mb-1 flex items-center gap-2">
                    <Swords className="h-4 w-4 text-rose-400" />
                    <span className="text-sm font-semibold text-zinc-100">vs {o.competitor}</span>
                  </div>
                  <p className="text-sm text-zinc-300">{o.discussion_title}</p>
                  <p className="mt-1 text-xs text-zinc-500">{o.why_opportunity}</p>
                  {o.url && (
                    <a href={o.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200">
                      View discussion <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {tab === "Replies" && (
        <Section>
          <div className="grid gap-4">
            {outreach.suggestions.map((s, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessagesSquare className="h-4 w-4 text-emerald-400" /> {s.post_title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["Reddit reply", s.reddit_reply],
                      ["X reply", s.x_reply],
                      ["Cold DM", s.cold_dm],
                      ["Follow-up", s.follow_up],
                    ] as const
                  ).map(([label, text]) => (
                    <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wide text-zinc-500">{label}</span>
                        <CopyButton text={text} />
                      </div>
                      <p className="whitespace-pre-wrap text-sm text-zinc-300">{text}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {tab === "Action Plan" && (
        <Section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-violet-400" /> First 10 things to do tomorrow
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {plan.first_10_actions.map((a, i) => (
                <div key={i} className="flex gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-sm text-zinc-300">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full btn-primary text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{a}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </Section>
      )}
    </div>
  );
}
