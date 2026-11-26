-- =====================================================================
-- 0003_otomasi.sql — trigger & fungsi
--  * notifikasi dibuat OTOMATIS oleh database (bukan oleh aplikasi), sehingga
--    tidak mungkin "lupa" dibuat dari jalur mana pun:
--      pengumuman baru      -> semua penerimanya (kecuali pembuat)
--      tugas ditugaskan     -> anggota yang ditugaskan (kecuali diri sendiri)
--      dokumen versi >= 2   -> semua anggota (kecuali pengunggah)
--  * tambah_versi(): nomor versi berurutan tanpa tabrakan
--  * updated_at otomatis
-- =====================================================================

-- "30 Nov" — format tanggal pendek bahasa Indonesia (to_char memakai nama bulan Inggris).
create or replace function public.tanggal_pendek(d date) returns text
language sql immutable set search_path = '' as $$
  select extract(day from d)::int || ' ' ||
         (array['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'])[extract(month from d)::int];
$$;

-- Label pengirim seperti di Figma ("12 Oktober · Divisi Acara", "11 Oktober · Ketua"):
-- pengurus inti tampil dengan jabatannya, anggota lain dengan divisinya.
create or replace function public.label_pengirim(a public.anggota) returns text
language sql stable set search_path = '' as $$
  select case when a.pengurus_inti then a.jabatan else 'Divisi ' || a.divisi end;
$$;

create or replace function public.sentuh_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger dokumen_updated before update on public.dokumen
  for each row execute function public.sentuh_updated_at();
create trigger tugas_updated before update on public.tugas
  for each row execute function public.sentuh_updated_at();

-- ---------- Pengumuman baru ----------
create or replace function public.notif_pengumuman_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_pengirim text;
begin
  select public.label_pengirim(a.*) into v_pengirim from public.anggota a where a.id = new.dibuat_oleh;
  insert into public.notifikasi (anggota_id, jenis, judul, keterangan, tautan, created_at)
  select a.id, 'pengumuman', 'Pengumuman baru: ' || new.judul,
         v_pengirim || case when new.perlu_konfirmasi then ' · perlu konfirmasi' else '' end,
         '/pengumuman/' || new.id, new.created_at
  from public.anggota a
  where a.id <> new.dibuat_oleh
    and (new.penerima = 'semua'
         or (new.penerima = 'pengurus_inti' and a.pengurus_inti)
         or (new.penerima = 'divisi' and a.divisi = new.divisi));
  return new;
end $$;

create trigger pengumuman_notif after insert on public.pengumuman
  for each row execute function public.notif_pengumuman_baru();

-- ---------- Tugas ditugaskan (baru, atau dipindah ke orang lain) ----------
create or replace function public.notif_tugas() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.ditugaskan_ke is null
     or new.ditugaskan_ke = coalesce((select auth.uid()), new.dibuat_oleh)
     or (tg_op = 'UPDATE' and new.ditugaskan_ke is not distinct from old.ditugaskan_ke) then
    return new;
  end if;
  insert into public.notifikasi (anggota_id, jenis, judul, keterangan, tautan)
  values (new.ditugaskan_ke, 'tugas', 'Tugas baru: ' || new.judul,
          case when new.tenggat is null then 'Tanpa tenggat'
               else 'Tenggat ' || public.tanggal_pendek(new.tenggat) end,
          '/tugas?sorot=' || new.id);
  return new;
end $$;

create trigger tugas_notif after insert or update of ditugaskan_ke on public.tugas
  for each row execute function public.notif_tugas();

-- ---------- Versi dokumen baru ----------
create or replace function public.notif_versi_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_nama text; v_kegiatan text; v_pengunggah text;
begin
  update public.dokumen set updated_at = now() where id = new.dokumen_id;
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

create trigger versi_notif after insert on public.dokumen_versi
  for each row execute function public.notif_versi_baru();

-- ---------- tambah_versi: dipanggil aplikasi SESUDAH berkas terunggah ke Storage ----------
-- SECURITY INVOKER (bawaan): RLS tetap berlaku untuk pemanggil.
-- Baris dokumen dikunci (FOR UPDATE) supaya dua unggahan bersamaan tidak mendapat nomor sama.
create or replace function public.tambah_versi(
  p_dokumen_id bigint, p_path text, p_nama_berkas text, p_ukuran bigint,
  p_tipe_mime text, p_catatan text default null
) returns integer
language plpgsql set search_path = '' as $$
declare v_nomor integer;
begin
  perform 1 from public.dokumen where id = p_dokumen_id for update;
  if not found then
    raise exception 'Dokumen % tidak ditemukan', p_dokumen_id using errcode = 'P0002';
  end if;
  select coalesce(max(nomor), 0) + 1 into v_nomor
  from public.dokumen_versi where dokumen_id = p_dokumen_id;
  insert into public.dokumen_versi (dokumen_id, nomor, path, nama_berkas, ukuran, tipe_mime, catatan, diunggah_oleh)
  values (p_dokumen_id, v_nomor, p_path, p_nama_berkas, p_ukuran, p_tipe_mime, nullif(trim(p_catatan), ''),
          (select auth.uid()));
  return v_nomor;
end $$;

revoke execute on function public.tambah_versi(bigint, text, text, bigint, text, text) from public, anon;
grant execute on function public.tambah_versi(bigint, text, text, bigint, text, text) to authenticated;

-- Fungsi trigger tak perlu dipanggil langsung oleh siapa pun.
revoke execute on function public.notif_pengumuman_baru() from public, anon, authenticated;
revoke execute on function public.notif_tugas() from public, anon, authenticated;
revoke execute on function public.notif_versi_baru() from public, anon, authenticated;
