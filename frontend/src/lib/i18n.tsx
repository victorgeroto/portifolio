import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { L, Lang } from "./types";

const UI = {
  pt: {
    resume: "Currículo",
    theme: "Alternar tema",
    themeDark: "Escuro",
    themeLight: "Claro",
    language: "Idioma",
    menu: "Abrir menu",
    close: "Fechar",
    explorer: "Explorer",
    social: "Redes",
    about: "Sobre",
    approach: "Como eu trabalho",
    approachNav: "Abordagem",
    metrics: "em números",
    architecture: "Arquitetura",
    integrations: "Integrações",
    headlineA: "Full stack,",
    headlineB: "arquitetura e cloud.",
    projects: "Projetos",
    showroom: "Visualização 360°",
    showroomNav: "360°",
    showroomIntro: "Escolha um projeto e veja como ele é usado: no computador, à mesa, ou no celular, na mão. Arraste para girar em 360°.",
    modeMobile: "Mobile",
    modeDesktop: "Site",
    viewAs: "Ver como",
    step: "Etapa",
    prevStep: "Etapa anterior",
    nextStep: "Próxima etapa",
    dragHint: "Arraste para girar 360°",
    autoRotate: "Girar sozinho",
    resetView: "Centralizar",
    zoomIn: "Aproximar",
    zoomOut: "Afastar",
    loading3d: "Carregando cena 3D…",
    openCapture: "Abrir captura",
    experience: "Experiência",
    stack: "Stack",
    education: "Formação",
    certifications: "Certificações",
    github: "GitHub",
    contact: "Contato",
    hello: "olá, eu sou o",
    headline: "Full stack, arquitetura e cloud.",
    headlineSub:
      "Desenvolvedor full stack em Sorocaba. Na T4E Group, desenvolvo aplicações web de ponta a ponta: interfaces em Next.js, APIs em Django e Spring Boot, PostgreSQL com arquitetura multi-tenant e integrações com IA, pagamentos e serviços externos. Na iniciação científica do SENAI, comparo três organizações internas da mesma aplicação monolítica (módulo único, camadas e Clean Architecture), medindo desempenho, escalabilidade, acoplamento e esforço de mudança.",
    seeProjects: "Ver projetos",
    copyEmail: "Copiar e-mail",
    copied: "E-mail copiado!",
    hlNow: "Agora",
    hlResearch: "Pesquisa",
    hlDegree: "Formação",
    hlCloud: "Cloud",
    openDetails: "Ver detalhes",
    private: "Código privado",
    repo: "Repositório",
    present: "Atual",
    languages: "Idiomas",
    badge: "Ver badge",
    githubNote: "Atualizado ao vivo pela API do GitHub",
    githubError: "Não foi possível carregar os dados do GitHub agora.",
    repos: "repositórios",
    followers: "seguidores",
    topLangs: "Linguagens nos repositórios recentes",
    seeAll: "Ver perfil completo",
    contactTitle: "Bora conversar?",
    contactText:
      "Estou aberto a oportunidades e a boas conversas sobre desenvolvimento full stack, arquitetura de software e computação em nuvem.",
    contactEmailLabel: "Seu e-mail",
    contactMessageLabel: "Sua mensagem",
    contactSend: "Enviar mensagem",
    contactHint: "Ctrl + Enter ou o ícone para enviar",
    contactMessage: "Olá, Victor! Vi seu portfólio e gostaria de conversar com você.",
    palette: "Digite um comando ou seção…",
    paletteHint: "Ctrl K",
    paletteEmpty: "Nada encontrado.",
    cmdGo: "Ir para",
    cmdOpen: "Abrir",
    cmdToggleTheme: "Alternar tema claro/escuro",
    cmdToggleLang: "Switch to English",
    cmdCopyEmail: "Copiar e-mail",
    cmdResume: "Baixar currículo",
  },
  en: {
    resume: "Resume",
    theme: "Toggle theme",
    themeDark: "Dark",
    themeLight: "Light",
    language: "Language",
    menu: "Open menu",
    close: "Close",
    explorer: "Explorer",
    social: "Social",
    about: "About",
    approach: "How I work",
    approachNav: "Approach",
    metrics: "by the numbers",
    architecture: "Architecture",
    integrations: "Integrations",
    headlineA: "Full stack,",
    headlineB: "architecture and cloud.",
    projects: "Projects",
    showroom: "360° view",
    showroomNav: "360°",
    showroomIntro: "Pick a project and see how it is used: on a computer, at the desk, or on a phone, in hand. Drag to rotate 360°.",
    modeMobile: "Mobile",
    modeDesktop: "Website",
    viewAs: "View as",
    step: "Step",
    prevStep: "Previous step",
    nextStep: "Next step",
    dragHint: "Drag to rotate 360°",
    autoRotate: "Auto-rotate",
    resetView: "Recenter",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    loading3d: "Loading 3D scene…",
    openCapture: "Open capture",
    experience: "Experience",
    stack: "Stack",
    education: "Education",
    certifications: "Certifications",
    github: "GitHub",
    contact: "Contact",
    hello: "hi, I am",
    headline: "Full stack, architecture and cloud.",
    headlineSub:
      "Full stack developer based in Sorocaba, Brazil. At T4E Group I build web applications end to end: Next.js front ends, Django and Spring Boot APIs, multi-tenant PostgreSQL and integrations with AI, payments and external services. In my undergraduate research at SENAI, I compare three internal organizations of the same monolithic app (single module, layered and Clean Architecture), measuring performance, scalability, coupling and change effort.",
    seeProjects: "See projects",
    copyEmail: "Copy email",
    copied: "Email copied!",
    hlNow: "Now",
    hlResearch: "Research",
    hlDegree: "Degree",
    hlCloud: "Cloud",
    openDetails: "View details",
    private: "Private code",
    repo: "Repository",
    present: "Present",
    languages: "Languages",
    badge: "View badge",
    githubNote: "Live from the GitHub API",
    githubError: "Could not load GitHub data right now.",
    repos: "repositories",
    followers: "followers",
    topLangs: "Languages across recent repositories",
    seeAll: "See full profile",
    contactTitle: "Let's talk?",
    contactText:
      "I am open to opportunities and good conversations about full stack development, software architecture and cloud.",
    contactEmailLabel: "Your email",
    contactMessageLabel: "Your message",
    contactSend: "Send message",
    contactHint: "Ctrl + Enter or the icon to send",
    contactMessage: "Hi, Victor! I saw your portfolio and would like to talk with you.",
    palette: "Type a command or section…",
    paletteHint: "Ctrl K",
    paletteEmpty: "Nothing found.",
    cmdGo: "Go to",
    cmdOpen: "Open",
    cmdToggleTheme: "Toggle light/dark theme",
    cmdToggleLang: "Mudar para português",
    cmdCopyEmail: "Copy email",
    cmdResume: "Download resume",
  },
} as const;

export type UIKey = keyof (typeof UI)["pt"];

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: UIKey) => string;
  /** Resolve um campo `{ pt, en }` (ou devolve o valor como está). */
  l: <T>(value: T | L<T>) => T;
}

const I18nContext = createContext<I18n | null>(null);

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* storage indisponível */
  }
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "pt";
}

function isLocalized<T>(value: unknown): value is L<T> {
  return typeof value === "object" && value !== null && "pt" in value && "en" in value;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      /* storage indisponível */
    }
  };

  const value: I18n = {
    lang,
    setLang,
    t: (key) => UI[lang][key],
    l: <T,>(value: T | L<T>) => (isLocalized<T>(value) ? value[lang] : value),
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n precisa estar dentro de <I18nProvider>");
  return ctx;
}
