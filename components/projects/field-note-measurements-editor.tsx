"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  MEASUREMENT_UNITS,
  parseFieldMeasurements,
  type FieldMeasurement,
  type MeasurementUnit,
} from "@/lib/field-notes/measurements";
import { tr } from "@/lib/i18n/tr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FieldNoteMeasurementsEditorProps = {
  initialRaw: string | null;
  disabled?: boolean;
  onChange: (rows: FieldMeasurement[]) => void;
};

function emptyRow(): FieldMeasurement {
  return { label: "", value: 0, unit: "cm" };
}

function toRows(raw: string | null): FieldMeasurement[] {
  const parsed = parseFieldMeasurements(raw);
  return parsed && parsed.length > 0 ? parsed : [emptyRow()];
}

export function FieldNoteMeasurementsEditor({
  initialRaw,
  disabled = false,
  onChange,
}: FieldNoteMeasurementsEditorProps) {
  const [rows, setRows] = useState<FieldMeasurement[]>(() => toRows(initialRaw));

  function emit(nextRows: FieldMeasurement[]) {
    setRows(nextRows);
    onChange(nextRows);
  }

  function updateRow(index: number, patch: Partial<FieldMeasurement>) {
    const nextRows = rows.map((row, i) => (i === index ? { ...row, ...patch } : row));
    emit(nextRows);
  }

  function addRow() {
    emit([...rows, emptyRow()]);
  }

  function removeRow(index: number) {
    if (rows.length === 1) {
      emit([emptyRow()]);
      return;
    }
    emit(rows.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <Label>{tr.fieldNoteMeasurements}</Label>
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_5rem_4.5rem_auto] items-end gap-2">
            <div className="space-y-1">
              {index === 0 ? (
                <span className="text-xs text-muted-foreground">{tr.fieldNoteMeasurementLabel}</span>
              ) : null}
              <Input
                value={row.label}
                onChange={(event) => updateRow(index, { label: event.target.value })}
                placeholder={tr.fieldNoteMeasurementLabelPlaceholder}
                disabled={disabled}
              />
            </div>
            <div className="space-y-1">
              {index === 0 ? (
                <span className="text-xs text-muted-foreground">{tr.fieldNoteMeasurementValue}</span>
              ) : null}
              <Input
                type="number"
                min="0"
                step="0.1"
                inputMode="decimal"
                value={row.value || ""}
                onChange={(event) =>
                  updateRow(index, { value: Number(event.target.value) || 0 })
                }
                disabled={disabled}
              />
            </div>
            <div className="space-y-1">
              {index === 0 ? (
                <span className="text-xs text-muted-foreground">{tr.fieldNoteMeasurementUnit}</span>
              ) : null}
              <Select
                value={row.unit}
                onValueChange={(value) => {
                  if (value) updateRow(index, { unit: value as MeasurementUnit });
                }}
                disabled={disabled}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEASUREMENT_UNITS.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 text-muted-foreground"
              onClick={() => removeRow(index)}
              disabled={disabled}
              aria-label={tr.fieldNoteMeasurementRemove}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addRow}
        disabled={disabled}
      >
        <Plus className="size-4" />
        {tr.fieldNoteMeasurementAdd}
      </Button>
    </div>
  );
}
