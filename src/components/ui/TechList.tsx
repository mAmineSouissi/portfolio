"use client";

import { techFilterStore, toggleTech, useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

export default function TechList({ tech, size = "sm" }: { tech: readonly string[]; size?: "sm" | "md" }) {
  const active = useStore(techFilterStore);
  const tr = useT();

  return (
    <ul className="flex flex-wrap gap-2" aria-label={tr("Tech stack", "Technologies")}>
      {tech.map((t) => {
        const on = active === t;
        return (
          <li key={t}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => toggleTech(t)}
              title={on ? tr(`Clear ${t} filter`, `Retirer le filtre ${t}`) : tr(`Highlight everything built with ${t}`, `Mettre en avant tout ce qui utilise ${t}`)}
              data-cursor="hover"
              className={`tech-pill ${size === "md" ? "!px-3 !text-[0.85rem]" : ""}`}
            >
              {t}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
