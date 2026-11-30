import Link from "next/link";
import { Badge, Chip, JudulBagian, KartuDaftar, KartuKegiatan, KolomCari } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { daftarKegiatan } from "@/lib/dokumen";
import { labelPengirim, sisaWaktu, tanggalTanpaTahun, tenggatPendek } from "@/lib/format";
import { daftarPengumuman, type BarisPengumuman } from "@/lib/pengumuman";
import { daftarTugas } from "@/lib/tugas";

export const metadata = { title: "Beranda" };

/*
 * Beranda = Figma "M02 Beranda" (ponsel), "T02 Beranda" (tablet), dan desktop dua kolom.
 * Memakai data asli dari Supabase (pengumuman terbaru, kegiatan, dan tugas aktif milik anggota).
 */
export default async function Beranda() {
  const [saya, kegiatanSemua, { daftar: pengumumanSemua }, { semua: tugasSemua }] = await Promise.all([
    wajibAnggota(),
    daftarKegiatan(),
    daftarPengumuman({}),
    daftarTugas({ filter: "saya" }),
  ]);

  // Urutkan kegiatan sesuai urutan id seed (Seminar, Pelatihan, Rapat kerja) untuk 3 pintasan utama.
  const kegiatan = [...kegiatanSemua].sort((a, b) => a.id - b.id).slice(0, 3);
  const pengumuman = pengumumanSemua.slice(0, 3);
  const tugasSaya = tugasSemua.filter((t) => t.ditugaskan_ke === saya.id && t.status !== "selesai");

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <KolomCari action="/cari" placeholder="Cari dokumen, pengumuman, tugas, atau kegiatan..." />

      {/* Ponsel (M02): chip kegiatan, bisa digeser ke samping */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:hidden">
        {kegiatan.map((k) => (
          <Chip key={k.slug} href={`/dokumen?kegiatan=${k.slug}`}>{k.nama}</Chip>
        ))}
      </div>

      {/* Desktop (xl): tata letak dua kolom (Pengumuman terbaru di kiri, Tugas saya di kanan) */}
      <div className="flex flex-col gap-3 md:gap-6 xl:grid xl:grid-cols-12 xl:items-start xl:gap-8">
        <section aria-labelledby="judul-pengumuman" className="flex flex-col gap-3 md:gap-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <JudulBagian>
              <span id="judul-pengumuman">Pengumuman terbaru</span>
            </JudulBagian>
            <Link href="/pengumuman" className="text-caption font-semibold text-brand hover:underline dark:text-[#60a5fa] md:text-body">
              Lihat semua
            </Link>
          </div>

          {pengumuman.length === 0 ? (
            <div className="rounded-kartu bg-surface p-4 text-body text-muted">
              Belum ada pengumuman untukmu.
            </div>
          ) : (
            <div className="flex flex-col gap-3 md:gap-4">
              {pengumuman.map((p, i) => (
                // Ponsel menampilkan 2 (sesuai M02), tablet/desktop 3 (sesuai T02).
                <div key={p.id} className={i >= 2 ? "hidden md:block" : ""}>
                  <KartuDaftar
                    baris
                    href={`/pengumuman/${p.id}`}
                    judul={p.judul}
                    keterangan={`${tanggalTanpaTahun(p.created_at)} · ${labelPengirim(p.anggota)}`}
                    badge={badgePengumuman(p)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tablet: kartu kegiatan tampil di antara Pengumuman dan Tugas saya (sesuai T02) */}
        <section aria-labelledby="judul-kegiatan-tablet" className="hidden flex-col gap-6 md:flex xl:hidden">
          <JudulBagian>
            <span id="judul-kegiatan-tablet">Kegiatan</span>
          </JudulBagian>
          <div className="grid grid-cols-4 gap-4">
            {kegiatan.map((k) => (
              <KartuKegiatan key={k.slug} href={`/dokumen?kegiatan=${k.slug}`} label={k.nama} />
            ))}
            <KartuKegiatan href="/dokumen" label="Lihat semua" />
          </div>
        </section>

        <section aria-labelledby="judul-tugas-saya" className="flex flex-col gap-3 md:gap-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <JudulBagian>
              <span id="judul-tugas-saya">Tugas saya</span>
            </JudulBagian>
            <Link href="/tugas?filter=saya" className="text-caption font-semibold text-brand hover:underline dark:text-[#60a5fa] md:text-body">
              Lihat papan
            </Link>
          </div>

          {tugasSaya.length === 0 ? (
            <div className="rounded-kartu border border-subtle bg-card p-4 text-body text-muted">
              Tidak ada tugas aktif yang ditugaskan kepadamu saat ini.
            </div>
          ) : (
            <div className="flex flex-col gap-3 md:gap-4">
              {tugasSaya.map((t) => (
                <KartuDaftar
                  key={t.id}
                  latar="putih"
                  href={`/tugas?sorot=${t.id}`}
                  judul={t.judul}
                  keterangan={
                    t.tenggat
                      ? `Tenggat ${tenggatPendek(t.tenggat)} · ${sisaWaktu(t.tenggat)}`
                      : "Tanpa tenggat"
                  }
                  badge={t.penting ? <Badge nada="bahaya">Penting</Badge> : undefined}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Desktop (xl): kartu kegiatan di bawah blok dua kolom */}
      <section aria-labelledby="judul-kegiatan-desktop" className="hidden flex-col gap-6 xl:flex">
        <JudulBagian>
          <span id="judul-kegiatan-desktop">Kegiatan</span>
        </JudulBagian>
        <div className="grid grid-cols-4 gap-4">
          {kegiatan.map((k) => (
            <KartuKegiatan key={k.slug} href={`/dokumen?kegiatan=${k.slug}`} label={k.nama} />
          ))}
          <KartuKegiatan href="/dokumen" label="Lihat semua" />
        </div>
      </section>
    </div>
  );
}

function badgePengumuman(p: BarisPengumuman) {
  if (p.sudah_dibaca) return <Badge nada="sukses">Sudah Dibaca</Badge>;
  if (p.perlu_konfirmasi) return <Badge nada="bahaya">Perlu Konfirmasi</Badge>;
  if (p.tingkat === "penting") return <Badge nada="bahaya">Penting</Badge>;
  return undefined;
}
