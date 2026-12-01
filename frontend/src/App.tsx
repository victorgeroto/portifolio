import { useCallback, useEffect, useState } from "react";
import { fetchPortfolio, localPortfolio } from "@/lib/api";
import { useScrollState, useTheme } from "@/lib/hooks";
import { CommandPalette } from "@/components/CommandPalette";
import { Hero, Metrics } from "@/components/Hero";
import { TopoField } from "@/components/TopoField";
import { About, Approach, Contact, Education, Experience, Projects, Stack } from "@/components/Sections";
import { Showroom } from "@/components/showroom/Showroom";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import type { Portfolio } from "@/lib/types";

export default function App() {
  // Renderiza na hora com o conteúdo embutido e troca pelo da API quando chegar
  const [data, setData] = useState<Portfolio>(localPortfolio);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { active } = useScrollState();

  useEffect(() => {
    const ctrl = new AbortController();
    fetchPortfolio(ctrl.signal).then((d) => !ctrl.signal.aborted && setData(d));
    return () => ctrl.abort();
  }, []);

  // Ctrl/Cmd + K abre a paleta de comandos
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openPalette = useCallback(() => {
    setMenuOpen(false);
    setPaletteOpen(true);
  }, []);

  return (
    <>
      {/* Fundo topográfico em tela cheia, suavizado pelas camadas de conteúdo. */}
      <div className="portfolio-backdrop pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="backdrop-grid absolute inset-0" />
        <TopoField />
        <div className="bg-vignette absolute inset-0" />
      </div>

      <TopBar
        data={data}
        active={active}
        theme={theme}
        onToggleTheme={toggle}
        onOpenPalette={openPalette}
        onMenu={() => setMenuOpen(true)}
      />
      <Sidebar data={data} active={active} open={menuOpen} onClose={closeMenu} onOpenPalette={openPalette} />

      <main className="portfolio-page relative z-10 pt-[4.5rem]">
        <div data-column className="min-h-screen">
          <Hero data={data} />
          <Metrics data={data} />
          <About data={data} />
          <Approach data={data} />
          <Projects data={data} />
          <Showroom />
          <Experience data={data} />
          <Stack data={data} />
          <Education data={data} />
          <div className="band-gray pb-6">
            <Contact data={data} />
          </div>
        </div>
      </main>

      <CommandPalette data={data} open={paletteOpen} onClose={() => setPaletteOpen(false)} onToggleTheme={toggle} />
    </>
  );
}
