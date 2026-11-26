-- =====================================================================
-- 0002_hak_akses.sql — Row Level Security
--
-- Prinsip: yang boleh melihat data hanya ANGGOTA (punya baris di public.anggota).
-- Akun Auth tanpa baris anggota (mis. orang yang mendaftar sendiri) melihat 0 baris.
-- Pengumuman: hanya untuk penerimanya (semua / pengurus inti / divisi tertentu),
-- ditambah pembuatnya. Notifikasi & konfirmasi baca: milik sendiri.
-- =====================================================================

-- anon (belum login) tidak memakai tabel apa pun.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- Fungsi bantu. SECURITY DEFINER supaya membaca public.anggota tanpa terkena RLS
-- tabel itu sendiri (kalau tidak: kebijakan anggota memanggil fungsi yang membaca
-- anggota -> rekursi). search_path dikosongkan: semua nama ditulis lengkap.
create or replace function public.saya_anggota() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.anggota where id = (select auth.uid()));
$$;

create or replace function public.boleh_lihat_pengumuman(
  p_penerima public.penerima_pengumuman, p_divisi text, p_dibuat_oleh uuid
) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.anggota a
    where a.id = (select auth.uid())
      and (p_penerima = 'semua'
           or p_dibuat_oleh = a.id
           or (p_penerima = 'pengurus_inti' and a.pengurus_inti)
           or (p_penerima = 'divisi' and a.divisi = p_divisi)));
$$;

revoke execute on function public.saya_anggota() from public, anon;
revoke execute on function public.boleh_lihat_pengumuman(public.penerima_pengumuman, text, uuid) from public, anon;
grant execute on function public.saya_anggota() to authenticated;
grant execute on function public.boleh_lihat_pengumuman(public.penerima_pengumuman, text, uuid) to authenticated;

alter table public.anggota         enable row level security;
alter table public.kegiatan        enable row level security;
alter table public.dokumen         enable row level security;
alter table public.dokumen_versi   enable row level security;
alter table public.pengumuman      enable row level security;
alter table public.pengumuman_baca enable row level security;
alter table public.tugas           enable row level security;
alter table public.notifikasi      enable row level security;

-- ---------- Anggota & kegiatan: baca saja (diisi lewat skrip/admin) ----------
create policy anggota_baca on public.anggota for select to authenticated using (public.saya_anggota());
create policy kegiatan_baca on public.kegiatan for select to authenticated using (public.saya_anggota());

-- ---------- Dokumen ----------
create policy dokumen_baca on public.dokumen for select to authenticated using (public.saya_anggota());
create policy dokumen_tambah on public.dokumen for insert to authenticated
  with check (public.saya_anggota() and dibuat_oleh = (select auth.uid()));
create policy dokumen_ubah on public.dokumen for update to authenticated
  using (public.saya_anggota()) with check (public.saya_anggota());

create policy versi_baca on public.dokumen_versi for select to authenticated using (public.saya_anggota());
create policy versi_tambah on public.dokumen_versi for insert to authenticated
  with check (public.saya_anggota() and diunggah_oleh = (select auth.uid()));

-- ---------- Pengumuman ----------
create policy pengumuman_baca on public.pengumuman for select to authenticated
  using (public.boleh_lihat_pengumuman(penerima, divisi, dibuat_oleh));
create policy pengumuman_tambah on public.pengumuman for insert to authenticated
  with check (public.saya_anggota() and dibuat_oleh = (select auth.uid()));

-- Konfirmasi baca: milik sendiri; pembuat pengumuman boleh melihat siapa saja yang
-- sudah konfirmasi. Konfirmasi hanya untuk pengumuman yang memang terlihat olehnya
-- (subkueri ke pengumuman ikut kena RLS pengumuman).
create policy baca_lihat on public.pengumuman_baca for select to authenticated
  using (anggota_id = (select auth.uid())
         or exists (select 1 from public.pengumuman p
                    where p.id = pengumuman_id and p.dibuat_oleh = (select auth.uid())));
create policy baca_tambah on public.pengumuman_baca for insert to authenticated
  with check (anggota_id = (select auth.uid())
              and exists (select 1 from public.pengumuman p where p.id = pengumuman_id));

-- ---------- Tugas ----------
create policy tugas_baca on public.tugas for select to authenticated using (public.saya_anggota());
create policy tugas_tambah on public.tugas for insert to authenticated
  with check (public.saya_anggota() and dibuat_oleh = (select auth.uid()));
create policy tugas_ubah on public.tugas for update to authenticated
  using (public.saya_anggota()) with check (public.saya_anggota());

-- ---------- Notifikasi: hanya milik sendiri; yang boleh diubah cuma tanda dibaca ----------
create policy notif_baca on public.notifikasi for select to authenticated
  using (anggota_id = (select auth.uid()));
create policy notif_tandai on public.notifikasi for update to authenticated
  using (anggota_id = (select auth.uid())) with check (anggota_id = (select auth.uid()));
revoke insert, update, delete on public.notifikasi from authenticated;
grant update (dibaca_pada) on public.notifikasi to authenticated;
