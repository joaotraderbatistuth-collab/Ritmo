/* Área: Hoje (catálogo) — quais cartões e atalhos podem morar
   na tela inicial, disposições e leitura segura do que a
   pessoa escolheu. Separado do App.tsx na reorganização por
   áreas (bastidores para o sócio): o catálogo não conhece o
   estado; a tela da Hoje (ainda no App) recebe os números de
   cada área e monta os cartões. Moeda secundária não entra
   no catálogo: liga/divisão, passe, missões, baús e selos
   moram em Conquistas, no Eu — cartão ou atalho salvo antigo
   com uma delas é descartado na leitura e o espaço completa
   com o padrão. */
import type { HomeAccess } from "./acesso";
import {
BookOpen,
CalendarCheck,
CalendarDays,
Flag,
Footprints,
Hourglass,
LayoutGrid,
MessagesSquare,
Repeat,
Store,
Target,
Timer,
UserPlus,
Trophy,
Wallet,
type LucideIcon,
} from "lucide-react";
export { homeAccessAllowed, type HomeAccess } from "./acesso";

/* ---------- cartões da tela inicial (editáveis na Personalização) ---------- */

/* os cartões junto da chama: a pessoa escolhe a disposição e o que
   aparece em cada espaço, na Personalização. O padrão traz
   sete painéis (20/12/2026: o cumprimento de hábitos entrou
   como painel fixado no início; Comunidades,
   Chama/Constância/Planta, Foco rápido, Vitórias e Desafios
   saíram a pedido do Maurício). Quem quiser muda para
   seis ou cinco, ou cria os próprios espaços — sempre
   bloquinho metade/metade, 2 por 2, sem card esticado
   (20/12/2026). Cada
   espaço é preenchido com uma das opções prontas abaixo, sem
   repetir. A escolha fica salva como a pessoa deixou, e trocar de
   disposição não perde o que ela já tinha escolhido. */
export type HomeCardId =
  | "cumprimento-habitos" | "semana-numeros" | "constancia-chama"
  | "habitos" | "corrente" | "calendario" | "proximo-passo" | "revisao"
  | "diario" | "tarefas-hoje" | "prazo-fatal"
  | "tarefas" | "quadros" | "agenda"
  | "metas" | "metas-progresso" | "foco"
  | "corrida" | "atividades-semana" | "atividades-mes" | "ultima-atividade" | "strava"
  | "saldo" | "resultado-mes" | "gastos-mes" | "recorrentes"
  | "incentivos" | "vitorias" | "minhas-vitorias" | "desafios" | "jogos"
  | "amigos" | "elogios" | "depoimentos"
  | "comunidades" | "forum" | "enquetes" | "marketplace" | "meus-anuncios"
  /* moedas secundárias (pontos, liga/divisão, passe, missões,
     baús e selos) não são cartão da Hoje: moram dentro de
     Conquistas, no Eu (item 4 da auditoria, aprovado pelo
     Maurício em 18/12/2026). Na frente ficam chama, corrente
     e planta. Cartão salvo antigo com uma delas é descartado
     na leitura e o espaço completa com o padrão */
  | "planta" | "perfil"
  | "notificacoes" | "mensagens" | "assistente" | "afiliados" | "resumo-semana"
  | "retrospectiva" | "etiquetas" | "ferramentas" | "busca"
  /* Sua vida em semanas (20/12/2026): semanas vividas,
     restantes e percentual, com botão para o quadro e para
     a respiração guiada */
  | "vida-semanas";

