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

## M4 — Pengumuman (26 Nov 2026)

**Layar:** daftar pengumuman (M06 / T06 / desktop), detail pengumuman + konfirmasi "Sudah dibaca" (M07 / T07 / desktop),
dan buat pengumuman (M08 / T08 / desktop).

| Temuan | Di kode |
|---|---|
| T4 pengumuman tak langsung ditemukan | ringkasan jumlah pengumuman yang masih **perlu konfirmasi** di daftar, ditambah chip filter cepat (**Semua**, **Perlu Konfirmasi**, **Sudah Dibaca**, **Penting**, **Divisi / Pengurus Inti**) yang bisa digabung dengan pencarian |

**Keputusan teknis:**
- **Statistik konfirmasi baca tanpa membocorkan daftar pembaca (`0008_statistik_pengumuman.sql`)**: kebijakan RLS pada
  `public.pengumuman_baca` sengaja hanya mengizinkan anggota melihat baris miliknya sendiri dan pembuat pengumuman melihat
  siapa saja yang sudah konfirmasi. Supaya setiap penerima tetap bisa melihat hitungan konfirmasi (mis. `4/5 sudah dibaca`),
  dibuat fungsi `public.statistik_pengumuman(p_ids bigint[])` (`SECURITY DEFINER`) yang mengecek `boleh_lihat_pengumuman`
  dan hanya mengembalikan angka agregat (`jumlah_baca`, `total_penerima`). Daftar nama pembaca hanya ditampilkan kepada
  pembuat pengumuman di halaman detail.
- **Konfirmasi baca idempoten**: Server Action `konfirmasiBaca` menyimpan baris ke `public.pengumuman_baca` dan mengabaikan
  galat duplikat (`23505`) tanpa memerlukan kebijakan `UPDATE` pada tabel `pengumuman_baca`.
- **Buat pengumuman & notifikasi otomatis**: Server Action `buatPengumuman` memvalidasi sasaran (`semua`, `divisi`,
  `pengurus_inti`), tingkat (`biasa`, `penting`), opsi `perlu_konfirmasi`, serta tautan `dokumen_id` opsional. Trigger
  database `pengumuman_notif` otomatis mengirim notifikasi ke semua penerima yang berhak kecuali pembuatnya.

**Uji:** unit test 12 (`npm test`), skenario database 32 (`npm run db:test`), serta **13 uji ujung ke ujung (E2E)** di
peramban: pengalihan login `/pengumuman`, daftar & visibilitas RLS (Salsa melihat 4 pengumuman dan tidak melihat
pengumuman pengurus inti), kelima chip filter (*Semua*, *Perlu Konfirmasi*, *Sudah Dibaca*, *Penting*, *Divisi Acara*)
dan *hapus filter*, pencarian kata kunci + keadaan kosong, halaman detail + tautan dokumen terkait, validasi tombol kirim
nonaktif → aktif saat buat pengumuman baru, konfirmasi baca **"Sudah dibaca"** yang memperbarui status dan daftar pembaca,
serta verifikasi bahwa trigger database membuat tepat 1 notifikasi untuk anggota Divisi Acara lainnya (Fajar). Data uji
dibersihkan kembali sesudah pengujian.

**Jebakan:**
1. Kueri PostgREST `.from("pengumuman").select("..., anggota(...)")` gagal dengan galat relasi ganda (`PGRST201`).
   Penyebabnya: tabel `pengumuman_baca` memakai kunci utama gabungan `(pengumuman_id, anggota_id)`, sehingga PostgREST
   mengenalinya sebagai relasi *many-to-many* antara `pengumuman` dan `anggota`, bersaing dengan kunci asing langsung
   `dibuat_oleh`. Solusinya: sebutkan kunci asing secara eksplisit dengan `anggota!dibuat_oleh(...)`.

## M5 — Papan Tugas (26 Nov 2026)

