-- V2.5-A: Supabase Storage bucket for field note photos

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'field-photos',
  'field-photos',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY allow_all_field_photos_select ON storage.objects
  FOR SELECT
  USING (bucket_id = 'field-photos');

CREATE POLICY allow_all_field_photos_insert ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'field-photos');

CREATE POLICY allow_all_field_photos_update ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'field-photos')
  WITH CHECK (bucket_id = 'field-photos');

CREATE POLICY allow_all_field_photos_delete ON storage.objects
  FOR DELETE
  USING (bucket_id = 'field-photos');
