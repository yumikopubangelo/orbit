-- =====================================================================
-- 0001_skema.sql — tabel inti ORBIT
-- Organisasi mahasiswa: anggota, kegiatan, dokumen (+ riwayat versi),
-- pengumuman (+ konfirmasi baca), papan tugas, notifikasi.
-- Nama tabel & kolom bahasa Indonesia, sama dengan istilah di desain Figma.
-- =====================================================================

create type public.jenis_dokumen       as enum ('proposal', 'lpj', 'rab', 'surat');
-- v2 (temuan usability T1): "Aktif/Kedaluwarsa" membingungkan -> "Berlaku/Arsip"
create type public.status_dokumen      as enum ('berlaku', 'arsip');
create type public.tingkat_pengumuman  as enum ('biasa', 'penting');
create type public.penerima_pengumuman as enum ('semua', 'pengurus_inti', 'divisi');
create type public.status_tugas        as enum ('belum', 'sedang', 'selesai');
create type public.jenis_notifikasi    as enum ('pengumuman', 'tugas', 'dokumen');

-- Anggota = profil 1:1 dengan akun Supabase Auth. Akun TANPA baris di sini
-- (misalnya orang yang mendaftar sendiri) tidak bisa melihat apa pun (lihat 0002).
create table public.anggota (
  id             uuid primary key references auth.users(id) on delete cascade,
  nama           text not null,
  email          text not null unique,
  divisi         text not null,                  -- 'Inti', 'Acara', 'Humas', ...
  jabatan        text not null default 'Anggota', -- 'Ketua', 'Sekretaris', 'Bendahara', ...
  pengurus_inti  boolean not null default false,
  created_at     timestamptz not null default now()
);

create table public.kegiatan (
  id          bigint generated always as identity primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nama        text not null,
  tahun       integer not null,
  created_at  timestamptz not null default now()
);

create table public.dokumen (
  id           bigint generated always as identity primary key,
  nama         text not null check (length(trim(nama)) > 0),
  jenis        public.jenis_dokumen not null,
  kegiatan_id  bigint not null references public.kegiatan(id) on delete restrict,
  keterangan   text,
  status       public.status_dokumen not null default 'berlaku',
  -- "Tersimpan di Google Drive / ORBIT / Seminar 2025 / Perencanaan": di prototipe ini
  -- Google Drive DISIMULASIKAN (berkas ada di Supabase Storage); kolom ini jalurnya.
  folder       text not null,
  dibuat_oleh  uuid not null references public.anggota(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.dokumen (kegiatan_id);
create index on public.dokumen (updated_at desc);

-- v2 (temuan T2): "Ganti Berkas" -> "Unggah Versi Baru"; versi lama tetap tersimpan.
create table public.dokumen_versi (
  id            bigint generated always as identity primary key,
  dokumen_id    bigint not null references public.dokumen(id) on delete cascade,
  nomor         integer not null check (nomor >= 1),
  path          text not null unique,           -- kunci objek di bucket Storage "dokumen"
  nama_berkas   text not null,
  ukuran        bigint not null check (ukuran >= 0),
  tipe_mime     text not null,
  catatan       text,
  diunggah_oleh uuid not null references public.anggota(id),
  created_at    timestamptz not null default now(),
  unique (dokumen_id, nomor)
);

create table public.pengumuman (
  id                bigint generated always as identity primary key,
  judul             text not null check (length(trim(judul)) > 0),
  isi               text not null check (length(trim(isi)) > 0),
  tingkat           public.tingkat_pengumuman not null default 'biasa',
  penerima          public.penerima_pengumuman not null default 'semua',
  divisi            text,                       -- wajib bila penerima = 'divisi'
  perlu_konfirmasi  boolean not null default true,
  dokumen_id        bigint references public.dokumen(id) on delete set null,
  dibuat_oleh       uuid not null references public.anggota(id),
  created_at        timestamptz not null default now(),
  check ((penerima = 'divisi') = (divisi is not null))
);
create index on public.pengumuman (created_at desc);

-- "Sudah dibaca" = konfirmasi per anggota.
create table public.pengumuman_baca (
  pengumuman_id  bigint not null references public.pengumuman(id) on delete cascade,
  anggota_id     uuid not null references public.anggota(id) on delete cascade,
  created_at     timestamptz not null default now(),
  primary key (pengumuman_id, anggota_id)
);

create table public.tugas (
  id             bigint generated always as identity primary key,
  judul          text not null check (length(trim(judul)) > 0),
  deskripsi      text,
  status         public.status_tugas not null default 'belum',
  tenggat        date,
  penting        boolean not null default false,
  kegiatan_id    bigint references public.kegiatan(id) on delete set null,
  ditugaskan_ke  uuid references public.anggota(id) on delete set null,
  dibuat_oleh    uuid not null references public.anggota(id),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.tugas (status);
create index on public.tugas (ditugaskan_ke);

create table public.notifikasi (
  id           bigint generated always as identity primary key,
  anggota_id   uuid not null references public.anggota(id) on delete cascade,
  jenis        public.jenis_notifikasi not null,
  judul        text not null,
  keterangan   text,
  tautan       text not null,                   -- halaman tujuan, mis. /pengumuman/3
  dibaca_pada  timestamptz,
  created_at   timestamptz not null default now()
);
create index on public.notifikasi (anggota_id, created_at desc);
