"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Gauge,
  ListChecks,
  MessageSquare,
  Rocket,
  Search,
  Swords,
  Target,
  Users,
} from "lucide-react";
import type { Discussion, GTMReport, ScoredDiscussion } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "./ScoreRing";
import { cn } from "@/lib/utils";

const TABS = ["Overview", "ICP", "Discovery", "Intent", "Competitors", "Outreach", "Plan"] as const;
type Tab = (typeof TABS)[number];

const sourceMeta: Record<string, { label: string; className: string }> = {
  reddit: { label: "Reddit", className: "bg-orange-50 text-orange-700 ring-orange-200" },
  x: { label: "X", className: "bg-zinc-100 text-zinc-800 ring-zinc-200" },
  twitter: { label: "X", className: "bg-zinc-100 text-zinc-800 ring-zinc-200" },
  quora: { label: "Quora", className: "bg-red-50 text-red-700 ring-red-200" },
  hackernews: { label: "Hacker News", className: "bg-amber-50 text-amber-800 ring-amber-200" },
  hn: { label: "Hacker News", className: "bg-amber-50 text-amber-800 ring-amber-200" },
};

const tabIcons: Record<Tab, React.ComponentType<{ className?: string }>> = {
  Overview: Gauge,
  ICP: Users,
  Discovery: Search,
  Intent: Target,
  Competitors: Swords,
  Outreach: MessageSquare,
  Plan: ListChecks,
};

function sourceKey(source: string) {
  return source.toLowerCase().replace(/[\s_-]/g, "");
}

function getSource(source: string) {
  return (
    sourceMeta[sourceKey(source)] ?? {
      label: source || "Source",
      className: "bg-zinc-100 text-zinc-700 ring-zinc-200",
    }
  );
}

function intentTone(score: number) {
  if (score >= 75) return "text-emerald-700";
  if (score >= 50) return "text-blue-700";
  if (score >= 25) return "text-amber-700";
  return "text-zinc-600";
}

function Panel({
  title,
  icon: Icon,
  actions,
  children,
  className,
}: {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-lg border border-zinc-200 bg-white shadow-sm", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-zinc-950">
          {Icon && <Icon className="h-4 w-4 shrink-0 text-zinc-500" />}
          <span className="truncate">{title}</span>
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ label }: { label: string }) {
  return <div className="px-4 py-8 text-center text-sm text-zinc-500">{label}</div>;
}

function ChipList({ items }: { items: string[] }) {
  if (!items.length) return <span className="text-sm text-zinc-500">None found</span>;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Badge key={item}>{item}</Badge>
      ))}
    </div>
  );
}

function SourceBadge({ source }: { source: string }) {
  const meta = getSource(source);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}

function DiscussionTitle({ item }: { item: Discussion | ScoredDiscussion }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold leading-6 text-zinc-950">{item.post_title}</div>
        <div className="mt-0.5 text-xs text-zinc-500">{item.community}</div>
      </div>
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          aria-label="Open discussion"
          className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        window.setTimeout(() => setDone(false), 1300);
      }}
      className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950"
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function Metric({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">{value}</div>
      {sub && <div className="mt-1 truncate text-xs text-zinc-500">{sub}</div>}
    </div>
  );
}

function ProgressMetric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-xs text-zinc-500">
        <span>{label}</span>
        <span className="tabular font-medium text-zinc-700">{value}</span>
      </div>
      <Progress value={value} className="h-1.5" />
    </div>
  );
}

