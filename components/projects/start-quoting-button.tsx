"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { startQuotingAction } from "@/lib/actions/quote";
import { tr } from "@/lib/i18n/tr";

type StartQuotingButtonProps = {
  projectId: string;
};

export function StartQuotingButton({ projectId }: StartQuotingButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartQuoting() {
    setPending(true);
    setError(null);

    const result = await startQuotingAction(projectId);

    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <Button
        type="button"
        disabled={pending}
        onClick={() => void handleStartQuoting()}
      >
        {pending ? tr.quoteStarting : tr.quoteStartAction}
      </Button>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
