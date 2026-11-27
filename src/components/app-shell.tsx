"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, aktif } from "./navigasi";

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
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-brand px-4 py-2 md:hidden">
        <Link href="/" className="flex items-center gap-2.5 text-logo text-ink">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface p-1">
            <Image src="/logo-simbol.png" alt="" width={28} height={28} className="max-w-none" />
          </span>
          <span>ORBIT</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href={notif.href}
            aria-label={notif.label}
            aria-current={diNotif ? "page" : undefined}
            className="relative size-7">
            <Image src="/ikon/notif-28-polos.svg" alt="" width={28} height={28} />
            {adaNotif && (
              <span
                aria-hidden
                className="absolute -right-1.5 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[12px] leading-none text-ink">
                {belumDibaca}
              </span>
            )}
          </Link>
          <Avatar ukuran="size-9" />
        </div>
      </header>

      {/* Top Bar (tablet/desktop) */}
      <header className="sticky top-0 z-20 hidden h-[84px] items-center justify-between bg-brand px-6 py-4 md:flex">
        <div className="flex items-center gap-5 lg:gap-7">
          <Link href="/" aria-label="ORBIT" className="flex shrink-0 items-center gap-2.5 text-logo text-ink">
            <span className="flex shrink-0 items-center justify-center rounded-full bg-surface p-1.5">
              <Image src="/logo-simbol.png" alt="" width={36} height={36} className="max-w-none" />
            </span>
            <span className="hidden lg:inline">ORBIT</span>
          </Link>
          <nav aria-label="Menu utama" className="flex items-start gap-4 lg:gap-6">
            {MENU.map((m) => {
              const on = aktif(pathname, m.href);
              return (
                <Link key={m.href} href={m.href} aria-current={on ? "page" : undefined}
                  className="flex flex-col items-center gap-1">
                  <span className="flex items-center gap-2">
                    <Image src={m.ikonAtas} alt="" width={20} height={20} />
                    <span className="text-title text-ink">{m.label}</span>
                  </span>
                  <span className={`h-[3px] w-full ${on ? "bg-ink" : ""}`} />
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-5">
          <Link
            href={notif.href}
            aria-label={notif.label}
            aria-current={diNotif ? "page" : undefined}
            className="relative size-8">
            <Image src="/ikon/notif-32-polos.svg" alt="" width={32} height={32} />
            {adaNotif && (
              <span
                aria-hidden
                className="absolute -right-1.5 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[12px] leading-none text-ink">
                {belumDibaca}
              </span>
            )}
          </Link>
          <Avatar ukuran="" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-[88px] pt-4 md:px-8 md:pb-10 md:pt-6">
        {children}
      </main>

      {/* Mobile/Bottom Nav */}
      <nav aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-20 flex h-[72px] items-center border-t border-subtle bg-white pb-2.5 pt-2 md:hidden">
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

/** "Avatar": lingkaran bg-surface, p-1, ikon User 40 px (Figma 78:41). */
function Avatar({ ukuran }: { ukuran: string }) {
  return (
    <Link href="/profil" aria-label="Profil"
      className={`flex items-center justify-center rounded-full bg-surface p-1 ${ukuran}`}>
      <Image src="/ikon/pengguna.svg" alt="" width={40} height={40} className="max-w-none" />
    </Link>
  );
}
