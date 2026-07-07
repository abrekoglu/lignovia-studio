"use client";

import { ProjectInfoTab } from "@/components/projects/project-info-tab";
import { ProjectWorkTab } from "@/components/projects/project-work-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tr } from "@/lib/i18n/tr";
import type {
  ExternalStep,
  FieldNote,
  MaterialItem,
  ProductionStep,
  ProjectItem,
  Reminder,
} from "@/lib/types/database";

type ProjectDetailTabsProps = {
  projectId: string;
  description: string | null;
  reminders: Reminder[];
  remindersTotal: number;
  projectMaterials: MaterialItem[];
  materialItemsTotal: number;
  projectItems: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
  fieldNotes: FieldNote[];
  suggestTemplates?: boolean;
  defaultTab?: "work" | "info";
  addFieldNote?: boolean;
};

export function ProjectDetailTabs({
  projectId,
  description,
  reminders,
  remindersTotal,
  projectMaterials,
  materialItemsTotal,
  projectItems,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  fieldNotes,
  suggestTemplates = false,
  defaultTab = "work",
  addFieldNote = false,
}: ProjectDetailTabsProps) {
  return (
    <Tabs defaultValue={defaultTab} className="gap-4">
      <TabsList variant="line" className="grid w-full grid-cols-2">
        <TabsTrigger value="work">{tr.projectDetailTabWork}</TabsTrigger>
        <TabsTrigger value="info">{tr.projectDetailTabInfo}</TabsTrigger>
      </TabsList>

      <TabsContent value="work">
        <ProjectWorkTab
          projectId={projectId}
          projectItems={projectItems}
          stepsByItemId={stepsByItemId}
          externalStepsByItemId={externalStepsByItemId}
          materialItemsByItemId={materialItemsByItemId}
          suggestTemplates={suggestTemplates}
        />
      </TabsContent>

      <TabsContent value="info">
        <ProjectInfoTab
          projectId={projectId}
          description={description}
          reminders={reminders}
          remindersTotal={remindersTotal}
          projectMaterials={projectMaterials}
          materialItemsTotal={materialItemsTotal}
          fieldNotes={fieldNotes}
          addFieldNote={addFieldNote}
        />
      </TabsContent>
    </Tabs>
  );
}
