import { formatProjectDeadline } from "@/lib/format/deadline";
import { DataRow } from "@/lib/ui/data-row";
import { EmptyState } from "@/lib/ui/empty-state";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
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
    return <EmptyState>{tr.projectsEmpty}</EmptyState>;
  }

  return (
    <ul className={cn(listSurface, listSurfaceDivider)}>
      {projects.map((project) => (
        <DataRow
          key={project.id}
          as="li"
          href={`/projects/${project.id}`}
          trailing={
            <>
              <StatusBadge status={project.status} />
              <span className={typography.bodyMuted}>
                {formatProjectDeadline(project.deadline, project.priority)}
              </span>
            </>
          }
        >
          <div className="space-y-1">
            <p className={cn("truncate", typography.emphasis)}>{project.title}</p>
            <p className={typography.bodyMuted}>{project.client.name}</p>
          </div>
        </DataRow>
      ))}
    </ul>
  );
}
