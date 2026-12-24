/* Estado de EXEMPLO do protótipo (o DEFAULT_STATE original do Muse), usado só como dado de teste:
   as réguas são testadas com hábitos, finanças e pessoas de exemplo. O aplicativo real nasce vazio
   (src/seu-ritmo/areas/simulacao-estado-padrao.ts). */
/* SIMULAÇÃO: estado inicial de exemplo do protótipo.
   Submódulo separado de simulacao-estado.ts na auditoria completa
   de 21/12/2026 (o arquivo passava de 1.800 linhas): aqui mora só
   o exemplo que abre na primeira vez, montado a partir das sementes
   de cada área. A leitura segura do estado salvo (parseState) fica
   em simulacao-estado.ts, que importa e reexporta este padrão.
   No aplicativo real isto some: a conta nova nasce vazia e cada
   área lê as suas tabelas no Lakebase/Postgres. */
import {
  DEFAULT_ACTIVITY_TYPES,
  STRAVA_SEED_ACTIVITIES,
} from "../../src/seu-ritmo/areas/atividades-tipos";
import { DEFAULT_FORUM_SUBJECTS } from "../../src/seu-ritmo/areas/categorias";
import {
  DEFAULT_COMMUNITY_CATEGORIES,
  seedCommunities,
} from "../../src/seu-ritmo/areas/comunidades-exemplos";
import { seedChallenges } from "../../src/seu-ritmo/areas/desafios-regras";
import {
  DEFAULT_GOAL_TARGET,
  SIM_STATE_VERSION,
  type SimState,
} from "../../src/seu-ritmo/areas/estado";
import { DEFAULT_LABELS } from "../../src/seu-ritmo/areas/etiquetas";
import { seedFocusSessions } from "../../src/seu-ritmo/areas/foco";
import {
  addDaysKey,
  dateKey,
} from "../../src/seu-ritmo/areas/formatacao";
import { DEFAULT_HOME_ORDER } from "../../src/seu-ritmo/areas/hoje-blocos";
import { DEFAULT_HOME_FOOTER_SHORTCUTS } from "../../src/seu-ritmo/areas/hoje-catalogo";
import {
  DEFAULT_MARKETPLACE_CATEGORIES,
  seedMarketplaceListings,
} from "../../src/seu-ritmo/areas/marketplace-regras";
import { SEED_PRIVATE_MESSAGES } from "../../src/seu-ritmo/areas/pessoas";
import {
  DEFAULT_PEOPLE_PREFS,
  withSeedCompliments,
} from "../../src/seu-ritmo/areas/pessoas-reconhecimento";
import { seedReviews } from "../../src/seu-ritmo/areas/revisao-regras";

