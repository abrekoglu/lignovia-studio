import { createClient } from "@/lib/supabase/server";
import type {
  ExternalStep,
  ExternalStepStatus,
  ExternalVendorType,
} from "@/lib/types/database";

export type ExternalStepWriteInput = {
  vendor_type: ExternalVendorType;
  description: string | null;
  status: ExternalStepStatus;
  notes: string | null;
};

export async function getExternalStep(id: string): Promise<{
  data: ExternalStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep | null, error: null };
}

export async function listExternalStepsByProject(projectId: string): Promise<{
  data: ExternalStep[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep[], error: null };
}

export async function createExternalStep(
  projectId: string,
  projectItemId: string,
  input: ExternalStepWriteInput
): Promise<{
  data: ExternalStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: lastStep, error: sortError } = await supabase
    .from("external_steps")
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
    .from("external_steps")
    .insert({
      project_id: projectId,
      project_item_id: projectItemId,
      vendor_type: input.vendor_type,
      description: input.description,
      status: input.status,
      notes: input.notes,
      sort_order,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep, error: null };
}

export async function updateExternalStep(
  id: string,
  input: ExternalStepWriteInput
): Promise<{
  data: ExternalStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .update({
      vendor_type: input.vendor_type,
      description: input.description,
      status: input.status,
      notes: input.notes,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep, error: null };
}

export async function updateExternalStepStatus(
  id: string,
  status: ExternalStepStatus
): Promise<{
  data: ExternalStep | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("external_steps")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ExternalStep, error: null };
}

export async function deleteExternalStep(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("external_steps").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}