/* catálogo enxuto de painéis da Hoje (limpeza de 20/12/2026,
   pedido do Maurício: só opções práticas, bem menos, fácil de
   escolher): 13 painéis que resumem o dia de verdade, em três
   grupos. O primeiro é o Acompanhamento de cumprimento de
   hábitos (20/12/2026, depois): ele saiu de cima da explicação,
   ganhou nome próprio e virou o painel fixado no início,
   movível, expandido detalhado no padrão (só ele); dá para
   minimizar e, na Personalização, mudar o "começa expandido"
   e desligar. Saíram as variações do mesmo assunto (atividades
   semana/mês/última/Strava viraram Corrida na semana; saldo/
   resultado/gastos/recorrentes viraram Saldo e gasto de hoje;
   incentivos/amigos/elogios/depoimentos/forum/enquetes/
   marketplace e afins saíram — moram nas áreas deles). Cartão
   salvo antigo fora da lista é descartado na leitura
   (sanitizeHomeCards) e o espaço completa com o padrão, sem
   apagar o resto da escolha. */
export const HOME_CARD_OPTIONS: {
  id: HomeCardId;
  label: string;
  icon: LucideIcon;
  group: string;
  hint: string;
}[] = [
  { id: "cumprimento-habitos", label: "Cumprimento de hábitos", icon: CalendarCheck, group: "Dia a dia", hint: "percentual da semana e o que falta em cada hábito" },
  /* Semana em números mora dentro de Atividades e semana
     (20/12/2026): Atividades + Semana juntos num painel só, e
     o percentual do Perto de completar fica sozinho no
     Cumprimento de hábitos, sem misturar */
  /* Chama/constância/planta saiu dos Painéis (20/12/2026):
     já mora em Conquistas. Semana + Perto de completar moram
     juntos no Cumprimento de hábitos. */
  { id: "tarefas", label: "Tarefas e matriz", icon: Flag, group: "Dia a dia", hint: "abertas, para hoje, matriz de prioridades e prazo fatal destacado" },
  { id: "revisao", label: "Revisão do dia", icon: BookOpen, group: "Dia a dia", hint: "feita ou pendente hoje" },
  { id: "metas", label: "Metas", icon: Target, group: "Seu ritmo", hint: "percentual das metas, prazos e próximo passo" },
  { id: "corrida", label: "Atividades e semana", icon: Footprints, group: "Seu ritmo", hint: "atividades e a semana em números, com gráficos" },
  { id: "saldo", label: "Financeiro do mês", icon: Wallet, group: "Seu ritmo", hint: "entrou, gastou, percentual e a categoria que mais pesou no mês" },
  /* Desafios saiu dos Painéis (20/12/2026, a pedido do
     Maurício): mora no Juntos; quem tinha salvo perde o
     painel na leitura, sem tocar nos outros */
  { id: "vida-semanas", label: "Sua vida em semanas", icon: Hourglass, group: "Seu ritmo", hint: "semanas vividas, restantes e percentual, com o quadro e a respiração" },
];

export const HOME_CARD_GROUPS: string[] = [
  ...new Set(HOME_CARD_OPTIONS.map((o) => o.group)),
];

/* acesso de cada cartão/atalho no Modo Simples: a régua mora
   em areas/acesso.ts (grátis, baú ou Completo); aqui fica só
   o acesso de cada item do catálogo. A escolha salva não é
   apagada: no Simples a tela mostra o liberado e o pago
   bloqueado, e ao voltar ao Completo a escolha original
   reaparece */
