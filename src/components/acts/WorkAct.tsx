"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { projects, type Project } from "@/lib/data";
import { openPeek } from "@/lib/store";
import { prefersReducedMotion } from "@/lib/gsap";
import { useLocalized, useT } from "@/lib/i18n";
import TechList from "@/components/ui/TechList";

const live = projects.filter((p) => p.liveUrl && p.image);
const shipped = live.filter((p) => p.status === "live").length; // in-progress previews get a monitor but not the "in production" count
const others = projects.filter((p) => !live.includes(p));
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v); // smoothstep: slow start, so the tab is seen before it grows
// the monitor's width: as wide as the column allows while it and its caption still fit the viewport
const SCREEN_W = "w-[min(100%,calc((100svh-var(--chrome-top)-var(--chrome-bottom)-var(--graph-h)-13rem)*16/9))]";

/**
 * work.tsx: the tab grows into a full window (the handoff), then every live project
 * gets its own curved monitor that tilts in, holds, and tilts away as you scroll.
 */
export default function WorkAct() {
  const t = useT();
  const intro = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const screens = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const still = prefersReducedMotion();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = innerHeight;

      // A: tab → window. The frame's box grows from a tab-sized pill at the centre out to the full stage.
      const ib = intro.current?.getBoundingClientRect();
      const stage = frame.current?.parentElement?.getBoundingClientRect();
      if (ib && stage && frame.current && ib.bottom > 0 && ib.top < vh) {
        const q = still ? 1 : ease(clamp(-ib.top / ((ib.height - vh) * 0.8)));
        const x = ((stage.width - 150) / 2) * (1 - q);
        const y = ((stage.height - 38) / 2) * (1 - q);
        Object.assign(frame.current.style, { inset: `${y}px ${x}px`, borderRadius: `${10 * (1 - q)}px`, borderColor: q > 0.98 ? "transparent" : "" });
        if (chip.current) chip.current.style.opacity = String(1 - clamp(q * 4));
        if (copy.current) copy.current.style.opacity = String(clamp((q - 0.55) / 0.35));
      }

      // B: each monitor tilts in, holds, then tilts away.
      screens.current.forEach((li) => {
        if (!li) return;
        const r = li.getBoundingClientRect();
        const monitor = li.querySelector<HTMLElement>("[data-monitor]");
        if (!monitor || still || r.bottom < 0 || r.top > vh) return;
        const enter = clamp(r.top / vh);
        const leave = clamp((vh - r.bottom) / vh);
        monitor.style.transform = `perspective(1600px) rotateX(${(enter * 16 - leave * 12).toFixed(2)}deg) scale(${(1 - enter * 0.1 - leave * 0.06).toFixed(3)})`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="work" data-file="work" data-sc-act="flow" className="relative">
      {/* A: the handoff */}
      <div ref={intro} className="relative h-[150svh]">
        <div className="sticky top-0 h-svh pb-[calc(var(--chrome-bottom)+var(--graph-h))] pt-[var(--chrome-top)]">
          <div className="relative h-full w-full">
            <div
              ref={frame}
              className="absolute flex flex-col overflow-hidden border border-[color-mix(in_oklab,var(--sc-accent)_55%,transparent)] bg-[var(--sc-surface)]"
              style={{ inset: "45% 45%", borderRadius: 10 }}
            >
              <div className="mono flex h-10 shrink-0 items-center gap-3 border-b border-[var(--sc-hairline)] bg-[var(--surface-2)] px-4 text-[0.8rem] text-[var(--sc-ink-soft)]">
                <span className="dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                <span className="text-[var(--sc-ink)]">work.tsx</span>
                <span className="t-com ml-auto">
                  {shipped} {t("live", "en ligne")}
                </span>
              </div>
              <div ref={copy} className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 sm:px-8" style={{ opacity: 0 }}>
                <p className="mono t-com text-[0.9rem]">{"// work.tsx"}</p>
                <h2 className="headline mt-3 max-w-[16ch] text-[clamp(2.4rem,6vw,5.2rem)]">
                  {t(`${shipped} products, live in production.`, `${shipped} produits, en ligne et en production.`)}
                </h2>
                <p className="mt-5 max-w-[46ch] text-lg text-[var(--sc-ink-soft)]">
                  {t(
                    "Keep scrolling: each one gets its own screen. Open any of them live without leaving the page.",
                    "Continuez à scroller : chacun a son propre écran. Ouvrez-les en direct sans quitter la page."
                  )}
                </p>
              </div>
            </div>
            <div
              ref={chip}
              aria-hidden
              className="mono pointer-events-none absolute left-1/2 top-1/2 flex h-[38px] w-[150px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 text-[0.82rem] text-[var(--sc-ink)]"
            >
              <span className="text-[0.68rem] font-bold text-[var(--syn-key)]">tsx</span> work.tsx
            </div>
          </div>
        </div>
      </div>

      {/* B: one monitor per live project, on the surface the window opened onto */}
      <ol className="bg-[var(--sc-surface)]">
        {live.map((p, i) => (
          <Screen key={p.title} p={p} i={i} refFn={(el) => void (screens.current[i] = el)} />
        ))}
      </ol>

      <div className="act-pad bg-[var(--sc-surface)] !pt-6">
        <div className="mx-auto w-full max-w-6xl">
          <p className="mono t-com text-[0.9rem]">{t("// also in projects/ (private, demo on request)", "// aussi dans projects/ (privés, démo sur demande)")}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((p) => (
              <li key={p.title}>
                <button type="button" onClick={() => openPeek(p.title)} className="tech-pill !px-3 !text-[0.85rem]">
                  {p.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Screen({ p: raw, i, refFn }: { p: Project; i: number; refFn: (el: HTMLLIElement | null) => void }) {
  const t = useT();
  const p = useLocalized().project(raw);
  const host = new URL(p.liveUrl!).host;

  return (
    <li ref={refFn} className="relative h-[125svh]">
      <div className="sticky top-0 flex h-svh items-center pb-[calc(var(--chrome-bottom)+var(--graph-h)+1rem)] pt-[calc(var(--chrome-top)+1rem)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 sm:px-6">
          <div data-monitor className={`monitor mx-auto will-change-transform ${SCREEN_W}`}>
            <div className="monitor__screen">
              <Image
                src={p.image!}
                alt={t(`Screenshot of ${p.title}, live at ${host}`, `Capture de ${p.title}, en ligne sur ${host}`)}
                fill
                sizes="(max-width: 1024px) 100vw, 1100px"
                className="object-cover object-top"
              />
              <span className="mono absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--sc-canvas)_75%,transparent)] px-3 py-1 text-[0.72rem] text-[var(--sc-ink)] backdrop-blur-sm">
                <span className="hot-dot" aria-hidden /> {host}
              </span>
            </div>
          </div>
          <div className={`mx-auto flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${SCREEN_W}`}>
            <div className="min-w-0">
              <p className="label">
                {String(i + 1).padStart(2, "0")} / {String(live.length).padStart(2, "0")} · {p.year} · {p.category}
                {p.status === "in-progress" && <span className="ml-2 rounded-full border border-[var(--sc-accent)] px-2 py-0.5 text-[var(--sc-accent)]">{t("in progress", "en cours")}</span>}
              </p>
              <h3 className="headline mt-1 text-[clamp(1.6rem,3vw,2.4rem)]">{p.title}</h3>
              <p className="mt-1 hidden max-w-[60ch] text-[var(--sc-ink-soft)] sm:block">{p.summary}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => openPeek(p.title)} className="btn btn--primary">
                ▶ {t("Try it live", "L'essayer en direct")}
              </button>
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn btn--ghost" aria-label={t(`Open ${host} in a new tab`, `Ouvrir ${host} dans un nouvel onglet`)}>
                ↗
              </a>
            </div>
          </div>
          <div className={`mx-auto hidden md:block ${SCREEN_W}`}>
            <TechList tech={p.tech} />
          </div>
        </div>
      </div>
    </li>
  );
}
