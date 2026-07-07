"use client";

import { useState } from "react";

import { FieldNoteDeleteDialog } from "@/components/projects/field-note-delete-dialog";
import { FieldNoteFormSheet } from "@/components/projects/field-note-form-sheet";
import { FieldNoteList } from "@/components/projects/field-note-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/lib/ui/empty-state";
import { tr } from "@/lib/i18n/tr";
import type { FieldNote } from "@/lib/types/database";

type ProjectFieldNotesPanelProps = {
  projectId: string;
  notes: FieldNote[];
  autoOpenCreate?: boolean;
};

export function ProjectFieldNotesPanel({
  projectId,
  notes,
  autoOpenCreate = false,
}: ProjectFieldNotesPanelProps) {
  const [formOpen, setFormOpen] = useState(autoOpenCreate);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<FieldNote | undefined>();
  const [deletingNote, setDeletingNote] = useState<FieldNote | undefined>();

  function openCreate() {
    setEditingNote(undefined);
    setFormOpen(true);
  }

  function openEdit(note: FieldNote) {
    setEditingNote(note);
    setFormOpen(true);
  }

  function openDelete(note: FieldNote) {
    setDeletingNote(note);
    setDeleteOpen(true);
  }

  function handleFormOpenChange(nextOpen: boolean) {
    setFormOpen(nextOpen);
    if (!nextOpen) {
      setEditingNote(undefined);
    }
  }

  function handleDeleteOpenChange(nextOpen: boolean) {
    setDeleteOpen(nextOpen);
    if (!nextOpen) {
      setDeletingNote(undefined);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <CardTitle>{tr.fieldNotes}</CardTitle>
          <Button onClick={openCreate}>{tr.fieldNoteCreate}</Button>
        </CardHeader>
        <CardContent>
          {notes.length === 0 ? (
            <EmptyState compact>{tr.fieldNotesEmpty}</EmptyState>
          ) : (
            <FieldNoteList notes={notes} onEdit={openEdit} onDelete={openDelete} />
          )}
        </CardContent>
      </Card>

      <FieldNoteFormSheet
        projectId={projectId}
        note={editingNote}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
      />

      {deletingNote ? (
        <FieldNoteDeleteDialog
          projectId={projectId}
          note={deletingNote}
          open={deleteOpen}
          onOpenChange={handleDeleteOpenChange}
        />
      ) : null}
    </>
  );
}
