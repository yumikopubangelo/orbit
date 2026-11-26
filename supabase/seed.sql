-- =====================================================================
-- seed.sql — data demo ORBIT (FIKTIF). Aman dijalankan ulang: data aplikasi
-- dan akun demo dihapus lalu dibuat lagi.
--
-- Akun demo (password sama untuk semua): orbit-demo-2026
--   hafidz@orbit.demo  Ketua (pengurus inti)
--   nadia@orbit.demo   Sekretaris (pengurus inti)
--   rizky@orbit.demo   Bendahara (pengurus inti)
--   fajar@orbit.demo   Koordinator Divisi Acara
--   salsa@orbit.demo   Anggota Divisi Acara   <- akun utama untuk demo
--   dimas@orbit.demo   Anggota Divisi Humas
--
-- Tanggal dibuat RELATIF terhadap hari ini supaya "tenggat 4 hari lagi" tetap
-- masuk akal saat presentasi. Teks mengikuti desain Figma.
-- Berkas contoh (PDF, jalur contoh/...) diunggah terpisah oleh scripts/seed-berkas.mjs.
-- Nama kegiatan digeser ke 2026 (Figma memakai 2025) supaya cocok dengan tanggal relatif.
-- =====================================================================

truncate public.notifikasi, public.pengumuman_baca, public.pengumuman, public.tugas,
         public.dokumen_versi, public.dokumen, public.kegiatan, public.anggota
         restart identity cascade;
delete from auth.users where email like '%@orbit.demo';

-- ---------- Akun Auth ----------
-- Kolom token WAJIB string kosong (bukan NULL): GoTrue menolak login
-- ("Database error querying schema") kalau kolom-kolom ini NULL.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
       extensions.crypt('orbit-demo-2026', extensions.gen_salt('bf')), now(),
       '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('nama', u.nama),
       now(), now(), '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001'::uuid, 'hafidz@orbit.demo', 'Hafidz Ramadhan'),
  ('a0000000-0000-4000-8000-000000000002'::uuid, 'nadia@orbit.demo',  'Nadia Putri'),
  ('a0000000-0000-4000-8000-000000000003'::uuid, 'rizky@orbit.demo',  'Rizky Pratama'),
  ('a0000000-0000-4000-8000-000000000004'::uuid, 'fajar@orbit.demo',  'Fajar Nugraha'),
  ('a0000000-0000-4000-8000-000000000005'::uuid, 'salsa@orbit.demo',  'Salsa Aulia'),
  ('a0000000-0000-4000-8000-000000000006'::uuid, 'dimas@orbit.demo',  'Dimas Saputra')
) as u(id, email, nama);

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u where u.email like '%@orbit.demo';

insert into public.anggota (id, nama, email, divisi, jabatan, pengurus_inti) values
  ('a0000000-0000-4000-8000-000000000001', 'Hafidz Ramadhan', 'hafidz@orbit.demo', 'Inti',  'Ketua',             true),
  ('a0000000-0000-4000-8000-000000000002', 'Nadia Putri',     'nadia@orbit.demo',  'Inti',  'Sekretaris',        true),
  ('a0000000-0000-4000-8000-000000000003', 'Rizky Pratama',   'rizky@orbit.demo',  'Inti',  'Bendahara',         true),
  ('a0000000-0000-4000-8000-000000000004', 'Fajar Nugraha',   'fajar@orbit.demo',  'Acara', 'Koordinator Acara', false),
  ('a0000000-0000-4000-8000-000000000005', 'Salsa Aulia',     'salsa@orbit.demo',  'Acara', 'Anggota',           false),
  ('a0000000-0000-4000-8000-000000000006', 'Dimas Saputra',   'dimas@orbit.demo',  'Humas', 'Anggota',           false);

-- ---------- Kegiatan ----------
insert into public.kegiatan (id, slug, nama, tahun) overriding system value values
  (1, 'seminar-2026',      'Seminar 2026',      2026),
  (2, 'pelatihan-2026',    'Pelatihan 2026',    2026),
  (3, 'rapat-kerja-2026',  'Rapat kerja 2026',  2026),
  (4, 'dies-natalis-2025', 'Dies Natalis 2025', 2025);
select setval(pg_get_serial_sequence('public.kegiatan', 'id'), 4);

