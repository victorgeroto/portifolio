import type { L } from "@/lib/types";

export type Mode = "mobile" | "desktop";

export interface Screen {
  src: string;
  title: L;
  caption: L;
  /** Tela reconstituída (não é captura real do app). */
  preview?: boolean;
}

export interface ShowProject {
  slug: string;
  name: string;
  accent: string;
  /** De onde vêm as imagens exibidas nas telas (captura real ou prévia). */
  source: L;
  intro: Record<Mode, L>;
  screens: Record<Mode, Screen[]>;
}

export interface Step {
  kind: "overview" | "screen";
  title: L;
  caption: L;
  /** Imagem exibida no celular/monitor durante a etapa. */
  screen: Screen;
}

const s = (src: string, pt: string, en: string, cpt: string, cen: string, preview?: boolean): Screen => ({
  src,
  title: { pt, en },
  caption: { pt: cpt, en: cen },
  ...(preview ? { preview } : {}),
});

const G = "/projects/greenagri/";
const T = "/projects/techweek/";
const C = "/projects/creatorflow/";
const IC = "/projects/iniciacao-cientifica/";

/** Ordem: GreenAgri → Tech Week → CreatorFlow → Iniciação Científica. */
export const SHOW_PROJECTS: ShowProject[] = [
  {
    slug: "greenagri",
    name: "GreenAgri",
    accent: "#8ccf72",
    source: { pt: "Capturas reais do repositório", en: "Real captures from the repository" },
    intro: {
      mobile: {
        pt: "No campo, a operação da fazenda cabe na mão e funciona até sem sinal.",
        en: "Out in the field, farm operations fit in one hand and work even without signal.",
      },
      desktop: {
        pt: "No escritório, o painel web reúne fazendas, estoque, lavouras, frota, equipe e sensores.",
        en: "At the office, the web app brings together farms, inventory, crops, fleet, team and sensors.",
      },
    },
    screens: {
      desktop: [
        s(G + "desktop-login.png", "Entrada", "Sign-in", "Tela de acesso com fotos do campo.", "Sign-in screen with field photos."),
        s(G + "dashboard.png", "Visão geral", "Overview", "Carrossel do campo com safra, área e clima, e os indicadores do dia.", "Field carousel with harvest, area and weather, plus daily KPIs."),
        s(G + "desktop-fazendas.png", "Várias fazendas", "Multiple farms", "Troca de fazenda no menu; cada uma com dados isolados.", "Farm switcher in the menu; each with isolated data."),
        s(G + "inventory.png", "Estoque", "Inventory", "Produtos com foto, saldo, mínimo e situação; a saída não passa do saldo.", "Products with photo, balance, minimum and status; outflows cannot exceed stock."),
        s(G + "desktop-mapa.png", "Lavouras no mapa", "Crops on the map", "Talhões coloridos pela situação da lavoura em campo agora.", "Fields colored by the current crop status."),
        s(G + "harvest-map.png", "Mapa por safra", "Map by season", "Áreas e rotação de culturas filtradas pela safra 2025/26.", "Areas and crop rotation filtered by the 2025/26 season."),
        s(G + "desktop-alocar.png", "Frota", "Fleet", "Máquinas com horímetro, revisões e alocação de operador.", "Machines with hour meter, maintenance and operator allocation."),
        s(G + "desktop-equipe.png", "Equipe de campo", "Field team", "Quem está disponível, em atividade ou ausente, com regras contra conflitos.", "Who is available, busy or away, with conflict rules."),
        s(G + "desktop-silo.png", "Sensor do silo", "Silo sensor", "Nível e temperatura do grão, comparados com o estoque lançado.", "Grain level and temperature, compared with recorded stock."),
        s(G + "desktop-rastreador.png", "Rastreador da colheitadeira", "Harvester tracker", "Trajeto no mapa e velocidade; a colheita começa sozinha no talhão.", "Route on the map and speed; harvest starts automatically in the field."),
      ],
      mobile: [
        s(G + "mobile-dashboard.png", "Visão geral", "Overview", "Resumo da operação com clima, safra e atalhos.", "Operation summary with weather, harvest and shortcuts."),
        s(G + "mobile-offline.png", "Estoque offline", "Offline inventory", "Lançamento sem sinal, com o selo Na fila até sincronizar.", "Entry without signal, marked as queued until it syncs."),
        s(G + "mobile-talhao.png", "Talhão", "Field", "Lavouras da safra, histórico de status e conclusão da colheita.", "Season crops, status history and harvest completion."),
        s(G + "mobile-campo.png", "Campo conectado", "Connected field", "Sensores ESP32 e alertas de silo, bateria e umidade do solo.", "ESP32 sensors and silo, battery and soil moisture alerts."),
      ],
    },
  },
  {
    slug: "techweek",
    name: "Tech Week SENAI",
    accent: "#e11d2a",
    source: { pt: "Capturas reais de techweeksenai.com/2025", en: "Real captures from techweeksenai.com/2025" },
    intro: {
      mobile: {
        pt: "Hotsite mobile-first: a maior parte do público acessa a programação pelo celular.",
        en: "Mobile-first hotsite: most attendees check the schedule on their phones.",
      },
      desktop: {
        pt: "Hotsite da Semana de Tecnologia 2025 da Faculdade SENAI Sorocaba, com inscrição pelo Even3.",
        en: "Hotsite for SENAI Sorocaba Technology Week 2025, with registration through Even3.",
      },
    },
    screens: {
      desktop: [
        s(T + "desktop-hero.jpg", "Abertura", "Hero", "Datas, chamada do evento e acesso à programação.", "Dates, event headline and access to the schedule."),
        s(T + "desktop-about.jpg", "Por que participar", "Why attend", "Os motivos para participar dos três dias de evento.", "Reasons to join the three-day event."),
        s(T + "desktop-schedule.jpg", "Agenda", "Schedule", "Palestras por dia, com sala, palestrante e botão de inscrição.", "Talks by day, with room, speaker and sign-up button."),
      ],
      mobile: [
        s(T + "mobile-hero.jpg", "Abertura", "Hero", "Chamada do evento adaptada à tela pequena.", "Event headline adapted to small screens."),
        s(T + "mobile-about.jpg", "Por que participar", "Why attend", "Conteúdo empilhado para leitura no celular.", "Stacked content for reading on the phone."),
        s(T + "mobile-schedule.jpg", "Agenda", "Schedule", "Programação em cartões, um abaixo do outro.", "Schedule in stacked cards."),
      ],
    },
  },
  {
    slug: "creatorflow",
    name: "CreatorFlow",
    accent: "#00d4aa",
    source: { pt: "Telas reais do app · dados de demonstração", en: "Real app screens · demo data" },
    intro: {
      mobile: {
        pt: "Landing e cadastro responsivos; o painel ainda é pensado para desktop.",
        en: "Responsive landing and sign-up; the dashboard is still desktop-first.",
      },
      desktop: {
        pt: "SaaS financeiro para criadores MEI: receitas, alunos, DAS e planos em um painel.",
        en: "Finance SaaS for MEI creators: income, students, tax and plans in one dashboard.",
      },
    },
    screens: {
      desktop: [
        s(C + "real-desktop-landing.jpg", "Landing page", "Landing page", "Proposta de valor e entrada para o cadastro.", "Value proposition and sign-up entry point."),
        s(C + "real-desktop-login.jpg", "Login", "Login", "Acesso com e-mail e senha, autenticado por JWT.", "Email and password sign-in, authenticated with JWT."),
        s(C + "real-desktop-register.jpg", "Cadastro", "Sign-up", "Criação de conta já com login automático.", "Account creation with automatic sign-in."),
        s(C + "real-desktop-dashboard.jpg", "Dashboard", "Dashboard", "Receita do mês, alunos, DAS e limite anual do MEI.", "Monthly revenue, students, tax due date and MEI annual limit."),
        s(C + "real-desktop-alunos.jpg", "Alunos", "Students", "Cadastro e status de alunos e mentorados.", "Student and mentee records and status."),
        s(C + "real-desktop-mei.jpg", "Painel MEI", "MEI panel", "DAS do ano, DASN-SIMEI e uso do limite de faturamento.", "Yearly tax payments, annual filing and revenue limit."),
        s(C + "real-desktop-planos.jpg", "Planos", "Plans", "Planos de assinatura, com checkout pelo Stripe.", "Subscription plans with Stripe checkout."),
      ],
      mobile: [
        s(C + "real-mobile-landing.jpg", "Landing mobile", "Mobile landing", "A proposta de valor no celular.", "The value proposition on a phone."),
        s(C + "real-mobile-login.jpg", "Login mobile", "Mobile login", "Acesso adaptado à tela pequena.", "Sign-in adapted to small screens."),
        s(C + "real-mobile-register.jpg", "Cadastro mobile", "Mobile sign-up", "Formulário de conta no celular.", "Account form on a phone."),
        s(C + "dashboard-mobile.png", "Dashboard (prévia)", "Dashboard (preview)", "Como o painel fica numa versão mobile.", "How the dashboard looks in a mobile version.", true),
        s(C + "finance-mobile.png", "Financeiro (prévia)", "Finance (preview)", "Entradas, saídas e transações na tela pequena.", "Income, expenses and transactions on a small screen.", true),
      ],
    },
  },
  {
    slug: "iniciacao-cientifica",
    name: "Iniciação Científica",
    accent: "#38bdf8",
    source: { pt: "Capturas reais do protótipo rodando em Docker", en: "Real captures of the prototype running on Docker" },
    intro: {
      mobile: {
        pt: "A interface da pesquisa também é responsiva: métricas e gráficos legíveis no celular.",
        en: "The research interface is responsive too: metrics and charts readable on a phone.",
      },
      desktop: {
        pt: "Interface web do experimento: a mesma aplicação em três organizações internas, com os resultados lado a lado.",
        en: "Web interface for the experiment: the same app in three internal organizations, with results side by side.",
      },
    },
    screens: {
      desktop: [
        s(IC + "desktop-login.jpg", "Entrada", "Sign-in", "Uma conta criada nas três APIs ao mesmo tempo, cada uma com o próprio banco.", "One account created on all three APIs at once, each with its own database."),
        s(IC + "desktop-tarefas.jpg", "Aplicação", "Application", "A mesma aplicação de tarefas em módulo único, camadas ou Clean, com o tempo de cada requisição.", "The same task app as single module, layered or Clean, with the time of each request."),
        s(IC + "desktop-metricas.jpg", "Métricas de código", "Code metrics", "LOC, fan-out e cobertura: 205, 356 e 565 linhas; cobertura de negócio de 78%, 96% e 94%.", "LOC, fan-out and coverage: 205, 356 and 565 lines; business coverage of 78%, 96% and 94%."),
        s(IC + "desktop-carga.jpg", "Teste de carga", "Load test", "Mesmo cenário nas três APIs, com ordem rotacionada, gráficos de vazão e latência e exportação CSV.", "Same scenario on all three APIs, rotated order, throughput and latency charts and CSV export."),
        s(IC + "desktop-metodo.jpg", "Método", "Method", "Variáveis controladas, procedimento de medição e limitações do experimento.", "Controlled variables, measurement procedure and limitations of the experiment."),
      ],
      mobile: [
        s(IC + "mobile-login.jpg", "Entrada", "Sign-in", "Apresentação da pesquisa e acesso no celular.", "Research overview and sign-in on a phone."),
        s(IC + "mobile-metricas.jpg", "Métricas", "Metrics", "Gráficos de código empilhados para a tela pequena.", "Code charts stacked for small screens."),
        s(IC + "mobile-carga.jpg", "Teste de carga", "Load test", "Vazão e latência das três versões, lado a lado.", "Throughput and latency of the three versions, side by side."),
        s(IC + "mobile-metodo.jpg", "Método", "Method", "As três organizações descritas com as pastas de cada uma.", "The three organizations described with their folders."),
      ],
    },
  },
];

/** Etapa 1 = visão geral com o boneco; depois, uma etapa por tela. */
export function buildSteps(project: ShowProject, mode: Mode): Step[] {
  const screens = project.screens[mode];
  return [
    {
      kind: "overview",
      title: { pt: "Visão geral", en: "Overview" },
      caption: project.intro[mode],
      screen: screens[0],
    },
    ...screens.map((screen) => ({ kind: "screen" as const, title: screen.title, caption: screen.caption, screen })),
  ];
}
