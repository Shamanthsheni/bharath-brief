-- Enable pgvector
create extension if not exists vector;

-- Core briefs table — v5.0
create table if not exists briefs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  sector text not null check (sector in (
    'health','agri','finance','education',
    'infra','msme','climate','women','transport','water',
    'legal','cyber'
  )),
  state text not null,
  district text,
  sdg_tags text[] default '{}',
  source_type text not null check (source_type in (
    'google_news','gdelt','reddit_public',
    'govt_portal','rss_feed','quora'
  )),
  source_url text,
  source_name text,
  source_date date not null,
  problem_statement text not null,
  affected_who text not null,
  affected_count bigint,
  affected_count_source text,
  frequency text not null check (frequency in (
    'daily','weekly','monthly','seasonal','ongoing'
  )),
  -- TAM is optional in v5 (not all problems have a market)
  tam_formula text,
  tam_value bigint,
  tam_source text,
  existing_attempts text,
  why_existing_fail text,
  validation_steps jsonb not null default '[]',
  who_to_talk_to jsonb not null default '[]',
  -- v5: 5-dimension intelligence scoring
  urgency_score int check (urgency_score between 1 and 10),
  confidence_score int check (confidence_score between 1 and 10),
  novelty_score int check (novelty_score between 1 and 10),
  solution_gap_score int check (solution_gap_score between 1 and 10),
  rank_score numeric,
  -- v5: source fusion
  signal_count int default 1,
  fused_source_count int default 1,
  fused_sources jsonb default '[]',
  -- v5: forward-compatible fields
  problem_id uuid,
  save_count int default 0,
  solver_commitment_count int default 0,
  --
  embedding vector(768),
  status text default 'draft' check (status in (
    'draft','published','archived','duplicate'
  )),
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- API keys for institutions
create table if not exists api_keys (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  org text,
  email text not null,
  api_key text unique not null
    default 'bb_' || encode(gen_random_bytes(24), 'hex'),
  tier text default 'free'
    check (tier in ('free','institution','enterprise')),
  daily_limit int default 100,
  requests_today int default 0,
  total_requests bigint default 0,
  last_reset date default current_date,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Brief views (anonymous analytics)
create table if not exists brief_views (
  id uuid default gen_random_uuid() primary key,
  brief_id uuid references briefs(id) on delete cascade,
  session_id text,
  referrer text,
  created_at timestamptz default now()
);

-- Pipeline run logs
create table if not exists pipeline_logs (
  id uuid default gen_random_uuid() primary key,
  run_date date not null,
  signals_collected int default 0,
  briefs_generated int default 0,
  duplicates_removed int default 0,
  briefs_uploaded int default 0,
  errors jsonb default '[]',
  duration_seconds int,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists briefs_sector_idx on briefs(sector);
create index if not exists briefs_state_idx on briefs(state);
create index if not exists briefs_status_idx on briefs(status);
create index if not exists briefs_published_idx on briefs(published_at desc);
create index if not exists briefs_urgency_idx on briefs(urgency_score desc);
create index if not exists briefs_rank_score_idx on briefs(rank_score desc) where status = 'draft';

-- Row Level Security
alter table briefs enable row level security;
alter table api_keys enable row level security;
alter table brief_views enable row level security;

-- Policies (drop if exists to avoid errors on re-run)
drop policy if exists "Public read published briefs" on briefs;
create policy "Public read published briefs"
  on briefs for select using (status = 'published');

drop policy if exists "Public insert views" on brief_views;
create policy "Public insert views"
  on brief_views for insert with check (true);

drop policy if exists "Public read views" on brief_views;
create policy "Public read views"
  on brief_views for select using (true);

-- Composite ranking function
create or replace function calculate_rank_score(
  p_urgency int, p_confidence int, p_novelty int,
  p_signal_count int, p_solution_gap int
) returns numeric as $$
  select (
    (p_urgency * 0.25) + (p_confidence * 0.25) + (p_novelty * 0.15) +
    (least(p_signal_count, 10) * 0.20) + (p_solution_gap * 0.15)
  );
$$ language sql immutable;

-- Auto-update timestamp
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

drop trigger if exists briefs_updated_at on briefs;
create trigger briefs_updated_at
  before update on briefs
  for each row execute function update_updated_at();
