"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { projects, type Project } from "@/lib/data";
import { openPeek } from "@/lib/store";
import { prefersReducedMotion } from "@/lib/gsap";
import { useLocalized, useT } from "@/lib/i18n";
import TechList from "@/components/ui/TechList";
import WatchingAvatar from "@/components/ui/WatchingAvatar";

const live = projects.filter((p) => p.liveUrl && p.image);
const shipped = live.filter((p) => p.status === "live").length; // in-progress previews get a monitor but not the "in production" count
const others = projects.filter((p) => !live.includes(p));
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const TILE = 132; // the app-icon tile the window opens from, in px
// the monitor's width: as wide as the column allows while it and its caption still fit the viewport
const SCREEN_W = "w-[min(100%,calc((100svh-var(--chrome-top)-var(--chrome-bottom)-var(--graph-h)-13rem)*16/9))]";

/**
 * work.tsx: the avatar sits in an app-icon tile, the tile opens into the full window
 * (headline + illustration), then every live project
 * gets its own curved monitor that tilts in, holds, and tilts away as you scroll.
 */
export default function WorkAct() {
  const t = useT();
  const screens = useRef<(HTMLLIElement | null)[]>([]);
  const intro = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = prefersReducedMotion();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = innerHeight;

      // A: the opening. Hold on the avatar tile, then the tile grows into the full window.
      const ib = intro.current?.getBoundingClientRect();
      const stage = frame.current?.parentElement?.getBoundingClientRect();
      if (ib && stage && frame.current && ib.bottom > 0 && ib.top < vh) {
        const p = still ? 1 : clamp(-ib.top / ((ib.height - vh) * 0.9));
        const q = ease(clamp((p - 0.18) / 0.62)); // 0–18%: the tile alone; 18–80%: it opens
        const x = ((stage.width - TILE) / 2) * (1 - q);
        const y = ((stage.height - TILE) / 2) * (1 - q);
        Object.assign(frame.current.style, { inset: `${y}px ${x}px`, borderRadius: `${30 * (1 - q) + 2 * q}px`, borderColor: q > 0.98 ? "transparent" : "" });
        // the tile's avatar and caption leave as the window opens
        if (icon.current) icon.current.style.opacity = String(1 - clamp(q * 3));
        if (copy.current) copy.current.style.opacity = String(clamp((q - 0.55) / 0.35)); // fills in while the window is still opening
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
      {/* A: the opening */}
      <div ref={intro} className="relative h-[220svh]">
        <div className="sticky top-0 h-svh pb-[calc(var(--chrome-bottom)+var(--graph-h))] pt-[var(--chrome-top)]">
          <div className="relative h-full w-full">
            <div
              ref={frame}
              className="absolute flex flex-col overflow-hidden border border-[color-mix(in_oklab,var(--sc-accent)_55%,transparent)] bg-[var(--sc-surface)]"
              style={{ inset: `calc(50% - ${TILE / 2}px)`, borderRadius: 30 }}
            >
              <div ref={copy} className="mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-6 overflow-hidden px-5 py-4 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12" style={{ opacity: 0 }}>
                <div>
                  <p className="mono t-com text-[0.9rem]">{"// work.tsx"}</p>
                  <h2 className="headline mt-3 max-w-[16ch] text-[clamp(2.2rem,5.4vw,4.8rem)]">
                    {t(`${shipped} products, live in production.`, `${shipped} produits, en ligne et en production.`)}
                  </h2>
                  <p className="mt-4 max-w-[46ch] text-[var(--sc-ink-soft)] sm:text-lg">
                    {t(
                      "Keep scrolling: each one gets its own screen. Open any of them live without leaving the page.",
                      "Continuez à scroller : chacun a son propre écran. Ouvrez-les en direct sans quitter la page."
                    )}
                  </p>
                </div>
                {/* capped by height so headline + picture always fit the window */}
                <div className="relative mx-auto aspect-[1400/1046] w-full max-w-[min(100%,calc(46svh*1.338))] overflow-hidden rounded-[14px] border border-[var(--sc-hairline)] lg:max-w-[min(100%,calc(60svh*1.338))]">
                  <Image
                    src="/desk.jpg"
                    alt={t(
                      "Illustration: Amine at his desk, coding in front of three monitors showing a website, an online shop and a mobile app",
                      "Illustration : Amine à son bureau, qui code devant trois écrans affichant un site, une boutique en ligne et une app mobile"
                    )}
                    fill
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            {/* the tile's face: the avatar, eyes on the cursor, and the file it opens */}
            <div ref={icon} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <WatchingAvatar size={96} alt="" className="rounded-full bg-[#e8e0d2]" />
              <span className="mono absolute top-[calc(50%+86px)] whitespace-nowrap text-[0.85rem] text-[var(--sc-ink)]">
                <span className="text-[0.7rem] font-bold text-[var(--syn-key)]">tsx</span> work.tsx
              </span>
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
