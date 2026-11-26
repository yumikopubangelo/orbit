import { describe, expect, it } from "vitest";
import { labelPenerima, labelPengirim, namaDepan, selisihHari, sisaWaktu, tanggalPanjang, tanggalPendek, tanggalTanpaTahun, tenggatPendek, ukuranBerkas } from "./format";

describe("tanggal (WIB)", () => {
  it("format pendek & panjang sesuai desain", () => {
    expect(tanggalPendek("2025-10-12T03:00:00Z")).toBe("12 Okt 2025");
    expect(tanggalPanjang("2025-10-12T03:00:00Z")).toBe("12 Oktober 2025");
    expect(tanggalTanpaTahun("2025-10-12T03:00:00Z")).toBe("12 Oktober");
  });
  it("memakai WIB, bukan UTC: 20.00 UTC = esok harinya di Jakarta", () => {
    expect(tanggalPendek("2025-10-11T20:00:00Z")).toBe("12 Okt 2025");
  });
  it("tenggat kolom date tidak bergeser zona", () => {
    expect(tenggatPendek("2026-11-30")).toBe("30 Nov");
  });
});

describe("sisa waktu tenggat", () => {
  const sekarang = new Date("2026-11-24T10:00:00+07:00");
  it("menghitung hari kalender WIB", () => {
    expect(selisihHari("2026-11-30", sekarang)).toBe(6);
    expect(sisaWaktu("2026-11-30", sekarang)).toBe("6 hari lagi");
    expect(sisaWaktu("2026-11-24", sekarang)).toBe("hari ini");
    expect(sisaWaktu("2026-11-25", sekarang)).toBe("besok");
    expect(sisaWaktu("2026-11-22", sekarang)).toBe("lewat 2 hari");
  });
  it("lewat tengah malam WIB tetap dihitung hari baru (meski di UTC masih kemarin)", () => {
    expect(selisihHari("2026-11-30", new Date("2026-11-24T17:30:00Z"))).toBe(5); // 25 Nov 00.30 WIB
  });
});

describe("lain-lain", () => {
  it("ukuran berkas dengan koma desimal", () => {
    expect(ukuranBerkas(2_516_582)).toBe("2,4 MB");
    expect(ukuranBerkas(5_000)).toBe("5 KB");
    expect(ukuranBerkas(900)).toBe("900 B");
  });
  it("nama depan untuk kolom Author", () => {
    expect(namaDepan("Hafidz Ramadhan")).toBe("Hafidz");
    expect(namaDepan("  Salsa  Aulia ")).toBe("Salsa");
  });
  it("label pengirim & penerima pengumuman", () => {
    expect(labelPengirim({ pengurus_inti: true, jabatan: "Ketua", divisi: "Inti" })).toBe("Ketua");
    expect(labelPengirim({ pengurus_inti: false, jabatan: "Koordinator Acara", divisi: "Acara" })).toBe("Divisi Acara");
    expect(labelPenerima("semua")).toBe("Semua anggota");
    expect(labelPenerima("pengurus_inti")).toBe("Pengurus inti");
    expect(labelPenerima("divisi", "Acara")).toBe("Divisi Acara");
  });
});
