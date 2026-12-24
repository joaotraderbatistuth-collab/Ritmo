/* Ferramentas → ações de Quadros e Tarefas: criar quadro (inclusive a partir da tarefa/cartão), cartão novo já nasce tarefa da matriz, mover/arrastar, prioridade, etiquetas, agenda, etapas editáveis e excluir quadro sem apagar tarefa sem avisar. Quadros e matriz são o mesmo registro. Submódulo extraído de ferramentas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado do formulário continua em Ferramentas e chega por um objeto de entrada tipado. */
import type { SimState } from "./estado";
import { simulationDateLabel } from "./formatacao";
import { POINTS } from "./moedas";
import type { ToolView } from "./navegacao-e-voz";
import { AVULSA_BOARD_NAME, DEFAULT_QUADRANT, DEFAULT_STAGES, QUADRANTS, STAGE_COLORS, boardStages, ensureAvulsaBoard, ensureQuadrant, firstOpenStageId, flagsLabel, formatTimeLabel, normalizeStage, quadrantFlags, stageLabel, stageTextColor, type Board, type BoardCard, type BoardStage, type ColKey, type QuadrantKey } from "./quadros-regras";
import { awardTaskCompletion, taskAwardedToday } from "./recompensas";
import type { Dispatch, PointerEvent as ReactPointerEvent, RefObject, SetStateAction } from "react";

export interface CriarAcoesQuadrosEntrada {
  boardName: string;
  setBoardError: Dispatch<SetStateAction<string>>;
  boardLabels: string[];
  setState: (s: SimState) => void;
  state: SimState;
  boardAllLabels: string[];
  setBoardLabelsDraft: Dispatch<SetStateAction<string[]>>;
  setBoardName: Dispatch<SetStateAction<string>>;
  setNewBoardOpen: Dispatch<SetStateAction<boolean>>;
  setBoardId: (id: string | null) => void;
  setView: (v: ToolView) => void;
  taskNewBoardName: string;
  setTaskError: Dispatch<SetStateAction<string>>;
  setTaskBoardId: Dispatch<SetStateAction<string>>;
  setTaskNewBoardName: Dispatch<SetStateAction<string>>;
  setTaskNewBoardOpen: Dispatch<SetStateAction<boolean>>;
  cardNewBoardName: string;
  setCardNewBoardError: Dispatch<SetStateAction<string>>;
  latestRef: RefObject<{ state: SimState; board: Board | null; }>;
  setBoardAnnounce: Dispatch<SetStateAction<string>>;
  setCardNewBoardId: Dispatch<SetStateAction<string | null>>;
  setCardNewBoardName: Dispatch<SetStateAction<string>>;
  setMoreCardId: Dispatch<SetStateAction<string | null>>;
  board: Board | null;
  cardTitle: string;
  newCardFatal: string;
  newCardDate: string;
  cardLabelsDraft: string[];
  newCardQuadrant: QuadrantKey;
  newCardTime: string;
  cardAllLabels: string[];
  setCardLabelsDraft: Dispatch<SetStateAction<string[]>>;
  setNewCardQuadrant: Dispatch<SetStateAction<QuadrantKey>>;
  setNewCardDate: Dispatch<SetStateAction<string>>;
  setNewCardTime: Dispatch<SetStateAction<string>>;
  setNewCardFatal: Dispatch<SetStateAction<string>>;
  setCardTitle: Dispatch<SetStateAction<string>>;
  setAddingCol: Dispatch<SetStateAction<string | null>>;
  taskTitle: string;
  taskFatal: string;
  taskDate: string;
  simpleMode: boolean;
  taskBoardId: string;
  taskQuadrant: QuadrantKey;
  taskUrgent: boolean;
  taskImportant: boolean;
  taskToday: boolean;
  taskTime: string;
  taskLabels: string[];
  taskAllLabels: string[];
  setTaskNotice: Dispatch<SetStateAction<string | null>>;
  setTaskTitle: Dispatch<SetStateAction<string>>;
  setTaskLabels: Dispatch<SetStateAction<string[]>>;
  setTaskDate: Dispatch<SetStateAction<string>>;
  setTaskTime: Dispatch<SetStateAction<string>>;
  setTaskFatal: Dispatch<SetStateAction<string>>;
  setTaskOpen: Dispatch<SetStateAction<boolean>>;
  setBoardNotice: Dispatch<SetStateAction<string | null>>;
  setConfirmDeleteBoard: Dispatch<SetStateAction<boolean>>;
  setEditingStageId: Dispatch<SetStateAction<string | null>>;
  setConfirmDeleteStageId: Dispatch<SetStateAction<string | null>>;
  setStageError: Dispatch<SetStateAction<string>>;
  setAddingStage: Dispatch<SetStateAction<boolean>>;
  setStageName: Dispatch<SetStateAction<string>>;
  setStageColor: Dispatch<SetStateAction<string>>;
  newStageName: string;
  newStageColor: string;
  setNewStageName: Dispatch<SetStateAction<string>>;
  editingStageId: string | null;
  stageName: string;
  stageColor: string;
  setMovingTaskId: Dispatch<SetStateAction<string | null>>;
  cardDragRef: RefObject<{ id: string; pointerId: number; grabOffset: number; lastY: number; dy: number; } | null>;
  cardEls: RefObject<Map<string, HTMLLIElement>>;
  setDragCardDy: Dispatch<SetStateAction<number>>;
  colEls: RefObject<Map<string, HTMLElement>>;
  setDragOverCol: Dispatch<SetStateAction<string | null>>;
  setDragCardId: Dispatch<SetStateAction<string | null>>;
  setDroppedCardId: Dispatch<SetStateAction<string | null>>;
  droppedTimer: RefObject<number | null>;
}

