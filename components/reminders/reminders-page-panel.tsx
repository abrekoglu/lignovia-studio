"use client";

import { useState } from "react";

import { ReminderDeleteDialog } from "@/components/reminders/reminder-delete-dialog";
import { ReminderFormSheet } from "@/components/reminders/reminder-form-sheet";
import { ReminderList } from "@/components/reminders/reminder-list";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/lib/ui/empty-state";
import { tr } from "@/lib/i18n/tr";
import type { Project, Reminder, ReminderWithProject } from "@/lib/types/database";

type RemindersPagePanelProps = {
  reminders: ReminderWithProject[];
  projects: Pick<Project, "id" | "title">[];
};

export function RemindersPagePanel({
  reminders,
  projects,
}: RemindersPagePanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<
    ReminderWithProject | undefined
  >();
  const [deletingReminder, setDeletingReminder] = useState<
    ReminderWithProject | undefined
  >();

  function openCreate() {
    setEditingReminder(undefined);
    setFormOpen(true);
  }

  function openEdit(reminder: ReminderWithProject | Reminder) {
    setEditingReminder(reminder as ReminderWithProject);
    setFormOpen(true);
  }

  function openDelete(reminder: ReminderWithProject | Reminder) {
    setDeletingReminder(reminder as ReminderWithProject);
    setDeleteOpen(true);
  }
  function handleFormOpenChange(nextOpen: boolean) {
    setFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingReminder(undefined);
    }
  }

  function handleDeleteOpenChange(nextOpen: boolean) {
    setDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingReminder(undefined);
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={openCreate}>{tr.reminderCreate}</Button>
      </div>

      <ReminderList
        reminders={reminders}
        showProject
        showComplete
        onEdit={openEdit}
        onDelete={openDelete}
      />

      {reminders.length === 0 ? (
        <EmptyState>{tr.remindersEmpty}</EmptyState>
      ) : null}

      <ReminderFormSheet
        projects={projects}
        projectId={editingReminder?.project_id ?? undefined}
        projectItemId={editingReminder?.project_item_id ?? null}
        reminder={editingReminder}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
      />

      {deletingReminder && deletingReminder.project_id ? (
        <ReminderDeleteDialog
          projectId={deletingReminder.project_id}
          reminder={deletingReminder}
          open={deleteOpen}
          onOpenChange={handleDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
