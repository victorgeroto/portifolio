import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { IconType } from "react-icons";
import { FaAws, FaJava } from "react-icons/fa";
import { MdApps, MdInsights } from "react-icons/md";
import {
  SiBootstrap,
  SiDjango,
  SiDocker,
  SiDotnet,
  SiFastapi,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGooglecloud,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiScrumalliance,
  SiSharp,
  SiSpringboot,
  SiSqlite,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { fetchGithubProfile, fetchRepos, type GithubProfile } from "@/lib/api";
import { duration, formatMonth, relativeTime } from "@/lib/dates";
import { RESUME_FILE, copyText, useToast } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Portfolio, Repo } from "@/lib/types";
import {
  ArrowUpRight,
  BranchIcon,
  CloudIcon,
  CopyIcon,
  GitHubIcon,
  LayersIcon,
  LockIcon,
  SendIcon,
  ShieldIcon,
  StarIcon,
  XIcon,
} from "./Icons";
import { Reveal, RichText, Section } from "./Layout";

type Props = { data: Portfolio };
type Project = Portfolio["projects"][number];

/* ---------- Sobre ---------- */

export function About({ data }: Props) {
  const { l } = useI18n();
  return (
    <Section id="about">
      <Reveal className="grid gap-6 md:grid-cols-[1fr_15rem]">
        <div className="prose-text text-[1.05rem] leading-relaxed">
          {l(data.about).map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </div>
        <dl className="surface mono h-fit divide-y divide-line text-sm">
          {[
            ["role", l(data.profile.role)],
            ["base", "Sorocaba, SP"],
            ["now", `${data.profile.current.company}`],
            ["langs", l({ pt: "PT nativo · EN técnico", en: "PT native · EN technical" })],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5 px-4 py-3">
              <dt className="mono-sm text-accent">{k}:</dt>
              <dd className="text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
}

/* ---------- Como eu trabalho ---------- */

const APPROACH_ICONS = { branch: BranchIcon, layers: LayersIcon, shield: ShieldIcon, cloud: CloudIcon };

export function Approach({ data }: Props) {
  const { l } = useI18n();
  return (
    <Section id="approach">
      <ul className="grid gap-3 sm:grid-cols-2">
        {data.approach.map((a, i) => {
          const Icon = APPROACH_ICONS[a.icon];
          return (
            <li key={a.key}>
              <Reveal delay={(i % 2) * 80} className="surface surface-hover flex h-full flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon className="size-5" />
                  </span>
                  <span className="mono-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight">{l(a.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l(a.text)}</p>
                <p className="mono-sm mt-auto pt-5 text-accent">→ {l(a.proof)}</p>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Diagrama simples da arquitetura: camadas ligadas por setas + integrações. */
function ArchFlow({ arch, compact = false }: { arch: NonNullable<Project["architecture"]>; compact?: boolean }) {
  const { t, l } = useI18n();
  return (
    <div className={compact ? "" : "rounded-xl border border-line bg-background/50 p-4"}>
      {!compact && <p className="mono-sm mb-3 text-muted-foreground uppercase">{t("architecture")}</p>}
      <ol className="flex flex-wrap items-center gap-1.5">
        {arch.flow.map((node, i) => (
          <li key={node} className="flex items-center gap-1.5">
            <span className="mono-sm rounded-md border border-accent/40 bg-accent-soft px-2 py-1 text-foreground">{node}</span>
            {i < arch.flow.length - 1 && (
              <span className="mono-sm text-accent" aria-hidden="true">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      {arch.integrations.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {!compact && <span className="mono-sm mr-1 text-muted-foreground">{t("integrations")}:</span>}
          {arch.integrations.map((it) => (
            <span key={l(it)} className="mono-sm rounded-md border border-dashed border-border px-2 py-0.5 text-muted-foreground">
              + {l(it)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Projetos ---------- */

export function Projects({ data }: Props) {
  const { l } = useI18n();
  const [selected, setSelected] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visualIndex, setVisualIndex] = useState(0);

  useEffect(() => {
    const onOpen = (e: Event) => setSelected((e as CustomEvent<string>).detail);
    window.addEventListener("open-project", onOpen);
    return () => window.removeEventListener("open-project", onOpen);
  }, []);

  // O portfólio de destaque fica intencionalmente enxuto: três histórias completas.
  const researchBase = data.projects.find((p) => p.slug === "iniciacao-cientifica") ?? data.projects[0];
  const researchProject = researchBase ? { ...researchBase, slug: "iniciacao-cientifica", name: "Iniciação Científica", kind: { pt: "Pesquisa · SESI/SENAI", en: "Research · SESI/SENAI" }, summary: { pt: "Investigação aplicada sobre linguagens, ecossistemas e arquiteturas para criar software mais sustentável e escalável.", en: "Applied research into languages, ecosystems and architectures for more sustainable, scalable software." }, details: { pt: "Comparação de stacks, padrões arquiteturais e indicadores de qualidade com documentação técnica e análise em Power BI.", en: "Comparison of stacks, architectural patterns and quality indicators with technical documentation and Power BI analysis." }, tags: ["Pesquisa", "Arquitetura", "Power BI", "Software Engineering"], story: { pt: "Uma iniciação científica que conecta estudo e prática: hipóteses viram experimentos, métricas e decisões de engenharia.", en: "An undergraduate research project connecting study and practice: hypotheses become experiments, metrics and engineering decisions." }, features: { pt: ["Pesquisa comparativa de tecnologias", "Análise de arquitetura e escalabilidade", "Indicadores e visualizações em Power BI", "Documentação para decisão técnica"], en: ["Comparative technology research", "Architecture and scalability analysis", "Power BI indicators and visualizations", "Documentation for technical decisions"] } } : null;
  const featured = [researchProject, ...data.projects.filter((p) => ["greenagri", "creatorflow"].includes(p.slug))].filter((p): p is Project => Boolean(p)).map((p) => p.slug === "greenagri" ? { ...p, story: { pt: "Projeto acadêmico apresentado como trabalho final e, depois, reformulado por mim para evoluir de protótipo a produto: novo layout, stack atualizada, funcionalidades ampliadas e uma camada de segurança mais consistente.", en: "An academic final project later reworked by me to evolve from prototype to product: refreshed layout, updated stack, expanded features and a more consistent security layer." }, features: { pt: ["Dashboard agrícola com visão operacional", "Gestão de colheitas, estoque e frota", "API REST organizada em camadas", "Autenticação e autorização com Spring Security"], en: ["Agricultural dashboard with operational overview", "Harvest, inventory and fleet management", "Layered REST API", "Authentication and authorization with Spring Security"] }, visual: { accent: "#86efac", label: "GreenAgri · produto em evolução" } } : p) as Project[];
  void featured;
  const researchEntry = {
    slug: "iniciacao-cientifica", name: "Iniciação Científica", kind: { pt: "Pesquisa · SESI/SENAI", en: "Research · SESI/SENAI" },
    summary: { pt: "Experimento que compara três organizações internas da mesma aplicação monolítica: módulo único, arquitetura em camadas (MVC) e Clean Architecture.", en: "An experiment comparing three internal organizations of the same monolithic app: single module, layered architecture (MVC) and Clean Architecture." },
    details: { pt: "As três versões têm o mesmo domínio, o mesmo contrato HTTP (verificado por teste e2e), o mesmo banco e os mesmos limites de CPU e memória. Foram 180 medições de desempenho em 5 rodadas, métricas estáticas de código e três cenários de mudança, analisados com Kruskal-Wallis, Mann-Whitney com ajuste de Holm e delta de Cliff. Uma interface web reúne os resultados lado a lado.", en: "All three versions share the same domain, the same HTTP contract (checked by an e2e test), the same database and the same CPU and memory limits. The study ran 180 performance measurements over 5 rounds, static code metrics and three change scenarios, analyzed with Kruskal-Wallis, Holm-adjusted Mann-Whitney and Cliff's delta. A web interface puts the results side by side." },
    tags: ["Pesquisa empírica", "Clean Architecture", "Camadas (MVC)", "Node.js", "TypeScript", "PostgreSQL", "Docker", "React", "Recharts"],
    story: { pt: "A pergunta: organizar melhor o código por dentro custa desempenho? Até carga moderada, não. As três versões empatam em vazão e latência. O custo aparece com 100 conexões simultâneas e no tamanho do código. Em troca, a Clean Architecture deixa a regra de negócio sem nenhuma dependência de infraestrutura e eleva a cobertura de testes dessa camada.", en: "The question: does organizing code better on the inside cost performance? Up to moderate load, no. All three versions tie on throughput and latency. The cost shows at 100 concurrent connections and in code size. In return, Clean Architecture keeps business rules free of infrastructure dependencies and raises test coverage in that layer." },
    features: { pt: ["Mesma aplicação de tarefas implementada três vezes", "Interface web com métricas, testes de carga e protocolo", "180 medições: cenários, carga crescente e escala vertical", "Métricas de código: LOC, fan-out, cobertura e dependências", "Cenários de mudança M1–M3 medidos por git diff", "Resumo expandido para o 21º CONTECSI e banner científico"], en: ["The same task app implemented three times", "Web interface with metrics, load tests and protocol", "180 measurements: scenarios, rising load and vertical scaling", "Code metrics: LOC, fan-out, coverage and dependencies", "Change scenarios M1–M3 measured with git diff", "Extended abstract for the 21st CONTECSI and a scientific poster"] },
    architecture: { flow: ["React + Recharts", "Bench (autocannon)", "3 APIs Node.js", "3 × PostgreSQL"], integrations: ["Docker", "Vitest", "Python", "JMeter"] },
    repo: "https://github.com/victorgeroto/iniciacao-cientifica-engenharia-de-software", url: null,
  } as Project;
  const curated = [researchEntry, ...data.projects.filter((p) => ["greenagri", "creatorflow"].includes(p.slug)).map((p) => {
    if (p.slug === "greenagri") return { ...p,
      story: { pt: "Projeto acadêmico apresentado como trabalho final e depois reformulado por mim. Reestruturei a aplicação com React e Spring Boot, redesenhei as telas e ampliei o escopo para fazendas, estoque, safras, equipe, frota e sensores. A versão atual documenta autenticação JWT, isolamento entre fazendas e operação offline com sincronização.", en: "An academic final project later reworked by me. I restructured the app with React and Spring Boot, redesigned its screens and expanded it to farms, inventory, harvests, teams, fleet and sensors. The current version documents JWT authentication, farm level data isolation and offline operation with synchronization." },
      features: { pt: ["Troca entre fazendas com dados isolados", "Estoque com histórico e validação de saldo", "Safras e talhões em mapa interativo", "PWA offline com fila de sincronização", "Integração IoT para sensores e rastreador"], en: ["Farm switching with isolated data", "Inventory history and balance validation", "Harvests and fields on an interactive map", "Offline PWA with synchronization queue", "IoT integration for sensors and tracking"] },
      tags: ["React", "TypeScript", "Java 21", "Spring Boot", "PostgreSQL", "JWT", "PWA", "IoT"],
      architecture: { flow: ["React PWA", "Spring Boot REST API", "PostgreSQL"], integrations: ["JWT", "Offline sync", "ESP32 / IoT"] },
      visual: { accent: "#8ccf72", label: "Capturas reais · GreenAgri" },
    };
    return { ...p,
      summary: { pt: "SaaS financeiro para criadores MEI: receitas, alunos e obrigações em um painel.", en: "Finance SaaS for MEI creators: income, students and tax obligations in one dashboard." },
      details: { pt: "O repositório documenta dashboard unificado, gestão financeira, painel MEI, autenticação JWT e pagamentos Stripe.", en: "The repository documents a unified dashboard, finance management, MEI panel, JWT authentication and Stripe payments." },
      story: { pt: "Esta navegação visual é uma prévia montada a partir dos componentes documentados no repositório. As telas exibidas aqui usam dados ilustrativos.", en: "This visual walkthrough is assembled from components documented in the repository. The screens shown here use illustrative data." },
      features: { pt: ["Dashboard com receitas e movimentações recentes", "Visão financeira por plataforma e categoria", "Controle de DAS, faturamento anual e DASN-SIMEI", "Gestão de alunos e mentorias", "Autenticação JWT e checkout Stripe"], en: ["Dashboard with revenue and recent transactions", "Finance views by platform and category", "DAS, annual revenue and DASN-SIMEI tracking", "Student and mentoring management", "JWT authentication and Stripe checkout"] },
      tags: ["Next.js", "React", "Python", "FastAPI", "SQLModel", "SQLite", "JWT", "Stripe"],
      architecture: { flow: ["Next.js / React", "FastAPI REST API", "SQLModel / SQLite"], integrations: ["JWT", "Stripe"] },
      visual: { accent: "#49c5a2", label: "Prévia reconstituída do repositório" },
    };
  })];
  const visible = curated;
  const active = visible[activeIndex] ?? visible[0];
  const project = curated.find((p) => p.slug === selected) ?? null;

  const move = (direction: number) => setActiveIndex((current) => (current + direction + visible.length) % visible.length);

  useEffect(() => setVisualIndex(0), [active?.slug]);

  return (
    <Section id="projects" count={visible.length}>
      <Reveal className="showcase surface overflow-hidden">
          <div className="showcase-nav border-b border-line">
            <div className="flex gap-2 overflow-x-auto">{visible.map((p, i) => <button key={p.slug} type="button" aria-pressed={i === activeIndex} className={`showcase-tab ${i === activeIndex ? "is-active" : ""}`} onClick={() => setActiveIndex(i)}><span>{String(i + 1).padStart(2, "0")}</span>{p.name}</button>)}</div>
            <div className="flex gap-2"><button type="button" className="round-btn" aria-label="Projeto anterior" onClick={() => move(-1)}>←</button><button type="button" className="round-btn" aria-label="Próximo projeto" onClick={() => move(1)}>→</button></div>
          </div>
          <div className="showcase-stage">
            <div className="showcase-copy">
              <p className="mono-sm text-accent">{String(activeIndex + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}</p>
              <p className="mono-sm mt-5 text-muted-foreground">{l(active.kind)}</p>
              <h3 className="display mt-2 text-4xl sm:text-5xl">{active.name}</h3>
              <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{l(active.summary)}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">{active.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}</div>
              <button type="button" className="btn btn-primary mt-7" onClick={() => setSelected(active.slug)}>{active.slug === "iniciacao-cientifica" ? "Explorar estudo" : "Explorar projeto"} <ArrowUpRight className="size-4" /></button>
            </div>
            <ProjectShowcase project={active} visualIndex={visualIndex} onVisualChange={setVisualIndex} />
          </div>
      </Reveal>

      {project && <ProjectModal project={project} onClose={() => setSelected(null)} />}
    </Section>
  );
}

function ProjectShowcase({ project, visualIndex, onVisualChange }: { project: Project; visualIndex: number; onVisualChange: (index: number) => void }) {
  if (project.slug === "iniciacao-cientifica") { void ResearchPreview; return <ResearchCase visualIndex={visualIndex} onVisualChange={onVisualChange} />; }
  if (project.slug === "creatorflow") return <CreatorFlowCase visualIndex={visualIndex} onVisualChange={onVisualChange} />;
  const screens = [
    { title: "Painel da fazenda", device: "desktop", src: "/projects/greenagri/dashboard.png", phone: "/projects/greenagri/mobile-dashboard.png", caption: "Visão operacional da fazenda, da safra e dos principais indicadores." },
    { title: "Gestão de estoque", device: "desktop", src: "/projects/greenagri/inventory.png", phone: "/projects/greenagri/mobile-dashboard.png", caption: "Controle de saldos, entradas e saídas dos insumos agrícolas." },
    { title: "Mapa de safras", device: "desktop", src: "/projects/greenagri/harvest-map.png", phone: "/projects/greenagri/mobile-dashboard.png", caption: "Acompanhamento dos talhões por ciclo e estágio da safra." },
    { title: "Painel mobile", device: "mobile", src: "/projects/greenagri/mobile-dashboard.png", phone: "/projects/greenagri/mobile-dashboard.png", caption: "Operação adaptada para consultas e registros diretamente no campo." },
    { title: "Estoque offline", device: "mobile", src: "/projects/greenagri/mobile-offline.png", phone: "/projects/greenagri/mobile-offline.png", caption: "Movimentações registradas sem conexão e sincronizadas posteriormente." },
  ];
  const index = visualIndex % screens.length;
  const screen = screens[index];
  return <div className="product-preview" style={{ "--project-accent": "#8ccf72" } as React.CSSProperties}>
    <div className={`device-stage ${screen.device === "mobile" ? "mobile-focus" : ""}`}>
      {screen.device === "desktop" ? <>
        <div className="device-monitor"><div className="device-toolbar"><i/><i/><i/><span>app.greenagri</span><b>●</b></div><img src={screen.src} alt={`Captura real do GreenAgri: ${screen.title}`}/><div className="monitor-chin">GREENAGRI <span>GESTÃO RURAL</span></div></div>
        <div className="device-stand"/><div className="device-phone"><div className="device-phone-camera"/><img src={screen.phone} alt="Captura real da interface mobile do GreenAgri"/></div>
      </> : <div className="device-phone phone-focus"><div className="device-phone-camera"/><img src={screen.src} alt={`Captura real do GreenAgri: ${screen.title}`}/></div>}
    </div>
    <div className="preview-caption" role="status"><i/><span><strong>{screen.title}</strong>{screen.caption}</span></div>
    <div className="preview-controls"><div className="preview-screen-tabs">{screens.map((item, i) => <button type="button" key={item.title} className={i === index ? "selected" : ""} onClick={() => onVisualChange(i)}><span>{item.device === "mobile" ? "↗" : "▣"}</span>{item.title}</button>)}</div><div className="preview-arrows"><button type="button" aria-label="Tela anterior" onClick={() => onVisualChange((index + screens.length - 1) % screens.length)}>←</button><span>{String(index + 1).padStart(2, "0")} / {String(screens.length).padStart(2, "0")}</span><button type="button" aria-label="Próxima tela" onClick={() => onVisualChange((index + 1) % screens.length)}>→</button></div></div>
  </div>;
}

function ResearchPreview() {
  return <div className="research-preview" aria-label="Resumo visual da iniciação científica">
    <div className="research-orbit"><span className="research-core">IC</span><i className="orbit orbit-one" /><i className="orbit orbit-two" /></div>
    <div className="research-paper"><p className="mono-sm text-accent">CADERNO DE PESQUISA · 2025—26</p><h4>Arquiteturas que sustentam decisões</h4><div className="research-rule" /><div className="research-bars"><span /><span /><span /><span /><span /></div><div className="research-foot"><span>hipótese</span><span>método</span><span>evidência</span></div></div>
  </div>;
}

function CreatorFlowCase({ visualIndex, onVisualChange }: { visualIndex: number; onVisualChange: (index: number) => void }) {
  const views = ["Tela inicial", "Dashboard", "Pagamentos"];
  const screen = visualIndex % views.length;
  const isHome = screen === 0;
  const transactions = [
    ["Hotmart", "Venda de curso", "+ R$ 297,00", "Entrada"],
    ["YouTube", "Receita da plataforma", "+ R$ 486,00", "Entrada"],
    ["Adobe", "Assinatura mensal", "− R$ 89,90", "Saída"],
  ];
  const nav = [["▦", "Dashboard"], ["＄", "Financeiro"], ["♙", "Alunos"], ["▤", "MEI"]];
  return <div className="product-preview creator-preview" style={{ "--project-accent": "#00d4aa" } as React.CSSProperties}>
    <div className="device-stage creator-stage"><div className={`creator-window creator-real-window ${isHome ? "creator-home-window" : ""}`}>
      <div className="creator-real-browser"><i/><i/><i/><span>{isHome ? "creatorflow.app" : `creatorflow.app/dashboard${screen === 2 ? "/financeiro" : ""}`}</span></div>
      {isHome ? <div className="creator-landing">
        <header className="creator-landing-nav"><div className="creator-real-brand"><b>ϟ</b>CreatorFlow</div><div>Funcionalidades <span>Planos</span><span>Sobre</span></div><strong>Entrar　 <em>Começar grátis</em></strong></header>
        <main className="creator-landing-hero"><span className="creator-real-pill"><i/> Feito para criadores digitais e MEI brasileiros</span><h4>Sua gestão financeira <b>no piloto automático</b></h4><p>Controle receitas de todas as plataformas, emita notas fiscais automaticamente e nunca perca um prazo do MEI.</p><div className="creator-landing-actions"><strong>Criar conta grátis　↗</strong><span>Ver planos</span></div><small>Sem cartão de crédito. Cancele quando quiser.</small><div className="creator-landing-stats"><span><b>▥</b><strong>+2mil</strong>Criadores ativos</span><span><b>▤</b><strong>R$0</strong>Para começar</span><span><b>◷</b><strong>100%</strong>MEI compliant</span></div></main>
      </div> : <div className="creator-app-layout">
        <aside className="creator-real-sidebar"><div className="creator-real-brand"><b>ϟ</b>CreatorFlow</div><nav>{nav.map(([icon, label], i) => <span key={label} className={(screen === 1 ? i === 0 : i === 1) ? "active" : ""}><i>{icon}</i>{label}</span>)}</nav><div className="creator-real-plan"><small>Plano atual</small><b>Free</b><strong>Fazer upgrade</strong></div><div className="creator-real-user"><b>V</b> Victor Toledo</div></aside>
        <main className="creator-real-content"><header className="creator-real-header"><div><h4>{screen === 1 ? "Dashboard" : "Financeiro"}</h4><small>{screen === 1 ? "Visão geral do seu negócio" : "Controle de entradas e saídas"}</small></div><span>◉　 V</span></header>
          {screen === 1 ? <>
            <div className="creator-real-cards">{[["↗", "Receita do mês", "R$ 4.280,00", "+12% vs mês anterior", "mint"], ["♙", "Alunos ativos", "12", "+3 novos este mês", "blue"], ["!", "DAS vencendo", "8 dias", "Vence em 20/03/2026", "amber"], ["▥", "Faturamento anual", "R$ 24.600,00", "30% do limite MEI", "purple"]].map(([icon, label, value, note, color]) => <div className="creator-real-card" key={label}><i className={color}>{icon}</i><small>{label}</small><b>{value}</b><span>{note}</span></div>)}</div>
            <div className="creator-real-panels"><section className="creator-real-panel creator-real-revenue"><header><b>Receita mensal</b><span>Últimos 6 meses　↗ +18% semestre</span></header><div className="creator-real-chart">{[40,58,46,75,64,92].map((height, i) => <div key={i}><i style={{height: `${height}%`}}/><small>{["Out", "Nov", "Dez", "Jan", "Fev", "Mar"][i]}</small></div>)}</div><b>Por plataforma este mês</b><div className="creator-real-platforms"><span>Hotmart <i><b style={{width:"78%"}}/></i> R$ 1.240</span><span>YouTube <i><b style={{width:"56%"}}/></i> R$ 890</span></div></section><section className="creator-real-panel"><header><b>Últimas transações</b><span>Ver todas</span></header>{transactions.slice(0,2).map(([platform, name, amount]) => <div className="creator-real-transaction" key={platform}><i>{platform[0]}</i><span>{name}<small>{platform} · Hoje</small></span><b>{amount}</b></div>)}</section></div>
          </> : <>
            <div className="creator-real-cards finance">{[["↗", "Total entradas", "R$ 4.280,00", "mint"], ["↘", "Total saídas", "R$ 890,00", "red"], ["＄", "Saldo do mês", "R$ 3.390,00", "blue"], ["⇄", "Transações", "18", "purple"]].map(([icon, label, value, color]) => <div className="creator-real-card" key={label}><i className={color}>{icon}</i><small>{label}</small><b>{value}</b></div>)}</div>
            <div className="creator-real-panels finance"><section className="creator-real-panel creator-real-table"><header><div><b>Todas as transações</b><small>Março 2026</small></div><span>Exportar ↓</span></header><div className="creator-real-filters"><span>⌕　Buscar transação...</span><b>Todos　 Entradas　 Saídas</b></div>{transactions.map(([platform, name, amount, type]) => <div className="creator-real-transaction" key={platform}><i>{platform[0]}</i><span>{name}<small>{platform} · 18 mar, 10:42</small></span><em>{type}</em><b className={type === "Saída" ? "negative" : ""}>{amount}</b></div>)}</section><section className="creator-real-panel creator-real-category"><header><b>◉　Por categoria</b></header><small>Entradas do mês</small>{[["Infoproduto", "62%", "#0a1628"], ["Mentoria", "24%", "#00d4aa"], ["Publicidade", "14%", "#3b82f6"]].map(([name, pct, color]) => <div key={name}><span>{name}<small>{pct}</small></span><i><b style={{width:pct,background:color}}/></i></div>)}</section></div>
          </>}
          <p className="creator-real-disclaimer">PRÉVIA FIEL À ESTRUTURA DO REPOSITÓRIO · DADOS ILUSTRATIVOS</p>
        </main>
      </div>}
    </div></div>
    <div className="preview-controls"><div className="preview-screen-tabs">{views.map((title, i) => <button type="button" key={title} className={i === screen ? "selected" : ""} onClick={() => onVisualChange(i)}><span>▣</span>{title}</button>)}</div><span className="preview-note">Telas baseadas na aplicação do repositório</span></div>
  </div>;
}

type ResearchView =
  | { kind: "paper"; title: string; label: string; heading: string; text: string; steps: [string, string][]; caption: string }
  | { kind: "screen"; title: string; device: "desktop" | "mobile"; src: string; phone: string; url: string; caption: string };

const IC = "/projects/iniciacao-cientifica/";

/** Caderno com os resultados medidos (data/tratado) e telas reais da interface do protótipo. */
const RESEARCH_VIEWS: ResearchView[] = [
  { kind: "paper", title: "Pergunta", label: "01 / PONTO DE PARTIDA", heading: "Organizar por dentro custa desempenho?", text: "A mesma aplicação de tarefas, implantada como monólito, foi construída três vezes. Só muda a organização interna do código.", steps: [["A · Módulo único", "1 arquivo"], ["B · Camadas (MVC)", "16 arquivos"], ["C · Clean Architecture", "29 arquivos"]], caption: "Domínio, contrato HTTP, banco, Docker e limites de CPU e memória iguais nas três versões." },
  { kind: "paper", title: "Método", label: "02 / COMO FOI MEDIDO", heading: "180 medições, 5 rodadas", text: "Cenários de uso, carga crescente de 1 a 100 conexões e escala vertical de 0,5 a 2 vCPU, com a ordem das versões rotacionada a cada rodada.", steps: [["Kruskal-Wallis + Mann-Whitney", "α = 0,05"], ["Ajuste de Holm", "3 pares"], ["Delta de Cliff", "efeito"]], caption: "Testes não paramétricos, porque cada grupo tem 5 amostras. As quatro questões seguem a ISO/IEC 25010." },
  { kind: "paper", title: "Resultados", label: "03 / O QUE OS DADOS MOSTRAM", heading: "Empate até carga moderada", text: "Com 10 conexões, vazão e latência não diferem ao listar, buscar ou no cenário misto. As diferenças aparecem com 100 conexões e no código.", steps: [["Vazão · 100 conexões", "747 · 708 · 607 req/s"], ["Latência p99 · 100 conexões", "260 · 374 · 656 ms"], ["Infra na regra de negócio", "100% · 50% · 0%"], ["Cobertura da camada de negócio", "78% · 96% · 94%"]], caption: "Valores na ordem A · B · C. Com 100 conexões, só o par A × C difere de forma significativa (Holm p = 0,024 na vazão e 0,048 no p99)." },
  { kind: "screen", title: "Métricas", device: "desktop", src: IC + "desktop-metricas.jpg", phone: IC + "mobile-metricas.jpg", url: "localhost:8080/metricas", caption: "LOC por camada, fan-out, cobertura total e de negócio, latência e memória de cada API, lidas do serviço de benchmark." },
  { kind: "screen", title: "Teste de carga", device: "desktop", src: IC + "desktop-carga.jpg", phone: IC + "mobile-carga.jpg", url: "localhost:8080/carga", caption: "O mesmo cenário roda nas três APIs, com gráficos, tabela por rodada e exportação em CSV." },
  { kind: "screen", title: "Aplicação", device: "desktop", src: IC + "desktop-tarefas.jpg", phone: IC + "mobile-tarefas.jpg", url: "localhost:8080/tarefas", caption: "A aplicação de tarefas em qualquer uma das três arquiteturas, com o tempo de cada requisição." },
  { kind: "screen", title: "Protocolo", device: "mobile", src: IC + "mobile-metodo.jpg", phone: IC + "mobile-metodo.jpg", url: "localhost:8080/metodo", caption: "Variáveis controladas, procedimento e limitações do experimento, dentro da própria interface." },
];

function ResearchCase({ visualIndex, onVisualChange }: { visualIndex: number; onVisualChange: (index: number) => void }) {
  const views = RESEARCH_VIEWS;
  const index = visualIndex % views.length;
  const view = views[index];
  return <div className="product-preview research-product" style={{ "--project-accent": "#38bdf8" } as React.CSSProperties}>
    {view.kind === "paper" ? <div className="research-case" key={view.title}>
      <div className="research-orbit"><span className="research-core">IC</span><i className="orbit orbit-one"/><i className="orbit orbit-two"/></div>
      <article className="research-paper"><p className="mono-sm text-accent">CADERNO DE PESQUISA · 2025—26</p><p className="research-kicker">{view.label}</p><h4>{view.heading}</h4><p className="research-copy">{view.text}</p><div className="research-rule"/><ol className="research-steps">{view.steps.map(([step, value], i) => <li key={step}><span>0{i + 1}</span>{step}<i>{value}</i></li>)}</ol><div className="research-foot"><span>UNISENAI-SP</span><span>ENG. DE SOFTWARE</span></div></article>
    </div> : <div className={`device-stage ${view.device === "mobile" ? "mobile-focus" : ""}`}>
      {view.device === "desktop" ? <>
        <div className="device-monitor"><div className="device-toolbar"><i/><i/><i/><span>{view.url}</span><b>●</b></div><img src={view.src} alt={`Captura real da interface da pesquisa: ${view.title}`}/><div className="monitor-chin">COMPARATIVO <span>ARQUITETURAL</span></div></div>
        <div className="device-stand"/><div className="device-phone"><div className="device-phone-camera"/><img src={view.phone} alt={`Captura real da interface mobile da pesquisa: ${view.title}`}/></div>
      </> : <div className="device-phone phone-focus"><div className="device-phone-camera"/><img src={view.src} alt={`Captura real da interface da pesquisa: ${view.title}`}/></div>}
    </div>}
    <div className="preview-caption" role="status"><i/><span><strong>{view.kind === "paper" ? `Caderno · ${view.title}` : `Interface · ${view.title}`}</strong>{view.caption}</span></div>
    <div className="preview-controls"><div className="preview-screen-tabs">{views.map((item, i) => <button type="button" key={item.kind + item.title} className={i === index ? "selected" : ""} onClick={() => onVisualChange(i)}><span>{item.kind === "paper" ? "✎" : item.device === "mobile" ? "↗" : "▣"}</span>{item.title}</button>)}</div><div className="preview-arrows"><button type="button" aria-label="Vista anterior" onClick={() => onVisualChange((index + views.length - 1) % views.length)}>←</button><span>{String(index + 1).padStart(2, "0")} / {String(views.length).padStart(2, "0")}</span><button type="button" aria-label="Próxima vista" onClick={() => onVisualChange((index + 1) % views.length)}>→</button></div></div>
  </div>;
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t, l } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className="overlay fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        className="dialog surface max-h-[85vh] w-full max-w-xl overflow-y-auto p-6 shadow-2xl sm:p-8"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="mono-sm text-accent">{l(project.kind)}</p>
          <button ref={closeRef} type="button" onClick={onClose} className="ghost-btn -mt-1 -mr-2 rounded-md" aria-label={t("close")}>
            <XIcon className="size-4" />
          </button>
        </div>
        <h3 id="project-title" className="display mt-2 text-3xl sm:text-4xl">
          {project.name}
        </h3>
        <p className="mt-4 leading-relaxed">{l(project.summary)}</p>
        {project.story && <p className="mt-3 rounded-xl border border-accent/30 bg-accent-soft p-4 text-sm leading-relaxed">{l(project.story)}</p>}
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{l(project.details)}</p>
        {project.features && <div className="mt-5"><p className="mono-sm mb-2 text-accent">O que foi construído</p><ul className="grid gap-2 sm:grid-cols-2">{l(project.features).map((feature) => <li className="rounded-lg border border-line p-3 text-sm" key={feature}>✦ {feature}</li>)}</ul></div>}
        {project.architecture && (
          <div className="mt-5">
            <ArchFlow arch={project.architecture} />
          </div>
        )}
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-2">
          {project.repo ? (
            <a className="btn btn-primary" href={project.repo} target="_blank" rel="noopener">
              <GitHubIcon className="size-4" /> {t("repo")}
            </a>
          ) : (
            <span className="btn cursor-default text-muted-foreground hover:border-border hover:text-muted-foreground">
              <LockIcon className="size-4" /> {t("private")}
            </span>
          )}
          {project.url && (
            <a className="btn" href={project.url} target="_blank" rel="noopener">
              Demo <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Experiência (abas) ---------- */

export function Experience({ data }: Props) {
  const { t, l, lang } = useI18n();
  const [current, setCurrent] = useState(0);
  const [techWeekView, setTechWeekView] = useState<"web" | "mobile">("web");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const job = data.experience[current];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const dir = keys.indexOf(e.key) < 2 ? 1 : -1;
    const next = (current + dir + data.experience.length) % data.experience.length;
    setCurrent(next);
    tabs.current[next]?.focus();
  };

  return (
    <Section id="experience">
      <Reveal className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <div
          role="tablist"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
        >
          {data.experience.map((e, i) => {
            const isCurrent = e.positions.some((p) => p.end === null);
            return (
              <button
                key={e.company}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`exp-tab-${i}`}
                aria-selected={i === current}
                aria-controls="exp-panel"
                tabIndex={i === current ? 0 : -1}
                onClick={() => setCurrent(i)}
                className={`shrink-0 rounded-xl border px-4 py-3 text-left transition-colors ${
                  i === current
                    ? "border-accent bg-accent-soft"
                    : "border-line text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                <span className="block text-sm font-bold whitespace-nowrap md:whitespace-normal">{e.company}</span>
                <span className="mono-sm mt-0.5 flex items-center gap-1.5 text-muted-foreground">
                  {isCurrent && <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
                  {formatMonth(e.positions[0].start, lang)}
                </span>
              </button>
            );
          })}
        </div>

        <div id="exp-panel" role="tabpanel" aria-labelledby={`exp-tab-${current}`} className="surface p-5 sm:p-6">
          <div className="dialog" key={current}>
            <p className="mono-sm text-muted-foreground">
              {job.location} · {l(job.mode)}
            </p>
            {job.positions.map((p) => (
              <div key={p.start}>
                <h3 className="mt-2 text-xl font-bold tracking-tight">
                  {l(p.title)}{" "}
                  <span className="text-accent">
                    ·{" "}
                    {job.url ? (
                      <a className="link" href={job.url} target="_blank" rel="noopener">
                        {job.company}
                      </a>
                    ) : (
                      job.company
                    )}
                  </span>
                </h3>
                <p className="mono mt-2 flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground">
                  {p.type && (
                    <>
                      <span>{l(p.type)}</span>
                      <span aria-hidden="true">/</span>
                    </>
                  )}
                  <span>
                    {formatMonth(p.start, lang)} → {p.end ? formatMonth(p.end, lang) : t("present")}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>{duration(p.start, p.end, lang)}</span>
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed">
                  {l(p.highlights).map((h) => (
                    <li key={h} className="flex gap-3">
                      <span className="mono-sm mt-0.5 text-accent" aria-hidden="true">
                        ▹
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
      {job.company === "Tech Week SENAI Sorocaba" && <Reveal className="techweek-feature mt-8 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="techweek-feature-head">
          <div>
            <p className="mono-sm text-accent">{l({ pt: "Tech Week SENAI · Sorocaba", en: "Tech Week SENAI · Sorocaba" })}</p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight">{l({ pt: "Semana de Tecnologia -  SENAI 2025", en: "From the published edition to the next technology week" })}</h3>
          </div>
          <a className="inline-flex items-center gap-2 text-sm text-accent hover:underline" href="https://techweeksenai.com/" target="_blank" rel="noreferrer">
            {l({ pt: "Abrir domínio real", en: "Open live domain" })}<ArrowUpRight className="size-4" />
          </a>
        </div>
        <div className="techweek-feature-grid">
          <div className="techweek-story">
            <span className="techweek-status"><span />{l({ pt: "Gestor de projeto · NOVA EDIÇÃO EM ORGANIZAÇÃO", en: "Gestor de projeto · NEW EDITION IN PLANNING" })}</span>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{l({ pt: "Agora atuo como Gestor de projeto ao lado de um parceiro: organizamos o trabalho técnico e apoiamos os novos devs que vão construir a próxima edição. Em 2025, também desenvolvi o hotsite em React e trabalhei na integração com a Even3 para inscrições.", en: "I now serve as Gestor de projeto alongside a partner: we organize the technical work and support the new developers building the next edition. In 2025, I also built the React event site and worked on its Even3 registration integration." })}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="techweek-fact"><span className="mono-sm text-accent">01 / EVEN3</span><p>{l({ pt: "Fluxo de inscrição integrado à plataforma do evento.", en: "Registration flow connected to the event platform." })}</p></div>
              <div className="techweek-fact"><span className="mono-sm text-accent">02 / TIME</span><p>{l({ pt: "Organização técnica, onboarding e apoio aos novos devs.", en: "Technical planning, onboarding and support for new developers." })}</p></div>
            </div>
            <p className="mt-5 border-l-2 border-accent/60 pl-3 text-xs leading-relaxed text-muted-foreground">{l({ pt: "As imagens mostram a edição de 2025 que ainda está publicada no domínio. A nova edição está em organização; não é apresentada como se já estivesse no ar.", en: "These images show the 2025 edition still published on the domain. The next edition is being organized and is not presented as already live." })}</p>
          </div>
          <div className="techweek-demo">
            <div className="techweek-view-switch" role="group" aria-label={l({ pt: "Visualização do site", en: "Website view" })}>
              <button type="button" aria-pressed={techWeekView === "web"} onClick={() => setTechWeekView("web")}>{l({ pt: "Web · notebook", en: "Web · laptop" })}</button>
              <button type="button" aria-pressed={techWeekView === "mobile"} onClick={() => setTechWeekView("mobile")}>Mobile</button>
            </div>
            {techWeekView === "web" ? (
              <div className="techweek-laptop"><div className="techweek-browser"><div className="techweek-browserbar"><i /><i /><i /><span>techweeksenai.com</span></div><img src="/projects/techweek/web.png" alt={l({ pt: "Captura real do site Tech Week SENAI publicado, edição 2025, em visualização desktop", en: "Real desktop capture of the published Tech Week SENAI 2025 website" })} /></div><div className="techweek-base" /></div>
            ) : (
              <div className="device-stage mobile-focus techweek-mobile-stage" aria-label={l({ pt: "Prévia de layout responsivo da página Tech Week SENAI", en: "Responsive layout preview of the Tech Week SENAI page" })}>
                <div className="device-phone phone-focus techweek-phone">
                  <div className="device-phone-camera" />
                <div className="techweek-mobile-page">
                  <span className="techweek-mobile-date">17 a 19 de novembro de 2025</span>
                  <h4>{l({ pt: "Semana de tecnologia", en: "Technology week" })}</h4>
                  <h5>{l({ pt: "Faculdade SENAI Sorocaba 2025", en: "SENAI College Sorocaba 2025" })}</h5>
                  <p>{l({ pt: "Três dias de inovação, aprendizado e networking para estudantes de Software e Mecatrônica.", en: "Three days of innovation, learning and networking for Software and Mechatronics students." })}</p>
                  <span className="techweek-mobile-location">⌖　SENAI Sorocaba, Brasil</span>
                  <span className="techweek-mobile-cta">{l({ pt: "Veja a programação", en: "View the schedule" })}<b>⌄</b></span>
                  <span className="techweek-mobile-scroll" aria-hidden="true">⌄</span>
                </div>
                </div>
              </div>
            )}
            <p className="mono-sm mt-4 text-center text-muted-foreground">{techWeekView === "web" ? l({ pt: "CAPTURA REAL DO SITE PUBLICADO · 2025", en: "REAL CAPTURE OF THE PUBLISHED SITE · 2025" }) : l({ pt: "PRÉVIA MOBILE RESPONSIVA · 2025", en: "RESPONSIVE MOBILE PREVIEW · PROPOSED REFLOW" })}</p>
          </div>
        </div>
      </Reveal>}
    </Section>
  );
}

/* ---------- Stack ---------- */

const STACK_MARKS: Record<string, IconType> = {
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  Python: SiPython,
  Java: FaJava,
  "C#": SiSharp,
  React: SiReact,
  "Next.js": SiNextdotjs,
  "Tailwind CSS": SiTailwindcss,
  Bootstrap: SiBootstrap,
  "React Native": SiReact,
  "Node.js": SiNodedotjs,
  FastAPI: SiFastapi,
  Django: SiDjango,
  "Django REST Framework": SiDjango,
  "Spring Boot": SiSpringboot,
  "ASP.NET Core": SiDotnet,
  PostgreSQL: SiPostgresql,
  MySQL: SiMysql,
  MongoDB: SiMongodb,
  SQLite: SiSqlite,
  AWS: FaAws,
  "Google Cloud": SiGooglecloud,
  Docker: SiDocker,
  "Docker Compose": SiDocker,
  "CI/CD": SiGithubactions,
  Git: SiGit,
  GitHub: SiGithub,
  GitFlow: SiGit,
  Scrum: SiScrumalliance,
  "Power BI": MdInsights,
  "Power Apps": MdApps,
};

const STACK_COLORS: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f7df1e", Python: "#3776ab", Java: "#ed8b00", "C#": "#512bd4",
  React: "#61dafb", "Next.js": "var(--foreground)", "Tailwind CSS": "#06b6d4", Bootstrap: "#7952b3", "React Native": "#61dafb",
  "Node.js": "#5fa04e", FastAPI: "#009688", Django: "#44b78b", "Django REST Framework": "#a30000", "Spring Boot": "#6db33f", "ASP.NET Core": "#512bd4",
  PostgreSQL: "#4169e1", MySQL: "#4479a1", MongoDB: "#47a248", SQLite: "#68a9d3", AWS: "#ff9900", "Google Cloud": "#4285f4",
  Docker: "#2496ed", "Docker Compose": "#2496ed", "CI/CD": "#2088ff", Git: "#f05032", GitHub: "var(--foreground)", GitFlow: "#f05032",
  Scrum: "#009fda", "Power BI": "#f2c811", "Power Apps": "#742774",
};

function StackMark({ name }: { name: string }) {
  const Icon = STACK_MARKS[name] ?? SiGithub;
  return <Icon className="stack-mark" style={{ color: STACK_COLORS[name] ?? "var(--accent)" }} aria-hidden="true" />;
}

export function Stack({ data }: Props) {
  const { l } = useI18n();

  return (
    <Section id="stack">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.stack.map((group, i) => (
          <Reveal key={group.key} delay={(i % 3) * 60} className="surface p-5">
            <h3 className="mono flex items-center justify-between text-muted-foreground">
              <span>
                <span className="text-accent">{group.key}</span>:
              </span>
              <span className="mono-sm">{l(group.label)}</span>
            </h3>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li key={item} className="chip inline-flex items-center gap-1.5 text-foreground">
                  <StackMark name={item} />{item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Formação + Certificações ---------- */

export function Education({ data }: Props) {
  const { t, l, lang } = useI18n();
  return (
    <Section id="education">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          {data.education.map((ed, i) => (
            <Reveal key={l(ed.degree)} delay={i * 60} className="surface p-5">
              <p className="mono-sm text-accent">{l(ed.period)}</p>
              <h3 className="mt-1.5 font-bold tracking-tight">{l(ed.degree)}</h3>
              <p className="mt-0.5 text-sm">
                {ed.url ? (
                  <a className="link" href={ed.url} target="_blank" rel="noopener">
                    {ed.school}
                  </a>
                ) : (
                  ed.school
                )}
              </p>
              <p className="mono-sm mt-2 text-muted-foreground">{l(ed.notes)}</p>
            </Reveal>
          ))}
          <Reveal className="surface p-5">
            <h3 className="mono-sm text-accent uppercase">{t("languages")}</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {data.languages.map((lg) => (
                <li key={l(lg.name)}>
                  <span className="font-medium">{l(lg.name)}</span>
                  <span className="text-muted-foreground"> — {l(lg.level)}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="surface p-5">
          <h3 className="flex items-center justify-between font-bold tracking-tight">
            {t("certifications")}
            <span className="mono-sm text-muted-foreground">[{data.certifications.length}]</span>
          </h3>
          <ol className="mt-4 space-y-5 border-l border-line pl-5">
            {data.certifications.map((c) => (
              <li key={c.date + c.issuer} className="relative">
                <span
                  className="absolute top-1.5 left-[-1.6rem] size-2.5 rounded-full border-2 border-surface bg-accent"
                  aria-hidden="true"
                />
                <p className="mono-sm text-muted-foreground">
                  {formatMonth(c.date, lang)} · {c.hours}h · {c.issuer}
                </p>
                <p className="mt-1 text-sm font-medium">{l(c.name)}</p>
                <p className="mono-sm mt-1 text-muted-foreground">{l(c.topics)}</p>
                {c.url && (
                  <a
                    className="mono mt-2 inline-flex items-center gap-1 text-accent hover:underline"
                    href={c.url}
                    target="_blank"
                    rel="noopener"
                  >
                    {t("badge")} <ArrowUpRight className="size-3" />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- GitHub ---------- */

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  "C#": "#178600",
  HTML: "#e34c26",
  TeX: "#3D6117",
};

const langColor = (name: string) => LANG_COLORS[name] ?? "var(--muted-foreground)";

export function GithubSection({ data }: Props) {
  const { t, lang } = useI18n();
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [profile, setProfile] = useState<GithubProfile | null>(null);
  const [failed, setFailed] = useState(false);
  const user = data.profile.github;

  useEffect(() => {
    const ctrl = new AbortController();
    fetchRepos(user, 12, ctrl.signal)
      .then(setRepos)
      .catch(() => !ctrl.signal.aborted && setFailed(true));
    fetchGithubProfile(user, ctrl.signal)
      .then(setProfile)
      .catch(() => {});
    return () => ctrl.abort();
  }, [user]);

  const langs = useMemo(() => {
    const counts = new Map<string, number>();
    repos?.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) ?? 0) + 1));
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, pct: (n / total) * 100 }));
  }, [repos]);

  const stats = [
    { value: profile?.publicRepos, label: t("repos") },
    { value: profile?.followers, label: t("followers") },
    { value: langs.length || undefined, label: "langs" },
  ];

  return (
    <Section
      id="github"
      aside={
        <a href={data.profile.links.github} target="_blank" rel="noopener" className="btn">
          <GitHubIcon className="size-4" /> {t("seeAll")}
        </a>
      }
    >
      {failed ? (
        <p className="surface p-6 text-sm text-muted-foreground">{t("githubError")}</p>
      ) : (
        <>
          <Reveal className="surface grid gap-5 p-5 md:grid-cols-[auto_1fr] md:items-center">
            <dl className="flex flex-wrap gap-x-8 gap-y-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mono-sm mt-1 text-muted-foreground">{s.label}</dt>
                  <dd className="display text-4xl">{s.value ?? "—"}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="mono-sm mb-2 flex justify-between gap-4 text-muted-foreground">
                <span>{t("topLangs")}</span>
                <span className="hidden sm:inline">{t("githubNote")}</span>
              </p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
                {langs.map((lg) => (
                  <span
                    key={lg.name}
                    style={{ width: `${lg.pct}%`, background: langColor(lg.name) }}
                    title={`${lg.name} ${lg.pct.toFixed(0)}%`}
                  />
                ))}
              </div>
              <ul className="mono-sm mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                {langs.map((lg) => (
                  <li key={lg.name} className="inline-flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: langColor(lg.name) }} />
                    {lg.name} {lg.pct.toFixed(0)}%
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(repos?.slice(0, 6) ?? Array.from({ length: 6 }, () => null)).map((repo, i) => (
              <li key={repo?.name ?? i} className="min-w-0">
                {repo ? (
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener"
                    className="surface surface-hover group flex h-full flex-col gap-2 p-4"
                  >
                    <span className="mono flex min-w-0 items-center font-medium">
                      <span className="shrink-0 text-muted-foreground">{user}/</span>
                      <span className="truncate group-hover:text-accent">{repo.name}</span>
                    </span>
                    {repo.description && (
                      <span className="line-clamp-2 text-sm text-muted-foreground">{repo.description}</span>
                    )}
                    <span className="mono-sm mt-auto flex items-center gap-3 pt-1 text-muted-foreground">
                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full" style={{ background: langColor(repo.language) }} />
                          {repo.language}
                        </span>
                      )}
                      {repo.stars > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <StarIcon className="size-3" /> {repo.stars}
                        </span>
                      )}
                      {repo.pushedAt && <span>{relativeTime(repo.pushedAt, lang)}</span>}
                    </span>
                  </a>
                ) : (
                  <div className="surface h-28 animate-pulse p-4">
                    <div className="h-3 w-1/2 rounded bg-muted" />
                    <div className="mt-3 h-3 w-4/5 rounded bg-muted" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

/* ---------- Contato (terminal) ---------- */

export function Contact({ data }: Props) {
  const { t, l, lang } = useI18n();
  const toast = useToast();
  const { profile } = data;
  const file = lang === "pt" ? "contato.txt" : "contact.txt";
  const contactEndpoint = String(import.meta.env.VITE_FORMSPREE_ENDPOINT || "").trim();
  const [senderEmail, setSenderEmail] = useState("");
  const [contactMessage, setContactMessage] = useState(() => t("contactMessage"));
  const [sending, setSending] = useState(false);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContactMessage(t("contactMessage"));
    // A mensagem sugerida acompanha o idioma selecionado no portfólio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    const field = messageInputRef.current;
    if (!field) return;
    field.style.height = "auto";
    const resizeField = () => {
      field.style.height = "auto";
      field.style.height = `${Math.min(field.scrollHeight + 2, 160)}px`;
    };
    resizeField();
    window.addEventListener("resize", resizeField);
    return () => window.removeEventListener("resize", resizeField);
  }, [contactMessage]);

  const sendContactMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = contactMessage.trim();
    if (!message) return;

    if (!contactEndpoint) {
      const subject = lang === "pt" ? "Contato pelo portfólio" : "Portfolio contact";
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n${senderEmail}`)}`;
      return;
    }

    setSending(true);
    try {
      const response = await fetch(contactEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ email: senderEmail, message, _subject: "Contato pelo portfólio" }),
      });
      if (!response.ok) throw new Error("contact request failed");
      setContactMessage("");
      setSenderEmail("");
      toast(lang === "pt" ? "Mensagem enviada com sucesso." : "Message sent successfully.");
    } catch {
      toast(lang === "pt" ? "Não foi possível enviar agora." : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const rows = [
    { k: "email", v: profile.email, href: `mailto:${profile.email}`, copy: true },
    { k: "linkedin", v: "in/victortoledo28", href: profile.links.linkedin },
    { k: "github", v: `@${profile.github}`, href: profile.links.github },
    { k: lang === "pt" ? "curriculo" : "resume", v: "curriculo.pdf", href: profile.resume, download: true },
  ];

  return (
    <Section id="contact">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal>
          <p className="display" style={{ fontSize: "clamp(1.9rem, 4.5vw, 2.75rem)" }}>
            {t("contactTitle")}
          </p>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{t("contactText")}</p>
        </Reveal>

        <Reveal delay={80} className="surface overflow-hidden shadow-xl">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="mono-sm ml-2 text-muted-foreground">~/victor-toledo — zsh</span>
          </div>
          <div className="mono space-y-1 p-5 text-[0.8rem] leading-relaxed">
            <p className="terminal-line">whoami</p>
            <p className="pb-3 text-muted-foreground">
              {profile.fullName} — {l(profile.role)}
            </p>
            <p className="terminal-line">cat {file}</p>
            <ul className="space-y-1.5 pt-1">
              {rows.map((r) => (
                <li key={r.k} className="flex items-center gap-2">
                  <span className="w-[5.5rem] shrink-0 text-accent">{r.k}</span>
                  <a
                    className="link min-w-0 truncate"
                    href={r.href}
                    target={r.download || r.href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener"
                    download={r.download ? RESUME_FILE : undefined}
                  >
                    {r.v}
                  </a>
                  {r.copy && (
                    <button
                      type="button"
                      className="ghost-btn rounded-md p-1"
                      aria-label={t("copyEmail")}
                      onClick={() => copyText(r.v).then((ok) => ok && toast(t("copied")))}
                    >
                      <CopyIcon className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <p className="terminal-line caret pt-3" />
          </div>
        </Reveal>
      </div>

      <form className="whatsapp-compose mt-12 w-full sm:mt-16" onSubmit={sendContactMessage}>
        <label className="mono-sm block text-foreground" htmlFor="contact-email">
          {t("contactEmailLabel")}
        </label>
        <input
          id="contact-email"
          className="contact-email mt-3 block w-full rounded-xl"
          type="email"
          value={senderEmail}
          onChange={(event) => setSenderEmail(event.target.value)}
          autoComplete="email"
          required
        />
        <label className="mono-sm mt-5 block text-foreground" htmlFor="contact-message">
          {t("contactMessageLabel")}
        </label>
        <div className="whatsapp-compose-row mt-3">
          <textarea
            ref={messageInputRef}
            id="contact-message"
            className="block w-full rounded-xl"
            value={contactMessage}
            onChange={(event) => setContactMessage(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            maxLength={500}
            rows={1}
            required
          />
          <button className="whatsapp-send" type="submit" disabled={sending} aria-label={t("contactSend")} title={t("contactSend")}>
            <SendIcon className="size-6" />
          </button>
        </div>
        <p className="mono-sm mt-3 text-right text-muted-foreground">
          {contactMessage.length}/500 · {t("contactHint")}
        </p>
      </form>

      <p className="mono-sm mt-16 border-t border-line pt-4 text-muted-foreground">
        © {new Date().getFullYear()} {profile.fullName}
      </p>
    </Section>
  );
}