export const HOME_CARD_ACCESS: Record<HomeCardId, HomeAccess> = {
  /* só no Completo, como o Painel interativo inteiro */
  "cumprimento-habitos": "completo",
  "semana-numeros": "completo",
  "constancia-chama": "completo",
  habitos: "gratis",
  corrente: "gratis",
  calendario: "completo",
  "proximo-passo": "gratis",
  revisao: "revisao",
  diario: "revisao",
  "tarefas-hoje": "gratis",
  "prazo-fatal": "gratis",
  tarefas: "gratis",
  quadros: "completo",
  agenda: "gratis",
  metas: "gratis",
  "metas-progresso": "gratis",
  foco: "completo",
  corrida: "atividades",
  "atividades-semana": "atividades",
  "atividades-mes": "atividades",
  "ultima-atividade": "atividades",
  strava: "atividades",
  saldo: "gratis",
  "resultado-mes": "gratis",
  "gastos-mes": "gratis",
  recorrentes: "gratis",
  incentivos: "gratis",
  vitorias: "gratis",
  "minhas-vitorias": "gratis",
  desafios: "completo",
  jogos: "completo",
  amigos: "completo",
  elogios: "gratis",
  depoimentos: "gratis",
  comunidades: "gratis",
  forum: "gratis",
  enquetes: "gratis",
  marketplace: "completo",
  "meus-anuncios": "completo",
  planta: "completo",
  perfil: "gratis",
  notificacoes: "gratis",
  mensagens: "completo",
  assistente: "gratis",
  afiliados: "completo",
  "resumo-semana": "completo",
  retrospectiva: "completo",
  etiquetas: "completo",
  ferramentas: "gratis",
  busca: "gratis",
  /* painel só do Completo, como o Painel interativo inteiro;
     no Simples a Sua Vida em Semanas é um dos módulos que
     a pessoa escolhe nos baús do gratuito */
  "vida-semanas": "completo",
};

/* os sete de partida do Painel interativo (20/12/2026): o
   Cumprimento de hábitos fixado no início, aberto
   detalhado no padrão (só ele), e Sua vida em semanas por
   último; os outros começam retraídos. Migrações na leitura
   do estado, em simulacao-estado.ts (v13: Sua vida em
   semanas no fim; v14/v15: Cumprimento fixado no início e só
   ele expandido no padrão) */
export const DEFAULT_HOME_CARDS: HomeCardId[] = [
  "cumprimento-habitos",
  "tarefas", "saldo", "corrida",
  "metas", "revisao",
  "vida-semanas",
];

/* painel fixado no início do Painel interativo (20/12/2026,
   depois): ele mora integrado à explicação, como um bloco só,
   sempre aberto; os outros ficam minimizados embaixo. De
   partida é o Cumprimento de hábitos, e na Personalização a
   pessoa troca qual painel fica fixado — o escolhido se adapta
   à explicação e o anterior volta para os minimizados. O
   fixado é sempre o primeiro dos ativos e não move no
   Reordenar; desligar o fixado passa o lugar para o próximo
   ativo, para nunca ficar sem bloco no início */
export const DEFAULT_PINNED_HOME_PANEL: HomeCardId = "cumprimento-habitos";

export function sanitizePinnedHomePanel(
  value: unknown,
  activeIds: readonly HomeCardId[],
): HomeCardId {
  if (
    typeof value === "string" &&
    activeIds.includes(value as HomeCardId)
  ) {
    return value as HomeCardId;
  }
  if (activeIds.includes(DEFAULT_PINNED_HOME_PANEL)) {
    return DEFAULT_PINNED_HOME_PANEL;
  }
  return activeIds[0] ?? DEFAULT_PINNED_HOME_PANEL;
}

/* disposição dos cartões: todo espaço é bloquinho metade da
   largura, 2 por 2, sem card esticado (20/12/2026). As três
   prontas têm quantidades fixas; na personalizada quem cria
   os espaços é a pessoa. */
export type HomeCardSize = "metade" | "inteiro";
export type HomeCardLayout = "padrao" | "seis" | "destaque" | "personalizado";

export const HOME_CARD_LAYOUTS: {
  id: HomeCardLayout;
  label: string;
  hint: string;
  sizes: HomeCardSize[] | null;
}[] = [
  {
    id: "padrao",
    label: "Padrão · 7 painéis",
    hint: "Cumprimento de hábitos, os cinco de sempre e Sua vida em semanas, um embaixo do outro.",
    sizes: [
      "metade", "metade", "metade", "metade", "metade",
      "metade", "metade",
    ],
  },
  {
    id: "seis",
    label: "Seis cartões",
    hint: "Dois por linha, em três linhas.",
    sizes: ["metade", "metade", "metade", "metade", "metade", "metade"],
  },
  {
    id: "destaque",
    label: "Cinco cartões",
    hint: "Bloquinhos metade/metade, dois por linha.",
    sizes: ["metade", "metade", "metade", "metade", "metade"],
  },
  {
    id: "personalizado",
    label: "Personalizado",
    hint: "Você cria os espaços: bloquinhos metade/metade, quantos quiser.",
    sizes: null,
  },
];

