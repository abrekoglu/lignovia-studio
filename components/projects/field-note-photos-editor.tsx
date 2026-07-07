"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import { tr } from "@/lib/i18n/tr";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldNotePhotosEditorProps = {
  existingUrls: string[];
  disabled?: boolean;
  onChange: (next: { existingUrls: string[]; newFiles: File[] }) => void;
};

export function FieldNotePhotosEditor({
  existingUrls: initialExisting,
  disabled = false,
  onChange,
}: FieldNotePhotosEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [existingUrls, setExistingUrls] = useState(initialExisting);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  function emit(existing: string[], files: File[]) {
    onChange({ existingUrls: existing, newFiles: files });
  }

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) {
      return;
    }

    const nextFiles = [...newFiles, ...selected];
    const nextPreviews = [
      ...previews,
      ...selected.map((file) => URL.createObjectURL(file)),
    ];
    setNewFiles(nextFiles);
    setPreviews(nextPreviews);
    emit(existingUrls, nextFiles);
    event.target.value = "";
  }

  function removeExisting(url: string) {
    const next = existingUrls.filter((item) => item !== url);
    setExistingUrls(next);
    emit(next, newFiles);
  }

  function removeNew(index: number) {
    const nextFiles = newFiles.filter((_, i) => i !== index);
    const nextPreviews = previews.filter((_, i) => i !== index);
    setNewFiles(nextFiles);
    setPreviews(nextPreviews);
    emit(existingUrls, nextFiles);
  }

  const hasPhotos = existingUrls.length > 0 || previews.length > 0;

  return (
    <div className="space-y-3">
      <Label>{tr.fieldNotePhotos}</Label>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple
        className="hidden"
        onChange={handleSelect}
        disabled={disabled}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        <ImagePlus className="size-4" />
        {tr.fieldNotePhotoAdd}
      </Button>
      {hasPhotos ? (
        <ul className="grid grid-cols-3 gap-2">
          {existingUrls.map((url) => (
            <li key={url} className="relative aspect-square overflow-hidden rounded-md border">
              <Image
                src={url}
                alt={tr.fieldNotePhotoAlt}
                fill
                className="object-cover"
                sizes="120px"
                unoptimized
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-1 right-1 size-6"
                onClick={() => removeExisting(url)}
                disabled={disabled}
                aria-label={tr.fieldNotePhotoRemove}
              >
                <X className="size-3" />
              </Button>
            </li>
          ))}
          {previews.map((preview, index) => (
            <li
              key={preview}
              className={cn(
                "relative aspect-square overflow-hidden rounded-md border",
                "bg-muted"
              )}
            >
              <Image
                src={preview}
                alt={tr.fieldNotePhotoAlt}
                fill
                className="object-cover"
                sizes="120px"
                unoptimized
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-1 right-1 size-6"
                onClick={() => removeNew(index)}
                disabled={disabled}
                aria-label={tr.fieldNotePhotoRemove}
              >
                <X className="size-3" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{tr.fieldNotePhotosEmpty}</p>
      )}
    </div>
  );
}
