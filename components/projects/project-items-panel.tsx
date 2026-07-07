"use client";

import { useState } from "react";

import { ProjectItemDeleteDialog } from "@/components/projects/project-item-delete-dialog";
import { ProjectItemFormSheet } from "@/components/projects/project-item-form-sheet";
import { ProjectItemList } from "@/components/projects/project-item-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tr } from "@/lib/i18n/tr";
import type {
  ExternalStep,
  MaterialItem,
  ProductionStep,
  ProjectItem,
} from "@/lib/types/database";

type ProjectItemsPanelProps = {
  projectId: string;
  items: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
};

export function ProjectItemsPanel({
  projectId,
  items,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
}: ProjectItemsPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectItem | undefined>();
  const [deletingItem, setDeletingItem] = useState<ProjectItem | undefined>();

  function openCreate() {
    setEditingItem(undefined);
    setFormOpen(true);
  }

  function openEdit(item: ProjectItem) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function openDelete(item: ProjectItem) {
    setDeletingItem(item);
    setDeleteOpen(true);
  }

  function handleFormOpenChange(nextOpen: boolean) {
    setFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingItem(undefined);
    }
  }

  function handleDeleteOpenChange(nextOpen: boolean) {
    setDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingItem(undefined);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>{tr.projectItems}</CardTitle>
            <CardDescription>{tr.projectItemsTabHint}</CardDescription>
          </div>
          <Button onClick={openCreate}>{tr.projectItemCreate}</Button>
        </CardHeader>
        <CardContent>
          <ProjectItemList
            items={items}
            stepsByItemId={stepsByItemId}
            externalStepsByItemId={externalStepsByItemId}
            materialItemsByItemId={materialItemsByItemId}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      <ProjectItemFormSheet
        projectId={projectId}
        item={editingItem}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
      />

      {deletingItem ? (
        <ProjectItemDeleteDialog
          projectId={projectId}
          itemId={deletingItem.id}
          itemName={deletingItem.name}
          open={deleteOpen}
          onOpenChange={handleDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
