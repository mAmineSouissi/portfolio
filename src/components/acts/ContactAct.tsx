"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { experience, files, profile, projects } from "@/lib/data";
import { mergedStore, openPeek, toast, walletOpenStore, resumeOpenStore } from "@/lib/store";
import { TOKENS, huntStore } from "@/lib/tokens";
import Window from "@/components/surface/Window";
import { tr, useT } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/gsap";
import { scrollToId } from "@/lib/scroll";

type Out = { cmd: string; body: ReactNode };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const COMMANDS = ["help", "hire", "email", "resume", "cv", "ls", "open <project>", "whoami", "tokens", "github", "linkedin", "clear"];

function mail(role?: string) {
  const subject = role ? tr(`Role: ${role}`, `Poste : ${role}`) : tr("Hello Amine", "Bonjour Amine");
  window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}`;
}

function run(raw: string): ReactNode | "clear" {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ");
  switch ((cmd || "").toLowerCase()) {
    case "":
      return null;
    case "help":
      return (
        <span className="t-com">
          {tr("commands", "commandes")}: {COMMANDS.join(" · ")}
        </span>
      );
    case "hire": {
      const role = arg.match(/--role\s+(.+)/)?.[1] ?? (arg || undefined);
      mergedStore.set(true);
      toast(tr("Merged hire/you into main. Opening your email.", "hire/you fusionné dans main. Ouverture de votre messagerie."));
      mail(role ? tr(`${role} developer`, `Développeur ${role}`) : undefined);
      return <span className="t-str">✓ {tr("merged hire/you into main. composing an email to", "hire/you fusionné dans main. rédaction d'un e-mail à")} {profile.email}</span>;
    }
    case "email":
    case "mail":
      mergedStore.set(true);
      mail();
      return <span className="t-str">✓ {tr("composing an email to", "rédaction d'un e-mail à")} {profile.email}</span>;
    case "resume":
    case "open-resume":
      resumeOpenStore.set(true);
      return <span className="t-str">✓ {tr("opened resume.pdf (scroll inside, download from its bar)", "resume.pdf ouvert (scrollez dedans, téléchargez depuis sa barre)")}</span>;
    case "cv": {
      const a = Object.assign(document.createElement("a"), { href: profile.resumeUrl, download: "Mohamed-Amine-Souissi-CV.pdf" });
      a.click();
      return <span className="t-str">✓ {tr("downloading resume.pdf", "téléchargement de resume.pdf")}</span>;
    }
    case "ls":
      return (
        <span>
          {projects.map((p) => (
            <span key={p.title} className="mr-4 inline-block">
              <span className={p.liveUrl ? "t-str" : "t-fn"}>{slug(p.title)}</span>
            </span>
          ))}
          <span className="block t-com">{tr("// open <name> to see one. green = live", "// open <nom> pour en voir un. vert = en ligne")}</span>
        </span>
      );
    case "open": {
      const p = projects.find((x) => slug(x.title).startsWith(slug(arg)) && arg);
      if (!p) return <span className="t-key">{tr("no project matches", "aucun projet ne correspond à")} &quot;{arg}&quot;. {tr("try ls", "essayez ls")}</span>;
      openPeek(p.title);
      return <span className="t-str">✓ {tr("opened", "ouvert :")} projects/{slug(p.title)}</span>;
    }
    case "whoami":
      return (
        <span>
          {profile.name} · {tr(profile.role, "Développeur full-stack")} · {tr(profile.location, "Tunisie")} · {experience.length} {tr("roles since 2023 · open to full-time roles", "postes depuis 2023 · ouvert au CDI")}
        </span>
      );
    case "tokens": {
      const { found } = huntStore.get();
      if (found.length === TOKENS.length) walletOpenStore.set(true);
      return (
        <span>
          {found.length}/{TOKENS.length} {tr("tokens mined", "jetons minés")}
          {found.length === TOKENS.length ? tr(". opening your wallet", ". ouverture de votre wallet") : tr(". the explorer has hints", ". l'explorateur a des indices")}
        </span>
      );
    }
    case "github":
    case "linkedin": {
      const s = profile.socials.find((x) => x.platform.toLowerCase() === cmd.toLowerCase());
      if (s) window.open(s.url, "_blank", "noopener,noreferrer");
      return <span className="t-str">✓ {tr("opening", "ouverture de")} {s?.url}</span>;
    }
    case "clear":
      return "clear";
    case "sudo":
      return <span className="t-fn">{tr("nice try. ask nicely: hire", "bien essayé. demandez gentiment : hire")}</span>;
    default:
      return <span className="t-key">{tr("command not found", "commande introuvable")}: {cmd}. {tr("try help", "essayez help")}</span>;
  }
}


const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const SCENE_TRAVEL = 1; // scroll spent growing and blurring the picture, in viewport heights; the form follows in normal flow

/** The scene: "LET'S [table] SHIP". The picture grows to fill the stage and blurs, then the brief scrolls up over it like any other content. */
export default function ContactAct() {
  const t = useT();
  const scene = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLParagraphElement>(null);
  const right = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const still = prefersReducedMotion();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const box = scene.current?.getBoundingClientRect();
      const stage = art.current?.parentElement?.getBoundingClientRect();
      if (!box || !stage || !art.current || box.bottom < 0 || box.top > innerHeight) return;
      const q = still ? 1 : clamp(-box.top / (SCENE_TRAVEL * innerHeight));
      const narrow = stage.width < 640;
      // the picture is laid out at "cover" size and scaled down from there
      const cover = Math.max(stage.width, (stage.height * 1600) / 904);
      const s0 = ((narrow ? 0.78 : 0.32) * stage.width) / cover;
      const s = s0 + (1 - s0) * ease(clamp(q / 0.6));
      const blur = clamp((q - 0.55) / 0.3);
      Object.assign(art.current.style, {
        width: `${cover}px`,
        transform: `translate(-50%, -50%) scale(${s.toFixed(4)})`,
        filter: blur ? `blur(${(blur * 10).toFixed(1)}px) brightness(${(1 - blur * 0.4).toFixed(2)})` : "",
      });
      // the words ride the picture's edges, then fade as it takes over
      const halfW = (cover * s) / 2;
      const halfH = (cover * (904 / 1600) * s) / 2;
      const fade = String(1 - clamp((q - 0.3) / 0.15));
      if (left.current && right.current) {
        left.current.style.transform = narrow ? `translate(-50%, calc(-100% - ${halfH + 12}px))` : `translate(calc(-100% - ${halfW + 24}px), -50%)`;
        right.current.style.transform = narrow ? `translate(-50%, ${halfH + 12}px)` : `translate(${halfW + 24}px, -50%)`;
        left.current.style.opacity = right.current.style.opacity = fade;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section data-file="contact" data-sc-act="flow" className="relative">
      <div ref={scene} className="relative">
        <div className="sticky top-0 h-svh pb-[calc(var(--chrome-bottom)+var(--graph-h))] pt-[var(--chrome-top)]">
          <div className="relative h-full overflow-hidden">
            <div ref={art} className="absolute left-1/2 top-1/2 aspect-[1600/904] w-full overflow-hidden rounded-[6px] will-change-transform">
              <Image
                src="/meet.jpg"
                alt={t(
                  "Illustration: Amine at a table with a laptop and two coffees, gesturing to the empty chair across from him",
                  "Illustration : Amine à une table avec un ordinateur et deux cafés, qui désigne la chaise vide en face de lui"
                )}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            <p ref={left} aria-hidden className="headline pointer-events-none absolute left-1/2 top-1/2 whitespace-nowrap text-[clamp(2.2rem,5vw,5rem)] text-[var(--sc-ink)]">
              {t("LET'S", "PARLONS")}
            </p>
            <p ref={right} aria-hidden className="headline pointer-events-none absolute left-1/2 top-1/2 whitespace-nowrap text-[clamp(2.2rem,5vw,5rem)] text-[var(--sc-accent)]">
              {t("SHIP", "PROJET")}
            </p>
            <h2 className="sr-only">{t("Let's ship something together", "Parlons de votre projet")}</h2>
          </div>
        </div>
        <div aria-hidden style={{ height: `${SCENE_TRAVEL * 100}svh` }} />
        {/* the brief is ordinary page content scrolling over the pinned picture; every "contact" link lands here */}
        <div id="contact" className="relative z-10 flex min-h-svh items-center justify-center px-3 pb-[calc(var(--chrome-bottom)+var(--graph-h)+1.5rem)] pt-[calc(var(--chrome-top)+1.5rem)]">
          <ContactWindow />
        </div>
      </div>
      <Footer />
    </section>
  );
}

function ContactWindow() {
  const t = useT();
  const [tab, setTab] = useState<"brief" | "terminal">("brief");
  return (
    <Window title="contact.sh" right={<span className="t-com">zsh</span>} className="w-full max-w-2xl">
      <div role="tablist" aria-label={t("Ways to reach me", "Façons de me joindre")} className="mono flex gap-1 border-b border-[var(--sc-hairline)] px-3 pt-2 text-[0.8rem]">
        {(["brief", "terminal"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={tab === v}
            onClick={() => setTab(v)}
            className={`relative rounded-t-[var(--sc-r-sm)] px-3 py-2 ${tab === v ? "bg-[var(--surface-2)] text-[var(--sc-ink)]" : "text-[var(--sc-ink-soft)] hover:text-[var(--sc-ink)]"}`}
          >
            {tab === v && <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-[var(--sc-accent)]" />}
            {v === "brief" ? "new-project.md" : t("terminal", "terminal")}
          </button>
        ))}
      </div>
      {tab === "brief" ? <Brief /> : <Terminal />}
    </Window>
  );
}

const KINDS = [
  { en: "Website", fr: "Site web" },
  { en: "Web app / SaaS", fr: "App web / SaaS" },
  { en: "Mobile app", fr: "App mobile" },
  { en: "Full-time role", fr: "CDI" },
];
const WHEN = [
  { en: "As soon as possible", fr: "Dès que possible" },
  { en: "In 1 to 3 months", fr: "Dans 1 à 3 mois" },
  { en: "Just exploring", fr: "Je me renseigne" },
];

function Chips({ label, items, value, onChange }: { label: string; items: { en: string; fr: string }[]; value: number; onChange: (i: number) => void }) {
  const t = useT();
  return (
    <fieldset>
      <legend className="label mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((k, i) => (
          <button key={k.en} type="button" aria-pressed={value === i} onClick={() => onChange(i)} className="tech-pill !px-3 !text-[0.85rem]">
            {t(k.en, k.fr)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** A short brief that opens the visitor's own mail app, already written. No backend, nothing stored. */
function Brief() {
  const t = useT();
  const [name, setName] = useState("");
  const [kind, setKind] = useState(1);
  const [when, setWhen] = useState(0);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const what = t(KINDS[kind].en, KINDS[kind].fr);
    const subject = `${what} · ${name.trim()}`;
    const body = [msg.trim(), "", `${t("Type", "Type")}: ${what}`, `${t("Timing", "Délai")}: ${t(WHEN[when].en, WHEN[when].fr)}`, "", `— ${name.trim()}`].join("\n");
    mergedStore.set(true);
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={send} className="grid gap-5 p-5 sm:p-6">
      <p className="t-com mono text-[0.85rem]">{t("# tell me what you're building. I reply within a day.", "# dites-moi ce que vous construisez. Je réponds sous 24 h.")}</p>
      <Chips label={t("What do you need?", "Quel est votre besoin ?")} items={KINDS} value={kind} onChange={setKind} />
      <label className="grid gap-2">
        <span className="label">{t("Your name", "Votre nom")}</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="field" />
      </label>
      <label className="grid gap-2">
        <span className="label">{t("The project, in a few lines", "Le projet, en quelques lignes")}</span>
        <textarea
          required
          rows={3}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder={t("What it is, who it's for, what's already done…", "Ce que c'est, pour qui, ce qui existe déjà…")}
          className="field resize-y"
        />
      </label>
      <Chips label={t("When?", "Quand ?")} items={WHEN} value={when} onChange={setWhen} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn--primary">
          {t("Send the brief", "Envoyer le brief")} ↗
        </button>
        <p className="text-[0.85rem] text-[var(--sc-ink-soft)]" aria-live="polite">
          {sent
            ? t(`Your mail app should open. If not, write to ${profile.email}.`, `Votre messagerie devrait s'ouvrir. Sinon, écrivez à ${profile.email}.`)
            : t("Opens your mail app with this filled in.", "Ouvre votre messagerie avec ce brief déjà rempli.")}
        </p>
      </div>
    </form>
  );
}

