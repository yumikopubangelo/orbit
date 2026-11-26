-- =====================================================================
-- 0004_storage.sql — bucket berkas dokumen (pengganti Google Drive di prototipe)
-- Privat: berkas hanya bisa dibaca anggota, lewat URL bertanda tangan berumur pendek.
-- Batas: PDF, DOCX, XLSX, maks 10 MB (sama dengan teks di layar Upload Berkas T05).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dokumen', 'dokumen', false, 10485760, array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Berkas tidak pernah ditimpa atau dihapus dari aplikasi: versi baru = objek baru.
create policy dokumen_berkas_baca on storage.objects for select to authenticated
  using (bucket_id = 'dokumen' and public.saya_anggota());
create policy dokumen_berkas_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'dokumen' and public.saya_anggota());
