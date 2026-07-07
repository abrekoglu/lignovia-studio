"use client";

import { useState } from "react";

import { MaterialItemDeleteDialog } from "@/components/projects/material-item-delete-dialog";
import { MaterialItemFormSheet } from "@/components/projects/material-item-form-sheet";
import { MaterialItemList } from "@/components/projects/material-item-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { MaterialItem } from "@/lib/types/database";

type ProjectMaterialsPanelProps = {
  projectId: string;
  items: MaterialItem[];
  materialItemsTotal: number;
};

export function ProjectMaterialsPanel({
  projectId,
  items,
  materialItemsTotal,
}: ProjectMaterialsPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MaterialItem | undefined>();
  const [deletingItem, setDeletingItem] = useState<MaterialItem | undefined>();

  function openCreate() {
    setEditingItem(undefined);
    setFormOpen(true);
  }

  function openEdit(item: MaterialItem) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function openDelete(item: MaterialItem) {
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

  const showEmptyState = items.length === 0 && materialItemsTotal === 0;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>{tr.materialItems}</CardTitle>
            <CardDescription>{tr.projectLevelMaterialsHint}</CardDescription>
          </div>
          <Button onClick={openCreate}>{tr.materialItemCreate}</Button>
        </CardHeader>
        <CardContent>
          {showEmptyState ? (
            <p
              className={`rounded-lg border border-dashed px-4 py-6 text-center ${typography.bodyMuted}`}
            >
              {tr.materialItemsEmpty}
            </p>
          ) : items.length > 0 ? (
            <MaterialItemList
              items={items}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ) : (
            <p className={typography.bodyMuted}>{tr.projectLevelMaterialsEmpty}</p>
          )}
        </CardContent>
      </Card>

      <MaterialItemFormSheet
        projectId={projectId}
        projectItemId={null}
        item={editingItem}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
      />

      {deletingItem ? (
        <MaterialItemDeleteDialog
          projectId={projectId}
          item={deletingItem}
          open={deleteOpen}
          onOpenChange={handleDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
