/* Estado único da simulação — o índice de todos os campos.
   A régua de acesso (Simples × Completo, baús do gratuito e
   aparência grátis × personalização paga) mora em
   areas/acesso.ts e é reexportada aqui para quem já importava
   do estado. No aplicativo real este arquivo some: cada campo
   vira tabela da sua área (mapa em areas/modelo-dados.ts).
   Campo novo entra opcional com padrão na leitura; estado
   antigo sempre abre. */
import type { AppMode, FreeUnlockId } from "./acesso";
import type { Appearance } from "./tema";
import type { DailyFocus } from "./foco-do-dia-regras";
import {
type AssistantConversation,
type AssistantMessage
} from "./assistente-tipos";
import {
type QuickAddId
} from "./atalhos-criacao";
import {
type ActivityRecord
} from "./atividades-tipos";
import {
type Community
} from "./comunidades-tipos";
import {
type ConnectorEvent
} from "./conectores";
import {
type FriendChallenge
} from "./desafios-regras";
import {
type LabelStyleChoice
} from "./etiquetas";
import {
type FinEntry
} from "./financas-tipos";
import {
type FocusSession,
type FocusTimer
} from "./foco";
import {
type Habit
} from "./habitos-tipos";
import {
type HomeBlockId
} from "./hoje-blocos";
import {
type HomeCardId,
type HomeCardLayout,
type HomeCardSize,
type HomeShortcutId
} from "./hoje-catalogo";
import {
type QuizChallenge
} from "./jogos";
import {
type TruthMythGame
} from "./verdadeiro-ou-mito";
import {
type MarketplaceListing
} from "./marketplace-regras";
import {
type BigGoal
} from "./metas-tipos";
import {
type MissionState,
type RewardChest
} from "./moedas";
import {
type Tab
} from "./navegacao-e-voz";
import {
type CustomWinType,
type Friend,
type MyPost,
type PrivateMessage,
type Testimonial
} from "./pessoas";
import {
type PeoplePrefs
} from "./pessoas-reconhecimento";
import {
type Board
} from "./quadros-regras";
import {
type ReviewEntry
} from "./revisao-regras";
import {
type SafetyReport
} from "./seguranca";
import {
type LifeSquaresSettings
} from "./vida-em-quadrinhos";
export {
  FREE_CHEST_LEVEL_INDEXES,
  FREE_UNLOCKS,
  doublePointsActive,
  freeChestWaiting,
  freeModuleOpen,
  freeUnlockOpened,
  isSimpleMode,
  isSundayKey,
  nextFreeChest,
  remainingFreeUnlocks,
  surpriseChestAvailable,
  type AppMode,
  type FreeUnlockId,
} from "./acesso";

export const SIM_STATE_VERSION = 1;

/* Regra da chama (decisão de 19/12/2026, padrão virado em
   21/12/2026): para o dia contar como feito e a chama ficar
   acesa, cumprir os hábitos do combinado que a pessoa se
   propôs por dia. O padrão agora são dois; ela pode
   personalizar esse número (Eu → Perfil → Meus hábitos e
   Personalização) com mínimo de um — 1 hábito só, se quiser
   — e máximo de quantos ela quiser. Ao mudar para três ou
   mais, a tela avisa que a partir de três começa a ficar
   muito hábito e pede certeza antes de gravar. Um lugar só
   define padrão, mínimo e o ponto do aviso, para topo de
   Hábitos, personalização e leitura do estado antigo nunca
   divergirem */
export const DEFAULT_GOAL_TARGET = 2;
export const MIN_GOAL_TARGET = 1;
/* a partir daqui a tela avisa que começa a ficar muito
   hábito para cumprir todo dia (21/12/2026) */
export const GOAL_TARGET_MANY_FROM = 3;
/* sem máximo: o combinado pode subir quanto a pessoa quiser
   (20/12/2026); o teto antigo de 100 saiu */

export function sanitizeGoalTarget(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(MIN_GOAL_TARGET, Math.floor(value))
    : DEFAULT_GOAL_TARGET;
}

