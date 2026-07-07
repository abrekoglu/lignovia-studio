"use client";

import { useMemo, useState } from "react";

import { ComponentAiSheet } from "@/components/projects/component-ai-sheet";
import { ExternalStepDeleteDialog } from "@/components/projects/external-step-delete-dialog";
import { ExternalStepFormSheet } from "@/components/projects/external-step-form-sheet";
import { MaterialItemDeleteDialog } from "@/components/projects/material-item-delete-dialog";
import { MaterialItemFormSheet } from "@/components/projects/material-item-form-sheet";
import { ProductionStepAiSheet } from "@/components/projects/production-step-ai-sheet";
import { ProductionStepDeleteDialog } from "@/components/projects/production-step-delete-dialog";
import { ProductionStepFormSheet } from "@/components/projects/production-step-form-sheet";
import { ProductionStepTemplateSheet } from "@/components/projects/production-step-template-sheet";
import { ProductionStepTemplateSuggestDialog } from "@/components/projects/production-step-template-suggest-dialog";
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
  projectTitle: string;
  items: ProjectItem[];
  stepsByItemId: Record<string, ProductionStep[]>;
  externalStepsByItemId: Record<string, ExternalStep[]>;
  materialItemsByItemId: Record<string, MaterialItem[]>;
  suggestTemplates?: boolean;
  suggestComponents?: boolean;
};

