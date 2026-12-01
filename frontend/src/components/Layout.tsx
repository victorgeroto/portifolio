import { useEffect, useRef, type ReactNode } from "react";
import { SECTIONS } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { FileGlyph } from "./Sidebar";

/** Revela o conteúdo com fade/blur quando entra na tela. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

interface SectionProps {
  id: string;
  count?: number;
  aside?: ReactNode;
  children: ReactNode;
}

/** Seção com a "aba" do arquivo correspondente acima do título. */
export function Section({ id, count, aside, children }: SectionProps) {
  const { t, l } = useI18n();
  const meta = SECTIONS.find((s) => s.id === id)!;
  const number = SECTIONS.indexOf(meta) + 1;

  return (
    <section id={id} className="portfolio-section scroll-mt-20 py-12 sm:py-16 lg:py-20">
      <div className="section-inner mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line">
          <div>
            <span className="tab-label mono-sm text-muted-foreground">
              <FileGlyph ext={meta.ext} />
              {l(meta.file)}
            </span>
            <h2 className="heading flex items-baseline gap-3 pt-4 pb-4">
              <span className="mono text-accent">{String(number).padStart(2, "0")}.</span>
              {t(meta.key)}
              {count !== undefined && <span className="mono text-muted-foreground">[{count}]</span>}
            </h2>
          </div>
          {aside && <div className="pb-4">{aside}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Converte "[texto](url)" em links, sem precisar de uma lib de markdown. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return m ? (
          <a key={i} href={m[2]} target="_blank" rel="noopener">
            {m[1]}
          </a>
        ) : (
          part
        );
      })}
    </>
  );
}
