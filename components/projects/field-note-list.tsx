import { Button } from "@/components/ui/button";
import { DataRow } from "@/lib/ui/data-row";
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
      {notes.map((note) => (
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
          <div className="space-y-1">
            <p className={cn("whitespace-pre-wrap", typography.body)}>
              {note.content}
            </p>
            {note.measurements ? (
              <p className={cn("whitespace-pre-wrap", typography.caption)}>
                {tr.fieldNoteMeasurements}: {note.measurements}
              </p>
            ) : null}
          </div>
        </DataRow>
      ))}
    </ul>
  );
}
