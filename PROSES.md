# PROSES — dari desain Figma ke aplikasi ORBIT

Jurnal pengerjaan, ditulis setiap milestone. Dipakai untuk presentasi UAS UI/UX: bagaimana desain
(v1 → usability testing → v2) diterjemahkan menjadi kode, keputusan yang diambil, dan masalah yang ditemui.

## M0 — Kerangka dan sistem desain (26 Nov 2026)

**Bahan dari Figma** (dibaca lewat konektor Figma, bukan disalin manual):

- Variabel desain → token Tailwind di `src/app/globals.css`:

  | Figma | Token kode | Nilai |
  |---|---|---|
  | `--color-bg-page` | `page` | `#1e2235` |
  | `--color-bg-brand` | `brand` | `#7c9bff` |
  | `--color-bg-surface` | `surface` | `#e8ebf7` |
  | `--color-bg-neutral` | `neutral` | `#d5d9e8` |
  | `--color-text-primary` | `ink` | `#12152a` |
  | `--color-text-muted` | `muted` | `#5b6178` |
  | `--color-border-subtle` | `subtle` | `#c3c8da` |
  | `--color-status-danger` / `-success` | `danger` / `success` | `#eb5757` / `#3dbe7a` |
  | Heading/H2, Title/Large, Body/Regular, Caption/Regular | `text-h2/title/body/caption` | 32/40, 24/32, 20/28, 18/24 |
  | `--radius-lg` | `rounded-kartu` | 15 px |
  | `--spacing-xs..xl` | skala Tailwind 1/2/4/6/8 | 4/8/16/24/32 |

- 19 ikon SVG diunduh dari Figma ke `public/ikon/`. Ikon User dan File di Figma tertaut (Code Connect) ke
  komponen "Simple Design System" yang tidak ada di proyek ini, jadi SVG aslinya diambil dari node komponennya.
- Bottom nav: warna ikon tertanam di SVG (aktif `#12152A`, nonaktif `#5B6178`), sehingga varian aktif tiap tab
  diambil dari keempat varian komponen `Mobile/Bottom Nav` (Active=Beranda/Dokumen/Pengumuman/Tugas).

**Keputusan:**

- Satu kode untuk dua desain: di bawah 768 px tampil versi ponsel (M), di atasnya versi tablet (T).
  Urutan isi Beranda memang berbeda di kedua desain (kegiatan berupa chip di ponsel, kartu di tablet), jadi
  dua blok itu ditampilkan/disembunyikan per ukuran layar, bukan dipaksa sama.
- Kolom pencarian berupa formulir GET biasa, supaya tetap berfungsi tanpa JavaScript.
- Fokus keyboard diberi garis biru 3 px (tidak ada di Figma; ditambahkan untuk aksesibilitas).

**Verifikasi:** tangkapan layar 390 × 844 dan 834 × 1194 dibandingkan dengan frame M02 dan T02. Hasilnya
cocok. Satu selisih diperbaiki: "Rapat kerja 2025" terlipat dua baris di kartu kegiatan (di Figma satu baris).

**Jebakan:** Chrome headless di Windows punya lebar jendela minimum ±500 px, sehingga tangkapan "390 px"
sebenarnya memotong halaman selebar 500 px dan tampak rusak. Tangkapan ponsel diambil lewat iframe 390 px.

## M1 — Database Supabase (26 Nov 2026)

**Skema** (`supabase/migrations/0001`–`0004`): `anggota` (profil 1:1 akun Auth: divisi, jabatan, pengurus inti),
`kegiatan`, `dokumen` + `dokumen_versi`, `pengumuman` + `pengumuman_baca`, `tugas`, `notifikasi`, dan bucket
Storage privat `dokumen` (PDF/DOCX/XLSX, maks 10 MB, sama dengan teks di layar Upload Berkas).

Temuan usability testing langsung jadi bentuk data:

| Temuan (Iterasi v2) | Di database |
|---|---|
| T1 "Aktif/Kedaluwarsa" membingungkan | status dokumen `berlaku` / `arsip` |
| T2 "Ganti Berkas" membingungkan | "Unggah Versi Baru" = baris baru di `dokumen_versi`; versi lama tetap ada |
| T4 pengumuman tak langsung ditemukan | `pengumuman_baca` per anggota → hitungan "belum dibaca" bisa dihitung |

**Hak akses (RLS)** — prinsipnya *keanggotaan*, bukan sekadar "sudah login":

| Data | Siapa boleh |
|---|---|
| semua tabel | hanya akun yang punya baris di `anggota` (orang yang mendaftar sendiri melihat 0 baris) |
| pengumuman | hanya penerimanya: semua / pengurus inti / divisi tertentu, ditambah pembuatnya |
| konfirmasi baca | milik sendiri; pembuat pengumuman boleh melihat siapa yang sudah konfirmasi |
| notifikasi | milik sendiri; kolom yang boleh diubah hanya `dibaca_pada` |
| anon (belum login) | tidak ada sama sekali |

