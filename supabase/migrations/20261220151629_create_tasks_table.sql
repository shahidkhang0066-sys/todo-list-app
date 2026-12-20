/*
# Create tasks table for the To-Do List app (single-tenant, no auth)

1. New Tables
- `tasks`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) — the task description entered by the user
  - `completed` (boolean, not null, default false) — whether the task is checked off
  - `created_at` (timestamptz, default now) — when the task was added, used for ordering

2. Security
- Enable RLS on `tasks`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the Data API can reach the table.
- Allow anon + authenticated CRUD because this app has no sign-in and the task list is intentionally shared/public single-tenant data.

3. Notes
- No `user_id` column: the app has no accounts, per the single-tenant pattern.
- Idempotent: `IF NOT EXISTS` / `DROP POLICY IF EXISTS` so re-running is safe.
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon, authenticated;

DROP POLICY IF EXISTS "tasks_select" ON tasks;
CREATE POLICY "tasks_select" ON tasks FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tasks_insert" ON tasks;
CREATE POLICY "tasks_insert" ON tasks FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "tasks_update" ON tasks;
CREATE POLICY "tasks_update" ON tasks FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "tasks_delete" ON tasks;
CREATE POLICY "tasks_delete" ON tasks FOR DELETE
TO anon, authenticated USING (true);
