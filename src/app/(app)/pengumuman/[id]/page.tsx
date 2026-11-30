import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Breadcrumb, InfoBaris } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { labelPenerima, labelPengirim, namaDepan, tanggalPanjang, tanggalPendek } from "@/lib/format";
import { labelJenis } from "@/lib/konstanta";
import { detailPengumuman } from "@/lib/pengumuman";
import { TombolKonfirmasi } from "./tombol-konfirmasi";

export async function generateMetadata({ params }: PageProps<"/pengumuman/[id]">) {
  const p = await detailPengumuman(Number((await params).id) || 0);
  return { title: p?.judul ?? "Pengumuman" };
}

/*
 * Detail Pengumuman = Figma M07/T07 dan desktop (v2): isi pengumuman, dokumen terkait,
 * tombol konfirmasi "Sudah dibaca", dan panel informasi (pengirim, sasaran, hitungan
 * konfirmasi, serta daftar pembaca untuk pembuat pengumuman).
 */
export default async function DetailPengumumanPage({ params, searchParams }: PageProps<"/pengumuman/[id]">) {
  const id = Number((await params).id);
  const [saya, p] = await Promise.all([
    wajibAnggota(),
    Number.isInteger(id) && id > 0 ? detailPengumuman(id) : Promise.resolve(null),
  ]);
  if (!p) notFound();
  const { ok } = await searchParams;
  const sayaPembuat = p.dibuat_oleh === saya.id;

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <Breadcrumb bagian={[
        { label: "Pengumuman", href: "/pengumuman" },
        { label: p.judul },
      ]} />
      <h1 className="text-title text-ink md:text-h1">{p.judul}</h1>
      {ok === "baru" && (
        <p role="status" className="rounded-kartu bg-success px-4 py-3 text-body font-medium text-[#06281e]">
          Pengumuman berhasil dikirim. Notifikasi sudah dikirim ke penerima.
        </p>
      )}

      <div className="flex flex-col gap-4 md:gap-6 xl:flex-row xl:items-start xl:gap-12">
        <article className="flex flex-1 flex-col gap-6 rounded-kartu border border-subtle bg-card p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-4">
            <span className="text-caption text-muted">
              {tanggalPanjang(p.created_at)} · {labelPengirim(p.anggota)} ({p.anggota.nama})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {p.tingkat === "penting" && <Badge nada="bahaya">Penting</Badge>}
              {p.sudah_dibaca ? (
                <Badge nada="sukses">Sudah Dibaca</Badge>
              ) : p.perlu_konfirmasi ? (
                <Badge nada="bahaya">Perlu Konfirmasi</Badge>
              ) : null}
            </div>
          </div>

          <div className="whitespace-pre-line text-body text-ink">{p.isi}</div>

          {p.dokumen && (
            <div className="flex flex-col gap-3 rounded-kartu bg-surface p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <Image src="/ikon/berkas.svg" alt="" width={28} height={28} className="shrink-0" />
                <div className="flex min-w-0 flex-col">
                  <span className="text-body text-ink">{p.dokumen.nama}</span>
                  <span className="text-caption text-muted">
                    Dokumen terkait · {labelJenis(p.dokumen.jenis)} · {p.dokumen.kegiatan.nama}
                  </span>
                </div>
              </div>
              <Link href={`/dokumen/${p.dokumen.id}`} className="tombol border border-subtle bg-card hover:bg-surface">
                Lihat Dokumen
              </Link>
            </div>
          )}

          {p.sudah_dibaca ? (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-kartu bg-surface px-4 py-3">
              <span className="text-body text-ink">
                Kamu sudah mengonfirmasi membaca pengumuman ini
                {p.dibaca_pada ? ` pada ${tanggalPanjang(p.dibaca_pada)}` : ""}.
              </span>
              <Badge nada="sukses">Sudah Dibaca</Badge>
            </div>
          ) : (
            <TombolKonfirmasi pengumumanId={p.id} perluKonfirmasi={p.perlu_konfirmasi} />
          )}
        </article>

        <aside className="flex w-full flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6 xl:w-[420px] xl:shrink-0">
          <dl className="flex flex-col gap-4">
            <InfoBaris label="Status">
              {p.sudah_dibaca ? (
                <Badge nada="sukses">Sudah Dibaca</Badge>
              ) : p.perlu_konfirmasi ? (
                <Badge nada="bahaya">Perlu Konfirmasi</Badge>
              ) : (
                "Tidak wajib konfirmasi"
              )}
            </InfoBaris>
            <InfoBaris label="Pengirim">{labelPengirim(p.anggota)} ({namaDepan(p.anggota.nama)})</InfoBaris>
            <InfoBaris label="Tanggal">{tanggalPanjang(p.created_at)}</InfoBaris>
            <InfoBaris label="Sasaran">{labelPenerima(p.penerima, p.divisi)}</InfoBaris>
            <InfoBaris label="Tingkat">
              {p.tingkat === "penting" ? <Badge nada="bahaya">Penting</Badge> : "Biasa"}
            </InfoBaris>
            <InfoBaris label="Konfirmasi baca">
              {p.jumlah_baca} dari {p.total_penerima} penerima
            </InfoBaris>
          </dl>

          <Link href="/pengumuman" className="tombol w-full border border-subtle bg-card hover:bg-surface">
            Kembali ke Pengumuman
          </Link>

          {sayaPembuat && (
            <section aria-labelledby="judul-pembaca" className="flex flex-col gap-2 border-t border-subtle pt-4">
              <h2 id="judul-pembaca" className="text-body text-ink">
                Sudah dikonfirmasi oleh ({p.pembaca.length})
              </h2>
              {p.pembaca.length === 0 ? (
                <p className="text-caption text-muted">Belum ada anggota yang mengonfirmasi membaca.</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {p.pembaca.map((b) => (
                    <li key={b.anggota_id} className="flex items-center justify-between gap-2 text-caption">
                      <span className="text-ink">{b.anggota.nama} · {labelPengirim(b.anggota)}</span>
                      <span className="text-muted">{tanggalPendek(b.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
