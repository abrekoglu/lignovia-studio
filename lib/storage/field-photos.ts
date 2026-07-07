import { createClient } from "@/lib/supabase/client";

export const FIELD_PHOTOS_BUCKET = "field-photos";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export function buildFieldPhotoPath(projectId: string, fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
  const id = crypto.randomUUID();
  return `${projectId}/${id}.${ext}`;
}

export async function uploadFieldPhotos(
  projectId: string,
  files: File[]
): Promise<{ urls: string[]; error: string | null }> {
  if (files.length === 0) {
    return { urls: [], error: null };
  }

  const supabase = createClient();
  const urls: string[] = [];

  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return { urls: [], error: "Yalnızca JPEG, PNG veya WebP fotoğraf yüklenebilir." };
    }

    if (file.size > MAX_FILE_SIZE) {
      return { urls: [], error: "Fotoğraf boyutu 5 MB'ı aşamaz." };
    }

    const path = buildFieldPhotoPath(projectId, file.name);
    const { error } = await supabase.storage
      .from(FIELD_PHOTOS_BUCKET)
      .upload(path, file, { cacheControl: "3600", upsert: false });

    if (error) {
      return { urls: [], error: error.message };
    }

    const { data } = supabase.storage.from(FIELD_PHOTOS_BUCKET).getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return { urls, error: null };
}