**Layar:** papan tugas 3 kolom di tablet/desktop (T09 / desktop: *Belum Dikerjakan*, *Sedang Dikerjakan*, *Selesai*),
3 tab status di ponsel (M09), serta modal *Tambah Tugas*.

**Keputusan teknis:**
- **Satu pohon DOM untuk 3 tab ponsel & 3 kolom tablet/desktop**: ketiga kolom dirender sekali di dalam `grid md:grid-cols-3`.
  Di ponsel (`< md`), bar tab (`?tab=belum|sedang|selesai`) menampilkan hanya kolom aktif (`flex`) dan menyembunyikan dua
  kolom lainnya (`hidden md:flex`). Bila pengguna datang dari tautan notifikasi (`/tugas?sorot=<id>`) tanpa `?tab=`,
  tab aktif otomatis menyesuaikan status tugas yang disorot dan kartunya diberi cincin sorotan (`ring-3 ring-brand`).
- **Pindah status langsung di kartu**: setiap kartu tugas menyediakan tombol aksi sesuai kolomnya (*Mulai Kerjakan*,
  *Tandai Selesai*, *← Belum*, *← Sedang Dikerjakan*) yang memanggil Server Action `pindahStatusTugas`.
- **Relasi ganda ke `anggota`**: tabel `tugas` memiliki dua kunci asing ke `anggota` (`ditugaskan_ke` dan `dibuat_oleh`),
  sehingga kueri PostgREST menyebutkan relasi secara eksplisit (`ditugaskan:anggota!ditugaskan_ke(...)` dan
  `pembuat:anggota!dibuat_oleh(...)`).

**Uji:** **11 uji ujung ke ujung (E2E)** di peramban: tampilan papan 3 kolom (6 tugas awal terbagi 2-2-2 beserta hitungan
`1 tugas saya belum selesai`), filter *Tugas Saya*, filter *Penting*, filter dropdown *Kegiatan* (`Pelatihan 2026`),
*hapus filter*, pencarian kata kunci (`Audit`), validasi modal *Tambah Tugas* (tombol simpan nonaktif → aktif → tambah
tugas baru untuk Dimas), pindah status berurutan (*Belum Dikerjakan* → *Sedang Dikerjakan* → *Selesai* → *Sedang Dikerjakan*),
sorotan `?sorot=1`, serta verifikasi di database bahwa trigger otomatis membuat tepat 1 notifikasi tugas baru untuk Dimas
dan perpindahan status tidak menambah notifikasi duplikat. Data uji dibersihkan sesudah pengujian.

**Jebakan:**
1. Menghapus `.next/dev` saat proses `next dev` sedang menyala membuat *worker* SSR mempertahankan evaluasi modul lama
   `src/lib/konstanta.ts` di memori (`require.cache`), sehingga ekspor baru di berkas itu terbaca `undefined` saat SSR.
   Meletakkan konstanta status tugas di modul baru `src/app/(app)/tugas/status.ts` membuat *worker* SSR memuatnya bersih.

## M6 — Notifikasi (26 Nov 2026)

**Layar:** daftar notifikasi (M10 / T10 / desktop) serta badge angka belum dibaca pada ikon bel di App Bar / Top Bar.

**Keputusan teknis:**
- **Ikon bel tanpa titik merah statis (`notif-28-polos.svg` & `notif-32-polos.svg`)**: SVG bawaan dari Figma
  (`notif-28.svg` / `notif-32.svg`) memuat elemen `<circle fill="#EB5757"/>` yang tertanam permanen, sehingga titik merah
  akan tetap terlihat meski semua notifikasi sudah dibaca. Dibuat varian SVG bel polos dari path yang sama, lalu badge
  merah dengan angka jumlah belum dibaca (`belumDibaca`) dirender secara dinamis di `AppShell` hanya ketika `belumDibaca > 0`.
