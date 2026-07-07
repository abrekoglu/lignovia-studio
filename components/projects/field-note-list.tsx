"use client";

import Image from "next/image";

import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
import { formatFieldMeasurementsDisplay } from "@/lib/field-notes/measurements";
import { listSurface, listSurfaceDivider } from "@/lib/ui/surface-styles";
import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { FieldNote } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type FieldNoteListProps = {
  notes: FieldNote[];
  onEdit?: (note: FieldNote) => void;
  onDelete?: (note: FieldNote) => void;
};

export function FieldNoteList({ notes, onEdit, onDelete }: FieldNoteListProps) {
  if (notes.length === 0) {
    return null;
  }

  return (
    <ul className={cn(listSurface, listSurfaceDivider)}>
      {notes.map((note) => {
        const measurementsDisplay = formatFieldMeasurementsDisplay(note.measurements);

        return (
          <DataRow
            key={note.id}
            as="li"
            trailing={
              onEdit || onDelete ? (
                <>
                  {onEdit ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(note)}
                    >
                      {tr.projectItemEdit}
                    </Button>
                  ) : null}
                  {onDelete ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(note)}
                    >
                      {tr.projectDeleteAction}
                    </Button>
                  ) : null}
                </>
              ) : undefined
            }
          >
            <div className="space-y-2">
              <p className={cn("whitespace-pre-wrap", typography.body)}>
                {note.content}
              </p>
              {measurementsDisplay ? (
                <p className={cn("whitespace-pre-wrap", typography.caption)}>
                  {tr.fieldNoteMeasurements}: {measurementsDisplay}
                </p>
              ) : null}
              {note.photo_urls.length > 0 ? (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {note.photo_urls.map((url) => (
                    <li
                      key={url}
                      className="relative aspect-square overflow-hidden rounded-md border"
                    >
                      <Image
                        src={url}
                        alt={tr.fieldNotePhotoAlt}
                        fill
                        className="object-cover"
                        sizes="120px"
                        unoptimized
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </DataRow>
        );
      })}
    </ul>
  );
}

