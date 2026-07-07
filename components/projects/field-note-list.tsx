import { tr } from "@/lib/i18n/tr";
import { typography } from "@/lib/ui/typography";
import type { FieldNote } from "@/lib/types/database";
import { cn } from "@/lib/utils";

type FieldNoteListProps = {
  notes: FieldNote[];
};

export function FieldNoteList({ notes }: FieldNoteListProps) {
  if (notes.length === 0) {
    return (
      <p
        className={cn(
          "rounded-lg border border-dashed px-4 py-6 text-center",
          typography.bodyMuted
        )}
      >
        {tr.fieldNotesEmpty}
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-lg border">
      {notes.map((note) => (
        <li key={note.id} className="space-y-1 px-4 py-3">
          <p className={cn("whitespace-pre-wrap", typography.body)}>{note.content}</p>
          {note.measurements ? (
            <p className={cn("whitespace-pre-wrap", typography.caption)}>
              {tr.fieldNoteMeasurements}: {note.measurements}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
