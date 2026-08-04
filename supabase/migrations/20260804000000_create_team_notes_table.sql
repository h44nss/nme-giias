/*
# Create team_notes table (single-tenant, no auth)

Tabel terpisah untuk catatan tim lain (Team Notes), independen dari tabel `notes` utama.

1. New Tables
  - `team_notes`
    - `id` (uuid, primary key)
    - `title` (text, not null)
    - `content` (text, not null default '')
    - `category` (text, not null) — 'adjust' | 'notes' | 'review' | 'report'
    - `status` (text, not null default 'open') — 'open' | 'in_progress' | 'done'
    - `priority` (text, not null default 'medium') — 'low' | 'medium' | 'high'
    - `tags` (text[], default '{}')
    - `items` (jsonb, nullable) — checklist items untuk kategori adjust
    - `parent_id` (uuid, nullable) — untuk reply/thread
    - `created_at` (timestamptz, default now())
    - `updated_at` (timestamptz, default now())

2. Security
  - Enable RLS on `team_notes`.
  - Allow anon + authenticated CRUD.

3. Indexes
  - Index on `category`, `created_at`, `status`.

4. Trigger
  - `updated_at` auto-updated on row change.
*/

CREATE TABLE IF NOT EXISTS team_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('adjust', 'notes', 'review', 'report')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  tags text[] NOT NULL DEFAULT '{}',
  items jsonb DEFAULT NULL,
  parent_id uuid DEFAULT NULL REFERENCES team_notes(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE team_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_team_notes" ON team_notes;
CREATE POLICY "anon_select_team_notes" ON team_notes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_team_notes" ON team_notes;
CREATE POLICY "anon_insert_team_notes" ON team_notes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_team_notes" ON team_notes;
CREATE POLICY "anon_update_team_notes" ON team_notes FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_team_notes" ON team_notes;
CREATE POLICY "anon_delete_team_notes" ON team_notes FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_team_notes_category ON team_notes(category);
CREATE INDEX IF NOT EXISTS idx_team_notes_created_at ON team_notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_notes_status ON team_notes(status);
CREATE INDEX IF NOT EXISTS idx_team_notes_parent_id ON team_notes(parent_id);

-- Auto-update updated_at on row change
DROP TRIGGER IF EXISTS team_notes_set_updated_at ON team_notes;

-- Reuse existing set_updated_at() function if available, else create
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER team_notes_set_updated_at
BEFORE UPDATE ON team_notes
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
