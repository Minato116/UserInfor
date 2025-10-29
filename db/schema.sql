-- Supabase (Postgres) schema for GitHub scraping app

-- GitHub API tokens for rotation
create table if not exists public.github_tokens (
  id uuid primary key default gen_random_uuid(),
  token text not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

-- Users selected for scraping
create table if not exists public.scraped_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  avatar_url text,
  followers integer default 0,
  selected boolean not null default false,
  sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Contact results for a user
create table if not exists public.contact_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.scraped_users(id) on delete cascade,
  email text,
  phone text,
  linkedin text,
  raw_sources jsonb default '[]'::jsonb,
  scraped_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_scraped_users_username on public.scraped_users (username);
create index if not exists idx_contact_results_user_id on public.contact_results (user_id);