/* áreas com botãozinho cartão x lista minimalista (decisão de
   19/12/2026: em todos os locais compatíveis — listas de itens
   marcáveis ou que levam a uma página; fora ficam o feed, as
   Finanças e os cartões que já são a própria superfície de
   ação, como Desafios; o Marketplace entrou depois, a pedido
   dele). Nos dois modos desde o início, também no
   grátis/Simples (decisão de 19/12/2026: simplificar a
   visualização não é recurso pago; no Simples a lista mostra
   só o que está liberado, sem vazar módulo travado). Todas
   começam na lista simples (decisão de 19/12/2026, à noite:
   padrão do aplicativo inteiro — a pessoa depois escolhe a
   forma que quiser em cada área, e a escolha fica salva) */
export type ListViewArea =
  | "perto-de-completar"
  | "habitos"
  | "tarefas"
  | "metas"
  | "quadros"
  | "ferramentas"
  | "comunidades"
  | "marketplace";

export interface SimState {
  /* versão do formato deste estado (ver SIM_STATE_VERSION) */
  stateVersion?: number;
  /* dia atual da simulação (YYYY-MM-DD): o tempo passa pelo botão
     "Simular amanhã" / "próxima semana" na área Eu */
  simDate: string;
  streak: number;
  points: number;
  /* pontos ganhos nesta semana e neste mês: alimentam o ranking dos
     amigos e o passe do mês; recomeçam na virada da semana/mês */
  weekPoints: number;
  monthPoints: number;
  /* só pontos de ação, sem bônus: alimenta o passe do mês e o
     desafio de pontos, para bônus não se auto-desbloquear */
  actionPoints: number;
  passPoints: number;
  /* degraus do passe já resgatados no mês do passe (passMonth) */
  passClaimed: number[];
  passMonth: string;
  todayClosed: boolean;
  /* chaves já pontuadas hoje (hábito, conquista, cartão): desmarcar e
     remarcar no mesmo dia não gera ponto duplicado */
  habitAwarded: string[];
  /* dia em que o bônus de fechar o dia já foi dado: a festa e os
     pontos acontecem uma vez por dia, mesmo desmarcando e remarcando */
  closeRewardDate: string | null;
  /* proteção da corrente: 2 congelamentos por mês, renovados na
     virada, mais os guardados de baú (streakFreezesBonus, +1 a
     cada baú aberto, sem vencer no fim do mês) — a régua inteira
     mora em areas/congelamentos.tsx. Nada é gasto sozinho: se um
     dia escapar, no dia seguinte o aplicativo pergunta se a
     pessoa quer usar um congelamento (mostrando quantos restam);
     só o "sim" gasta um (primeiro o do mês, depois o guardado)
     e segura a sequência, o "não" zera os dias seguidos e guarda
     os congelamentos. Campo opcional: estado antigo abre sem
     nenhum guardado de baú */
  streakFreezeMonth: string;
  streakFreezesUsed: number;
  streakFreezesBonus?: number;
  streakFrozenDate: string | null;
  /* decisão pendente da manhã seguinte à falha: dia que escapou e
     quantos dias seguidos estão em jogo. Campo opcional: estado
     antigo abre sem ele e nenhuma pergunta aparece */
  streakFreezePending?: { missedDate: string; streakAtRisk: number } | null;
  /* horários em que a pessoa costuma marcar (minutos do dia):
     o lembrete mira o horário dela, não um genérico */
  checkInTimes: number[];
  /* semanas (segunda, YYYY-MM-DD) cujo resumo já foi compartilhado */
  weeklySummariesShared: string[];
  /* quantos hábitos cumpridos fecham o dia e mantêm a chama
     acesa: padrão DEFAULT_GOAL_TARGET (dois), mínimo
     MIN_GOAL_TARGET (um), máximo quantos a pessoa quiser;
     de GOAL_TARGET_MANY_FROM (três) para cima, a tela avisa
     que começa a ficar muito hábito */
  goalTarget: number;
  habits: Habit[];
  friends: Friend[];
  finances: FinEntry[];
  categories: string[];
  /* metas de gasto do mês por categoria (limite mensal em R$,
     ex.: { Alimentação: 1200 }): a barra cruza com o gasto real
     do mês e avisa perto (80%) e quando passa. Campo opcional:
     estado antigo abre sem meta nenhuma, nada inventado */
  financeBudgets?: Record<string, number>;
  /* etiquetas universais opcionais: cinco básicas e as que a
     pessoa criou, para tarefas, metas, quadros e atividades.
     A lista é da pessoa (Personalizar → Etiquetas): a ordem aqui
     é a ordem ao etiquetar, e básica excluída não volta sozinha */
  labels: string[];
  /* cor e ícone escolhidos por etiqueta, pelo nome dela */
  labelStyles?: Record<string, LabelStyleChoice>;
  boards: Board[];
  focusSessions: FocusSession[];
  /* Foco do dia (20/12/2026): uma coisa importante por dia,
     ligada a tarefa/hábito existente; campo opcional,
     estado antigo abre sem foco e a Hoje convida a escolher.
     Regras em areas/foco-do-dia-regras.ts; no Simples,
     bloqueado até ser escolhido num baú (20/12/2026, à
     noite), assistente cobra no fim do dia */
  dailyFocuses?: DailyFocus[];
  focusTimer: FocusTimer | null;
  reviews: ReviewEntry[];
  /* opções que a pessoa adicionou nas perguntas de múltipla escolha
     da revisão ("adicionar uma nova"): ficam salvas para uso futuro */
  reviewOptions: { helped: string[]; hindered: string[]; tomorrow: string[] };
  diary: string;
  publishedHabit: string | null;
  myPosts: MyPost[];
  customWinTypes: CustomWinType[];
  /* nomes dos ícones que a pessoa criou no formulário de hábito
     (ícone genérico de estrela): entram na lista para uso futuro */
  customHabitIcons: string[];
  /* metas maiores da pessoa (plano maior, com prazo e por quê) */
  bigGoals: BigGoal[];
  /* sincronização única: hábito de hoje já feito antes de a
     ligação hábito->meta existir avança o check uma vez só */
  goalHabitSyncDone: boolean;
  peoplePrefs: PeoplePrefs;
  /* comunidades estilo Orkut: fórum com membros, tópicos, comentários e enquete */
  communities: Community[];
  communityCategories: string[];
  /* assuntos (tags) dos posts do fórum: os de sempre, os que a
     pessoa criou e o "Outros" genérico no fim da lista */
  forumSubjects: string[];
  /* Marketplace dentro de Comunidades: anúncios, categorias que a
     pessoa criou e anúncios em que ela marcou interesse */
  marketplaceListings: MarketplaceListing[];
  marketplaceCategories: string[];
  marketplaceInterested: string[];
  /* interesse de empresa parceira no Marketplace em prévia,
     guardado na simulação */
  marketplaceCompanyInterest: boolean;
  /* programa de afiliados (no Eu): entrou ou ainda não */
  affiliateJoined: boolean;
  /* elogios já pontuados, no formato "amigo:tipo": elogiar de novo o
     mesmo tipo na mesma pessoa não rende ponto outra vez */
  complimentAwarded: string[];
  /* elogios que eu recebi, contados por tipo: alimentam o selo de
     quem mais recebe elogio; a turma elogia na virada do dia */
  myComplimentsReceived: Record<string, number>;
  /* amigos que eu trouxe adicionando pessoas no Juntos (selo Chama a turma) */
  invitedFriends: number;
  /* incentivos dados no total (selo Incentiva a turma) */
  cheersGivenTotal: number;
  /* depoimentos que escreveram para mim, no meu perfil público */
  myTestimonials: Testimonial[];
  /* passos de meta já pontuados, "meta:passo" — desmarcar e remarcar não pontua de novo */
  goalStepsAwarded: string[];
  openedChests: string[];
  /* módulos do gratuito já escolhidos nos baús (área de baús,
     Foco do dia, Atividades, Revisão do dia e Sua Vida em
     Semanas), sem ordem fixa: em cada baú a pessoa escolhe
     entre os que faltam. Campo opcional: estado antigo abre
     sem nenhum e o baú do estágio já alcançado fica esperando
     embaixo na Hoje, sem apagar progresso nenhum */
  freeUnlocksOpened?: FreeUnlockId[];
  /* semana em dobro do gratuito: até este dia (YYYY-MM-DD) os
     pontos de ação valem 2x. Liga ao abrir o baú surpresa de
     domingo, uma vez só no Galhinho; campo opcional */
  doublePointsUntil?: string | null;
  /* baú surpresa de domingo já aberto: o multiplicador é uma
     vez só, no Galhinho, para o próximo baú chegar logo */
  surpriseChestOpened?: boolean;
  /* recompensas já abertas, guardadas como retrato: mesmo se o tracinho da
     semana atual desfizer depois, o cupom continua em Minhas recompensas */
  openedRewards: RewardChest[];
  /* desafios entre amigos da aba Juntos (ativos e encerrados) */
  challenges: FriendChallenge[];
  /* duelos de quiz da área Jogos, no Juntos */
  quizChallenges?: QuizChallenge[];
  /* partidas de Verdadeiro ou Mito da área Jogos, no Juntos */
  truthMythGames?: TruthMythGame[];
  /* meses (YYYY-MM) cuja retrospectiva já foi compartilhada no Juntos */
  retrospectivesShared: string[];
  missions: MissionState;
  homeOrder: HomeBlockId[];
  /* blocos da Hoje recolhidos pela pessoa. Quem já fez hoje,
     Movimento nas comunidades e Movimento no Marketplace nascem
     recolhidos, cada um mostrando seu resumo reduzido; os outros
     começam expandidos. Recolher ou expandir cada um é escolha
     de quem usa, num toque na setinha, e fica salva */
  homeCollapsed?: HomeBlockId[];
  /* migração única: os três recolhidos por padrão já foram
     aplicados a este estado salvo (depois quem manda é a pessoa) */
  movimentoBlocksCollapsedDefaultApplied?: boolean;
  /* conectores aprovados pelo Maurício (18/12/2026), em Eu, aba
     Geral, em Minha conta: Google Agenda (calendar), Google
     Sheets (sheets) e Strava (stravaConnected, mais abaixo),
     junto de notificações e pagamento da assinatura. Nesta
     simulação é prévia do aplicativo de verdade — conectar traz
     exemplo rotulado e o caminho real já funciona por arquivo
     (.ics do Google Agenda, CSV do Google Sheets); nada sai do
     aparelho e nenhum pagamento é cobrado aqui. Na programação
     de verdade cada conector liga por OAuth na conta da pessoa.
     Campos novos opcionais: estado antigo abre sem eles */
  connections?: {
    notifications: boolean;
    calendar: boolean;
    payment: boolean;
    plan: "mensal" | "anual" | null;
    paymentMethod: "pix" | "cartao" | null;
    /* Google Sheets conectado e qual planilha está ligada */
    sheets?: boolean;
    sheetsName?: string | null;
    /* última importação/sincronização de cada conector, no dia
       da simulação (YYYY-MM-DD) */
    sheetsLastImport?: string | null;
    calendarLastSync?: string | null;
    stravaLastSync?: string | null;
  };
  /* compromissos vindos do Google Agenda (exemplo da prévia ou
     arquivo .ics importado) — ver areas/conectores.ts */
  calendarEvents?: ConnectorEvent[];
  /* tutorial de primeiro acesso já visto/pulado */
  tutorialSeen?: boolean;
  /* ordem dos ícones de Ferramentas, organizada pela pessoa */
  toolOrder: string[];
  /* versão da disposição do topo: migração única para o bloco da
     chama com os cartões e, abaixo dele, as metas de marcar */
  homeLayoutVersion: number;
  /* migração única: tarefas de exemplo já salvas ganham prazo para
     realizar e prazo fatal para a pessoa ver as duas datas */
  fatalDatesSeeded?: boolean;
  /* migração única: anúncio de exemplo "Outros" entra uma vez
     para a cor genérica aparecer; depois a pessoa manda */
  categoryTagsSeeded?: boolean;
  /* dia em que o aviso ocasional do assistente pessoal já foi dispensado
     (legado: vale só para os avisos genéricos, nunca bloqueia uma
     tarefa urgente e importante nova) */
  noticeDismissedDate: string | null;
  /* dispensas por tipo de aviso, no formato "AAAA-MM-DD:tipo" ou
     "AAAA-MM-DD:urgent:<id da tarefa>": um aviso por tipo, sem spam,
     e tarefa urgente nova avisa mesmo se outro tipo foi dispensado */
  noticeDismissedKeys: string[];
  /* duração escolhida da sessão de foco rápido, lembrada entre aberturas */
  focusDurationMin: number;
  /* atividades físicas (manual + Strava), tipos que a pessoa usa
     (lista termina com "adicionar uma nova") e conexão do Strava */
  activities: ActivityRecord[];
  activityTypes: string[];
  stravaConnected: boolean;
  /* conversa do assistente pessoal e avisos já entregues nela:
     assistantMessages é o espelho da conversa aberta; a lista
     guarda todas as conversas salvas (estilo ChatGPT) */
  assistantMessages: AssistantMessage[];
  assistantConversations?: AssistantConversation[];
  assistantActiveConversationId?: string | null;
  /* última cobrança do assistente ao longo do dia (ms): ele cobra
     de tempos em tempos com notificação, sem virar spam */
  assistantLastChargeAt?: number | null;
  /* Sua Vida em Semanas (Ferramentas): idade/data de
     nascimento e expectativa do quadro; null = ainda não
     colocou a idade. O dia se marca sozinho ao entrar, porque
     os contadores nascem da data de hoje na leitura — ver
     areas/vida-em-quadrinhos.tsx */
  lifeSquares?: LifeSquaresSettings | null;
  assistantDeliveredKeys: string[];
  /* mensagens privadas entre perfis (área própria, só privadas) */
  privateMessages: PrivateMessage[];
  /* social seguro: pessoas que eu bloqueei (ids) e denúncias que
     eu enviei, com andamento — ver areas/seguranca.tsx */
  blockedPeople?: string[];
  safetyReports?: SafetyReport[];
  /* aplicativo real: nome, iniciais, cor e foto de quem aparece em
     comunidade, anúncio ou mensagem sem ser conexão — vem do
     servidor a cada sincronização (areas/social-ponte.ts) */
  pessoasPublicas?: Record<string, { name: string; initials: string; color: string; photo?: string | null }>;
  settings: {
    /* começa no Simples; estado antigo sem o campo também abre
       no Simples, e a escolha fica salva ao alternar no topo */
    appMode?: AppMode;
    reminder: boolean;
    showStreak: boolean;
    celebrations: boolean;
    competition: boolean;
    /* personalização: nome e foto de perfil, aba ao abrir,
       ocultar valores na Hoje e texto maior */
    displayName: string;
    profilePhoto: string | null;
    startTab: Tab;
    hideMoney: boolean;
    largeText: boolean;
    /* visual do menu inferior: só o atual, reto e
       sofisticado. A opção de voltar ao menu anterior saiu
       da Personalização em 20/12/2026, à noite; o campo fica
       só para salvamento antigo não quebrar, e a leitura
       força "camadas" sempre (simulacao-estado.ts) */
    bottomMenuStyle?: "camadas" | "classico";
    /* aparência (20/12/2026): escuro é o visual de sempre;
       claro troca na Personalização, grátis nos dois modos.
       Campo opcional: estado antigo abre no escuro */
    appearance?: Appearance;
    /* modo minimalista (20/12/2026, aprovado pelo Maurício
       depois da prévia da tela inicial): mesma informação em
       todas as telas, cartão como cartão e lista como lista,
       só o layout mais simples — menos cor, cor só no ícone
       e na borda, sem poluição visual. Nasce desligado
       (21/12/2026): ensina no modo normal e a pessoa
       escolhe o minimalista depois, no botãozinho no final
       da Hoje, sem mudar nenhum dado. Ranking/competição é
       escolha separada (competition, acima). Opcional:
       salvamento antigo sem o campo abre no modo normal;
       só o ligado salvo de propósito abre no minimalista.
       Regra e desenho em
       areas/minimalista-estado.ts e
       client/src/estilos/minimalista-*.css */
    minimalistLayout?: boolean;
    /* simulação de interação: as pessoas fictícias só respondem
       ao que a pessoa faz (mensagem, parabéns, comentário,
       vitória compartilhada), sem mensagem espontânea nem
       enxurrada — ritmo e textos em areas/simulacao-interacao.ts.
       Desligada, ninguém responde sozinho. O botãozinho mora no
       cartão da chama, à esquerda, oposto ao Saiba mais */
    liveSimulation: boolean;
    /* periodicidade dos avisos do assistente pessoal */
    reminderDays: "todo-dia" | "dias-uteis";
    /* lembrete da Revisão do dia (20/12/2026): notificação lá
       em cima no horário programável da Personalização (padrão
       19:30), sem alerta na tela; tocar abre direto a Revisão,
       sem abrir o assistente. Opcionais: estado antigo nasce
       ligado às 19:30 */
    reviewReminder?: boolean;
    reviewReminderTime?: string;
    /* foco total no Pomodoro (20/12/2026): "automatico" desativa
       sozinho o que dá para desativar dentro do aplicativo
       (avisos internos silenciados durante o ciclo); "manual"
       deixa tudo com a pessoa. A lista do celular (Não Perturbe,
       notificações, internet) é manual nos dois — regras e
       limite honesto em areas/foco-total.ts. Opcional: estado
       antigo nasce no automático */
    focusTotalMode?: "automatico" | "manual";
    /* os cartões da tela inicial, na ordem que a pessoa montar
       na Personalização (a lista guarda a ordem de todas as
       opções; a disposição diz quantas aparecem) */
    homeCards: HomeCardId[];
    /* disposição dos cartões junto da chama: o padrão de sempre
       (quatro), seis, um inteiro com quatro menores, ou a que a
       pessoa criar espaço a espaço */
    homeCardLayout?: HomeCardLayout;
    /* tamanhos dos espaços da disposição personalizada, na ordem */
    homeCardSizes?: HomeCardSize[];
    /* painéis do Painel interativo que começam expandidos
       (20/12/2026): em regra todos começam retraídos, mostrando
       a informação importante na barrinha; a pessoa muda painel
       a painel na Personalização (ou expandindo/minimizando no
       Painel) e fica salvo como ela deixar. O painel fixado no
       início (homePinnedPanel) está sempre aqui: ele mora
       integrado à explicação, aberto */
    homeCardsExpanded?: HomeCardId[];
    /* painel fixado no início do Painel interativo
       (20/12/2026, depois): integrado à explicação como um
       bloco só, sempre aberto, com os outros minimizados
       embaixo. De partida é o Cumprimento de hábitos; a
       Personalização troca qual fica fixado e o anterior volta
       para os minimizados. Opcional: estado antigo nasce com o
       Cumprimento (ou o primeiro ativo, se ele estiver
       desligado) */
    homePinnedPanel?: HomeCardId;
    /* ordem dos blocos internos de cada área (20/12/2026,
       depois): mapa área → blocos na ordem que a pessoa
       deixou, só onde faz sentido mover (Tarefas, Revisão,
       Atividades, Finanças, Foco rápido, Foco do dia, Minha
       evolução, Sua Vida em Semanas, Eu → Geral e
       Conquistas); a explicação de cima é fixa. Opcional:
       sem ordem salva vale a de partida */
    toolBlockOrder?: Record<string, string[]>;
    /* as opções do submenu do "+", quais aparecem e em que ordem,
       escolhidas na Personalização entre as que já existem */
    quickAddOptions: QuickAddId[];
    /* atalhos rápidos antigos do fim da Hoje: o bloco de seis
       saiu na enxugada de 18/12/2026; a escolha salva fica
       guardada no estado, sem apagar */
    homeShortcuts?: HomeShortcutId[];
    /* os quatro atalhos embaixo dos blocos da Hoje (decisão de
       18/12/2026; no Simples também desde 19/12/2026),
       trocáveis na Personalização; campo opcional: estado
       antigo nasce com o padrão */
    homeFooterShortcuts?: HomeShortcutId[];
    /* modo de exibição dos blocos Hábitos de hoje e Tarefas de
       hoje na Hoje (decisão de 19/12/2026): "lista" é a lista
       simples, só o check, o iconezinho e o nome (tracinhos
       nos hábitos), estilo lista de tarefas do iPhone;
       "cartao" mostra os detalhes. Nos dois modos, também no
       grátis. Campos opcionais: sem escolha salva nasce na
       lista simples, padrão do aplicativo inteiro (decisão de
       19/12/2026, à noite) — a pessoa depois escolhe a forma
       que quiser e a escolha fica salva */
    homeHabitsView?: "cartao" | "lista";
    homeTasksView?: "cartao" | "lista";
    /* modo de exibição por área, mesma lógica dos blocos da
       Hoje: "lista" simplifica para check/nome (e tracinhos
       onde há regularidade). "grade" (quadradinhos, 3 por
       linha) é a terceira forma e só existe em Ferramentas —
       o resto do aplicativo fica com duas (decisão de
       19/12/2026). Opcional: sem escolha salva nasce na lista
       simples, em todas as áreas (decisão de 19/12/2026, à
       noite); quem já escolheu cartão ou quadradinhos
       continua como escolheu, e alternar para o Simples não
       apaga a escolha */
    areaViews?: Partial<Record<ListViewArea, AreaViewMode>>;
  };
}

