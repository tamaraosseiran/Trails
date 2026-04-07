-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop old table if it exists
DROP TABLE IF EXISTS public.recordings;

-- Snapshots table
CREATE TABLE IF NOT EXISTS public.snapshots (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  feature     TEXT NOT NULL DEFAULT 'General',
  notes       TEXT,
  video_url   TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- No RLS — writes go through service_role key in API routes
ALTER TABLE public.snapshots DISABLE ROW LEVEL SECURITY;

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Public read videos" ON storage.objects;
DROP POLICY IF EXISTS "Public upload videos" ON storage.objects;

CREATE POLICY "Public read videos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'videos');

CREATE POLICY "Public upload videos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'videos');