-- ---------- Dokumen (id tetap supaya jalur berkas contoh bisa ditebak) ----------
insert into public.dokumen (id, nama, jenis, kegiatan_id, keterangan, status, folder, dibuat_oleh, created_at)
overriding system value values
  (1,  'Proposal seminar',          'proposal', 1, 'Proposal Seminar Nasional 2026 untuk pengajuan dana.', 'berlaku', 'ORBIT / Seminar 2026 / Perencanaan', 'a0000000-0000-4000-8000-000000000001', now() - interval '40 days'),
  (2,  'RAB pelatihan',             'rab',      2, 'Rencana anggaran pelatihan desain.',                    'berlaku', 'ORBIT / Pelatihan 2026 / Keuangan',  'a0000000-0000-4000-8000-000000000003', now() - interval '30 days'),
  (3,  'LPJ rapat kerja',           'lpj',      3, null,                                                    'berlaku', 'ORBIT / Rapat kerja 2026 / Laporan', 'a0000000-0000-4000-8000-000000000002', now() - interval '25 days'),
  (4,  'Surat undangan pemateri',   'surat',    1, 'Undangan untuk dua pemateri seminar.',                  'berlaku', 'ORBIT / Seminar 2026 / Surat',       'a0000000-0000-4000-8000-000000000002', now() - interval '20 days'),
  (5,  'Proposal pelatihan',        'proposal', 2, null,                                                    'berlaku', 'ORBIT / Pelatihan 2026 / Perencanaan', 'a0000000-0000-4000-8000-000000000004', now() - interval '35 days'),
  (6,  'RAB seminar',               'rab',      1, null,                                                    'berlaku', 'ORBIT / Seminar 2026 / Keuangan',    'a0000000-0000-4000-8000-000000000003', now() - interval '38 days'),
  (7,  'Notulen rapat teknis',      'surat',    1, 'Notulen rapat teknis panitia seminar.',                 'berlaku', 'ORBIT / Seminar 2026 / Surat',       'a0000000-0000-4000-8000-000000000002', now() - interval '12 days'),
  (8,  'Surat peminjaman ruangan',  'surat',    2, null,                                                    'berlaku', 'ORBIT / Pelatihan 2026 / Surat',     'a0000000-0000-4000-8000-000000000006', now() - interval '15 days'),
  (9,  'RAB rapat kerja',           'rab',      3, null,                                                    'berlaku', 'ORBIT / Rapat kerja 2026 / Keuangan', 'a0000000-0000-4000-8000-000000000003', now() - interval '45 days'),
  (10, 'Proposal dies natalis',     'proposal', 4, 'Kegiatan tahun lalu.',                                  'arsip',   'ORBIT / Dies Natalis 2025 / Perencanaan', 'a0000000-0000-4000-8000-000000000001', now() - interval '400 days'),
  (11, 'LPJ dies natalis',          'lpj',      4, 'Kegiatan tahun lalu.',                                  'arsip',   'ORBIT / Dies Natalis 2025 / Laporan', 'a0000000-0000-4000-8000-000000000003', now() - interval '360 days'),
  (12, 'RAB dies natalis',          'rab',      4, null,                                                    'arsip',   'ORBIT / Dies Natalis 2025 / Keuangan', 'a0000000-0000-4000-8000-000000000003', now() - interval '410 days');
select setval(pg_get_serial_sequence('public.dokumen', 'id'), 12);
-- updated_at = waktu versi terakhir (diisi trigger versi; mulai dari created_at).
update public.dokumen set updated_at = created_at;

-- Versi 1 untuk semua dokumen; Proposal seminar punya versi 2 (notifikasi Figma
-- "Proposal seminar diperbarui ke versi 2"), RAB pelatihan juga versi 2.
insert into public.dokumen_versi (dokumen_id, nomor, path, nama_berkas, ukuran, tipe_mime, catatan, diunggah_oleh, created_at)
select d.id, 1, 'contoh/' || d.id || '/v1.pdf',
       replace(initcap(d.nama), ' ', '_') || '_v1.pdf', 0, 'application/pdf', null, d.dibuat_oleh, d.created_at
from public.dokumen d;

insert into public.dokumen_versi (dokumen_id, nomor, path, nama_berkas, ukuran, tipe_mime, catatan, diunggah_oleh, created_at) values
  (1, 2, 'contoh/1/v2.pdf', 'Proposal_Seminar_v2.pdf', 0, 'application/pdf', 'Revisi anggaran konsumsi dan jadwal.', 'a0000000-0000-4000-8000-000000000002', now() - interval '1 day'),
  (2, 2, 'contoh/2/v2.pdf', 'Rab_Pelatihan_v2.pdf',    0, 'application/pdf', 'Harga sewa alat diperbarui.',          'a0000000-0000-4000-8000-000000000003', now() - interval '6 days');