- **Hak akses kolom `dibaca_pada`**: sesuai kebijakan `0002_hak_akses.sql` (`grant update (dibaca_pada) on public.notifikasi`),
  Server Action `tandaiNotifikasiDibaca` dan `tandaiSemuaNotifikasiDibaca` hanya mengirim kolom `{ dibaca_pada }` pada
  payload `UPDATE`, lalu memanggil `revalidatePath("/", "layout")` agar badge angka pada bel di header langsung diperbarui.
- **Tandai otomatis saat membuka tujuan**: menekan judul notifikasi atau tombol *Buka* pada notifikasi yang belum dibaca
  akan menandainya sudah dibaca terlebih dahulu sebelum berpindah ke `tautan` tujuan (`/pengumuman/<id>`, `/tugas?sorot=<id>`,
  atau `/dokumen/<id>`).

**Uji:** **11 uji ujung ke ujung (E2E)** di peramban: badge angka `4` pada ikon bel di header (`Notifikasi (4 belum dibaca)`),
navigasi ke `/notifikasi`, daftar 7 notifikasi hasil trigger DB (4 *Belum Dibaca*, 3 *Sudah Dibaca*), filter *Belum Dibaca* (4),
*Sudah Dibaca* (3), *Pengumuman* (4), *Tugas* (1), *Dokumen* (2), *hapus filter*, tombol *Tandai Dibaca* pada satu kartu
(mengubah badge bel dari `4` ke `3`), tombol *Tandai Semua Sudah Dibaca* (mengubah seluruh 7 kartu menjadi *Sudah Dibaca*
dan menghilangkan badge merah pada bel), serta tombol *Buka* pada notifikasi tugas yang mengarahkan ke `/tugas?sorot=1`
dengan kartu `#tugas-1` tersorot. Status belum dibaca pada data seed dipulihkan kembali sesudah pengujian.

## M7 — Beranda & Pencarian Terpadu (26 Nov 2026)

**Layar:** Beranda (`/`, M02 / T02 / desktop dua kolom `xl:grid-cols-12`) memakai data asli dari Supabase, halaman
pencarian terpadu (`/cari?q=...`), serta penghapusan berkas data sementara `src/lib/contoh.ts`.

**Keputusan teknis:**
- **Beranda data asli & tata letak responsif 3 breakpoint**: mengambil `daftarKegiatan()`, `daftarPengumuman({})`, dan
  `daftarTugas({ filter: "saya" })` secara paralel di server. Di ponsel (`< md`) kegiatan tampil sebagai chip geser di atas
  2 pengumuman terbaru; di tablet (`md`) kartu kegiatan tampil di antara 3 pengumuman terbaru dan *Tugas saya*; di desktop
  (`xl`) *Pengumuman terbaru* (7 kolom) dan *Tugas saya* (5 kolom) berdampingan dua kolom di atas baris kartu kegiatan.
- **Tautan *Tugas saya* di Beranda**: diarahkan ke `/tugas?sorot=<id>` (sama dengan format tautan trigger notifikasi tugas),
  menggantikan tautan placeholder `/tugas/upload-lpj` dari M0.
- **Pencarian terpadu (`/cari?q=...`)**: sasaran bawaan `KolomCari` (`action="/cari"`) kini mencari kata kunci secara paralel
  pada keempat entitas (Kegiatan, Dokumen, Pengumuman, dan Tugas) dengan tetap menegakkan RLS per anggota.

