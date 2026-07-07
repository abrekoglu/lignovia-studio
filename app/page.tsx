import Link from "next/link";

import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export default async function Home() {
  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, title, status")
    .limit(5);

  const dbStatus = error
    ? error.code === "PGRST205"
      ? "Bağlantı OK — migration henüz uygulanmadı (npm run db:setup)"
      : `Bağlantı hatası: ${error.message}`
    : projects?.length
      ? `Supabase OK — ${projects.length} proje`
      : "Supabase OK — tablolar hazır, seed bekliyor";

  return (
    <AppShell
      title={tr.appName}
      subtitle={tr.appTagline}
      mainClassName="flex flex-col items-center justify-center gap-6"
    >
      <div className="max-w-md space-y-3 text-center">
        <p className={typography.sectionTitle}>V1-B migration hazır</p>
        <p className={typography.bodyMuted}>
          Tablolar ve Kozmetik dükkanı seed dosyaları oluşturuldu
        </p>
        <p className={cn("rounded-md border bg-muted/40 px-3 py-2", typography.caption)}>
          {dbStatus}
        </p>
        {projects && projects.length > 0 && (
          <ul className={cn("text-left", typography.bodyMuted)}>
            {projects.map((project) => (
              <li key={project.id}>
                {project.title} ({project.status})
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link href="/projects" className={cn(buttonVariants())}>
        {tr.projects}
      </Link>
    </AppShell>
  );
}
