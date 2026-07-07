"use client";

import { FieldNoteList } from "@/components/projects/field-note-list";
import { ProjectItemsPanel } from "@/components/projects/project-items-panel";
import { ProjectMaterialsPanel } from "@/components/projects/project-materials-panel";
import { ReminderList } from "@/components/reminders/reminder-list";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type {
  ExternalStep,
  FieldNote,
  MaterialItem,
  ProductionStep,
  ProjectItem,
  Reminder,
} from "@/lib/types/database";
import { cn } from "@/lib/utils";

type ProjectDetailTabsProps = {
  projectId: string;
  description: string | null;
  reminders: Reminder[];
  projectMaterials: MaterialItem[];
  materialItemsTotal: number;
  projectItems: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
  fieldNotes: FieldNote[];
};

export function ProjectDetailTabs({
  projectId,
  description,
  reminders,
  projectMaterials,
  materialItemsTotal,
  projectItems,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  fieldNotes,
}: ProjectDetailTabsProps) {
  return (
    <Tabs defaultValue="general" className="gap-4">
      <TabsList variant="line" className="grid w-full grid-cols-3">
        <TabsTrigger value="general">{tr.projectDetailTabGeneral}</TabsTrigger>
        <TabsTrigger value="parts">{tr.projectDetailTabParts}</TabsTrigger>
        <TabsTrigger value="records">{tr.projectDetailTabRecords}</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-4">
        {description ? (
          <Card>
            <CardHeader>
              <CardTitle>{tr.projectDescription}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={cn("whitespace-pre-wrap", typography.bodyMuted)}>
                {description}
              </p>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>{tr.reminders}</CardTitle>
          </CardHeader>
          <CardContent>
            <ReminderList reminders={reminders} />
          </CardContent>
        </Card>

        <ProjectMaterialsPanel
          projectId={projectId}
          items={projectMaterials}
          materialItemsTotal={materialItemsTotal}
        />
      </TabsContent>

      <TabsContent value="parts">
        <ProjectItemsPanel
          projectId={projectId}
          items={projectItems}
          stepsByItemId={stepsByItemId}
          externalStepsByItemId={externalStepsByItemId}
          materialItemsByItemId={materialItemsByItemId}
        />
      </TabsContent>

      <TabsContent value="records">
        <Card>
          <CardHeader>
            <CardTitle>{tr.fieldNotes}</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldNoteList notes={fieldNotes} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
