import Link from "next/link";

import { ProjectList } from "@/components/projects/project-list";
import { buttonVariants } from "@/components/ui/button";
import { listProjects } from "@/lib/db/projects";
import { tr } from "@/lib/i18n/tr";
import { cn } from "@/lib/utils";
export default async function ProjectsPage() {
  const { data: projects, error } = await listProjects();

  return (
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{tr.projects}</h1>
            <p className="text-sm text-muted-foreground">{tr.appTagline}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/calendar" className={cn(buttonVariants({ variant: "outline" }))}>
              {tr.calendar}
            </Link>
            <Link href="/" className={cn(buttonVariants({ variant: "ghost" }))}>
              {tr.dashboard}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 p-6">
        {error ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {tr.projectsLoadError}: {error}
          </p>
        ) : (
          <ProjectList projects={projects ?? []} />
        )}
      </main>
    </div>
  );
}
