import { listFieldNotesByProject } from "@/lib/db/field-notes";
import { getProject } from "@/lib/db/projects";
import { formatFieldMeasurementsDisplay } from "@/lib/field-notes/measurements";
import type { FieldNote, ProjectItem, ProjectWithItems } from "@/lib/types/database";

export type ComponentSuggestionContext = {
  project: ProjectWithItems;
  fieldNotes: FieldNote[];
  existingComponents: ProjectItem[];
};

export async function collectComponentSuggestionContext(
  projectId: string
): Promise<{
  data: ComponentSuggestionContext | null;
  error: string | null;
}> {
  const [projectResult, fieldNotesResult] = await Promise.all([
    getProject(projectId),
    listFieldNotesByProject(projectId),
  ]);

  const error = projectResult.error ?? fieldNotesResult.error;

  if (error) {
    return { data: null, error };
  }

  if (!projectResult.data) {
    return { data: null, error: "Proje bulunamadı." };
  }

  return {
    data: {
      project: projectResult.data,
      fieldNotes: fieldNotesResult.data ?? [],
      existingComponents: projectResult.data.project_items,
    },
    error: null,
  };
}

export function serializeComponentSuggestionContext(
  context: ComponentSuggestionContext
): string {
  const payload = {
    project: {
      id: context.project.id,
      title: context.project.title,
      status: context.project.status,
      description: context.project.description,
      client_name: context.project.client.name,
    },
    field_notes: context.fieldNotes.map((note) => ({
      content: note.content,
      measurements: formatFieldMeasurementsDisplay(note.measurements),
      photo_count: note.photo_urls.length,
    })),
    existing_components: context.existingComponents.map((item) => ({
      name: item.name,
      description: item.description,
    })),
  };

  return JSON.stringify(payload, null, 2);
}
