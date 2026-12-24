/* SIMULAÇÃO: estado inicial de exemplo do protótipo.
   Submódulo separado de simulacao-estado.ts na auditoria completa
   de 21/12/2026 (o arquivo passava de 1.800 linhas): aqui mora só
   o exemplo que abre na primeira vez, montado a partir das sementes
   de cada área. A leitura segura do estado salvo (parseState) fica
   em simulacao-estado.ts, que importa e reexporta este padrão.
   No aplicativo real isto some: a conta nova nasce vazia e cada
   área lê as suas tabelas no Lakebase/Postgres.
   APLICATIVO REAL (v217 no repositório Ritmo): este padrão já é a
   conta nova VAZIA — sem pessoas, postagens, mensagens, anúncios,
   desafios, atividades, histórico nem pontos de exemplo. Só ficam
   as listas de sistema (etiquetas, categorias, tipos de atividade,
   painéis e atalhos padrão) e um quadro vazio para as tarefas.
   O exemplo original do protótipo continua no pacote
   Seu_Ritmo_v217 e no histórico do git. */
import { DEFAULT_ACTIVITY_TYPES } from "./atividades-tipos";
import { DEFAULT_FORUM_SUBJECTS } from "./categorias";
import { DEFAULT_COMMUNITY_CATEGORIES } from "./comunidades-exemplos";
import {
  DEFAULT_GOAL_TARGET,
  SIM_STATE_VERSION,
  type SimState,
} from "./estado";
import { DEFAULT_LABELS } from "./etiquetas";
import { dateKey } from "./formatacao";
import { DEFAULT_HOME_ORDER } from "./hoje-blocos";
import { DEFAULT_HOME_FOOTER_SHORTCUTS } from "./hoje-catalogo";
import { DEFAULT_MARKETPLACE_CATEGORIES } from "./marketplace-regras";
import { DEFAULT_PEOPLE_PREFS } from "./pessoas-reconhecimento";

export const DEFAULT_STATE: SimState = {
  stateVersion: SIM_STATE_VERSION,
  simDate: dateKey(),
  streak: 0,
  points: 0,
  weekPoints: 0,
  monthPoints: 0,
  actionPoints: 0,
  passPoints: 0,
  passClaimed: [],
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
  habits: [],
  friends: [],
  finances: [],
  categories: ["Alimentação", "Transporte", "Moradia", "Lazer", "Trabalho", "Saúde"],
  financeBudgets: {},
  labels: [...DEFAULT_LABELS],
  labelStyles: {},
  boards: [{ id: "b1", name: "Minha semana", cards: [] }],
  focusSessions: [],
  /* Foco do dia nasce sem escolha: a linha dentro do card inicial da Hoje
     convida a escolher a uma coisa importante */
  dailyFocuses: [],
  focusTimer: null,
  reviews: [],
  reviewOptions: { helped: [], hindered: [], tomorrow: [] },
  diary: "",
  publishedHabit: null,
  myPosts: [],
  customWinTypes: [],
  customHabitIcons: [],
  bigGoals: [],
  goalHabitSyncDone: true,
  peoplePrefs: { ...DEFAULT_PEOPLE_PREFS },
  communities: [],
  communityCategories: [...DEFAULT_COMMUNITY_CATEGORIES],
  forumSubjects: [...DEFAULT_FORUM_SUBJECTS],
  marketplaceListings: [],
  marketplaceCategories: [...DEFAULT_MARKETPLACE_CATEGORIES],
  marketplaceInterested: [],
  marketplaceCompanyInterest: false,
  affiliateJoined: false,
  complimentAwarded: [],
  myComplimentsReceived: {},
  invitedFriends: 0,
  cheersGivenTotal: 0,
  goalStepsAwarded: [],
  myTestimonials: [],
  openedChests: [],
  freeUnlocksOpened: [],
  doublePointsUntil: null,
  surpriseChestOpened: false,
  openedRewards: [],
  challenges: [],
  quizChallenges: [],
  truthMythGames: [],
  retrospectivesShared: [],
  missions: { progress: { cheer: 0, compliment: 0, close: 0, task: 0, focus: 0, review: 0, challenge: 0 }, claimed: [] },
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
  activities: [],
  activityTypes: [...DEFAULT_ACTIVITY_TYPES],
  stravaConnected: false,
  assistantMessages: [],
  assistantConversations: [],
  assistantActiveConversationId: null,
  lifeSquares: null,
  assistantDeliveredKeys: [],
  privateMessages: [],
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
      liveSimulation: false,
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
