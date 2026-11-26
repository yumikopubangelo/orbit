import { Breadcrumb } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { pilihanDokumen } from "@/lib/pengumuman";
import { FormPengumuman } from "./form-pengumuman";

export const metadata = { title: "Buat Pengumuman" };

// Buat Pengumuman = Figma M08/T08 dan desktop (v2).
export default async function HalamanBuatPengumuman() {
  const [saya, dokumen] = await Promise.all([wajibAnggota(), pilihanDokumen()]);
  const divisiAwal = saya.divisi !== "Inti" ? saya.divisi : "Acara";

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <Breadcrumb bagian={[{ label: "Pengumuman", href: "/pengumuman" }, { label: "Buat Pengumuman" }]} />
      <h1 className="text-title text-white md:text-h1">Buat Pengumuman</h1>
      <FormPengumuman
        dokumen={dokumen.map((d) => ({ id: d.id, label: `${d.nama} (${d.kegiatan.nama})` }))}
        divisiAwal={divisiAwal}
      />
    </div>
  );
}
