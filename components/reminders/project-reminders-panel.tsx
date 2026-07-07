"use client";

import { useState } from "react";

import { ReminderDeleteDialog } from "@/components/reminders/reminder-delete-dialog";
import { ReminderFormSheet } from "@/components/reminders/reminder-form-sheet";
import { ReminderList } from "@/components/reminders/reminder-list";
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
import type { Reminder } from "@/lib/types/database";

type ProjectRemindersPanelProps = {
  projectId: string;
  reminders: Reminder[];
  remindersTotal: number;
};

export function ProjectRemindersPanel({
  projectId,
  reminders,
  remindersTotal,
}: ProjectRemindersPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | undefined>();
  const [deletingReminder, setDeletingReminder] = useState<Reminder | undefined>();

  function openCreate() {
    setEditingReminder(undefined);
    setFormOpen(true);
  }

  function openEdit(reminder: Reminder) {
    setEditingReminder(reminder);
    setFormOpen(true);
  }

  function openDelete(reminder: Reminder) {
    setDeletingReminder(reminder);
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

  const showEmptyState = reminders.length === 0 && remindersTotal === 0;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>{tr.reminders}</CardTitle>
            <CardDescription>{tr.projectLevelRemindersHint}</CardDescription>
          </div>
          <Button onClick={openCreate}>{tr.reminderCreate}</Button>
        </CardHeader>
        <CardContent>
          {showEmptyState ? (
            <p
              className={`rounded-lg border border-dashed px-4 py-6 text-center ${typography.bodyMuted}`}
            >
              {tr.remindersEmpty}
            </p>
          ) : reminders.length > 0 ? (
            <ReminderList
              reminders={reminders}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ) : (
            <p className={typography.bodyMuted}>{tr.projectLevelRemindersEmpty}</p>
          )}
        </CardContent>
      </Card>

      <ReminderFormSheet
        projectId={projectId}
        projectItemId={null}
        reminder={editingReminder}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
      />

      {deletingReminder ? (
        <ReminderDeleteDialog
          projectId={projectId}
          reminder={deletingReminder}
          open={deleteOpen}
          onOpenChange={handleDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
