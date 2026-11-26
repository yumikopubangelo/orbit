-- reset.sql — HAPUS semua objek aplikasi ORBIT (khusus pengembangan).
-- Dipanggil: npm run db:reset -- --ya   lalu   npm run db:migrate && npm run db:seed
-- Berkas di bucket Storage TIDAK ikut terhapus (Supabase menolak DELETE langsung
-- ke storage.objects); hapus lewat dashboard atau scripts/seed-berkas.mjs --bersihkan.

drop policy if exists dokumen_berkas_baca on storage.objects;
drop policy if exists dokumen_berkas_unggah on storage.objects;

drop table if exists public.notifikasi, public.pengumuman_baca, public.pengumuman, public.tugas,
  public.dokumen_versi, public.dokumen, public.kegiatan, public.anggota cascade;

drop function if exists public.saya_anggota(), public.boleh_lihat_pengumuman(public.penerima_pengumuman, text, uuid),
  public.tanggal_pendek(date), public.sentuh_updated_at(), public.notif_pengumuman_baru(), public.notif_tugas(),
  public.notif_versi_baru(), public.tambah_versi(bigint, text, text, bigint, text, text),
  public.buat_dokumen(text, public.jenis_dokumen, bigint, text, text, text, text, bigint, text),
  public.statistik_pengumuman(bigint[]) cascade;
drop function if exists public.label_pengirim cascade;

drop type if exists public.jenis_dokumen, public.status_dokumen, public.tingkat_pengumuman,
  public.penerima_pengumuman, public.status_tugas, public.jenis_notifikasi cascade;

delete from auth.users where email like '%@orbit.demo';
drop table if exists internal.skema_migrasi;
