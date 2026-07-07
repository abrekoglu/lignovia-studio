"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import {
  applyComponentSuggestionsAction,
  generateComponentSuggestionsAction,
} from "@/lib/actions/component-suggestions";
import type {
  ComponentSuggestionItem,
  ComponentSuggestionResult,
} from "@/lib/ai/types";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import { cn } from "@/lib/utils";
import { listSurface } from "@/lib/ui/surface-styles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type ComponentAiSheetProps = {
  projectId: string;
  projectTitle: string;
  existingComponentCount: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ComponentAiSheet({
  projectId,
  projectTitle,
  existingComponentCount,
  open,
  onOpenChange,
}: ComponentAiSheetProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<ComponentSuggestionResult | null>(null);
  const [usedAi, setUsedAi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applyResult, setApplyResult] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const isControlled = open !== undefined;
  const sheetOpen = isControlled ? open : internalOpen;

  function setSheetOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);

    if (!nextOpen) {
      setSuggestions(null);
      setUsedAi(false);
      setError(null);
      setApplyResult(null);
      setConfirmOpen(false);
      setSelectedIds(new Set());
    }
  }

  async function loadSuggestions() {
    setLoading(true);
    setError(null);
    setApplyResult(null);

    const result = await generateComponentSuggestionsAction(projectId);
    setLoading(false);

    if (result.error || !result.suggestions) {
      setError(result.error ?? tr.componentSuggestionGenerateError);
      return;
    }

    setSuggestions(result.suggestions);
    setUsedAi(Boolean(result.usedAi));
    setSelectedIds(new Set(result.suggestions.items.map((item) => item.id)));
  }

  function handleOpenChange(nextOpen: boolean) {
    setSheetOpen(nextOpen);
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadSuggestions();
    });
  }, []);

  function toggleItem(item: ComponentSuggestionItem) {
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

  function toggleAll() {
    if (!suggestions) {
      return;
    }

    const allIds = suggestions.items.map((item) => item.id);
    const allSelected = allIds.every((id) => selectedIds.has(id));

    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allIds));
    }
  }

  async function applySelected() {
    if (!suggestions || applying) {
      return;
    }

    const selected = suggestions.items.filter((item) => selectedIds.has(item.id));

    if (selected.length === 0) {
      setApplyResult(tr.componentSuggestionNoSelection);
      return;
    }

    setApplying(true);
    setApplyResult(null);

    const result = await applyComponentSuggestionsAction(projectId, selected);
    setApplying(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setApplyResult(tr.componentSuggestionApplySuccess(result.appliedCount));
    router.refresh();

    if (result.appliedCount > 0) {
      window.setTimeout(() => setSheetOpen(false), 1200);
    }
  }

  function handleApplyClick() {
    if (existingComponentCount > 0) {
      setConfirmOpen(true);
      return;
    }

    void applySelected();
  }

  const itemCount = suggestions?.items.length ?? 0;

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={handleOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              {tr.componentSuggestionTitle}
            </SheetTitle>
            <SheetDescription>
              {tr.componentSuggestionHint(projectTitle)}
            </SheetDescription>
          </SheetHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
            {loading ? (
              <div className="flex flex-1 items-center justify-center gap-2 py-12 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                <span className={typography.bodyMuted}>{tr.componentSuggestionLoading}</span>
              </div>
            ) : error ? (
              <div className="space-y-3">
                <p className="text-sm text-destructive">{error}</p>
                <Button type="button" variant="outline" onClick={() => void loadSuggestions()}>
                  {tr.componentSuggestionRetry}
                </Button>
              </div>
            ) : suggestions ? (
              <>
                <p className={typography.bodyMuted}>{suggestions.intro}</p>
                {!usedAi ? (
                  <p className="text-xs text-muted-foreground">
                    {tr.componentSuggestionHeuristicNote}
                  </p>
                ) : null}

                {suggestions.items.length === 0 ? (
                  <p className={typography.bodyMuted}>{tr.componentSuggestionEmpty}</p>
                ) : (
                  <ul className="space-y-3">
                    {suggestions.items.map((item, index) => (
                      <li key={item.id}>
                        <label
                          className={cn(
                            listSurface,
                            "flex cursor-pointer gap-3 px-3 py-3"
                          )}
                        >
                          <input
                            type="checkbox"
                            className="mt-1 size-4 shrink-0 accent-primary"
                            checked={selectedIds.has(item.id)}
                            disabled={applying}
                            onChange={() => toggleItem(item)}
                          />
                          <span className="min-w-0 flex-1 space-y-1">
                            <span className={cn(typography.emphasis, "text-sm leading-snug")}>
                              {index + 1}. {item.name}
                            </span>
                            {item.description ? (
                              <span className={cn(typography.bodyMuted, "block text-sm")}>
                                {item.description}
                              </span>
                            ) : null}
                            <span className="text-xs text-muted-foreground">
                              {item.reason}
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

          {suggestions && suggestions.items.length > 0 ? (
            <SheetFooter className="flex-row gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={applying}
                onClick={toggleAll}
              >
                {selectedIds.size === itemCount
                  ? tr.componentSuggestionDeselectAll
                  : tr.componentSuggestionSelectAll}
              </Button>
              <Button
                type="button"
                disabled={applying || selectedIds.size === 0}
                onClick={handleApplyClick}
              >
                {applying ? tr.componentSuggestionApplying : tr.componentSuggestionApply}
              </Button>
            </SheetFooter>
          ) : null}
        </SheetContent>
      </Sheet>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={!applying}>
          <DialogHeader>
            <DialogTitle>{tr.componentSuggestionApply}</DialogTitle>
            <DialogDescription>{tr.componentSuggestionAppendConfirm}</DialogDescription>
          </DialogHeader>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {tr.componentSuggestionApplyError}: {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={applying}
            >
              {tr.projectCancel}
            </Button>
            <Button
              type="button"
              onClick={() => void applySelected()}
              disabled={applying}
            >
              {applying ? tr.componentSuggestionApplying : tr.componentSuggestionApply}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
