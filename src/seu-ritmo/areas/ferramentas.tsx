/* Aba Ferramentas — finanças, quadros/tarefas/matriz, atividades, foco, revisão, diário, Sua Vida em Semanas e Afiliados como ferramenta (20/12/2026: abre o mesmo programa do Eu → Geral; Comunidades mora na Praça, fora daqui). No Simples: Hábitos, Tarefas, Metas e Finanças (mais módulos liberados por baú). É o único lugar com três formas de visualização — lista detalhada, lista só com nome e quadradinhos 3 por linha — com o Organizar fixo nos dois modos e nas três formas (decisão de 19/12/2026). */

import {
FerramentasFoco
} from "./ferramentas-foco";
import { FocoDoDia } from "./foco-do-dia";

import {
revealCreateForm,
type QuickCreateSignal
} from "./atalhos-criacao";
import { sanitizeToolBlockOrder } from "./blocos-ordenaveis";
import { activitySummaries } from "./atividades";
import { type ActivityRecord, type NewActivityInput } from "./atividades-tipos";
import { BackPill, TabHero } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import { TUTORIAL_VIDA } from "./tutoriais";

import { DiarioRevisao } from "./diario-revisao";
import { areaListMode, freeModuleOpen, isSimpleMode, withAreaView, type AreaViewMode, type ListViewArea, type SimState } from "./estado";

import { budgetStatuses, financeTotals, monthCategorySpending, monthSummary, recurringOverview, simulationReferenceDate, upcomingRecurring } from "./financas-regras";

import {
focusDayStats,
focusMonthStats,
type FocusDailyLink
} from "./foco";

import {
useEdgeAutoScroll
} from "./hoje-blocos";
import { CalendarDays, Heart } from "lucide-react";

import { type ToolView } from "./navegacao-e-voz";
import { DEFAULT_QUADRANT, type BoardCard, type ColKey, type QuadrantKey } from "./quadros-regras";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
TarefasConcluidas
} from "./tarefas-concluidas";
import {
VidaEmQuadrinhos
} from "./vida-em-quadrinhos";
import { FerramentasMenu } from "./ferramentas-menu";
import { FerramentasAtividades } from "./ferramentas-atividades";
import { FerramentasTarefas } from "./ferramentas-tarefas";
import { FerramentasFinancas } from "./ferramentas-financas";
import { FerramentasQuadros } from "./ferramentas-quadros";
import { FerramentasQuadroDetalhe } from "./ferramentas-quadro-detalhe";
import { criarAcoesFinancas } from "./ferramentas-acoes-financas";
import { criarAcoesQuadros } from "./ferramentas-acoes-quadros";

