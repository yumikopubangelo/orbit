// Satu-satunya sumber daftar menu: dipakai top bar (tablet/desktop) dan bottom nav (ponsel).
// Ikon = aset SVG dari Figma (public/ikon). Top bar memakai ikon 20 px; bottom nav 22 px
// dengan warna aktif/nonaktif yang memang berbeda berkas di Figma (warna tertanam di SVG).
export type ItemMenu = {
  href: string;
  label: string;
  ikonAtas: string;
  ikonNav: string;
  ikonNavAktif: string;
};

export const MENU: ItemMenu[] = [
  { href: "/", label: "Beranda", ikonAtas: "/ikon/atas-beranda.svg",
    ikonNav: "/ikon/nav-beranda.svg", ikonNavAktif: "/ikon/nav-beranda-aktif.svg" },
  { href: "/dokumen", label: "Dokumen", ikonAtas: "/ikon/atas-dokumen.svg",
    ikonNav: "/ikon/nav-dokumen.svg", ikonNavAktif: "/ikon/nav-dokumen-aktif.svg" },
  { href: "/pengumuman", label: "Pengumuman", ikonAtas: "/ikon/atas-pengumuman.svg",
    ikonNav: "/ikon/nav-pengumuman.svg", ikonNavAktif: "/ikon/nav-pengumuman-aktif.svg" },
  { href: "/tugas", label: "Tugas", ikonAtas: "/ikon/atas-tugas.svg",
    ikonNav: "/ikon/nav-tugas.svg", ikonNavAktif: "/ikon/nav-tugas-aktif.svg" },
];

/** Beranda aktif hanya di "/" persis; menu lain juga aktif di sub-halamannya. */
export function aktif(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}
