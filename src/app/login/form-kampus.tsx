"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login, type StatusLogin } from "./actions";

const AWAL: StatusLogin = { pesan: "", email: "" };

export function FormKampus({ next }: { next: string }) {
  const [status, aksi] = useActionState(login, AWAL);

  return (
    <form action={aksi} className="flex w-full flex-col gap-3">
      <input type="hidden" name="next" value={next} />
      <label className="flex flex-col gap-1.5">
        <span className="text-caption text-ink">Email kampus</span>
        <input name="email" type="email" required autoComplete="username" defaultValue={status.email}
          placeholder="nama@kampus.ac.id" className="masukan" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-caption text-ink">Kata sandi</span>
        <input name="password" type="password" required autoComplete="current-password" className="masukan" />
      </label>
      {status.pesan && (
        <p role="alert" className="rounded-kartu bg-danger px-4 py-2 text-caption text-ink">{status.pesan}</p>
      )}
      <TombolMasuk />
      <Link href="/login" className="tombol w-full border border-ink bg-white md:border-0 md:bg-neutral">
        Kembali
      </Link>
      <p className="text-caption text-muted md:text-center md:text-ink">
        Akun demo untuk penguji: salsa@orbit.demo · kata sandi orbit-demo-2026
      </p>
    </form>
  );
}

function TombolMasuk() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="tombol w-full bg-brand md:bg-ink md:text-white">
      {pending ? "Memproses…" : "Masuk"}
    </button>
  );
}
