import type { ProjectStatus } from "@/lib/types/database";

export const PROJECT_PHASES = [
  "discovery",
  "planning",
  "quoting",
  "production",
] as const;

export type ProjectPhase = (typeof PROJECT_PHASES)[number];

export type QuoteLine = {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  project_item_id: string | null;
};

export type ProjectQuoteSpec = {
  lines: QuoteLine[];
  notes: string | null;
  approved_at: string | null;
};

function parseQuoteLine(raw: unknown): QuoteLine | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const description =
    typeof record.description === "string" ? record.description.trim() : "";

  if (!description) {
    return null;
  }

  const quantity =
    typeof record.quantity === "number" && record.quantity > 0
      ? record.quantity
      : 1;
  const unitPrice =
    typeof record.unit_price === "number" && Number.isFinite(record.unit_price)
      ? record.unit_price
      : 0;
  const id =
    typeof record.id === "string" && record.id.trim()
      ? record.id
      : `line-${description.slice(0, 8)}-${quantity}`;

  return {
    id,
    description,
    quantity,
    unit_price: unitPrice,
    project_item_id:
      typeof record.project_item_id === "string" ? record.project_item_id : null,
  };
}

function parseQuoteLines(raw: unknown): QuoteLine[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((line) => parseQuoteLine(line))
    .filter((line): line is QuoteLine => line !== null);
}

export type ProjectSpec = {
  phase: ProjectPhase;
  plan_status: "draft" | "approved";
  plan_approved_at: string | null;
  estimated_deadline: string | null;
  estimated_price: number | null;
  quote: ProjectQuoteSpec;
};

export const DEFAULT_PROJECT_SPEC: ProjectSpec = {
  phase: "discovery",
  plan_status: "draft",
  plan_approved_at: null,
  estimated_deadline: null,
  estimated_price: null,
  quote: {
    lines: [],
    notes: null,
    approved_at: null,
  },
};

function inferPhase(
  raw: Record<string, unknown>,
  status?: ProjectStatus
): ProjectPhase {
  if (PROJECT_PHASES.includes(raw.phase as ProjectPhase)) {
    return raw.phase as ProjectPhase;
  }

  if (status === "new") {
    return "discovery";
  }

  if (status === "quoted") {
    return "quoting";
  }

  if (status) {
    return "production";
  }

  return "discovery";
}

export function parseProjectSpec(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): ProjectSpec {
  const raw = spec ?? {};

  const phase = inferPhase(raw, status);

  const quoteRaw =
    raw.quote && typeof raw.quote === "object" && !Array.isArray(raw.quote)
      ? (raw.quote as Record<string, unknown>)
      : {};

  return {
    phase,
    plan_status: raw.plan_status === "approved" ? "approved" : "draft",
    plan_approved_at:
      typeof raw.plan_approved_at === "string" ? raw.plan_approved_at : null,
    estimated_deadline:
      typeof raw.estimated_deadline === "string" ? raw.estimated_deadline : null,
    estimated_price:
      typeof raw.estimated_price === "number" ? raw.estimated_price : null,
    quote: {
      lines: parseQuoteLines(quoteRaw.lines),
      notes: typeof quoteRaw.notes === "string" ? quoteRaw.notes : null,
      approved_at:
        typeof quoteRaw.approved_at === "string" ? quoteRaw.approved_at : null,
    },
  };
}

export function isDiscoveryPhase(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  return parseProjectSpec(spec, status).phase === "discovery";
}

export function isPlanningPhase(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  return parseProjectSpec(spec, status).phase === "planning";
}

export function isPlanApproved(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  return parseProjectSpec(spec, status).plan_status === "approved";
}

export function isQuotingPhase(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  return parseProjectSpec(spec, status).phase === "quoting";
}

export function isQuoteDraft(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  const parsed = parseProjectSpec(spec, status);
  return parsed.phase === "quoting" && status === "new";
}

export function isQuoteSent(
  spec: Record<string, unknown> | null | undefined,
  status?: ProjectStatus
): boolean {
  if (status === "quoted") {
    return true;
  }

  return parseProjectSpec(spec, status).quote.approved_at !== null;
}
