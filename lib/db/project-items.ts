import { createClient } from "@/lib/supabase/server";
import type { ProjectItem, ProjectStatus } from "@/lib/types/database";

export type ProjectItemWriteInput = {
  name: string;
  status: ProjectStatus;
  description: string | null;
};

export async function createProjectItem(
  projectId: string,
  input: ProjectItemWriteInput
): Promise<{
  data: ProjectItem | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data: lastItem, error: sortError } = await supabase
    .from("project_items")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sortError) {
    return { data: null, error: sortError.message };
  }

  const sort_order = (lastItem?.sort_order ?? -1) + 1;

  const { data, error } = await supabase
    .from("project_items")
    .insert({
      project_id: projectId,
      name: input.name,
      status: input.status,
      description: input.description,
      sort_order,
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectItem, error: null };
}

export async function updateProjectItem(
  id: string,
  input: ProjectItemWriteInput
): Promise<{
  data: ProjectItem | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("project_items")
    .update({
      name: input.name,
      status: input.status,
      description: input.description,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectItem, error: null };
}

export async function getProjectItem(id: string): Promise<{
  data: ProjectItem | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("project_items")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectItem | null, error: null };
}

export async function deleteProjectItem(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("project_items").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export type ProjectItemBulkInput = {
  name: string;
  description: string | null;
};

export async function bulkCreateProjectItems(
  projectId: string,
  items: ProjectItemBulkInput[],
  status: ProjectStatus = "new"
): Promise<{
  data: ProjectItem[] | null;
  error: string | null;
}> {
  if (items.length === 0) {
    return { data: [], error: null };
  }

  const supabase = await createClient();

  const { data: lastItem, error: sortError } = await supabase
    .from("project_items")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (sortError) {
    return { data: null, error: sortError.message };
  }

  const startOrder = (lastItem?.sort_order ?? -1) + 1;

  const rows = items.map((item, index) => ({
    project_id: projectId,
    name: item.name,
    status,
    description: item.description,
    sort_order: startOrder + index,
  }));

  const { data, error } = await supabase
    .from("project_items")
    .insert(rows)
    .select("*");

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ProjectItem[], error: null };
}
