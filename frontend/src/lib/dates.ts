import type { Lang } from "./types";

const MONTHS = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function parse(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return { y, m };
}

export function formatMonth(ym: string, lang: Lang) {
  const { y, m } = parse(ym);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

/** Duração inclusiva entre dois meses, ex.: "1a 2m" / "1y 2m". */
export function duration(start: string, end: string | null, lang: Lang) {
  const a = parse(start);
  const now = new Date();
  const b = end ? parse(end) : { y: now.getFullYear(), m: now.getMonth() + 1 };
  const total = Math.max(1, (b.y - a.y) * 12 + (b.m - a.m) + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const y = lang === "pt" ? "a" : "y";
  return [years && `${years}${y}`, months && `${months}m`].filter(Boolean).join(" ");
}

export function relativeTime(iso: string, lang: Lang) {
  const rtf = new Intl.RelativeTimeFormat(lang === "pt" ? "pt-BR" : "en", { numeric: "auto" });
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
  ];
  for (const [unit, secs] of steps) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  }
  return rtf.format(Math.round(diff / 60), "minute");
}
