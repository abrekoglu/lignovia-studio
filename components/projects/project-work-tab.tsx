import { ProjectItemsPanel } from "@/components/projects/project-items-panel";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";

type ProjectWorkTabProps = {
  projectId: string;
  projectItems: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
  suggestTemplates?: boolean;
};

export function ProjectWorkTab({
  projectId,
  projectItems,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  suggestTemplates = false,
}: ProjectWorkTabProps) {
  return (
    <ProjectItemsPanel
      projectId={projectId}
      items={projectItems}
      stepsByItemId={stepsByItemId}
      externalStepsByItemId={externalStepsByItemId}
      materialItemsByItemId={materialItemsByItemId}
      suggestTemplates={suggestTemplates}
    />
  );
}
