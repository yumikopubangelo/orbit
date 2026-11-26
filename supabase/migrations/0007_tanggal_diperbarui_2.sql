-- =====================================================================
-- 0007 — perbaikan 0006. `set updated_at = greatest(updated_at, x)` yang hasilnya
-- SAMA dengan nilai lama tampak bagi trigger sentuh_updated_at sebagai "tidak diisi",
-- lalu ditimpa now(). Sekarang baris dokumen hanya diubah kalau versinya lebih baru.
-- =====================================================================
create or replace function public.notif_versi_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_nama text; v_kegiatan text; v_pengunggah text;
begin
  update public.dokumen set updated_at = new.created_at
  where id = new.dokumen_id and updated_at < new.created_at;
  if new.nomor < 2 then
    return new;
  end if;
  select d.nama, k.nama into v_nama, v_kegiatan
  from public.dokumen d join public.kegiatan k on k.id = d.kegiatan_id where d.id = new.dokumen_id;
  select nama into v_pengunggah from public.anggota where id = new.diunggah_oleh;
  insert into public.notifikasi (anggota_id, jenis, judul, keterangan, tautan, created_at)
  select a.id, 'dokumen', v_nama || ' diperbarui ke versi ' || new.nomor,
         v_kegiatan || ' · oleh ' || v_pengunggah, '/dokumen/' || new.dokumen_id, new.created_at
  from public.anggota a where a.id <> new.diunggah_oleh;
  return new;
end $$;

revoke execute on function public.notif_versi_baru() from public, anon, authenticated;

-- Betulkan data yang sudah terlanjur: updated_at = waktu versi terakhir.
update public.dokumen d
set updated_at = v.terakhir
from (select dokumen_id, max(created_at) as terakhir from public.dokumen_versi group by dokumen_id) v
where v.dokumen_id = d.id and d.updated_at is distinct from v.terakhir;
