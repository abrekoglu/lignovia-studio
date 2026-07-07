"use client";

import { useState } from "react";

import { ProjectFormSheet } from "@/components/projects/project-form-sheet";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import type { Client } from "@/lib/types/database";

type ProjectsToolbarProps = {
  clients: Pick<Client, "id" | "name">[];
};

export function ProjectsToolbar({ clients }: ProjectsToolbarProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setCreateOpen(true)}>{tr.projectCreate}</Button>
      <ProjectFormSheet
        clients={clients}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
