"use client";

import { useState } from "react";

import { ClientFormSheet } from "@/components/clients/client-form-sheet";
import { ProjectFormSheet } from "@/components/projects/project-form-sheet";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import type { Client } from "@/lib/types/database";

type ProjectsToolbarProps = {
  clients: Pick<Client, "id" | "name">[];
};

export function ProjectsToolbar({ clients }: ProjectsToolbarProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [clientOpen, setClientOpen] = useState(false);

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => setCreateOpen(true)}>{tr.projectCreate}</Button>
      <Button variant="outline" onClick={() => setClientOpen(true)}>
        {tr.clientCreate}
      </Button>
      <ProjectFormSheet
        clients={clients}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      <ClientFormSheet open={clientOpen} onOpenChange={setClientOpen} />
    </div>
  );
}
