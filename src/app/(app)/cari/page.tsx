import Image from "next/image";
import Link from "next/link";
import { Badge, BadgeStatus, Breadcrumb, JudulBagian, KartuDaftar, KartuKegiatan, KolomCari } from "@/components/ui";
import { daftarDokumen, daftarKegiatan } from "@/lib/dokumen";
import { labelPenerima, labelPengirim, namaDepan, sisaWaktu, tanggalPendek, tanggalTanpaTahun, tenggatPendek } from "@/lib/format";
import { daftarPengumuman, type BarisPengumuman } from "@/lib/pengumuman";
import { daftarTugas } from "@/lib/tugas";

export const metadata = { title: "Pencarian" };

const teks = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

/*
 * Pencarian terpadu (/cari?q=...): sasaran formulir KolomCari di Beranda.
 * Mencari kata kunci secara paralel pada Kegiatan, Dokumen, Pengumuman, dan Tugas.
 */
export default async function HalamanCari({ searchParams }: PageProps<"/cari">) {
  const sp = await searchParams;
  const q = teks(sp.q);

  if (!q) {
    return (
      <div className="flex flex-col gap-3 md:gap-6">
        <Breadcrumb bagian={[{ label: "Beranda", href: "/" }, { label: "Pencarian" }]} />
        <h1 className="text-title text-ink md:text-h1">Pencarian</h1>
        <KolomCari action="/cari" placeholder="Cari dokumen, pengumuman, tugas, atau kegiatan..." />
        <div className="flex flex-col items-start gap-4 rounded-kartu border border-subtle bg-card p-6">
          <p className="text-body text-ink">
            Ketik kata kunci di atas untuk mencari dokumen, pengumuman, tugas, atau kegiatan organisasi.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/dokumen" className="tombol border border-subtle bg-card hover:bg-surface">Lihat Dokumen</Link>
            <Link href="/pengumuman" className="tombol border border-subtle bg-card hover:bg-surface">Lihat Pengumuman</Link>
            <Link href="/tugas" className="tombol border border-subtle bg-card hover:bg-surface">Lihat Tugas</Link>
          </div>
        </div>
      </div>
    );
  }

  const ql = q.toLowerCase();
  const [semuaKegiatan, dokumen, { daftar: pengumuman }, { perStatus }] = await Promise.all([
    daftarKegiatan(),
    daftarDokumen({ q }),
    daftarPengumuman({ q }),
    daftarTugas({ q }),
  ]);

  const kegiatan = semuaKegiatan.filter(
    (k) => k.nama.toLowerCase().includes(ql) || String(k.tahun).includes(ql),
  );
  const tugas = [...perStatus.belum, ...perStatus.sedang, ...perStatus.selesai];
  const totalHasil = kegiatan.length + dokumen.length + pengumuman.length + tugas.length;

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <Breadcrumb bagian={[{ label: "Beranda", href: "/" }, { label: "Pencarian" }]} />
      <h1 className="text-title text-ink md:text-h1">Hasil pencarian &ldquo;{q}&rdquo;</h1>
      <KolomCari action="/cari" nilai={q} placeholder="Cari dokumen, pengumuman, tugas, atau kegiatan..." />

      <p className="text-caption font-semibold text-ink md:text-body" aria-live="polite">
        {totalHasil} hasil ditemukan ({dokumen.length} dokumen · {pengumuman.length} pengumuman · {tugas.length} tugas · {kegiatan.length} kegiatan)
        {" · "}
        <Link href="/" className="font-normal text-brand underline dark:text-[#60a5fa]">kembali ke Beranda</Link>
      </p>

      {totalHasil === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-kartu border border-subtle bg-card p-6">
          <p className="text-body text-ink">
            Tidak ada dokumen, pengumuman, tugas, atau kegiatan yang cocok dengan &ldquo;{q}&rdquo;.
          </p>
          <Link href="/" className="tombol border border-subtle bg-card hover:bg-surface">Kembali ke Beranda</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {kegiatan.length > 0 && (
            <section aria-labelledby="hasil-kegiatan" className="flex flex-col gap-3">
              <JudulBagian>
                <span id="hasil-kegiatan">Kegiatan ({kegiatan.length})</span>
              </JudulBagian>
              <div className="grid gap-3 md:grid-cols-4 md:gap-4">
                {kegiatan.map((k) => (
                  <KartuKegiatan key={k.slug} href={`/dokumen?kegiatan=${k.slug}`} label={k.nama} />
                ))}
              </div>
            </section>
          )}

          {dokumen.length > 0 && (
            <section aria-labelledby="hasil-dokumen" className="flex flex-col gap-3">
              <JudulBagian>
                <span id="hasil-dokumen">Dokumen ({dokumen.length})</span>
              </JudulBagian>
              <ul className="grid gap-3 md:grid-cols-2 md:gap-4">
                {dokumen.map((d) => (
                  <li key={d.id}>
                    <Link
                      href={`/dokumen/${d.id}`}
                      className="flex h-full flex-col items-start gap-1.5 rounded-kartu border border-subtle bg-card p-4">
                      <span className="flex w-full items-center gap-2.5">
                        <Image src="/ikon/berkas.svg" alt="" width={24} height={24} />
                        <span className="min-w-0 flex-1 text-body text-ink">{d.nama}</span>
                      </span>
                      <span className="text-caption text-muted">
                        {d.kegiatan.nama} · {tanggalPendek(d.updated_at)} · {namaDepan(d.anggota.nama)}
                      </span>
                      <BadgeStatus status={d.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pengumuman.length > 0 && (
            <section aria-labelledby="hasil-pengumuman" className="flex flex-col gap-3">
              <JudulBagian>
                <span id="hasil-pengumuman">Pengumuman ({pengumuman.length})</span>
              </JudulBagian>
              <ul className="flex flex-col gap-3">
                {pengumuman.map((p) => (
                  <li key={p.id}>
                    <KartuDaftar
                      baris
                      href={`/pengumuman/${p.id}`}
                      judul={p.judul}
                      keterangan={`${tanggalTanpaTahun(p.created_at)} · ${labelPengirim(p.anggota)} · ${labelPenerima(p.penerima, p.divisi)}`}
                      badge={badgePengumuman(p)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tugas.length > 0 && (
            <section aria-labelledby="hasil-tugas" className="flex flex-col gap-3">
              <JudulBagian>
                <span id="hasil-tugas">Tugas ({tugas.length})</span>
              </JudulBagian>
              <ul className="flex flex-col gap-3">
                {tugas.map((t) => (
                  <li key={t.id}>
                    <KartuDaftar
                      latar="putih"
                      href={`/tugas?sorot=${t.id}`}
                      judul={t.judul}
                      keterangan={[
                        t.tenggat ? `Tenggat ${tenggatPendek(t.tenggat)} · ${sisaWaktu(t.tenggat)}` : "Tanpa tenggat",
                        t.ditugaskan ? namaDepan(t.ditugaskan.nama) : "Belum ditugaskan",
                        t.kegiatan?.nama,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      badge={
                        t.penting ? (
                          <Badge nada="bahaya">Penting</Badge>
                        ) : t.status === "selesai" ? (
                          <Badge nada="sukses">Selesai</Badge>
                        ) : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function badgePengumuman(p: BarisPengumuman) {
  if (p.sudah_dibaca) return <Badge nada="sukses">Sudah Dibaca</Badge>;
  if (p.perlu_konfirmasi) return <Badge nada="bahaya">Perlu Konfirmasi</Badge>;
  if (p.tingkat === "penting") return <Badge nada="bahaya">Penting</Badge>;
  return undefined;
}
