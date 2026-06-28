import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  Flame,
  Globe2,
  Layers3,
  MessageSquareText,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { Aurora } from "@/components/reactbits/Aurora";
import { BlurText } from "@/components/reactbits/BlurText";
import { CountUp } from "@/components/reactbits/CountUp";
import { GradientText } from "@/components/reactbits/GradientText";
import { ShinyText } from "@/components/reactbits/ShinyText";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { cn } from "@/lib/utils";

type Icon = ComponentType<{ className?: string }>;

const productName = "knowyouraudience.ai";

const navItems = [
  ["Product", "#product"],
  ["Use cases", "#use-cases"],
  ["Transparency", "#transparency"],
  ["Access", "#access"],
  ["FAQ", "#faq"],
] as const;

const metrics = [
  { label: "specialist agents", value: 6, suffix: "" },
  { label: "accepted inputs", value: 2, suffix: "" },
  { label: "intent scoring scale", value: 100, suffix: "" },
] as const;

const features: Array<{ title: string; body: string; icon: Icon }> = [
  {
    title: "Turn a URL into an ICP draft",
    body: "Paste a website or product brief. The app extracts positioning, likely buyers, pains, keywords, and value proposition.",
    icon: Globe2,
  },
  {
    title: "Search public demand signals",
    body: "The discovery agents are built to look across public conversations and search results for people describing the problem.",
    icon: Search,
  },
  {
    title: "Rank discussions by buying intent",
    body: "The report scores relevant discussions on urgency, freshness, engagement, and likelihood of wanting a solution.",
    icon: Target,
  },
  {
    title: "Draft outreach you can edit",
    body: "The output includes Reddit replies, X replies, cold DMs, follow-ups, and a prioritized action plan.",
    icon: MessageSquareText,
  },
] as const;

const workflow = [
  {
    step: "01",
    title: "Paste a URL or brief",
    body: "The current app supports either a landing-page URL or a concise product description as the starting point.",
  },
  {
    step: "02",
    title: "Watch the agent run",
    body: "Six named agents stream status into the UI: product, community, competitor, intent, outreach, and planner.",
  },
  {
    step: "03",
    title: "Review the GTM report",
    body: "The dashboard shows ICP, pain points, communities, scored discussions, competitor openings, outreach copy, and first actions.",
  },
] as const;

const useCases: Array<{ title: string; body: string; icon: Icon }> = [
  {
    title: "Pre-launch validation",
    body: "Check whether public conversations already describe the pain you want to solve.",
    icon: ShieldCheck,
  },
  {
    title: "Founder-led sales",
    body: "Find specific communities and conversations to inspect before starting manual outreach.",
    icon: Users,
  },
  {
    title: "Competitor research",
    body: "Look for replacement openings where users discuss alternatives, gaps, or dissatisfaction.",
    icon: Flame,
  },
  {
    title: "Landing-page copy",
    body: "Use repeated customer language from discussions to sharpen positioning and messaging.",
    icon: ClipboardList,
  },
  {
    title: "Agency discovery",
    body: "Prepare a structured market-read before a strategy call or client growth audit.",
    icon: Layers3,
  },
  {
    title: "Community-led growth",
    body: "Prioritize forums, subreddits, and niche channels based on relevance and intent.",
    icon: Radio,
  },
] as const;

const pipeline = [
  ["Product Intelligence", "Reads the URL or brief and extracts ICP, pains, keywords, and positioning."],
  ["Community Discovery", "Finds relevant public discussions and communities."],
  ["Competitor Opportunity", "Looks for competitor alternatives and replacement angles."],
  ["Buying Intent", "Scores discussions from 0-100 using urgency, freshness, engagement, and fit."],
  ["Outreach Strategy", "Drafts replies, DMs, and follow-ups for the highest-signal discussions."],
  ["GTM Planner", "Combines the run into a summary and first 10 actions."],
] as const;

