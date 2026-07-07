import { createClient } from "@/lib/supabase/server";
import type { MaterialItem } from "@/lib/types/database";

export type MaterialItemWriteInput = {
  name: string;
  quantity: number;
  unit: string;
  notes: string | null;
};

export async function listMaterialItemsByProject(projectId: string): Promise<{
  data: MaterialItem[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("material_items")
    .select("*")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as MaterialItem[], error: null };
}

async function nextSortOrder(
  projectId: string,
  projectItemId: string | null
): Promise<{ sort_order: number; error: string | null }> {
  const supabase = await createClient();

  let query = supabase
    .from("material_items")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1);

  if (projectItemId) {
    query = query.eq("project_item_id", projectItemId);
  } else {
    query = query.is("project_item_id", null);
  }

  const { data: lastItem, error } = await query.maybeSingle();

  if (error) {
    return { sort_order: 0, error: error.message };
  }

  return { sort_order: (lastItem?.sort_order ?? -1) + 1, error: null };
}

export async function createMaterialItem(
  projectId: string,
  projectItemId: string | null,
  input: MaterialItemWriteInput
): Promise<{
  data: MaterialItem | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { sort_order, error: sortError } = await nextSortOrder(
    projectId,
    projectItemId
  );

  if (sortError) {
    return { data: null, error: sortError };
  }

  const { data, error } = await supabase
    .from("material_items")
    .insert({
      project_id: projectId,
      project_item_id: projectItemId,
      name: input.name,
      quantity: input.quantity,
      unit: input.unit,
      notes: input.notes,
      sort_order,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as MaterialItem, error: null };
}

export async function updateMaterialItem(
  id: string,
  input: MaterialItemWriteInput
): Promise<{
  data: MaterialItem | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("material_items")
    .update({
      name: input.name,
      quantity: input.quantity,
      unit: input.unit,
      notes: input.notes,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as MaterialItem, error: null };
}

export async function deleteMaterialItem(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("material_items").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}
