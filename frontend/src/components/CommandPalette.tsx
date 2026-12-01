import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { RESUME_FILE, SECTIONS, copyText, scrollToSection, useToast } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Portfolio } from "@/lib/types";
import { ArrowUpRight, FileDownIcon, GlobeIcon, MailIcon, MoonIcon, SearchIcon } from "./Icons";
import { FileGlyph } from "./Sidebar";

interface Props {
  data: Portfolio;
  open: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
}

interface Command {
  id: string;
  group: string;
  label: string;
  icon: ReactNode;
  run: () => void;
}

export function CommandPalette({ data, open, onClose, onToggleTheme }: Props) {
  const { t, l, lang, setLang } = useI18n();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { profile } = data;

  const commands = useMemo<Command[]>(() => {
    const nav = SECTIONS.map((s) => ({
      id: `go-${s.id}`,
      group: t("cmdGo"),
      label: `${l(s.file)} — ${t(s.key)}`,
      icon: <FileGlyph ext={s.ext} />,
      run: () => scrollToSection(s.id),
    }));
    // A paleta acompanha os projetos que estão realmente em destaque na página.
    // O JSON mantém o histórico completo, mas ele não deve reaparecer como opção atual.
    const featuredProjects = [
      { slug: "iniciacao-cientifica", name: l({ pt: "Iniciação Científica", en: "Undergraduate Research" }) },
      ...data.projects
        .filter((p) => ["greenagri", "creatorflow"].includes(p.slug))
        .map((p) => ({ slug: p.slug, name: p.name })),
    ];
    const projects = featuredProjects.map((p) => ({
      id: `project-${p.slug}`,
      group: t("projects"),
      label: p.name,
      icon: <span className="inline-flex w-7 justify-center text-accent">◆</span>,
      run: () => {
        scrollToSection("projects");
        window.dispatchEvent(new CustomEvent("open-project", { detail: p.slug }));
      },
    }));
    const actions: Command[] = [
      { id: "theme", group: "Ações", label: t("cmdToggleTheme"), icon: <MoonIcon className="mx-1.5 size-4" />, run: onToggleTheme },
      {
        id: "lang",
        group: "Ações",
        label: t("cmdToggleLang"),
        icon: <GlobeIcon className="mx-1.5 size-4" />,
        run: () => setLang(lang === "pt" ? "en" : "pt"),
      },
      {
        id: "email",
        group: "Ações",
        label: t("cmdCopyEmail"),
        icon: <MailIcon className="mx-1.5 size-4" />,
        run: () => copyText(profile.email).then((ok) => ok && toast(t("copied"))),
      },
      {
        id: "resume",
        group: "Ações",
        label: t("cmdResume"),
        icon: <FileDownIcon className="mx-1.5 size-4" />,
        run: () => {
          const a = document.createElement("a");
          a.href = profile.resume;
          a.download = RESUME_FILE;
          a.click();
        },
      },
    ];
    const links = [
      { id: "gh", label: "GitHub", href: profile.links.github },
      { id: "in", label: "LinkedIn", href: profile.links.linkedin },
    ].map((x) => ({
      id: x.id,
      group: t("cmdOpen"),
      label: x.label,
      icon: <ArrowUpRight className="mx-1.5 size-4" />,
      run: () => window.open(x.href, "_blank", "noopener"),
    }));
    return [...nav, ...projects, ...actions, ...links];
  }, [data, lang, l, t, onToggleTheme, setLang, toast, profile]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q)) : commands;
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    document.querySelector(`[data-cmd-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (!open) return null;

  const run = (cmd: Command | undefined) => {
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(filtered[index]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  let lastGroup = "";

  return (
    <div className="overlay fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("palette")}
        className="dialog surface w-full max-w-lg overflow-hidden shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon className="size-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t("palette")}
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
          />
          <span className="kbd">Esc</span>
        </div>
        <ul id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.length === 0 && <li className="p-4 text-center text-sm text-muted-foreground">{t("paletteEmpty")}</li>}
          {filtered.map((cmd, i) => {
            const header = cmd.group !== lastGroup ? cmd.group : null;
            lastGroup = cmd.group;
            return (
              <li key={cmd.id} role="presentation">
                {header && <p className="mono-sm px-3 pt-3 pb-1 text-muted-foreground uppercase">{header}</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === index}
                  data-cmd-index={i}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => run(cmd)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${
                    i === index ? "bg-accent-soft text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {cmd.icon}
                  <span className="truncate">{cmd.label}</span>
                  {i === index && <span className="kbd ml-auto">↵</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
