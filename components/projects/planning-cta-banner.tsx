"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { approvePlanAction } from "@/lib/actions/project-spec";
import { StartQuotingButton } from "@/components/projects/start-quoting-button";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";

type PlanningCtaBannerProps = {
  projectId: string;
  componentCount: number;
  planApproved: boolean;
};

export function PlanningCtaBanner({
  projectId,
  componentCount,
  planApproved,
}: PlanningCtaBannerProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleApprove() {
    setPending(true);
    setError(null);
    setSuccess(null);

    const result = await approvePlanAction(projectId);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSuccess(tr.planningCtaApproveSuccess);
    router.refresh();
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-2">
        <CardTitle className={typography.sectionTitle}>{tr.planningCtaTitle}</CardTitle>
        <CardDescription>{tr.planningCtaDescription}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ul className={cn("space-y-1 text-sm text-muted-foreground", typography.bodyMuted)}>
          <li>{tr.planningCtaComponentsCount(componentCount)}</li>
          <li>
            {planApproved ? tr.planningCtaPlanApproved : tr.planningCtaPlanDraft}
          </li>
        </ul>
        <div className="flex flex-col gap-2 sm:items-end">
          {!planApproved ? (
            <>
              <Link
                href={`/projects/${projectId}?tab=work&suggestComponents=1`}
                className={buttonVariants()}
              >
                {tr.planningCtaSuggest}
              </Link>
              {componentCount > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => void handleApprove()}
                >
                  {pending ? tr.planningCtaApproving : tr.planningCtaApprove}
                </Button>
              ) : null}
            </>
          ) : (
            <StartQuotingButton projectId={projectId} />
          )}
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="text-sm text-muted-foreground">{success}</p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
