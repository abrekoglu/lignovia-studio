"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import {
  applyDailyPlanActionsAction,
  generateDailyPlanAction,
} from "@/lib/actions/daily-plan";
import type { DailyPlanItem, DailyPlanResult } from "@/lib/ai/types";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";
import { listSurface } from "@/lib/ui/surface-styles";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type DailyPlanSheetProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function DailyPlanSheet({ open, onOpenChange }: DailyPlanSheetProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [plan, setPlan] = useState<DailyPlanResult | null>(null);
  const [usedAi, setUsedAi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [applyResult, setApplyResult] = useState<string | null>(null);

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);

    if (!nextOpen) {
      setPlan(null);
      setUsedAi(false);
      setError(null);
      setApplyResult(null);
      setSelectedIds(new Set());
    }
  }

  async function loadPlan() {
    setLoading(true);
    setError(null);
    setApplyResult(null);

    const result = await generateDailyPlanAction();
    setLoading(false);

    if (result.error || !result.plan) {
      setError(result.error ?? tr.dailyPlanGenerateError);
      return;
    }

    setPlan(result.plan);
    setUsedAi(Boolean(result.usedAi));

    const defaultSelected = new Set(
      result.plan.items.filter((item) => item.actionable).map((item) => item.id)
    );
    setSelectedIds(defaultSelected);
  }

  function handleOpenChange(nextOpen: boolean) {
    setSheetOpen(nextOpen);
  }

  useEffect(() => {
    if (sheetOpen && !plan && !loading && !error) {
      void loadPlan();
    }
  }, [sheetOpen, plan, loading, error]);

  function toggleItem(item: DailyPlanItem) {
    if (!item.actionable) {
      return;
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.add(item.id);
      }
      return next;
    });
  }

  function toggleAllActionable() {
    if (!plan) {
      return;
    }

    const actionableIds = plan.items
      .filter((item) => item.actionable)
      .map((item) => item.id);

    const allSelected = actionableIds.every((id) => selectedIds.has(id));

    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(actionableIds));
    }
  }

  async function handleApply() {
    if (!plan || applying) {
      return;
    }

    const selected = plan.items.filter((item) => selectedIds.has(item.id));

    if (selected.length === 0) {
      setApplyResult(tr.dailyPlanNoSelection);
      return;
    }

    setApplying(true);
    setApplyResult(null);

    const result = await applyDailyPlanActionsAction(selected);
    setApplying(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.failedCount > 0) {
      setApplyResult(
        tr.dailyPlanApplyPartial(result.appliedCount, result.failedCount)
      );
    } else {
      setApplyResult(tr.dailyPlanApplySuccess(result.appliedCount));
    }

    router.refresh();

    if (result.appliedCount > 0 && result.failedCount === 0) {
      window.setTimeout(() => setSheetOpen(false), 1200);
    }
  }

  const actionableCount =
    plan?.items.filter((item) => item.actionable).length ?? 0;

  return (
    <Sheet open={sheetOpen} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            {tr.dailyPlanTitle}
          </SheetTitle>
          <SheetDescription>{tr.dailyPlanHint}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 py-12 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <span className={typography.bodyMuted}>{tr.dailyPlanLoading}</span>
            </div>
          ) : error ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">{error}</p>
              <Button type="button" variant="outline" onClick={() => void loadPlan()}>
                {tr.dailyPlanRetry}
              </Button>
            </div>
          ) : plan ? (
            <>
              <p className={typography.bodyMuted}>{plan.intro}</p>
              {!usedAi ? (
                <p className="text-xs text-muted-foreground">
                  {tr.dailyPlanHeuristicNote}
                </p>
              ) : null}

              {plan.items.length === 0 ? (
                <p className={typography.bodyMuted}>{tr.dailyPlanEmpty}</p>
              ) : (
                <ul className="space-y-3">
                  {plan.items.map((item) => (
                    <li key={item.id}>
                      <label
                        className={cn(
                          listSurface,
                          "flex cursor-pointer gap-3 px-3 py-3",
                          !item.actionable && "cursor-default opacity-90"
                        )}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 size-4 shrink-0 accent-primary"
                          checked={selectedIds.has(item.id)}
                          disabled={!item.actionable || applying}
                          onChange={() => toggleItem(item)}
                        />
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="flex items-start gap-2">
                            <span
                              className={cn(
                                typography.emphasis,
                                "text-sm leading-snug"
                              )}
                            >
                              {item.priority}. {item.summary}
                            </span>
                          </span>
                          <span className={cn(typography.bodyMuted, "block text-sm")}>
                            {item.detail}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.actionLabel}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}

              {applyResult ? (
                <p className="text-sm text-muted-foreground">{applyResult}</p>
              ) : null}
            </>
          ) : null}
        </div>

        {plan && plan.items.some((item) => item.actionable) ? (
          <SheetFooter className="flex-row gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={applying}
              onClick={toggleAllActionable}
            >
              {selectedIds.size === actionableCount
                ? tr.dailyPlanDeselectAll
                : tr.dailyPlanSelectAll}
            </Button>
            <Button
              type="button"
              disabled={applying || selectedIds.size === 0}
              onClick={() => void handleApply()}
            >
              {applying ? tr.dailyPlanApplying : tr.dailyPlanApply}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

type DailyPlanTriggerProps = {
  variant?: "default" | "outline";
  size?: "default" | "sm";
};

export function DailyPlanTrigger({
  variant = "default",
  size = "default",
}: DailyPlanTriggerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={() => setOpen(true)}>
        <Sparkles className="size-4" />
        {tr.dailyPlanButton}
      </Button>
      <DailyPlanSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
