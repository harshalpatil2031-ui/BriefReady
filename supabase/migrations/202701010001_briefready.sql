create extension if not exists pgcrypto;

create table if not exists public.briefs (
  id text primary key,
  project_title text not null,
  raw_text text not null,
  input_mode text not null check (input_mode in ('chat', 'paragraph')),
  messages jsonb not null default '[]'::jsonb,
  evidence jsonb not null default '[]'::jsonb,
  vague_words jsonb not null default '[]'::jsonb,
  plans jsonb not null default '[]'::jsonb,
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '[]'::jsonb,
  builder_token text not null unique,
  client_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.source_evidence (
  brief_id text not null references public.briefs(id) on delete cascade,
  evidence_id text not null,
  payload jsonb not null,
  primary key (brief_id, evidence_id)
);

create table if not exists public.review_choices (
  brief_id text primary key references public.briefs(id) on delete cascade,
  choices jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.brief_versions (
  id text primary key,
  brief_id text not null references public.briefs(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  status text not null check (status in ('draft', 'pending', 'approved')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  unique (brief_id, version_number)
);

alter table public.briefs enable row level security;
alter table public.source_evidence enable row level security;
alter table public.review_choices enable row level security;
alter table public.brief_versions enable row level security;

-- Browser clients have no table access. Next.js server routes use the service role
-- key and enforce the per-brief builder/client capability tokens.
