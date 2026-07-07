"use client";

import { useState } from "react";

import { ProjectFormSheet } from "@/components/projects/project-form-sheet";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { Client } from "@/lib/types/database";
import { cn } from "@/lib/utils";
import { listSurface } from "@/lib/ui/surface-styles";

type TodayQuickActionsProps = {
  clients: Pick<Client, "id" | "name">[];
};

export function TodayQuickActions({ clients }: TodayQuickActionsProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <div className={cn(listSurface, "px-4 py-4")}>
        <p className={cn("mb-3", typography.bodyMuted)}>{tr.todayQuickActionsHint}</p>
        <Button onClick={() => setCreateOpen(true)}>{tr.projectCreate}</Button>
      </div>
      <ProjectFormSheet
        clients={clients}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </>
  );
}
