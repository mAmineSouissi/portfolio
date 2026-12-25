import type { Experience, Project } from "./data";

/** French prose for data.ts, keyed by project title / company. Anything missing falls back to English. */

export const projectsFr: Record<string, Pick<Project, "category" | "summary" | "description">> = {
  "K-Trait Connect Hub": {
    category: "SaaS B2B",
    summary: "SaaS B2B multi-tenant pour le BTP, avec des tableaux de bord par rôle.",
    description:
      "Une plateforme B2B avec gestion fine des rôles et des permissions, flux de facturation et de dépenses, gestion de projets et reporting. Chat en temps réel et partage de documents via Supabase Realtime.",
  },
  MoveUp: {
    category: "Projet universitaire",
    summary: "Plateforme de déménagement tunisienne : une demande, des déménageurs vérifiés, un suivi du devis à la remise des clés.",
    description:
      "Le client envoie une demande structurée, compare les devis de déménageurs vérifiés et suit son déménagement en direct ; les déménageurs chiffrent et signalent l'avancement ; l'équipe gère un back-office pour la validation, les litiges et les affectations. Auth JWT avec refresh tokens rotatifs, réclamations assistées par IA, suivi en direct sur carte, bilingue EN/FR. Projet d'équipe à ESPRIT : j'ai mené le développement (75 commits sur 128).",
  },
  Reborn: {
    category: "Marketplace",
    summary: "Marketplace freelance façon Upwork, web et mobile.",
    description:
      "API REST complète en NestJS, application mobile React Native et back-office Next.js. Authentification, paiements, gestion de fichiers et messagerie en temps réel avec Socket.IO.",
  },
  Instanct: {
    category: "App sociale",
    summary: "Plateforme sociale mobile avec chat en temps réel et cartes.",
    description:
      "Backend NestJS, application mobile React Native et tableau de bord admin Next.js. Authentification, messagerie en temps réel, notifications push et fonctionnalités de géolocalisation.",
  },
  "Pink Lemon": {
    category: "Catalogue d'artiste",
    summary: "Site catalogue des coussins, lampes et tableaux faits main d'une créatrice tunisienne.",
    description:
      "Un catalogue, pas une boutique : on parcourt les collections (Scalamandré, Zebra, Serenata, Nighttime Glow), on découvre l'artiste et on lui écrit pour commander ou demander une pièce sur mesure. Animations au scroll partout avec GSAP ScrollTrigger.",
  },
  Zomra: {
    category: "Lancement de marque",
    summary: "Site de lancement et lookbook pour la première collection d'une marque de vêtements.",
    description:
      "Site de la marque Zomra (زمرة, en arabe un cercle de personnes sous un même signe). Les neuf diamants de la couronne se rassemblent au scroll, avec un lookbook, l'histoire du nom et un aperçu des Drops 01 et 02. GSAP ScrollTrigger avec le smooth scroll de Lenis.",
  },
  IDOLS: {
    category: "Plateforme créateurs",
    summary: "Plateforme pour créateurs avec des animations de scroll avancées.",
    description:
      "Une plateforme pour créateurs et marques, construite avec des animations avancées GSAP et Framer Motion. Composants réutilisables et entièrement responsive.",
  },
  Nektar: {
    category: "Landing page · café-restaurant",
    summary: "Landing page racontée au scroll pour un café-restaurant, en français et en anglais.",
    description:
      "Une landing page qui vous fait entrer : la devanture, les portes qui s'ouvrent sur le bar, puis une journée au café, du café du matin à la communauté du soir. Scroll fluide et scènes pilotées par le scroll, avec menu, réservation et bascule FR/EN.",
  },
  Kibo: {
    category: "Site d'agence",
    summary: "Site vitrine d'agence animé en 3D avec React Three Fiber.",
    description:
      "Refonte complète du site d'une agence marketing, avec des visuels 3D, des animations GSAP fluides et des scènes React Three Fiber.",
  },
  "AI Lead Agent": {
    category: "Automatisation IA",
    summary: "Qualification de leads par IA sur plusieurs canaux : web, WhatsApp, Instagram.",
    description:
      "Agent IA qui qualifie les leads venant du web, de WhatsApp et d'Instagram avec Claude AI pour l'analyse sémantique, le scoring et des réponses personnalisées. Prise de rendez-vous, notifications et synchronisation CRM automatisées.",
  },
  RentSys: {
    category: "Système de gestion",
    summary: "Gestion de location de voitures avec Payload CMS et tests.",
    description:
      "Système de gestion de véhicules avec back-office admin, paiements et recherche avancée. Construit avec Payload CMS, testé avec Vitest et Playwright.",
  },
  "XAU/USD Bot": {
    category: "Bot de trading",
    summary: "Bot de trading automatique sur l'or avec une stratégie MACD.",
    description:
      "Bot de trading automatique sur l'or (XAU/USD) sous MetaTrader 5, basé sur une stratégie MACD avec price action et gestion du risque.",
  },
};

export const experienceFr: Record<string, Pick<Experience, "role" | "period" | "description">> = {
  Maisonduweb: {
    role: "Stagiaire ingénieur logiciel front-end",
    period: "juil. 2026 à sept. 2026",
    description:
      "Développement de fonctionnalités sur une app Angular 21 avec composants standalone, signals et RxJS. Mise en place de l'authentification, des guards, des appels API et d'une gestion centralisée des erreurs. Intégration de l'i18n avec Transloco et d'une PWA via Angular Service Worker. Tests unitaires et e2e avec Vitest et Playwright.",
  },
  "Halo Groupe": {
    role: "Développeur full-stack",
    period: "janv. 2026 à févr. 2026",
    description:
      "Création d'un agent IA qui qualifie automatiquement les leads venant du web, de WhatsApp et d'Instagram. Intégration de Claude AI pour l'analyse, le scoring et la génération de réponses personnalisées. Automatisation de la prise de rendez-vous, des notifications et de la synchronisation CRM.",
  },
  "Zedney Creative": {
    role: "Stagiaire ingénieur logiciel front-end",
    period: "juin 2025 à juil. 2025",
    description:
      "Contribution à une plateforme de facturation et de gestion d'entreprise en production (React + TypeScript). Refactorisation du front-end en composants réutilisables, diagnostic et correction de bugs en production, et travail sur la cohérence des contrats d'API.",
  },
  "WiseVision AI Technologies": {
    role: "Stagiaire développeur front-end",
    period: "juil. 2024 à août 2024",
    description:
      "Développement d'une interface React/Vite pour une plateforme d'analyse retail basée sur l'IA. Création d'un tableau de bord admin complet, avec heatmaps, analytics, parcours QR code et suivi des stocks. Intégration des API REST et gestion de l'état côté client.",
  },
  "Les Ciments de Bizerte": {
    role: "Stagiaire développeur Symfony",
    period: "juil. 2023 à août 2023",
    description:
      "Développement d'une application web de gestion de stock en Symfony/PHP, qui a amélioré la précision de l'inventaire d'environ 25 %. Travail avec l'équipe logistique pour digitaliser les processus métier.",
  },
};
