import { Button } from "@/components/ui/button";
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
    <ul className="divide-y rounded-lg border">
      {notes.map((note) => (
        <li key={note.id} className="space-y-2 px-4 py-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <p className={cn("whitespace-pre-wrap", typography.body)}>
                {note.content}
              </p>
              {note.measurements ? (
                <p className={cn("whitespace-pre-wrap", typography.caption)}>
                  {tr.fieldNoteMeasurements}: {note.measurements}
                </p>
              ) : null}
            </div>
            {onEdit || onDelete ? (
              <span className="flex shrink-0 gap-1">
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
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
