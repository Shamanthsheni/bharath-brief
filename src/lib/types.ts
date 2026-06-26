/* ──────────────────────────────────────────────────────────
   Bharat Brief — Core TypeScript Types
   ────────────────────────────────────────────────────────── */

// ── Sector enum ──
export const SECTORS = [
  'health', 'agri', 'finance', 'education',
  'infra', 'msme', 'climate', 'women', 'transport', 'water',
] as const;
export type Sector = (typeof SECTORS)[number];

// ── Source types ──
export const SOURCE_TYPES = [
  'google_news', 'gdelt', 'reddit_public',
  'govt_portal', 'rss_feed', 'quora',
] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

// ── Frequency ──
export const FREQUENCIES = [
  'daily', 'weekly', 'monthly', 'seasonal', 'ongoing',
] as const;
export type Frequency = (typeof FREQUENCIES)[number];

// ── Status ──
export const STATUSES = ['draft', 'published', 'archived', 'duplicate'] as const;
export type BriefStatus = (typeof STATUSES)[number];

// ── Core Brief type ──
export interface Brief {
  id: string;
  title: string;
  slug: string;
  sector: Sector;
  state: string;
  district: string | null;
  sdg_tags: string[];
  source_type: SourceType;
  source_url: string | null;
  source_name: string | null;
  source_date: string;
  problem_statement: string;
  affected_who: string;
  affected_count: number | null;
  affected_count_source: string | null;
  frequency: Frequency;
  tam_formula: string;
  tam_value: number | null;
  tam_source: string;
  existing_attempts: string | null;
  why_existing_fail: string | null;
  validation_steps: string[];
  who_to_talk_to: string[];
  urgency_score: number;
  confidence_score: number;
  signal_count: number;
  status: BriefStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── API Key ──
export interface ApiKey {
  id: string;
  name: string;
  org: string | null;
  email: string;
  api_key: string;
  tier: 'free' | 'institution' | 'enterprise';
  daily_limit: number;
  requests_today: number;
  total_requests: number;
  last_reset: string;
  is_active: boolean;
  created_at: string;
}

// ── Brief View ──
export interface BriefView {
  id: string;
  brief_id: string;
  session_id: string | null;
  referrer: string | null;
  created_at: string;
}

// ── Pipeline Log ──
export interface PipelineLog {
  id: string;
  run_date: string;
  signals_collected: number;
  briefs_generated: number;
  duplicates_removed: number;
  briefs_uploaded: number;
  errors: unknown[];
  duration_seconds: number;
  created_at: string;
}

// ── API response types ──
export interface BriefListResponse {
  briefs: Brief[];
  total: number;
  page: number;
  pages: number;
  filters_applied: Record<string, string | number>;
}

export interface BriefStatsResponse {
  total: number;
  by_sector: Partial<Record<Sector, number>>;
  by_state: Record<string, number>;
  by_source: Partial<Record<SourceType, number>>;
  last_updated: string | null;
}

// ── Filter state ──
export type SortOption = 'latest' | 'urgent' | 'tam';

export interface BriefFilters {
  sector?: Sector[];
  state?: string;
  source_type?: SourceType[];
  urgency_min?: number;
  q?: string;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

// ── Sector config ──
export interface SectorConfig {
  label: string;
  emoji: string;
  color: string;
  bg: string;
}