function Terminal() {
  const t = useT();
  const [value, setValue] = useState("");
  const [out, setOut] = useState<Out[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const submit = (raw: string) => {
    const res = run(raw);
    if (res === "clear") setOut([]);
    else setOut((o) => [...o.slice(-5), { cmd: raw, body: res }]);
    setValue("");
  };

  return (
    <>
      <div className="code px-4 py-5 text-[0.9rem] sm:px-6" onClick={() => input.current?.focus()}>
        <p className="t-com"># {profile.name}, {t("open to full-stack and mobile roles", "ouvert aux postes full-stack et mobile")}</p>
        <p className="t-com"># {t("try", "essayez")}: hire --role mobile · cv · ls · help</p>
        <ul className="mt-3 space-y-2" aria-live="polite">
          {out.map((o, i) => (
            <li key={i}>
              <p>
                <span className="text-[var(--sc-accent)]">~ $</span> {o.cmd}
              </p>
              {o.body && <p className="text-[var(--sc-ink)]">{o.body}</p>}
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <label htmlFor="cmd" className="text-[var(--sc-accent)]">
            ~ $
          </label>
          <input
            id="cmd"
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-label={t("Command. Type help for the list.", "Commande. Tapez help pour la liste.")}
            placeholder="hire --role mobile"
            className="min-w-0 flex-1 bg-transparent py-1 text-[var(--sc-ink)] outline-none placeholder:text-[var(--syn-com)]"
          />
        </form>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-[var(--sc-hairline)] px-4 py-3 sm:px-6">
        {["hire", "cv", "ls"].map((c) => (
          <button key={c} type="button" onClick={() => submit(c)} className="tech-pill">
            {c}
          </button>
        ))}
      </div>
    </>
  );
}

const SERVICES = [
  { en: "Web apps & SaaS", fr: "Apps web & SaaS", stack: "Next.js · React" },
  { en: "Mobile apps", fr: "Apps mobiles", stack: "React Native" },
  { en: "APIs & real-time", fr: "API & temps réel", stack: "NestJS · Socket.IO" },
  { en: "Sites with motion", fr: "Sites animés", stack: "GSAP · Three.js" },
];

/** The closing card: what I build, where to go, how to reach me. */
function Footer() {
  const t = useT();
  const links = [
    ...profile.socials.filter((s) => s.platform !== "Email").map((s) => ({ label: s.platform, href: s.url })),
    { label: profile.email, href: `mailto:${profile.email}` },
  ];
  return (
    <footer className="pb-[calc(var(--chrome-bottom)+var(--graph-h))]">
      <div className="@container w-full overflow-hidden border-t border-[var(--sc-hairline)] bg-[var(--sc-surface)] px-6 pt-10 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-[22ch] text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">
            {t("Your full-stack partner, from the API to the last animation.", "Votre partenaire full-stack, de l'API à la dernière animation.")}
          </p>
          <a href={`mailto:${profile.email}`} onClick={() => mergedStore.set(true)} className="btn btn--primary self-start !px-7 !text-lg">
            {t("Start a project", "Lancer un projet")} ↗
          </a>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          <div>
            <p className="label mb-3">{t("What I build", "Ce que je construis")}</p>
            <ul className="space-y-2">
              {SERVICES.map((s) => (
                <li key={s.en}>
                  {t(s.en, s.fr)} <span className="mono text-[0.78rem] text-[var(--sc-ink-soft)]">{s.stack}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-3">{t("Explore", "Explorer")}</p>
            <ul className="space-y-2">
              {files.map((f) => (
                <li key={f.id}>
                  <a
                    href={`#${f.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(f.id);
                    }}
                    className="mono text-[0.88rem] text-[var(--sc-ink-soft)] hover:text-[var(--sc-ink)]"
                  >
                    {f.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-3">{t("Say hello", "Dites bonjour")}</p>
            <ul className="flex flex-wrap gap-2">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="tech-pill !px-3 !text-[0.82rem]">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={profile.resumeUrl} onClick={(e) => { e.preventDefault(); resumeOpenStore.set(true); }} className="tech-pill !px-3 !text-[0.82rem]">
                  resume.pdf
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mono mt-10 flex flex-wrap justify-between gap-2 text-[0.78rem] text-[var(--sc-ink-soft)]">
          <span>© 2026 {profile.name}</span>
          <span>{t("Built with Next.js · Tunisia", "Fait avec Next.js · Tunisie")}</span>
        </p>
        <p aria-hidden className="headline mt-4 pb-6 select-none text-center whitespace-nowrap text-[19.2cqw] leading-none text-[var(--sc-ink)]">
          SOUISSI
        </p>
      </div>
    </footer>
  );
}