**Notifikasi dibuat oleh trigger database**, bukan oleh kode halaman, sehingga tidak mungkin terlewat dari jalur
mana pun: pengumuman baru → semua penerimanya; tugas ditugaskan/dipindah → yang ditugaskan; versi dokumen ≥ 2 →
semua anggota kecuali pengunggah. `tambah_versi()` mengunci baris dokumen supaya dua unggahan bersamaan tidak
mendapat nomor versi yang sama.

**Data demo** (`supabase/seed.sql`, fiktif): 6 akun (password `orbit-demo-2026`), 4 kegiatan, 12 dokumen
(3 arsip), 5 pengumuman, 6 tugas sesuai papan T09. Tanggal relatif terhadap hari ini.

**Uji**: `npm run db:test` — 28 skenario lulus (orang luar, anon, visibilitas per divisi, konfirmasi atas nama
orang lain, notifikasi otomatis, versi berurutan, kolom notifikasi yang terkunci). Uji ujung ke ujung lewat
Auth + Data API: login akun demo berhasil, Salsa (Divisi Acara) melihat 4 dari 5 pengumuman, anon ditolak (401).

**Jebakan:**
1. `DATABASE_URL` dari dashboard berbentuk *Direct connection* (`db.<ref>.supabase.co`), yang hanya punya alamat
   IPv6, dan jaringan pengembang tanpa IPv6 → `ENOTFOUND`. Region proyek dicari dari alamat IPv6-nya, lalu
   dipakai *Session pooler* `aws-0-ap-southeast-2` (Sydney). Pooler `aws-1-…` menjawab "tenant not found".
2. Akun Auth yang dibuat lewat SQL wajib mengisi kolom token (`confirmation_token` dll.) dengan string kosong;
   kalau NULL, GoTrue menolak login dengan "Database error querying schema".
3. Fungsi bantu RLS yang membaca tabel `anggota` dibuat `SECURITY DEFINER`; kalau tidak, kebijakan `anggota`
   memanggil fungsi yang membaca `anggota` lagi (rekursi).

## M2 — Login dan proteksi halaman (26 Nov 2026)

**Desain yang dipakai:** M01 (ponsel), T01 (tablet), dan **01 Login desktop**. Frame desktop 1440 px di halaman
*Prototype - Usability Testing* ternyata sudah memuat perbaikan v2. Untuk login, itu berarti teks perbaikan **T6** di
bawah kartu: "ORBIT memakai Google Drive yang sudah kalian pakai, lalu menambahkan yang belum ada…". Teks itu
dipakai di tablet dan desktop; di ponsel, tagline M01 sudah berperan serupa.

Kedua gaya kartu dipertahankan per ukuran layar, sesuai desain: kartu putih dengan tombol Primary/Secondary di
ponsel, kartu biru 560 px dengan tombol neutral mulai tablet.

**Keputusan:**
- **"Masuk dengan akun Google" dinonaktifkan** dan diberi keterangan. Mengaktifkannya butuh pengaturan OAuth di
  Google Cloud. Tombol yang tampak aktif tapi gagal saat diklik lebih buruk untuk demo daripada tombol yang jujur nonaktif.
- **"Masuk dengan akun kampus"** membuka formulir email + kata sandi (`/login?cara=kampus`). Alur ini tidak
  digambar di Figma, jadi disusun dari komponen yang sudah ada (Input 46 px, Button 52 px).
- Pesan galat login sengaja umum ("Email atau kata sandi salah"), supaya tidak membocorkan email mana yang terdaftar.
- Setelah login, pengguna dikembalikan ke halaman yang tadi diminta (`?next=`). Hanya jalur internal yang diizinkan.
- Tiga lapis pengaman: `proxy.ts` (alihkan tamu), layout server (`getClaims` + **wajib terdaftar di tabel anggota**),
  dan RLS database. Akun yang sah tapi bukan anggota melihat layar "Akun belum terdaftar", bukan halaman kosong.
- Halaman **Profil** (tujuan tombol Avatar, tidak ada di Figma) menampung tombol Keluar.

**Uji ujung ke ujung** (Chrome lewat `puppeteer-core`, 7 skenario lulus): tamu dialihkan ke login dengan `?next`,
sandi salah memunculkan pesan, login benar kembali ke halaman yang diminta, profil menampilkan data anggota,
`/login` saat sudah masuk dialihkan ke Beranda, Keluar mengunci kembali semua halaman.

**Jebakan:** kelas Tailwind yang **hanya** dipakai di berkas baru (halaman login & profil) tidak muncul di CSS. Akibatnya
tombol tampil tipis dan kolom isian tak terlihat. Pemindai kelas Tailwind di Turbopack tidak melihat berkas yang
dibuat setelah server dev menyala. Solusinya: hentikan server, hapus `.next/dev`, nyalakan lagi. Jebakan yang sama
pernah terjadi di proyek SCM. Sebelum menyimpulkan ada bug CSS, lakukan dulu langkah ini.

## M3 — Dokumen (26 Nov 2026)

