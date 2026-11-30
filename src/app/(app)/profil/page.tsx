import { JudulBagian } from "@/components/ui";
import { wajibAnggota } from "@/lib/auth";
import { logout } from "../../login/actions";

export const metadata = { title: "Profil" };

// Tidak ada di Figma: tujuan tombol Avatar di top bar. Disusun dari komponen yang sudah ada.
export default async function Profil() {
  const a = await wajibAnggota();
  const baris: [string, string][] = [
    ["Nama", a.nama],
    ["Jabatan", a.jabatan],
    ["Divisi", a.divisi],
    ["Email", a.email],
  ];
  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <JudulBagian>Profil</JudulBagian>
      <section className="flex flex-col gap-4 rounded-kartu border border-subtle bg-card p-4 md:p-6">
        <dl className="flex flex-col gap-3">
          {baris.map(([k, v]) => (
            <div key={k} className="flex flex-col border-b border-subtle pb-3 last:border-0 last:pb-0 md:flex-row md:justify-between">
              <dt className="text-caption text-muted">{k}</dt>
              <dd className="text-body text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        {a.pengurus_inti && (
          <p className="text-caption text-muted">Kamu pengurus inti: pengumuman untuk pengurus inti juga tampil untukmu.</p>
        )}
        <form action={logout}>
          <button className="tombol w-full border border-subtle bg-card hover:bg-surface md:w-auto">Keluar</button>
        </form>
      </section>
    </div>
  );
}
