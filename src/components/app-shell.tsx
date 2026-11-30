"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, aktif } from "./navigasi";
import { TombolTema } from "./tombol-tema";

/*
 * Kerangka halaman setelah login, dua bentuk sesuai Figma:
 *  - ponsel (< md): "Mobile/App Bar" (64 px) di atas + "Mobile/Bottom Nav" (72 px) di bawah
 *  - tablet/desktop (>= md): "Top Bar" (84 px) dengan Nav Link + indikator 3 px
 */
export function AppShell({ children, belumDibaca }: { children: React.ReactNode; belumDibaca: number }) {
  const pathname = usePathname();
  const adaNotif = belumDibaca > 0;
  const diNotif = pathname === "/notifikasi" || pathname.startsWith("/notifikasi/");
  const notif = {
    href: "/notifikasi",
    label: adaNotif ? `Notifikasi (${belumDibaca} belum dibaca)` : "Notifikasi",
  };

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Mobile/App Bar */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-[#07265e] px-4 py-2 shadow-sm dark:border-b dark:border-subtle md:hidden">
        <Link href="/" className="flex items-center gap-2.5 text-logo text-white">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white p-1">
            <Image src="/logo-simbol.png" alt="" width={28} height={28} />
          </span>
          <span>ORBIT</span>
        </Link>
        <div className="flex items-center gap-2">
          <TombolTema ukuran="size-9" />
          <Link
            href={notif.href}
            aria-label={notif.label}
            aria-current={diNotif ? "page" : undefined}
            className={`relative flex size-9 items-center justify-center rounded-full transition-colors ${diNotif ? "bg-white/25" : "bg-white/12 hover:bg-white/20"}`}>
            <Image src="/ikon/notif-28-polos.svg" alt="" width={21} height={21} />
            {adaNotif && (
              <span
                aria-hidden
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[#07265e]">
                {belumDibaca}
              </span>
            )}
          </Link>
          <Avatar ukuranWadah="size-9" ukuranIkon={20} />
        </div>
      </header>

      {/* Top Bar (tablet/desktop) */}
      <header className="sticky top-0 z-20 hidden h-[84px] items-center justify-between bg-[#07265e] px-6 py-4 shadow-sm dark:border-b dark:border-subtle md:flex">
        <div className="flex items-center gap-5 lg:gap-7">
          <Link href="/" aria-label="ORBIT" className="flex shrink-0 items-center gap-2.5 text-logo text-white">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white p-1">
              <Image src="/logo-simbol.png" alt="" width={32} height={32} />
            </span>
            <span className="hidden lg:inline">ORBIT</span>
          </Link>
          <nav aria-label="Menu utama" className="flex items-start gap-4 lg:gap-6">
            {MENU.map((m) => {
              const on = aktif(pathname, m.href);
              return (
                <Link key={m.href} href={m.href} aria-current={on ? "page" : undefined}
                  className="flex flex-col items-center gap-1.5">
                  <span className="flex items-center gap-2">
                    <Image src={m.ikonAtas} alt="" width={20} height={20} />
                    <span className={`text-title ${on ? "text-white" : "text-white/85 hover:text-white"}`}>{m.label}</span>
                  </span>
                  <span className={`h-[3px] w-full rounded-full ${on ? "bg-white" : ""}`} />
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <TombolTema ukuran="size-10" />
          <Link
            href={notif.href}
            aria-label={notif.label}
            aria-current={diNotif ? "page" : undefined}
            className={`relative flex size-10 items-center justify-center rounded-full transition-colors ${diNotif ? "bg-white/25" : "bg-white/12 hover:bg-white/20"}`}>
            <Image src="/ikon/notif-32-polos.svg" alt="" width={22} height={22} />
            {adaNotif && (
              <span
                aria-hidden
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[#07265e]">
                {belumDibaca}
              </span>
            )}
          </Link>
          <Avatar ukuranWadah="size-10" ukuranIkon={22} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-[88px] pt-4 md:px-8 md:pb-10 md:pt-6">
        {children}
      </main>

      {/* Mobile/Bottom Nav */}
      <nav aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-20 flex h-[72px] items-center border-t border-subtle bg-card pb-2.5 pt-2 md:hidden">
        {MENU.map((m) => {
          const on = aktif(pathname, m.href);
          return (
            <Link key={m.href} href={m.href} aria-current={on ? "page" : undefined}
              className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className={`flex h-[30px] w-14 items-center justify-center rounded-kartu ${on ? "bg-brand" : ""}`}>
                <Image src={on ? m.ikonNavAktif : m.ikonNav} alt="" width={22} height={22} />
              </span>
              <span className={`text-nav ${on ? "text-ink" : "text-muted"}`}>{m.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** "Avatar": lingkaran putih dengan ikon pengguna terpusat dan tidak pernah menembus tepi bulat. */
function Avatar({ ukuranWadah, ukuranIkon }: { ukuranWadah: string; ukuranIkon: number }) {
  return (
    <Link href="/profil" aria-label="Profil"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white transition-opacity hover:opacity-90 ${ukuranWadah}`}>
      <Image src="/ikon/pengguna.svg" alt="" width={ukuranIkon} height={ukuranIkon} />
    </Link>
  );
}
