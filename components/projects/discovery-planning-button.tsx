"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { startPlanningAction } from "@/lib/actions/project-spec";
import { tr } from "@/lib/i18n/tr";

type DiscoveryPlanningButtonProps = {
  projectId: string;
  disabled?: boolean;
};

export function DiscoveryPlanningButton({
  projectId,
  disabled = false,
}: DiscoveryPlanningButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartPlanning() {
    setPending(true);
    setError(null);

    const result = await startPlanningAction(projectId);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.push(`/projects/${projectId}?tab=work&suggestComponents=1`);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || pending}
        onClick={() => void handleStartPlanning()}
      >
        {pending ? tr.projectSaving : tr.discoveryCtaStartPlanning}
      </Button>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