export function criarAcoesQuadros({ boardName, setBoardError, boardLabels, setState, state, boardAllLabels, setBoardLabelsDraft, setBoardName, setNewBoardOpen, setBoardId, setView, taskNewBoardName, setTaskError, setTaskBoardId, setTaskNewBoardName, setTaskNewBoardOpen, cardNewBoardName, setCardNewBoardError, latestRef, setBoardAnnounce, setCardNewBoardId, setCardNewBoardName, setMoreCardId, board, cardTitle, newCardFatal, newCardDate, cardLabelsDraft, newCardQuadrant, newCardTime, cardAllLabels, setCardLabelsDraft, setNewCardQuadrant, setNewCardDate, setNewCardTime, setNewCardFatal, setCardTitle, setAddingCol, taskTitle, taskFatal, taskDate, simpleMode, taskBoardId, taskQuadrant, taskUrgent, taskImportant, taskToday, taskTime, taskLabels, taskAllLabels, setTaskNotice, setTaskTitle, setTaskLabels, setTaskDate, setTaskTime, setTaskFatal, setTaskOpen, setBoardNotice, setConfirmDeleteBoard, setEditingStageId, setConfirmDeleteStageId, setStageError, setAddingStage, setStageName, setStageColor, newStageName, newStageColor, setNewStageName, editingStageId, stageName, stageColor, setMovingTaskId, cardDragRef, cardEls, setDragCardDy, colEls, setDragOverCol, setDragCardId, setDroppedCardId, droppedTimer }: CriarAcoesQuadrosEntrada) {

  function createBoard() {
    if (!boardName.trim()) {
      setBoardError("Dê um nome ao quadro, ex.: Trabalho.");
      return;
    }
    const created: Board = {
      id: `b-${Date.now()}`,
      name: boardName.trim(),
      labels: boardLabels,
      stages: DEFAULT_STAGES.map((stage) => ({ ...stage })),
      cards: [],
    };
    setState({ ...state, labels: boardAllLabels, boards: [...state.boards, created] });
    setBoardLabelsDraft([]);
    setBoardName("");
    setBoardError("");
    setNewBoardOpen(false);
    setBoardId(created.id);
    setView("quadro");
  }

  /* "adicionar um novo" no seletor de quadro da nova tarefa: cria o
     quadro e já deixa ele selecionado para a tarefa */
  function createBoardForTask() {
    const name = taskNewBoardName.trim().slice(0, 40);
    if (!name) {
      setTaskError("Dê um nome ao novo quadro, ex.: Trabalho.");
      return;
    }
    const existing = state.boards.find(
      (b) => b.name.toLowerCase() === name.toLowerCase(),
    );
    if (existing) {
      setTaskBoardId(existing.id);
    } else {
      const created: Board = {
        id: `b-${Date.now()}`,
        name,
        stages: DEFAULT_STAGES.map((stage) => ({ ...stage })),
        cards: [],
      };
      setState({ ...state, boards: [...state.boards, created] });
      setTaskBoardId(created.id);
    }
    setTaskNewBoardName("");
    setTaskNewBoardOpen(false);
    setTaskError("");
  }

  /* "adicionar um novo" no seletor de quadro do cartão: cria o quadro
     e move o cartão para lá */
  function createBoardForCard(card: BoardCard) {
    const name = cardNewBoardName.trim().slice(0, 40);
    if (!name) {
      setCardNewBoardError("Dê um nome ao novo quadro, ex.: Trabalho.");
      return;
    }
    const current = latestRef.current.state;
    const existing = current.boards.find(
      (b) => b.name.toLowerCase() === name.toLowerCase(),
    );
    if (existing) {
      moveCardToBoard(card, existing.id);
    } else {
      const created: Board = {
        id: `b-${Date.now()}`,
        name,
        stages: DEFAULT_STAGES.map((stage) => ({ ...stage })),
        cards: [],
      };
      const from = current.boards.find((b) =>
        b.cards.some((c) => c.id === card.id),
      );
      const stageIds = new Set(boardStages(created).map((stage) => stage.id));
      const movedCard = stageIds.has(card.col)
        ? card
        : { ...card, col: firstOpenStageId(created) };
      setState({
        ...current,
        boards: [
          ...current.boards.map((b) =>
            from && b.id === from.id
              ? { ...b, cards: b.cards.filter((c) => c.id !== card.id) }
              : b,
          ),
          { ...created, cards: [movedCard] },
        ],
      });
      setBoardAnnounce(
        `Quadro "${name}" criado e cartão "${card.title}" movido para lá.`,
      );
    }
    setCardNewBoardId(null);
    setCardNewBoardName("");
    setCardNewBoardError("");
    setMoreCardId(null);
  }

  function updateBoard(next: Board) {
    const current = latestRef.current.state;
    const previous = current.boards.find((b) => b.id === next.id);
    /* interligação garantida em qualquer caminho (botão, arrastar,
       check na matriz, lista): nenhum cartão fica sem prioridade,
       então andar para Feito aqui conclui a tarefa na matriz e
       concluir na matriz move o cartão para Feito aqui */
    const linked: Board = { ...next, cards: next.cards.map(ensureQuadrant) };
    const boards = current.boards.map((b) => (b.id === linked.id ? linked : b));
    let nextState: SimState = { ...current, boards };
    /* tarefa que entra em Feito pontua e alimenta a missão, uma
       vez por dia */
    for (const card of linked.cards) {
      const before = previous?.cards.find((c) => c.id === card.id);
      if (card.col === "done" && before && before.col !== "done") {
        nextState = awardTaskCompletion(nextState, card);
      }
    }
    latestRef.current = { state: nextState, board: linked };
    setState(nextState);
  }

  function addCard(col: ColKey) {
    if (!board || !cardTitle.trim()) return;
    if (newCardFatal && newCardDate && newCardFatal < newCardDate) return;
    /* cartão novo já nasce tarefa da matriz, na prioridade
       escolhida no formulário — Quadros e matriz interligados */
    const card: BoardCard = {
      id: `c-${Date.now()}`,
      title: cardTitle.trim(),
      labels: cardLabelsDraft,
      col,
      quadrant: newCardQuadrant,
      ...quadrantFlags(newCardQuadrant),
      dueToday: newCardDate
        ? newCardDate <= state.simDate
        : newCardFatal
          ? newCardFatal <= state.simDate
          : undefined,
      scheduledDate: newCardDate || undefined,
      scheduledTime: newCardDate && newCardTime ? newCardTime : undefined,
      inAgenda: newCardDate ? true : undefined,
      fatalDeadline: newCardFatal || undefined,
      /* criado direto em Feito já nasce concluído na matriz */
      doneDate: col === "done" ? state.simDate : undefined,
    };
    const nextBoard: Board = { ...board, cards: [...board.cards, card] };
    let nextState: SimState = {
      ...state,
      labels: cardAllLabels,
      boards: state.boards.map((b) => (b.id === nextBoard.id ? nextBoard : b)),
    };
    if (col === "done") nextState = awardTaskCompletion(nextState, card);
    setState(nextState);
    const qLabel = QUADRANTS.find((q) => q.key === newCardQuadrant)?.label;
    setBoardAnnounce(
      col === "done"
        ? `Cartão "${card.title}" criado em ${stageLabel(board, col)} e já concluído na matriz (${qLabel}).`
        : `Cartão "${card.title}" criado em ${stageLabel(board, col)} e já entrou na matriz como ${qLabel}. Mover para Feito conclui a tarefa lá também.`,
    );
    setCardLabelsDraft([]);
    setNewCardQuadrant(DEFAULT_QUADRANT);
    setNewCardDate("");
    setNewCardTime("");
    setNewCardFatal("");
    setCardTitle("");
    setAddingCol(null);
  }

  function moveCard(card: BoardCard, dir: -1 | 1) {
    const currentBoard = latestRef.current.board;
    if (!currentBoard) return;
    const current = currentBoard.cards.find((c) => c.id === card.id) ?? card;
    const stages = boardStages(currentBoard);
    const idx = stages.findIndex((stage) => stage.id === current.col);
    const target = stages[idx + dir];
    if (!target) return;
    const alreadyAwarded = taskAwardedToday(latestRef.current.state, current);
    updateBoard({
      ...currentBoard,
      cards: currentBoard.cards.map((c) =>
        c.id === card.id
          ? {
              ...c,
              col: target.id,
              doneDate:
                target.id === "done"
                  ? c.col === "done"
                    ? c.doneDate
                    : state.simDate
                  : undefined,
            }
          : c,
      ),
    });
    setBoardAnnounce(
      target.id === "done"
        ? `Cartão "${current.title}" concluído — a tarefa também concluiu na matriz${!alreadyAwarded ? `, +${POINTS.task} pontos e progresso na missão de tarefas` : ""}. Dá para compartilhar como conquista no próprio cartão.`
        : current.col === "done"
          ? `Cartão "${current.title}" reaberto em ${target.name} — a tarefa voltou a ficar pendente na matriz.`
          : `Cartão "${current.title}" movido para ${target.name}.`,
    );
  }

  /* tarefas da matriz: todos os cartões classificados, de todos os quadros */
  const matrixTasks = state.boards.flatMap((b) =>
    b.cards.filter((c) => c.quadrant).map((c) => ({ board: b, card: c })),
  );
  const todayOpenTasks = matrixTasks.filter(
    ({ card }) => card.dueToday && card.col !== "done",
  ).length;

  /* as duas datas da tarefa, iguais em criar tarefa, novo cartão e
     editar cartão: prazo para realizar (quando fazer, com horário
     opcional, alimenta agenda e avisos) e prazo fatal (o último dia
     possível, guia ordem/destaque e alerta quando está perto) */
  function dateTimeFields(
    idPrefix: string,
    date: string,
    setDate: (v: string) => void,
    time: string,
    setTime: (v: string) => void,
    fatal: string,
    setFatal: (v: string) => void,
  ) {
    const fatalBeforeDo = Boolean(fatal && date && fatal < date);
    return (
      <div className="mt-3">
        <p className="text-base font-semibold">Datas da tarefa <span className="font-normal text-[var(--dim)]">(opcional)</span></p>
        <p className="mt-0.5 text-sm text-[var(--dim)]">
          Prazo para realizar é quando você quer fazer. Prazo fatal é o último dia possível — ele ordena e destaca a tarefa, e o assistente pessoal alerta quando estiver perto.
        </p>
        <div className="mt-2.5 grid gap-2.5">
          <div>
            <label htmlFor={`${idPrefix}-data`} className="text-sm font-semibold">
              Prazo para realizar
            </label>
            <div className="mt-1 flex gap-2.5">
              <input
                id={`${idPrefix}-data`}
                type="date"
                value={date}
                min={state.simDate}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Prazo para realizar (opcional)"
                className="h-11 min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-base outline-none focus:border-[var(--accent)]"
              />
              <input
                id={`${idPrefix}-hora`}
                type="time"
                value={time}
                disabled={!date}
                onChange={(e) => setTime(e.target.value)}
                aria-label="Horário do prazo para realizar (opcional, precisa de data)"
                className="h-11 w-[118px] shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-base outline-none focus:border-[var(--accent)] disabled:opacity-40"
              />
            </div>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-fatal`} className="text-sm font-semibold text-[#ff8a97]">
              Prazo fatal
            </label>
            <input
              id={`${idPrefix}-fatal`}
              type="date"
              value={fatal}
              min={date || state.simDate}
              onChange={(e) => setFatal(e.target.value)}
              aria-label="Prazo fatal, último dia possível (opcional)"
              className="mt-1 h-11 w-full rounded-2xl border border-[#ff5a6e]/50 bg-[var(--surface-2)] px-3.5 text-base outline-none focus:border-[#ff5a6e]"
            />
          </div>
        </div>
        {fatalBeforeDo && (
          <p role="alert" className="mt-2 text-sm font-medium text-[#ff8a97]">
            O prazo fatal não pode ser antes do prazo para realizar. Ajuste uma das datas.
          </p>
        )}
        {(date || fatal) && (
          <button
            type="button"
            onClick={() => {
              setDate("");
              setTime("");
              setFatal("");
            }}
            className="mt-1.5 flex min-h-11 items-center text-sm font-semibold text-[var(--dim)]"
          >
            Tirar as datas
          </button>
        )}
      </div>
    );
  }

  function createTask() {
    const title = taskTitle.trim();
    if (!title) {
      setTaskError("Escreva a tarefa, ex.: Ligar para o banco.");
      return;
    }
    if (taskFatal && taskDate && taskFatal < taskDate) {
      setTaskError("O prazo fatal não pode ser antes do prazo para realizar. Ajuste uma das datas.");
      return;
    }
    const chosen =
      !simpleMode && taskBoardId !== "avulsa"
        ? state.boards.find((b) => b.id === taskBoardId)
        : undefined;
    const { boards, board: targetBoard } = chosen
      ? { boards: state.boards, board: chosen }
      : ensureAvulsaBoard(state.boards);
    const card: BoardCard = {
      id: `c-${Date.now()}`,
      title: title.slice(0, 80),
      col: firstOpenStageId(targetBoard),
      quadrant: taskQuadrant,
      urgent: taskUrgent,
      important: taskImportant,
      dueToday: taskDate
        ? taskDate <= state.simDate
        : taskFatal && taskFatal <= state.simDate
          ? true
          : taskToday,
      scheduledDate: taskDate || undefined,
      scheduledTime: taskDate && taskTime ? taskTime : undefined,
      inAgenda: taskDate ? true : undefined,
      fatalDeadline: taskFatal || undefined,
      labels: taskLabels,
    };
    setState({
      ...state,
      labels: taskAllLabels,
      boards: boards.map((b) =>
        b.id === targetBoard.id ? { ...b, cards: [...b.cards, card] } : b,
      ),
    });
    const qLabel = QUADRANTS.find((q) => q.key === taskQuadrant)?.label ?? taskQuadrant;
    setTaskNotice(
      simpleMode
        ? `“${card.title}” entrou em ${qLabel}${card.dueToday ? " e no bloco Tarefas de hoje da tela inicial" : ""}${taskDate ? `, prazo para realizar ${simulationDateLabel(taskDate)}${taskTime ? ` às ${formatTimeLabel(taskTime)}` : ""}` : ""}${taskFatal ? `, prazo fatal ${simulationDateLabel(taskFatal)}` : ""}.`
        : `“${card.title}” entrou em ${qLabel} e já está nos Quadros (${targetBoard.name} · ${stageLabel(targetBoard, card.col)})${card.dueToday ? " e no bloco Tarefas de hoje da tela inicial" : ""}${taskDate ? `, prazo para realizar ${simulationDateLabel(taskDate)}${taskTime ? ` às ${formatTimeLabel(taskTime)}` : ""}, na agenda` : ""}${taskFatal ? `, prazo fatal ${simulationDateLabel(taskFatal)}` : ""}.`,
    );
    setTaskTitle("");
    setTaskLabels([]);
    setTaskDate("");
    setTaskTime("");
    setTaskFatal("");
    setTaskError("");
    setTaskOpen(false);
  }

  function toggleTaskCard(boardId: string, card: BoardCard) {
    const targetBoard = state.boards.find((b) => b.id === boardId);
    if (!targetBoard) return;
    const completing = card.col !== "done";
    const alreadyAwarded = taskAwardedToday(state, card);
    updateBoard({
      ...targetBoard,
      cards: targetBoard.cards.map((c) =>
        c.id === card.id
          ? {
              ...c,
              col: completing ? "done" : firstOpenStageId(targetBoard),
              doneDate: completing ? state.simDate : undefined,
            }
          : c,
      ),
    });
    if (completing) {
      setTaskNotice(
        simpleMode
          ? `“${card.title}” concluída. Ela saiu da lista e fica guardada no link “Clique aqui para ver as tarefas concluídas”, abaixo da matriz.`
          : alreadyAwarded
            ? `“${card.title}” concluída de novo — já tinha pontuado hoje, então sem ponto dobrado. Refletiu nos Quadros (${targetBoard.name} · ${stageLabel(targetBoard, "done")}) e fica guardada no link das tarefas concluídas, abaixo da matriz.`
            : `“${card.title}” concluída: +${POINTS.task} pontos e progresso na missão “Conclua 8 tarefas esta semana”. Refletiu nos Quadros (${targetBoard.name} · ${stageLabel(targetBoard, "done")}) e fica guardada no link das tarefas concluídas, abaixo da matriz.`,
      );
    }
  }

  /* agenda da simulação: ajustar horário e inserir/tirar da agenda
     direto na lista de Agendamentos da matriz */
  function updateScheduledCard(
    boardId: string,
    cardId: string,
    patch: Partial<BoardCard>,
  ) {
    const targetBoard = state.boards.find((b) => b.id === boardId);
    if (!targetBoard) return;
    updateBoard({
      ...targetBoard,
      cards: targetBoard.cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    });
  }

  /* etiquetas universais do cartão/tarefa: mesma lista das metas
     e atividades; clicar na etiqueta troca, sem formulário */
  function setCardLabels(
    boardId: string,
    cardId: string,
    selected: string[],
    allLabels: string[],
  ) {
    setState({
      ...state,
      labels: allLabels,
      boards: state.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              cards: b.cards.map((c) =>
                c.id === cardId ? { ...c, labels: selected } : c,
              ),
            }
          : b,
      ),
    });
  }

  function setActivityLabels(
    activityId: string,
    selected: string[],
    allLabels: string[],
  ) {
    setState({
      ...state,
      labels: allLabels,
      activities: state.activities.map((a) =>
        a.id === activityId ? { ...a, labels: selected } : a,
      ),
    });
  }

  function setBoardLabels(boardId: string, selected: string[], allLabels: string[]) {
    setState({
      ...state,
      labels: allLabels,
      boards: state.boards.map((b) =>
        b.id === boardId ? { ...b, labels: selected } : b,
      ),
    });
  }

  function setFinanceLabels(entryId: string, selected: string[], allLabels: string[]) {
    setState({
      ...state,
      labels: allLabels,
      finances: state.finances.map((f) =>
        f.id === entryId ? { ...f, labels: selected } : f,
      ),
    });
  }

  /* excluir quadro sem apagar tarefa junto sem avisar: ou move tudo
     para "Tarefas avulsas" e exclui só o quadro, ou apaga junto
     sabendo quantas são */
  function deleteBoard(mode: "move" | "delete") {
    if (!board) return;
    const count = board.cards.length;
    const label = `${count} ${count === 1 ? "tarefa/cartão" : "tarefas/cartões"}`;
    if (mode === "move" && board.name !== AVULSA_BOARD_NAME) {
      const without = state.boards.filter((b) => b.id !== board.id);
      const { boards, board: avulsa } = ensureAvulsaBoard(without);
      const avulsaStageIds = new Set(boardStages(avulsa).map((stage) => stage.id));
      const movedCards = board.cards.map((c) =>
        avulsaStageIds.has(c.col) ? c : { ...c, col: firstOpenStageId(avulsa) },
      );
      setState({
        ...state,
        boards: boards.map((b) =>
          b.id === avulsa.id ? { ...b, cards: [...b.cards, ...movedCards] } : b,
        ),
      });
      setBoardNotice(
        `Quadro “${board.name}” excluído. ${label} ${count === 1 ? "foi movida" : "foram movidas"} para “${AVULSA_BOARD_NAME}” — matriz, agenda e Tarefas de hoje continuam iguais.`,
      );
    } else {
      setState({ ...state, boards: state.boards.filter((b) => b.id !== board.id) });
      setBoardNotice(
        count > 0
          ? `Quadro “${board.name}” excluído junto com ${label}.`
          : `Quadro “${board.name}” excluído.`,
      );
    }
    setBoardId(null);
    setConfirmDeleteBoard(false);
    setView("quadros");
  }

  /* etapas do quadro: adicionar nova com nome e cor, renomear,
     trocar a cor e excluir com confirmação. A nova entra antes da
     etapa final (Feito), que continua sendo o fim do fluxo e a que
     conclui tarefa/missão — por isso ela não é excluída. */
  function closeStageForms() {
    setEditingStageId(null);
    setConfirmDeleteStageId(null);
    setStageError("");
  }

  function openEditStage(stage: BoardStage) {
    setAddingStage(false);
    setConfirmDeleteStageId(null);
    setEditingStageId(stage.id);
    setStageName(stage.name);
    setStageColor(stage.color);
    setStageError("");
  }

  function validateStageName(name: string, excludeId?: string): string | null {
    if (!board) return "Abra um quadro primeiro.";
    if (!name) return "Escreva o nome da etapa, ex.: Revisando.";
    const duplicate = boardStages(board).some(
      (stage) =>
        stage.id !== excludeId &&
        stage.name.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) return `Já existe uma etapa chamada “${name}” neste quadro.`;
    return null;
  }

  function addStage() {
    if (!board) return;
    const name = newStageName.trim().slice(0, 30);
    const error = validateStageName(name);
    if (error) {
      setStageError(error);
      return;
    }
    const stages = boardStages(board);
    const doneIndex = stages.findIndex((stage) => stage.id === "done");
    const stage: BoardStage = {
      id: `stage-${Date.now()}`,
      name,
      color: newStageColor,
      onColor: stageTextColor(newStageColor),
    };
    const nextStages =
      doneIndex >= 0
        ? [...stages.slice(0, doneIndex), stage, ...stages.slice(doneIndex)]
        : [...stages, stage];
    updateBoard({ ...board, stages: nextStages });
    setAddingStage(false);
    setNewStageName("");
    setStageError("");
    setBoardAnnounce(
      `Etapa “${name}” adicionada ao quadro ${board.name}, antes de ${stageLabel(board, "done")}. Já dá para arrastar cartões para ela ou usar os botões de voltar e avançar.`,
    );
  }

  function saveStage() {
    if (!board || !editingStageId) return;
    const name = stageName.trim().slice(0, 30);
    const error = validateStageName(name, editingStageId);
    if (error) {
      setStageError(error);
      return;
    }
    updateBoard({
      ...board,
      stages: boardStages(board).map((stage) =>
        stage.id === editingStageId
          ? normalizeStage({
              ...stage,
              name,
              color: stageColor,
              soft: undefined,
              onColor: stageTextColor(stageColor),
            })
          : stage,
      ),
    });
    closeStageForms();
    setBoardAnnounce(`Etapa renomeada para “${name}”, com a nova cor.`);
  }

  function deleteStage(stage: BoardStage, mode: "move" | "delete") {
    if (!board || stage.id === "done") return;
    const stages = boardStages(board);
    if (stages.length <= 1) return;
    const idx = stages.findIndex((item) => item.id === stage.id);
    const neighbor = stages[idx - 1] ?? stages[idx + 1];
    if (!neighbor) return;
    const affected = board.cards.filter((c) => c.col === stage.id);
    const cards =
      mode === "move"
        ? board.cards.map((c) => (c.col === stage.id ? { ...c, col: neighbor.id } : c))
        : board.cards.filter((c) => c.col !== stage.id);
    updateBoard({
      ...board,
      stages: stages.filter((item) => item.id !== stage.id),
      cards,
    });
    closeStageForms();
    setBoardAnnounce(
      mode === "move"
        ? `Etapa “${stage.name}” excluída. ${affected.length} ${affected.length === 1 ? "cartão foi movido" : "cartões foram movidos"} para “${neighbor.name}”${neighbor.id === "done" ? ", contando como concluídos" : ""}.`
        : `Etapa “${stage.name}” excluída${affected.length > 0 ? ` junto com ${affected.length} ${affected.length === 1 ? "cartão" : "cartões"}` : ""}.`,
    );
  }

  function stageColorPicker(
    value: string,
    onChange: (color: string) => void,
    labelName: string,
  ) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {STAGE_COLORS.map((option) => (
          <button
            key={option.color}
            type="button"
            aria-pressed={value === option.color}
            aria-label={`Cor ${option.name} para a etapa ${labelName}`}
            onClick={() => onChange(option.color)}
            className={`h-11 w-11 shrink-0 rounded-full ${
              value === option.color
                ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]"
                : ""
            }`}
            style={{ background: option.color }}
          />
        ))}
        <label className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-3 text-sm font-semibold">
          Outra cor
          <input
            type="color"
            aria-label={`Cor personalizada para a etapa ${labelName}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-9 cursor-pointer rounded bg-transparent"
          />
        </label>
      </div>
    );
  }

  /* mover a tarefa de quadrante ali mesmo na matriz, sem edição
     separada: atualiza quadrante + urgente/importante no cartão
     (fonte única), então já reflete nos Quadros e na tarefa */
  function moveTaskQuadrant(boardId: string, card: BoardCard, target: QuadrantKey) {
    const targetBoard = state.boards.find((b) => b.id === boardId);
    if (!targetBoard || card.quadrant === target) return;
    updateBoard({
      ...targetBoard,
      cards: targetBoard.cards.map((c) =>
        c.id === card.id ? { ...c, quadrant: target, ...quadrantFlags(target) } : c,
      ),
    });
    setMovingTaskId(null);
    const q = QUADRANTS.find((item) => item.key === target);
    setTaskNotice(
      simpleMode
        ? `“${card.title}” agora está em ${q?.label ?? target} (${flagsLabel(target)}).`
        : `“${card.title}” agora está em ${q?.label ?? target} (${flagsLabel(target)}). Já refletiu nos Quadros (${targetBoard.name}) — nada de ficar travada no quadrante errado.`,
    );
  }

  /* trocar a prioridade do cartão ali mesmo: gira pelos quatro
     quadrantes, sem sair da matriz — Quadros e matriz são a mesma
     tarefa, então não existe cartão fora dela */
  function cycleCardQuadrant(card: BoardCard) {
    const currentBoard = latestRef.current.board;
    if (!currentBoard) return;
    const order: QuadrantKey[] = ["fazer", "agendar", "delegar", "eliminar"];
    const nextQuadrant =
      order[(order.indexOf(card.quadrant ?? DEFAULT_QUADRANT) + 1) % order.length] ??
      DEFAULT_QUADRANT;
    updateBoard({
      ...currentBoard,
      cards: currentBoard.cards.map((c) =>
        c.id === card.id
          ? { ...c, quadrant: nextQuadrant, ...quadrantFlags(nextQuadrant) }
          : c,
      ),
    });
    setBoardAnnounce(
      `Cartão "${card.title}" agora está na matriz como ${QUADRANTS.find((q) => q.key === nextQuadrant)?.label}.`,
    );
  }

  function toggleCardToday(card: BoardCard) {
    const currentBoard = latestRef.current.board;
    if (!currentBoard) return;
    updateBoard({
      ...currentBoard,
      cards: currentBoard.cards.map((c) =>
        c.id === card.id ? { ...c, dueToday: !c.dueToday } : c,
      ),
    });
  }

  /* mover o cartão para outro quadro (ex.: sair das Tarefas avulsas) */
  function moveCardToBoard(card: BoardCard, targetBoardId: string) {
    const current = latestRef.current.state;
    const from = current.boards.find((b) => b.cards.some((c) => c.id === card.id));
    const to = current.boards.find((b) => b.id === targetBoardId);
    if (!from || !to || from.id === to.id) return;
    const targetStageIds = new Set(boardStages(to).map((stage) => stage.id));
    const movedCard = targetStageIds.has(card.col)
      ? card
      : { ...card, col: firstOpenStageId(to) };
    const boards = current.boards.map((b) => {
      if (b.id === from.id) return { ...b, cards: b.cards.filter((c) => c.id !== card.id) };
      if (b.id === to.id) return { ...b, cards: [...b.cards, movedCard] };
      return b;
    });
    const nextState = { ...current, boards };
    latestRef.current = { state: nextState, board: boards.find((b) => b.id === from.id) ?? null };
    setState(nextState);
    setBoardAnnounce(
      `Cartão "${card.title}" movido para o quadro ${to.name}, etapa ${stageLabel(to, movedCard.col)}.`,
    );
  }

  /* arrastar o cartão segurando a alça: troca de coluna e de posição
     dentro da coluna ao vivo, ao passar do meio dos outros cartões */
  function updateCardDragPosition(clientY: number) {
    const drag = cardDragRef.current;
    const currentBoard = latestRef.current.board;
    if (!drag || !currentBoard) return;
    drag.lastY = clientY;
    const el = cardEls.current.get(drag.id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const layoutTop = rect.top - drag.dy;
    const desiredTop = clientY - drag.grabOffset;
    const dy = desiredTop - layoutTop;
    if (Math.abs(dy - drag.dy) > 0.5) {
      drag.dy = dy;
      setDragCardDy(dy);
    }
    const center = desiredTop + rect.height / 2;
    const stages = boardStages(currentBoard);
    let targetCol: ColKey = stages[stages.length - 1]?.id ?? "done";
    for (const stage of stages) {
      const section = colEls.current.get(stage.id);
      if (section && center <= section.getBoundingClientRect().bottom) {
        targetCol = stage.id;
        break;
      }
    }
    setDragOverCol((prev) => (prev === targetCol ? prev : targetCol));
    const dragged = currentBoard.cards.find((c) => c.id === drag.id);
    if (!dragged) return;
    const others = currentBoard.cards.filter((c) => c.id !== drag.id);
    const colCards = others.filter((c) => c.col === targetCol);
    let insertPos = 0;
    for (const other of colCards) {
      const otherEl = cardEls.current.get(other.id);
      if (!otherEl) continue;
      const r = otherEl.getBoundingClientRect();
      if (center > r.top + r.height / 2) insertPos += 1;
    }
    const movedCard: BoardCard = {
      ...dragged,
      col: targetCol,
      doneDate:
        targetCol === "done"
          ? dragged.col === "done"
            ? dragged.doneDate
            : state.simDate
          : undefined,
    };
    const anchor = colCards[insertPos];
    let nextCards: BoardCard[];
    if (anchor) {
      const at = others.findIndex((c) => c.id === anchor.id);
      nextCards = [...others.slice(0, at), movedCard, ...others.slice(at)];
    } else if (colCards.length > 0) {
      const last = colCards[colCards.length - 1];
      const at = others.findIndex((c) => c.id === last?.id);
      nextCards = [...others.slice(0, at + 1), movedCard, ...others.slice(at + 1)];
    } else {
      nextCards = [...others, movedCard];
    }
    const unchanged =
      nextCards.length === currentBoard.cards.length &&
      nextCards.every(
        (c, i) =>
          c.id === currentBoard.cards[i]?.id && c.col === currentBoard.cards[i]?.col,
      );
    if (!unchanged) updateBoard({ ...currentBoard, cards: nextCards });
  }

  function startCardDrag(card: BoardCard, e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = cardEls.current.get(card.id);
    if (!el) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    cardDragRef.current = {
      id: card.id,
      pointerId: e.pointerId,
      grabOffset: e.clientY - rect.top,
      lastY: e.clientY,
      dy: 0,
    };
    setDragCardDy(0);
    setDragOverCol(card.col);
    setDragCardId(card.id);
    setDroppedCardId(null);
  }

  function endCardDrag(e: ReactPointerEvent<HTMLButtonElement>) {
    const drag = cardDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    cardDragRef.current = null;
    setDragCardId(null);
    setDragCardDy(0);
    setDragOverCol(null);
    setDroppedCardId(drag.id);
    if (droppedTimer.current) window.clearTimeout(droppedTimer.current);
    droppedTimer.current = window.setTimeout(() => setDroppedCardId(null), 900);
    const droppedBoard = latestRef.current.board;
    const dropped = droppedBoard?.cards.find((c) => c.id === drag.id);
    if (dropped && droppedBoard) {
      const label = stageLabel(droppedBoard, dropped.col);
      setBoardAnnounce(
        dropped.col === "done"
          ? `Cartão "${dropped.title}" concluído. Dá para compartilhar como conquista no próprio cartão.`
          : `Cartão "${dropped.title}" agora está em ${label}.`,
      );
    }
  }
  return { matrixTasks, todayOpenTasks, updateCardDragPosition, createBoard, createBoardForTask, createBoardForCard, updateBoard, addCard, moveCard, dateTimeFields, createTask, toggleTaskCard, updateScheduledCard, setCardLabels, setActivityLabels, setBoardLabels, setFinanceLabels, deleteBoard, closeStageForms, openEditStage, addStage, saveStage, deleteStage, stageColorPicker, moveTaskQuadrant, cycleCardQuadrant, toggleCardToday, moveCardToBoard, startCardDrag, endCardDrag };
}