**Uji:** **10 uji ujung ke ujung (E2E)** di peramban: Beranda menampilkan 3 pengumuman terbaru dari database beserta badge
status konfirmasi aslinya, *Tugas saya* menampilkan tugas aktif milik Salsa (`Upload LPJ Seminar 2026`), bagian *Kegiatan*
menampilkan 3 kegiatan 2026 + *Lihat semua*, klik pengumuman dari Beranda membuka `/pengumuman/4`, klik tugas dari Beranda
membuka `/tugas?sorot=1` dengan kartu tersorot, klik kegiatan membuka `/dokumen?kegiatan=seminar-2026`, pencarian `Seminar`
dari Beranda mengarah ke `/cari?q=Seminar` dan menampilkan `8 hasil ditemukan (2 dokumen · 1 pengumuman · 4 tugas · 1 kegiatan)`,
klik dokumen hasil pencarian membuka `/dokumen/1`, pencarian kosong (`tidak-ada-xyz`) menampilkan keadaan kosong, serta
pencarian `pengurus` menghasilkan `0 hasil` bagi Salsa (membuktikan RLS tetap berlaku di pencarian terpadu).

## M8 — Uji Responsif Ponsel & Kesiapan Deploy Vercel (26 Nov 2026)

**Uji responsif ponsel (`390 × 844`, di bawah breakpoint `md` 768 px — 5 skenario E2E lulus):**
1. **Viewport ponsel (`390 × 844`)**: aturan `@media (min-width: 768px)` nonaktif, sehingga tampilan mengikuti frame `M01`–`M10` Figma.
2. **Beranda Ponsel (`M02`)**: *Mobile App Bar* (`ORBIT` di kiri, bel notifikasi dengan badge angka `4` dan avatar di kanan)
   serta *Mobile Bottom Nav* (4 tab: *Beranda*, *Dokumen*, *Pengumuman*, *Tugas*) tampil tetap di atas dan bawah layar;
   chip kegiatan dapat digeser mendatar di bawah kolom pencarian; *Pengumuman terbaru* menampilkan tepat 2 kartu (kartu ke-3
   disembunyikan lewat `hidden md:block`).
3. **Navigasi Bottom Nav ke Dokumen (`M03`) & Pengumuman (`M06`)**: mengetuk tab *Dokumen* menampilkan judul ponsel +
   tombol *Upload* serta daftar kartu satu kolom (tabel desktop disembunyikan); mengetuk tab *Pengumuman* menampilkan judul
   ponsel + tombol *+ Buat* serta kartu pengumuman vertikal.
4. **Papan Tugas 3 Tab Ponsel (`M09`)**: mengetuk tab *Tugas* menampilkan `role="tablist"` berisi 3 tab status
   (*Belum*, *Sedang*, *Selesai*). Hanya satu kolom status yang tampil pada satu waktu sesuai tab yang dipilih, dan mengetuk
   masing-masing tab berpindah antar kolom dengan mulus.
5. **Verifikasi Production Build (`next build`)**: seluruh 13 rute aplikasi (`/`, `/_not-found`, `/cari`, `/dokumen`,
   `/dokumen/[id]`, `/dokumen/unggah`, `/login`, `/notifikasi`, `/pengumuman`, `/pengumuman/[id]`, `/pengumuman/buat`,
   `/profil`, `/tugas`) beserta `Proxy (Middleware)` berhasil dikompilasi dan lolos pemeriksaan tipe TypeScript.

**Langkah Deploy ke Vercel:**
1. Unggah (*push*) repositori ke GitHub, lalu impor proyek di dashboard Vercel.
2. Tambahkan dua variabel lingkungan (*Environment Variables*) di pengaturan proyek Vercel (ambil dari `.env.local`;
   `DATABASE_URL` **tidak** diperlukan di Vercel karena hanya dipakai skrip migrasi/seed lokal):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Klik **Deploy**.

---

## M9 — Ringkasan Eksekutif untuk Presentasi UAS UI/UX

Bagian ini merangkum keseluruhan perjalanan dari desain Figma ke aplikasi web penuh (**ORBIT**) sebagai bahan
presentasi UAS UI/UX (Kamis, 3 Des 2026) dan pengumpulan dokumen (5 Des 2026).

### 1. Dari Usability Testing (SUS v1 = 49,2) ke Kode Aplikasi (Iterasi v2)

Enam temuan utama usability testing pada prototipe v1 diterjemahkan langsung ke antarmuka **dan** skema database v2:

