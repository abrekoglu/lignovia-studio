-- V1-I: In-app reminders

CREATE TYPE reminder_type AS ENUM (
  'deadline',
  'material',
  'follow_up',
  'other'
);

CREATE TABLE reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects (id) ON DELETE CASCADE,
  project_item_id uuid REFERENCES project_items (id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  reminder_type reminder_type NOT NULL DEFAULT 'other',
  due_date date,
  is_done boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_reminders_project_id ON reminders (project_id);
CREATE INDEX idx_reminders_project_item_id ON reminders (project_item_id);
CREATE INDEX idx_reminders_due_date ON reminders (due_date);
CREATE INDEX idx_reminders_is_done ON reminders (is_done);

CREATE TRIGGER reminders_updated_at
  BEFORE UPDATE ON reminders
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY allow_all_reminders ON reminders FOR ALL USING (true) WITH CHECK (true);
