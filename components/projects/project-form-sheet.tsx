"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { saveProjectAction } from "@/lib/actions/projects";
import { ClientFormSheet } from "@/components/clients/client-form-sheet";
import { tr } from "@/lib/i18n/tr";
import { isDiscoveryPhase } from "@/lib/types/project-spec";
import type { Client, Project } from "@/lib/types/database";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type ProjectPriority,
  type ProjectStatus,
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

type ProjectFormSheetProps = {
  clients: Pick<Client, "id" | "name">[];
  project?: Project;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProjectFormSheet({
  clients,
  project,
  open,
  onOpenChange,
}: ProjectFormSheetProps) {
  const router = useRouter();
  const isEdit = Boolean(project);
  const discoveryMode = isEdit ? isDiscoveryPhase(project?.spec, project?.status) : true;
  const hidePriceAndDeadline = discoveryMode;
  const hideStatusFields = !isEdit;
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [clientId, setClientId] = useState(
    project?.client_id ?? clients[0]?.id ?? ""
  );
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "new");
  const [priority, setPriority] = useState<ProjectPriority>(
    project?.priority ?? "normal"
  );
  const [clientFormOpen, setClientFormOpen] = useState(false);

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      setError(null);
    } else if (project) {
      setClientId(project.client_id);
      setStatus(project.status);
      setPriority(project.priority);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const quotedPriceRaw = String(formData.get("quoted_price") ?? "").trim();
    const quotedPrice = quotedPriceRaw ? Number(quotedPriceRaw) : null;

    const payload: Parameters<typeof saveProjectAction>[1] = {
      title: String(formData.get("title") ?? ""),
      client_id: clientId,
      status: isEdit ? status : "new",
      priority: isEdit ? priority : "normal",
      description: String(formData.get("description") ?? "") || null,
    };

    if (!hidePriceAndDeadline) {
      payload.deadline = String(formData.get("deadline") ?? "") || null;
      payload.quoted_price =
        quotedPrice !== null && !Number.isNaN(quotedPrice) ? quotedPrice : null;
    }

    const result = await saveProjectAction(project?.id ?? null, payload);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSheetOpen(false);

    const quotedToActive =
      isEdit && project?.status === "quoted" && status === "active";

    if (quotedToActive && result.projectId) {
      router.push(`/projects/${result.projectId}?suggestTemplates=1`);
      return;
    }

    router.refresh();

    if (!isEdit && result.projectId) {
      router.push(`/projects/${result.projectId}`);
    }
  }

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEdit ? tr.projectEdit : tr.projectCreate}</SheetTitle>
          <SheetDescription>
            {isEdit
              ? project?.title
              : discoveryMode
                ? tr.projectCreateDiscoveryHint
                : tr.appTagline}
          </SheetDescription>
        </SheetHeader>

        <form
          id="project-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-4"
        >
          <div className="space-y-2">
            <Label htmlFor="title">{tr.projectTitle}</Label>
            <Input
              id="title"
              name="title"
              required
              defaultValue={project?.title ?? ""}
              disabled={pending}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="client_id">{tr.projectClient}</Label>
              {!isEdit ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-muted-foreground"
                  onClick={() => setClientFormOpen(true)}
                  disabled={pending}
                >
                  {tr.clientCreate}
                </Button>
              ) : null}
            </div>
            <Select
              value={clientId}
              onValueChange={(value) => {
                if (value) setClientId(value);
              }}
              disabled={pending || clients.length === 0}
            >
              <SelectTrigger id="client_id" className="w-full">
                <SelectValue placeholder={tr.projectClient} />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEdit || !hideStatusFields ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">{tr.projectStatus}</Label>
                <Select
                  value={status}
                  onValueChange={(value) => {
                    if (value) setStatus(value as ProjectStatus);
                  }}
                  disabled={pending || !isEdit}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_STATUSES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {tr.status[item]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">{tr.projectPriority}</Label>
                <Select
                  value={priority}
                  onValueChange={(value) => {
                    if (value) setPriority(value as ProjectPriority);
                  }}
                  disabled={pending || !isEdit}
                >
                  <SelectTrigger id="priority" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_PRIORITIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {tr.priority[item]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : null}

          {!hidePriceAndDeadline ? (
            <div className="space-y-2">
              <Label htmlFor="deadline">{tr.deadline}</Label>
              <Input
                id="deadline"
                name="deadline"
                type="date"
                defaultValue={project?.deadline ?? ""}
                disabled={pending}
              />
            </div>
          ) : null}

          {!hidePriceAndDeadline ? (
            <div className="space-y-2">
              <Label htmlFor="quoted_price">{tr.projectQuotedPrice}</Label>
              <Input
                id="quoted_price"
                name="quoted_price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                defaultValue={
                  project?.quoted_price != null ? String(project.quoted_price) : ""
                }
                disabled={pending}
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="description">{tr.projectDescription}</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={project?.description ?? ""}
              disabled={pending}
              placeholder={discoveryMode ? tr.projectDescriptionDiscoveryPlaceholder : undefined}
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.projectSaveError}: {error}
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
          <Button type="submit" form="project-form" disabled={pending || !clientId}>
            {pending ? tr.projectSaving : tr.projectSave}
          </Button>
        </SheetFooter>
      </SheetContent>
      </Sheet>

      {!isEdit ? (
        <ClientFormSheet
          open={clientFormOpen}
          onOpenChange={setClientFormOpen}
          onSaved={(newClientId) => setClientId(newClientId)}
        />
      ) : null}
    </>
  );
}
