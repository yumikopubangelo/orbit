-- =====================================================================
-- tes-skenario.sql — uji hak akses (RLS) & trigger notifikasi ORBIT.
-- Jalankan: npm run db:test (butuh data seed). SEMUA perubahan di-ROLLBACK.
-- Tiap uji berganti "pengguna" dengan meniru JWT Supabase:
--   set local role authenticated + request.jwt.claims {"sub": <uuid>}
-- =====================================================================
begin;

create function pg_temp.sebagai(p_email text) returns void language plpgsql as $$
declare v uuid;
begin
  reset role;
  select id into v from auth.users where email = p_email;
  if v is null then raise exception 'akun uji % tak ada (jalankan db:seed dulu)', p_email; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

create function pg_temp.harus(p_nama text, p_syarat boolean) returns void language plpgsql as $$
begin
  if p_syarat is not true then raise exception 'GAGAL: %', p_nama; end if;
  raise notice 'lulus: %', p_nama;
end $$;

-- Akun "orang luar": akun Auth tanpa baris anggota (meniru orang yang mendaftar sendiri).
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
values ('00000000-0000-0000-0000-000000000000', 'b0000000-0000-4000-8000-0000000000ff', 'authenticated',
  'authenticated', 'luar@orbit.test', '', now(), now(), '', '', '', '');

-- 1. Orang luar tidak melihat apa pun
select pg_temp.sebagai('luar@orbit.test');
select pg_temp.harus('orang luar: 0 anggota', (select count(*) from public.anggota) = 0);
select pg_temp.harus('orang luar: 0 dokumen', (select count(*) from public.dokumen) = 0);
select pg_temp.harus('orang luar: 0 pengumuman', (select count(*) from public.pengumuman) = 0);
select pg_temp.harus('orang luar: 0 tugas', (select count(*) from public.tugas) = 0);
do $$ begin
  insert into public.tugas (judul, dibuat_oleh) values ('susupan', 'b0000000-0000-4000-8000-0000000000ff');
  raise exception 'GAGAL: orang luar bisa menambah tugas';
exception when insufficient_privilege or check_violation then
  raise notice 'lulus: orang luar ditolak menambah tugas';
end $$;

-- 2. Anon (belum login) tak punya hak atas tabel
reset role;
set local role anon;
do $$ begin
  perform count(*) from public.dokumen;
  raise exception 'GAGAL: anon bisa membaca dokumen';
exception when insufficient_privilege then raise notice 'lulus: anon ditolak membaca dokumen';
end $$;

-- 3. Pengumuman per penerima
select pg_temp.sebagai('salsa@orbit.demo');   -- Divisi Acara, bukan pengurus inti
select pg_temp.harus('Salsa (Acara) melihat pengumuman divisi Acara',
  exists (select 1 from public.pengumuman where judul = 'Rapat Evaluasi Kegiatan'));
select pg_temp.harus('Salsa tidak melihat pengumuman pengurus inti',
  not exists (select 1 from public.pengumuman where penerima = 'pengurus_inti'));
select pg_temp.sebagai('dimas@orbit.demo');   -- Divisi Humas
select pg_temp.harus('Dimas (Humas) tidak melihat pengumuman divisi Acara',
  not exists (select 1 from public.pengumuman where judul = 'Rapat Evaluasi Kegiatan'));
select pg_temp.harus('Dimas melihat pengumuman untuk semua',
  exists (select 1 from public.pengumuman where judul = 'Perubahan Jadwal Pelatihan'));
select pg_temp.sebagai('nadia@orbit.demo');   -- pengurus inti, divisi Inti
select pg_temp.harus('Nadia (pengurus inti) melihat pengumuman pengurus inti',
  exists (select 1 from public.pengumuman where penerima = 'pengurus_inti'));
select pg_temp.sebagai('fajar@orbit.demo');
select pg_temp.harus('pembuat selalu melihat pengumumannya sendiri',
  exists (select 1 from public.pengumuman where judul = 'Rapat Evaluasi Kegiatan'));

