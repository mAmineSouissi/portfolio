"use client";

import { useEffect } from "react";
import { initLang, langStore, setLang } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export default function LangToggle() {
  const lang = useStore(langStore);
  useEffect(initLang, []);
  const next = lang === "fr" ? "en" : "fr";

  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}
      lang={next}
      data-lang-toggle
      data-cursor="hover"
      className="mono pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-[var(--sc-hairline-strong)] bg-[var(--sc-surface)] text-[0.7rem] font-bold text-[var(--sc-ink)] transition-colors hover:border-[var(--sc-accent)] hover:text-[var(--sc-accent)]"
    >
      {next.toUpperCase()}
    </button>
  );
}
