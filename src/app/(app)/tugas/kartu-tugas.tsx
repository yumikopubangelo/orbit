"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui";
import { namaDepan, sisaWaktu, tenggatPendek } from "@/lib/format";
import type { StatusTugas } from "@/lib/konstanta";
import type { BarisTugas } from "@/lib/tugas";
import { pindahStatusTugas } from "./actions";

export function KartuTugas({ t, disorot = false }: { t: BarisTugas; disorot?: boolean }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  async function pindah(statusBaru: StatusTugas) {
    setSibuk(true);
    setGalat("");
    const hasil = await pindahStatusTugas(t.id, statusBaru);
    setSibuk(false);
    if (hasil.galat) {
      setGalat(hasil.galat);
      return;
    }
    router.refresh();
  }

  const infoTenggat =
    t.status === "selesai"
      ? t.tenggat
        ? `Tenggat ${tenggatPendek(t.tenggat)} · selesai`
        : "Selesai"
      : t.tenggat
        ? `Tenggat ${tenggatPendek(t.tenggat)} · ${sisaWaktu(t.tenggat)}`
        : "Tanpa tenggat";

  const infoPenugas = [
    t.ditugaskan ? namaDepan(t.ditugaskan.nama) : "Belum ditugaskan",
    t.kegiatan?.nama,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      id={`tugas-${t.id}`}
      className={`flex flex-col gap-2.5 rounded-kartu border border-subtle/80 bg-card p-4 shadow-2xs ${disorot ? "ring-3 ring-brand" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-body font-semibold text-ink">{t.judul}</h3>
        {t.penting ? (
          <Badge nada="bahaya">Penting</Badge>
        ) : t.status === "selesai" ? (
          <Badge nada="sukses">Selesai</Badge>
        ) : null}
      </div>

      {t.deskripsi && <p className="text-caption text-muted">{t.deskripsi}</p>}

      <div className="flex flex-col gap-0.5 text-caption text-muted">
        <span>{infoTenggat}</span>
        <span>{infoPenugas}</span>
      </div>

      {galat && <p role="alert" className="rounded-kartu bg-danger px-3 py-1 text-caption text-white">{galat}</p>}

      <div className="flex flex-wrap items-center gap-2 border-t border-subtle pt-2.5">
        {t.status === "belum" && (
          <>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("sedang")}
              className="rounded-kartu bg-brand px-4 py-1.5 text-caption font-semibold text-white disabled:opacity-60">
              Mulai Kerjakan
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("selesai")}
              className="rounded-kartu bg-neutral px-4 py-1.5 text-caption font-medium text-ink disabled:opacity-60">
              Tandai Selesai
            </button>
          </>
        )}
        {t.status === "sedang" && (
          <>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("belum")}
              className="rounded-kartu bg-neutral px-4 py-1.5 text-caption font-medium text-ink disabled:opacity-60">
              ← Belum
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("selesai")}
              className="rounded-kartu bg-brand px-4 py-1.5 text-caption font-semibold text-white disabled:opacity-60">
              Tandai Selesai
            </button>
          </>
        )}
        {t.status === "selesai" && (
          <>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("sedang")}
              className="rounded-kartu bg-neutral px-4 py-1.5 text-caption text-ink disabled:opacity-60">
              ← Sedang Dikerjakan
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={() => pindah("belum")}
              className="rounded-kartu bg-neutral px-4 py-1.5 text-caption text-ink disabled:opacity-60">
              ← Belum
            </button>
          </>
        )}
      </div>
    </article>
  );
}
