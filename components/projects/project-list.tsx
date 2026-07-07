import Link from "next/link";

import { formatProjectDeadline } from "@/lib/format/deadline";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { ProjectWithClient } from "@/lib/types/database";
import { cn } from "@/lib/utils";

import { StatusBadge } from "./status-badge";

type ProjectListProps = {
  projects: ProjectWithClient[];
};

export function ProjectList({ projects }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <p
        className={cn(
          "rounded-lg border border-dashed px-4 py-8 text-center",
          typography.bodyMuted
        )}
      >
        {tr.projectsEmpty}
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-lg border">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            href={`/projects/${project.id}`}
            className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <p className={cn("truncate", typography.emphasis)}>{project.title}</p>
              <p className={typography.bodyMuted}>{project.client.name}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 sm:justify-end">
              <StatusBadge status={project.status} />
              <span className={typography.bodyMuted}>
                {formatProjectDeadline(project.deadline, project.priority)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
