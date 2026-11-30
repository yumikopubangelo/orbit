import Image from "next/image";
import Link from "next/link";
import { ChipFilter } from "@/components/filter";
import { BadgeStatus, Keterangan, KolomCari } from "@/components/ui";
import { daftarDokumen, daftarKegiatan, type BarisDokumen, type FilterDokumen } from "@/lib/dokumen";
import { namaDepan, tanggalPendek } from "@/lib/format";
import { JENIS, STATUS_DOKUMEN } from "@/lib/konstanta";

export const metadata = { title: "Dokumen" };

const teks = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

/*
 * Daftar Dokumen = Figma M03 (ponsel: kartu), T03 (tablet: kartu 2 kolom), dan
 * 03 Daftar Dokumen desktop (v2: tabel + keterangan status, temuan T1).
 */
export default async function Dokumen({ searchParams }: PageProps<"/dokumen">) {
  const sp = await searchParams;
  const f: FilterDokumen = { q: teks(sp.q), kegiatan: teks(sp.kegiatan), jenis: teks(sp.jenis), tahun: teks(sp.tahun) };
  const [kegiatan, dokumen] = await Promise.all([daftarKegiatan(), daftarDokumen(f)]);

  const buatHref = (param: string, nilai?: string) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, [param]: nilai })) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/dokumen?${s}` : "/dokumen";
  };
  const tahun = [...new Set(kegiatan.map((k) => k.tahun))].sort((a, b) => b - a);
  const adaFilter = Boolean(f.q || f.kegiatan || f.jenis || f.tahun);

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <KolomCari action="/dokumen" nilai={f.q} placeholder="Cari kata kunci..."
        tersembunyi={{ kegiatan: f.kegiatan, jenis: f.jenis, tahun: f.tahun }} />

      <div className="flex items-center justify-between md:hidden">
        <h1 className="text-title text-ink">Dokumen</h1>
        <TombolUnggah label="Upload" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 md:gap-4">
          <ChipFilter label="Kegiatan" param="kegiatan" nilai={f.kegiatan} buatHref={buatHref}
            pilihan={kegiatan.map((k) => ({ nilai: k.slug, label: k.nama }))} />
          <ChipFilter label="Jenis" param="jenis" nilai={f.jenis} buatHref={buatHref}
            pilihan={JENIS.map((j) => ({ nilai: j.nilai, label: j.label }))} />
          <ChipFilter label="Tahun" param="tahun" nilai={f.tahun} buatHref={buatHref}
            pilihan={tahun.map((t) => ({ nilai: String(t), label: String(t) }))} />
        </div>
        <div className="hidden md:block"><TombolUnggah label="Upload Berkas" /></div>
      </div>

      <p className="text-caption font-semibold text-ink md:text-body" aria-live="polite">
        {dokumen.length} dokumen
        {adaFilter && <> · <Link href="/dokumen" className="font-normal text-brand underline dark:text-[#60a5fa]">hapus filter</Link></>}
      </p>
      <Keterangan>
        Berlaku = {STATUS_DOKUMEN.berlaku.arti} · Arsip = {STATUS_DOKUMEN.arsip.arti}
      </Keterangan>

      {dokumen.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-kartu border border-subtle bg-card p-6 shadow-xs">
          <p className="text-body text-ink">Tidak ada dokumen yang cocok dengan pencarian atau filter ini.</p>
          <Link href="/dokumen" className="tombol border border-subtle bg-card hover:bg-surface">Tampilkan semua dokumen</Link>
        </div>
      ) : (
        <>
          <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:hidden">
            {dokumen.map((d) => <li key={d.id}><KartuDokumen d={d} /></li>)}
          </ul>
          <div className="hidden overflow-x-auto rounded-kartu border border-subtle bg-card p-4 shadow-xs xl:block">
            <TabelDokumen dokumen={dokumen} />
          </div>
        </>
      )}
    </div>
  );
}

function TombolUnggah({ label }: { label: string }) {
  return (
    <Link href="/dokumen/unggah" className="tombol bg-brand text-white shadow-xs">
      <Image src="/ikon/unggah-putih.svg" alt="" width={20} height={20} />
      {label}
    </Link>
  );
}

/** "Mobile/Doc Card" (172:146): ikon + nama, keterangan, badge status. */
function KartuDokumen({ d }: { d: BarisDokumen }) {
  return (
    <Link href={`/dokumen/${d.id}`} className="flex h-full flex-col items-start gap-1.5 rounded-kartu border border-subtle/80 bg-card p-4 shadow-2xs transition-colors hover:border-brand/40">
      <span className="flex w-full items-center gap-2.5">
        <Image src="/ikon/berkas.svg" alt="" width={24} height={24} />
        <span className="min-w-0 flex-1 text-body font-semibold text-ink">{d.nama}</span>
      </span>
      <span className="text-caption text-muted">
        {d.kegiatan.nama} · {tanggalPendek(d.updated_at)} · {namaDepan(d.anggota.nama)}
      </span>
      <BadgeStatus status={d.status} />
    </Link>
  );
}

/** "Document Table" (80:79): kepala tabel biru tua, baris 64 px dengan garis bawah. */
function TabelDokumen({ dokumen }: { dokumen: BarisDokumen[] }) {
  const th = "bg-[#07265e] px-4 py-3 text-left text-caption font-semibold text-white dark:bg-[#19315e]";
  return (
    <table className="w-full border-separate border-spacing-y-1">
      <thead>
        <tr>
          <th className={`${th} rounded-l-tabel`}>Nama dokumen</th>
          <th className={`${th} w-[200px]`}>Kegiatan</th>
          <th className={`${th} w-[180px]`}>Status</th>
          <th className={`${th} w-[140px]`}>Author</th>
          <th className={`${th} w-[160px] rounded-r-tabel`}>Tanggal</th>
        </tr>
      </thead>
      <tbody>
        {dokumen.map((d) => (
          <tr key={d.id} className="text-caption text-ink hover:bg-surface">
            <td className="h-16 border-b border-subtle px-4">
              <Link href={`/dokumen/${d.id}`} className="hover:underline">{d.nama}</Link>
            </td>
            <td className="border-b border-subtle px-4">{d.kegiatan.nama}</td>
            <td className="border-b border-subtle px-4"><BadgeStatus status={d.status} /></td>
            <td className="border-b border-subtle px-4">{namaDepan(d.anggota.nama)}</td>
            <td className="border-b border-subtle px-4">{tanggalPendek(d.updated_at)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
