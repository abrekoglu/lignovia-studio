import { tr } from "@/lib/i18n/tr";
import type { FieldNote } from "@/lib/types/database";

type FieldNoteListProps = {
  notes: FieldNote[];
};

export function FieldNoteList({ notes }: FieldNoteListProps) {
  if (notes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
        {tr.fieldNotesEmpty}
      </p>
    );
  }

  return (
    <ul className="divide-y rounded-lg border">
      {notes.map((note) => (
        <li key={note.id} className="space-y-1 px-4 py-3">
          <p className="text-sm whitespace-pre-wrap">{note.content}</p>
          {note.measurements ? (
            <p className="text-xs text-muted-foreground whitespace-pre-wrap">
              {tr.fieldNoteMeasurements}: {note.measurements}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
