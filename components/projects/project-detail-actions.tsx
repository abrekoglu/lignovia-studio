"use client";

import { useState } from "react";

import { ProjectDeleteDialog } from "@/components/projects/project-delete-dialog";
import { ProjectFormSheet } from "@/components/projects/project-form-sheet";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import type { Client, Project } from "@/lib/types/database";

type ProjectDetailActionsProps = {
  project: Project;
  clients: Pick<Client, "id" | "name">[];
};

export function ProjectDetailActions({ project, clients }: ProjectDetailActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => setEditOpen(true)}>
        {tr.projectEdit}
      </Button>
      <ProjectFormSheet
        clients={clients}
        project={project}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
        {tr.projectDelete}
      </Button>
      <ProjectDeleteDialog
        projectId={project.id}
        projectTitle={project.title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  );
}
