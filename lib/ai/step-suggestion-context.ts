import { listExternalStepsByProject } from "@/lib/db/external-steps";
import { listMaterialItemsByProject } from "@/lib/db/material-items";
import { getProjectItem } from "@/lib/db/project-items";
import { listProductionStepsByProject } from "@/lib/db/production-steps";
import { getProject } from "@/lib/db/projects";
import { PRODUCTION_STEP_TEMPLATES } from "@/lib/production-step-templates";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
  ProjectWithItems,
} from "@/lib/types/database";

export type StepSuggestionContext = {
  project: ProjectWithItems;
  component: ProjectItem;
  existingSteps: ProductionStep[];
  externalSteps: ExternalStep[];
  materials: MaterialItem[];
  otherComponents: ProjectItem[];
  templates: { id: string; name: string; description: string; step_names: string[] }[];
};

export async function collectStepSuggestionContext(
  projectId: string,
  projectItemId: string
): Promise<{
  data: StepSuggestionContext | null;
  error: string | null;
}> {
  const [projectResult, componentResult, stepsResult, externalResult, materialsResult] =
    await Promise.all([
      getProject(projectId),
      getProjectItem(projectItemId),
      listProductionStepsByProject(projectId),
      listExternalStepsByProject(projectId),
      listMaterialItemsByProject(projectId),
    ]);

  const error =
    projectResult.error ??
    componentResult.error ??
    stepsResult.error ??
    externalResult.error ??
    materialsResult.error;

  if (error) {
    return { data: null, error };
  }

  if (!projectResult.data) {
    return { data: null, error: "Proje bulunamadı." };
  }

  if (!componentResult.data || componentResult.data.project_id !== projectId) {
    return { data: null, error: "Bileşen bulunamadı." };
  }

  const component = componentResult.data;
  const existingSteps = (stepsResult.data ?? []).filter(
    (step) => step.project_item_id === projectItemId
  );
  const externalSteps = (externalResult.data ?? []).filter(
    (step) => step.project_item_id === projectItemId
  );
  const materials = (materialsResult.data ?? []).filter(
    (item) => item.project_item_id === projectItemId
  );
  const otherComponents = projectResult.data.project_items.filter(
    (item) => item.id !== projectItemId
  );

  return {
    data: {
      project: projectResult.data,
      component,
      existingSteps,
      externalSteps,
      materials,
      otherComponents,
      templates: PRODUCTION_STEP_TEMPLATES.map((template) => ({
        id: template.id,
        name: template.name,
        description: template.description,
        step_names: template.steps.map((step) => step.name),
      })),
    },
    error: null,
  };
}

export function serializeStepSuggestionContext(context: StepSuggestionContext): string {
  const payload = {
    project: {
      id: context.project.id,
      title: context.project.title,
      status: context.project.status,
      description: context.project.description,
      deadline: context.project.deadline,
      priority: context.project.priority,
      client_name: context.project.client.name,
    },
    component: {
      id: context.component.id,
      name: context.component.name,
      status: context.component.status,
      description: context.component.description,
    },
    existing_steps: context.existingSteps.map((step) => ({
      name: step.name,
      status: step.status,
      notes: step.notes,
    })),
    external_steps: context.externalSteps.map((step) => ({
      vendor_type: step.vendor_type,
      description: step.description,
      status: step.status,
    })),
    materials: context.materials.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      notes: item.notes,
    })),
    other_components: context.otherComponents.map((item) => ({
      name: item.name,
      status: item.status,
    })),
    reference_templates: context.templates,
  };

  return JSON.stringify(payload, null, 2);
}
