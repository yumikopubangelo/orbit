import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Huruf utama antarmuka ORBIT (Plus Jakarta Sans, variable weight 200..800).
const orbit = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-orbit",
});

export const metadata: Metadata = {
  title: { default: "ORBIT", template: "%s · ORBIT" },
  description: "Satu tempat untuk dokumen dan pengumuman organisasi mahasiswa.",
};

export const viewport: Viewport = { themeColor: "#07265e" };

const skripTemaAwal = `try{if(localStorage.getItem("orbit-tema")==="gelap")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" suppressHydrationWarning className={`${orbit.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTemaAwal }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
