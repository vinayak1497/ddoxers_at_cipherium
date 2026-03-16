create table if not exists public.inbox_telemetry (
  id uuid primary key,
  user_id uuid not null,
  sender text not null,
  subject text not null,
  verdict text not null,
  virustotal_verdict text not null,
  urlscan_report_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.incident_logs (
  id uuid primary key,
  user_id uuid not null,
  label text not null,
  details text not null,
  severity text not null check (severity in ('info', 'warning', 'critical')),
  occurred_at timestamptz not null default now()
);

create table if not exists public.risk_profiles (
  user_id uuid primary key,
  weak_passwords int not null default 0,
  dark_web_leaks int not null default 0,
  leaked_emails int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.security_scores (
  user_id uuid primary key,
  score int not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.simulations (
  id uuid primary key,
  name text not null,
  difficulty text not null check (difficulty in ('Entry', 'Advanced', 'Critical')),
  scheduled_date timestamptz not null,
  target_group text not null,
  created_at timestamptz not null default now()
);

alter table public.inbox_telemetry enable row level security;
alter table public.incident_logs enable row level security;
alter table public.risk_profiles enable row level security;
alter table public.security_scores enable row level security;
alter table public.simulations enable row level security;
