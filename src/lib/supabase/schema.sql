-- Esquema SQL de referencia para futura integración con Supabase (PostgreSQL + RLS)
-- Cada tabla de negocio incluye agent_id para garantizar privacidad estricta por agente.

-- 1. Perfiles de agentes (vinculado a auth.users en el futuro)
create table if not exists public.agents (
  id uuid primary key,
  full_name text not null,
  email text unique not null,
  role text not null default 'agent' check (role in ('agent', 'team_lead', 'super_admin')),
  agency_name text,
  subscription_tier text not null default 'pro' check (subscription_tier in ('starter', 'pro', 'enterprise')),
  account_status text not null default 'activo' check (account_status in ('activo', 'prueba', 'suspendido')),
  created_at timestamptz not null default now()
);

-- 2. Campañas del agente
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  name text not null,
  channel_label text not null,
  status text not null default 'activa',
  budget numeric(12,2) not null default 0,
  spent numeric(12,2) not null default 0,
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now()
);

-- 3. Leads privados del agente
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  full_name text not null,
  company text,
  email text,
  phone text,
  source text not null,
  status text not null default 'nuevo',
  priority text not null default 'media',
  score integer not null default 50 check (score >= 0 and score <= 100),
  estimated_value numeric(12,2) not null default 0,
  tags text[] not null default '{}',
  notes text default '',
  last_contact_at timestamptz,
  next_follow_up_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Seguimientos y llamadas
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  type text not null,
  title text not null,
  notes text default '',
  scheduled_at timestamptz not null,
  duration_minutes integer,
  call_outcome text,
  priority text not null default 'media',
  status text not null default 'pendiente',
  created_at timestamptz not null default now()
);

-- 5. Automatizaciones
create table if not exists public.automations (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  name text not null,
  description text,
  trigger_type text not null,
  condition_summary text,
  action_summary text,
  is_active boolean not null default true,
  executions_count integer not null default 0,
  last_triggered_at timestamptz,
  created_at timestamptz not null default now()
);

-- Ejemplo de Row Level Security (RLS) para aislamiento por agente:
-- alter table public.leads enable row level security;
-- create policy "Agents manage only their own leads"
--   on public.leads for all
--   using (agent_id = auth.uid())
--   with check (agent_id = auth.uid());
