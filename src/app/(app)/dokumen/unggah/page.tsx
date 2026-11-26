import { Breadcrumb } from "@/components/ui";
import { daftarKegiatan } from "@/lib/dokumen";
import { FormUnggah } from "./form-unggah";

export const metadata = { title: "Upload Berkas" };

// Upload Berkas = Figma M05/T05 dan 07/08 desktop (v2, temuan T3: dua langkah).
export default async function HalamanUnggah({ searchParams }: PageProps<"/dokumen/unggah">) {
  const { kegiatan } = await searchParams;
  const daftar = await daftarKegiatan();
  const awal = daftar.find((k) => k.slug === kegiatan)?.id;
  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <Breadcrumb bagian={[{ label: "Dokumen", href: "/dokumen" }, { label: "Upload Berkas" }]} />
      <h1 className="text-title text-white md:text-h1">Upload Berkas</h1>
      <FormUnggah kegiatan={daftar.map((k) => ({ id: k.id, nama: k.nama }))} kegiatanAwal={awal} />
    </div>
  );
}