| Kode | Masalah pada v1 (SUS 49,2) | Perbaikan Desain v2 & Implementasi di Kode ORBIT |
|---|---|---|
| **T1** | Label status dokumen *"Aktif / Kedaluwarsa"* membingungkan | Diganti enum `berlaku` / `arsip` (`BadgeStatus` hijau **Berlaku** & kuning **Arsip**), dilengkapi komponen `Keterangan` berikon info di daftar maupun detail dokumen. |
| **T2** | Tombol *"Ganti Berkas"* membuat pengguna takut berkas lama terhapus | Diganti tombol & modal `<dialog>` **"Unggah Versi Baru"** yang menegaskan versi lama tetap tersimpan, didukung tabel `dokumen_versi`, fungsi transaksi `tambah_versi()`, dan daftar **Riwayat versi**. |
| **T3** | Salah klik terbanyak terjadi di layar unggah berkas | Form unggah (`/dokumen/unggah`) dipecah menjadi **Langkah 1 · Pilih berkas** dan **Langkah 2 · Lengkapi detail**; kolom wajib bertanda `*`; tombol *Unggah Berkas* nonaktif disertai kalimat yang menyebut apa yang masih kurang. |
| **T4** | Pengumuman penting / yang belum dikonfirmasi tidak langsung ditemukan | Tabel `pengumuman_baca` mencatat konfirmasi per anggota; halaman `/pengumuman` menampilkan ringkasan `N perlu konfirmasi` serta chip filter cepat (*Semua*, *Perlu Konfirmasi*, *Sudah Dibaca*, *Penting*, *Divisi / Pengurus Inti*). |
| **T5** | Sasaran sentuh tombol terlalu kecil di ponsel (44 px) | Utilitas `@utility tombol` di `src/app/globals.css` dinaikkan menjadi tinggi **52 px** (`px-6 py-3 text-body`). |
| **T6** | Pengguna bertanya-tanya mengapa tidak cukup memakai Google Drive saja | Ditambahkan penjelasan nilai tambah ORBIT di halaman login (`/login`), serta struktur folder kegiatan + status berlaku + riwayat versi + konfirmasi baca + papan tugas yang terintegrasi. |

### 2. Arsitektur Full-Stack & Keamanan (Nilai Tambah Tertinggi UAS)

- **Satu Kode, Tiga Ukuran Layar**: ponsel `< 768 px` (`M01`–`M10` dengan *Mobile App Bar* + *Bottom Nav* + 3 tab tugas),
  tablet `≥ 768 px` (`T01`–`T10` dengan *Top Bar* + kartu 2 kolom + papan Kanban 3 kolom), dan desktop `≥ 1280 px`
  (`01`–`21` dengan tabel dokumen, panel informasi samping, dan Beranda dua kolom).
- **Proteksi Tiga Lapis**:
  1. `src/proxy.ts` (Next.js 16 Proxy): menyegarkan sesi JWT Supabase dan mengalihkan tamu ke `/login?next=...`.
  2. `src/lib/auth.ts` (`anggotaSaya()`): memastikan akun Auth terdaftar di tabel `public.anggota`; akun luar yang tidak
     terdaftar ditahan di layar *"Akun belum terdaftar"*.
  3. **Row Level Security (RLS) Postgres** (`0002_hak_akses.sql`): menegakkan hak akses berbasis keanggotaan dan sasaran
     pengumuman (`semua`, `pengurus_inti`, `divisi`) langsung di tingkat database.
- **Otomasi Trigger Database** (`0003_otomasi.sql`): notifikasi dibuat otomatis oleh trigger Postgres saat ada pengumuman
  baru, tugas ditugaskan/dipindah, atau dokumen diperbarui ke versi ≥ 2—mustahil terlewat dari jalur mana pun.

### 3. Rekapitulasi Pengujian

