/*
# Create feature_logs table and screenshots storage bucket

1. New Tables
- `feature_logs` — a log/registry of features that have been worked on (adjustments & enhancements).
  - `id` (uuid, primary key)
  - `no` (int, auto-incrementing) — human-friendly item number shown as "#1, #2, ..."
  - `feature_name` (text, not null) — Nama Fitur
  - `description` (text, nullable) — Deskripsi fitur
  - `module` (text, nullable) — Modul/Portal
  - `category` (text, not null, default 'enhancement') — 'new_feature', 'enhancement', 'adjust', 'bugfix'
  - `status` (text, not null, default 'planned') — 'planned', 'in_progress', 'done', 'on_hold'
  - `screenshot_url` (text, nullable) — URL to uploaded screenshot
  - `notes` (text, nullable) — catatan tambahan opsional
  - `created_at` (timestamptz) — tanggal ditambahkan
  - `updated_at` (timestamptz) — tanggal diperbarui

2. Sequence & Triggers
- `feature_logs_no_seq` — sequence for the `no` column.
- `set_updated_at()` — bumps updated_at on UPDATE.

3. Storage
- Public bucket `feature-screenshots` for screenshot images.

4. Security
- RLS enabled on `feature_logs`, anon+authenticated CRUD (single-tenant, no sign-in).
- Storage policies for public read + authenticated upload/update/delete.
*/

-- Sequence first, before the table references it
CREATE SEQUENCE IF NOT EXISTS feature_logs_no_seq START 1;

CREATE TABLE IF NOT EXISTS feature_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  no int UNIQUE NOT NULL DEFAULT nextval('feature_logs_no_seq'),
  feature_name text NOT NULL,
  description text,
  module text,
  category text NOT NULL DEFAULT 'enhancement',
  status text NOT NULL DEFAULT 'planned',
  screenshot_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feature_logs_status ON feature_logs(status);
CREATE INDEX IF NOT EXISTS idx_feature_logs_category ON feature_logs(category);
CREATE INDEX IF NOT EXISTS idx_feature_logs_module ON feature_logs(module);

-- updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_feature_logs_updated_at ON feature_logs;
CREATE TRIGGER trg_feature_logs_updated_at
  BEFORE UPDATE ON feature_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE feature_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feature_logs" ON feature_logs;
CREATE POLICY "anon_select_feature_logs" ON feature_logs FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feature_logs" ON feature_logs;
CREATE POLICY "anon_insert_feature_logs" ON feature_logs FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_feature_logs" ON feature_logs;
CREATE POLICY "anon_update_feature_logs" ON feature_logs FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_feature_logs" ON feature_logs;
CREATE POLICY "anon_delete_feature_logs" ON feature_logs FOR DELETE
  TO anon, authenticated USING (true);

-- Storage bucket for screenshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('feature-screenshots', 'feature-screenshots', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "anon_read_screenshots" ON storage.objects;
CREATE POLICY "anon_read_screenshots" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'feature-screenshots');

DROP POLICY IF EXISTS "anon_insert_screenshots" ON storage.objects;
CREATE POLICY "anon_insert_screenshots" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'feature-screenshots');

DROP POLICY IF EXISTS "anon_update_screenshots" ON storage.objects;
CREATE POLICY "anon_update_screenshots" ON storage.objects
  FOR UPDATE TO anon, authenticated
  USING (bucket_id = 'feature-screenshots') WITH CHECK (bucket_id = 'feature-screenshots');

DROP POLICY IF EXISTS "anon_delete_screenshots" ON storage.objects;
CREATE POLICY "anon_delete_screenshots" ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (bucket_id = 'feature-screenshots');