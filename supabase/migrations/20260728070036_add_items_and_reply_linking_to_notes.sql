/*
# Add checklist items and reply linking to notes

1. Schema Changes
- notes.items (jsonb, nullable) — array of checklist items for adjust notes.
  Each item shape: { id: text, text: text, done: boolean }.
  Stored as jsonb so the frontend can append/toggle/remove items without a separate table.
- notes.parent_id (uuid, nullable, FK → notes.id ON DELETE SET NULL) — 
  set when a review note is created as a "reply" to an adjust note.
  Points back to the original adjust note so the review can be traced to its source.
2. Security
- No RLS changes. The table already has anon+authenticated CRUD policies (single-tenant, no auth).
3. Notes
- Both columns are nullable so existing rows and non-adjust categories are unaffected.
- parent_id uses ON DELETE SET NULL so deleting the parent adjust note does not cascade-delete the review.
*/

ALTER TABLE notes
  ADD COLUMN IF NOT EXISTS items jsonb,
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES notes(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_notes_parent_id ON notes(parent_id);