| Lapisan Pengujian | Jumlah | Cakupan |
|---|---|---|
| **Unit Test (Vitest)** | **12 lulus** | Format tanggal zona waktu WIB, perhitungan sisa hari tenggat, format ukuran berkas, label pengirim & penerima, sanitasi & validasi berkas unggahan (`npm test`). |
| **Uji Skenario Database (SQL)** | **32 lulus** | RLS akun luar & anon, visibilitas pengumuman per divisi/pengurus inti, konfirmasi baca, fungsi `statistik_pengumuman`, trigger notifikasi otomatis, penomoran versi dokumen (`npm run db:test`). |
| **Uji Ujung ke Ujung / E2E (Peramban)** | **77 lulus** | M2 Login & Proteksi (7) + M3 Dokumen & Storage (20) + M4 Pengumuman & Konfirmasi (13) + M5 Papan Tugas (11) + M6 Notifikasi & Badge Bel (11) + M7 Beranda & Pencarian Terpadu (10) + M8 Responsif Ponsel 390×844 (5). |

### 4. Panduan Alur Demo Saat Presentasi

1. **Login (`/login`)**: tunjukkan teks nilai tambah T6, klik *"Masuk dengan akun kampus"*, masuk sebagai **`salsa@orbit.demo`**
   (Anggota Divisi Acara, sandi: `orbit-demo-2026`).
2. **Beranda (`/`) & Pencarian (`/cari`)**: tunjukkan ringkasan pengumuman terbaru, tugas aktif Salsa, pintasan kegiatan,
   serta pencarian lintas fitur (mis. ketik `"Seminar"`).
3. **Dokumen (`/dokumen`)**: tunjukkan keterangan arti status **Berlaku / Arsip** (T1), filter *Kegiatan / Jenis / Tahun*,
   buka **Proposal seminar** (`/dokumen/1`) untuk melihat pratinjau PDF, **Riwayat versi** (v1 & v2), modal
   **Unggah Versi Baru** (T2), serta form **Upload Berkas** 2 langkah (T3).
4. **Pengumuman (`/pengumuman`)**: tunjukkan ringkasan `2 perlu konfirmasi` dan filter chip (T4), buka **Rapat Evaluasi Kegiatan**
   (`/pengumuman/4`), lihat tautan dokumen terkait, dan tekan tombol **"Sudah dibaca"**.
5. **Papan Tugas (`/tugas`)**: tunjukkan papan 3 kolom (*Belum Dikerjakan*, *Sedang Dikerjakan*, *Selesai*) serta tampilan
   3 tab saat layar diperkecil ke ukuran ponsel, filter *Tugas Saya*, tambah tugas lewat modal, dan pindah status tugas.
6. **Notifikasi (`/notifikasi`)**: klik ikon bel ber-badge angka di kanan atas, tunjukkan notifikasi otomatis hasil trigger
   database, filter per jenis, dan tombol *"Tandai Semua Sudah Dibaca"*.

---

## Tambahan Pasca-M9 — Integrasi Logo Resmi ORBIT

- **Masalah latar putih**: berkas logo sumber (`1024×1024` PNG) memiliki latar putih pekat (`#FFFFFF`), yang akan tampak sebagai kotak putih di atas latar halaman gelap (`#1e2235`) maupun biru utama (`#7c9bff`). Selain itu, cincin ungu muda (`#B586EF`) tidak boleh memakai rumus alfa naif global agar bagian dalamnya tetap `100%` pekat (`alpha = 255`).
- **Solusi ekstraksi**: pemisahan alfa tepi (*edge color unmixing*) terhadap `#FFFFFF` mempertahankan seluruh piksel interior `100%` pekat sekaligus menghapus halo putih pada piksel anti-alias tepi. Dihasilkan tiga aset transparan:
  - `public/logo-simbol.png` (`256×256` persegi 1:1 simbol tiga cincin saling mengait),
  - `src/app/icon.png` (`128×128` untuk favicon tab peramban otomatis App Router),
  - `public/logo-orbit.png` (`624×648` logo utuh beserta teks).
