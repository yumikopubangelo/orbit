import Link from "next/link";
import { Badge, Chip, KartuDaftar, KolomCari } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { labelPenerima, labelPengirim, tanggalTanpaTahun } from "@/lib/format";
import { daftarPengumuman, type BarisPengumuman, type FilterPengumuman } from "@/lib/pengumuman";

export const metadata = { title: "Pengumuman" };

const teks = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

/*
 * Daftar Pengumuman = Figma M06 (ponsel), T06 (tablet), dan desktop (v2).
 * Temuan usability T4: hitungan pengumuman yang belum dibaca / perlu konfirmasi
 * ditampilkan langsung beserta chip filter cepat.
 */
export default async function HalamanPengumuman({ searchParams }: PageProps<"/pengumuman">) {
  const sp = await searchParams;
  const f: FilterPengumuman = {
    q: teks(sp.q),
    status: teks(sp.status),
    tingkat: teks(sp.tingkat),
    penerima: teks(sp.penerima),
  };
  const [saya, { daftar, perluKonfirmasi }] = await Promise.all([wajibAnggota(), daftarPengumuman(f)]);

  const buatHref = (ubah: Partial<FilterPengumuman>) => {
    const gabungan = { ...f, ...ubah };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(gabungan)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/pengumuman?${s}` : "/pengumuman";
  };

  const tanpaChip = !f.status && !f.tingkat && !f.penerima;
  const adaFilter = Boolean(f.q || !tanpaChip);

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <KolomCari action="/pengumuman" nilai={f.q} placeholder="Cari pengumuman..."
        tersembunyi={{ status: f.status, tingkat: f.tingkat, penerima: f.penerima }} />

      <div className="flex items-center justify-between md:hidden">
        <h1 className="text-title text-ink">Pengumuman</h1>
        <TombolBuat label="Buat" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 md:gap-3">
          <Chip href={buatHref({ status: undefined, tingkat: undefined, penerima: undefined })} aktif={tanpaChip}>
            Semua
          </Chip>
          <Chip
            href={buatHref({ status: f.status === "perlu-konfirmasi" ? undefined : "perlu-konfirmasi" })}
            aktif={f.status === "perlu-konfirmasi"}>
            Perlu Konfirmasi
          </Chip>
          <Chip
            href={buatHref({ status: f.status === "sudah-dibaca" ? undefined : "sudah-dibaca" })}
            aktif={f.status === "sudah-dibaca"}>
            Sudah Dibaca
          </Chip>
          <Chip
            href={buatHref({ tingkat: f.tingkat === "penting" ? undefined : "penting" })}
            aktif={f.tingkat === "penting"}>
            Penting
          </Chip>
          {saya.pengurus_inti ? (
            <Chip
              href={buatHref({ penerima: f.penerima === "pengurus_inti" ? undefined : "pengurus_inti" })}
              aktif={f.penerima === "pengurus_inti"}>
              Pengurus Inti
            </Chip>
          ) : (
            <Chip
              href={buatHref({ penerima: f.penerima === "divisi" ? undefined : "divisi" })}
              aktif={f.penerima === "divisi"}>
              Divisi {saya.divisi}
            </Chip>
          )}
        </div>
        <div className="hidden md:block"><TombolBuat label="Buat Pengumuman" /></div>
      </div>

      <p className="text-caption font-semibold text-ink md:text-body" aria-live="polite">
        {daftar.length} pengumuman
        {perluKonfirmasi > 0 ? ` · ${perluKonfirmasi} perlu konfirmasi` : " · semua sudah dibaca"}
        {adaFilter && <> · <Link href="/pengumuman" className="font-normal text-brand underline dark:text-[#60a5fa]">hapus filter</Link></>}
      </p>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-kartu border border-subtle bg-card p-6">
          <p className="text-body text-ink">Tidak ada pengumuman yang cocok dengan pencarian atau filter ini.</p>
          <Link href="/pengumuman" className="tombol border border-subtle bg-card hover:bg-surface">Tampilkan semua pengumuman</Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 md:gap-4">
          {daftar.map((p) => (
            <li key={p.id}>
              <KartuDaftar
                baris
                href={`/pengumuman/${p.id}`}
                judul={p.judul}
                keterangan={`${tanggalTanpaTahun(p.created_at)} · ${labelPengirim(p.anggota)} · ${labelPenerima(p.penerima, p.divisi)} · ${p.jumlah_baca}/${p.total_penerima} sudah dibaca`}
                badge={badgePengumuman(p)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TombolBuat({ label }: { label: string }) {
  return (
    <Link href="/pengumuman/buat" className="tombol bg-brand">
      + {label}
    </Link>
  );
}

function badgePengumuman(p: BarisPengumuman) {
  if (p.sudah_dibaca) return <Badge nada="sukses">Sudah Dibaca</Badge>;
  if (p.perlu_konfirmasi) return <Badge nada="bahaya">Perlu Konfirmasi</Badge>;
  if (p.tingkat === "penting") return <Badge nada="bahaya">Penting</Badge>;
  return undefined;
}