-- 4. Konfirmasi "Sudah dibaca" (id pengumuman Acara diambil sebagai postgres,
--    karena Dimas memang tak bisa melihatnya lewat SELECT)
reset role;
do $$ declare v bigint; begin
  select id into v from public.pengumuman where judul = 'Rapat Evaluasi Kegiatan';
  perform set_config('uji.id_acara', v::text, true);
end $$;
select pg_temp.sebagai('dimas@orbit.demo');
do $$ begin
  insert into public.pengumuman_baca (pengumuman_id, anggota_id)
  values (current_setting('uji.id_acara')::bigint, 'a0000000-0000-4000-8000-000000000006');
  raise exception 'GAGAL: Dimas bisa mengonfirmasi pengumuman yang bukan untuknya';
exception when insufficient_privilege then raise notice 'lulus: konfirmasi pengumuman yang tak terlihat ditolak';
end $$;
select pg_temp.sebagai('salsa@orbit.demo');
insert into public.pengumuman_baca (pengumuman_id, anggota_id)
values (current_setting('uji.id_acara')::bigint, 'a0000000-0000-4000-8000-000000000005');
select pg_temp.harus('Salsa bisa mengonfirmasi pengumuman divisinya',
  exists (select 1 from public.pengumuman_baca where anggota_id = 'a0000000-0000-4000-8000-000000000005'
          and pengumuman_id = current_setting('uji.id_acara')::bigint));
do $$ begin
  insert into public.pengumuman_baca (pengumuman_id, anggota_id)
  values (current_setting('uji.id_acara')::bigint, 'a0000000-0000-4000-8000-000000000004');
  raise exception 'GAGAL: Salsa bisa mengonfirmasi atas nama orang lain';
exception when insufficient_privilege then raise notice 'lulus: konfirmasi atas nama orang lain ditolak';
end $$;
select pg_temp.sebagai('fajar@orbit.demo');
select pg_temp.harus('pembuat melihat siapa yang sudah konfirmasi',
  exists (select 1 from public.pengumuman_baca where anggota_id = 'a0000000-0000-4000-8000-000000000005'));

-- 4b. Statistik konfirmasi baca: jumlah terlihat oleh penerima, tertutup untuk yang tak berhak
select pg_temp.sebagai('salsa@orbit.demo');
select pg_temp.harus('Salsa melihat hitungan konfirmasi pengumuman divisinya (1/1)',
  exists (select 1 from public.statistik_pengumuman(array[current_setting('uji.id_acara')::bigint])
          where jumlah_baca = 1 and total_penerima = 1));
select pg_temp.sebagai('dimas@orbit.demo');
select pg_temp.harus('Dimas tidak mendapat statistik pengumuman divisi Acara',
  not exists (select 1 from public.statistik_pengumuman(array[current_setting('uji.id_acara')::bigint])));

-- 5. Pengumuman baru -> notifikasi otomatis ke penerima saja
select pg_temp.sebagai('hafidz@orbit.demo');
insert into public.pengumuman (judul, isi, penerima, dibuat_oleh)
values ('Uji semua', 'isi', 'semua', 'a0000000-0000-4000-8000-000000000001');
insert into public.pengumuman (judul, isi, penerima, divisi, dibuat_oleh)
values ('Uji humas', 'isi', 'divisi', 'Humas', 'a0000000-0000-4000-8000-000000000001');
reset role;
select pg_temp.harus('pengumuman "semua" -> 5 notifikasi (semua kecuali pembuat)',
  (select count(*) from public.notifikasi where judul = 'Pengumuman baru: Uji semua') = 5);
select pg_temp.harus('pengumuman divisi Humas -> hanya Dimas',
  (select array_agg(anggota_id) from public.notifikasi where judul = 'Pengumuman baru: Uji humas')
  = array['a0000000-0000-4000-8000-000000000006'::uuid]);

-- 6. Notifikasi milik sendiri; hanya tanda dibaca yang boleh diubah
select pg_temp.sebagai('salsa@orbit.demo');
select pg_temp.harus('Salsa hanya melihat notifikasinya sendiri',
  (select bool_and(anggota_id = 'a0000000-0000-4000-8000-000000000005') from public.notifikasi));