export function Ferramentas({
  state,
  setState,
  view: rawView,
  setView,
  boardId,
  setBoardId,
  focusDuration,
  setFocusDuration,
  focusRemainingSec,
  focusNotice,
  onStartFocus,
  onPauseFocus,
  onResumeFocus,
  onCancelFocus,
  onShareCard,
  onRegisterActivity,
  onShareActivity,
  onToggleStrava,
  onSyncStrava,
  onOpenAssistant,
  onToggleDailyFocus,
  onFocusDailyNow,
  onSelectDailyFocus,
  onShareDailyFocus,
  onOpenGoals,
  onOpenHabits,
  onGoAfiliados,
  quickCreate,
  onQuickCreateConsumed,
  focusClockSignal,
  onFocusClockConsumed,
  reviewRegisterNonce,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  view: ToolView;
  setView: (v: ToolView) => void;
  boardId: string | null;
  setBoardId: (id: string | null) => void;
  focusDuration: number;
  setFocusDuration: (minutes: number) => void;
  focusRemainingSec: number;
  focusNotice: { kind: "done" | "info"; text: string } | null;
  onStartFocus: (minutes: number, link?: FocusDailyLink | null) => void;
  onPauseFocus: () => void;
  onResumeFocus: () => void;
  onCancelFocus: () => void;
  onShareCard: (card: BoardCard) => void;
  onRegisterActivity: (input: NewActivityInput) => string;
  onShareActivity: (activity: ActivityRecord) => string;
  onToggleStrava: () => string;
  onSyncStrava: () => string;
  onOpenAssistant: () => void;
  /* check do Foco do dia sincronizado com o item ligado */
  onToggleDailyFocus: () => void;
  /* "Focar agora" na ferramenta Foco do dia: Pomodoro ligado */
  onFocusDailyNow: () => void;
  /* selecionar como Foco do dia pelo card da tarefa (matriz e
     Quadros, modo card); na lista simples não aparece */
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  /* Revisão: compartilhar a vitória do foco cumprido no Juntos,
     editando antes de publicar */
  onShareDailyFocus: () => void;
  onOpenGoals: () => void;
  onOpenHabits: () => void;
  /* Afiliados como ferramenta (20/12/2026): abre o programa
     que mora no Eu; o voltar cai em Ferramentas */
  onGoAfiliados: () => void;
  onOpenBadges: () => void;
  /* "+" → Tarefa/Atividade/Lançamento: formulário aberto e na tela */
  quickCreate?: QuickCreateSignal | null;
  onQuickCreateConsumed?: () => void;
  /* "Focar agora": abrir o Foco rápido direto no relógio */
  focusClockSignal?: number | null;
  onFocusClockConsumed?: () => void;
  /* registrar a Revisão: cair direto na parte de registrar */
  reviewRegisterNonce?: number;
}) {
  /* Modo Simples: Ferramentas só tem Hábitos, Tarefas, Metas e
     Finanças. Tela escondida pedida por qualquer caminho cai no
     menu (Quadros cai em Tarefas), nunca abre por trás */
  const simpleMode = isSimpleMode(state);
  /* blocos internos ordenáveis (20/12/2026, depois): onde faz
     sentido mover, a ordem fica salva por ferramenta; a
     explicação de cima é fixa, fora dos blocos */
  const toolBlockOrder = (tool: string, defaults: readonly string[]) =>
    sanitizeToolBlockOrder(state.settings.toolBlockOrder, tool, defaults);
  const setToolBlockOrder = (tool: string, next: string[]) =>
    setState({
      ...state,
      settings: {
        ...state.settings,
        toolBlockOrder: { ...state.settings.toolBlockOrder, [tool]: next },
      },
    });
  /* botãozinho cartão x lista minimalista das listas daqui,
     nos dois modos também no grátis (decisão de 19/12/2026);
     em Ferramentas, fixo com o Organizar ao lado */
  const setAreaView = (area: ListViewArea, view: AreaViewMode) =>
    setState(withAreaView(state, area, view));
  const boardsListMode = areaListMode(state, "quadros");
  const view: ToolView = !simpleMode
    ? rawView
    : rawView === "menu" || rawView === "tarefas" || rawView === "tarefas-concluidas" || rawView === "financas"
      ? rawView
      : rawView === "foco-do-dia" && freeModuleOpen(state, "foco")
        ? rawView
        : rawView === "atividades" && freeModuleOpen(state, "atividades")
        ? rawView
        : rawView === "revisao" && freeModuleOpen(state, "revisao")
          ? rawView
          : rawView === "vida" && freeModuleOpen(state, "vida")
            ? rawView
            : rawView === "quadros" || rawView === "quadro"
              ? "tarefas"
              : "menu";

  // organizar ícones da grade: arrastar segurando ou setas, ordem salva
  const [organizingTools, setOrganizingTools] = useState(false);
  /* tarefas concluídas não listam mais aqui (decisão de
     20/12/2026): na tela de Tarefas fica só o link para a
     página própria delas (areas/tarefas-concluidas.tsx), com
     filtro por mês, etiqueta, classificação e área */
  const [dragToolKey, setDragToolKey] = useState<string | null>(null);

  // finanças: formulário de lançamento
  const [finOpen, setFinOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [finAmount, setFinAmount] = useState("");
  const [finDesc, setFinDesc] = useState("");
  const [finType, setFinType] = useState<"in" | "out">("out");
  const [finCategory, setFinCategory] = useState(state.categories[0] ?? "Alimentação");
  const [newCatOpen, setNewCatOpen] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [finError, setFinError] = useState("");
  const [finNotice, setFinNotice] = useState<string | null>(null);
  const [finLabels, setFinLabels] = useState<string[]>([]);
  const [finAllLabels, setFinAllLabels] = useState<string[]>(state.labels);
  const [finRecurring, setFinRecurring] = useState(false);
  const [finRecurDay, setFinRecurDay] = useState("");
  /* meta de gasto por categoria: editor aberto numa categoria por vez */
  const [budgetEditCategory, setBudgetEditCategory] = useState<string | null>(null);
  const [budgetValue, setBudgetValue] = useState("");
  const [budgetError, setBudgetError] = useState("");

  // atividades: lançamento manual + Strava conectado
  const [activityOpen, setActivityOpen] = useState(false);
  const [activityType, setActivityType] = useState("Corrida");
  const [newActivityType, setNewActivityType] = useState("");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDate, setActivityDate] = useState(state.simDate);
  const [activityDistance, setActivityDistance] = useState("");
  const [activityDuration, setActivityDuration] = useState("");
  const [activityError, setActivityError] = useState("");
  const [activityNotice, setActivityNotice] = useState<string | null>(null);
  /* compartilhar conquista nunca vem ligado por padrão: só vai
     para o feed se a pessoa ligar de propósito, toda vez */
  const [activityShareAsWin, setActivityShareAsWin] = useState(false);
  const [activityFilter, setActivityFilter] = useState<"todas" | "hoje" | "strava" | "manual">("todas");
  const [confirmDeleteActivityId, setConfirmDeleteActivityId] = useState<string | null>(null);
  const [activityLabels, setActivityLabelsDraft] = useState<string[]>([]);
  const [activityAllLabels, setActivityAllLabels] = useState<string[]>(state.labels);

  // quadros
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [boardName, setBoardName] = useState("");
  const [boardError, setBoardError] = useState("");
  const [boardLabels, setBoardLabelsDraft] = useState<string[]>([]);
  const [boardAllLabels, setBoardAllLabels] = useState<string[]>(state.labels);
  // tarefas (matriz de Eisenhower): fonte única nos cartões dos quadros
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskUrgent, setTaskUrgent] = useState(true);
  const [taskImportant, setTaskImportant] = useState(true);
  const taskQuadrant: QuadrantKey =
    taskUrgent && taskImportant ? "fazer" : taskImportant ? "agendar" : taskUrgent ? "delegar" : "eliminar";
  const [taskToday, setTaskToday] = useState(true);
  /* data (e horário) opcionais da tarefa: alimentam agenda e avisos */
  const [taskDate, setTaskDate] = useState("");
  const [taskTime, setTaskTime] = useState("");
  const [taskFatal, setTaskFatal] = useState("");
  /* quadro relacionado à tarefa; "avulsa" = sem quadro, entra no
     quadro padrão "Tarefas avulsas" */
  const [taskBoardId, setTaskBoardId] = useState<string>("avulsa");
  const [taskLabels, setTaskLabels] = useState<string[]>([]);
  const [taskAllLabels, setTaskAllLabels] = useState<string[]>(state.labels);
  const [taskError, setTaskError] = useState("");
  const [taskNotice, setTaskNotice] = useState<string | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);
  /* confirmação de exclusão de tarefa/cartão, igual na matriz, nas
     datas, nas concluídas e nos Quadros */
  const [confirmDeleteCardId, setConfirmDeleteCardId] = useState<string | null>(null);
  function deleteCardFromBoard(boardId: string, card: BoardCard) {
    setState({
      ...state,
      boards: state.boards.map((b) =>
        b.id === boardId ? { ...b, cards: b.cards.filter((c) => c.id !== card.id) } : b,
      ),
    });
    setConfirmDeleteCardId(null);
    if (view === "tarefas") {
      setTaskNotice(`Tarefa “${card.title}” excluída. Se foi engano, toca em Desfazer aí embaixo.`);
    }
  }
  const [confirmDeleteBoard, setConfirmDeleteBoard] = useState(false);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);
  /* excluir ocorrência recorrente pergunta antes: só esta ou parar */
  const [deletingEntryId, setDeletingEntryId] = useState<string | null>(null);
  const [addingCol, setAddingCol] = useState<ColKey | null>(null);
  /* etapas do quadro: adicionar nova (nome e cor), renomear/recolorir
     e excluir com confirmação, sem deixar cartão órfão */
  const [addingStage, setAddingStage] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [newStageColor, setNewStageColor] = useState("#b388ff");
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [stageName, setStageName] = useState("");
  const [stageColor, setStageColor] = useState("#b388ff");
  const [stageError, setStageError] = useState("");
  const [confirmDeleteStageId, setConfirmDeleteStageId] = useState<string | null>(null);
  const [cardTitle, setCardTitle] = useState("");
  /* prioridade do novo cartão na matriz: Quadros e matriz são
     interligados, então o cartão já nasce classificado */
  const [newCardQuadrant, setNewCardQuadrant] = useState<QuadrantKey>(DEFAULT_QUADRANT);
  const [newCardDate, setNewCardDate] = useState("");
  const [newCardTime, setNewCardTime] = useState("");
  const [newCardFatal, setNewCardFatal] = useState("");
  const [cardLabelsDraft, setCardLabelsDraft] = useState<string[]>([]);
  const [cardAllLabels, setCardAllLabels] = useState<string[]>(state.labels);
  const [editCardDate, setEditCardDate] = useState("");
  const [editCardTime, setEditCardTime] = useState("");
  const [editCardFatal, setEditCardFatal] = useState("");
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editCardTitle, setEditCardTitle] = useState("");
  /* cartão enxuto: o excesso (chips, seletor de quadro, editar,
     excluir) fica atrás do "Mais"; voltar/avançar e arrastar ficam */
  const [moreCardId, setMoreCardId] = useState<string | null>(null);
  const [cardNewBoardId, setCardNewBoardId] = useState<string | null>(null);
  const [cardNewBoardName, setCardNewBoardName] = useState("");
  const [cardNewBoardError, setCardNewBoardError] = useState("");
  /* seletor de quadro da nova tarefa termina com "adicionar um novo" */
  const [taskNewBoardOpen, setTaskNewBoardOpen] = useState(false);
  const [taskNewBoardName, setTaskNewBoardName] = useState("");
  // arrastar cartões dos quadros (dedo ou mouse), além das setinhas
  // e dos botões de voltar/avançar etapa embaixo de cada cartão
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [dragCardDy, setDragCardDy] = useState(0);
  const [dragOverCol, setDragOverCol] = useState<ColKey | null>(null);
  const [droppedCardId, setDroppedCardId] = useState<string | null>(null);
  const [boardAnnounce, setBoardAnnounce] = useState("");
  const cardDragRef = useRef<{
    id: string;
    pointerId: number;
    grabOffset: number;
    lastY: number;
    dy: number;
  } | null>(null);
  const cardEls = useRef(new Map<string, HTMLLIElement>());
  const colEls = useRef(new Map<ColKey, HTMLElement>());
  const droppedTimer = useRef<number | null>(null);

  const totals = financeTotals(state.finances, state.simDate);
  const activitySummary = activitySummaries(state.activities, state.simDate);
  const nextRecurring = upcomingRecurring(state.finances, state.simDate, 7)[0] ?? null;
  /* finanças melhoradas: resumo do mês, gasto por categoria,
     metas de gasto e todas as recorrências com próximo vencimento */
  const finSummary = monthSummary(state.finances, state.simDate);
  const categorySpending = monthCategorySpending(state.finances, state.simDate);
  const budgets = budgetStatuses(state.financeBudgets, state.finances, state.simDate);
  const recurring = recurringOverview(state.finances, state.simDate);
  /* cor de cada barra do gráfico de categorias, na ordem do maior
     gasto; repete se houver mais categorias que cores */
  const categoryColors = ["#00dc82", "#ffc21c", "#4cc9f0", "#e88a7a", "#b388ff", "#64dfdf", "#f4a261", "#90be6d"];
  const board = state.boards.find((b) => b.id === boardId) ?? null;
  const openCardCount = state.boards.reduce((s, b) => s + b.cards.filter((c) => c.col !== "done").length, 0);
  const focusMonth = focusMonthStats(state.focusSessions, simulationReferenceDate(state.simDate));
  const focusToday = focusDayStats(state.focusSessions, state.simDate);
  const focusTimer = state.focusTimer;
  const todayReview = state.reviews.find((r) => r.date === state.simDate) ?? null;
  /* estado mais recente para o arrastar aplicar várias trocas seguidas
     sem perder nenhuma (a ordem salva é a do estado, via saveSimulationState) */
  const latestRef = useRef({ state, board });
  latestRef.current = { state, board };

  /* "+" vai direto à criação: abre o formulário certo e traz ele
     para a tela, sem a pessoa procurar o botão de adicionar */
  useEffect(() => {
    if (!quickCreate) return;
    if (quickCreate.kind === "tarefa") {
      setTaskError("");
      setTaskOpen(true);
      revealCreateForm("criar-tarefa", "nova-tarefa");
    } else if (quickCreate.kind === "atividade") {
      setActivityDate(state.simDate);
      setActivityError("");
      setActivityOpen(true);
      revealCreateForm("criar-atividade");
    } else if (quickCreate.kind === "lancamento") {
      if (!finOpen || editingId) openNewEntry();
      revealCreateForm("criar-lancamento", "fin-valor");
    } else {
      return;
    }
    onQuickCreateConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickCreate]);

  /* quando o cartão muda de posição/coluna no meio do arrastar,
     compensa o deslocamento para ele seguir colado no dedo/mouse */
  useLayoutEffect(() => {
    const drag = cardDragRef.current;
    if (!drag) return;
    const el = cardEls.current.get(drag.id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dy = drag.lastY - drag.grabOffset - (rect.top - drag.dy);
    if (Math.abs(dy - drag.dy) > 0.5) {
      drag.dy = dy;
      setDragCardDy(dy);
    }
  }, [board, dragCardId]);

  useEdgeAutoScroll(
    dragCardId !== null,
    () => cardDragRef.current?.lastY ?? null,
    () => {
      const drag = cardDragRef.current;
      if (drag) updateCardDragPosition(drag.lastY);
    },
  );

  function submitActivity() {
    const type =
      activityType === "__new__" ? newActivityType.trim().slice(0, 30) : activityType;
    if (!type) {
      setActivityError("Escreva o nome do novo tipo de atividade.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(activityDate) || activityDate > state.simDate) {
      setActivityError("Escolha o dia da atividade, hoje ou um dia que já passou.");
      return;
    }
    let distanceKm: number | undefined;
    if (activityDistance.trim()) {
      distanceKm = Number(activityDistance.replace(",", "."));
      if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 1000) {
        setActivityError("Distância em km, ex.: 5,81. Deixe vazio se não fizer sentido.");
        return;
      }
    }
    let durationSec: number | undefined;
    if (activityDuration.trim()) {
      const raw = activityDuration.trim();
      const clock = raw.match(/^(\d+):([0-5]\d)(?::([0-5]\d))?$/);
      if (clock) {
        durationSec =
          clock[3] !== undefined
            ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
            : Number(clock[1]) * 60 + Number(clock[2]);
      } else {
        const minutes = Number(raw.replace(",", "."));
        if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 24 * 60) {
          setActivityError("Tempo em minutos (ex.: 45) ou relógio (ex.: 40:54). Deixe vazio se não fizer sentido.");
          return;
        }
        durationSec = Math.round(minutes * 60);
      }
    }
    const message = onRegisterActivity({
      type,
      title: activityTitle.trim().slice(0, 60),
      date: activityDate,
      distanceKm,
      durationSec,
      shareAsWin: activityShareAsWin,
      labels: activityLabels,
      allLabels: activityAllLabels,
    });
    setActivityNotice(message);
    setActivityError("");
    setActivityOpen(false);
    setActivityTitle("");
    setActivityDistance("");
    setActivityDuration("");
    setNewActivityType("");
    setActivityType(type);
    setActivityShareAsWin(false);
    setActivityLabelsDraft([]);
  }

  const { openNewEntry, openEditEntry, addCategory, openBudgetEditor, saveBudget, removeBudget, saveEntry, deleteEntry, deleteRecurringEntry } = criarAcoesFinancas({ setEditingId, setFinAmount, setFinDesc, setFinType, setFinCategory, state, setNewCatOpen, setNewCat, setFinError, setFinLabels, setFinAllLabels, setFinRecurring, setFinRecurDay, setFinOpen, newCat, setState, setBudgetEditCategory, setBudgetValue, setBudgetError, budgetEditCategory, budgetValue, setFinNotice, finAmount, finDesc, finCategory, finRecurDay, finRecurring, editingId, finAllLabels, finType, finLabels, setDeletingEntryId });
  const { matrixTasks, todayOpenTasks, updateCardDragPosition, createBoard, createBoardForTask, createBoardForCard, updateBoard, addCard, moveCard, dateTimeFields, createTask, toggleTaskCard, updateScheduledCard, setCardLabels, setActivityLabels, setBoardLabels, setFinanceLabels, deleteBoard, closeStageForms, openEditStage, addStage, saveStage, deleteStage, stageColorPicker, moveTaskQuadrant, cycleCardQuadrant, toggleCardToday, moveCardToBoard, startCardDrag, endCardDrag } = criarAcoesQuadros({ boardName, setBoardError, boardLabels, setState, state, boardAllLabels, setBoardLabelsDraft, setBoardName, setNewBoardOpen, setBoardId, setView, taskNewBoardName, setTaskError, setTaskBoardId, setTaskNewBoardName, setTaskNewBoardOpen, cardNewBoardName, setCardNewBoardError, latestRef, setBoardAnnounce, setCardNewBoardId, setCardNewBoardName, setMoreCardId, board, cardTitle, newCardFatal, newCardDate, cardLabelsDraft, newCardQuadrant, newCardTime, cardAllLabels, setCardLabelsDraft, setNewCardQuadrant, setNewCardDate, setNewCardTime, setNewCardFatal, setCardTitle, setAddingCol, taskTitle, taskFatal, taskDate, simpleMode, taskBoardId, taskQuadrant, taskUrgent, taskImportant, taskToday, taskTime, taskLabels, taskAllLabels, setTaskNotice, setTaskTitle, setTaskLabels, setTaskDate, setTaskTime, setTaskFatal, setTaskOpen, setBoardNotice, setConfirmDeleteBoard, setEditingStageId, setConfirmDeleteStageId, setStageError, setAddingStage, setStageName, setStageColor, newStageName, newStageColor, setNewStageName, editingStageId, stageName, stageColor, setMovingTaskId, cardDragRef, cardEls, setDragCardDy, colEls, setDragOverCol, setDragCardId, setDroppedCardId, droppedTimer });

  if (view === "vida") {
    return (
      <main className="anim-rise pt-3">
        <BackPill onBack={() => setView("menu")} />
        <div className="mt-3">
          <TabHero
            why={POR_QUE_FAZER.vida}
            tutorial={TUTORIAL_VIDA}
            icon={CalendarDays}
            leftIcon={Heart}
            title="Sua Vida em Semanas"
            subtitle="Sua vida inteira em quadradinhos: cada um é uma semana, cada linha é um ano, até os 100 anos. A semana atual pulsa — é o seu “você está aqui” — e o quadro se preenche sozinho conforme as semanas passam. Toque num quadradinho para ver aquela semana: é o quadro para enxergar o tempo que já foi e o que ainda vem."
          >
          </TabHero>
        </div>
        <VidaEmQuadrinhos
          settings={state.lifeSquares ?? null}
          todayISO={state.simDate}
          onSave={(lifeSquares) => setState({ ...state, lifeSquares })}
          onClear={() => setState({ ...state, lifeSquares: null })}
          blockOrder={toolBlockOrder("vida", ["contadores", "fases", "quadro", "reflexao"])}
          onBlockOrderChange={(next) => setToolBlockOrder("vida", next)}
        />
      </main>
    );
  }

  if (view === "menu") {
    return <FerramentasMenu state={state} onOpenAssistant={onOpenAssistant} totals={totals} setView={setView} todayOpenTasks={todayOpenTasks} onOpenGoals={onOpenGoals} onOpenHabits={onOpenHabits} activitySummary={activitySummary} setActivityDate={setActivityDate} openCardCount={openCardCount} focusTimer={focusTimer} focusRemainingSec={focusRemainingSec} focusToday={focusToday} focusMonth={focusMonth} todayReview={todayReview} onGoAfiliados={onGoAfiliados} simpleMode={simpleMode} organizingTools={organizingTools} setState={setState} setDragToolKey={setDragToolKey} setAreaView={setAreaView} setOrganizingTools={setOrganizingTools} dragToolKey={dragToolKey} />;
  }

  if (view === "atividades") {
    return <FerramentasAtividades state={state} activitySummary={activitySummary} setView={setView} activityOpen={activityOpen} setActivityDate={setActivityDate} setActivityError={setActivityError} setActivityOpen={setActivityOpen} activityNotice={activityNotice} setActivityNotice={setActivityNotice} toolBlockOrder={toolBlockOrder} setToolBlockOrder={setToolBlockOrder} setActivityType={setActivityType} setActivityTitle={setActivityTitle} activityType={activityType} newActivityType={newActivityType} setNewActivityType={setNewActivityType} activityTitle={activityTitle} activityDate={activityDate} activityDistance={activityDistance} setActivityDistance={setActivityDistance} activityDuration={activityDuration} setActivityDuration={setActivityDuration} activityAllLabels={activityAllLabels} activityLabels={activityLabels} setActivityLabelsDraft={setActivityLabelsDraft} setActivityAllLabels={setActivityAllLabels} activityShareAsWin={activityShareAsWin} setActivityShareAsWin={setActivityShareAsWin} activityError={activityError} submitActivity={submitActivity} activityFilter={activityFilter} setActivityFilter={setActivityFilter} setActivityLabels={setActivityLabels} onShareActivity={onShareActivity} confirmDeleteActivityId={confirmDeleteActivityId} setConfirmDeleteActivityId={setConfirmDeleteActivityId} setState={setState} onSyncStrava={onSyncStrava} onToggleStrava={onToggleStrava} />;
  }

  if (view === "tarefas-concluidas") {
    return (
      <TarefasConcluidas
        doneTasks={matrixTasks.filter(({ card }) => card.col === "done")}
        simDate={state.simDate}
        simpleMode={simpleMode}
        listMode={areaListMode(state, "tarefas")}
        onBack={() => setView("tarefas")}
        onReopen={toggleTaskCard}
        onDelete={deleteCardFromBoard}
        confirmDeleteCardId={confirmDeleteCardId}
        setConfirmDeleteCardId={setConfirmDeleteCardId}
      />
    );
  }

  if (view === "tarefas") {
    return <FerramentasTarefas state={state} matrixTasks={matrixTasks} setView={setView} simpleMode={simpleMode} taskNotice={taskNotice} taskOpen={taskOpen} setTaskOpen={setTaskOpen} taskTitle={taskTitle} setTaskTitle={setTaskTitle} taskUrgent={taskUrgent} setTaskUrgent={setTaskUrgent} taskImportant={taskImportant} setTaskImportant={setTaskImportant} taskQuadrant={taskQuadrant} taskBoardId={taskBoardId} setTaskBoardId={setTaskBoardId} taskNewBoardOpen={taskNewBoardOpen} setTaskNewBoardOpen={setTaskNewBoardOpen} taskNewBoardName={taskNewBoardName} setTaskNewBoardName={setTaskNewBoardName} createBoardForTask={createBoardForTask} taskToday={taskToday} setTaskToday={setTaskToday} dateTimeFields={dateTimeFields} taskDate={taskDate} setTaskDate={setTaskDate} taskTime={taskTime} setTaskTime={setTaskTime} taskFatal={taskFatal} setTaskFatal={setTaskFatal} taskAllLabels={taskAllLabels} taskLabels={taskLabels} setTaskLabels={setTaskLabels} setTaskAllLabels={setTaskAllLabels} taskError={taskError} createTask={createTask} toolBlockOrder={toolBlockOrder} setToolBlockOrder={setToolBlockOrder} setAreaView={setAreaView} toggleTaskCard={toggleTaskCard} setCardLabels={setCardLabels} confirmDeleteCardId={confirmDeleteCardId} setConfirmDeleteCardId={setConfirmDeleteCardId} onSelectDailyFocus={onSelectDailyFocus} movingTaskId={movingTaskId} setMovingTaskId={setMovingTaskId} deleteCardFromBoard={deleteCardFromBoard} moveTaskQuadrant={moveTaskQuadrant} updateScheduledCard={updateScheduledCard} />;
  }

  if (view === "revisao") {
    return (
      <DiarioRevisao
        state={state}
        setState={setState}
        onBack={() => setView("menu")}
        onShareDailyFocus={onShareDailyFocus}
        onOpenDailyFocus={() => setView("foco-do-dia")}
        focusRegisterNonce={reviewRegisterNonce}
      />
    );
  }

  if (view === "foco-do-dia") {
    return (
      <FocoDoDia
        state={state}
        setState={setState}
        onBack={() => setView("menu")}
        onToggleDone={onToggleDailyFocus}
        onFocusNow={onFocusDailyNow}
      />
    );
  }

  if (view === "foco") {
    return (
      <FerramentasFoco
        state={state}
        setState={setState}
        onBack={() => setView("menu")}
        focusDuration={focusDuration}
        setFocusDuration={setFocusDuration}
        focusRemainingSec={focusRemainingSec}
        focusNotice={focusNotice}
        onStartFocus={onStartFocus}
        onPauseFocus={onPauseFocus}
        onResumeFocus={onResumeFocus}
        onCancelFocus={onCancelFocus}
        openAtClockSignal={focusClockSignal}
        onOpenedAtClock={onFocusClockConsumed}
      />
    );
  }

  if (view === "financas") {
    return <FerramentasFinancas setView={setView} finOpen={finOpen} openNewEntry={openNewEntry} finNotice={finNotice} toolBlockOrder={toolBlockOrder} setToolBlockOrder={setToolBlockOrder} totals={totals} finSummary={finSummary} nextRecurring={nextRecurring} categorySpending={categorySpending} categoryColors={categoryColors} budgets={budgets} state={state} budgetEditCategory={budgetEditCategory} setBudgetEditCategory={setBudgetEditCategory} openBudgetEditor={openBudgetEditor} budgetValue={budgetValue} setBudgetValue={setBudgetValue} budgetError={budgetError} saveBudget={saveBudget} removeBudget={removeBudget} recurring={recurring} editingId={editingId} finType={finType} setFinType={setFinType} finAmount={finAmount} setFinAmount={setFinAmount} finDesc={finDesc} setFinDesc={setFinDesc} finCategory={finCategory} setFinCategory={setFinCategory} newCatOpen={newCatOpen} setNewCatOpen={setNewCatOpen} newCat={newCat} setNewCat={setNewCat} addCategory={addCategory} finAllLabels={finAllLabels} finLabels={finLabels} setFinLabels={setFinLabels} setFinAllLabels={setFinAllLabels} finRecurring={finRecurring} setFinRecurring={setFinRecurring} finRecurDay={finRecurDay} setFinRecurDay={setFinRecurDay} finError={finError} saveEntry={saveEntry} setFinOpen={setFinOpen} setEditingId={setEditingId} openEditEntry={openEditEntry} deletingEntryId={deletingEntryId} setDeletingEntryId={setDeletingEntryId} deleteEntry={deleteEntry} setFinanceLabels={setFinanceLabels} deleteRecurringEntry={deleteRecurringEntry} />;
  }

  if (view === "quadros" || !board) {
    return <FerramentasQuadros setView={setView} newBoardOpen={newBoardOpen} setNewBoardOpen={setNewBoardOpen} boardsListMode={boardsListMode} setAreaView={setAreaView} boardNotice={boardNotice} setBoardNotice={setBoardNotice} state={state} setBoardId={setBoardId} setConfirmDeleteBoard={setConfirmDeleteBoard} setAddingStage={setAddingStage} closeStageForms={closeStageForms} setBoardLabels={setBoardLabels} boardName={boardName} setBoardName={setBoardName} boardAllLabels={boardAllLabels} boardLabels={boardLabels} setBoardLabelsDraft={setBoardLabelsDraft} setBoardAllLabels={setBoardAllLabels} boardError={boardError} createBoard={createBoard} />;
  }

  return <FerramentasQuadroDetalhe board={board} addingStage={addingStage} closeStageForms={closeStageForms} setNewStageName={setNewStageName} setNewStageColor={setNewStageColor} setStageError={setStageError} setAddingStage={setAddingStage} setView={setView} state={state} setBoardLabels={setBoardLabels} boardAnnounce={boardAnnounce} boardsListMode={boardsListMode} setAreaView={setAreaView} dragCardId={dragCardId} dragOverCol={dragOverCol} colEls={colEls} editingStageId={editingStageId} openEditStage={openEditStage} confirmDeleteStageId={confirmDeleteStageId} stageName={stageName} setStageName={setStageName} stageColorPicker={stageColorPicker} stageColor={stageColor} setStageColor={setStageColor} stageError={stageError} saveStage={saveStage} setConfirmDeleteStageId={setConfirmDeleteStageId} deleteStage={deleteStage} toggleTaskCard={toggleTaskCard} moveCard={moveCard} cardEls={cardEls} dragCardDy={dragCardDy} droppedCardId={droppedCardId} editingCardId={editingCardId} editCardTitle={editCardTitle} setEditCardTitle={setEditCardTitle} dateTimeFields={dateTimeFields} editCardDate={editCardDate} setEditCardDate={setEditCardDate} editCardTime={editCardTime} setEditCardTime={setEditCardTime} editCardFatal={editCardFatal} setEditCardFatal={setEditCardFatal} updateBoard={updateBoard} setEditingCardId={setEditingCardId} confirmDeleteCardId={confirmDeleteCardId} deleteCardFromBoard={deleteCardFromBoard} setConfirmDeleteCardId={setConfirmDeleteCardId} startCardDrag={startCardDrag} cardDragRef={cardDragRef} updateCardDragPosition={updateCardDragPosition} endCardDrag={endCardDrag} moreCardId={moreCardId} setMoreCardId={setMoreCardId} setCardLabels={setCardLabels} onSelectDailyFocus={onSelectDailyFocus} onShareCard={onShareCard} cycleCardQuadrant={cycleCardQuadrant} toggleCardToday={toggleCardToday} cardNewBoardId={cardNewBoardId} setCardNewBoardId={setCardNewBoardId} setCardNewBoardName={setCardNewBoardName} moveCardToBoard={moveCardToBoard} cardNewBoardName={cardNewBoardName} cardNewBoardError={cardNewBoardError} createBoardForCard={createBoardForCard} setCardNewBoardError={setCardNewBoardError} addingCol={addingCol} cardTitle={cardTitle} setCardTitle={setCardTitle} newCardQuadrant={newCardQuadrant} setNewCardQuadrant={setNewCardQuadrant} newCardDate={newCardDate} setNewCardDate={setNewCardDate} newCardTime={newCardTime} setNewCardTime={setNewCardTime} newCardFatal={newCardFatal} setNewCardFatal={setNewCardFatal} cardAllLabels={cardAllLabels} cardLabelsDraft={cardLabelsDraft} setCardLabelsDraft={setCardLabelsDraft} setCardAllLabels={setCardAllLabels} addCard={addCard} setAddingCol={setAddingCol} newStageName={newStageName} newStageColor={newStageColor} addStage={addStage} confirmDeleteBoard={confirmDeleteBoard} setConfirmDeleteBoard={setConfirmDeleteBoard} deleteBoard={deleteBoard} />;
}
