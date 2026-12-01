import { useEffect } from "react";
import { EXT_COLORS, RESUME_FILE, SECTIONS, scrollToSection } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Portfolio } from "@/lib/types";
import { FileDownIcon, GitHubIcon, LinkedInIcon, MailIcon, SearchIcon, XIcon } from "./Icons";

interface Props {
  data: Portfolio;
  active: number;
  open: boolean;
  onClose: () => void;
  onOpenPalette: () => void;
}

export function FileGlyph({ ext }: { ext: string }) {
  return (
    <span
      className="mono-sm inline-flex w-7 shrink-0 justify-center rounded-[4px] py-px text-[0.6rem] font-medium"
      style={{ color: EXT_COLORS[ext], background: `${EXT_COLORS[ext]}1a` }}
      aria-hidden="true"
    >
      {ext}
    </span>
  );
}

export function Sidebar({ data, active, open, onClose, onOpenPalette }: Props) {
  const { t, l } = useI18n();
  const { profile } = data;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const socials = [
    { label: "GitHub", href: profile.links.github, Icon: GitHubIcon },
    { label: "LinkedIn", href: profile.links.linkedin, Icon: LinkedInIcon },
    { label: "Email", href: `mailto:${profile.email}`, Icon: MailIcon },
  ];

  return (
    <>
      {open && <div className="overlay fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`sidebar fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-line transition-[translate,visibility] duration-300 ${
          open ? "translate-x-0" : "invisible translate-x-full"
        }`}
        aria-label="Explorer"
      >
        <div className="flex items-center gap-3 border-b border-line p-5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold leading-tight">
              {profile.firstName} {profile.lastName}
            </p>
            <p className="mono-sm truncate text-muted-foreground">{l(profile.role)}</p>
          </div>
          <button type="button" className="ghost-btn rounded-md" onClick={onClose} aria-label={t("close")}>
            <XIcon className="size-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          className="mono mx-4 mt-4 flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-left text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <SearchIcon className="size-3.5" />
          <span className="flex-1 truncate">{t("palette")}</span>
          <span className="kbd">{t("paletteHint")}</span>
        </button>

        <nav className="mt-5 flex-1 overflow-y-auto px-4">
          <p className="mono-sm mb-2 px-3 tracking-widest text-muted-foreground uppercase">{t("explorer")}</p>
          <p className="mono-sm mb-1 flex items-center gap-1.5 px-3 text-muted-foreground">
            <span aria-hidden="true">▾</span> ~/victor-toledo
          </p>
          <ul className="space-y-0.5 pl-3">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="file-link mono"
                  aria-current={i === active}
                  onClick={() => {
                    scrollToSection(s.id);
                    onClose();
                  }}
                >
                  <FileGlyph ext={s.ext} />
                  <span className="truncate">{l(s.file)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line p-4">
          <a href={profile.resume} download={RESUME_FILE} className="btn btn-primary w-full justify-center">
            <FileDownIcon className="size-4" />
            {t("resume")}
          </a>
          <ul className="flex justify-between gap-2">
            {socials.map(({ label, href, Icon }) => (
              <li key={label} className="flex-1">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={label}
                  title={label}
                  className="icon-btn h-9 w-full rounded-lg"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
}
