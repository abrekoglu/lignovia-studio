import { createClient } from "@/lib/supabase/server";
import { DEFAULT_PROJECT_SPEC } from "@/lib/types/project-spec";
import type {
  Project,
  ProjectPriority,
  ProjectStatus,
  ProjectWithClient,
  ProjectWithItems,
} from "@/lib/types/database";
import type { ProjectSpec } from "@/lib/types/project-spec";

export type ProjectWriteInput = {
  client_id: string;
  title: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  description: string | null;
  deadline?: string | null;
  quoted_price?: number | null;
};

export type ProjectListFilters = {
  status?: ProjectStatus;
  clientId?: string;
};

export async function listProjects(filters?: ProjectListFilters): Promise<{
  data: ProjectWithClient[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  let query = supabase
    .from("projects")
    .select(
      `
      *,
      client:clients (*)
    `
    )
    .order("updated_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.clientId) {
    query = query.eq("client_id", filters.clientId);
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectWithClient[], error: null };
}

export async function getProject(id: string): Promise<{
  data: ProjectWithItems | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      client:clients (*),
      project_items (*)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  if (!data) {
    return { data: null, error: null };
  }

  const project = data as ProjectWithItems;
  project.project_items.sort((a, b) => a.sort_order - b.sort_order);

  return { data: project, error: null };
}

export async function createProject(input: ProjectWriteInput): Promise<{
  data: Project | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .insert({
      client_id: input.client_id,
      title: input.title,
      status: input.status,
      priority: input.priority,
      description: input.description,
      spec: DEFAULT_PROJECT_SPEC,
      deadline: input.deadline ?? null,
      quoted_price: input.quoted_price ?? null,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Project, error: null };
}

export async function updateProject(
  id: string,
  input: ProjectWriteInput
): Promise<{
  data: Project | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const patch: Record<string, unknown> = {
    client_id: input.client_id,
    title: input.title,
    status: input.status,
    priority: input.priority,
    description: input.description,
  };

  if (input.deadline !== undefined) {
    patch.deadline = input.deadline;
  }

  if (input.quoted_price !== undefined) {
    patch.quoted_price = input.quoted_price;
  }

  const { data, error } = await supabase
    .from("projects")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Project, error: null };
}

export async function deleteProject(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export async function updateProjectSpec(
  id: string,
  patch: Partial<ProjectSpec>
): Promise<{
  data: Project | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from("projects")
    .select("spec")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return { data: null, error: fetchError.message };
  }

  if (!existing) {
    return { data: null, error: "Proje bulunamadı." };
  }

  const currentSpec =
    existing.spec && typeof existing.spec === "object" && !Array.isArray(existing.spec)
      ? (existing.spec as Record<string, unknown>)
      : {};

  const mergedSpec: Record<string, unknown> = {
    ...DEFAULT_PROJECT_SPEC,
    ...currentSpec,
    ...patch,
  };

  if (patch.quote) {
    const currentQuote =
      currentSpec.quote &&
      typeof currentSpec.quote === "object" &&
      !Array.isArray(currentSpec.quote)
        ? (currentSpec.quote as Record<string, unknown>)
        : {};

    mergedSpec.quote = {
      ...DEFAULT_PROJECT_SPEC.quote,
      ...currentQuote,
      ...patch.quote,
    };
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ spec: mergedSpec })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Project, error: null };
}

export async function finalizeQuote(
  id: string,
  input: {
    quoted_price: number;
    estimated_deadline: string | null;
    estimated_price: number;
    quote: ProjectSpec["quote"];
  }
): Promise<{
  data: Project | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: existing, error: fetchError } = await supabase
    .from("projects")
    .select("spec")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return { data: null, error: fetchError.message };
  }

  if (!existing) {
    return { data: null, error: "Proje bulunamadı." };
  }

  const currentSpec =
    existing.spec && typeof existing.spec === "object" && !Array.isArray(existing.spec)
      ? (existing.spec as Record<string, unknown>)
      : {};

  const currentQuote =
    currentSpec.quote &&
    typeof currentSpec.quote === "object" &&
    !Array.isArray(currentSpec.quote)
      ? (currentSpec.quote as Record<string, unknown>)
      : {};

  const mergedSpec: Record<string, unknown> = {
    ...DEFAULT_PROJECT_SPEC,
    ...currentSpec,
    phase: "quoting",
    estimated_deadline: input.estimated_deadline,
    estimated_price: input.estimated_price,
    quote: {
      ...DEFAULT_PROJECT_SPEC.quote,
      ...currentQuote,
      ...input.quote,
      approved_at: new Date().toISOString(),
    },
  };

  const { data, error } = await supabase
    .from("projects")
    .update({
      status: "quoted",
      quoted_price: input.quoted_price,
      spec: mergedSpec,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Project, error: null };
}
