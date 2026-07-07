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

function formatClientSubtitle(client: Client): string | null {
  const parts: string[] = [];

  if (client.company_name) {
    parts.push(client.company_name);
  }

  if (client.tax_id) {
    parts.push(`${tr.clientTaxId}: ${client.tax_id}`);
  }

  return parts.length > 0 ? parts.join(" · ") : null;
}

export function ClientHeader({ client, projectId }: ClientHeaderProps) {
  const [editOpen, setEditOpen] = useState(false);
  const subtitle = formatClientSubtitle(client);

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
      {subtitle ? (
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      ) : null}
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
