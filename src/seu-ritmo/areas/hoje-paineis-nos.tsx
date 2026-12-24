/* Hoje → nós dos painéis/cartões: ações dos painéis detalhados, resumo de uma linha de cada painel minimizado e o nó de cada cartão/painel do catálogo, com os números reais da mesma fonte de cada área. No aplicativo real, cada painel lê o resumo da API do módulo dono (finanças, tarefas, metas), sem conta nova aqui. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import { activityDateShort, activityDetail, activitySummaries } from "./atividades-regras";
import type { ActivityRecord } from "./atividades-tipos";
import { myFirstName, type PersonalizacaoSection } from "./compartilhado";
import { upcomingConnectorEvents } from "./conectores";
import { freezesBreakdownLabel, streakFreezesLeft } from "./congelamentos";
import { activeChallenges, claimableChallenges, myChallengeWins } from "./desafios-regras";
import { areaListMode, type AreaViewMode, type ListViewArea, type SimState } from "./estado";
import { taggedItemCount } from "./etiquetas";
import { affiliateCode } from "./eu-resumos";
import { monthCategorySpending, recurringDueText, upcomingRecurring, type FinanceTotals } from "./financas-regras";
import { formatBrazilianReal, formatClock, formatDurationShort, formatKm, formatSignedBrazilianReal, sessionCountLabel } from "./formatacao";
import { flameName, type PlantLevel } from "./gamificacao";
import type { HomeCardId } from "./hoje-catalogo";
import { HomeCardWidget } from "./hoje-componentes";
import { POINTS } from "./moedas";
import { PertoDeCompletarSemana } from "./perto-de-completar-semana";
import { COMPLIMENT_TYPES } from "./pessoas-reconhecimento";
import { compareByFatal, fatalDays, fatalLabel, formatTimeLabel, scheduledLabel, shortDateLabel, type QuadrantKey } from "./quadros-regras";
import type { ReviewEntry } from "./revisao-regras";
import { formatLifeNumber, lifeSquaresStats } from "./vida-em-quadrinhos";
import { Activity, ArrowRightLeft, Bell, BookOpen, Bot, CalendarDays, Camera, ChevronRight, Flag, Flame, Footprints, Gamepad2, Heart, Hourglass, LayoutGrid, Lightbulb, ListChecks, Mail, Medal, Megaphone, MessageCircle, MessagesSquare, Package, PenLine, Repeat, Search, Smile, Sparkles, Star, Store, Tag, Target, Timer, TrendingDown, TrendingUp, Trophy, UserPlus, Users, Wallet, Wrench, Zap } from "lucide-react";
import type { ReactNode } from "react";

export interface NosDosPaineisEntrada {
  onGoCalendar: () => void;
  onGoHabits: () => void;
  onGoTarefas: () => void;
  onGoReview: () => void;
  onGoGoals: (goalId?: string | undefined) => void;
  onGoFocus: () => void;
  onGoAtividades: () => void;
  onGoFinancas: () => void;
  onGoEvolution: () => void;
  onGoJuntos: () => void;
  onGoDesafios: () => void;
  onGoComunidades: () => void;
  onGoVidaQuadrinhos: () => void;
  onGoFerramentas: () => void;
  onGoRespiracao: () => void;
  onToggleHabit: (id: string) => void;
  onToggleTask: (cardId: string) => void;
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  onCheer: (id: string, message?: string | undefined) => void;
  state: SimState;
  onSetAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  focusTodayCount: number;
  focusTodayMinutes: number;
  focusMonthCount: number;
  focusMonthMinutes: number;
  focusRunning: boolean;
  focusPaused: boolean;
  focusRemainingSec: number;
  plant: { index: number; level: PlantLevel; next: PlantLevel | null; missing: number; progressPct: number; };
  cappedDone: number;
  bonusDone: number;
  weekRunKm: number;
  weekRuns: ActivityRecord[];
  finTotals: FinanceTotals;
  quadrantCounts: { count: number; key: QuadrantKey; label: string; hint: string; color: string; onColor: string; urgent: boolean; important: boolean; }[];
  doneCount: number;
  todayReview: ReviewEntry | undefined;
  onGoChamas: () => void;
  nextStep: { title: string; text: string; fromReview: string | null; actionLabel: string | null; action: () => void; secondaryLabel: string | null; secondaryAction: () => void; };
  onGoQuadros: () => void;
  onGoJogos: () => void;
  onGoPublicProfile: () => void;
  onGoMarketplace: () => void;
  onGoInbox: () => void;
  onGoPrivate: () => void;
  onOpenAssistant: () => void;
  onGoAfiliados: () => void;
  onGoEu: () => void;
  onGoSettings: (section?: PersonalizacaoSection | undefined) => void;
  onGoSearch: () => void;
}

export function montarNosDosPaineis({ onGoCalendar, onGoHabits, onGoTarefas, onGoReview, onGoGoals, onGoFocus, onGoAtividades, onGoFinancas, onGoEvolution, onGoJuntos, onGoDesafios, onGoComunidades, onGoVidaQuadrinhos, onGoFerramentas, onGoRespiracao, onToggleHabit, onToggleTask, onSelectDailyFocus, onCheer, state, onSetAreaView, focusTodayCount, focusTodayMinutes, focusMonthCount, focusMonthMinutes, focusRunning, focusPaused, focusRemainingSec, plant, cappedDone, bonusDone, weekRunKm, weekRuns, finTotals, quadrantCounts, doneCount, todayReview, onGoChamas, nextStep, onGoQuadros, onGoJogos, onGoPublicProfile, onGoMarketplace, onGoInbox, onGoPrivate, onOpenAssistant, onGoAfiliados, onGoEu, onGoSettings, onGoSearch }: NosDosPaineisEntrada) {
  /* ações dos painéis detalhados, as mesmas no fixado
     integrado à explicação e nos minimizados embaixo */
  const painelAcoes = {
    onOpenArea: (panelId: HomeCardId) => {
      if (panelId === "constancia-chama" || panelId === "semana-numeros") onGoCalendar();
      else if (panelId === "cumprimento-habitos" || panelId === "habitos") onGoHabits();
      else if (panelId === "tarefas" || panelId === "prazo-fatal") onGoTarefas();
      else if (panelId === "revisao") onGoReview();
      else if (panelId === "metas") onGoGoals();
      else if (panelId === "foco") onGoFocus();
      else if (panelId === "corrida") onGoAtividades();
      else if (panelId === "saldo") onGoFinancas();
      else if (panelId === "planta") onGoEvolution();
      else if (panelId === "vitorias") onGoJuntos();
      else if (panelId === "desafios") onGoDesafios();
      else if (panelId === "comunidades") onGoComunidades();
      else if (panelId === "vida-semanas") onGoVidaQuadrinhos();
      else onGoFerramentas();
    },
    onOpenBreathing: () => onGoRespiracao(),
    onOpenGoal: (goalId: string) => onGoGoals(goalId),
    onToggleHabit: onToggleHabit,
    onToggleTask: onToggleTask,
    onSelectDailyFocus: onSelectDailyFocus,
    onCheer: (friendId: string) => onCheer(friendId),
    cumprimentoListMode: areaListMode(state, "perto-de-completar"),
    onSetCumprimentoListMode: (list: boolean) => onSetAreaView(
        "perto-de-completar",
        list ? "lista" : "cartao",
      ),
    focusTodayCount:focusTodayCount,
    focusTodayMinutes:focusTodayMinutes,
    focusMonthCount:focusMonthCount,
    focusMonthMinutes:focusMonthMinutes,
    focusRunning:focusRunning,
    focusPaused:focusPaused,
    focusRemainingSec:focusRemainingSec,
  };
  const cheeredCount = state.friends.filter(
    (f) => f.cheered && f.doneToday !== false,
  ).length;
  const doneFriendsCount = state.friends.filter(
    (f) => f.doneToday !== false,
  ).length;
  const myCommunities = state.communities.filter((c) =>
    c.memberIds.includes("me"),
  ).length;
  /* resumos reais de todos os painéis do catálogo: cada
     número vem da mesma fonte da área dele, sem conta nova */
  const allBoardCards = state.boards.flatMap((b) => b.cards);
  const openBoardCards = allBoardCards.filter((c) => c.col !== "done");
  const todayOpenTasks = openBoardCards.filter((c) => c.dueToday).length;
  const todayDoneTasks = allBoardCards.filter(
    (c) => c.col === "done" && c.doneDate === state.simDate,
  ).length;
  const fatalTasks = openBoardCards
    .filter((c) => c.fatalDeadline)
    .sort(compareByFatal);
  const nearestFatal = fatalTasks[0];
  const nearestFatalDays = nearestFatal
    ? fatalDays(nearestFatal, state.simDate)
    : null;
  const overdueFatalCount = fatalTasks.filter(
    (c) => (fatalDays(c, state.simDate) ?? 0) < 0,
  ).length;
  const agendaTasks = openBoardCards
    .filter((c) => c.scheduledDate)
    .sort((a, b) =>
      `${a.scheduledDate} ${a.scheduledTime ?? ""}`.localeCompare(
        `${b.scheduledDate} ${b.scheduledTime ?? ""}`,
      ),
    );
  const nextAgenda =
    agendaTasks.find((c) => (c.scheduledDate ?? "") >= state.simDate) ??
    agendaTasks[0];
  /* compromissos do Google Agenda entram no mesmo cartão:
     vale o que vier primeiro, tarefa com data ou compromisso */
  const upcomingEvents = upcomingConnectorEvents(
    state.calendarEvents,
    state.simDate,
  );
  const nextEvent = upcomingEvents[0];
  const nextAgendaIsEvent =
    nextEvent !== undefined &&
    (nextAgenda?.scheduledDate === undefined ||
      `${nextEvent.date} ${nextEvent.time ?? ""}` <
        `${nextAgenda.scheduledDate} ${nextAgenda.scheduledTime ?? ""}`);
  const doingCards = openBoardCards.filter((c) => c.col === "doing").length;
  const weekHabitsDone = state.habits.reduce((sum, h) => sum + h.weekDone, 0);
  const weekHabitsTarget = state.habits.reduce(
    (sum, h) => sum + h.weekTarget,
    0,
  );
  const goalStepsTotal = state.bigGoals.reduce(
    (sum, g) => sum + g.plan.length,
    0,
  );
  const goalStepsDone = state.bigGoals.reduce(
    (sum, g) => sum + g.plan.filter((st) => st.done).length,
    0,
  );
  const goalStepsPct =
    goalStepsTotal > 0
      ? Math.round((goalStepsDone / goalStepsTotal) * 100)
      : 0;
  const activitySummary = activitySummaries(state.activities, state.simDate);
  const lastActivity = [...state.activities].sort((a, b) =>
    b.date.localeCompare(a.date),
  )[0];
  const stravaActivities = state.activities.filter(
    (a) => a.source === "strava",
  );
  const nextRecurring = upcomingRecurring(state.finances, state.simDate, 31)[0];
  const activeChallengeList = activeChallenges(state);
  const claimableChallengeList = claimableChallenges(state);
  const quizList = state.quizChallenges ?? [];
  const quizPlaying = quizList.filter((q) => q.status === "jogando").length;
  const quizWins = quizList.filter(
    (q) =>
      q.status === "concluido" &&
      q.myScore !== null &&
      q.opponentScore !== null &&
      q.myScore > q.opponentScore,
  ).length;
  const quizPoints = quizList.reduce((sum, q) => sum + q.pointsWon, 0);
  const connectedFriends = state.friends.filter((f) => f.connected).length;
  const closeFriendsCount = state.friends.filter((f) => f.close).length;
  const pendingConnections = state.friends.filter(
    (f) => f.connectionRequested && !f.connected,
  ).length;
  const complimentsReceivedTotal = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  const complimentsGivenTotal = state.friends.reduce(
    (sum, f) => sum + (f.myCompliments?.length ?? 0),
    0,
  );
  const myPostsCheers = state.myPosts.reduce(
    (sum, post) => sum + (post.received?.length ?? 0),
    0,
  );
  const myCommunityList = state.communities.filter((c) =>
    c.memberIds.includes("me"),
  );
  const forumTopicCount = myCommunityList.reduce(
    (sum, c) => sum + c.topics.length,
    0,
  );
  const forumCommentCount = myCommunityList.reduce(
    (sum, c) =>
      sum + c.topics.reduce((topicSum, t) => topicSum + t.comments.length, 0),
    0,
  );
  const pollList = state.communities.filter((c) => c.poll);
  const pollsVoted = pollList.filter((c) => c.poll?.myVote).length;
  const myListingsCount = state.marketplaceListings.filter(
    (item) => item.sellerId === "me",
  ).length;
  const seasonPoints = state.monthPoints ?? 0;
  const privateUnread = state.privateMessages.filter(
    (m) => m.from === "them" && !m.read,
  ).length;
  const assistantUnreadCount = state.assistantMessages.filter(
    (m) => m.from === "jarvis" && !m.read,
  ).length;
  const lastReview = [...state.reviews].sort((a, b) =>
    b.date.localeCompare(a.date),
  )[0];
  const taggedCount = taggedItemCount(state);
  const moneyHidden = Boolean(state.settings.hideMoney);
  const moneyText = (value: number) =>
    moneyHidden ? "R$ •••" : formatBrazilianReal(value);
  /* categoria que mais pesou no mês (20/12/2026): é o número
     que faz a pessoa agir, então aparece já na barrinha
     minimizada do Financeiro, sem precisar expandir — mesma
     régua das Finanças (monthCategorySpending) */
  const finTopCategory =
    monthCategorySpending(state.finances, state.simDate)[0] ?? null;
  /* painel Sua vida em semanas: mesma régua do quadro */
  const vidaStats = state.lifeSquares
    ? lifeSquaresStats(state.lifeSquares, state.simDate)
    : null;
  const vidaPct = vidaStats
    ? vidaStats.percentLived.toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    : null;
  /* informação importante de cada painel minimizado
     (20/12/2026): o número que importa, na barrinha, sem
     precisar expandir; expandir mostra o painel completo */
  const weekHabitsPct =
    weekHabitsTarget > 0
      ? Math.round((Math.min(weekHabitsDone, weekHabitsTarget) / weekHabitsTarget) * 100)
      : 0;
  const homeCardSummaries: Partial<Record<HomeCardId, string>> = {
    "cumprimento-habitos": `${weekHabitsPct}% da semana feita · ${Math.min(weekHabitsDone, weekHabitsTarget)} de ${weekHabitsTarget} marcações combinadas`,
    "constancia-chama": `${state.streak} dias de chama · planta ${plant.level.name} (${state.points} pontos) · ${state.todayClosed ? "check-in de hoje feito" : `faltam ${Math.max(0, state.goalTarget - cappedDone)} para o check-in de hoje`}`,
    habitos: `${cappedDone} de ${state.goalTarget} para fechar o dia${bonusDone > 0 ? ` · +${bonusDone} bônus` : ""}${state.todayClosed ? " · dia fechado" : ""}`,
    tarefas: `${nearestFatal && nearestFatalDays !== null && nearestFatalDays <= 0 ? `⚠ prazo fatal ${nearestFatalDays < 0 ? `vencido há ${Math.abs(nearestFatalDays)}d` : "vence hoje"}: ${nearestFatal.title} · ` : nearestFatal && nearestFatalDays !== null ? `prazo fatal em ${nearestFatalDays}d: ${nearestFatal.title} · ` : ""}${openBoardCards.length} abertas · ${todayOpenTasks} para hoje · ${openBoardCards.filter((c) => c.quadrant === "fazer").length} no Fazer imediatamente`,
    "prazo-fatal": nearestFatal
      ? `${overdueFatalCount > 0 ? `${overdueFatalCount} vencido${overdueFatalCount === 1 ? "" : "s"} · ` : ""}${nearestFatalDays !== null && nearestFatalDays < 0 ? `venceu há ${Math.abs(nearestFatalDays)}d` : nearestFatalDays === 0 ? "é hoje" : `restam ${nearestFatalDays}d`} · ${nearestFatal.title}`
      : "nenhum prazo fatal aberto",
    revisao: state.todayClosed
      ? "feita hoje · +5 pontos"
      : "pendente hoje · leva uns 2 minutos",
    metas: `${goalStepsPct}% dos checks das metas · ${state.bigGoals.length} ${state.bigGoals.length === 1 ? "meta ativa" : "metas ativas"}`,
    foco:focusRunning ||focusPaused
      ? `${formatClock(focusRemainingSec)} restantes na sessão`
      : `${focusTodayMinutes} min hoje · ${focusMonthMinutes} min no mês`,
    corrida: `${formatKm(weekRunKm)} na semana · ${weekRuns.length} ${weekRuns.length === 1 ? "atividade" : "atividades"} · ${state.streak} dias de check-in · ${allBoardCards.filter((c) => c.col === "done").length} tarefas feitas`,
    saldo: moneyHidden
      ? "valores ocultos"
      : `entrou ${formatBrazilianReal(finTotals.entradasMes)} · gastou ${formatBrazilianReal(finTotals.saidasMes)}${finTotals.entradasMes > 0 ? ` (${Math.round((finTotals.saidasMes / finTotals.entradasMes) * 100)}%)` : ""}${finTopCategory ? ` · mais pesou: ${finTopCategory.category} (${formatBrazilianReal(finTopCategory.total)}, ${finTopCategory.share}% dos gastos)` : ""}`,
    planta: `${plant.level.name} · ${state.points} pontos${plant.next ? ` · faltam ${plant.missing} p/ ${plant.next.name}` : ""}`,
    vitorias: `${doneFriendsCount} da turma já fizeram hoje${doneFriendsCount - cheeredCount > 0 ? ` · faltam ${doneFriendsCount - cheeredCount} parabéns seus` : " · você incentivou todo mundo"}`,
    desafios: `${activeChallengeList.length} ${activeChallengeList.length === 1 ? "desafio ativo" : "desafios ativos"}${claimableChallengeList.length > 0 ? ` · ${claimableChallengeList.length} para resgatar` : ""}`,
    comunidades: `você participa de ${myCommunities} ${myCommunities === 1 ? "comunidade" : "comunidades"} · ${forumTopicCount} tópicos nas conversas`,
    "vida-semanas": vidaStats
      ? `${formatLifeNumber(vidaStats.weeksLived)} semanas vividas · ${formatLifeNumber(vidaStats.weeksRemaining)} restantes · ${vidaPct}% da vida`
      : "coloque sua idade para ver suas semanas",
  };
  const homeCardNodes: Record<HomeCardId, ReactNode> = {
    "semana-numeros": (
      <HomeCardWidget icon={TrendingUp} label="Semana em números" color="#5ec8e6"
        value={`${state.streak} dias de check-in`}
        sub={`hábitos ${weekHabitsPct}% da semana`}
        aria={`Semana em números: ${state.streak} dias seguidos de check-in, hábitos ${weekHabitsPct}% da semana. Abrir Minha constância.`}
        onClick={onGoCalendar} />
    ),
    "cumprimento-habitos": (
      <PertoDeCompletarSemana
        habits={state.habits}
        weekPoints={state.weekPoints}
        listMode={areaListMode(state, "perto-de-completar")}
        onSetListMode={(list) => onSetAreaView("perto-de-completar", list ? "lista" : "cartao")
        }
        onToggleHabit={onToggleHabit}
        onOpenHabits={onGoHabits}
      />
    ),
    foco: (
  <button
  type="button"
  onClick={onGoFocus}
  aria-label={`${focusRunning
  ? `Sessão de foco em andamento, ${formatClock(focusRemainingSec)} restantes. `
  :focusPaused
    ? `Sessão de foco pausada, ${formatClock(focusRemainingSec)} restantes. `
    : ""
  }Foco rápido: hoje ${sessionCountLabel(focusTodayCount)}, ${focusTodayMinutes} minutos; neste mês ${sessionCountLabel(focusMonthCount)}, ${focusMonthMinutes} minutos. Abrir sessão de foco rápido.`}
  className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
  >
  <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
    <Timer size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
    {focusRunning ||focusPaused ? (
  <span className="font-bold text-[var(--accent)]">
    {formatClock(focusRemainingSec)}
  </span>
    ) : (
  "Foco rápido"
    )}
    <ChevronRight size={16} className="shrink-0" aria-hidden />
  </span>
  <span
    className="text-3xl font-extrabold leading-none"
    style={{ fontFamily: "var(--font-display)" }}
  >
    {focusTodayMinutes}
    <span className="text-sm font-bold text-[var(--dim)]"> min</span>
  </span>
  <span className="text-xs leading-tight text-[var(--dim)]">
    hoje {sessionCountLabel(focusTodayCount)} · mês{" "}
    {focusMonthMinutes} min
  </span>
  </button>
    ),
    corrida: (
  <button
  type="button"
  onClick={onGoAtividades}
  aria-label={`Atividades: corrida da semana, ${weekRuns.length} ${weekRuns.length === 1 ? "corrida" : "corridas"}${weekRunKm > 0 ? `, ${formatKm(weekRunKm)} percorridos` : ""}. Abrir Atividades.`}
  className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
  >
  <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-medium leading-tight text-[var(--dim)]">
    <Footprints size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
    Atividades
    <ChevronRight size={16} className="shrink-0" aria-hidden />
  </span>
  <span
    className="text-3xl font-extrabold leading-none"
    style={{ fontFamily: "var(--font-display)" }}
  >
    {weekRunKm > 0 ? formatKm(weekRunKm) : weekRuns.length > 0 ? `${weekRuns.length}x` : "—"}
  </span>
  <span className="text-xs leading-tight text-[var(--dim)]">
    {weekRuns.length > 0
  ? `${weekRuns.length} ${weekRuns.length === 1 ? "corrida" : "corridas"} na semana`
  : "sem corrida na semana ainda"}
  </span>
  </button>
    ),
    tarefas: (
  <button
  type="button"
  onClick={onGoTarefas}
  aria-label={`Tarefas na matriz (todas as abertas, não só as de hoje): ${quadrantCounts.map((q) => `${q.label} ${q.count}`).join(", ")}. Abrir tarefas.`}
  className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-center"
  >
  <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
    <ListChecks size={16} className="shrink-0 text-[var(--gold)]" aria-hidden />
    Tarefas · na matriz
    <ChevronRight size={16} className="shrink-0" aria-hidden />
  </span>
  {/* visão rápida da matriz, no mesmo tamanho dos outros
  cartões: as quatro opções, cada uma na sua cor e
  com quantas tarefas tem */}
  <span className="flex w-full max-w-[152px] flex-col gap-[3px]">
    {quadrantCounts.map((q) => (
  <span
    key={q.key}
    className="flex items-center gap-1.5 text-sm font-medium leading-tight"
  >
    <span
      aria-hidden
      className="h-2 w-2 shrink-0 rounded-full"
      style={{ background: q.color }}
    />
    {/* no cartão-resumo o nome longo encurta para caber
        inteiro; na matriz vai "Fazer imediatamente" */}
    <span className="min-w-0 flex-1 line-clamp-2 text-left">
      {q.key === "fazer" ? "Fazer já" : q.label}
    </span>
    <span
      className="shrink-0 text-sm font-extrabold leading-none"
      style={{ color: q.color, fontFamily: "var(--font-display)" }}
    >
      {q.count}
    </span>
  </span>
    ))}
  </span>
  </button>
    ),
    saldo: (() => {
      /* financeiro do Painel (20/12/2026): entrou, gastou e o
         percentual do que entrou já saiu no mês, com barra —
         central interativa, toque abre Finanças */
      const hidden = state.settings.hideMoney;
      const pct =
        finTotals.entradasMes > 0
          ? Math.round((finTotals.saidasMes / finTotals.entradasMes) * 100)
          : null;
      const barColor =
        pct === null || pct < 70
          ? "var(--green)"
          : pct < 100
            ? "var(--gold)"
            : "#e88a7a";
      return (
        <button
          type="button"
          onClick={onGoFinancas}
          aria-label={
            hidden
              ? "Financeiro do mês, valores ocultos na Personalização. Abrir Finanças."
              : `Financeiro de ${finTotals.monthLabel}: entrou ${formatBrazilianReal(finTotals.entradasMes)}, gastou ${formatBrazilianReal(finTotals.saidasMes)}${pct !== null ? `, ${pct}% do que entrou` : ""}. Saldo total de ${formatBrazilianReal(finTotals.saldoAtual)}. Abrir Finanças.`
          }
          className="flex h-[118px] min-w-0 flex-col justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-left"
        >
          <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
            <Wallet size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
            Financeiro · {finTotals.monthLabel}
            <ChevronRight size={16} className="shrink-0" aria-hidden />
          </span>
          <span className="flex items-baseline justify-between gap-2 text-sm leading-tight">
            <span className="text-[var(--dim)]">Entrou</span>
            <span className="truncate font-extrabold text-[var(--green)]">
              {hidden ? "R$ •••" : formatBrazilianReal(finTotals.entradasMes)}
            </span>
          </span>
          <span className="flex items-baseline justify-between gap-2 text-sm leading-tight">
            <span className="text-[var(--dim)]">Gastou</span>
            <span className="truncate font-extrabold text-[var(--danger)]">
              {hidden ? "R$ •••" : formatBrazilianReal(finTotals.saidasMes)}
            </span>
          </span>
          <span
            aria-hidden
            className="mt-0.5 block h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
          >
            <span
              className="block h-full rounded-full"
              style={{
                width: `${hidden || pct === null ? 0 : Math.min(100, pct)}%`,
                background: barColor,
              }}
            />
          </span>
          <span className="text-xs leading-tight text-[var(--dim)]">
            {hidden
              ? "valores ocultos"
              : pct !== null
                ? `gastou ${pct}% do que entrou`
                : "nada entrou ainda no mês"}
          </span>
        </button>
      );
    })(),
    habitos: (
      <button
        type="button"
        onClick={onGoHabits}
        aria-label={`Hábitos de hoje: ${cappedDone} de ${state.goalTarget} para fechar o dia${bonusDone > 0 ? `, mais ${bonusDone} de bônus` : ""}${state.todayClosed ? ", dia fechado" : ""}. Abrir Hábitos.`}
        className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
          <Repeat size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
          Hábitos de hoje
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </span>
        <span className="text-3xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
          {cappedDone}
          <span className="text-sm font-bold text-[var(--dim)]">/{state.goalTarget}</span>
          {bonusDone > 0 && (
            <span className="ml-1.5 align-middle text-xs font-extrabold text-[var(--green)]">
              +{bonusDone} bônus
            </span>
          )}
        </span>
        <span className="text-xs leading-tight text-[var(--dim)]">
          {state.todayClosed
            ? `${doneCount} feitos · corrente garantida hoje`
            : `${doneCount} feitos · faltam ${Math.max(0, state.goalTarget - doneCount)} p/ fechar o dia`}
        </span>
      </button>
    ),
    incentivos: (
      <button
        type="button"
        onClick={onGoJuntos}
        aria-label={`Incentivos: ${cheeredCount} de ${doneFriendsCount} pessoas que já fizeram hoje incentivadas. Abrir Juntos.`}
        className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
          <Heart size={16} className="shrink-0 text-[var(--pink)]" aria-hidden />
          Incentivos
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </span>
        <span className="text-3xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
          {cheeredCount}
          <span className="text-sm font-bold text-[var(--dim)]">/{doneFriendsCount}</span>
        </span>
        <span className="text-xs leading-tight text-[var(--dim)]">pessoas hoje</span>
      </button>
    ),
    revisao: (
      <button
        type="button"
        onClick={onGoReview}
        aria-label={
          todayReview
            ? `Revisão do dia feita hoje: energia ${todayReview.energy}, humor ${todayReview.mood}, consegui fazer o que planejei ${todayReview.planned}, de 5. Abrir revisão do dia.`
            : `Revisão do dia ainda pendente: leva uns 2 minutos e vale mais ${POINTS.review} pontos. Abrir revisão do dia.`
        }
        className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
          <BookOpen size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
          Revisão do dia
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </span>
        <span className="text-2xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
          {todayReview ? (
            <>
              <span style={{ color: "#ff9f1c" }}>{todayReview.energy}</span>
              <span className="text-[var(--dim)]"> · </span>
              <span style={{ color: "#00dc82" }}>{todayReview.mood}</span>
              <span className="text-[var(--dim)]"> · </span>
              <span style={{ color: "#7c6cff" }}>{todayReview.planned}</span>
            </>
          ) : (
            "2 min"
          )}
        </span>
        <span className="text-xs leading-tight text-[var(--dim)]">
          {todayReview
            ? "energia · humor · planejado de hoje ✓"
            : `+${POINTS.review} pontos · fecha o dia com calma`}
        </span>
      </button>
    ),
    metas: (
      <button
        type="button"
        onClick={() => onGoGoals()}
        aria-label={`Metas: ${state.bigGoals.length} ${state.bigGoals.length === 1 ? "meta" : "metas"} de curto, médio e longo prazo. Abrir Metas.`}
        className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
          <Target size={16} className="shrink-0 text-[var(--gold)]" aria-hidden />
          Metas
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </span>
        <span className="text-3xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
          {state.bigGoals.length}
        </span>
        <span className="max-w-full line-clamp-2 text-xs leading-tight text-[var(--dim)]">
          {state.bigGoals[0]?.name ?? "curto, médio e longo prazo"}
        </span>
      </button>
    ),
    comunidades: (
      <button
        type="button"
        onClick={onGoComunidades}
        aria-label={`Comunidades: você participa de ${myCommunities}. Abrir Comunidades.`}
        className="flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3.5 text-center"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
          <MessagesSquare size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
          Comunidades
          <ChevronRight size={16} className="shrink-0" aria-hidden />
        </span>
        <span className="text-3xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
          {myCommunities}
        </span>
        <span className="text-xs leading-tight text-[var(--dim)]">você participa</span>
      </button>
    ),
    corrente: (
      <HomeCardWidget icon={Flame} label="Corrente" color="var(--gold)"
        value={`${state.streak} dias`}
        sub={state.todayClosed ? `check-in feito · ${streakFreezesLeft(state)} ${streakFreezesLeft(state) === 1 ? "congelamento" : "congelamentos"}` : `check-in pendente · ${streakFreezesLeft(state)} ${streakFreezesLeft(state) === 1 ? "congelamento" : "congelamentos"}`}
        aria={`Corrente: chama ${flameName(plant.index)}, ${state.streak} dias seguidos, ${state.todayClosed ? "check-in de hoje feito" : "check-in de hoje pendente"}, ${streakFreezesLeft(state)} ${streakFreezesLeft(state) === 1 ? "congelamento" : "congelamentos"} (${freezesBreakdownLabel(state)}). Abrir a página da chama: como funciona, sequência, nomes e evolução.`}
        onClick={onGoChamas} />
    ),
    "constancia-chama": (
      <HomeCardWidget icon={Flame} label="Constância e chama" color="var(--gold)"
        value={`${state.streak} dias`}
        sub={state.todayClosed ? "check-in de hoje feito" : "check-in de hoje pendente"}
        aria={`Constância e chama: ${state.streak} dias seguidos, ${state.todayClosed ? "check-in de hoje feito" : "check-in de hoje pendente"}. Abrir Minha constância, o mês de cada hábito.`}
        onClick={onGoCalendar} />
    ),
    calendario: (
      <HomeCardWidget icon={CalendarDays} label="Minha constância" color="#6ee7d8"
        value={`${weekHabitsDone}/${weekHabitsTarget}`}
        sub="tracinhos da semana · ver o mês"
        aria={`Minha constância: ${weekHabitsDone} de ${weekHabitsTarget} vezes nesta semana. Abrir Minha constância, o mês de cada hábito, com o tracinho colorido embaixo de cada dia.`}
        onClick={onGoCalendar} />
    ),
    "proximo-passo": (
      <HomeCardWidget icon={Lightbulb} label="Próximo passo" color="var(--gold)"
        value={nextStep.title}
        sub={nextStep.actionLabel ?? "toque para fazer agora"}
        aria={`Próximo passo: ${nextStep.title}. ${nextStep.text}${nextStep.actionLabel ? ` Toque para ${nextStep.actionLabel.toLowerCase()}.` : ""}`}
        onClick={nextStep.action} />
    ),
    diario: (
      <HomeCardWidget icon={PenLine} label="Diário" color="#8fd0ff"
        value={lastReview ? `${lastReview.energy} · ${lastReview.mood} · ${lastReview.planned}` : "—"}
        sub={lastReview ? `energia · humor · planejado · ${state.reviews.length} ${state.reviews.length === 1 ? "revisão" : "revisões"}` : "nenhuma revisão ainda"}
        aria={lastReview ? `Diário: última revisão com energia ${lastReview.energy}, humor ${lastReview.mood} e consegui fazer o que planejei ${lastReview.planned}, de 1 a 5. ${state.reviews.length} dias no histórico. Abrir a Revisão do dia.` : "Diário: nenhum dia registrado ainda. Abrir a Revisão do dia."}
        onClick={onGoReview} />
    ),
    "tarefas-hoje": (
      <HomeCardWidget icon={ListChecks} label="Tarefas de hoje" color="#ffd21f"
        value={String(todayOpenTasks)}
        sub={`em aberto de hoje · ${todayDoneTasks} ${todayDoneTasks === 1 ? "já feita" : "já feitas"}`}
        aria={`Tarefas de hoje: ${todayOpenTasks} em aberto e ${todayDoneTasks} ${todayDoneTasks === 1 ? "feita" : "feitas"} hoje. Abrir Tarefas.`}
        onClick={onGoTarefas} />
    ),
    "prazo-fatal": (
      <HomeCardWidget icon={Flag} label="Prazo fatal"
        color={overdueFatalCount > 0 || (nearestFatalDays !== null && nearestFatalDays <= 1) ? "#ff5a6e" : "var(--gold)"}
        value={nearestFatal ? (overdueFatalCount > 0 ? `${overdueFatalCount} vencida${overdueFatalCount === 1 ? "" : "s"}` : nearestFatalDays === 0 ? "é hoje" : nearestFatalDays === 1 ? "resta 1d" : `restam ${nearestFatalDays}d`) : "nenhum"}
        sub={nearestFatal ? nearestFatal.title : "sem prazo fatal em aberto"}
        aria={nearestFatal ? `Prazo fatal: ${fatalLabel(nearestFatal, state.simDate) ?? "em aberto"}, na tarefa ${nearestFatal.title}. ${overdueFatalCount > 0 ? `${overdueFatalCount} ${overdueFatalCount === 1 ? "tarefa vencida" : "tarefas vencidas"} no total. ` : ""}Abrir Tarefas.` : "Prazo fatal: nenhuma tarefa com prazo fatal em aberto. Abrir Tarefas."}
        onClick={onGoTarefas} />
    ),
    quadros: (
      <HomeCardWidget icon={LayoutGrid} label="Quadros" color="#7fb8e8"
        value={String(state.boards.length)}
        sub={`${openBoardCards.length} cartões abertos · ${doingCards} fazendo`}
        aria={`Quadros: ${state.boards.length} ${state.boards.length === 1 ? "quadro" : "quadros"}, ${openBoardCards.length} cartões abertos, ${doingCards} em Fazendo. Abrir Quadros.`}
        onClick={onGoQuadros} />
    ),
    agenda: (
      <HomeCardWidget icon={CalendarDays} label="Agenda" color="#6ee7d8"
        value={String(agendaTasks.length + upcomingEvents.length)}
        sub={
          nextAgendaIsEvent && nextEvent
            ? `${shortDateLabel(nextEvent.date)}${nextEvent.time ? ` · ${nextEvent.time}` : ""} · ${nextEvent.title}`
            : nextAgenda?.scheduledDate
              ? `${shortDateLabel(nextAgenda.scheduledDate)}${nextAgenda.scheduledTime ? ` · ${formatTimeLabel(nextAgenda.scheduledTime)}` : ""} · ${nextAgenda.title}`
              : "nenhuma data marcada"
        }
        aria={
          nextAgendaIsEvent && nextEvent
            ? `Agenda: ${agendaTasks.length} ${agendaTasks.length === 1 ? "tarefa com data" : "tarefas com data"} e ${upcomingEvents.length} ${upcomingEvents.length === 1 ? "compromisso" : "compromissos"} do Google Agenda. Próximo: ${nextEvent.title}, ${shortDateLabel(nextEvent.date)}${nextEvent.time ? ` às ${nextEvent.time}` : ""}. Abrir Tarefas.`
            : nextAgenda?.scheduledDate
              ? `Agenda: ${agendaTasks.length} ${agendaTasks.length === 1 ? "tarefa com data" : "tarefas com data"}${upcomingEvents.length > 0 ? ` e ${upcomingEvents.length} ${upcomingEvents.length === 1 ? "compromisso" : "compromissos"} do Google Agenda` : ""}. Próxima: ${nextAgenda.title}, ${scheduledLabel(nextAgenda, state.simDate) ?? ""}. Abrir Tarefas.`
              : "Agenda: nenhuma tarefa com data marcada nem compromisso do Google Agenda. Abrir Tarefas."
        }
        onClick={onGoTarefas} />
    ),
    "metas-progresso": (
      <HomeCardWidget icon={TrendingUp} label="Progresso das metas" color="#ff8a1e"
        value={`${goalStepsPct}%`}
        sub={`${goalStepsDone} de ${goalStepsTotal} checks do plano`}
        aria={`Progresso das metas: ${goalStepsPct}% dos checks do plano cumpridos, ${goalStepsDone} de ${goalStepsTotal}. Abrir Metas.`}
        onClick={() => onGoGoals()} />
    ),
    "atividades-semana": (
      <HomeCardWidget icon={Activity} label="Atividades · semana" color="#ff9a3d"
        value={activitySummary.week.distanceKm > 0 ? formatKm(activitySummary.week.distanceKm) : `${activitySummary.week.count}x`}
        sub={`${activitySummary.week.count} ${activitySummary.week.count === 1 ? "atividade" : "atividades"} · ${formatDurationShort(activitySummary.week.durationSec)}`}
        aria={`Atividades da semana: ${activitySummary.week.count} ${activitySummary.week.count === 1 ? "atividade" : "atividades"}${activitySummary.week.distanceKm > 0 ? `, ${formatKm(activitySummary.week.distanceKm)}` : ""}, ${formatDurationShort(activitySummary.week.durationSec)} no total. Abrir Atividades.`}
        onClick={onGoAtividades} />
    ),
    "atividades-mes": (
      <HomeCardWidget icon={TrendingUp} label="Atividades · mês" color="#ff9a3d"
        value={activitySummary.month.distanceKm > 0 ? formatKm(activitySummary.month.distanceKm) : `${activitySummary.month.count}x`}
        sub={`${activitySummary.month.count} ${activitySummary.month.count === 1 ? "atividade" : "atividades"} · ${formatDurationShort(activitySummary.month.durationSec)}`}
        aria={`Atividades do mês: ${activitySummary.month.count} ${activitySummary.month.count === 1 ? "atividade" : "atividades"}${activitySummary.month.distanceKm > 0 ? `, ${formatKm(activitySummary.month.distanceKm)}` : ""}, ${formatDurationShort(activitySummary.month.durationSec)} no total. Abrir Atividades.`}
        onClick={onGoAtividades} />
    ),
    "ultima-atividade": (
      <HomeCardWidget icon={Activity} label="Última atividade" color="#ff9a3d"
        value={lastActivity ? lastActivity.type : "—"}
        sub={lastActivity ? `${activityDateShort(lastActivity.date)} · ${lastActivity.title}` : "nenhuma registrada ainda"}
        aria={lastActivity ? `Última atividade: ${lastActivity.title}, ${lastActivity.type}, em ${activityDateShort(lastActivity.date)}${activityDetail(lastActivity) ? `, ${activityDetail(lastActivity)}` : ""}. Abrir Atividades.` : "Última atividade: nenhuma registrada ainda. Abrir Atividades."}
        onClick={onGoAtividades} />
    ),
    strava: (
      <HomeCardWidget icon={Zap} label="Strava" color="#ff7a1a"
        value={String(stravaActivities.length)}
        sub={state.stravaConnected ? "atividades do Strava · conectado" : "não conectado · toque para conectar"}
        aria={`Strava: ${state.stravaConnected ? "conectado" : "não conectado"}, ${stravaActivities.length} ${stravaActivities.length === 1 ? "atividade vinda" : "atividades vindas"} do Strava. Abrir Atividades.`}
        onClick={onGoAtividades} />
    ),
    "resultado-mes": (
      <HomeCardWidget icon={ArrowRightLeft} label="Resultado do mês" color="#00c9a7"
        value={moneyHidden ? "R$ •••" : formatSignedBrazilianReal(finTotals.resultadoMes)}
        sub={moneyHidden ? "valores ocultos na Personalização" : `entrou ${formatBrazilianReal(finTotals.entradasMes)} · saiu ${formatBrazilianReal(finTotals.saidasMes)}`}
        aria={moneyHidden ? "Resultado do mês, valores ocultos na Personalização. Abrir Finanças." : `Resultado de ${finTotals.monthLabel}: ${formatSignedBrazilianReal(finTotals.resultadoMes)}, entrou ${formatBrazilianReal(finTotals.entradasMes)} e saiu ${formatBrazilianReal(finTotals.saidasMes)}. Abrir Finanças.`}
        onClick={onGoFinancas} />
    ),
    "gastos-mes": (
      <HomeCardWidget icon={TrendingDown} label="Gastos do mês" color="#e88a7a"
        value={moneyText(finTotals.saidasMes)}
        sub={`saídas de ${finTotals.monthLabel}`}
        aria={moneyHidden ? "Gastos do mês, valores ocultos na Personalização. Abrir Finanças." : `Gastos de ${finTotals.monthLabel}: ${formatBrazilianReal(finTotals.saidasMes)} em saídas. Abrir Finanças.`}
        onClick={onGoFinancas} />
    ),
    recorrentes: (
      <HomeCardWidget icon={CalendarDays} label="Recorrentes" color="#00c9a7"
        value={nextRecurring ? moneyText(nextRecurring.amount) : "nenhuma"}
        sub={nextRecurring ? `${nextRecurring.desc} · ${nextRecurring.daysUntil <= 0 ? "hoje" : nextRecurring.daysUntil === 1 ? "amanhã" : `em ${nextRecurring.daysUntil} dias`}` : "nenhuma conta se repetindo"}
        aria={nextRecurring ? `Recorrentes: ${moneyHidden ? "próxima recorrência" : recurringDueText(nextRecurring)} Abrir Finanças.` : "Recorrentes: nenhuma conta ou entrada se repetindo todo mês. Abrir Finanças."}
        onClick={onGoFinancas} />
    ),
    vitorias: (
      <HomeCardWidget icon={Medal} label="Vitórias de hoje" color="var(--gold)"
        value={`${doneFriendsCount}/${state.friends.length}`}
        sub={doneFriendsCount - cheeredCount > 0 ? `faltam ${doneFriendsCount - cheeredCount} parabéns seus` : "você incentivou todo mundo"}
        aria={`Vitórias de hoje: ${doneFriendsCount} de ${state.friends.length} pessoas já fizeram hoje, você incentivou ${cheeredCount}. Abrir Juntos, nas Vitórias.`}
        onClick={onGoJuntos} />
    ),
    "minhas-vitorias": (
      <HomeCardWidget icon={Sparkles} label="Minhas vitórias" color="var(--gold)"
        value={String(state.myPosts.length)}
        sub={`${myPostsCheers} parabéns recebidos`}
        aria={`Minhas vitórias: ${state.myPosts.length} ${state.myPosts.length === 1 ? "conquista compartilhada" : "conquistas compartilhadas"}, ${myPostsCheers} parabéns recebidos. Abrir Juntos, nas Vitórias.`}
        onClick={onGoJuntos} />
    ),
    desafios: (
      <HomeCardWidget icon={Trophy} label="Desafios" color="#ff7ab6"
        value={String(activeChallengeList.length)}
        sub={claimableChallengeList.length > 0 ? `${claimableChallengeList.length} bônus para resgatar` : `${myChallengeWins(state)} já cumpridos por você`}
        aria={`Desafios: ${activeChallengeList.length} ${activeChallengeList.length === 1 ? "desafio ativo" : "desafios ativos"}${claimableChallengeList.length > 0 ? `, ${claimableChallengeList.length} com bônus para resgatar` : ""}. Abrir Juntos, nos Desafios.`}
        onClick={onGoDesafios} />
    ),
    jogos: (
      <HomeCardWidget icon={Gamepad2} label="Jogos" color="#b388ff"
        value={quizPlaying > 0 ? String(quizPlaying) : `${quizWins} vitórias`}
        sub={quizPlaying > 0 ? `${quizPlaying === 1 ? "duelo" : "duelos"} de quiz em andamento` : `${quizPoints} pontos ganhos nos duelos`}
        aria={`Jogos: ${quizPlaying} ${quizPlaying === 1 ? "duelo de quiz em andamento" : "duelos de quiz em andamento"}, ${quizWins} vitórias e ${quizPoints} pontos ganhos. Abrir Juntos, nos Jogos.`}
        onClick={onGoJogos} />
    ),
    amigos: (
      <HomeCardWidget icon={Users} label="Amigos" color="#5ec8d8"
        value={String(connectedFriends)}
        sub={`${closeFriendsCount} próximos${pendingConnections > 0 ? ` · ${pendingConnections} aguardando aceite` : ""}`}
        aria={`Amigos: ${connectedFriends} ${connectedFriends === 1 ? "conexão" : "conexões"}, ${closeFriendsCount} amigos próximos${pendingConnections > 0 ? ` e ${pendingConnections} pedidos aguardando aceite` : ""}. Abrir Juntos.`}
        onClick={onGoJuntos} />
    ),
    elogios: (
      <HomeCardWidget icon={Smile} label="Elogios" color="#ffc21c"
        value={String(complimentsReceivedTotal)}
        sub={`recebidos · ${complimentsGivenTotal} dados por você`}
        aria={`Elogios: você recebeu ${complimentsReceivedTotal} e deu ${complimentsGivenTotal}. Abrir seu perfil público.`}
        onClick={onGoPublicProfile} />
    ),
    depoimentos: (
      <HomeCardWidget icon={MessageCircle} label="Depoimentos" color="#b388ff"
        value={String(state.myTestimonials.length)}
        sub={state.myTestimonials[0] ? `último de ${state.friends.find((f) => f.id === state.myTestimonials[0]!.authorId)?.name ?? "alguém da turma"}` : "nenhum ainda no seu perfil"}
        aria={`Depoimentos: ${state.myTestimonials.length} ${state.myTestimonials.length === 1 ? "depoimento escrito" : "depoimentos escritos"} para você. Abrir seu perfil público.`}
        onClick={onGoPublicProfile} />
    ),
    forum: (
      <HomeCardWidget icon={Megaphone} label="Fórum" color="var(--green)"
        value={String(forumTopicCount)}
        sub={`tópicos · ${forumCommentCount} comentários`}
        aria={`Fórum: ${forumTopicCount} tópicos e ${forumCommentCount} comentários nas comunidades que você participa. Abrir Comunidades, no Fórum.`}
        onClick={onGoComunidades} />
    ),
    enquetes: (
      <HomeCardWidget icon={ListChecks} label="Enquetes" color="#7fb8e8"
        value={String(pollList.length)}
        sub={`${pollsVoted} já votadas por você`}
        aria={`Enquetes: ${pollList.length} ${pollList.length === 1 ? "enquete aberta" : "enquetes abertas"} nas comunidades, você já votou em ${pollsVoted}. Abrir Comunidades.`}
        onClick={onGoComunidades} />
    ),
    marketplace: (
      <HomeCardWidget icon={Store} label="Marketplace" color="#ff8a1e"
        value={String(state.marketplaceListings.length)}
        sub={`anúncios · ${state.marketplaceInterested.length} interesses seus`}
        aria={`Marketplace: ${state.marketplaceListings.length} anúncios, você marcou interesse em ${state.marketplaceInterested.length}. Abrir o Marketplace, na Praça.`}
        onClick={onGoMarketplace} />
    ),
    "meus-anuncios": (
      <HomeCardWidget icon={Package} label="Meus anúncios" color="#ff8a1e"
        value={String(myListingsCount)}
        sub={myListingsCount > 0 ? "anúncios seus no Marketplace" : "nenhum ainda · toque para anunciar"}
        aria={`Meus anúncios: ${myListingsCount} ${myListingsCount === 1 ? "anúncio seu" : "anúncios seus"} no Marketplace. Abrir o Marketplace.`}
        onClick={onGoMarketplace} />
    ),
    planta: (
      <HomeCardWidget icon={Sparkles} label="Minha planta" color="var(--green)"
        value={plant.level.name}
        sub={plant.next ? `${state.points} pontos no total · faltam ${plant.missing} p/ ${plant.next.name}` : `${state.points} pontos no total · topo da jornada`}
        aria={`Minha planta: você é ${plant.level.name}, nível ${plant.index + 1}, com ${state.points} pontos${plant.next ? `. Faltam ${plant.missing} pontos para virar ${plant.next.name}` : ", o topo da jornada"}. Abrir Minha evolução.`}
        onClick={onGoEvolution} />
    ),
    perfil: (
      <HomeCardWidget icon={Star} label="Meu perfil público" color="#ffc21c"
        value={myFirstName(state)}
        sub={`${state.myTestimonials.length} depoimentos · ${complimentsReceivedTotal} elogios`}
        aria={`Meu perfil público: como as pessoas veem você, com ${state.myTestimonials.length} depoimentos e ${complimentsReceivedTotal} elogios. Finanças, metas e hábitos nunca aparecem lá. Abrir meu perfil público.`}
        onClick={onGoPublicProfile} />
    ),
    notificacoes: (
      <HomeCardWidget icon={Bell} label="Notificações" color="var(--accent)"
        value={String(privateUnread + assistantUnreadCount)}
        sub={privateUnread + assistantUnreadCount > 0 ? "avisos novos para ver" : "nenhum aviso novo"}
        aria={`Notificações: ${privateUnread + assistantUnreadCount} ${privateUnread + assistantUnreadCount === 1 ? "aviso novo" : "avisos novos"}, entre mensagens privadas e o assistente. Abrir Notificações.`}
        onClick={onGoInbox} />
    ),
    mensagens: (
      <HomeCardWidget icon={Mail} label="Mensagens" color="#7fb8e8"
        value={String(privateUnread)}
        sub={privateUnread > 0 ? "mensagens privadas não lidas" : `${state.privateMessages.length} mensagens guardadas`}
        aria={`Mensagens privadas: ${privateUnread} não ${privateUnread === 1 ? "lida" : "lidas"}, ${state.privateMessages.length} no total. Abrir a área de mensagens privadas.`}
        onClick={onGoPrivate} />
    ),
    assistente: (
      <HomeCardWidget icon={Bot} label="Assistente pessoal" color="var(--accent)"
        value={assistantUnreadCount > 0 ? String(assistantUnreadCount) : "falar"}
        sub={assistantUnreadCount > 0 ? "mensagens novas dele" : "cobrar, lançar, resumir"}
        aria={`Assistente pessoal: ${assistantUnreadCount > 0 ? `${assistantUnreadCount} ${assistantUnreadCount === 1 ? "mensagem nova" : "mensagens novas"}. ` : ""}Ele conversa, cobra com contexto, lança sem navegar e resume a semana. Abrir o Assistente pessoal.`}
        onClick={onOpenAssistant} />
    ),
    afiliados: (
      <HomeCardWidget icon={UserPlus} label="Afiliados" color="var(--gold)"
        value="R$ 0/mês"
        sub={state.affiliateJoined ? `seu código é ${affiliateCode(state)}` : "indique e ganhe até 40% · exemplo: R$ 120/mês"}
        aria={state.affiliateJoined ? `Programa de afiliados: você já entrou, seu código é ${affiliateCode(state)}, ganho hoje zero. Abrir o programa.` : "Programa de afiliados: ganho hoje zero, você ainda não entrou. Indique e ganhe 40% no primeiro nível. Abrir o programa."}
        onClick={onGoAfiliados} />
    ),
    "resumo-semana": (
      <HomeCardWidget icon={CalendarDays} label="Resumo da semana" color="#6ee7d8"
        value={`${weekHabitsDone}/${weekHabitsTarget}`}
        sub={`hábitos da semana · ${state.weekPoints ?? 0} pontos`}
        aria={`Resumo da semana: ${weekHabitsDone} de ${weekHabitsTarget} hábitos e ${state.weekPoints ?? 0} pontos nesta semana. Abrir o Eu, onde mora o resumo.`}
        onClick={onGoEu} />
    ),
    retrospectiva: (
      <HomeCardWidget icon={Camera} label="Retrospectiva" color="#ff7ab6"
        value={finTotals.monthLabel}
        sub={`${seasonPoints} pontos no mês · ver no Eu`}
        aria={`Retrospectiva de ${finTotals.monthLabel}: ${seasonPoints} pontos neste mês. Abrir o Eu, onde mora a retrospectiva.`}
        onClick={onGoEu} />
    ),
    etiquetas: (
      <HomeCardWidget icon={Tag} label="Etiquetas" color="#b388ff"
        value={String(state.labels.length)}
        sub={`${taggedCount} itens etiquetados`}
        aria={`Etiquetas: ${state.labels.length} etiquetas, ${taggedCount} itens etiquetados entre tarefas, hábitos, metas, atividades, comunidades e anúncios. Abrir a Personalização, em Etiquetas, para criar, renomear, trocar cor e ícone, mudar a ordem ou excluir; buscar pelo nome da etiqueta na lupa acha tudo que tem ela.`}
        onClick={() => onGoSettings("etiquetas")} />
    ),
    ferramentas: (
      <HomeCardWidget icon={Wrench} label="Ferramentas" color="#7fb8e8"
        value="abrir"
        sub="finanças, quadros, foco e mais"
        aria="Ferramentas: finanças, tarefas, quadros, atividades, foco rápido e diário num lugar só. Abrir Ferramentas."
        onClick={onGoFerramentas} />
    ),
    busca: (
      <HomeCardWidget icon={Search} label="Busca" color="var(--accent)"
        value="buscar"
        sub="achar qualquer coisa do app"
        aria="Busca: achar tarefa, hábito, meta, comunidade, pessoa ou área escrevendo o nome. Abrir a busca."
        onClick={onGoSearch} />
    ),
    "vida-semanas": (
      <HomeCardWidget icon={Hourglass} label="Sua vida em semanas" color="#ffc21c"
        value={vidaStats ? `${vidaPct}%` : "—"}
        sub={vidaStats ? `${formatLifeNumber(vidaStats.weeksLived)} vividas · ${formatLifeNumber(vidaStats.weeksRemaining)} restantes` : "coloque sua idade"}
        aria={vidaStats ? `Sua vida em semanas: ${formatLifeNumber(vidaStats.weeksLived)} semanas vividas, ${formatLifeNumber(vidaStats.weeksRemaining)} restantes, ${vidaPct}% da vida. Abrir o quadro completo.` : "Sua vida em semanas: coloque sua idade para ver as semanas vividas e restantes. Abrir."}
        onClick={onGoVidaQuadrinhos} />
    ),
  };
  return { painelAcoes, homeCardSummaries, homeCardNodes };
}
