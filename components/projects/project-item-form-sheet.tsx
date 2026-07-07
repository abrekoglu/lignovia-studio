"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveProjectItemAction } from "@/lib/actions/project-items";
import { tr } from "@/lib/i18n/tr";
import type { ProjectItem } from "@/lib/types/database";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/types/database";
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

type ProjectItemFormSheetProps = {
  projectId: string;
  item?: ProjectItem;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProjectItemFormSheet({
  projectId,
  item,
  open,
  onOpenChange,
}: ProjectItemFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(item);
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [status, setStatus] = useState<ProjectStatus>(item?.status ?? "new");

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function resetFormFields(nextItem?: ProjectItem) {
    setName(nextItem?.name ?? "");
    setDescription(nextItem?.description ?? "");
    setStatus(nextItem?.status ?? "new");
  }

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
    } else {
      resetFormFields(item);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const result = await saveProjectItemAction(projectId, item?.id ?? null, {
      name,
      status,
      description: description.trim() || null,
    });

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSheetOpen(false);
    router.refresh();
  }

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEdit ? tr.projectItemEdit : tr.projectItemCreate}</SheetTitle>
          <SheetDescription>
            {isEdit ? item?.name : tr.projectItemsTabHint}
          </SheetDescription>
        </SheetHeader>

        <form
          id="project-item-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="project-item-name">{tr.projectItemName}</Label>
            <Input
              id="project-item-name"
              name="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-item-status">{tr.projectStatus}</Label>
            <Select
              value={status}
              onValueChange={(value) => {
                if (value) setStatus(value as ProjectStatus);
              }}
              disabled={pending}
            >
              <SelectTrigger id="project-item-status" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_STATUSES.map((itemStatus) => (
                  <SelectItem key={itemStatus} value={itemStatus}>
                    {tr.status[itemStatus]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-item-description">{tr.projectDescription}</Label>
            <Textarea
              id="project-item-description"
              name="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={pending}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.projectItemSaveError}: {error}
            </p>
          ) : null}
        </form>

        <SheetFooter className="flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSheetOpen(false)}
            disabled={pending}
          >
            {tr.projectCancel}
          </Button>
          <Button type="submit" form="project-item-form" disabled={pending}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
