"use client";

import { useState } from "react";

import { ClientFormSheet } from "@/components/clients/client-form-sheet";
import { ClientPhoneLinks } from "@/components/projects/client-phone-links";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { Client } from "@/lib/types/database";

type ClientHeaderProps = {
  client: Client;
  projectId: string;
};

export function ClientHeader({ client, projectId }: ClientHeaderProps) {
  const [editOpen, setEditOpen] = useState(false);

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className={typography.bodyMuted}>{client.name}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-muted-foreground"
          onClick={() => setEditOpen(true)}
        >
          {tr.clientEdit}
        </Button>
      </div>
      <ClientPhoneLinks phone={client.phone} />
      <ClientFormSheet
        client={client}
        projectId={projectId}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </div>
  );
}