export function sanitizeHomeCardLayout(value: unknown): HomeCardLayout {
  return value === "seis" || value === "destaque" || value === "personalizado"
    ? value
    : "padrao";
}

/* espaços da disposição personalizada: de 1 até um para cada opção
   pronta; sem nada salvo, começa igual ao padrão de oito */
export function sanitizeHomeCardSizes(value: unknown): HomeCardSize[] {
  const sizes: HomeCardSize[] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      /* card esticado saiu (20/12/2026): espaço salvo como
         inteiro volta como bloquinho metade/metade, 2 por 2 */
      if (item === "metade" || item === "inteiro") sizes.push("metade");
      if (sizes.length === HOME_CARD_OPTIONS.length) break;
    }
  }
  return sizes.length > 0
    ? sizes
    : [
        "metade", "metade", "metade", "metade", "metade",
        "metade", "metade",
      ];
}

/* os espaços da disposição escolhida, na ordem em que aparecem */
export function homeCardSizesFor(settings: {
  homeCardLayout?: unknown;
  homeCardSizes?: unknown;
}): HomeCardSize[] {
  const layout = HOME_CARD_LAYOUTS.find(
    (l) => l.id === sanitizeHomeCardLayout(settings.homeCardLayout),
  );
  return layout?.sizes ?? sanitizeHomeCardSizes(settings.homeCardSizes);
}

/* os cartões de cada espaço, sem repetir: o que a pessoa escolheu
   vem primeiro, na ordem dela; o que faltar completa com o padrão
   e depois com as outras opções prontas */
