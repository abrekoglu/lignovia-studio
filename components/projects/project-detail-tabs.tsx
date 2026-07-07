"use client";

import { FieldNoteList } from "@/components/projects/field-note-list";
import { MaterialItemList } from "@/components/projects/material-item-list";
import { ProjectItemList } from "@/components/projects/project-item-list";
import { ReminderList } from "@/components/reminders/reminder-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <TabsList className="grid w-full grid-cols-3">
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
              <p className="whitespace-pre-wrap text-muted-foreground">{description}</p>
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

        <Card>
          <CardHeader>
            <CardTitle>{tr.materialItems}</CardTitle>
            <CardDescription>{tr.projectLevelMaterialsHint}</CardDescription>
          </CardHeader>
          <CardContent>
            {projectMaterials.length > 0 ? (
              <MaterialItemList items={projectMaterials} />
            ) : materialItemsTotal === 0 ? (
              <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                {tr.materialItemsEmpty}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">{tr.projectLevelMaterialsEmpty}</p>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="parts">
        <Card>
          <CardHeader>
            <CardTitle>{tr.projectItems}</CardTitle>
            <CardDescription>{tr.projectItemsTabHint}</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectItemList
              items={projectItems}
              stepsByItemId={stepsByItemId}
              externalStepsByItemId={externalStepsByItemId}
              materialItemsByItemId={materialItemsByItemId}
            />
          </CardContent>
        </Card>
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
