-- V1-H: Material list per project / project_item

CREATE TABLE material_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  project_item_id uuid REFERENCES project_items (id) ON DELETE CASCADE,
  name text NOT NULL,
  quantity numeric(12, 3) NOT NULL DEFAULT 1,
  unit text NOT NULL DEFAULT 'adet',
  notes text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_material_items_project_id ON material_items (project_id);
CREATE INDEX idx_material_items_project_item_id ON material_items (project_item_id);

CREATE TRIGGER material_items_updated_at
  BEFORE UPDATE ON material_items
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

ALTER TABLE material_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY allow_all_material_items ON material_items FOR ALL USING (true) WITH CHECK (true);
