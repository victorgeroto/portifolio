import { useEffect, useState } from "react";
import { SECTIONS, scrollToSection } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Portfolio } from "@/lib/types";
import { MenuIcon, MoonIcon, SearchIcon, SunIcon } from "./Icons";

interface Props {
  data: Portfolio;
  active: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenPalette: () => void;
  onMenu: () => void;
}

/** Barra fixa no topo, alinhada à coluna central: nome, seções, busca, idioma e tema. */
export function TopBar({ data, active, theme, onToggleTheme, onOpenPalette, onMenu }: Props) {
  const { t, lang, setLang } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`topbar fixed inset-x-0 z-30${isScrolled ? " is-scrolled" : ""}`}>
      <div className="mx-auto flex h-full w-full max-w-[96rem] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <a href="#top" className="topbar-brand shrink-0 text-xl font-bold tracking-tight">
          {data.profile.firstName}
          <span className="text-gradient"> {data.profile.lastName}</span>
        </a>

        <nav aria-label="Seções" className="hidden 2xl:block">
          <ul className="mono flex items-center gap-0.5 text-[0.9rem]">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  aria-current={i === active}
                  className={`rounded-lg px-3 py-2.5 transition-colors hover:bg-accent-soft hover:text-foreground ${
                    i === active ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {i === active && <span className="text-accent">#</span>}
                  {t(s.navKey ?? s.key)}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5">
          <button type="button" onClick={onOpenPalette} className="ghost-btn mono rounded-lg" aria-label={t("palette")}>
            <SearchIcon className="size-4" />
            <span className="kbd hidden sm:inline-flex">{t("paletteHint")}</span>
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === "pt" ? "en" : "pt")}
            className="ghost-btn mono rounded-lg"
            aria-label={t("language")}
          >
            {lang === "pt" ? "EN" : "PT"}
          </button>
          <button type="button" onClick={onToggleTheme} className="ghost-btn rounded-lg" aria-label={t("theme")}>
            {theme === "dark" ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          </button>
          <button type="button" onClick={onMenu} className="ghost-btn rounded-lg 2xl:hidden" aria-label={t("menu")}>
            <MenuIcon className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
