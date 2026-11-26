import { describe, expect, it } from "vitest";
import { cekBerkas, namaAman, namaDariBerkas, tipeBerkas } from "./unggah";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

describe("unggah", () => {
  it("menebak tipe dari ekstensi bila peramban mengirim tipe kosong", () => {
    expect(tipeBerkas("RAB.docx", "")).toBe(DOCX);
    expect(tipeBerkas("a.pdf", "application/pdf")).toBe("application/pdf");
  });
  it("menolak format lain, berkas > 10 MB, dan berkas kosong", () => {
    expect(cekBerkas("foto.png", "image/png", 1000)).toMatch(/Format/);
    expect(cekBerkas("besar.pdf", "application/pdf", 10 * 1024 * 1024 + 1)).toMatch(/10 MB/);
    expect(cekBerkas("kosong.pdf", "application/pdf", 0)).toMatch(/kosong/);
    expect(cekBerkas("ok.pdf", "application/pdf", 2_000_000)).toBeNull();
  });
  it("nama aman untuk kunci Storage", () => {
    expect(namaAman("LPJ Seminar (final) 2025.PDF")).toBe("LPJ_Seminar_final_2025.pdf");
    expect(namaAman("Proposal Café.docx")).toBe("Proposal_Cafe.docx");
    expect(namaAman("../../rahasia")).toBe("rahasia");
    expect(namaAman("???.pdf")).toBe("berkas.pdf");
  });
  it("usulan nama dokumen dari nama berkas", () => {
    expect(namaDariBerkas("LPJ_Seminar_2025.pdf")).toBe("LPJ Seminar 2025");
  });
});
