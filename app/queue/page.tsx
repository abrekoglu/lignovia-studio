import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { ExternalQueueList } from "@/components/queue/external-queue-list";
import { WorkshopQueueList } from "@/components/queue/workshop-queue-list";
import { listExternalSupplyQueue, listWorkshopQueue } from "@/lib/db/queue";
import { tr } from "@/lib/i18n/tr";

export default async function QueuePage() {
  const [workshopResult, externalResult] = await Promise.all([
    listWorkshopQueue(),
    listExternalSupplyQueue(),
  ]);

  const loadError = workshopResult.error ?? externalResult.error;

  return (
    <AppShell title={tr.queue} subtitle={tr.queueSubtitle}>
      {loadError ? (
        <ErrorBanner message={`${tr.queueLoadError}: ${loadError}`} />
      ) : (
        <div className="space-y-8">
          <DashboardSection title={tr.queueWorkshopSection}>
            <WorkshopQueueList steps={workshopResult.data ?? []} />
          </DashboardSection>

          <DashboardSection title={tr.queueExternalSection}>
            <ExternalQueueList steps={externalResult.data ?? []} />
          </DashboardSection>
        </div>
      )}
    </AppShell>
  );
}
