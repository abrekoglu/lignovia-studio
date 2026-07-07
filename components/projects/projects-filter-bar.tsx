"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tr } from "@/lib/i18n/tr";
import { PROJECT_STATUSES, type Client } from "@/lib/types/database";

type ProjectsFilterBarProps = {
  clients: Pick<Client, "id" | "name">[];
};

const ALL_VALUE = "__all__";

export function ProjectsFilterBar({ clients }: ProjectsFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "";
  const clientId = searchParams.get("client") ?? "";
  const hasFilters = Boolean(status || clientId);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== ALL_VALUE) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const query = params.toString();
    router.push(query ? `/projects?${query}` : "/projects");
  }

  function clearFilters() {
    router.push("/projects");
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-2">
        <Label htmlFor="project-filter-status">{tr.projectFilterStatus}</Label>
        <Select
          value={status || ALL_VALUE}
          onValueChange={(value) => {
            if (value) updateParam("status", value);
          }}
        >
          <SelectTrigger id="project-filter-status" className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>{tr.projectFilterAll}</SelectItem>
            {PROJECT_STATUSES.map((projectStatus) => (
              <SelectItem key={projectStatus} value={projectStatus}>
                {tr.status[projectStatus]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-filter-client">{tr.projectFilterClient}</Label>
        <Select
          value={clientId || ALL_VALUE}
          onValueChange={(value) => {
            if (value) updateParam("client", value);
          }}
        >
          <SelectTrigger id="project-filter-client" className="w-[220px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>{tr.projectFilterAll}</SelectItem>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.id}>
                {client.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters ? (
        <Button type="button" variant="ghost" onClick={clearFilters}>
          {tr.projectFilterClear}
        </Button>
      ) : null}
    </div>
  );
}