const reportSections = [
  "Product summary and value proposition",
  "Customer personas, industries, keywords",
  "Pain points from the product read",
  "Relevant public discussions",
  "Intent-scored opportunities",
  "Competitor replacement openings",
  "Copy-ready outreach drafts",
  "Prioritized GTM action plan",
] as const;

const transparency = [
  {
    title: "Live in this build",
    items: [
      "URL or product-brief input",
      "Six-agent status pipeline",
      "Server-sent event streaming UI",
      "Structured GTM report dashboard",
    ],
  },
  {
    title: "Depends on configured services",
    items: [
      "Landing-page scraping",
      "Public discussion search",
      "Bedrock model access",
      "Anakin API credentials",
    ],
  },
  {
    title: "Not claimed here",
    items: [
      "No invented customer testimonials",
      "No guaranteed lead volume",
      "No fake conversion benchmarks",
      "No paid plan until checkout exists",
    ],
  },
] as const;

const faqs = [
  {
    question: `What does ${productName} actually do?`,
    answer:
      "It takes a startup URL or product brief, runs a multi-agent research pipeline, and returns a GTM report with ICP, communities, intent-scored discussions, competitor gaps, outreach drafts, and a 10-step action plan.",
  },
  {
    question: "Is this a chatbot?",
    answer:
      "No. The backend coordinates specialist agents with structured outputs. The frontend streams each stage so you can see the run move from product read to discovery, scoring, outreach, and planning.",
  },
  {
    question: "Are the testimonials or dashboard numbers real?",
    answer:
      "There are no testimonials or fake report numbers on this page. The landing page describes the live app flow and the report fields the current product is designed to return.",
  },
  {
    question: "Can I use it without a live website?",
    answer:
      "Yes. The app accepts either a URL or a concise product description, which makes it useful for pre-launch ideas and early positioning work.",
  },
] as const;

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label={`${productName} home`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-white">
        <Sparkles className="h-4 w-4" />
      </span>
      <span className="text-sm font-semibold tracking-tight text-zinc-950">{productName}</span>
    </Link>
  );
}

function CtaLink({
  href,
  children,
  variant = "dark",
}: {
  href: string;
  children: ReactNode;
  variant?: "dark" | "light" | "ghost";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors",
        variant === "dark" && "bg-zinc-950 text-white hover:bg-zinc-800",
        variant === "light" && "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50",
        variant === "ghost" && "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950",
      )}
    >
      {children}
    </Link>
  );
}

