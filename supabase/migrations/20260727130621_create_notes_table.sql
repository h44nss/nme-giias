/*
# Create notes table (single-tenant, no auth)

1. New Tables
- `notes`
  - `id` (uuid, primary key)
  - `title` (text, not null) — judul catatan
  - `content` (text, not null default '') — isi catatan
  - `category` (text, not null) — kategori catatan; nilai yang valid: 'adjust', 'enhancement', 'notes', 'review', 'report'
  - `status` (text, not null default 'open') — status catatan: 'open', 'in_progress', 'done'
  - `priority` (text, not null default 'medium') — prioritas: 'low', 'medium', 'high'
  - `tags` (text[], default '{}') — daftar tag untuk catatan
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
2. Security
- Enable RLS on `notes`.
- Allow anon + authenticated CRUD because the data is intentionally shared/public (no sign-in screen).
3. Indexes
- Index on `category` for filtering by category.
- Index on `created_at` for ordering.
- Index on `status` for filtering by status.
4. Trigger
- `updated_at` auto-updated on row change via trigger.
*/

CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('adjust', 'enhancement', 'notes', 'review', 'report')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_notes" ON notes;
CREATE POLICY "anon_select_notes" ON notes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_notes" ON notes;
CREATE POLICY "anon_insert_notes" ON notes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_notes" ON notes;
CREATE POLICY "anon_update_notes" ON notes FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_notes" ON notes;
CREATE POLICY "anon_delete_notes" ON notes FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_notes_category ON notes(category);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_status ON notes(status);

-- Auto-update updated_at on row change
DROP TRIGGER IF EXISTS notes_set_updated_at ON notes;
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_set_updated_at
BEFORE UPDATE ON notes
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();