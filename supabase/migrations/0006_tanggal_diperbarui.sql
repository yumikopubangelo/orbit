-- =====================================================================
-- 0006_tanggal_diperbarui.sql — updated_at dokumen = waktu versi terakhir.
-- Dulu: trigger versi menulis now(), dan trigger updated_at menimpa setiap
-- perubahan dengan now(). Akibatnya semua dokumen seed tampil "diperbarui hari ini".
-- =====================================================================

-- updated_at otomatis HANYA kalau baris diubah tanpa menyebut updated_at sendiri.
create or replace function public.sentuh_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated_at is not distinct from old.updated_at then
    new.updated_at := now();
  end if;
  return new;
end $$;

create or replace function public.notif_versi_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_nama text; v_kegiatan text; v_pengunggah text;
begin
  update public.dokumen set updated_at = greatest(updated_at, new.created_at) where id = new.dokumen_id;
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