export const DEFAULT_STATE: SimState = {
  stateVersion: SIM_STATE_VERSION,
  simDate: dateKey(),
  streak: 12,
  points: 260,
  weekPoints: 80,
  monthPoints: 70,
  actionPoints: 260,
  passPoints: 70,
  passClaimed: [40],
  passMonth: dateKey().slice(0, 7),
  todayClosed: false,
  habitAwarded: [],
  closeRewardDate: null,
  streakFreezeMonth: dateKey().slice(0, 7),
  streakFreezesUsed: 0,
  streakFreezesBonus: 0,
  streakFrozenDate: null,
  streakFreezePending: null,
  checkInTimes: [],
  weeklySummariesShared: [],
  goalTarget: DEFAULT_GOAL_TARGET,
  habits: [
    { id: "correr", labels: ["Saúde"], name: "Correr", icon: "run", meta: "Combinado: correr 3x por semana", weekDone: 2, weekTarget: 3, doneToday: false, chain: ["done", "done", "done", "done", "done", "done"] },
    { id: "ler", labels: ["Pessoal"], name: "Ler 10 páginas", icon: "book", meta: "Combinado: ler 10 páginas por dia", weekDone: 5, weekTarget: 7, doneToday: false, chain: ["done", "done", "done"] },
    { id: "treinar", labels: ["Saúde"], name: "Treinar", icon: "dumbbell", meta: "Combinado: treinar 3x por semana", weekDone: 1, weekTarget: 3, doneToday: false, chain: ["done", "done", "done", "done", "broken"] },
    { id: "meditar", labels: ["Saúde", "Pessoal"], name: "Meditar 5 min", icon: "meditate", meta: "Combinado: meditar todo dia", weekDone: 4, weekTarget: 7, doneToday: false, chain: ["done", "done", "broken", "done", "done", "done", "done"] },
  ],
  friends: withSeedCompliments([
    { id: "ana", name: "Ana Paula", initials: "AP", color: "#00c9a7", action: "Correu 5 km de manhã", detail: "antes do trabalho, no parque", icon: "run", streak: 21, since: "desde outubro", phrase: "É isso! Parabéns pela constância!", points: 1250, weekPoints: 95, monthPoints: 285, cheered: false, close: true, doneToday: true, whenLabel: "há 40 min", minutesAgo: 40, received: [{ from: "Júlia", message: "Você me inspira a não faltar!" }, { from: "Pedro", message: "Constância de outro nível." }], goals: ["Correr 3x por semana", "Dormir antes das 23h"], recentWins: ["Correu 5 km ontem", "Fechou a semana de corrida", "Acordou cedo 5 dias seguidos"] },
    { id: "carlos", name: "Carlos", initials: "CA", color: "#5b8a72", action: "Leu 10 páginas", detail: "terminou o capítulo que estava travado", icon: "book", streak: 8, since: "desde novembro", phrase: "Boa! Um capítulo de cada vez.", points: 420, weekPoints: 40, monthPoints: 120, cheered: false, close: false, doneToday: true, whenLabel: "há 1 h", minutesAgo: 60, received: [{ from: "Rafael", message: "Esse capítulo era o mais difícil!" }], goals: ["Ler 10 páginas por dia"], recentWins: ["Leu 10 páginas ontem", "Terminou o capítulo travado"] },
    { id: "julia", name: "Júlia", initials: "JU", color: "#2b7a5e", action: "Treinou em casa", detail: "30 minutos, sem sair de casa", icon: "dumbbell", streak: 15, since: "desde outubro", phrase: "Parabéns! Você não quebra essa corrente.", points: 980, weekPoints: 80, monthPoints: 240, cheered: false, close: true, doneToday: true, whenLabel: "há 2 h", minutesAgo: 120, received: [{ from: "Ana Paula", message: "Treino feito, dia ganho!" }], goals: ["Treinar 3x por semana", "Beber 2 litros de água"], recentWins: ["Treinou em casa ontem", "Fechou a semana de treino"] },
    { id: "pedro", name: "Pedro", initials: "PE", color: "#4a7fb8", action: "Meditou 10 minutos", detail: "logo ao acordar", icon: "meditate", streak: 30, since: "desde setembro", phrase: "Que calma bonita. Parabéns!", points: 2100, weekPoints: 120, monthPoints: 360, cheered: false, close: true, doneToday: true, whenLabel: "há 3 h", minutesAgo: 180, received: [{ from: "Mariana", message: "Quero chegar nessa calma." }, { from: "Ana Paula", message: "30 dias! Que exemplo." }], goals: ["Meditar todo dia", "Caminhar no fim da tarde"], recentWins: ["Meditou 10 minutos ontem", "Completou 30 dias seguidos"] },
    { id: "mariana", name: "Mariana", initials: "MA", color: "#b85b7f", action: "Caminhou 40 minutos", detail: "com o cachorro, no fim da tarde", icon: "walk", streak: 5, since: "desde dezembro", phrase: "Começo lindo. Segue assim!", points: 160, weekPoints: 30, monthPoints: 90, cheered: false, close: false, doneToday: true, whenLabel: "há 25 min", minutesAgo: 25, received: [{ from: "Júlia", message: "Começo lindo mesmo!" }], goals: ["Caminhar 4x por semana"], recentWins: ["Caminhou 30 minutos ontem"] },
    { id: "rafael", name: "Rafael", initials: "RA", color: "#b89a4a", action: "Leu 10 páginas", detail: "antes de dormir, sem celular", icon: "book", streak: 12, since: "desde novembro", phrase: "É isso aí! Parabéns!", points: 640, weekPoints: 55, monthPoints: 165, cheered: false, close: false, doneToday: true, whenLabel: "há 4 h", minutesAgo: 240, received: [], goals: ["Ler 10 páginas por dia", "Sem celular antes de dormir"], recentWins: ["Leu 10 páginas ontem", "Dormiu sem celular"] },
    { id: "sofia", name: "Sofia", initials: "SO", color: "#7a5bb8", action: "Escreveu no diário", detail: "fechou o dia escrevendo 10 minutos", icon: "write", streak: 9, since: "desde novembro", phrase: "Que bonito fechar o dia assim!", points: 780, weekPoints: 65, monthPoints: 195, cheered: false, close: true, doneToday: true, whenLabel: "há 15 min", minutesAgo: 15, received: [{ from: "Pedro", message: "Escrever clareia tudo." }], goals: ["Escrever no diário todo dia"], recentWins: ["Escreveu no diário ontem", "Fez a revisão do dia"] },
    { id: "lucas", name: "Lucas", initials: "LU", color: "#4a8a8a", action: "Ainda não fez hoje", detail: "costuma caminhar no fim da tarde", icon: "walk", streak: 4, since: "desde dezembro", phrase: "Bora? Um passo de cada vez.", points: 90, weekPoints: 0, monthPoints: 60, cheered: false, close: false, doneToday: false, whenLabel: "ainda hoje", minutesAgo: 999, received: [], goals: ["Caminhar 20 minutos"], recentWins: ["Caminhou 20 minutos ontem"] },
  ]),
  finances: [
    { id: "f1", desc: "Salário", amount: 4500, type: "in", category: "Trabalho", when: "5 dez" },
    { id: "f2", desc: "Trabalho extra", amount: 600, type: "in", category: "Trabalho", when: "12 dez" },
    { id: "f3", desc: "Aluguel", amount: 1500, type: "out", category: "Moradia", when: "10 dez" },
    { id: "f4", desc: "Mercado da semana", amount: 382.4, type: "out", category: "Alimentação", when: "ontem", date: addDaysKey(dateKey(), -1) },
    { id: "f5", desc: "Combustível", amount: 180, type: "out", category: "Transporte", when: "ontem", date: addDaysKey(dateKey(), -1) },
    { id: "f6", desc: "Farmácia", amount: 96.9, type: "out", category: "Saúde", when: "hoje", date: dateKey() },
  ],
  categories: ["Alimentação", "Transporte", "Moradia", "Lazer", "Trabalho", "Saúde"],
  financeBudgets: {},
  labels: [...DEFAULT_LABELS],
  labelStyles: {},
  boards: [
    {
      id: "b1",
      name: "Minha semana",
      cards: [
        { id: "c1", title: "Marcar dentista", col: "todo", quadrant: "agendar", dueToday: false, labels: ["Saúde"], scheduledDate: addDaysKey(dateKey(), 1), fatalDeadline: addDaysKey(dateKey(), 5) },
        { id: "c2", title: "Comprar presente da Helena", col: "todo", quadrant: "fazer", dueToday: true, labels: ["Importante", "Pessoal"], scheduledDate: dateKey(), fatalDeadline: addDaysKey(dateKey(), 2) },
        { id: "c3", title: "Organizar a mesa de trabalho", col: "doing", quadrant: "eliminar", dueToday: false },
        { id: "c4", title: "Pagar a conta de luz", col: "done", quadrant: "fazer", dueToday: true, labels: ["Casa"], doneDate: dateKey() },
        { id: "c5", title: "Separar roupa de corrida", col: "done", quadrant: "agendar", dueToday: false, labels: ["Saúde"], doneDate: addDaysKey(dateKey(), -2) },
      ],
    },
    {
      id: "b2",
      name: "Casa",
      cards: [
        { id: "c6", title: "Trocar a lâmpada da cozinha", col: "todo", quadrant: "delegar", dueToday: false, labels: ["Casa"] },
        { id: "c7", title: "Regar as plantas", col: "doing", quadrant: "fazer", dueToday: true, labels: ["Casa"], fatalDeadline: dateKey() },
        { id: "c8", title: "Lavar o carro", col: "done", quadrant: "delegar", dueToday: false, labels: ["Casa"], doneDate: addDaysKey(dateKey(), -35) },
      ],
    },
  ],
  focusSessions: seedFocusSessions(),
  /* Foco do dia nasce sem escolha: a linha dentro do card inicial da Hoje
     convida a escolher a uma coisa importante */
  dailyFocuses: [],
  focusTimer: null,
  reviews: seedReviews(),
  reviewOptions: { helped: [], hindered: [], tomorrow: [] },
  diary: "",
  publishedHabit: null,
  myPosts: [],
  customWinTypes: [],
  customHabitIcons: [],
  bigGoals: [],
  goalHabitSyncDone: true,
  peoplePrefs: { ...DEFAULT_PEOPLE_PREFS },
  communities: seedCommunities(),
  communityCategories: [...DEFAULT_COMMUNITY_CATEGORIES],
  forumSubjects: [...DEFAULT_FORUM_SUBJECTS],
  marketplaceListings: seedMarketplaceListings(),
  marketplaceCategories: [...DEFAULT_MARKETPLACE_CATEGORIES],
  marketplaceInterested: [],
  marketplaceCompanyInterest: false,
  affiliateJoined: false,
  complimentAwarded: ["ana:constante", "julia:energia", "pedro:confiavel", "pedro:constante", "sofia:incentiva"],
  myComplimentsReceived: { confiavel: 4, constante: 5, incentiva: 3, energia: 2, foco: 4, atleta: 3, "parceiro-treino": 2, acolhe: 2 },
  invitedFriends: 0,
  cheersGivenTotal: 12,
  goalStepsAwarded: [],
  myTestimonials: [
    { id: "dep-me-1", authorId: "ana", text: "É a pessoa que transforma ideia em movimento. Quando ele entra numa comunidade, a conversa ganha vida.", whenLabel: "há 2 dias" },
    { id: "dep-me-2", authorId: "pedro", text: "Corre no sol, incentiva a turma e nunca deixa ninguém para trás. Constância e generosidade no mesmo ritmo.", whenLabel: "semana passada" },
    { id: "dep-me-3", authorId: "sofia", text: "Daqueles que elogiam de verdade e fazem a gente querer continuar. Obrigada por tanto incentivo!", whenLabel: "semana passada" },
  ],
  openedChests: [],
  freeUnlocksOpened: [],
  doublePointsUntil: null,
  surpriseChestOpened: false,
  openedRewards: [],
  challenges: seedChallenges(),
  quizChallenges: [],
  truthMythGames: [],
  retrospectivesShared: [],
  missions: { progress: { cheer: 4, compliment: 0, close: 3, task: 3, focus: 2, review: 2, challenge: 0 }, claimed: [] },
  homeOrder: [...DEFAULT_HOME_ORDER],
  /* Quem já fez hoje, Movimento nas comunidades e Movimento no
     Marketplace nascem recolhidos, cada um com seu resumo;
     Atalhos e os demais, expandidos */
  homeCollapsed: ["conquistas", "comunidades", "marketplace"],
  movimentoBlocksCollapsedDefaultApplied: true,
  connections: {
    notifications: false,
    calendar: false,
    payment: false,
    plan: null,
    paymentMethod: null,
    sheets: false,
    sheetsName: null,
    sheetsLastImport: null,
    calendarLastSync: null,
    stravaLastSync: null,
  },
  calendarEvents: [],
  tutorialSeen: false,
  toolOrder: [],
  homeLayoutVersion: 15,
  fatalDatesSeeded: true,
  categoryTagsSeeded: true,
  noticeDismissedDate: null,
  noticeDismissedKeys: [],
  focusDurationMin: 25,
  activities: STRAVA_SEED_ACTIVITIES.map((a) => ({ ...a })),
  activityTypes: [...DEFAULT_ACTIVITY_TYPES],
  stravaConnected: true,
  assistantMessages: [],
  assistantConversations: [],
  assistantActiveConversationId: null,
  lifeSquares: null,
  assistantDeliveredKeys: [],
  privateMessages: SEED_PRIVATE_MESSAGES.map((m) => ({ ...m })),
  settings: {
      appMode: "simples",
      reminder: true,
      showStreak: true,
      celebrations: true,
      competition: true,
      displayName: "",
      profilePhoto: null,
      startTab: "hoje",
      hideMoney: false,
      largeText: false,
      bottomMenuStyle: "camadas",
      appearance: "escuro",
      /* modo minimalista nasce desligado (21/12/2026):
         ensina no modo normal, colorido, e a pessoa escolhe
         o minimalista depois, no botãozinho no final da
         Hoje, se quiser menos distração */
      minimalistLayout: false,
      liveSimulation: true,
      reminderDays: "todo-dia",
      reviewReminder: true,
      reviewReminderTime: "19:30",
      /* os sete painéis do Painel interativo (20/12/2026),
         Cumprimento primeiro e Sua vida em semanas por último */
      homeCards: [
        "cumprimento-habitos",
        "tarefas", "saldo", "corrida",
        "metas", "revisao", "vida-semanas",
      ],
      homeCardLayout: "padrao",
      homeCardSizes: [
        "metade", "metade", "metade", "metade", "metade",
        "metade", "metade",
      ],
      /* padrão (20/12/2026, depois): o Cumprimento de hábitos
         é o painel fixado no início, integrado à explicação
         como um bloco só e sempre aberto; os outros começam
         minimizados embaixo. A Personalização troca qual
         painel fica fixado (o anterior volta para os
         minimizados), muda o "começa expandido/retraído" dos
         outros e desativa painel */
      homeCardsExpanded: ["cumprimento-habitos"],
      homePinnedPanel: "cumprimento-habitos",
      homeShortcuts: ["metas", "habitos", "quadros", "tarefas", "calendario", "financas"],
      homeFooterShortcuts: [...DEFAULT_HOME_FOOTER_SHORTCUTS],
      quickAddOptions: [
        "habito",
        "postagem",
        "tarefa",
        "atividade",
        "meta",
        "desafio",
        "lancamento",
        "comunidades",
        "revisao",
      ],
    },
};
