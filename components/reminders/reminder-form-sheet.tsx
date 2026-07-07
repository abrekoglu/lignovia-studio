"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveReminderAction } from "@/lib/actions/reminders";
import { tr } from "@/lib/i18n/tr";
import {
  REMINDER_TYPES,
  type Project,
  type Reminder,
  type ReminderType,
} from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

type ReminderFormSheetProps = {
  projectId?: string;
  projectItemId: string | null;
  projects?: Pick<Project, "id" | "title">[];
  reminder?: Reminder;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type ReminderFormBodyProps = {
  projectId?: string;
  projectItemId: string | null;
  projects?: Pick<Project, "id" | "title">[];
  reminder?: Reminder;
  onClose: () => void;
};

function ReminderFormBody({
  projectId: initialProjectId,
  projectItemId,
  projects,
  reminder,
  onClose,
}: ReminderFormBodyProps) {
  const router = useRouter();
  const isEdit = Boolean(reminder);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reminderType, setReminderType] = useState<ReminderType>(
    reminder?.reminder_type ?? "other"
  );
  const [selectedProjectId, setSelectedProjectId] = useState(
    initialProjectId ?? reminder?.project_id ?? projects?.[0]?.id ?? ""
  );

  const showProjectSelect = !isEdit && Boolean(projects?.length);
  const resolvedProjectId = isEdit
    ? (reminder?.project_id ?? initialProjectId)
    : selectedProjectId;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    if (!resolvedProjectId) {
      setPending(false);
      setError(tr.reminderProjectRequired);
      return;
    }

    const formData = new FormData(event.currentTarget);

    const result = await saveReminderAction(
      resolvedProjectId,
      projectItemId,
      reminder?.id ?? null,
      {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        reminder_type: reminderType,
        due_date: String(formData.get("due_date") ?? "") || null,
        is_done: formData.get("is_done") === "on",
      }
    );

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
    router.refresh();
  }

  return (
    <>
      <form
        id="reminder-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 px-4"
      >
        {showProjectSelect ? (
          <div className="space-y-2">
            <Label htmlFor="reminder-project">{tr.reminderProject}</Label>
            <Select
              value={selectedProjectId}
              onValueChange={(value) => {
                if (value) setSelectedProjectId(value);
              }}
              disabled={pending}
            >
              <SelectTrigger id="reminder-project" className="w-full">
                <SelectValue placeholder={tr.reminderProjectPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                {projects!.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="reminder-title">{tr.reminderTitle}</Label>
          <Input
            id="reminder-title"
            name="title"
            required
            defaultValue={reminder?.title ?? ""}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reminder-type">{tr.reminderTypeLabel}</Label>
          <Select
            value={reminderType}
            onValueChange={(value) => setReminderType(value as ReminderType)}
            disabled={pending}
          >
            <SelectTrigger id="reminder-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REMINDER_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {tr.reminderType[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reminder-due-date">{tr.reminderDueDate}</Label>
          <Input
            id="reminder-due-date"
            name="due_date"
            type="date"
            defaultValue={reminder?.due_date ?? ""}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reminder-description">{tr.reminderDescription}</Label>
          <Textarea
            id="reminder-description"
            name="description"
            rows={4}
            defaultValue={reminder?.description ?? ""}
            disabled={pending}
          />
        </div>

        {isEdit ? (
          <div className="flex items-center gap-2">
            <input
              id="reminder-is-done"
              name="is_done"
              type="checkbox"
              defaultChecked={reminder?.is_done ?? false}
              disabled={pending}
              className="size-4 rounded border border-input"
            />
            <Label htmlFor="reminder-is-done">{tr.reminderIsDone}</Label>
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {tr.reminderSaveError}: {error}
          </p>
        ) : null}
      </form>

      <SheetFooter className="flex-row justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={pending}
        >
          {tr.projectCancel}
        </Button>
        <Button type="submit" form="reminder-form" disabled={pending}>
          {pending ? tr.projectSaving : tr.projectSave}
        </Button>
      </SheetFooter>
    </>
  );
}

export function ReminderFormSheet({
  projectId,
  projectItemId,
  projects,
  reminder,
  open,
  onOpenChange,
}: ReminderFormSheetProps) {
  const isEdit = Boolean(reminder);
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;
  const formKey = reminder?.id ?? "new";

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {isEdit ? tr.reminderEdit : tr.reminderCreate}
          </SheetTitle>
          <SheetDescription>
            {isEdit ? reminder!.title : tr.reminderCreateHint}
          </SheetDescription>
        </SheetHeader>

        {sheetOpen ? (
          <ReminderFormBody
            key={formKey}
            projectId={projectId}
            projectItemId={projectItemId}
            projects={projects}
            reminder={reminder}
            onClose={() => setSheetOpen(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