- **Pemasangan antarmuka & kontras**:
  - **Mobile App Bar & Desktop/Tablet Top Bar (`src/components/app-shell.tsx`)**: simbol logo ditempatkan di dalam lencana bundar `bg-surface` (`#e8ebf7`, serasi dengan komponen `Avatar` di sisi kanan) di sebelah tulisan `ORBIT` (pada tablet `md` teks `ORBIT` disembunyikan hingga `lg` agar empat menu navigasi tidak terpotong di lebar `768–834 px`).
  - **Halaman Login (`src/app/login/page.tsx`)**: pada ponsel (`< md`) simbol `96×96` tampil langsung di atas latar gelap `#1e2235` di atas judul besar `ORBIT`; pada tablet/desktop (`>= md`) simbol tampil di dalam lencana bundar `bg-surface` di atas judul `Masuk ORBIT`.
- **Verifikasi**: `tsc --noEmit` bersih, `eslint src` bersih, dan **4 skenario uji E2E peramban lulus** (favicon HTTP `200`, Beranda desktop `1280×800`, tablet `834×1000` & ponsel `390×844` tanpa overflow horizontal, serta Login desktop & ponsel; sesi demo dipulihkan ke `salsa@orbit.demo`).

## Tambahan Pasca-M9 — Pembaruan Tipografi, Tema Biru Tua + Latar Terang, & Perbaikan Ikon

- **Tipografi (`Plus Jakarta Sans`)**: huruf utama di `src/app/layout.tsx` dan `src/app/globals.css` diganti ke **Plus Jakarta Sans** (*variable weight* `200..800`) dengan skala ukuran dan hierarki ketebalan (`450`/`500`/`600`/`700`/`800`) yang dikalibrasi terhadap *x-height* modern serta tetap menjaga tinggi tombol utama `min-h-[52px]` (temuan T5).
- **Tema Biru Tua & Latar Terang**: mengikuti desain iterasi baru — *Top Bar*, *Mobile App Bar*, *pill* aktif, *header* tabel, dan tombol aksi utama memakai biru tua (`--color-brand: #07265e`) dengan teks dan ikon putih, sedangkan latar halaman memakai putih-biru muda sejuk (`--color-page: #f4f8fe`), permukaan kartu `#e6f0fd` / `#ffffff`, garis batas halus `--color-subtle: #cbd9ee`, dan teks utama navy pekat `--color-ink: #091e47`.
- **Perbaikan Ikon Profil Ponsel & Lonceng Notifikasi**:
  - **Avatar Profil (`public/ikon/pengguna.svg` & `src/components/app-shell.tsx`)**: sebelumnya pada ponsel `pengguna.svg` dirender `40×40` dengan `max-w-none` di dalam wadah `size-9` (`36×36`) sehingga menembus lingkaran. Kini digambar ulang terpusat pada `viewBox="0 0 24 24"` dan dirender `20×20` (ponsel) / `22×22` (desktop) di dalam lingkaran putih `overflow-hidden` dengan jarak aman `8 px` di semua sisi.
  - **Lonceng Notifikasi (`notif-28-polos.svg` & `notif-32-polos.svg`)**: digambar ulang dengan garis putih tegas (`stroke-width="2.1"`), dibungkus tombol bundar `bg-white/12`, serta dipadukan dengan lencana merah bertulisan putih tebal dan cincin pemisah `ring-2 ring-brand` agar jauh lebih jelas.
- **Verifikasi**: `tsc --noEmit` bersih, `eslint src` bersih, dan uji E2E lintas halaman (`/dokumen`, `/`, `/pengumuman`, `/tugas`, `/notifikasi`, `/login`) pada desktop (`1280×800`) dan ponsel (`390×844`) lulus penuh (termasuk pengukuran `boundingBox` avatar ponsel di dalam lingkaran).
