import { RESUME_FILE, copyText, scrollToSection, useToast } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Portfolio } from "@/lib/types";
import { ArrowDown, CopyIcon, FileDownIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";
import { Reveal } from "./Layout";

export function Hero({ data }: { data: Portfolio }) {
  const { t, l } = useI18n();
  const toast = useToast();
  const { profile } = data;

  const socials = [
    { label: "GitHub", href: profile.links.github, Icon: GitHubIcon },
    { label: "LinkedIn", href: profile.links.linkedin, Icon: LinkedInIcon },
    { label: "Email", href: `mailto:${profile.email}`, Icon: MailIcon },
  ];

  return (
    <header id="top" className="portfolio-hero flex min-h-[calc(100svh-4.5rem)] flex-col justify-center py-8 sm:py-12">
      <div className="w-full">
        <div className="hero-board surface relative overflow-hidden">
          <div className="hero-glow pointer-events-none absolute inset-0" />

        <div className="hero-board-content relative mx-auto grid w-full max-w-7xl gap-8 p-6 sm:p-12 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="hero-board-copy min-w-0">
            <p className="mono-sm inline-flex items-center gap-2 rounded-full border border-line bg-background/60 px-3 py-1.5 text-muted-foreground">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              Full Stack · {profile.current.company}
              <span className="hidden sm:inline">· {profile.location}</span>
            </p>

            <p className="mt-6 font-medium">
              {profile.fullName}
              <span className="mono text-muted-foreground"> / {l(profile.role)}</span>
            </p>
            <h1
              className="mt-3 font-bold tracking-tight text-balance"
              style={{ fontSize: "clamp(2rem, 4.6vw, 3.25rem)", lineHeight: 1.08, letterSpacing: "-0.035em" }}
            >
              {t("headlineA")} <span className="text-gradient">{t("headlineB")}</span>
            </h1>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">{t("headlineSub")}</p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  className="btn btn-primary col-span-2 justify-center sm:col-span-1"
                  onClick={() => scrollToSection("projects")}
                >
                  {t("seeProjects")} <ArrowDown className="size-4" />
                </button>
                <button
                  type="button"
                  className="btn justify-center bg-surface"
                  onClick={() => copyText(profile.email).then((ok) => ok && toast(t("copied")))}
                >
                  <CopyIcon className="size-4" /> {t("copyEmail")}
                </button>
                <a className="btn justify-center bg-surface" href={profile.resume} download={RESUME_FILE}>
                  <FileDownIcon className="size-4" /> {t("resume")}
                </a>
              </div>
              <ul className="flex gap-1.5">
                {socials.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener"
                      aria-label={label}
                      title={label}
                      className="icon-btn size-10 rounded-full"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <div className="hero-portrait order-first md:order-none">
            <img
              src={profile.avatar}
              alt={profile.fullName}
              className="size-20 rounded-2xl border border-line object-cover sm:size-24 md:size-48"
            />
            <span className="mono-sm">SOROCABA · SP</span>
          </div>
        </div>
        </div>

        <TechMarquee data={data} />
      </div>
    </header>
  );
}

/** Faixa contínua com as tecnologias da stack. */
function TechMarquee({ data }: { data: Portfolio }) {
  const items = data.stack.flatMap((g) => g.items);
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="mono flex items-center gap-6 pr-6 whitespace-nowrap text-muted-foreground">
          {item}
          <span className="size-1 rotate-45 bg-accent/70" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee mt-3 overflow-hidden rounded-[14px] border border-line py-3.5">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** Faixa branco-gelo (invertida) com números de impacto. */
export function Metrics({ data }: { data: Portfolio }) {
  const { l } = useI18n();
  return (
    <div id="highlights" className="technical-highlights py-12 sm:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {data.metrics.map((m, i) => (
            <li key={m.value + i}>
              <Reveal delay={i * 80}>
                <p className="text-xl font-bold tracking-tight text-accent sm:text-2xl">
                  {m.value}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{l(m.label)}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
