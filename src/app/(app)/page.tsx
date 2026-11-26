import { Badge, Chip, JudulBagian, KartuDaftar, KartuKegiatan, KolomCari } from "@/components/ui";
import { KEGIATAN, PENGUMUMAN, TUGAS_SAYA } from "@/lib/contoh";

export const metadata = { title: "Beranda" };

/*
 * Beranda = Figma "M02 Beranda" (ponsel) dan "T02 Beranda" (tablet).
 * Urutan berbeda per ukuran, sesuai desain: di ponsel kegiatan berupa chip di bawah
 * pencarian; di tablet berupa kartu kegiatan sesudah pengumuman.
 */
export default function Beranda() {
  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <KolomCari />

      {/* Ponsel: chip kegiatan, bisa digeser ke samping */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:hidden">
        {KEGIATAN.map((k) => (
          <Chip key={k.slug} href={`/dokumen?kegiatan=${k.slug}`}>{k.nama}</Chip>
        ))}
      </div>

      <JudulBagian>Pengumuman terbaru</JudulBagian>
      <div className="flex flex-col gap-3 md:gap-6">
        {PENGUMUMAN.map((p, i) => (
          // Ponsel menampilkan 2 (sesuai M02), tablet 3 (sesuai T02).
          <div key={p.id} className={i >= 2 ? "hidden md:block" : ""}>
            <KartuDaftar baris href={`/pengumuman/${p.id}`} judul={p.judul}
              keterangan={`${p.tanggal} · ${p.pengirim}`}
              badge={p.status === "perlu-konfirmasi"
                ? <Badge nada="bahaya">Perlu Konfirmasi</Badge>
                : <Badge nada="sukses">Sudah Dibaca</Badge>} />
          </div>
        ))}
      </div>

      {/* Tablet: kartu kegiatan */}
      <div className="hidden flex-col gap-6 md:flex">
        <JudulBagian>Kegiatan</JudulBagian>
        <div className="grid grid-cols-4 gap-4">
          {KEGIATAN.map((k) => <KartuKegiatan key={k.slug} href={`/dokumen?kegiatan=${k.slug}`} label={k.nama} />)}
          <KartuKegiatan href="/dokumen" label="Lihat semua" />
        </div>
      </div>

      <JudulBagian>Tugas saya</JudulBagian>
      {TUGAS_SAYA.map((t) => (
        <KartuDaftar key={t.id} latar="putih" href={`/tugas/${t.id}`} judul={t.judul}
          keterangan={`Tenggat ${t.tenggat} · ${t.sisa}`}
          badge={t.penting ? <Badge nada="bahaya">Penting</Badge> : undefined} />
      ))}
    </div>
  );
}
