export interface DatabaseStatus {
  connected: boolean;
  database_dialect: string;
  error: string | null;
}

export interface HealthResponse {
  status: "ok" | "degraded" | "error";
  app_name: string;
  version: string;
  environment: string;
  timestamp: string;
  database: DatabaseStatus;
}

// Phase 3 Discovery Interfaces
export interface ThemeDTO {
  id: string;
  theme_key: string;
  title: string;
  barrier_category: string;
  evidence_count: number;
  confidence_level: number;
  description: string;
}

export interface OpportunityScoreDTO {
  final_score: number;
  evidence_strength: number;
  metric_proximity: number;
  source_diversity: number;
  user_impact: number;
  feasibility: number;
}

export interface OpportunityDTO {
  id: string;
  dataset_id: string;
  theme_id: string;
  rank: number;
  title: string;
  observed_behaviour: string;
  identified_barrier: string;
  unmet_need: string;
  opportunity_description: string;
  target_segment: string;
  affected_product_outcome: string;
  metric_connection_type: string;
  potential_metric_influence_rationale: string;
  confidence_level: string;
  known_evidence_summary: string;
  critical_unknowns: string;
  score: OpportunityScoreDTO | null;
}

export interface DiscoverySummaryDTO {
  dataset_id: string;
  total_records_analyzed: number;
  source_distribution: Record<string, number>;
  themes: ThemeDTO[];
  ranked_opportunities: OpportunityDTO[];
  methodology_summary: string;
}

// Phase 4 Survey Interfaces
export interface SurveySummaryAnalysisDTO {
  status: string;
  total_responses_received: number;
  eligible_responses_count: number;
  ineligible_responses_count: number;
  duplicate_submissions_count: number;
  outcome_distribution: Record<string, number>;
  reasons_for_saving_ranking: { item: string; count: number; percentage: number }[];
  top_hesitation_barriers_ranking: { item: string; count: number; percentage: number }[];
  missing_information_ranking: { item: string; count: number; percentage: number }[];
  external_research_sources_ranking: { item: string; count: number; percentage: number }[];
  workarounds_ranking: { item: string; count: number; percentage: number }[];
  category_distribution: Record<string, number>;
  interview_willing_count: number;
}

export interface SurveySynthesisComparisonItemDTO {
  theme_key: string;
  theme_title: string;
  phase3_discovery_signal: string;
  phase3_evidence_count: number;
  survey_finding_summary: string;
  survey_support_count: number;
  synthesis_classification: string;
  pm_takeaway: string;
}

export interface SurveySynthesisComparisonDTO {
  status: string;
  comparison_items: SurveySynthesisComparisonItemDTO[];
}

// Phase 6 Decision Copilot Interfaces
export interface CopilotDecisionSupportDTO {
  decision: "BUY NOW" | "WAIT" | "MONITOR" | "INSUFFICIENT EVIDENCE";
  confidence: "High" | "Medium" | "Low";
  why: string[];
  evidence_used: string[];
  missing_information: string[];
  next_step: string;
}

export interface CopilotProductDTO {
  id: string;
  product_name: string;
  product_url: string | null;
  current_price: number;
  original_price: number | null;
  target_price: number;
  is_monitoring: boolean;
  category: string | null;
  historical_prices: { date: string; price: number }[];
  size_statuses: Record<string, string>;
  review_insights: string[];
  is_demo: boolean;
  demo_scenario: string | null;
  created_at: string;
  updated_at: string;
  decision_copilot_result: CopilotDecisionSupportDTO;
}

export interface CopilotProductCreateDTO {
  product_name: string;
  product_url?: string;
  current_price: number;
  original_price?: number;
  target_price: number;
  category?: string;
}

const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
const cleanRootUrl = rawBaseUrl.replace(/\/api\/v1\/?$/, "");
const API_BASE_URL = `${cleanRootUrl}/api/v1`;

// Helper for standard fetches
async function fn<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchHealth(): Promise<HealthResponse> {
  // Direct hit to top-level health
  const topUrl = `${cleanRootUrl}/health`;
  const res = await fetch(topUrl, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

// Discovery Pipeline APIs
export async function ingestPreloadedDataset(isDemo: boolean = false): Promise<{ dataset_id: string; name: string }> {
  return fn<{ dataset_id: string; name: string }>(`${API_BASE_URL}/datasets/ingest-preloaded`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_demo: isDemo, dataset_name: "Myntra CURATED Primary Corpus" }),
  });
}

export async function runDiscovery(datasetId: string): Promise<any> {
  return fn<any>(`${API_BASE_URL}/discovery/${datasetId}/run`, {
    method: "POST",
  });
}

export async function fetchDiscoverySummary(datasetId: string): Promise<DiscoverySummaryDTO> {
  return fn<DiscoverySummaryDTO>(`${API_BASE_URL}/discovery/${datasetId}/summary`);
}

export async function fetchDatasets(): Promise<any[]> {
  return fn<any[]>(`${API_BASE_URL}/datasets`);
}

// Survey APIs
export async function fetchSurveySummary(): Promise<SurveySummaryAnalysisDTO> {
  return fn<SurveySummaryAnalysisDTO>(`${API_BASE_URL}/survey/summary`);
}

export async function fetchSurveySynthesis(): Promise<SurveySynthesisComparisonDTO> {
  return fn<SurveySynthesisComparisonDTO>(`${API_BASE_URL}/survey/synthesis`);
}

// Copilot APIs
export async function fetchTrackedProducts(): Promise<CopilotProductDTO[]> {
  return fn<CopilotProductDTO[]>(`${API_BASE_URL}/copilot/products`);
}

export async function createTrackedProduct(payload: CopilotProductCreateDTO): Promise<CopilotProductDTO> {
  return fn<CopilotProductDTO>(`${API_BASE_URL}/copilot/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function updateTargetPrice(productId: string, targetPrice: number): Promise<CopilotProductDTO> {
  return fn<CopilotProductDTO>(`${API_BASE_URL}/copilot/products/${productId}/target`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ target_price: targetPrice }),
  });
}

export async function toggleProductMonitoring(productId: string, isMonitoring: boolean): Promise<CopilotProductDTO> {
  return fn<CopilotProductDTO>(`${API_BASE_URL}/copilot/products/${productId}/monitor?is_monitoring=${isMonitoring}`, {
    method: "PUT",
  });
}

export async function seedDemoProducts(): Promise<CopilotProductDTO[]> {
  return fn<CopilotProductDTO[]>(`${API_BASE_URL}/copilot/demo/seed`, {
    method: "POST",
  });
}
