import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeStatus, Breadcrumb, InfoBaris, Keterangan } from "@/components/ui";
import { detailDokumen, type Versi } from "@/lib/dokumen";
import { namaDepan, tanggalPanjang, tanggalPendek, ukuranBerkas } from "@/lib/format";
import { BERKAS_DIIZINKAN, ORGANISASI, STATUS_DOKUMEN } from "@/lib/konstanta";
import { UnggahVersiBaru } from "./versi-baru";

export async function generateMetadata({ params }: PageProps<"/dokumen/[id]">) {
  const d = await detailDokumen(Number((await params).id) || 0);
  return { title: d?.nama ?? "Dokumen" };
}

/*
 * Detail Dokumen = Figma M04/T04 dan 04 Detail Dokumen desktop (v2): pratinjau +
 * panel info, "Unggah Versi Baru" (temuan T2), lokasi folder, riwayat versi.
 * Google Drive disimulasikan, jadi label "Buka di Google Drive" -> "Buka Berkas"
 * dan "Tersimpan di Google Drive" -> "Tersimpan di folder ORBIT" (lihat PROSES.md M3).
 */
export default async function DetailDokumenPage({ params, searchParams }: PageProps<"/dokumen/[id]">) {
  const id = Number((await params).id);
  const d = Number.isInteger(id) && id > 0 ? await detailDokumen(id) : null;
  if (!d) notFound();
  const { ok } = await searchParams;
  const terbaru = d.versi[0];
  const status = STATUS_DOKUMEN[d.status];

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <Breadcrumb bagian={[
        { label: "Dokumen", href: "/dokumen" },
        { label: d.kegiatan.nama, href: `/dokumen?kegiatan=${d.kegiatan.slug}` },
        { label: d.nama },
      ]} />
      <h1 className="text-title text-ink md:text-h1">{d.nama}</h1>
      {ok === "baru" && (
        <p role="status" className="rounded-kartu bg-success px-4 py-3 text-body text-ink">
          Dokumen tersimpan sebagai versi 1. Anggota lain bisa melihatnya di menu Dokumen.
        </p>
      )}

      <div className="flex flex-col gap-4 md:gap-6 xl:flex-row xl:items-start xl:gap-12">
        <Pratinjau versi={terbaru} nama={d.nama} />

        <aside className="flex w-full flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6 xl:w-[478px] xl:shrink-0">
          <dl className="flex flex-col gap-4">
            <InfoBaris label="Status"><BadgeStatus status={d.status} /></InfoBaris>
            <InfoBaris label="Author">{namaDepan(d.anggota.nama)}</InfoBaris>
            <InfoBaris label="Dibuat">{tanggalPanjang(d.created_at)}</InfoBaris>
            <InfoBaris label="Kegiatan">{d.kegiatan.nama}</InfoBaris>
            <InfoBaris label="Ormawa">{ORGANISASI}</InfoBaris>
          </dl>
          {d.keterangan && <p className="text-caption text-muted">{d.keterangan}</p>}

          <div className="flex flex-col gap-2">
            {terbaru?.url && (
              <a href={terbaru.url} target="_blank" rel="noopener noreferrer" className="tombol w-full bg-brand">
                <Image src="/ikon/buka.svg" alt="" width={20} height={20} />
                Buka Berkas
              </a>
            )}
            <Link href={`/dokumen?kegiatan=${d.kegiatan.slug}`} className="tombol w-full border border-subtle bg-card hover:bg-surface">
              Kembali ke Hasil
            </Link>
          </div>
          <Keterangan>{status.label}: {status.arti}.</Keterangan>

          {terbaru && (
            <UnggahVersiBaru dokumenId={d.id} sekarang={{
              nama: terbaru.nama_berkas, nomor: terbaru.nomor, ukuran: ukuranBerkas(terbaru.ukuran),
            }} />
          )}

          <div className="flex items-center gap-3 rounded-kartu bg-surface px-4 py-2">
            <Image src="/ikon/drive.svg" alt="" width={24} height={24} className="shrink-0" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body text-ink">Tersimpan di folder ORBIT</span>
              <span className="text-caption text-muted">{d.folder}</span>
            </span>
          </div>

          <section aria-labelledby="judul-riwayat" className="flex flex-col gap-2">
            <h2 id="judul-riwayat" className="text-body text-ink">Riwayat versi</h2>
            <ol className="flex flex-col gap-2">
              {d.versi.map((v, i) => <BarisVersi key={v.id} v={v} terbaru={i === 0} />)}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** "Document Preview" (80:178). PDF ditampilkan langsung; DOCX/XLSX tak bisa dipratinjau peramban. */
function Pratinjau({ versi, nama }: { versi?: Versi; nama: string }) {
  const pdf = versi?.tipe_mime === "application/pdf" && versi.url;
  const kosong = (
    <div className="flex h-[150px] flex-col items-center justify-center gap-4 rounded-kartu bg-neutral p-4 text-center md:h-[300px] xl:h-[600px] xl:flex-1">
      <Image src="/ikon/berkas.svg" alt="" width={32} height={32} />
      <p className="text-body text-muted">
        {versi ? `Pratinjau ${BERKAS_DIIZINKAN[versi.tipe_mime] ?? ""} belum tersedia. Gunakan tombol Buka Berkas.` : "Belum ada berkas"}
      </p>
    </div>
  );
  if (!pdf) return kosong;
  return (
    <>
      {/* Peramban ponsel umumnya tidak menampilkan PDF di dalam halaman -> kotak keterangan. */}
      <div className="md:hidden">{kosong}</div>
      <iframe src={versi.url!} title={`Pratinjau ${nama}`}
        className="hidden h-[300px] w-full rounded-kartu bg-neutral md:block xl:h-[600px] xl:flex-1" />
    </>
  );
}

function BarisVersi({ v, terbaru }: { v: Versi; terbaru: boolean }) {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <span className="text-caption text-ink">
          Versi {v.nomor} · {tanggalPendek(v.created_at)} · {namaDepan(v.anggota.nama)}
        </span>
        {terbaru ? <BadgeStatus status="berlaku" />
          : v.url && <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-caption text-ink underline">Buka</a>}
      </div>
      {v.catatan && <span className="text-caption text-muted">{v.catatan}</span>}
    </li>
  );
}
