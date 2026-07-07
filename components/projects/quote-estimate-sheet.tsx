"use client";

import { useState } from "react";
import { History, Loader2 } from "lucide-react";

import { generateQuoteEstimatesAction } from "@/lib/actions/quote-estimates";
import { formatTry } from "@/lib/format/currency";
import type { QuoteEstimateResult, QuoteLineEstimate } from "@/lib/estimate/types";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { listSurface } from "@/lib/ui/surface-styles";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type QuoteEstimateSheetProps = {
  projectId: string;
  projectTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (selection: {
    lines: Array<{ lineId: string; unitPrice: number }>;
    estimatedDeadline: string | null;
  }) => void;
};

function formatPriceBand(estimate: QuoteLineEstimate): string {
  if (
    estimate.unitPriceMin == null ||
    estimate.unitPriceMax == null ||
    estimate.unitPriceSuggested == null
  ) {
    return tr.quoteEstimateNoMatch;
  }

  if (estimate.unitPriceMin === estimate.unitPriceMax) {
    return formatTry(estimate.unitPriceSuggested);
  }

  return `${formatTry(estimate.unitPriceMin)} – ${formatTry(estimate.unitPriceMax)} (${tr.quoteEstimateSuggested}: ${formatTry(estimate.unitPriceSuggested)})`;
}

function formatDurationBand(estimate: QuoteLineEstimate): string | null {
  if (estimate.durationDaysSuggested == null) {
    return null;
  }

  if (
    estimate.durationDaysMin != null &&
    estimate.durationDaysMax != null &&
    estimate.durationDaysMin !== estimate.durationDaysMax
  ) {
    return `${estimate.durationDaysMin}–${estimate.durationDaysMax} ${tr.quoteEstimateDays} (${tr.quoteEstimateSuggested}: ${estimate.durationDaysSuggested})`;
  }

  return `${estimate.durationDaysSuggested} ${tr.quoteEstimateDays}`;
}

export function QuoteEstimateSheet({
  projectId,
  projectTitle,
  open,
  onOpenChange,
  onApply,
}: QuoteEstimateSheetProps) {
  const [estimates, setEstimates] = useState<QuoteEstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  async function loadEstimates() {
    setLoading(true);
    setError(null);

    const result = await generateQuoteEstimatesAction(projectId);
    setLoading(false);

    if (result.error || !result.estimates) {
      setError(result.error ?? tr.quoteEstimateGenerateError);
      setEstimates(null);
      setSelectedIds(new Set());
      return;
    }

    setEstimates(result.estimates);
    setSelectedIds(
      new Set(
        result.estimates.lines
          .filter((line) => line.sampleCount > 0 && line.unitPriceSuggested != null)
          .map((line) => line.lineId)
      )
    );
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setEstimates(null);
      setError(null);
      setSelectedIds(new Set());
      setLoading(false);
    }

    onOpenChange(nextOpen);

    if (nextOpen) {
      void loadEstimates();
    }
  }

  function toggleLine(lineId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(lineId)) {
        next.delete(lineId);
      } else {
        next.add(lineId);
      }
      return next;
    });
  }

  function toggleAll() {
    if (!estimates) {
      return;
    }

    const matchable = estimates.lines.filter((line) => line.sampleCount > 0);
    const allSelected = matchable.every((line) => selectedIds.has(line.lineId));

    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(matchable.map((line) => line.lineId)));
    }
  }

  function handleApply() {
    if (!estimates) {
      return;
    }

    const selectedLines = estimates.lines
      .filter((line) => selectedIds.has(line.lineId) && line.unitPriceSuggested != null)
      .map((line) => ({
        lineId: line.lineId,
        unitPrice: line.unitPriceSuggested as number,
      }));

    if (selectedLines.length === 0) {
      setError(tr.quoteEstimateNoSelection);
      return;
    }

    onApply({
      lines: selectedLines,
      estimatedDeadline: estimates.deadlineSuggested,
    });

    setEstimates(null);
    setError(null);
    setSelectedIds(new Set());
    setLoading(false);
    onOpenChange(false);
  }

  const matchableCount =
    estimates?.lines.filter((line) => line.sampleCount > 0).length ?? 0;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <History className="size-4 text-primary" />
            {tr.quoteEstimateTitle}
          </SheetTitle>
          <SheetDescription>{tr.quoteEstimateHint(projectTitle)}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
          {loading ? (
            <div className="flex flex-1 items-center justify-center gap-2 py-12 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <span className={typography.bodyMuted}>{tr.quoteEstimateLoading}</span>
            </div>
          ) : error ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">{error}</p>
              <Button type="button" variant="outline" onClick={() => void loadEstimates()}>
                {tr.quoteEstimateRetry}
              </Button>
            </div>
          ) : estimates ? (
            <>
              <p className={typography.bodyMuted}>{estimates.intro}</p>
              <p className="text-xs text-muted-foreground">
                {tr.quoteEstimateSourceTag} ·{" "}
                {tr.quoteEstimateHistoricalCount(estimates.historicalProjectCount)}
              </p>

              {estimates.deadlineSuggested ? (
                <div className={cn(listSurface, "space-y-1 px-3 py-3")}>
                  <p className={cn(typography.emphasis, "text-sm")}>
                    {tr.quoteEstimateDeadlineBand}
                  </p>
                  <p className={typography.bodyMuted}>
                    {estimates.deadlineMin && estimates.deadlineMax
                      ? `${estimates.deadlineMin} – ${estimates.deadlineMax}`
                      : estimates.deadlineSuggested}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tr.quoteEstimateSuggested}: {estimates.deadlineSuggested}
                  </p>
                </div>
              ) : null}

              {estimates.lines.length === 0 ? (
                <p className={typography.bodyMuted}>{tr.quoteEstimateEmpty}</p>
              ) : (
                <ul className="space-y-3">
                  {estimates.lines.map((line, index) => {
                    const hasMatch = line.sampleCount > 0;
                    const durationLabel = formatDurationBand(line);

                    return (
                      <li key={line.lineId}>
                        <label
                          className={cn(
                            listSurface,
                            "flex gap-3 px-3 py-3",
                            hasMatch ? "cursor-pointer" : "opacity-70"
                          )}
                        >
                          <input
                            type="checkbox"
                            className="mt-1 size-4 shrink-0 accent-primary"
                            checked={selectedIds.has(line.lineId)}
                            disabled={!hasMatch}
                            onChange={() => toggleLine(line.lineId)}
                          />
                          <span className="min-w-0 flex-1 space-y-1">
                            <span className={cn(typography.emphasis, "text-sm leading-snug")}>
                              {index + 1}. {line.description}
                            </span>
                            <span className={cn(typography.bodyMuted, "block text-sm")}>
                              {formatPriceBand(line)}
                            </span>
                            {durationLabel ? (
                              <span className="block text-xs text-muted-foreground">
                                {tr.quoteEstimateDuration}: {durationLabel}
                              </span>
                            ) : null}
                            {line.referenceProjects.length > 0 ? (
                              <span className="block text-xs text-muted-foreground">
                                {tr.quoteEstimateReferences}: {line.referenceProjects.join(", ")}
                              </span>
                            ) : null}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          ) : null}
        </div>

        {estimates && matchableCount > 0 ? (
          <SheetFooter className="flex-row gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={toggleAll}>
              {selectedIds.size === matchableCount
                ? tr.quoteEstimateDeselectAll
                : tr.quoteEstimateSelectAll}
            </Button>
            <Button type="button" disabled={selectedIds.size === 0} onClick={handleApply}>
              {tr.quoteEstimateApply}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