update public.notifikasi set dibaca_pada = now() where dibaca_pada is null;
select pg_temp.harus('Salsa bisa menandai notifikasinya dibaca',
  not exists (select 1 from public.notifikasi where dibaca_pada is null));
do $$ begin
  update public.notifikasi set judul = 'diubah';
  raise exception 'GAGAL: judul notifikasi bisa diubah';
exception when insufficient_privilege then raise notice 'lulus: judul notifikasi tak bisa diubah';
end $$;
reset role;
select pg_temp.harus('notifikasi orang lain tak ikut tertandai',
  exists (select 1 from public.notifikasi where anggota_id <> 'a0000000-0000-4000-8000-000000000005' and dibaca_pada is null));

-- 7. Versi dokumen: nomor berurutan + notifikasi ke semua kecuali pengunggah
select pg_temp.sebagai('salsa@orbit.demo');
select pg_temp.harus('tambah_versi memberi nomor berikutnya (3)',
  public.tambah_versi(1, 'uji/1/v3.pdf', 'Proposal_v3.pdf', 1234, 'application/pdf', 'uji') = 3);
reset role;
select pg_temp.harus('versi baru -> 5 notifikasi, pengunggah tidak',
  (select count(*) from public.notifikasi where judul = 'Proposal seminar diperbarui ke versi 3') = 5
  and not exists (select 1 from public.notifikasi where judul = 'Proposal seminar diperbarui ke versi 3'
                  and anggota_id = 'a0000000-0000-4000-8000-000000000005'));
select pg_temp.sebagai('salsa@orbit.demo');
do $$ begin
  insert into public.dokumen (nama, jenis, kegiatan_id, folder, dibuat_oleh)
  values ('palsu', 'surat', 1, 'x', 'a0000000-0000-4000-8000-000000000001');
  raise exception 'GAGAL: bisa membuat dokumen atas nama orang lain';
exception when insufficient_privilege then raise notice 'lulus: dokumen atas nama orang lain ditolak';
end $$;

-- 7b. buat_dokumen: dokumen + versi 1 sekaligus; updated_at = waktu versi terakhir
select pg_temp.sebagai('salsa@orbit.demo');
select set_config('uji.id_baru', public.buat_dokumen('Uji dokumen', 'surat', 1, '', 'ORBIT / Uji / Surat',
  'uji/baru/v1.pdf', 'Uji.pdf', 10, 'application/pdf')::text, true);
select pg_temp.harus('buat_dokumen -> tepat 1 versi bernomor 1',
  (select array_agg(nomor) from public.dokumen_versi where dokumen_id = current_setting('uji.id_baru')::bigint) = array[1]);
reset role;
select pg_temp.harus('dokumen lama: updated_at = waktu versi terakhirnya (bukan waktu seed)',
  (select bool_and(d.updated_at = (select max(v.created_at) from public.dokumen_versi v where v.dokumen_id = d.id))
   from public.dokumen d where d.id <= 12 and d.id <> 1));

-- 8. Tugas: notifikasi ke yang ditugaskan, termasuk saat dipindah
select pg_temp.sebagai('hafidz@orbit.demo');
insert into public.tugas (judul, ditugaskan_ke, dibuat_oleh, tenggat)
values ('Uji tugas', 'a0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000001', current_date + 2);
update public.tugas set ditugaskan_ke = 'a0000000-0000-4000-8000-000000000005' where judul = 'Uji tugas';
update public.tugas set status = 'sedang' where judul = 'Uji tugas';
reset role;
select pg_temp.harus('tugas baru -> notifikasi untuk Dimas',
  exists (select 1 from public.notifikasi where judul = 'Tugas baru: Uji tugas'
          and anggota_id = 'a0000000-0000-4000-8000-000000000006'));
select pg_temp.harus('tugas dipindah -> notifikasi untuk Salsa; ubah status tak menambah notifikasi',
  (select count(*) from public.notifikasi where judul = 'Tugas baru: Uji tugas') = 2);

-- 9. Storage: bucket privat, orang luar tak bisa membaca objek
select pg_temp.harus('bucket dokumen privat, batas 10 MB',
  (select not public and file_size_limit = 10485760 from storage.buckets where id = 'dokumen'));

rollback;
