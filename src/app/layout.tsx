import type { Metadata, Viewport } from "next";
import { IM_Fell_French_Canon } from "next/font/google";
import "./globals.css";

// Satu-satunya huruf di desain Figma ORBIT (semua gaya teks memakai keluarga ini).
const orbit = IM_Fell_French_Canon({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-orbit",
});

export const metadata: Metadata = {
  title: { default: "ORBIT", template: "%s · ORBIT" },
  description: "Satu tempat untuk dokumen dan pengumuman organisasi mahasiswa.",
};

export const viewport: Viewport = { themeColor: "#5bb5f5" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${orbit.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
