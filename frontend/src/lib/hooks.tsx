import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { UIKey } from "./i18n";
import type { L } from "./types";

/** Seções da página, apresentadas como "arquivos" no explorer lateral. */
export const SECTIONS: { id: string; key: UIKey; navKey?: UIKey; file: L; ext: string }[] = [
  { id: "about", key: "about", file: { pt: "sobre.md", en: "about.md" }, ext: "md" },
  { id: "approach", key: "approach", navKey: "approachNav", file: { pt: "engenharia.md", en: "engineering.md" }, ext: "md" },
  { id: "projects", key: "projects", file: { pt: "projetos.tsx", en: "projects.tsx" }, ext: "tsx" },
  { id: "showroom", key: "showroom", navKey: "showroomNav", file: { pt: "showroom-360.glb", en: "showroom-360.glb" }, ext: "glb" },
  { id: "experience", key: "experience", file: { pt: "experiencia.json", en: "experience.json" }, ext: "json" },
  { id: "stack", key: "stack", file: { pt: "stack.yml", en: "stack.yml" }, ext: "yml" },
  { id: "education", key: "education", file: { pt: "formacao.md", en: "education.md" }, ext: "md" },
  { id: "contact", key: "contact", file: { pt: "contato.txt", en: "contact.txt" }, ext: "txt" },
];

/** Nome com que o currículo é salvo ao baixar. */
export const RESUME_FILE = "Curriculo_Victor_Toledo.pdf";

export const EXT_COLORS: Record<string, string> = {
  md: "#4f9cf9",
  tsx: "#3fd0e0",
  json: "#e8c547",
  yml: "#b58cf5",
  sh: "#4ade80",
  txt: "#9aa39a",
  glb: "#f5a524",
};

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type Theme = "light" | "dark";

export function useTheme() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const read = (): Theme => {
    const forced = document.documentElement.dataset.theme;
    return forced === "light" || forced === "dark" ? forced : media.matches ? "dark" : "light";
  };
  const [theme, setTheme] = useState<Theme>(read);

  useEffect(() => {
    const onChange = () => setTheme(read());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", next === "dark" ? "#030407" : "#ffffff");
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* storage indisponível */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}

/** Índice da seção visível no momento. */
export function useScrollState() {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const probe = window.innerHeight * 0.3;
      let current = -1;
      SECTIONS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = i;
      });
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { active };
}

/* ---------- Toast ---------- */

const ToastContext = createContext<(message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number>(0);

  const show = useCallback((msg: string) => {
    setMessage(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(null), 2200);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`toast mono fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 ${message ? "is-shown" : ""}`}
      >
        {message}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
