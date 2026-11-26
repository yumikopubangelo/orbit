-- =====================================================================
-- 0008_statistik_pengumuman.sql — hitungan konfirmasi baca pengumuman.
--
-- RLS pada public.pengumuman_baca sengaja hanya membuka baris milik sendiri
-- dan milik pengumuman yang dibuatnya sendiri (supaya daftar NAMA pembaca
-- hanya terlihat oleh pembuat pengumuman). Fungsi ini mengembalikan
-- JUMLAH konfirmasi dan total penerima tanpa membuka identitas pembaca,
-- dan hanya untuk pengumuman yang memang boleh dilihat pemanggil.
-- =====================================================================
create or replace function public.statistik_pengumuman(p_ids bigint[])
returns table (pengumuman_id bigint, jumlah_baca integer, total_penerima integer)
language sql stable security definer set search_path = '' as $$
  select p.id as pengumuman_id,
         (select count(*)::int from public.pengumuman_baca b where b.pengumuman_id = p.id) as jumlah_baca,
         (select count(*)::int from public.anggota a
          where (a.id <> p.dibuat_oleh
                 and (p.penerima = 'semua'
                      or (p.penerima = 'pengurus_inti' and a.pengurus_inti)
                      or (p.penerima = 'divisi' and a.divisi = p.divisi)))
             or exists (select 1 from public.pengumuman_baca b
                        where b.pengumuman_id = p.id and b.anggota_id = a.id)) as total_penerima
  from public.pengumuman p
  where p.id = any(p_ids)
    and public.boleh_lihat_pengumuman(p.penerima, p.divisi, p.dibuat_oleh);
$$;

revoke execute on function public.statistik_pengumuman(bigint[]) from public, anon;
grant execute on function public.statistik_pengumuman(bigint[]) to authenticated;
