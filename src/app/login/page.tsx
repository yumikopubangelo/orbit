import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FormKampus } from "./form-kampus";

export const metadata: Metadata = { title: "Masuk" };

/*
 * Login = Figma "M01 Login" (ponsel) dan "T01 Login" / "01 Login" (tablet, desktop).
 * Dua gaya kartu yang berbeda di desain dipertahankan per ukuran layar:
 *  - ponsel : logo + tagline, kartu putih, tombol Primary (Google) & Secondary (kampus)
 *  - md ke atas: kartu biru 560 px, dua tombol neutral, + teks nilai tambah (temuan T6, v2)
 * "Masuk dengan akun kampus" membuka formulir email + kata sandi (?cara=kampus): alur ini
 * belum digambar di Figma, jadi disusun dari komponen yang sudah ada (Input, Button).
 */
export default async function HalamanLogin({ searchParams }: PageProps<"/login">) {
  const { cara, next } = await searchParams;
  const kampus = cara === "kampus";
  const tujuan = typeof next === "string" ? next : "/";
  const qsNext = tujuan !== "/" ? `&next=${encodeURIComponent(tujuan)}` : "";

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 py-4 md:gap-7 md:px-8 md:py-6">
      <div className="flex w-full flex-col items-center gap-3 md:hidden">
        <Image src="/logo-simbol.png" alt="Logo ORBIT" width={96} height={96} priority />
        <p className="text-center text-display text-white">ORBIT</p>
        <p className="text-center text-body text-subtle">
          Satu tempat untuk dokumen dan pengumuman organisasi mahasiswa
        </p>
      </div>

      <section aria-labelledby="judul-masuk"
        className="flex w-full flex-col items-stretch gap-3 rounded-kartu bg-white p-6 md:w-[560px] md:items-center md:gap-4 md:bg-brand md:p-12">
        <span className="hidden items-center justify-center rounded-full bg-surface p-2.5 md:flex">
          <Image src="/logo-simbol.png" alt="Logo ORBIT" width={68} height={68} priority />
        </span>
        <h1 id="judul-masuk" className="text-title text-ink md:text-h1">
          <span className="md:hidden">Masuk ke ORBIT</span>
          <span className="hidden md:inline">Masuk ORBIT</span>
        </h1>
        <p className="text-caption text-muted md:text-center md:text-body md:text-ink">
          {kampus ? "Masukkan email dan kata sandi akun kampus" : "Gunakan akun Google atau akun kampus"}
        </p>

        {kampus ? (
          <FormKampus next={tujuan} />
        ) : (
          <>
            <button type="button" disabled aria-describedby="catatan-google"
              className="tombol w-full bg-brand md:bg-neutral">
              Masuk dengan akun Google
            </button>
            <Link href={`/login?cara=kampus${qsNext}`}
              className="tombol w-full border border-ink bg-white md:border-0 md:bg-neutral">
              Masuk dengan akun kampus
            </Link>
            <p id="catatan-google" className="text-caption text-muted md:text-center md:text-ink">
              Masuk dengan Google belum diaktifkan di prototipe ini.
            </p>
          </>
        )}
      </section>

      <p className="hidden w-[640px] max-w-full text-center text-body text-subtle md:block">
        ORBIT memakai Google Drive yang sudah kalian pakai, lalu menambahkan yang belum ada: dokumen per
        kegiatan, status berlaku, riwayat versi, konfirmasi baca, dan papan tugas.
      </p>
    </main>
  );
}
