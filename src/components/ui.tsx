import Image from "next/image";
import Link from "next/link";

/* Komponen dasar dari halaman "Atomic Design" Figma. Nama komponen Figma di komentar. */

export type NadaBadge = "bahaya" | "sukses" | "arsip";

/** "Badge" (75:71): hijau = selesai/aktif, kuning = arsip, merah = butuh tindakan. */
export function Badge({ nada, children }: { nada: NadaBadge; children: React.ReactNode }) {
  const warna = nada === "bahaya" ? "bg-danger" : nada === "arsip" ? "bg-warning" : "bg-success";
  return (
    <span className={`inline-flex shrink-0 rounded-kartu px-4 py-1 text-caption whitespace-nowrap text-ink ${warna}`}>
      {children}
    </span>
  );
}

/** Judul bagian di latar gelap: 24/32 di ponsel, Heading/H2 32/40 di tablet. */
export function JudulBagian({ children }: { children: React.ReactNode }) {
  return <h2 className="text-title text-white md:text-h2">{children}</h2>;
}

/** Badge status dokumen (v2, temuan T1: Berlaku hijau / Arsip kuning). */
export function BadgeStatus({ status }: { status: "berlaku" | "arsip" }) {
  return status === "arsip" ? <Badge nada="arsip">Arsip</Badge> : <Badge nada="sukses">Berlaku</Badge>;
}

/** "Breadcrumb" (78:47): jejak lokasi, setiap bagian kecuali terakhir berupa tautan. */
export function Breadcrumb({ bagian }: { bagian: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Jejak halaman">
      <ol className="flex flex-wrap items-center gap-2 text-body text-white">
        {bagian.map((b, i) => (
          // Ponsel: bagian terakhir disembunyikan (sudah tampil sebagai judul halaman tepat di bawahnya).
          <li key={i} className={`items-center gap-2 ${i === bagian.length - 1 && i > 0 ? "hidden md:flex" : "flex"}`}>
            {i > 0 && <span aria-hidden>/</span>}
            {b.href ? <Link href={b.href} className="hover:underline">{b.label}</Link>
              : <span aria-current="page">{b.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** "Info Row" (78:67): label abu kiri, nilai kanan, garis pemisah di bawah. */
export function InfoBaris({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4 text-body">
        <dt className="min-w-0 flex-1 text-muted">{label}</dt>
        <dd className="text-right text-ink">{children}</dd>
      </div>
      <div className="h-px bg-subtle" />
    </div>
  );
}

/** Keterangan arti status dengan ikon Info (v2, temuan T1). */
export function Keterangan({ children, gelap = false }: { children: React.ReactNode; gelap?: boolean }) {
  return (
    <p className={`flex items-start gap-2 text-caption ${gelap ? "text-white" : "text-muted"}`}>
      <Image src={gelap ? "/ikon/info.svg" : "/ikon/info-muted.svg"} alt="" width={20} height={20} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** "Search Bar" (78:17). Formulir GET biasa: tetap jalan tanpa JavaScript. */
export function KolomCari({ action = "/cari", nilai, placeholder = "Cari dokumen atau kegiatan...", tersembunyi = {} }:
  { action?: string; nilai?: string; placeholder?: string; tersembunyi?: Record<string, string | undefined> }) {
  return (
    <form action={action} role="search"
      className="flex w-full items-center gap-4 rounded-kartu border border-ink bg-white px-4 py-2">
      {Object.entries(tersembunyi).map(([k, v]) => v ? <input key={k} type="hidden" name={k} value={v} /> : null)}
      <Image src="/ikon/cari.svg" alt="" width={20} height={20} />
      <label className="sr-only" htmlFor="q">Cari</label>
      <input id="q" name="q" type="search" defaultValue={nilai} placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-muted" />
    </form>
  );
}

/** "Filter Chip" (78:28) sebagai tautan. */
export function Chip({ href, children, aktif = false }: { href: string; children: React.ReactNode; aktif?: boolean }) {
  return (
    <Link href={href} aria-current={aktif ? "true" : undefined}
      className={`inline-flex shrink-0 items-center rounded-kartu px-6 py-2 text-body whitespace-nowrap text-ink ${aktif ? "bg-brand" : "bg-neutral"}`}>
      {children}
    </Link>
  );
}

/**
 * "Mobile/List Card" (172:156) di ponsel; di tablet pengumuman memakai "Announcement Card"
 * (80:39): satu baris, badge di kanan. `latar` putih untuk tugas, surface untuk pengumuman.
 */
export function KartuDaftar({ href, judul, keterangan, badge, latar = "surface", baris = false }: {
  href: string; judul: string; keterangan: string; badge?: React.ReactNode;
  latar?: "surface" | "putih"; baris?: boolean;
}) {
  const bg = latar === "putih" ? "bg-white" : "bg-surface";
  const tata = baris
    ? "flex-col gap-1.5 p-4 md:flex-row md:items-center md:gap-4 md:px-8 md:py-6"
    : "flex-col gap-1.5 p-4";
  return (
    <Link href={href} className={`flex w-full items-start rounded-kartu ${bg} ${tata}`}>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 md:gap-1">
        <span className={`text-body text-ink ${baris ? "md:text-title" : ""}`}>{judul}</span>
        <span className="text-caption text-muted">{keterangan}</span>
      </span>
      {badge}
    </Link>
  );
}

/** "Activity Card" (80:47): pintasan kegiatan di Beranda tablet. */
export function KartuKegiatan({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href}
      className="flex h-[117px] min-w-0 flex-col items-start justify-center gap-2 rounded-kartu bg-surface p-6">
      <Image src="/ikon/berkas.svg" alt="" width={32} height={32} />
      <span className="text-body whitespace-nowrap text-ink">{label}</span>
    </Link>
  );
}
