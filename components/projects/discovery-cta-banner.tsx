"use client";

import Link from "next/link";

import { DiscoveryPlanningButton } from "@/components/projects/discovery-planning-button";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { FieldNote } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type DiscoveryCtaBannerProps = {
  projectId: string;
  fieldNotes: FieldNote[];
};

export function DiscoveryCtaBanner({
  projectId,
  fieldNotes,
}: DiscoveryCtaBannerProps) {
  const noteCount = fieldNotes.length;
  const photoCount = fieldNotes.reduce(
    (total, note) => total + note.photo_urls.length,
    0
  );
  const measurementCount = fieldNotes.filter((note) => note.measurements?.trim()).length;
  const canStartPlanning = noteCount > 0;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-2">
        <CardTitle className={typography.sectionTitle}>{tr.discoveryCtaTitle}</CardTitle>
        <CardDescription>{tr.discoveryCtaDescription}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ul className={cn("space-y-1 text-sm text-muted-foreground", typography.bodyMuted)}>
          <li>{tr.discoveryCtaNotesCount(noteCount)}</li>
          <li>{tr.discoveryCtaPhotosCount(photoCount)}</li>
          <li>{tr.discoveryCtaMeasurementsCount(measurementCount)}</li>
        </ul>
        <div className="flex flex-col gap-2 sm:items-end">
          <Link
            href={`/projects/${projectId}?tab=info&addFieldNote=1`}
            className={buttonVariants()}
          >
            {tr.discoveryCtaAction}
          </Link>
          {canStartPlanning ? (
            <DiscoveryPlanningButton projectId={projectId} />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
