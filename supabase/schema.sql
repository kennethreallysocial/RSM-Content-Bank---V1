create table if not exists public.videos (
  id text primary key,
  title text not null,
  creator text not null default 'Saved by you',
  handle text not null default '@savedfromlink',
  platform text not null check (platform in ('TikTok', 'Instagram')),
  thumbnail text not null,
  views bigint not null default 0,
  likes bigint not null default 0,
  comments bigint not null default 0,
  engagement numeric not null default 0,
  velocity integer not null default 0,
  duration text not null default 'New',
  age text not null default 'Just now',
  tags jsonb not null default '[]'::jsonb,
  collection text not null default 'Viral recipes',
  saved boolean not null default true,
  source_url text,
  embed_url text,
  simulated boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.videos enable row level security;

drop policy if exists "prototype team read" on public.videos;
create policy "prototype team read" on public.videos for select to anon using (true);

drop policy if exists "prototype team insert" on public.videos;
create policy "prototype team insert" on public.videos for insert to anon with check (true);

drop policy if exists "prototype team update" on public.videos;
create policy "prototype team update" on public.videos for update to anon using (true) with check (true);

-- These open anonymous policies are convenient for a private prototype only.
-- Add Supabase Auth and workspace-based policies before sharing the app publicly.
