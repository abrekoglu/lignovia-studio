import { ProjectFieldNotesPanel } from "@/components/projects/project-field-notes-panel";
import { ProjectMaterialsPanel } from "@/components/projects/project-materials-panel";
import { ProjectRemindersPanel } from "@/components/reminders/project-reminders-panel";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { FieldNote, MaterialItem, Reminder } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type ProjectInfoTabProps = {
  projectId: string;
  description: string | null;
  reminders: Reminder[];
  remindersTotal: number;
  projectMaterials: MaterialItem[];
  materialItemsTotal: number;
  fieldNotes: FieldNote[];
  addFieldNote?: boolean;
};

export function ProjectInfoTab({
  projectId,
  description,
  reminders,
  remindersTotal,
  projectMaterials,
  materialItemsTotal,
  fieldNotes,
  addFieldNote = false,
}: ProjectInfoTabProps) {
  return (
    <div className="space-y-4">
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

      <ProjectRemindersPanel
        projectId={projectId}
        reminders={reminders}
        remindersTotal={remindersTotal}
      />

      <ProjectFieldNotesPanel
        projectId={projectId}
        notes={fieldNotes}
        autoOpenCreate={addFieldNote}
      />

      <ProjectMaterialsPanel
        projectId={projectId}
        items={projectMaterials}
        materialItemsTotal={materialItemsTotal}
      />
    </div>
  );
}
