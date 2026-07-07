import { ProjectItemsPanel } from "@/components/projects/project-items-panel";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";

type ProjectWorkTabProps = {
  projectId: string;
  projectTitle: string;
  projectItems: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
  suggestTemplates?: boolean;
  suggestComponents?: boolean;
};

export function ProjectWorkTab({
  projectId,
  projectTitle,
  projectItems,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  suggestTemplates = false,
  suggestComponents = false,
}: ProjectWorkTabProps) {
  return (
    <ProjectItemsPanel
      projectId={projectId}
      projectTitle={projectTitle}
      items={projectItems}
      stepsByItemId={stepsByItemId}
      externalStepsByItemId={externalStepsByItemId}
      materialItemsByItemId={materialItemsByItemId}
      suggestTemplates={suggestTemplates}
      suggestComponents={suggestComponents}
    />
  );
}
