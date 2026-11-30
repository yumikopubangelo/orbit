import Link from "next/link";

/*
 * "Filter Chip" (78:28) sebagai tombol pembuka daftar pilihan. Pakai <details>,
 * jadi bekerja tanpa JavaScript dan bisa dibuka dengan keyboard (Enter/Spasi).
 * Chip aktif (filter terpasang) = state "Active" di Figma: latar ink, teks putih,
 * dan labelnya diganti nilai yang dipilih.
 */
export type Pilihan = { nilai: string; label: string };

export function ChipFilter({ label, param, pilihan, nilai, buatHref }: {
  label: string;
  param: string;
  pilihan: Pilihan[];
  nilai?: string;
  buatHref: (param: string, nilai?: string) => string;
}) {
  const terpilih = pilihan.find((p) => p.nilai === nilai);
  return (
    // key: kalau nilai berubah (navigasi), elemen dibuat ulang -> otomatis tertutup.
    <details key={nilai ?? "-"} className="group relative">
      <summary
        className={`flex cursor-pointer list-none items-center gap-2 rounded-kartu px-5 py-2 text-body font-medium whitespace-nowrap transition-colors [&::-webkit-details-marker]:hidden ${terpilih ? "bg-brand text-white shadow-xs" : "border border-subtle bg-card text-ink shadow-2xs hover:bg-surface"}`}>
        {terpilih ? terpilih.label : label}
        <span aria-hidden className="text-caption transition-transform group-open:rotate-180">▾</span>
      </summary>
      <ul className="absolute left-0 z-30 mt-2 flex min-w-56 flex-col overflow-hidden rounded-kartu border border-subtle bg-card py-2 shadow-lg">
        <li>
          <Link href={buatHref(param)} className={`block px-4 py-2 text-body hover:bg-surface ${!terpilih ? "text-ink" : "text-muted"}`}>
            Semua {label.toLowerCase()}
          </Link>
        </li>
        {pilihan.map((p) => (
          <li key={p.nilai}>
            <Link href={buatHref(param, p.nilai)} aria-current={p.nilai === nilai ? "true" : undefined}
              className={`block px-4 py-2 text-body hover:bg-surface ${p.nilai === nilai ? "bg-surface text-ink" : "text-ink"}`}>
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