-- ---------- Pengumuman (trigger membuat notifikasi untuk penerimanya) ----------
insert into public.pengumuman (judul, isi, tingkat, penerima, divisi, perlu_konfirmasi, dokumen_id, dibuat_oleh, created_at) values
  ('Info Pengumpulan LPJ',
   'LPJ setiap kegiatan dikumpulkan paling lambat dua minggu setelah kegiatan selesai. Gunakan templat LPJ di menu Dokumen.',
   'biasa', 'semua', null, true, 3, 'a0000000-0000-4000-8000-000000000003', now() - interval '5 days'),
  ('Rapat pengurus inti',
   'Rapat koordinasi pengurus inti untuk membahas program kerja semester depan.',
   'biasa', 'pengurus_inti', null, true, null, 'a0000000-0000-4000-8000-000000000001', now() - interval '4 days'),
  ('Perubahan Jadwal Pelatihan',
   'Pelatihan desain dipindah ke hari Sabtu pukul 09.00 WIB di Aula Gedung Dekanat. Mohon konfirmasi bahwa kamu sudah membaca perubahan ini.',
   'penting', 'semua', null, true, 5, 'a0000000-0000-4000-8000-000000000001', now() - interval '3 days'),
  ('Rapat Evaluasi Kegiatan',
   'Diberitahukan kepada seluruh anggota Divisi Acara untuk menghadiri rapat evaluasi kegiatan Seminar 2026. Rapat membahas capaian, kendala, dan rekomendasi untuk kegiatan berikutnya. Mohon konfirmasi kehadiran melalui tombol di bawah.',
   'penting', 'divisi', 'Acara', true, 1, 'a0000000-0000-4000-8000-000000000004', now() - interval '2 days'),
  ('Batas pengumpulan LPJ diundur',
   'Diberitahukan kepada seluruh anggota bahwa batas pengumpulan LPJ kegiatan diundur. Unggah LPJ melalui menu Dokumen.',
   'biasa', 'semua', null, false, null, 'a0000000-0000-4000-8000-000000000002', now() - interval '1 day');

-- Sebagian sudah dikonfirmasi (supaya badge "Sudah Dibaca" dan hitungan konfirmasi terlihat).
insert into public.pengumuman_baca (pengumuman_id, anggota_id, created_at)
select p.id, a.id, p.created_at + interval '3 hours'
from public.pengumuman p cross join public.anggota a
where p.judul = 'Info Pengumpulan LPJ' and a.id <> p.dibuat_oleh
  and a.email in ('salsa@orbit.demo', 'hafidz@orbit.demo', 'nadia@orbit.demo', 'fajar@orbit.demo');
insert into public.pengumuman_baca (pengumuman_id, anggota_id, created_at)
select p.id, a.id, p.created_at + interval '1 hour'
from public.pengumuman p cross join public.anggota a
where p.judul = 'Perubahan Jadwal Pelatihan' and a.email in ('nadia@orbit.demo', 'rizky@orbit.demo');

-- ---------- Papan tugas (sama dengan T09) ----------
insert into public.tugas (judul, deskripsi, status, tenggat, penting, kegiatan_id, ditugaskan_ke, dibuat_oleh, created_at) values
  ('Upload LPJ Seminar 2026', 'Unggah LPJ final beserta lampiran nota ke menu Dokumen.', 'belum', current_date + 4, true, 1,
   'a0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001', now() - interval '3 days'),
  ('Kirim surat undangan pemateri', null, 'belum', current_date + 7, false, 1,
   'a0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000002', now() - interval '6 days'),
  ('Revisi RAB pelatihan', 'Sesuaikan harga sewa alat dengan penawaran terbaru.', 'sedang', current_date + 3, true, 2,
   'a0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', now() - interval '8 days'),
  ('Audit surat BEM', null, 'sedang', current_date + 10, false, null,
   'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', now() - interval '9 days'),
  ('Proposal seminar disetujui', 'Proposal disetujui pembina pada rapat 12 Oktober.', 'selesai', current_date - 20, false, 1,
   'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', now() - interval '30 days'),
  ('Notulen rapat teknis', null, 'selesai', current_date - 12, false, 1,
   'a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', now() - interval '14 days');

-- Notifikasi lama (> 2 hari) dianggap sudah dibaca, supaya "N belum dibaca" realistis.
update public.notifikasi set dibaca_pada = created_at + interval '2 hours'
where created_at < now() - interval '2 days 12 hours';
