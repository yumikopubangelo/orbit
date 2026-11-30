"use client";

import { useSyncExternalStore } from "react";

const KUNCI_TEMA = "orbit-tema";
const EVENT_TEMA = "orbit-tema-ubah";

function langgananTema(cb: () => void) {
  window.addEventListener(EVENT_TEMA, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT_TEMA, cb);
    window.removeEventListener("storage", cb);
  };
}

function bacaTemaGelap(): boolean {
  return document.documentElement.classList.contains("dark");
}

function bacaServer(): boolean {
  return false;
}

export function TombolTema({
  varian = "bar",
  ukuran = "size-10",
}: {
  varian?: "bar" | "halaman";
  ukuran?: string;
}) {
  const gelap = useSyncExternalStore(langgananTema, bacaTemaGelap, bacaServer);

  function gantiTema() {
    const jadiGelap = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", jadiGelap);
    try {
      localStorage.setItem(KUNCI_TEMA, jadiGelap ? "gelap" : "terang");
    } catch {
      // Abaikan bila penyimpanan lokal dibatasi peramban
    }
    window.dispatchEvent(new Event(EVENT_TEMA));
  }

  const label = gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  if (varian === "halaman") {
    return (
      <button
        type="button"
        onClick={gantiTema}
        aria-label={label}
        title={label}
        className="inline-flex cursor-pointer items-center gap-2 rounded-kartu border border-subtle bg-card px-4 py-2 text-caption font-semibold text-ink shadow-xs transition-colors hover:bg-surface">
        {gelap ? <IkonMatahari ukuran={18} /> : <IkonBulan ukuran={18} />}
        <span>{gelap ? "Mode Terang" : "Mode Gelap"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={gantiTema}
      aria-label={label}
      title={label}
      className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/20 ${ukuran}`}>
      {gelap ? <IkonMatahari ukuran={20} /> : <IkonBulan ukuran={20} />}
    </button>
  );
}

function IkonBulan({ ukuran }: { ukuran: number }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function IkonMatahari({ ukuran }: { ukuran: number }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
    </svg>
  );
}
