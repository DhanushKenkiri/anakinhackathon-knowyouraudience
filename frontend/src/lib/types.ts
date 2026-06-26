export type Role = "scout" | "critic" | "delivery" | "synthesizer";
export type AgentStatus = "pending" | "running" | "complete" | "error";

export interface AgentMeta {
  id: string;
  name: string;
  role: Role;
}

export interface Persona {
  name: string;
  role: string;
  description: string;
}
export interface ProductIntelligence {
  product_summary: string;
  value_proposition: string;
  customer_personas: Persona[];
  industries: string[];
  keywords: string[];
  pain_points: string[];
  confidence_score: number;
}
export interface Discussion {
  source: string;
  community: string;
  post_title: string;
  url: string;
  snippet: string;
  why_relevant: string;
}
export interface CommunityResults {
  discussions: Discussion[];
}
export interface ScoredDiscussion {
  source: string;
  community: string;
  post_title: string;
  url: string;
  intent_score: number;
  urgency: number;
  freshness: number;
  engagement: number;
  likelihood_wants_solution: number;
  rationale: string;
}
export interface IntentResults {
  scored: ScoredDiscussion[];
}
export interface CompetitorOpportunity {
  competitor: string;
  discussion_title: string;
  url: string;
  why_opportunity: string;
}
export interface CompetitorResults {
  opportunities: CompetitorOpportunity[];
}
export interface OutreachSuggestion {
  url: string;
  post_title: string;
  reddit_reply: string;
  x_reply: string;
  cold_dm: string;
  follow_up: string;
}
export interface OutreachResults {
  suggestions: OutreachSuggestion[];
}
export interface GTMPlan {
  gtm_score: number;
  summary: string;
  top_communities: string[];
  top_discussions: string[];
  highest_buying_intent: string[];
  fastest_acquisition_path: string;
  recommended_actions: string[];
  first_10_actions: string[];
}
export interface GTMReport {
  request: { url?: string; description?: string };
  product: ProductIntelligence;
  communities: CommunityResults;
  intent: IntentResults;
  competitors: CompetitorResults;
  outreach: OutreachResults;
  plan: GTMPlan;
}

export type PipelineEvent =
  | { type: "pipeline_start"; agents: AgentMeta[]; request: unknown; ts: number }
  | { type: "agent_status"; agent: string; status: AgentStatus; data?: unknown; ts: number }
  | { type: "report"; data: GTMReport; ts: number }
  | { type: "done"; ts: number }
  | { type: "error"; message: string; ts: number };
