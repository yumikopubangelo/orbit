import { AppShell } from "@/components/app-shell";
import { anggotaSaya } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../login/actions";

// Semua halaman setelah login. proxy.ts sudah mengalihkan tamu ke /login; di sini
// dicek ulang di server, plus syarat kedua: akunnya harus terdaftar sebagai anggota.
export default async function LayoutAplikasi({ children }: LayoutProps<"/">) {
  const anggota = await anggotaSaya();
  if (!anggota) return <BukanAnggota />;

  const supabase = await createClient();
  const { count } = await supabase
    .from("notifikasi")
    .select("id", { count: "exact", head: true })
    .is("dibaca_pada", null);

  return <AppShell belumDibaca={count ?? 0}>{children}</AppShell>;
}

/** Akun Auth sah tapi tak punya baris anggota (mis. mendaftar sendiri): RLS memberi 0 data. */
function BukanAnggota() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section className="flex w-full max-w-[560px] flex-col gap-4 rounded-kartu border border-subtle bg-card p-6 md:p-12">
        <h1 className="text-title text-ink md:text-h1">Akun belum terdaftar</h1>
        <p className="text-body text-muted">
          Akun ini belum terdaftar sebagai anggota organisasi di ORBIT. Minta pengurus inti mendaftarkan
          emailmu, lalu masuk lagi.
        </p>
        <form action={logout}>
          <button className="tombol w-full bg-brand">Keluar</button>
        </form>
      </section>
    </main>
  );
}
