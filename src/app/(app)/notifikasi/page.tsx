import Link from "next/link";
import { Chip, JudulBagian } from "@/components/ui";
import { daftarNotifikasi, type FilterNotifikasi } from "@/lib/notifikasi";
import { KartuNotifikasi, TombolTandaiSemua } from "./kartu-notifikasi";

export const metadata = { title: "Notifikasi" };

const teks = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

/*
 * Notifikasi = Figma M10 (ponsel) dan T10 / desktop: daftar notifikasi otomatis dari
 * trigger database (pengumuman baru, tugas ditugaskan, versi dokumen >= 2), dengan
 * filter status/jenis serta aksi tandai sudah dibaca.
 */
export default async function HalamanNotifikasi({ searchParams }: PageProps<"/notifikasi">) {
  const sp = await searchParams;
  const f: FilterNotifikasi = {
    status: teks(sp.status),
    jenis: teks(sp.jenis),
  };

  const { daftar, belumDibaca } = await Promise.all([daftarNotifikasi(f)]).then(([r]) => r);

  const buatHref = (ubah: Partial<FilterNotifikasi>) => {
    const gabungan = { ...f, ...ubah };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(gabungan)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/notifikasi?${s}` : "/notifikasi";
  };

  const tanpaFilter = !f.status && !f.jenis;

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <JudulBagian>Notifikasi</JudulBagian>
        <TombolTandaiSemua belumDibaca={belumDibaca} />
      </div>

      <div className="flex flex-wrap gap-2 md:gap-3">
        <Chip href={buatHref({ status: undefined, jenis: undefined })} aktif={tanpaFilter}>
          Semua
        </Chip>
        <Chip
          href={buatHref({ status: f.status === "belum-dibaca" ? undefined : "belum-dibaca" })}
          aktif={f.status === "belum-dibaca"}>
          Belum Dibaca
        </Chip>
        <Chip
          href={buatHref({ status: f.status === "sudah-dibaca" ? undefined : "sudah-dibaca" })}
          aktif={f.status === "sudah-dibaca"}>
          Sudah Dibaca
        </Chip>
        <Chip
          href={buatHref({ jenis: f.jenis === "pengumuman" ? undefined : "pengumuman" })}
          aktif={f.jenis === "pengumuman"}>
          Pengumuman
        </Chip>
        <Chip
          href={buatHref({ jenis: f.jenis === "tugas" ? undefined : "tugas" })}
          aktif={f.jenis === "tugas"}>
          Tugas
        </Chip>
        <Chip
          href={buatHref({ jenis: f.jenis === "dokumen" ? undefined : "dokumen" })}
          aktif={f.jenis === "dokumen"}>
          Dokumen
        </Chip>
      </div>

      <p className="text-caption font-semibold text-ink md:text-body" aria-live="polite">
        {daftar.length} notifikasi · {belumDibaca > 0 ? `${belumDibaca} belum dibaca` : "semua sudah dibaca"}
        {!tanpaFilter && <> · <Link href="/notifikasi" className="font-normal text-brand underline dark:text-[#60a5fa]">hapus filter</Link></>}
      </p>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-kartu border border-subtle bg-card p-6">
          <p className="text-body text-ink">Tidak ada notifikasi pada filter ini.</p>
          <Link href="/notifikasi" className="tombol border border-subtle bg-card hover:bg-surface">
            Tampilkan semua notifikasi
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 md:gap-4">
          {daftar.map((n) => (
            <li key={n.id}>
              <KartuNotifikasi n={n} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
