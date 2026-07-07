export const PROJECT_STATUSES = [
  "new",
  "quoted",
  "active",
  "external",
  "finishing",
  "done",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const STEP_STATUSES = [
  "pending",
  "in_progress",
  "done",
  "skipped",
] as const;

export type StepStatus = (typeof STEP_STATUSES)[number];

export const EXTERNAL_VENDOR_TYPES = ["ebatci", "demirci", "boyaci"] as const;

export type ExternalVendorType = (typeof EXTERNAL_VENDOR_TYPES)[number];

export const EXTERNAL_STEP_STATUSES = [
  "pending",
  "sent",
  "in_progress",
  "received",
  "done",
] as const;

export type ExternalStepStatus = (typeof EXTERNAL_STEP_STATUSES)[number];

export const PROJECT_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export type Client = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  company_name: string | null;
  tax_id: string | null;
  billing_address: string | null;
  shipping_address: string | null;
  payment_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  client_id: string;
  title: string;
  status: ProjectStatus;
  description: string | null;
  spec: Record<string, unknown>;
  deadline: string | null;
  priority: ProjectPriority;
  quoted_price: number | null;
  created_at: string;
  updated_at: string;
};

export type ProjectItem = {
  id: string;
  project_id: string;
  name: string;
  status: ProjectStatus;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductionStep = {
  id: string;
  project_id: string;
  project_item_id: string | null;
  name: string;
  sort_order: number;
  status: StepStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ExternalStep = {
  id: string;
  project_id: string;
  project_item_id: string | null;
  vendor_type: ExternalVendorType;
  description: string | null;
  status: ExternalStepStatus;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type MaterialItem = {
  id: string;
  project_id: string;
  project_item_id: string | null;
  name: string;
  quantity: number;
  unit: string;
  notes: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export const REMINDER_TYPES = [
  "deadline",
  "material",
  "follow_up",
  "other",
] as const;

export type ReminderType = (typeof REMINDER_TYPES)[number];

export type Reminder = {
  id: string;
  project_id: string | null;
  project_item_id: string | null;
  title: string;
  description: string | null;
  reminder_type: ReminderType;
  due_date: string | null;
  is_done: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ReminderWithProject = Reminder & {
  project: Pick<Project, "id" | "title"> | null;
};

export type FieldNote = {
  id: string;
  project_id: string | null;
  client_id: string | null;
  content: string;
  measurements: string | null;
  photo_urls: string[];
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: string;
  project_id: string | null;
  project_item_id: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  note: string | null;
  created_at: string;
};

export type ProjectWithClient = Project & {
  client: Client;
};

export type ProjectWithItems = Project & {
  client: Client;
  project_items: ProjectItem[];
};
