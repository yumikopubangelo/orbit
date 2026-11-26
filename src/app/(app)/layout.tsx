import { AppShell } from "@/components/app-shell";

// Semua halaman setelah login. (M2: cek sesi Supabase di sini sebelum merender.)
export default function LayoutAplikasi({ children }: LayoutProps<"/">) {
  return <AppShell adaNotif>{children}</AppShell>;
}
