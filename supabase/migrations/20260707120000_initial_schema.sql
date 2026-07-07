-- V1-B: Lignovia Studio initial schema

CREATE TYPE project_status AS ENUM (
  'new',
  'quoted',
  'active',
  'external',
  'finishing',
  'done'
);

CREATE TYPE step_status AS ENUM (
  'pending',
  'in_progress',
  'done',
  'skipped'
);

CREATE TYPE external_vendor_type AS ENUM (
  'ebatci',
  'demirci',
  'boyaci'
);

CREATE TYPE external_step_status AS ENUM (
  'pending',
  'sent',
  'in_progress',
  'received',
  'done'
);

CREATE TYPE project_priority AS ENUM (
  'low',
  'normal',
  'high',
  'urgent'
);

CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  email text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES clients (id) ON DELETE RESTRICT,
  title text NOT NULL,
  status project_status NOT NULL DEFAULT 'new',
  description text,
  spec jsonb NOT NULL DEFAULT '{}'::jsonb,
  deadline date,
  priority project_priority NOT NULL DEFAULT 'normal',
  quoted_price numeric(12, 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE project_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  name text NOT NULL,
  status project_status NOT NULL DEFAULT 'new',
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE production_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  project_item_id uuid REFERENCES project_items (id) ON DELETE CASCADE,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  status step_status NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT production_steps_scope_check CHECK (
    project_item_id IS NOT NULL
    OR project_id IS NOT NULL
  )
);

CREATE TABLE external_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  project_item_id uuid REFERENCES project_items (id) ON DELETE CASCADE,
  vendor_type external_vendor_type NOT NULL,
  description text,
  status external_step_status NOT NULL DEFAULT 'pending',
  notes text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE field_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects (id) ON DELETE SET NULL,
  client_id uuid REFERENCES clients (id) ON DELETE SET NULL,
  content text NOT NULL,
  measurements text,
  photo_urls text[] NOT NULL DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects (id) ON DELETE CASCADE,
  project_item_id uuid REFERENCES project_items (id) ON DELETE SET NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  action text NOT NULL,
  old_value jsonb,
  new_value jsonb,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_client_id ON projects (client_id);
CREATE INDEX idx_projects_status ON projects (status);
CREATE INDEX idx_projects_deadline ON projects (deadline);
CREATE INDEX idx_project_items_project_id ON project_items (project_id);
CREATE INDEX idx_production_steps_project_id ON production_steps (project_id);
CREATE INDEX idx_production_steps_project_item_id ON production_steps (project_item_id);
CREATE INDEX idx_external_steps_project_id ON external_steps (project_id);
CREATE INDEX idx_external_steps_project_item_id ON external_steps (project_item_id);
CREATE INDEX idx_activities_project_id ON activities (project_id);
CREATE INDEX idx_activities_created_at ON activities (created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER project_items_updated_at
  BEFORE UPDATE ON project_items
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER production_steps_updated_at
  BEFORE UPDATE ON production_steps
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER external_steps_updated_at
  BEFORE UPDATE ON external_steps
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER field_notes_updated_at
  BEFORE UPDATE ON field_notes
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE production_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE field_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY allow_all_clients ON clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_projects ON projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_project_items ON project_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_production_steps ON production_steps FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_external_steps ON external_steps FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_field_notes ON field_notes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY allow_all_activities ON activities FOR ALL USING (true) WITH CHECK (true);
