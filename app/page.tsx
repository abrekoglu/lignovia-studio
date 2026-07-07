import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { tr } from "@/lib/i18n/tr";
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
    <div className="flex min-h-full flex-col bg-background">
      <header className="border-b px-6 py-4">
        <h1 className="text-xl font-semibold">{tr.appName}</h1>
        <p className="text-sm text-muted-foreground">{tr.appTagline}</p>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
        <div className="max-w-md space-y-3 text-center">
          <p className="text-lg font-medium">V1-B migration hazır</p>
          <p className="text-sm text-muted-foreground">
            Tablolar ve Kozmetik dükkanı seed dosyaları oluşturuldu
          </p>
          <p className="rounded-md border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            {dbStatus}
          </p>
          {projects && projects.length > 0 && (
            <ul className="text-left text-sm text-muted-foreground">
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
      </main>
    </div>
  );
}