**Layar:** daftar (M03 / T03 / 03 desktop), detail (M04 / T04 / 04), Upload Berkas (M05 / T05 / 07–08), dan modal
Unggah Versi Baru (10–11). Desain desktop v2 dipakai sebagai acuan perbaikan usability:

| Temuan | Di kode |
|---|---|
| T1 status tak dipahami | badge **Berlaku** (hijau) / **Arsip** (kuning) + keterangan arti dengan ikon info, di daftar dan detail |
| T2 "Ganti Berkas" menakutkan | tombol **Unggah Versi Baru** + modal yang menegaskan "versi sebelumnya tetap tersimpan"; riwayat versi di detail |
| T3 salah klik saat unggah | **Langkah 1** pilih berkas → **Langkah 2** lengkapi detail; kolom wajib bertanda *; tombol Unggah nonaktif dan keterangannya menyebut apa yang masih kurang |

**Tata letak per ukuran:** kartu satu kolom (ponsel), kartu dua kolom (tablet), tabel berkepala gelap (desktop ≥ 1280 px).
Filter Kegiatan/Jenis/Tahun berupa chip yang membuka daftar pilihan (`<details>`, jalan tanpa JavaScript). Chip yang
aktif berubah ke state "Active" Figma (latar gelap, label = nilai terpilih). Pencarian dan filter bisa digabung.

**Keputusan teknis:**
- **Google Drive disimulasikan** dengan Supabase Storage (bucket privat). Supaya tidak menyesatkan pengguna, label
  "Buka di Google Drive" diganti **"Buka Berkas"**, "Tersimpan di Google Drive" diganti **"Tersimpan di folder ORBIT"**,
  dan "Pilih dari Google Drive" tampil nonaktif. Jalur folder ("ORBIT / Seminar 2026 / Pelaporan") dihitung dari
  kegiatan + jenis, sama dengan pola di desain.
- **Berkas diunggah langsung dari browser ke Storage**, lalu Server Action mencatatnya ke database. Alasannya, Vercel
  membatasi body request sekitar 4,5 MB, padahal batas berkas 10 MB. Validasi ada di tiga tempat: browser (pesan cepat),
  Server Action (zod), dan bucket (tipe & ukuran).
- **`buat_dokumen()`** membuat dokumen dan versi 1 dalam satu transaksi, supaya tak pernah ada dokumen tanpa berkas.
- Berkas dibuka lewat **URL bertanda tangan berumur 10 menit**; tak ada URL permanen ke berkas organisasi.
- Pratinjau PDF ditampilkan di halaman (iframe) mulai tablet. Di ponsel diganti kotak keterangan, karena peramban
  ponsel umumnya tidak menampilkan PDF di dalam halaman.
- Data demo: nama kegiatan digeser ke **2026** (Figma memakai 2025), supaya cocok dengan tanggal relatif. 14 PDF contoh
  dibuat oleh `scripts/seed-berkas.mjs` (PDF dibangun manual, tanpa pustaka).

**Uji:** unit test 11 (format tanggal WIB, ukuran berkas, validasi & nama aman berkas), skenario database 30, dan
**20 uji ujung ke ujung**: semua kombinasi filter/pencarian, detail + unduh berkas, unggah lengkap (tombol nonaktif →
aktif → tersimpan), unggah versi baru, plus pengecekan bahwa notifikasi versi baru sampai ke 5 anggota lain dan tidak
ke pengunggahnya.

**Jebakan:**
1. Semua dokumen seed tampil "diperbarui hari ini". Trigger versi menulis `now()`, dan trigger `updated_at`
   menimpa setiap perubahan. Perbaikan pertama (`greatest(...)`) masih gagal: kalau hasilnya sama dengan nilai lama,
   trigger menganggapnya "tidak diisi". Perbaikan akhir: baris hanya diubah kalau versinya memang lebih baru
   (migrasi 0007, ditambah uji baru).
2. `namaAman("../../rahasia")` menghasilkan `berkas.rahasia`. Unit test menangkapnya; bagian jalur kini dibuang dulu.
3. Menghapus `.next/dev` (untuk jebakan Tailwind M2) ikut menghapus tipe `PageProps`/`LayoutProps` hasil generate,
   sehingga `tsc` gagal sampai `next dev` dinyalakan lagi. Itu bukan galat kode.

## Catatan: konteks proyek untuk berbagai alat AI (26 Nov 2026)

Konteks proyek dipindah dari `CLAUDE.md` ke **`AGENTS.md`**, konvensi yang dibaca otomatis oleh banyak agen
(Codex, Cursor, Copilot, dll.). `CLAUDE.md` (Claude Code) dan `GEMINI.md` (Gemini CLI) kini hanya berisi impor
`@AGENTS.md`, jadi ada satu sumber dan tidak ada salinan yang bisa saling bertentangan. Alat yang tidak membaca
keduanya (mis. Antigravity) cukup diberi tahu "baca AGENTS.md dulu", atau berkas itu dijadikan *rule* proyek.
Blok di awal `AGENTS.md` dikelola `next dev` (hanya bagian di antara penandanya yang ditimpa), sehingga konteks
proyek ditulis di bawah penanda `END`.
