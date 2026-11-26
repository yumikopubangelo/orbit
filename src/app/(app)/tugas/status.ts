export type StatusTugas = "belum" | "sedang" | "selesai";

export const STATUS_TUGAS: { nilai: StatusTugas; label: string; singkat: string }[] = [
  { nilai: "belum", label: "Belum Dikerjakan", singkat: "Belum" },
  { nilai: "sedang", label: "Sedang Dikerjakan", singkat: "Sedang" },
  { nilai: "selesai", label: "Selesai", singkat: "Selesai" },
];
