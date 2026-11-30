import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TombolTema } from "@/components/tombol-tema";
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
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-4 px-6 py-4 md:gap-7 md:px-8 md:py-6">
      <div className="fixed right-4 top-4 z-20 md:right-6 md:top-6">
        <TombolTema varian="halaman" />
      </div>

      <div className="flex w-full flex-col items-center gap-2.5 md:hidden">
        <Image src="/logo-simbol.png" alt="Logo ORBIT" width={88} height={88} priority />
        <p className="text-center text-display text-brand dark:text-white">ORBIT</p>
        <p className="text-center text-body text-muted">
          Satu tempat untuk dokumen dan pengumuman organisasi mahasiswa
        </p>
      </div>

      <section aria-labelledby="judul-masuk"
        className="flex w-full flex-col items-stretch gap-3 rounded-kartu border border-subtle bg-card p-6 shadow-sm md:w-[520px] md:items-center md:gap-4 md:p-10">
        <span className="hidden items-center justify-center rounded-full bg-surface p-3 md:flex">
          <Image src="/logo-simbol.png" alt="Logo ORBIT" width={64} height={64} priority />
        </span>
        <h1 id="judul-masuk" className="text-title text-ink md:text-h1">
          <span className="md:hidden">Masuk ke ORBIT</span>
          <span className="hidden md:inline">Masuk ORBIT</span>
        </h1>
        <p className="text-caption text-muted md:text-center md:text-body">
          {kampus ? "Masukkan email dan kata sandi akun kampus" : "Gunakan akun Google atau akun kampus"}
        </p>

        {kampus ? (
          <FormKampus next={tujuan} />
        ) : (
          <>
            <button type="button" disabled aria-describedby="catatan-google"
              className="tombol w-full bg-neutral text-muted">
              Masuk dengan akun Google
            </button>
            <Link href={`/login?cara=kampus${qsNext}`}
              className="tombol w-full bg-brand text-white shadow-xs">
              Masuk dengan akun kampus
            </Link>
            <p id="catatan-google" className="text-caption text-muted md:text-center">
              Masuk dengan Google belum diaktifkan di prototipe ini.
            </p>
          </>
        )}
      </section>

      <p className="hidden w-[640px] max-w-full text-center text-body text-muted md:block">
        ORBIT memakai Google Drive yang sudah kalian pakai, lalu menambahkan yang belum ada: dokumen per
        kegiatan, status berlaku, riwayat versi, konfirmasi baca, dan papan tugas.
      </p>
    </main>
  );
}
