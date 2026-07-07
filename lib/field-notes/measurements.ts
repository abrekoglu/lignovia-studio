export const MEASUREMENT_UNITS = ["cm", "mm", "m"] as const;

export type MeasurementUnit = (typeof MEASUREMENT_UNITS)[number];

export type FieldMeasurement = {
  label: string;
  value: number;
  unit: MeasurementUnit;
};

export function isFieldMeasurement(value: unknown): value is FieldMeasurement {
  if (!value || typeof value !== "object") {
    return false;
  }

  const row = value as Record<string, unknown>;
  return (
    typeof row.label === "string" &&
    typeof row.value === "number" &&
    !Number.isNaN(row.value) &&
    MEASUREMENT_UNITS.includes(row.unit as MeasurementUnit)
  );
}

export function parseFieldMeasurements(
  raw: string | null | undefined
): FieldMeasurement[] | null {
  if (!raw?.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return null;
    }

    const rows = parsed.filter(isFieldMeasurement);
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

export function serializeFieldMeasurements(rows: FieldMeasurement[]): string | null {
  const valid = rows.filter(
    (row) => row.label.trim() && !Number.isNaN(row.value) && row.value > 0
  );

  if (valid.length === 0) {
    return null;
  }

  return JSON.stringify(
    valid.map((row) => ({
      label: row.label.trim(),
      value: row.value,
      unit: row.unit,
    }))
  );
}

export function formatFieldMeasurementsDisplay(
  raw: string | null | undefined
): string | null {
  const structured = parseFieldMeasurements(raw);
  if (structured) {
    return structured
      .map((row) => `${row.label}: ${row.value} ${row.unit}`)
      .join(" · ");
  }

  const text = raw?.trim();
  return text || null;
}
