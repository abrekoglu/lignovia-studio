"use server";

import { revalidatePath } from "next/cache";

import {
  createFieldNote,
  deleteFieldNote,
  updateFieldNote,
  type FieldNoteWriteInput,
} from "@/lib/db/field-notes";
import { serializeFieldMeasurements } from "@/lib/field-notes/measurements";
import type { FieldMeasurement } from "@/lib/field-notes/measurements";

export type FieldNoteActionResult = {
  error: string | null;
  fieldNoteId?: string;
  projectId?: string;
};

function parseFieldNoteInput(raw: {
  content: string;
  measurements: FieldMeasurement[] | string | null;
  photo_urls?: string[];
}): {
  input: FieldNoteWriteInput | null;
  error: string | null;
} {
  const content = raw.content.trim();
  if (!content) {
    return { input: null, error: "Not içeriği gerekli." };
  }

  let measurements: string | null = null;
  if (Array.isArray(raw.measurements)) {
    measurements = serializeFieldMeasurements(raw.measurements);
  } else {
    measurements = raw.measurements?.trim() || null;
  }

  return {
    input: {
      content,
      measurements,
      photo_urls: raw.photo_urls ?? [],
    },
    error: null,
  };
}

export async function saveFieldNoteAction(
  projectId: string,
  fieldNoteId: string | null,
  raw: {
    content: string;
    measurements: FieldMeasurement[] | string | null;
    photo_urls?: string[];
  }
): Promise<FieldNoteActionResult> {
  const parsed = parseFieldNoteInput(raw);
  if (parsed.error || !parsed.input) {
    return { error: parsed.error };
  }

  const result = fieldNoteId
    ? await updateFieldNote(fieldNoteId, parsed.input)
    : await createFieldNote(projectId, parsed.input);

  if (result.error || !result.data) {
    return { error: result.error ?? "Saha notu kaydedilemedi." };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    error: null,
    fieldNoteId: result.data.id,
    projectId: result.data.project_id ?? projectId,
  };
}

export async function deleteFieldNoteAction(
  projectId: string,
  fieldNoteId: string
): Promise<FieldNoteActionResult> {
  const { error } = await deleteFieldNote(fieldNoteId);

  if (error) {
    return { error };
  }

  revalidatePath(`/projects/${projectId}`);

  return { error: null, projectId };
}
