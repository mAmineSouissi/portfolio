"use client";

import { createStore, useStore } from "./store";
import type { Experience, Project } from "./data";
import { experienceFr, projectsFr } from "./data.fr";

export type Lang = "en" | "fr";

export const langStore = createStore<Lang>("en");

/** Pick the string for the current language. Outside React (toasts, command handlers) this reads the store directly. */
export const tr = (en: string, fr: string) => (langStore.get() === "fr" ? fr : en);

/** Same as tr, but subscribes the component so it re-renders when the language changes. */
export function useT() {
  useStore(langStore);
  return tr;
}

export function setLang(lang: Lang) {
  langStore.set(lang);
  document.documentElement.lang = lang;
  localStorage.setItem("lang", lang);
}

/** Saved choice first, then the browser's language. */
export function initLang() {
  const saved = localStorage.getItem("lang");
  const lang: Lang = saved === "fr" || saved === "en" ? saved : navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
  langStore.set(lang);
  document.documentElement.lang = lang;
}

/** Project and job prose in the current language; titles, dates and tech stay as written in data.ts. */
export function useLocalized() {
  const fr = useStore(langStore) === "fr";
  return {
    project: (p: Project): Project => (fr && projectsFr[p.title] ? { ...p, ...projectsFr[p.title] } : p),
    job: (j: Experience): Experience => (fr && experienceFr[j.company] ? { ...j, ...experienceFr[j.company] } : j),
  };
}
