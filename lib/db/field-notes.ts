import { createClient } from "@/lib/supabase/server";
import type { FieldNote } from "@/lib/types/database";

export type FieldNoteWriteInput = {
  content: string;
  measurements: string | null;
  photo_urls?: string[];
};

export async function listFieldNotesByProject(projectId: string): Promise<{
  data: FieldNote[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("field_notes")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as FieldNote[], error: null };
}

export async function createFieldNote(
  projectId: string,
  input: FieldNoteWriteInput
): Promise<{
  data: FieldNote | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("field_notes")
    .insert({
      project_id: projectId,
      content: input.content,
      measurements: input.measurements,
      photo_urls: input.photo_urls ?? [],
    })
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as FieldNote, error: null };
}

export async function updateFieldNote(
  id: string,
  input: FieldNoteWriteInput
): Promise<{
  data: FieldNote | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("field_notes")
    .update({
      content: input.content,
      measurements: input.measurements,
      photo_urls: input.photo_urls ?? [],
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as FieldNote, error: null };
}

export async function deleteFieldNote(id: string): Promise<{ error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("field_notes").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}