export function ProjectItemsPanel({
  projectId,
  projectTitle,
  items,
  stepsByItemId,
  externalStepsByItemId,
  materialItemsByItemId,
  suggestTemplates = false,
  suggestComponents = false,
}: ProjectItemsPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectItem | undefined>();
  const [deletingItem, setDeletingItem] = useState<ProjectItem | undefined>();

  const [stepFormOpen, setStepFormOpen] = useState(false);
  const [stepDeleteOpen, setStepDeleteOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<ProductionStep | undefined>();
  const [deletingStep, setDeletingStep] = useState<ProductionStep | undefined>();
  const [stepProjectItemId, setStepProjectItemId] = useState<string | undefined>();

  const [templateSheetOpen, setTemplateSheetOpen] = useState(false);
  const [templateProjectItemId, setTemplateProjectItemId] = useState<string | undefined>();
  const [aiSheetOpen, setAiSheetOpen] = useState(false);
  const [aiProjectItemId, setAiProjectItemId] = useState<string | undefined>();
  const [suggestOpen, setSuggestOpen] = useState(suggestTemplates);
  const [componentSuggestOpen, setComponentSuggestOpen] = useState(suggestComponents);

  const itemsWithoutSteps = useMemo(
    () =>
      items.filter((item) => (stepsByItemId[item.id] ?? []).length === 0).map((item) => ({
        id: item.id,
        name: item.name,
      })),
    [items, stepsByItemId]
  );

  const [externalStepFormOpen, setExternalStepFormOpen] = useState(false);
  const [externalStepDeleteOpen, setExternalStepDeleteOpen] = useState(false);
  const [editingExternalStep, setEditingExternalStep] = useState<
    ExternalStep | undefined
  >();
  const [deletingExternalStep, setDeletingExternalStep] = useState<
    ExternalStep | undefined
  >();
  const [externalStepProjectItemId, setExternalStepProjectItemId] = useState<
    string | undefined
  >();

  const [materialFormOpen, setMaterialFormOpen] = useState(false);
  const [materialDeleteOpen, setMaterialDeleteOpen] = useState(false);
  const [editingMaterialItem, setEditingMaterialItem] = useState<
    MaterialItem | undefined
  >();
  const [deletingMaterialItem, setDeletingMaterialItem] = useState<
    MaterialItem | undefined
  >();
  const [materialProjectItemId, setMaterialProjectItemId] = useState<
    string | null | undefined
  >();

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

  function openCreateStep(projectItemId: string) {
    setEditingStep(undefined);
    setStepProjectItemId(projectItemId);
    setStepFormOpen(true);
  }

  function openApplyTemplate(projectItemId: string) {
    setTemplateProjectItemId(projectItemId);
    setTemplateSheetOpen(true);
  }

  function openAiSuggest(projectItemId: string) {
    setAiProjectItemId(projectItemId);
    setAiSheetOpen(true);
  }

  function handleAiSheetOpenChange(nextOpen: boolean) {
    setAiSheetOpen(nextOpen);
    if (!nextOpen) {
      setAiProjectItemId(undefined);
    }
  }

  function handleTemplateSheetOpenChange(nextOpen: boolean) {
    setTemplateSheetOpen(nextOpen);
    if (!nextOpen) {
      setTemplateProjectItemId(undefined);
    }
  }

  function openEditStep(step: ProductionStep) {
    setEditingStep(step);
    setStepProjectItemId(step.project_item_id ?? undefined);
    setStepFormOpen(true);
  }

  function openDeleteStep(step: ProductionStep) {
    setDeletingStep(step);
    setStepDeleteOpen(true);
  }

  function handleStepFormOpenChange(nextOpen: boolean) {
    setStepFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingStep(undefined);
      setStepProjectItemId(undefined);
    }
  }

  function handleStepDeleteOpenChange(nextOpen: boolean) {
    setStepDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingStep(undefined);
    }
  }

  function openCreateExternalStep(projectItemId: string) {
    setEditingExternalStep(undefined);
    setExternalStepProjectItemId(projectItemId);
    setExternalStepFormOpen(true);
  }

  function openEditExternalStep(step: ExternalStep) {
    setEditingExternalStep(step);
    setExternalStepProjectItemId(step.project_item_id ?? undefined);
    setExternalStepFormOpen(true);
  }

  function openDeleteExternalStep(step: ExternalStep) {
    setDeletingExternalStep(step);
    setExternalStepDeleteOpen(true);
  }

  function handleExternalStepFormOpenChange(nextOpen: boolean) {
    setExternalStepFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingExternalStep(undefined);
      setExternalStepProjectItemId(undefined);
    }
  }

  function handleExternalStepDeleteOpenChange(nextOpen: boolean) {
    setExternalStepDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingExternalStep(undefined);
    }
  }

  function openCreateMaterial(projectItemId: string) {
    setEditingMaterialItem(undefined);
    setMaterialProjectItemId(projectItemId);
    setMaterialFormOpen(true);
  }

  function openEditMaterial(item: MaterialItem) {
    setEditingMaterialItem(item);
    setMaterialProjectItemId(item.project_item_id);
    setMaterialFormOpen(true);
  }

  function openDeleteMaterial(item: MaterialItem) {
    setDeletingMaterialItem(item);
    setMaterialDeleteOpen(true);
  }

  function handleMaterialFormOpenChange(nextOpen: boolean) {
    setMaterialFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingMaterialItem(undefined);
      setMaterialProjectItemId(undefined);
    }
  }

  function handleMaterialDeleteOpenChange(nextOpen: boolean) {
    setMaterialDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingMaterialItem(undefined);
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
            projectId={projectId}
            items={items}
            stepsByItemId={stepsByItemId}
            externalStepsByItemId={externalStepsByItemId}
            materialItemsByItemId={materialItemsByItemId}
            onEdit={openEdit}
            onDelete={openDelete}
            onCreateStep={openCreateStep}
            onApplyTemplate={openApplyTemplate}
            onAiSuggest={openAiSuggest}
            onEditStep={openEditStep}
            onDeleteStep={openDeleteStep}
            onCreateExternalStep={openCreateExternalStep}
            onEditExternalStep={openEditExternalStep}
            onDeleteExternalStep={openDeleteExternalStep}
            onCreateMaterial={openCreateMaterial}
            onEditMaterial={openEditMaterial}
            onDeleteMaterial={openDeleteMaterial}
          />
        </CardContent>
      </Card>

      <ProjectItemFormSheet
        key={formOpen ? (editingItem?.id ?? "new") : "idle"}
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

      {stepProjectItemId ? (
        <ProductionStepFormSheet
          projectId={projectId}
          projectItemId={stepProjectItemId}
          step={editingStep}
          open={stepFormOpen}
          onOpenChange={handleStepFormOpenChange}
        />
      ) : null}

      {deletingStep ? (
        <ProductionStepDeleteDialog
          projectId={projectId}
          stepId={deletingStep.id}
          stepName={deletingStep.name}
          open={stepDeleteOpen}
          onOpenChange={handleStepDeleteOpenChange}
        />
      ) : null}

      {templateProjectItemId ? (
        <ProductionStepTemplateSheet
          projectId={projectId}
          projectItemId={templateProjectItemId}
          existingStepCount={(stepsByItemId[templateProjectItemId] ?? []).length}
          open={templateSheetOpen}
          onOpenChange={handleTemplateSheetOpenChange}
        />
      ) : null}

      {aiProjectItemId ? (
        <ProductionStepAiSheet
          projectId={projectId}
          projectItemId={aiProjectItemId}
          componentName={
            items.find((item) => item.id === aiProjectItemId)?.name ?? ""
          }
          existingStepCount={(stepsByItemId[aiProjectItemId] ?? []).length}
          open={aiSheetOpen}
          onOpenChange={handleAiSheetOpenChange}
        />
      ) : null}

      <ProductionStepTemplateSuggestDialog
        projectId={projectId}
        itemsWithoutSteps={itemsWithoutSteps}
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
      />

      <ComponentAiSheet
        projectId={projectId}
        projectTitle={projectTitle}
        existingComponentCount={items.length}
        open={componentSuggestOpen}
        onOpenChange={setComponentSuggestOpen}
      />

      {externalStepProjectItemId ? (
        <ExternalStepFormSheet
          projectId={projectId}
          projectItemId={externalStepProjectItemId}
          step={editingExternalStep}
          open={externalStepFormOpen}
          onOpenChange={handleExternalStepFormOpenChange}
        />
      ) : null}

      {deletingExternalStep ? (
        <ExternalStepDeleteDialog
          projectId={projectId}
          step={deletingExternalStep}
          open={externalStepDeleteOpen}
          onOpenChange={handleExternalStepDeleteOpenChange}
        />
      ) : null}

      {materialProjectItemId !== undefined ? (
        <MaterialItemFormSheet
          projectId={projectId}
          projectItemId={materialProjectItemId}
          item={editingMaterialItem}
          open={materialFormOpen}
          onOpenChange={handleMaterialFormOpenChange}
        />
      ) : null}

      {deletingMaterialItem ? (
        <MaterialItemDeleteDialog
          projectId={projectId}
          item={deletingMaterialItem}
          open={materialDeleteOpen}
          onOpenChange={handleMaterialDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
