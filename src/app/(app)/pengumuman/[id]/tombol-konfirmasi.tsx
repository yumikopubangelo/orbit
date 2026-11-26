"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { konfirmasiBaca } from "../actions";

export function TombolKonfirmasi({ pengumumanId, perluKonfirmasi }: {
  pengumumanId: number;
  perluKonfirmasi: boolean;
}) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  async function kirim() {
    setSibuk(true);
    setGalat("");
    const hasil = await konfirmasiBaca(pengumumanId);
    setSibuk(false);
    if (hasil.galat) {
      setGalat(hasil.galat);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      {perluKonfirmasi && (
        <p className="text-caption text-muted">
          Pengirim meminta konfirmasi setelah kamu selesai membaca pengumuman ini.
        </p>
      )}
      {galat && <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-ink">{galat}</p>}
      <button type="button" onClick={kirim} disabled={sibuk} className="tombol w-full bg-brand">
        {sibuk ? "Menyimpan…" : "Sudah dibaca"}
      </button>
    </div>
  );
}