export function Dashboard({ report }: { report: GTMReport }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const { product, communities, intent, competitors, outreach, plan } = report;
  const discussions = communities.discussions ?? [];
  const scored = [...(intent.scored ?? [])].sort((a, b) => b.intent_score - a.intent_score);
  const ActiveTabIcon = tabIcons[tab];

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[160px_minmax(0,1fr)]">
          <div className="flex items-center justify-center border-b border-zinc-100 bg-zinc-50 p-5 lg:border-b-0 lg:border-r">
            <ScoreRing score={plan.gtm_score} />
          </div>
          <div className="min-w-0 p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                  <Rocket className="h-3.5 w-3.5" />
                  GTM report
                </div>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
                  {product.value_proposition || "Audience intelligence report"}
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-600">{plan.summary}</p>
              </div>
              <div className="grid min-w-[260px] grid-cols-3 gap-2">
                <Metric label="Signals" value={scored.length} />
                <Metric label="Drafts" value={outreach.suggestions.length} />
                <Metric label="Gaps" value={competitors.opportunities.length} />
              </div>
            </div>
            <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <div className="text-xs font-medium uppercase tracking-wide text-blue-700">
                Fastest acquisition path
              </div>
              <p className="mt-1 text-sm leading-6 text-blue-950">{plan.fastest_acquisition_path}</p>
            </div>
          </div>
        </div>
      </section>

      <nav className="sticky top-14 z-20 -mx-1 overflow-x-auto border-b border-zinc-200 bg-[#f5f7fa]/92 px-1 py-2 backdrop-blur">
        <div className="flex min-w-max gap-1">
          {TABS.map((item) => {
            const Icon = tabIcons[item];
            const active = item === tab;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={cn(
                  "focus-ring inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:bg-white hover:text-zinc-950",
                )}
              >
                <Icon className="h-4 w-4" />
                {item}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
        <ActiveTabIcon className="h-3.5 w-3.5" />
        {tab}
      </div>

      {tab === "Overview" && (
        <div className="grid gap-4">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Panel title="Recommended actions" icon={Target}>
              <div className="divide-y divide-zinc-100">
                {plan.recommended_actions.map((action, index) => (
                  <div key={`${action}-${index}`} className="flex gap-3 px-4 py-3 text-sm">
                    <span className="tabular mt-0.5 text-xs font-semibold text-zinc-400">
                      {(index + 1).toString().padStart(2, "0")}
                    </span>
                    <p className="leading-6 text-zinc-700">{action}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Snapshot" icon={Gauge}>
              <div className="grid gap-3 p-4">
                <Metric label="Personas" value={product.customer_personas.length} />
                <Metric label="Communities" value={plan.top_communities.length || discussions.length} />
                <Metric label="Highest intent" value={scored[0]?.intent_score ?? 0} sub={scored[0]?.community} />
              </div>
            </Panel>
          </div>

          <Panel title="Priority map" icon={Search}>
            <div className="grid gap-0 divide-y divide-zinc-100 md:grid-cols-3 md:divide-x md:divide-y-0">
              {[
                ["Communities", plan.top_communities],
                ["Discussions", plan.top_discussions],
                ["Buying intent", plan.highest_buying_intent],
              ].map(([label, items]) => (
                <div key={label as string} className="p-4">
                  <div className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
                    {label as string}
                  </div>
                  <div className="grid gap-2">
                    {(items as string[]).length ? (
                      (items as string[]).map((item, index) => (
                        <div key={`${item}-${index}`} className="text-sm leading-6 text-zinc-700">
                          {item}
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-zinc-500">No entries returned</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === "ICP" && (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Panel title="Product read" icon={Gauge}>
            <div className="grid gap-5 p-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Summary
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-700">{product.product_summary}</p>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Industries
                </div>
                <div className="mt-2">
                  <ChipList items={product.industries} />
                </div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Keywords
                </div>
                <div className="mt-2">
                  <ChipList items={product.keywords} />
                </div>
              </div>
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Pain points
                </div>
                <div className="mt-3 grid gap-2">
                  {product.pain_points.map((pain, index) => (
                    <div key={`${pain}-${index}`} className="flex gap-2 text-sm leading-6 text-zinc-700">
                      <Flame className="mt-1 h-4 w-4 shrink-0 text-amber-600" />
                      {pain}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Personas" icon={Users}>
            <div className="divide-y divide-zinc-100">
              {product.customer_personas.map((persona, index) => (
                <div key={`${persona.name}-${index}`} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-zinc-950">{persona.name}</div>
                      <div className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-500">
                        {persona.role}
                      </div>
                    </div>
                    <Users className="h-4 w-4 shrink-0 text-zinc-400" />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{persona.description}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === "Discovery" && (
        <Panel title="Community discussions" icon={Search}>
          {discussions.length ? (
            <div className="divide-y divide-zinc-100">
              {discussions.map((discussion, index) => (
                <div
                  key={`${discussion.url}-${index}`}
                  className="grid gap-3 px-4 py-4 lg:grid-cols-[132px_minmax(0,1fr)_minmax(220px,0.7fr)]"
                >
                  <div>
                    <SourceBadge source={discussion.source} />
                  </div>
                  <DiscussionTitle item={discussion} />
                  <p className="text-sm leading-6 text-zinc-600">{discussion.why_relevant}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState label="No community discussions returned." />
          )}
        </Panel>
      )}

      {tab === "Intent" && (
        <Panel title="Buying intent" icon={Target}>
          {scored.length ? (
            <div className="divide-y divide-zinc-100">
              {scored.map((discussion, index) => (
                <div
                  key={`${discussion.url}-${index}`}
                  className="grid gap-4 px-4 py-4 xl:grid-cols-[minmax(0,1fr)_96px_280px]"
                >
                  <div className="min-w-0">
                    <div className="mb-2">
                      <SourceBadge source={discussion.source} />
                    </div>
                    <DiscussionTitle item={discussion} />
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{discussion.rationale}</p>
                  </div>
                  <div>
                    <div className={cn("tabular text-3xl font-semibold", intentTone(discussion.intent_score))}>
                      {discussion.intent_score}
                    </div>
                    <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                      Intent
                    </div>
                  </div>
                  <div className="grid gap-3">
                    <ProgressMetric label="Urgency" value={discussion.urgency} />
                    <ProgressMetric label="Freshness" value={discussion.freshness} />
                    <ProgressMetric label="Engagement" value={discussion.engagement} />
                    <ProgressMetric label="Wants fix" value={discussion.likelihood_wants_solution} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState label="No scored discussions returned." />
          )}
        </Panel>
      )}

      {tab === "Competitors" && (
        <Panel title="Replacement openings" icon={Swords}>
          {competitors.opportunities.length ? (
            <div className="divide-y divide-zinc-100">
              {competitors.opportunities.map((opportunity, index) => (
                <div
                  key={`${opportunity.competitor}-${index}`}
                  className="grid gap-3 px-4 py-4 md:grid-cols-[180px_minmax(0,1fr)_auto]"
                >
                  <div className="text-sm font-semibold text-zinc-950">vs {opportunity.competitor}</div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium leading-6 text-zinc-900">
                      {opportunity.discussion_title}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-zinc-600">{opportunity.why_opportunity}</p>
                  </div>
                  {opportunity.url && (
                    <a
                      href={opportunity.url}
                      target="_blank"
                      rel="noreferrer"
                      className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950"
                    >
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState label="No competitor opportunities returned." />
          )}
        </Panel>
      )}

      {tab === "Outreach" && (
        <div className="grid gap-4">
          {outreach.suggestions.length ? (
            outreach.suggestions.map((suggestion, index) => (
              <Panel key={`${suggestion.post_title}-${index}`} title={suggestion.post_title} icon={MessageSquare}>
                <div className="grid gap-0 divide-y divide-zinc-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                  {(
                    [
                      ["Reddit reply", suggestion.reddit_reply],
                      ["X reply", suggestion.x_reply],
                      ["Cold DM", suggestion.cold_dm],
                      ["Follow-up", suggestion.follow_up],
                    ] as const
                  ).map(([label, text]) => (
                    <div key={label} className="p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                          {label}
                        </div>
                        <CopyButton text={text} />
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-700">{text}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            ))
          ) : (
            <Panel title="Outreach" icon={MessageSquare}>
              <EmptyState label="No outreach suggestions returned." />
            </Panel>
          )}
        </div>
      )}

      {tab === "Plan" && (
        <Panel title="First 10 actions" icon={ListChecks}>
          <ol className="divide-y divide-zinc-100">
            {plan.first_10_actions.map((action, index) => (
              <li key={`${action}-${index}`} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 px-4 py-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <p className="self-center text-sm leading-6 text-zinc-700">{action}</p>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </div>
  );
}
