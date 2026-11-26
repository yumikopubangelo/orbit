-- =====================================================================
-- 0005_buat_dokumen.sql — membuat dokumen + versi 1 dalam SATU transaksi.
-- Tanpa ini, kalau pencatatan versi gagal sesudah baris dokumen dibuat, akan ada
-- dokumen tanpa berkas (dan anggota tak bisa menghapusnya: tak ada kebijakan DELETE).
-- SECURITY INVOKER: RLS tetap berlaku (dibuat_oleh harus = pemanggil, dst.).
-- =====================================================================
create or replace function public.buat_dokumen(
  p_nama text, p_jenis public.jenis_dokumen, p_kegiatan_id bigint, p_keterangan text, p_folder text,
  p_path text, p_nama_berkas text, p_ukuran bigint, p_tipe_mime text
) returns bigint
language plpgsql set search_path = '' as $$
declare v_id bigint;
begin
  insert into public.dokumen (nama, jenis, kegiatan_id, keterangan, folder, dibuat_oleh)
  values (trim(p_nama), p_jenis, p_kegiatan_id, nullif(trim(p_keterangan), ''), p_folder, (select auth.uid()))
  returning id into v_id;
  perform public.tambah_versi(v_id, p_path, p_nama_berkas, p_ukuran, p_tipe_mime, null);
  return v_id;
end $$;

revoke execute on function public.buat_dokumen(text, public.jenis_dokumen, bigint, text, text, text, text, bigint, text) from public, anon;
grant execute on function public.buat_dokumen(text, public.jenis_dokumen, bigint, text, text, text, text, bigint, text) to authenticated;