function SectionHeader({
  eyebrow,
  title,
  body,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  body: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div
        className={cn(
          "text-xs font-semibold uppercase tracking-[0.24em]",
          tone === "dark" ? "text-zinc-400" : "text-zinc-500",
        )}
      >
        {eyebrow}
      </div>
      <h2
        className={cn(
          "mt-3 text-3xl font-semibold tracking-tight sm:text-4xl",
          tone === "dark" ? "text-white" : "text-zinc-950",
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-4 text-base leading-7",
          tone === "dark" ? "text-zinc-300" : "text-zinc-600",
        )}
      >
        {body}
      </p>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto mt-10 w-full max-w-5xl">
      <div className="absolute -inset-x-4 top-10 h-40 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/12">
        <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="text-xs font-medium text-zinc-500">{productName}/app</div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="border-b border-zinc-100 bg-zinc-50 p-4 lg:border-b-0 lg:border-r">
            <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Actual app flow
            </div>
            <div className="mt-4 grid gap-3">
              <div className="rounded-md border border-zinc-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                  <Globe2 className="h-4 w-4 text-blue-700" />
                  URL input
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  Analyze a landing page when the product already has a public website.
                </p>
              </div>
              <div className="rounded-md border border-zinc-200 bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                  <FileText className="h-4 w-4 text-emerald-700" />
                  Product brief input
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  Analyze an early idea from a short written description.
                </p>
              </div>
            </div>
            <div className="mt-4">
              <CtaLink href="/app" variant="light">
                Open live app
                <ArrowRight className="h-4 w-4" />
              </CtaLink>
            </div>
          </aside>

          <div className="p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                ["Pipeline", "6 agents", "The same agents shown in /app"],
                ["Input", "URL or brief", "No upload or signup required in this UI"],
                ["Output", "GTM report", "Rendered from the backend response"],
              ].map(([label, value, sub]) => (
                <div key={label} className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</div>
                  <div className="mt-1 text-xl font-semibold text-zinc-950">{value}</div>
                  <div className="mt-1 text-xs leading-5 text-zinc-500">{sub}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <SpotlightCard
                className="rounded-lg border-zinc-200 bg-white p-4"
                spotlightColor="rgba(37, 99, 235, 0.10)"
              >
                <div className="relative">
                  <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Agent responsibilities
                  </div>
                  <div className="mt-3 grid gap-2">
                    {pipeline.map(([name, body]) => (
                      <div key={name} className="rounded-md bg-zinc-50 p-3">
                        <div className="text-sm font-semibold text-zinc-950">{name}</div>
                        <p className="mt-1 text-xs leading-5 text-zinc-600">{body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard
                className="rounded-lg border-zinc-200 bg-white p-4"
                spotlightColor="rgba(16, 185, 129, 0.10)"
              >
                <div className="relative">
                  <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Report sections
                  </div>
                  <div className="mt-3 grid gap-2">
                    {reportSections.map((section) => (
                      <div key={section} className="flex items-start gap-2 text-sm leading-6 text-zinc-700">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                        {section}
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f8fb] text-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="focus-ring rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <CtaLink href="/app" variant="ghost">
              Open app
            </CtaLink>
            <CtaLink href="/app">
              Start analysis
              <ArrowRight className="h-4 w-4" />
            </CtaLink>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-zinc-200 bg-white">
          <div className="absolute inset-x-0 top-0 h-[520px] opacity-70">
            <Aurora
              colorStops={["#dbeafe", "#bbf7d0", "#fed7aa"]}
              amplitude={0.55}
              blend={0.42}
              speed={0.45}
              className="h-full w-full"
            />
          </div>
          <div className="surface-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]" />

          <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pb-16 sm:pt-20">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm">
              <Zap className="h-3.5 w-3.5 text-blue-600" />
              <ShinyText text="Multi-agent audience research for founders" speed={4.5} />
            </div>

            <h1 className="mx-auto mt-6 max-w-5xl text-5xl font-semibold leading-[0.98] tracking-tight text-zinc-950 sm:text-6xl lg:text-7xl">
              <BlurText text="Know your audience before you pitch." delay={0.035} />
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-zinc-600">
              {productName} turns a startup URL or product brief into an audience-intelligence
              report: ICP, public demand signals, intent-scored discussions, competitor gaps,
              outreach drafts, and a practical GTM action plan.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CtaLink href="/app">
                Run an analysis
                <ArrowRight className="h-4 w-4" />
              </CtaLink>
              <CtaLink href="#product" variant="light">
                See what it does
                <ChevronRight className="h-4 w-4" />
              </CtaLink>
            </div>

            <ProductPreview />
          </div>
        </section>

        <section className="border-b border-zinc-200 bg-[#f7f8fb] px-4 py-8 sm:px-6">
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="tabular text-3xl font-semibold text-zinc-950">
                  <CountUp to={metric.value} duration={1.1} />
                  {metric.suffix}
                </div>
                <div className="mt-1 text-sm font-medium text-zinc-500">{metric.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="product" className="px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="Product"
            title="A GTM research run, not a chatbot"
            body="The app is built around a structured pipeline. You provide the product context; the system returns a report organized for action."
          />

          <div className="mx-auto mt-12 grid max-w-7xl gap-4 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <SpotlightCard
                  key={feature.title}
                  className="rounded-lg border-zinc-200 bg-white p-5 shadow-sm"
                  spotlightColor="rgba(16, 185, 129, 0.10)"
                >
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-zinc-950 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-zinc-950">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-zinc-600">{feature.body}</p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        <section className="border-y border-zinc-200 bg-white px-4 py-20 sm:px-6">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">
                Workflow
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                From product context to{" "}
                <GradientText colors={["#2563eb", "#10b981", "#f97316", "#2563eb"]}>
                  GTM report
                </GradientText>
              </h2>
              <p className="mt-4 text-base leading-7 text-zinc-600">
                The frontend streams the run in real time and then renders the structured backend
                response into a workspace you can inspect.
              </p>
              <div className="mt-8">
                <CtaLink href="/app">
                  Try the app
                  <ArrowRight className="h-4 w-4" />
                </CtaLink>
              </div>
            </div>

            <div className="grid gap-3">
              {workflow.map((item) => (
                <div
                  key={item.step}
                  className="grid grid-cols-[52px_minmax(0,1fr)] gap-4 rounded-lg border border-zinc-200 bg-[#f7f8fb] p-5"
                >
                  <div className="tabular text-sm font-semibold text-blue-700">{item.step}</div>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="use-cases" className="px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="Use cases"
            title="Useful before the first growth hire"
            body="The product is for research and prioritization. It helps you decide where to inspect, what to say, and which conversations look worth pursuing."
          />

          <div className="mx-auto mt-12 grid max-w-7xl gap-4 md:grid-cols-2 lg:grid-cols-3">
            {useCases.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-zinc-950">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">{item.body}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          id="transparency"
          className="border-y border-zinc-200 bg-zinc-950 px-4 py-20 text-white sm:px-6"
        >
          <SectionHeader
            eyebrow="Transparency"
            title="No fake proof, no fake dashboard data"
            body="This page avoids invented testimonials, pretend metrics, and mock report output. It describes the product flow that exists in the app route."
            tone="dark"
          />

          <div className="mx-auto mt-12 grid max-w-7xl gap-4 lg:grid-cols-3">
            {transparency.map((group) => (
              <div key={group.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                <h3 className="mt-5 text-lg font-semibold text-white">{group.title}</h3>
                <div className="mt-5 grid gap-3">
                  {group.items.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm leading-6 text-zinc-300">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="access" className="px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="Access"
            title="Current build: open beta flow"
            body="There is no paid checkout in this frontend. The working path is the analysis app at /app."
          />

          <div className="mx-auto mt-12 max-w-4xl rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  Available now
                </div>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
                  Run one analysis from a URL or brief
                </h3>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    "No fake pricing tiers",
                    "No hidden checkout",
                    "Uses configured backend services",
                    "Report appears after the pipeline completes",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm leading-6 text-zinc-700">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <CtaLink href="/app">
                Open app
                <ArrowRight className="h-4 w-4" />
              </CtaLink>
            </div>
          </div>
        </section>

        <section id="faq" className="border-y border-zinc-200 bg-white px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="FAQ"
            title="The honest version"
            body="The product is an audience-intelligence workflow around the current multi-agent backend."
          />

          <div className="mx-auto mt-12 grid max-w-4xl gap-3">
            {faqs.map((item) => (
              <div key={item.question} className="rounded-lg border border-zinc-200 bg-[#f7f8fb] p-5">
                <h3 className="text-base font-semibold text-zinc-950">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-lg border border-zinc-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <BarChart3 className="mx-auto h-8 w-8 text-blue-700" />
            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Start with the live analysis flow.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-600">
              Open {productName}, enter a URL or product brief, and review the report produced by
              the configured backend pipeline.
            </p>
            <div className="mt-8 flex justify-center">
              <CtaLink href="/app">
                Open the app
                <ArrowRight className="h-4 w-4" />
              </CtaLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Multi-agent audience intelligence</span>
            <span>AWS Bedrock</span>
            <span>Anakin search and scraping</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