/* lista simples de uma área: vale nos dois modos desde o
   início, também no grátis/Simples (decisão de 19/12/2026);
   quem filtra o que está liberado no Simples é a área, a
   lista nunca mostra módulo travado. É o padrão de todas as
   áreas (decisão de 19/12/2026, à noite): sem escolha salva,
   nasce na lista simples — só sai dela quem tocar no
   botãozinho e escolher cartão (ou quadradinhos, em
   Ferramentas), e essa escolha fica salva */
export type AreaViewMode = "cartao" | "lista" | "grade";

export function areaListMode(state: SimState, area: ListViewArea): boolean {
  return areaViewMode(state, area) === "lista";
}

/* modo de exibição da área; sem escolha salva, lista simples
   (padrão do aplicativo inteiro). "grade" só vale em
   Ferramentas — em qualquer outra área cai para a lista
   simples, para a terceira forma nunca vazar para o resto
   do aplicativo */
export function areaViewMode(state: SimState, area: ListViewArea): AreaViewMode {
  const view = state.settings.areaViews?.[area];
  /* Perto de completar nasce nos quadradinhos 2 por 2 (é o
     desenho do card no Painel); lista é a opção de quem tocar
     no botãozinho (decisão de 20/12/2026) */
  if (area === "perto-de-completar") return view === "lista" ? "lista" : "cartao";
  if (view === "cartao") return "cartao";
  if (view === "grade" && area === "ferramentas") return "grade";
  return "lista";
}

export function withAreaView(
  state: SimState,
  area: ListViewArea,
  view: AreaViewMode,
): SimState {
  return {
    ...state,
    settings: {
      ...state.settings,
      areaViews: { ...state.settings.areaViews, [area]: view },
    },
  };
}

/* cada etapa do quadro tem nome e cor próprios; os botões de
   voltar/avançar usam a cor da etapa vizinha de destino, para a
   pessoa ver para onde vai. Quadro novo nasce com as três de sempre
   e a pessoa adiciona mais etapas, renomeia e exclui com confirmação. */
/* cores iniciais pedidas: A fazer vermelho, Fazendo laranja,
   Feito verde; etapa nova criada pela pessoa escolhe a própria cor */
