-- Enable UUID generation
create extension if not exists "pgcrypto";

-- Recordings table
create table public.recordings (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  notes         text,
  version_tag   text,
  recorded_at   timestamptz not null default now(),
  video_url     text not null,
  thumbnail_url text,
  duration      numeric,
  created_at    timestamptz not null default now()
);

-- Public reads only; writes go through service_role key in API routes
alter table public.recordings enable row level security;

create policy "Public read access"
  on public.recordings for select
  using (true);

-- Storage bucket (run in Supabase dashboard or via CLI)
-- insert into storage.buckets (id, name, public)
-- values ('recordings', 'recordings', true)
-- on conflict do nothing;

-- create policy "Public video access"
--   on storage.objects for select
--   using (bucket_id = 'recordings');
