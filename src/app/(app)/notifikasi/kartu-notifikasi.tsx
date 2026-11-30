"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui";
import { tanggalTanpaTahun } from "@/lib/format";
import type { BarisNotifikasi, JenisNotifikasi } from "@/lib/notifikasi";
import { tandaiNotifikasiDibaca, tandaiSemuaNotifikasiDibaca } from "./actions";

const IKON_JENIS: Record<JenisNotifikasi, string> = {
  pengumuman: "/ikon/atas-pengumuman.svg",
  tugas: "/ikon/atas-tugas.svg",
  dokumen: "/ikon/atas-dokumen.svg",
};

export function TombolTandaiSemua({ belumDibaca }: { belumDibaca: number }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);

  async function tandaiSemua() {
    if (belumDibaca === 0) return;
    setSibuk(true);
    await tandaiSemuaNotifikasiDibaca();
    setSibuk(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={belumDibaca === 0 || sibuk}
      onClick={tandaiSemua}
      className="tombol bg-brand">
      {sibuk ? "Menyimpan…" : "Tandai Semua Sudah Dibaca"}
    </button>
  );
}

export function KartuNotifikasi({ n }: { n: BarisNotifikasi }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const belum = n.dibaca_pada === null;

  async function tandaiSatu() {
    if (!belum) return;
    setSibuk(true);
    await tandaiNotifikasiDibaca(n.id);
    setSibuk(false);
    router.refresh();
  }

  async function bukaTujuan(e: React.MouseEvent) {
    if (!belum) return;
    e.preventDefault();
    setSibuk(true);
    await tandaiNotifikasiDibaca(n.id);
    router.push(n.tautan);
    router.refresh();
  }

  const info = [tanggalTanpaTahun(n.created_at), n.keterangan].filter(Boolean).join(" · ");

  return (
    <article
      className={`flex flex-col gap-3 rounded-kartu border p-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-5 ${belum ? "border-subtle/70 bg-surface" : "border-subtle/80 bg-card shadow-2xs"}`}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-kartu bg-brand">
          <Image src={IKON_JENIS[n.jenis]} alt="" width={19} height={19} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            href={n.tautan}
            onClick={bukaTujuan}
            className="text-body font-semibold text-ink hover:underline md:text-title">
            {n.judul}
          </Link>
          <span className="text-caption text-muted">{info}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {belum ? (
          <>
            <Badge nada="bahaya">Belum Dibaca</Badge>
            <button
              type="button"
              disabled={sibuk}
              onClick={tandaiSatu}
              className="rounded-kartu border border-subtle bg-card px-4 py-1.5 text-caption font-medium text-ink hover:bg-surface disabled:opacity-60">
              {sibuk ? "Menyimpan…" : "Tandai Dibaca"}
            </button>
          </>
        ) : (
          <Badge nada="sukses">Sudah Dibaca</Badge>
        )}
        <Link
          href={n.tautan}
          onClick={bukaTujuan}
          className="rounded-kartu bg-brand px-4 py-1.5 text-caption font-semibold text-white">
          Buka
        </Link>
      </div>
    </article>
  );
}
