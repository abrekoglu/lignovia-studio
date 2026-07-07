import { createClient } from "@/lib/supabase/server";
import type { ProductionStep, StepStatus } from "@/lib/types/database";

export type ProductionStepWriteInput = {
  name: string;
  status: StepStatus;
  notes: string | null;
};

export async function listProductionStepsByProject(projectId: string): Promise<{
  data: ProductionStep[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("production_steps")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep[], error: null };
}

export async function createProductionStep(
  projectId: string,
  projectItemId: string,
  input: ProductionStepWriteInput
): Promise<{
  data: ProductionStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: lastStep, error: sortError } = await supabase
    .from("production_steps")
    .select("sort_order")
    .eq("project_item_id", projectItemId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sortError) {
    return { data: null, error: sortError.message };
  }

  const sort_order = (lastStep?.sort_order ?? -1) + 1;

  const { data, error } = await supabase
    .from("production_steps")
    .insert({
      project_id: projectId,
      project_item_id: projectItemId,
      name: input.name,
      status: input.status,
      notes: input.notes,
      sort_order,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep, error: null };
}

export async function updateProductionStep(
  id: string,
  input: ProductionStepWriteInput
): Promise<{
  data: ProductionStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("production_steps")
    .update({
      name: input.name,
      status: input.status,
      notes: input.notes,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep, error: null };
}

export async function updateProductionStepStatus(
  id: string,
  status: StepStatus
): Promise<{
  data: ProductionStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("production_steps")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep, error: null };
}

export async function deleteProductionStep(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("production_steps").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export type ProductionStepBulkInput = {
  name: string;
  notes: string | null;
};

export async function bulkCreateProductionSteps(
  projectId: string,
  projectItemId: string,
  steps: ProductionStepBulkInput[]
): Promise<{
  data: ProductionStep[] | null;
  error: string | null;
}> {
  if (steps.length === 0) {
    return { data: [], error: null };
  }

  const supabase = await createClient();

  const { data: lastStep, error: sortError } = await supabase
    .from("production_steps")
    .select("sort_order")
    .eq("project_item_id", projectItemId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sortError) {
    return { data: null, error: sortError.message };
  }

  const startOrder = (lastStep?.sort_order ?? -1) + 1;

  const rows = steps.map((step, index) => ({
    project_id: projectId,
    project_item_id: projectItemId,
    name: step.name,
    status: "pending" as const,
    notes: step.notes,
    sort_order: startOrder + index,
  }));

  const { data, error } = await supabase
    .from("production_steps")
    .insert(rows)
    .select("*");

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProductionStep[], error: null };
}
