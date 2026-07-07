"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { saveQuoteAction, sendQuoteAction } from "@/lib/actions/quote";
import { formatTry } from "@/lib/format/currency";
import { tr } from "@/lib/i18n/tr";
import {
  calculateQuoteLineTotal,
  calculateQuoteTotal,
  createQuoteLineId,
} from "@/lib/quote/quote-utils";
import { typography } from "@/lib/ui/typography";
import type { QuoteLine } from "@/lib/types/project-spec";
import { QuoteEstimateSheet } from "@/components/projects/quote-estimate-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type QuotePanelProps = {
  projectId: string;
  projectTitle: string;
  lines: QuoteLine[];
  notes: string | null;
  estimatedDeadline: string | null;
  readOnly?: boolean;
  quoteSent?: boolean;
};

export function QuotePanel({
  projectId,
  projectTitle,
  lines: initialLines,
  notes: initialNotes,
  estimatedDeadline: initialEstimatedDeadline,
  readOnly = false,
  quoteSent = false,
}: QuotePanelProps) {
  const router = useRouter();
  const [lines, setLines] = useState<QuoteLine[]>(initialLines);
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [estimatedDeadline, setEstimatedDeadline] = useState(
    initialEstimatedDeadline ?? ""
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<"save" | "send" | null>(null);
  const [estimateOpen, setEstimateOpen] = useState(false);

  const total = useMemo(() => calculateQuoteTotal(lines), [lines]);
  const pdfHref = `/projects/${projectId}/quote.pdf`;

  function updateLine(id: string, patch: Partial<QuoteLine>) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch } : line))
    );
  }

  function addLine() {
    setLines((current) => [
      ...current,
      {
        id: createQuoteLineId(),
        description: "",
        quantity: 1,
        unit_price: 0,
        project_item_id: null,
      },
    ]);
  }

  function removeLine(id: string) {
    setLines((current) => current.filter((line) => line.id !== id));
  }

  async function handleSave() {
    setPendingAction("save");
    setError(null);
    setSuccess(null);

    const result = await saveQuoteAction(projectId, {
      lines,
      notes: notes || null,
      estimated_deadline: estimatedDeadline || null,
    });

    setPendingAction(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSuccess(tr.quoteSaveSuccess);
    router.refresh();
  }

  async function handleSend() {
    setPendingAction("send");
    setError(null);
    setSuccess(null);

    const result = await sendQuoteAction(projectId, {
      lines,
      notes: notes || null,
      estimated_deadline: estimatedDeadline || null,
    });

    setPendingAction(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSuccess(tr.quoteSendSuccess);
    router.refresh();
  }

  function handleApplyEstimates(selection: {
    lines: Array<{ lineId: string; unitPrice: number }>;
    estimatedDeadline: string | null;
  }) {
    const priceByLineId = new Map(
      selection.lines.map((line) => [line.lineId, line.unitPrice])
    );

    setLines((current) =>
      current.map((line) => {
        const unitPrice = priceByLineId.get(line.id);
        if (unitPrice == null) {
          return line;
        }

        return { ...line, unit_price: unitPrice };
      })
    );

    if (selection.estimatedDeadline) {
      setEstimatedDeadline(selection.estimatedDeadline);
    }

    setSuccess(tr.quoteEstimateApplySuccess);
    setError(null);
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-2">
        <CardTitle className={typography.sectionTitle}>
          {quoteSent ? tr.quotePanelSentTitle : tr.quotePanelTitle}
        </CardTitle>
        <CardDescription>
          {quoteSent ? tr.quotePanelSentDescription : tr.quotePanelDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto rounded-md border bg-background">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-3 py-2 font-medium">{tr.quoteLineDescription}</th>
                <th className="w-24 px-3 py-2 font-medium">{tr.quoteLineQuantity}</th>
                <th className="w-32 px-3 py-2 font-medium">{tr.quoteLineUnitPrice}</th>
                <th className="w-32 px-3 py-2 font-medium">{tr.quoteLineTotal}</th>
                {!readOnly ? (
                  <th className="w-12 px-3 py-2 font-medium">
                    <span className="sr-only">{tr.quoteLineRemove}</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <tr>
                  <td
                    colSpan={readOnly ? 4 : 5}
                    className="px-3 py-6 text-center text-muted-foreground"
                  >
                    {tr.quoteLinesEmpty}
                  </td>
                </tr>
              ) : (
                lines.map((line) => (
                  <tr key={line.id} className="border-b last:border-b-0">
                    <td className="px-3 py-2">
                      {readOnly ? (
                        line.description
                      ) : (
                        <Input
                          value={line.description}
                          onChange={(event) =>
                            updateLine(line.id, { description: event.target.value })
                          }
                          placeholder={tr.quoteLineDescriptionPlaceholder}
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readOnly ? (
                        line.quantity
                      ) : (
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          value={line.quantity}
                          onChange={(event) =>
                            updateLine(line.id, {
                              quantity: Number(event.target.value) || 1,
                            })
                          }
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readOnly ? (
                        formatTry(line.unit_price)
                      ) : (
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          value={line.unit_price}
                          onChange={(event) =>
                            updateLine(line.id, {
                              unit_price: Number(event.target.value) || 0,
                            })
                          }
                        />
                      )}
                    </td>
                    <td className="px-3 py-2 font-medium">
                      {formatTry(calculateQuoteLineTotal(line))}
                    </td>
                    {!readOnly ? (
                      <td className="px-3 py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLine(line.id)}
                          disabled={lines.length <= 1}
                        >
                          {tr.quoteLineRemove}
                        </Button>
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!readOnly ? (
          <Button type="button" variant="outline" size="sm" onClick={addLine}>
            {tr.quoteLineAdd}
          </Button>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`quote-deadline-${projectId}`}>
              {tr.quoteEstimatedDeadline}
            </Label>
            {readOnly ? (
              <p className={typography.bodyMuted}>
                {estimatedDeadline || tr.deadlineNone}
              </p>
            ) : (
              <Input
                id={`quote-deadline-${projectId}`}
                type="date"
                value={estimatedDeadline}
                onChange={(event) => setEstimatedDeadline(event.target.value)}
              />
            )}
          </div>
          <div className="flex items-end justify-end">
            <p className={cn("text-lg font-semibold", typography.sectionTitle)}>
              {tr.quoteGrandTotal}: {formatTry(total)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`quote-notes-${projectId}`}>{tr.quoteNotes}</Label>
          {readOnly ? (
            <p className={cn("whitespace-pre-wrap", typography.bodyMuted)}>
              {notes.trim() || tr.quoteNotesEmpty}
            </p>
          ) : (
            <Textarea
              id={`quote-notes-${projectId}`}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={tr.quoteNotesPlaceholder}
              rows={3}
            />
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            {tr.quoteDownloadPdf}
          </Link>

          {!readOnly ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={pendingAction !== null}
                onClick={() => setEstimateOpen(true)}
              >
                {tr.quoteEstimateAction}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={pendingAction !== null}
                onClick={() => void handleSave()}
              >
                {pendingAction === "save" ? tr.quoteSaving : tr.quoteSave}
              </Button>
              <Button
                type="button"
                disabled={pendingAction !== null}
                onClick={() => void handleSend()}
              >
                {pendingAction === "send" ? tr.quoteSending : tr.quoteSend}
              </Button>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {success ? <p className="text-sm text-muted-foreground">{success}</p> : null}
      </CardContent>

      {!readOnly ? (
        <QuoteEstimateSheet
          projectId={projectId}
          projectTitle={projectTitle}
          open={estimateOpen}
          onOpenChange={setEstimateOpen}
          onApply={handleApplyEstimates}
        />
      ) : null}
    </Card>
  );
}
