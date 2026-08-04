/*
# Merge enhancement category into adjust

1. Data Migration
- Move all existing notes with category='enhancement' to category='adjust'.
2. Schema Change
- Drop the old CHECK constraint on notes.category that allowed 'enhancement'.
- Add a new CHECK constraint that only allows: 'adjust', 'notes', 'review', 'report'.
3. Security
- No RLS changes.
*/

UPDATE notes SET category = 'adjust' WHERE category = 'enhancement';

ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_category_check;

ALTER TABLE notes ADD CONSTRAINT notes_category_check
  CHECK (category IN ('adjust', 'notes', 'review', 'report'));