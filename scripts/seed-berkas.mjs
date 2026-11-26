// scripts/seed-berkas.mjs — unggah PDF contoh untuk setiap versi dokumen hasil seed.
//
//   node scripts/seed-berkas.mjs
//
// Jalankan SESUDAH `npm run db:seed`. Membuat PDF satu halaman (dibangun manual,
// tanpa pustaka) untuk setiap baris dokumen_versi berjalur "contoh/...", mengunggahnya ke
// bucket "dokumen" sebagai akun demo (RLS Storage: hanya anggota), lalu mengisi kolom
// ukuran. Objek yang sudah ada dilewati (kebijakan Storage tidak mengizinkan menimpa).
import pg from "pg";

process.loadEnvFile(".env.local");
const URL_SB = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KUNCI = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** PDF 1.4 satu halaman A4, huruf Helvetica bawaan. Teks harus ASCII. */
function buatPdf(baris) {
  const esc = (s) => s.replace(/[\\()]/g, (c) => "\\" + c);
  const teks = baris.map(([ukuran, isi], i) =>
    `BT /F1 ${ukuran} Tf 72 ${770 - i * 34} Td (${esc(isi)}) Tj ET`).join("\n");
  const obj = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(teks)} >>\nstream\n${teks}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const posisi = [];
  obj.forEach((isi, i) => { posisi.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${isi}\nendobj\n`; });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + posisi.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
const { rows } = await db.query(`
  select v.id, v.nomor, v.path, v.catatan, d.nama, k.nama as kegiatan, a.nama as pengunggah,
         to_char(v.created_at at time zone 'Asia/Jakarta', 'DD-MM-YYYY') as tgl
  from public.dokumen_versi v join public.dokumen d on d.id = v.dokumen_id
  join public.kegiatan k on k.id = d.kegiatan_id join public.anggota a on a.id = v.diunggah_oleh
  where v.path like 'contoh/%' order by v.id`);

const masuk = await fetch(`${URL_SB}/auth/v1/token?grant_type=password`, {
  method: "POST", headers: { apikey: KUNCI, "Content-Type": "application/json" },
  body: JSON.stringify({ email: "hafidz@orbit.demo", password: "orbit-demo-2026" }),
}).then((r) => r.json());
if (!masuk.access_token) throw new Error("Login akun demo gagal: " + JSON.stringify(masuk));

let baru = 0, ada = 0;
for (const r of rows) {
  const pdf = buatPdf([
    [24, r.nama.toUpperCase()],
    [14, `${r.kegiatan} - Versi ${r.nomor}`],
    [12, `Diunggah ${r.tgl} oleh ${r.pengunggah}`],
    [12, r.catatan ? `Catatan: ${r.catatan}` : "Catatan: -"],
    [12, "Dokumen contoh ORBIT. Isi fiktif, dibuat untuk demo UAS UI/UX."],
  ]);
  const res = await fetch(`${URL_SB}/storage/v1/object/dokumen/${r.path}`, {
    method: "POST",
    headers: { apikey: KUNCI, Authorization: `Bearer ${masuk.access_token}`, "Content-Type": "application/pdf" },
    body: pdf,
  });
  if (res.ok) baru++;
  else if (res.status === 400 || res.status === 409) { const t = await res.text(); if (!/exists|Duplicate/i.test(t)) throw new Error(`${r.path}: ${t}`); ada++; }
  else throw new Error(`${r.path}: HTTP ${res.status} ${await res.text()}`);
  await db.query("update public.dokumen_versi set ukuran = $1 where id = $2", [pdf.length, r.id]);
}
await db.end();
console.log(`${rows.length} versi: ${baru} berkas diunggah, ${ada} sudah ada.`);
