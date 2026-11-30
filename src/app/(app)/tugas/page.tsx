import Link from "next/link";
import { ChipFilter } from "@/components/filter";
import { Chip, KolomCari } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { daftarKegiatan } from "@/lib/dokumen";
import { daftarAnggota, daftarTugas, type FilterTugas } from "@/lib/tugas";
import { KartuTugas } from "./kartu-tugas";
import { STATUS_TUGAS, type StatusTugas } from "./status";
import { TambahTugas } from "./tambah-tugas";

export const metadata = { title: "Tugas" };

const teks = (v: string | string[] | undefined) => (typeof v === "string" && v ? v : undefined);

/*
 * Papan Tugas = Figma M09 (ponsel: 3 tab per status) dan T09 / desktop (3 kolom Kanban:
 * Belum Dikerjakan, Sedang Dikerjakan, Selesai). Mendukung tambah tugas, pindah status,
 * filter Tugas Saya / Penting / Kegiatan, pencarian, dan sorotan (?sorot=<id>).
 */
export default async function HalamanTugas({ searchParams }: PageProps<"/tugas">) {
  const sp = await searchParams;
  const f: FilterTugas = {
    q: teks(sp.q),
    filter: teks(sp.filter),
    kegiatan: teks(sp.kegiatan),
    tab: teks(sp.tab),
    sorot: teks(sp.sorot),
  };

  const [saya, kegiatan, anggota, { semua, perStatus, totalTampil, tugasSayaAktif }] = await Promise.all([
    wajibAnggota(),
    daftarKegiatan(),
    daftarAnggota(),
    daftarTugas(f),
  ]);

  const idSorot = f.sorot && /^\d+$/.test(f.sorot) ? Number(f.sorot) : undefined;
  const tugasSorot = idSorot ? semua.find((t) => t.id === idSorot) : undefined;

  const tabSah = (v?: string): v is StatusTugas => v === "belum" || v === "sedang" || v === "selesai";
  const tabAktif: StatusTugas = tabSah(f.tab) ? f.tab : tugasSorot?.status ?? "belum";

  const buatHref = (ubah: Partial<FilterTugas>) => {
    const gabungan = { ...f, ...ubah };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(gabungan)) if (v) u.set(k, v);
    const s = u.toString();
    return s ? `/tugas?${s}` : "/tugas";
  };

  const buatHrefFilter = (param: string, nilai?: string) => buatHref({ [param]: nilai });
  const tanpaChip = !f.filter && !f.kegiatan;
  const adaFilter = Boolean(f.q || !tanpaChip);

  const propsTambah = {
    kegiatan: kegiatan.map((k) => ({ id: k.id, nama: k.nama })),
    anggota: anggota.map((a) => ({ id: a.id, nama: a.nama, divisi: a.divisi, jabatan: a.jabatan })),
    sayaId: saya.id,
  };

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <KolomCari
        action="/tugas"
        nilai={f.q}
        placeholder="Cari tugas, kegiatan, atau anggota..."
        tersembunyi={{ filter: f.filter, kegiatan: f.kegiatan, tab: f.tab }}
      />

      <div className="flex items-center justify-between md:hidden">
        <h1 className="text-title text-ink">Tugas</h1>
        <TambahTugas label="Tambah" {...propsTambah} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 md:gap-3">
          <Chip href={buatHref({ filter: undefined, kegiatan: undefined })} aktif={tanpaChip}>
            Semua
          </Chip>
          <Chip
            href={buatHref({ filter: f.filter === "saya" ? undefined : "saya" })}
            aktif={f.filter === "saya"}>
            Tugas Saya
          </Chip>
          <Chip
            href={buatHref({ filter: f.filter === "penting" ? undefined : "penting" })}
            aktif={f.filter === "penting"}>
            Penting
          </Chip>
          <ChipFilter
            label="Kegiatan"
            param="kegiatan"
            nilai={f.kegiatan}
            buatHref={buatHrefFilter}
            pilihan={kegiatan.map((k) => ({ nilai: k.slug, label: k.nama }))}
          />
        </div>
        <div className="hidden md:block">
          <TambahTugas label="Tambah Tugas" {...propsTambah} />
        </div>
      </div>

      <p className="text-caption font-semibold text-ink md:text-body" aria-live="polite">
        {totalTampil} tugas · {tugasSayaAktif} tugas saya belum selesai
        {adaFilter && <> · <Link href="/tugas" className="font-normal text-brand underline dark:text-[#60a5fa]">hapus filter</Link></>}
      </p>

      {/* Ponsel (M09): 3 tab untuk memilih kolom status yang ditampilkan */}
      <div role="tablist" aria-label="Status tugas" className="grid grid-cols-3 gap-2 md:hidden">
        {STATUS_TUGAS.map((s) => {
          const on = tabAktif === s.nilai;
          return (
            <Link
              key={s.nilai}
              href={buatHref({ tab: s.nilai })}
              role="tab"
              aria-selected={on}
              className={`flex items-center justify-center gap-1.5 rounded-kartu px-3 py-2 text-center text-caption font-semibold whitespace-nowrap ${on ? "bg-brand text-white shadow-xs" : "border border-subtle bg-card text-ink"}`}>
              <span>{s.singkat}</span>
              <span>({perStatus[s.nilai].length})</span>
            </Link>
          );
        })}
      </div>

      {/* Papan 3 kolom di tablet/desktop (T09), atau kolom tab aktif di ponsel (M09) */}
      <div className="grid gap-4 md:grid-cols-3 md:items-start">
        {STATUS_TUGAS.map((s) => {
          const daftar = perStatus[s.nilai];
          const tampilPonsel = tabAktif === s.nilai;
          return (
            <section
              key={s.nilai}
              aria-labelledby={`kolom-${s.nilai}`}
              className={`${tampilPonsel ? "flex" : "hidden md:flex"} flex-col gap-3 rounded-kartu bg-surface p-4`}>
              <div className="flex items-center justify-between gap-2">
                <h2 id={`kolom-${s.nilai}`} className="text-body text-ink md:text-title">
                  {s.label}
                </h2>
                <span className="rounded-kartu bg-neutral px-3 py-0.5 text-caption text-ink">
                  {daftar.length}
                </span>
              </div>

              {daftar.length === 0 ? (
                <p className="rounded-kartu bg-card/70 p-4 text-caption text-muted">
                  Tidak ada tugas pada kolom {s.label.toLowerCase()}.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {daftar.map((t) => (
                    <li key={t.id}>
                      <KartuTugas t={t} disorot={t.id === idSorot} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