export function sanitizeHomeCards(
  value: unknown,
  count = 4,
  allowed?: ReadonlySet<HomeCardId>,
): HomeCardId[] {
  const valid = new Set(
    HOME_CARD_OPTIONS.map((o) => o.id).filter(
      (id) => !allowed || allowed.has(id),
    ),
  );
  const chosen: HomeCardId[] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === "string" && valid.has(item as HomeCardId) && !chosen.includes(item as HomeCardId)) {
        chosen.push(item as HomeCardId);
      }
      if (chosen.length === count) break;
    }
  }
  for (const id of [...DEFAULT_HOME_CARDS, ...HOME_CARD_OPTIONS.map((o) => o.id)]) {
    if (chosen.length === count) break;
    if (valid.has(id) && !chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}

/* ---------- atalhos rápidos (o bloco antigo saiu da Hoje na
   enxugada de 18/12/2026; na mesma noite o Maurício aprovou
   atalhos personalizáveis embaixo dos blocos (quatro de
   partida, mais pelo botão "Mais atalhos"), sem repetir o que
   já está na Hoje — ver DEFAULT_HOME_FOOTER_SHORTCUTS no fim
   desta seção. Em 19/12/2026 os atalhos (e os cartões) entraram
   também no Simples, depois dos cartões e antes do cartão dos
   baús no final. O catálogo e a escolha antiga de seis
   continuam lendo sem erro. Em 20/12/2026 Afiliados entrou no
   catálogo como opção da Personalização, sem virar atalho
   padrão) ---------- */

/* quadradinhos do fim da Hoje, em grade de três colunas (menores
   que a grade de dois dos cartões de cima), cada um com a sua
   cor: começa com seis e a pessoa escolhe quais aparecem e em
   que ordem na Personalização — dá para trocar e acrescentar
   mais, só entre áreas que já existem. Tocar num atalho leva
   para a área (diferente do botão +, que já cria a coisa).
   Afiliados é opção do catálogo (20/12/2026), no fim da lista:
   quem quiser põe como atalho na Personalização, mas ele não
   é atalho padrão — o cartão dele, com os ganhos, já mora na
   Hoje e leva para o programa */
export type HomeShortcutId =
  | "marketplace"
  | "habitos"
  | "metas"
  | "ranking"
  | "quadros"
  | "financas"
  | "tarefas"
  | "atividades"
  | "foco"
  | "revisao"
  | "comunidades"
  | "desafios"
  | "calendario"
  | "afiliados";
  /* Ranking entrou no catálogo em 20/12/2026, a pedido do
     Maurício: quem quiser põe o Ranking como atalho da Hoje
     (e é também um caminho de volta para reativar a
     competição desativada). Evolução (missões e baús)
     continua fora: mora em Conquistas, no Eu */

export const HOME_SHORTCUT_OPTIONS: {
  id: HomeShortcutId;
  label: string;
  icon: LucideIcon;
  color: string;
  soft: string;
}[] = [
  { id: "metas", label: "Metas", icon: Target, color: "var(--orange)", soft: "var(--orange-soft)" },
  /* logo depois de Metas: como Metas já é atalho de partida,
     o "Mais atalhos" da Personalização traz o Ranking primeiro */
  { id: "ranking", label: "Ranking", icon: Trophy, color: "var(--gold)", soft: "var(--gold-soft)" },
  { id: "habitos", label: "Hábitos", icon: Repeat, color: "var(--green)", soft: "var(--green-soft)" },
  { id: "quadros", label: "Quadros", icon: LayoutGrid, color: "var(--blue)", soft: "var(--blue-soft)" },
  { id: "tarefas", label: "Tarefas", icon: Flag, color: "var(--gold)", soft: "var(--gold-soft)" },
  { id: "financas", label: "Finanças", icon: Wallet, color: "var(--cyan)", soft: "var(--cyan-soft)" },
  { id: "marketplace", label: "Marketplace", icon: Store, color: "var(--blue)", soft: "var(--blue-soft)" },
  { id: "atividades", label: "Atividades", icon: Footprints, color: "var(--orange)", soft: "var(--orange-soft)" },
  { id: "foco", label: "Foco rápido", icon: Timer, color: "var(--purple)", soft: "var(--purple-soft)" },
  { id: "revisao", label: "Revisão do dia", icon: BookOpen, color: "var(--blue)", soft: "var(--blue-soft)" },
  { id: "comunidades", label: "Comunidades", icon: MessagesSquare, color: "var(--accent)", soft: "var(--green-soft)" },
  { id: "desafios", label: "Desafios", icon: Target, color: "var(--pink)", soft: "var(--pink-soft)" },
  { id: "calendario", label: "Minha constância", icon: CalendarDays, color: "var(--cyan)", soft: "var(--cyan-soft)" },
  /* Afiliados por último de propósito (20/12/2026): opção na
     Personalização, sem ser atalho padrão e sem passar na
     frente de quem o "Mais atalhos" já trazia primeiro */
  { id: "afiliados", label: "Afiliados", icon: UserPlus, color: "var(--gold)", soft: "var(--gold-soft)" },
];

/* os seis atalhos de partida, cada um na sua cor: Metas,
   Hábitos, Quadros, Tarefas, Calendário e Finanças — sem
   moeda secundária na frente (liga/divisão, passe, missões,
   baús e selos moram em Conquistas, no Eu) */
export const HOME_SHORTCUT_ACCESS: Record<HomeShortcutId, HomeAccess> = {
  marketplace: "completo",
  habitos: "gratis",
  metas: "gratis",
  /* Ranking é do Completo, como a própria área: no Simples
     ele não aparece entre os atalhos nem é oferecido */
  ranking: "completo",
  quadros: "completo",
  financas: "gratis",
  tarefas: "gratis",
  atividades: "atividades",
  foco: "completo",
  revisao: "revisao",
  comunidades: "gratis",
  desafios: "completo",
  calendario: "completo",
  /* Afiliados é do Completo, como o próprio programa: no
     Simples não é oferecido como atalho na Personalização */
  afiliados: "completo",
};

export const DEFAULT_HOME_SHORTCUTS: HomeShortcutId[] = [
  "metas",
  "habitos",
  "quadros",
  "tarefas",
  "calendario",
  "financas",
];

/* a escolha da pessoa, na ordem dela, sem repetir e só com áreas
   que existem; sem escolha salva (ou vazia), valem os seis de
   partida */
export function sanitizeHomeShortcuts(value: unknown): HomeShortcutId[] {
  if (!Array.isArray(value)) return [...DEFAULT_HOME_SHORTCUTS];
  const valid = new Set(HOME_SHORTCUT_OPTIONS.map((o) => o.id));
  const chosen: HomeShortcutId[] = [];
  for (const item of value) {
    if (
      typeof item === "string" &&
      valid.has(item as HomeShortcutId) &&
      !chosen.includes(item as HomeShortcutId)
    ) {
      chosen.push(item as HomeShortcutId);
    }
  }
  return chosen.length > 0 ? chosen : [...DEFAULT_HOME_SHORTCUTS];
}

/* os atalhos embaixo dos blocos da Hoje (decisão do Maurício
   em 18/12/2026; no Simples também, desde 19/12/2026, depois
   dos cartões e antes do cartão dos baús no final): vêm depois
   de chama, hábitos, tarefas e cartões, sem repetir o que já
   está nela
   — por isso o padrão é Metas, Quadros, Atividades e Revisão
   do dia, áreas que não moram na Hoje. A pessoa troca cada um
   na Personalização, entre as opções do catálogo acima, sem
   repetir; no fim da seção, o botão "Mais atalhos" acrescenta
   outros para quem quiser mais que os quatro de partida (e o
   que foi acrescentado dá para tirar, voltando aos quatro). */
export const DEFAULT_HOME_FOOTER_SHORTCUTS: HomeShortcutId[] = [
  "metas",
  "quadros",
  "atividades",
  "revisao",
];

/* atalhos do Simples: só 8 no total (pedido do Maurício em
   20/12/2026, à noite — antes eram 10) — os 4 liberados mais
   úteis (os quatro de partida filtrados pelo acesso, na ordem
   consolidada) e estes 4 bloqueados, escritos Bloqueado com
   cadeado, para atrair para o Completo: Marketplace,
   Afiliados, Ranking e Desafios (na ordem consolidada do
   catálogo). Os outros pagos não aparecem nos atalhos do
   Simples. No Completo nada muda. */
export const SIMPLE_HOME_BLOCKED_SHORTCUTS: HomeShortcutId[] = [
  "ranking",
  "marketplace",
  "desafios",
  "afiliados",
];

/* pelo menos os quatro de partida, sem repetir e só com áreas
   que existem: o que a pessoa escolheu vem primeiro, na ordem
   dela — inclusive os que ela acrescentou pelo "Mais atalhos",
   até o catálogo inteiro; o que faltar para os quatro completa
   com o padrão e depois com as outras opções */
export function sanitizeHomeFooterShortcuts(
  value: unknown,
  allowed?: ReadonlySet<HomeShortcutId>,
): HomeShortcutId[] {
  const valid = new Set(
    HOME_SHORTCUT_OPTIONS.map((o) => o.id).filter(
      (id) => !allowed || allowed.has(id),
    ),
  );
  const chosen: HomeShortcutId[] = [];
  if (Array.isArray(value)) {
    for (const item of value) {
      if (
        typeof item === "string" &&
        valid.has(item as HomeShortcutId) &&
        !chosen.includes(item as HomeShortcutId)
      ) {
        chosen.push(item as HomeShortcutId);
      }
    }
  }
  for (const id of [
    ...DEFAULT_HOME_FOOTER_SHORTCUTS,
    ...HOME_SHORTCUT_OPTIONS.map((o) => o.id),
  ]) {
    if (chosen.length >= DEFAULT_HOME_FOOTER_SHORTCUTS.length) break;
    if (valid.has(id) && !chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
