/* Ferramentas → quadro aberto: etapas empilhadas com cabeçalho colorido, cartões com arrastar, prioridade da matriz, etiquetas, agenda, etapas editáveis e excluir quadro. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; só é chamado com quadro aberto (board nunca nulo aqui) e o estado local continua em Ferramentas, chegando por props. No aplicativo real, lê e grava boards/board_stages/board_cards (areas/quadros-regras.tsx), e cartão que entra em Feito emite o evento de conquista. */
import { revealCreateForm } from "./atalhos-criacao";
import { DeleteConfirm } from "./compartilhado";
import { BackHeader } from "./diario-revisao";
import { freeUnlockOpened, isSimpleMode, type AreaViewMode, type ListViewArea, type SimState } from "./estado";
import { LabelEditor, cardLabels } from "./etiquetas";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
import { MinimalRow, ViewModeToggle } from "./lista-minimalista";
import { useMinimalistLayout } from "./minimalista-contexto";
import {
  coloredHeaderBadgeStyle,
  coloredHeaderStyle,
} from "./minimalista-cabecalhos";
import { POINTS } from "./moedas";
import type { ToolView } from "./navegacao-e-voz";
import { AVULSA_BOARD_NAME, CANONICAL_STAGE_COLORS, QUADRANTS, TaskDatePills, boardStages, fatalColor, fatalLabel, scheduledLabel, stageLabel, stageOnColor, type Board, type BoardCard, type BoardStage, type QuadrantKey } from "./quadros-regras";
import { preserveScrollDuring } from "./rolagem";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Flag, GripVertical, Heart, ListChecks, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { type Dispatch, type RefObject, type SetStateAction, type PointerEvent as ReactPointerEvent, type ReactElement } from "react";

export interface FerramentasQuadroDetalheProps {
  board: Board;
  addingStage: boolean;
  closeStageForms: () => void;
  setNewStageName: Dispatch<SetStateAction<string>>;
  setNewStageColor: Dispatch<SetStateAction<string>>;
  setStageError: Dispatch<SetStateAction<string>>;
  setAddingStage: Dispatch<SetStateAction<boolean>>;
  setView: (v: ToolView) => void;
  state: SimState;
  setBoardLabels: (boardId: string, selected: string[], allLabels: string[]) => void;
  boardAnnounce: string;
  boardsListMode: boolean;
  setAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  dragCardId: string | null;
  dragOverCol: string | null;
  colEls: RefObject<Map<string, HTMLElement>>;
  editingStageId: string | null;
  openEditStage: (stage: BoardStage) => void;
  confirmDeleteStageId: string | null;
  stageName: string;
  setStageName: Dispatch<SetStateAction<string>>;
  stageColorPicker: (value: string, onChange: (color: string) => void, labelName: string) => ReactElement;
  stageColor: string;
  setStageColor: Dispatch<SetStateAction<string>>;
  stageError: string;
  saveStage: () => void;
  setConfirmDeleteStageId: Dispatch<SetStateAction<string | null>>;
  deleteStage: (stage: BoardStage, mode: "move" | "delete") => void;
  toggleTaskCard: (boardId: string, card: BoardCard) => void;
  moveCard: (card: BoardCard, dir: 1 | -1) => void;
  cardEls: RefObject<Map<string, HTMLLIElement>>;
  dragCardDy: number;
  droppedCardId: string | null;
  editingCardId: string | null;
  editCardTitle: string;
  setEditCardTitle: Dispatch<SetStateAction<string>>;
  dateTimeFields: (idPrefix: string, date: string, setDate: (v: string) => void, time: string, setTime: (v: string) => void, fatal: string, setFatal: (v: string) => void) => ReactElement;
  editCardDate: string;
  setEditCardDate: Dispatch<SetStateAction<string>>;
  editCardTime: string;
  setEditCardTime: Dispatch<SetStateAction<string>>;
  editCardFatal: string;
  setEditCardFatal: Dispatch<SetStateAction<string>>;
  updateBoard: (next: Board) => void;
  setEditingCardId: Dispatch<SetStateAction<string | null>>;
  confirmDeleteCardId: string | null;
  deleteCardFromBoard: (boardId: string, card: BoardCard) => void;
  setConfirmDeleteCardId: Dispatch<SetStateAction<string | null>>;
  startCardDrag: (card: BoardCard, e: ReactPointerEvent<HTMLButtonElement>) => void;
  cardDragRef: RefObject<{ id: string; pointerId: number; grabOffset: number; lastY: number; dy: number; } | null>;
  updateCardDragPosition: (clientY: number) => void;
  endCardDrag: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  moreCardId: string | null;
  setMoreCardId: Dispatch<SetStateAction<string | null>>;
  setCardLabels: (boardId: string, cardId: string, selected: string[], allLabels: string[]) => void;
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  onShareCard: (card: BoardCard) => void;
  cycleCardQuadrant: (card: BoardCard) => void;
  toggleCardToday: (card: BoardCard) => void;
  cardNewBoardId: string | null;
  setCardNewBoardId: Dispatch<SetStateAction<string | null>>;
  setCardNewBoardName: Dispatch<SetStateAction<string>>;
  moveCardToBoard: (card: BoardCard, targetBoardId: string) => void;
  cardNewBoardName: string;
  cardNewBoardError: string;
  createBoardForCard: (card: BoardCard) => void;
  setCardNewBoardError: Dispatch<SetStateAction<string>>;
  addingCol: string | null;
  cardTitle: string;
  setCardTitle: Dispatch<SetStateAction<string>>;
  newCardQuadrant: QuadrantKey;
  setNewCardQuadrant: Dispatch<SetStateAction<QuadrantKey>>;
  newCardDate: string;
  setNewCardDate: Dispatch<SetStateAction<string>>;
  newCardTime: string;
  setNewCardTime: Dispatch<SetStateAction<string>>;
  newCardFatal: string;
  setNewCardFatal: Dispatch<SetStateAction<string>>;
  cardAllLabels: string[];
  cardLabelsDraft: string[];
  setCardLabelsDraft: Dispatch<SetStateAction<string[]>>;
  setCardAllLabels: Dispatch<SetStateAction<string[]>>;
  addCard: (col: string) => void;
  setAddingCol: Dispatch<SetStateAction<string | null>>;
  newStageName: string;
  newStageColor: string;
  addStage: () => void;
  confirmDeleteBoard: boolean;
  setConfirmDeleteBoard: Dispatch<SetStateAction<boolean>>;
  deleteBoard: (mode: "move" | "delete") => void;
}

export function FerramentasQuadroDetalhe({ board, addingStage, closeStageForms, setNewStageName, setNewStageColor, setStageError, setAddingStage, setView, state, setBoardLabels, boardAnnounce, boardsListMode, setAreaView, dragCardId, dragOverCol, colEls, editingStageId, openEditStage, confirmDeleteStageId, stageName, setStageName, stageColorPicker, stageColor, setStageColor, stageError, saveStage, setConfirmDeleteStageId, deleteStage, toggleTaskCard, moveCard, cardEls, dragCardDy, droppedCardId, editingCardId, editCardTitle, setEditCardTitle, dateTimeFields, editCardDate, setEditCardDate, editCardTime, setEditCardTime, editCardFatal, setEditCardFatal, updateBoard, setEditingCardId, confirmDeleteCardId, deleteCardFromBoard, setConfirmDeleteCardId, startCardDrag, cardDragRef, updateCardDragPosition, endCardDrag, moreCardId, setMoreCardId, setCardLabels, onSelectDailyFocus, onShareCard, cycleCardQuadrant, toggleCardToday, cardNewBoardId, setCardNewBoardId, setCardNewBoardName, moveCardToBoard, cardNewBoardName, cardNewBoardError, createBoardForCard, setCardNewBoardError, addingCol, cardTitle, setCardTitle, newCardQuadrant, setNewCardQuadrant, newCardDate, setNewCardDate, newCardTime, setNewCardTime, newCardFatal, setNewCardFatal, cardAllLabels, cardLabelsDraft, setCardLabelsDraft, setCardAllLabels, addCard, setAddingCol, newStageName, newStageColor, addStage, confirmDeleteBoard, setConfirmDeleteBoard, deleteBoard }: FerramentasQuadroDetalheProps) {
  const minimalistLayout = useMinimalistLayout();
  // quadro aberto: etapas empilhadas, uma embaixo da outra, com
  // cabeçalho colorido por etapa. Dentro do quadro só se adiciona
  // cartão em cada etapa e nova etapa (em cima e embaixo, com
  // bolinha de mais); "novo quadro" fica só na tela inicial dos
  // Quadros, na lista.
  const stages = boardStages(board);
  const doneStageName = stageLabel(board, "done");
  const openNewStage = () => {
    if (!addingStage) {
      closeStageForms();
      setNewStageName("");
      setNewStageColor("#b388ff");
      setStageError("");
      setAddingStage(true);
    }
    revealCreateForm("nome-nova-etapa", "nome-nova-etapa");
  };
  const boardAddStage = (where: "topo" | "fim") => (
    <button
      type="button"
      onClick={openNewStage}
      aria-label={`Adicionar uma nova etapa ao quadro ${board.name} (atalho do ${where})`}
      className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-[var(--border)] px-2 py-3.5 text-base font-semibold text-[var(--accent)]"
    >
      <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
        <Plus size={18} strokeWidth={3} aria-hidden />
      </span>
      <span className="truncate">Nova etapa</span>
    </button>
  );
  return (
    <main className="anim-rise pt-3">
      <BackHeader
        title={board.name}
        hint="Arraste ou use os botões do cartão. No lápis da etapa: renomear ou excluir."
        onBack={() => {
          setAddingStage(false);
          closeStageForms();
          setView("quadros");
        }}
      />
      <div className="mt-3">
        <LabelEditor
          allLabels={state.labels}
          selected={board.labels ?? []}
          itemLabel={`o quadro ${board.name}`}
          onChange={(selected, allLabels) =>
            setBoardLabels(board.id, selected, allLabels)
          }
        />
      </div>
      <p className="sr-only" aria-live="polite">{boardAnnounce}</p>
      {/* Nova etapa e, ao lado dela, o botãozinho de trocar a
          exibição logo acima de onde as etapas começam, para
          a troca lista x cartão se ver na hora; no topo, com
          as etiquetas no meio, ele ficava longe dos cartões
          (decisão de 19/12/2026) */}
      <div className="mt-4 flex items-center gap-2">
        <div className="min-w-0 flex-1">{boardAddStage("topo")}</div>
        <ViewModeToggle
          listMode={boardsListMode}
          label={`os cartões do quadro ${board.name}`}
          detail="o iconezinho e o nome de cada cartão, a bolinha de check sozinha à direita — só ela marca — e, embaixo do nome, longe da bolinha, as setinhas com o nome da etapa para voltar e avançar"
          onToggle={() =>
            setAreaView("quadros", boardsListMode ? "cartao" : "lista")
          }
        />
      </div>
      {stages.map((col, colIdx) => {
        const cards = board.cards.filter((c) => c.col === col.id);
        const prevStage = stages[colIdx - 1];
        const nextStage = stages[colIdx + 1];
        const neighborStage = prevStage ?? nextStage;
        const isDropTarget = dragCardId !== null && dragOverCol === col.id;
        return (
          <section
            key={col.id}
            ref={(el) => {
              if (el) colEls.current.set(col.id, el);
              else colEls.current.delete(col.id);
            }}
            aria-label={`Etapa ${col.name}: ${cards.length} ${cards.length === 1 ? "cartão" : "cartões"}.`}
            className={`mt-5 overflow-hidden rounded-3xl border ${isDropTarget ? "outline-2 outline-offset-4" : ""}`}
            style={{
              background: isDropTarget
                ? `color-mix(in srgb, ${col.color} 15%, transparent)`
                : minimalistLayout
                  ? "var(--surface)"
                  : `color-mix(in srgb, ${col.color} 5%, transparent)`,
              borderColor: `color-mix(in srgb, ${col.color} 33%, transparent)`,
              ...(isDropTarget ? { outlineColor: col.color } : {}),
            }}
          >
            {/* cabeçalho da etapa igual ao da matriz de Eisenhower
                em lista: fundo na cor da etapa, nome grande dentro,
                contagem à direita — separa bem onde uma etapa
                começa e a outra termina */}
            <div
              className="flex items-center gap-3 px-4 py-3"
              style={coloredHeaderStyle({
                minimalistLayout,
                color: col.color,
                onColor: stageOnColor(col),
              })}
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                  {col.name}
                </h2>
                <p className="text-sm font-medium opacity-85">
                  {cards.length === 0
                    ? "nenhum cartão aqui"
                    : cards.length === 1
                      ? "1 cartão nesta etapa"
                      : `${cards.length} ${cards.length === 1 ? "cartão" : "cartões"} nesta etapa`}
                </p>
              </div>
              <span
                aria-hidden
                className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full px-2 text-base font-extrabold"
                style={coloredHeaderBadgeStyle(minimalistLayout)}
              >
                {cards.length}
              </span>
              <button
                type="button"
                aria-label={`Editar etapa ${col.name}: renomear, trocar a cor${col.id === "done" ? "" : " ou excluir"}`}
                aria-expanded={editingStageId === col.id}
                onClick={() =>
                  editingStageId === col.id ? closeStageForms() : openEditStage(col)
                }
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                style={
                  minimalistLayout
                    ? {
                        background: "var(--surface-2)",
                        color: "var(--text)",
                      }
                    : {
                        background: "rgba(0,0,0,0.18)",
                        color: stageOnColor(col),
                      }
                }
              >
                <Pencil size={18} aria-hidden />
              </button>
            </div>
            <div className="px-3 py-3">
            {editingStageId === col.id && confirmDeleteStageId !== col.id && (
              <div
                className="anim-rise mb-3 rounded-3xl bg-[var(--surface)] px-4 py-4"
                role="group"
                aria-label={`Editar etapa ${col.name}`}
              >
                <label htmlFor={`nome-etapa-${col.id}`} className="text-base font-semibold">
                  Nome da etapa
                </label>
                <input
                  id={`nome-etapa-${col.id}`}
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  maxLength={30}
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none focus:border-[var(--accent)]"
                />
                {CANONICAL_STAGE_COLORS[col.id] ? (
                  <p className="mt-3 flex items-center gap-2 text-sm text-[var(--dim)]">
                    <span
                      aria-hidden
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ background: col.color }}
                    />
                    Cor fixa desta etapa:{" "}
                    {col.id === "todo"
                      ? "A fazer é vermelho"
                      : col.id === "doing"
                        ? "Fazendo é laranja"
                        : "Feito é verde"}
                    .
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm font-semibold">Cor da etapa</p>
                    {stageColorPicker(stageColor, setStageColor, col.name)}
                  </>
                )}
                {stageError && (
                  <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{stageError}</p>
                )}
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={saveStage}
                    className="h-11 flex-1 basis-0 rounded-full bg-[var(--accent)] text-base font-bold text-[var(--on-accent)]"
                  >
                    Guardar etapa
                  </button>
                  <button
                    type="button"
                    onClick={closeStageForms}
                    className="h-11 flex-1 basis-0 rounded-full bg-[var(--surface-2)] text-base font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
                {col.id !== "done" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStageError("");
                      setConfirmDeleteStageId(col.id);
                    }}
                    aria-label={`Excluir etapa ${col.name}`}
                    className="mt-3 h-11 w-full rounded-full bg-[var(--surface-2)] text-base font-semibold text-[var(--danger)]"
                  >
                    Excluir etapa…
                  </button>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                    Esta é a etapa final: ela conclui tarefas e alimenta a missão, por isso
                    dá para renomear e trocar a cor, mas não excluir.
                  </p>
                )}
              </div>
            )}
            {confirmDeleteStageId === col.id && neighborStage && (
              <div
                className="anim-rise mb-3 rounded-3xl bg-[var(--surface)] px-4 py-4"
                role="group"
                aria-label={`Excluir etapa ${col.name}: ${cards.length} ${cards.length === 1 ? "cartão afetado" : "cartões afetados"}`}
              >
                <p className="text-base font-semibold leading-snug">
                  Excluir a etapa “{col.name}”?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                  {cards.length === 0
                    ? "Ela está vazia: nenhum cartão é afetado."
                    : `Ela tem ${cards.length} ${cards.length === 1 ? "cartão" : "cartões"}. Dá para mover tudo para “${neighborStage.name}”${neighborStage.id === "done" ? " — atenção: lá os cartões contam como concluídos" : ""} e excluir só a etapa, ou apagar os cartões junto.`}
                </p>
                <div className="mt-3 grid gap-2">
                  {cards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => deleteStage(col, "move")}
                      aria-label={`Mover ${cards.length} ${cards.length === 1 ? "cartão" : "cartões"} para ${neighborStage.name} e excluir a etapa ${col.name}`}
                      className="h-11 rounded-full bg-[var(--accent)] px-4 text-base font-bold text-[var(--on-accent)]"
                    >
                      Mover para “{neighborStage.name}” e excluir etapa
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteStage(col, "delete")}
                    aria-label={
                      cards.length > 0
                        ? `Excluir a etapa ${col.name} e apagar junto ${cards.length} ${cards.length === 1 ? "cartão" : "cartões"}`
                        : `Excluir a etapa vazia ${col.name}`
                    }
                    className="h-11 rounded-full bg-[var(--danger-fill)] px-4 text-base font-bold text-[#2b0f08]"
                  >
                    {cards.length > 0
                      ? `Excluir etapa e apagar ${cards.length} junto`
                      : "Sim, excluir etapa"}
                  </button>
                  <button
                    type="button"
                    onClick={closeStageForms}
                    className="h-11 rounded-full bg-[var(--surface-2)] px-4 text-base font-semibold"
                  >
                    Manter etapa
                  </button>
                </div>
              </div>
            )}
            {boardsListMode ? (
              <ul aria-label={`Cartões de ${col.name} em lista minimalista: o iconezinho e o nome de cada cartão, a bolinha de check sozinha à direita — só ela marca, tocar no nome não marca — e, embaixo do nome, longe da bolinha, as setinhas com o nome da etapa para voltar e avançar`}>
                {cards.map((card) => {
                  const isDone = card.col === "done";
                  return (
                    <MinimalRow
                      key={card.id}
                      name={card.title}
                      icon={<ListChecks size={16} style={{ color: col.color }} />}
                      checked={isDone}
                      checkTone="orange"
                      checkOnly
                      muted={isDone}
                      ariaLabel={
                        isDone
                          ? `Reabrir cartão ${card.title}, etapa ${col.name}`
                          : `Concluir cartão ${card.title}, etapa ${col.name}: vai para ${doneStageName}`
                      }
                      onClick={() => toggleTaskCard(board.id, card)}
                      /* setinhas com o nome da etapa escrito
                         (pedido do Maurício em 19/12/2026), agora
                         embaixo do nome e longe da bolinha de
                         check, que fica sozinha no canto direito
                         (pedido dele em 20/12/2026: só a bolinha
                         marca, e mover não pode correr o risco de
                         bater no check sem querer): na primeira
                         etapa só a de avançar; nas do meio, a da
                         esquerda volta e a da direita avança; na
                         última, só a de voltar. Cada uma na cor
                         da etapa de destino */
                      actions={
                        <span className="flex flex-wrap items-center gap-1.5">
                          {prevStage && (
                            <button
                              type="button"
                              onClick={() => moveCard(card, -1)}
                              aria-label={`Voltar "${card.title}" para ${prevStage.name}`}
                              className="flex h-11 max-w-32 items-center gap-1 rounded-full bg-[var(--surface-2)]/70 px-2.5 text-sm font-bold"
                              style={{ color: prevStage.color }}
                            >
                              <ArrowLeft size={14} strokeWidth={2.6} aria-hidden className="shrink-0" />
                              <span className="truncate">{prevStage.name}</span>
                            </button>
                          )}
                          {nextStage && (
                            <button
                              type="button"
                              onClick={() => moveCard(card, 1)}
                              aria-label={`Avançar "${card.title}" para ${nextStage.name}`}
                              className="flex h-11 max-w-32 items-center gap-1 rounded-full bg-[var(--surface-2)]/70 px-2.5 text-sm font-bold"
                              style={{ color: nextStage.color }}
                            >
                              <span className="truncate">{nextStage.name}</span>
                              <ArrowRight size={14} strokeWidth={2.6} aria-hidden className="shrink-0" />
                            </button>
                          )}
                        </span>
                      }
                    />
                  );
                })}
              </ul>
            ) : (
            <ul className="space-y-2.5">
              {cards.map((card) => {
                const isDraggingCard = dragCardId === card.id;
                return (
                <li
                  key={card.id}
                  ref={(el) => {
                    if (el) cardEls.current.set(card.id, el);
                    else cardEls.current.delete(card.id);
                  }}
                  style={
                    isDraggingCard
                      ? { transform: `translateY(${dragCardDy}px)`, zIndex: 30 }
                      : undefined
                  }
                  className={`relative rounded-3xl border px-4 py-3.5 ${
                    isDraggingCard
                      ? "border-[var(--accent)] bg-[var(--surface-2)] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                      : droppedCardId === card.id
                        ? "border-[var(--accent)] bg-[var(--surface)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  {editingCardId === card.id ? (
                    <div>
                      <label htmlFor={`editar-cartao-${card.id}`} className="sr-only">Editar cartão</label>
                      <input
                        id={`editar-cartao-${card.id}`}
                        value={editCardTitle}
                        onChange={(e) => setEditCardTitle(e.target.value)}
                        maxLength={80}
                        className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none focus:border-[var(--accent)]"
                      />
                      {dateTimeFields(`editar-cartao-${card.id}`, editCardDate, setEditCardDate, editCardTime, setEditCardTime, editCardFatal, setEditCardFatal)}
                      <div className="mt-3 flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (!editCardTitle.trim()) return;
                            if (editCardFatal && editCardDate && editCardFatal < editCardDate) return;
                            updateBoard({
                              ...board,
                              cards: board.cards.map((c) =>
                                c.id === card.id
                                  ? {
                                      ...c,
                                      title: editCardTitle.trim(),
                                      scheduledDate: editCardDate || undefined,
                                      scheduledTime:
                                        editCardDate && editCardTime ? editCardTime : undefined,
                                      inAgenda: editCardDate ? true : undefined,
                                      fatalDeadline: editCardFatal || undefined,
                                      dueToday: editCardDate
                                        ? editCardDate <= state.simDate
                                        : editCardFatal && editCardFatal <= state.simDate
                                          ? true
                                          : c.dueToday,
                                    }
                                  : c,
                              ),
                            });
                            setEditingCardId(null);
                          }}
                          className="flex-1 rounded-full bg-[var(--accent)] py-3 text-base font-bold text-[var(--on-accent)]"
                        >
                          Guardar
                        </button>
                        <button type="button" onClick={(event) => preserveScrollDuring(() => setEditingCardId(null), event.currentTarget)} className="flex-1 rounded-full bg-[var(--surface-2)] py-3 text-base font-semibold">
                          Cancelar
                        </button>
                      </div>
                      {confirmDeleteCardId === card.id ? (
                        <DeleteConfirm
                          question={`Excluir o cartão “${card.title}”?`}
                          confirmLabel="Excluir cartão"
                          onConfirm={() => {
                            deleteCardFromBoard(board.id, card);
                            setEditingCardId(null);
                          }}
                          onCancel={() => setConfirmDeleteCardId(null)}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={(event) => preserveScrollDuring(() => setConfirmDeleteCardId(card.id), event.currentTarget)}
                          aria-label={`Excluir cartão "${card.title}"`}
                          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] text-sm font-bold text-[var(--danger)]"
                        >
                          <Trash2 size={16} aria-hidden /> Excluir este cartão
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Arrastar cartão "${card.title}". Segure e arraste para outra coluna ou posição.`}
                        onPointerDown={(e) => startCardDrag(card, e)}
                        onPointerMove={(e) => {
                          if (cardDragRef.current?.pointerId === e.pointerId) {
                            updateCardDragPosition(e.clientY);
                          }
                        }}
                        onPointerUp={endCardDrag}
                        onPointerCancel={endCardDrag}
                        onContextMenu={(e) => e.preventDefault()}
                        className={`-ml-1.5 flex h-11 w-11 shrink-0 touch-none select-none items-center justify-center rounded-full text-[var(--dim)] ${
                          isDraggingCard ? "cursor-grabbing text-[var(--accent)]" : "cursor-grab"
                        }`}
                      >
                        <GripVertical size={18} aria-hidden />
                      </button>
                      <p className={`min-w-0 flex-1 text-base font-medium ${col.id === "done" ? "text-[var(--dim)] line-through" : ""}`}>
                        {card.title}
                      </p>
                      <button
                        type="button"
                        aria-expanded={moreCardId === card.id}
                        aria-label={`Mais opções do cartão "${card.title}": matriz, hoje, quadro e editar`}
                        onClick={(event) => preserveScrollDuring(() => setMoreCardId(moreCardId === card.id ? null : card.id), event.currentTarget)}
                        className={`flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-semibold ${
                          moreCardId === card.id
                            ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "bg-[var(--surface-2)] text-[var(--dim)]"
                        }`}
                      >
                        <MoreHorizontal size={18} aria-hidden /> Mais
                      </button>
                      <button
                        type="button"
                        aria-expanded={confirmDeleteCardId === card.id}
                        aria-label={`Excluir cartão "${card.title}"`}
                        onClick={(event) => preserveScrollDuring(() => setConfirmDeleteCardId(confirmDeleteCardId === card.id ? null : card.id), event.currentTarget)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--danger)]"
                      >
                        <Trash2 size={16} aria-hidden />
                      </button>
                    </div>
                    {confirmDeleteCardId === card.id && (
                      <DeleteConfirm
                        question={`Excluir o cartão “${card.title}”? Ele some do quadro${card.quadrant ? ", da matriz e da Hoje" : ""}.`}
                        confirmLabel="Excluir cartão"
                        onConfirm={() => deleteCardFromBoard(board.id, card)}
                        onCancel={() => setConfirmDeleteCardId(null)}
                      />
                    )}
                    {col.id !== "done" && (card.scheduledDate || card.fatalDeadline) && (
                      <div className="pl-[52px]">
                        <TaskDatePills card={card} simDate={state.simDate} />
                      </div>
                    )}
                    <div className="mt-2 pl-[52px]">
                      <LabelEditor
                        allLabels={state.labels}
                        selected={cardLabels(card)}
                        itemLabel={`o cartão ${card.title}`}
                        onChange={(selected, allLabels) =>
                          setCardLabels(board.id, card.id, selected, allLabels)
                        }
                      />
                    </div>
                    {/* voltar e avançar de etapa em botãozinhos
                        discretos embaixo do cartão (pedidos do
                        Maurício em 18 e 19/12/2026: o voltar tinha
                        sumido atrás do "Mais" e voltou para
                        embaixo): voltar à esquerda, na cor da etapa
                        anterior; avançar à direita, na cor da etapa
                        de destino — a cor fica só no texto e na
                        seta, sem faixa larga. O resto mora atrás do
                        "Mais", que continua no cartão */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {prevStage && (
                        <button
                          type="button"
                          onClick={() => moveCard(card, -1)}
                          aria-label={`Voltar "${card.title}" para ${prevStage.name}`}
                          className="flex h-9 min-h-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-2)]/70 px-3 text-sm font-bold"
                          style={{ color: prevStage.color }}
                        >
                          <ArrowLeft size={14} strokeWidth={2.6} aria-hidden />
                          Voltar para {prevStage.name}
                        </button>
                      )}
                      {/* no card dos Quadros (não na lista simples)
                          dá para selecionar como Foco do dia */}
                      {col.id !== "done" && (
                        <DailyFocusSelectButton
                          title={card.title}
                          kind="tarefa"
                          locked={isSimpleMode(state) && !freeUnlockOpened(state, "foco")}
                          selected={
                            dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "tarefa" &&
                            dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === card.id
                          }
                          onSelect={() => onSelectDailyFocus("tarefa", card.id)}
                        />
                      )}
                      <span className="min-w-0 flex-1" aria-hidden />
                      {colIdx < stages.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => moveCard(card, 1)}
                          aria-label={`Avançar "${card.title}" para ${nextStage?.name ?? ""}`}
                          className="flex h-9 min-h-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-2)]/70 px-3 text-sm font-bold"
                          style={{ color: nextStage?.color }}
                        >
                          Avançar para {nextStage?.name ?? "próxima etapa"}
                          <ArrowRight size={14} strokeWidth={2.6} aria-hidden />
                        </button>
                      ) : (
                        <p
                          role="status"
                          className="flex h-9 items-center gap-1 rounded-full bg-[var(--green-soft)] px-3 text-sm font-bold text-[var(--green)]"
                        >
                          <Check size={14} strokeWidth={3} aria-hidden />
                          Na última etapa: {col.name}
                        </p>
                      )}
                    </div>
                    {col.id === "done" &&
                      (state.myPosts.some((post) => post.source === `card:${card.id}`) ? (
                        <p role="status" className="mt-2.5 flex h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--green-soft)] px-3 text-sm font-semibold text-[var(--green)]">
                          <Check size={16} strokeWidth={3} aria-hidden />
                          Conquista compartilhada em Juntos
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onShareCard(card)}
                          aria-label={`Compartilhar "${card.title}" como conquista em Juntos`}
                          className="mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 text-sm font-bold text-[var(--accent)]"
                        >
                          <Heart size={16} aria-hidden />
                          Compartilhar conquista
                          {card.quadrant ? "" : ` (+${POINTS.habit} pontos)`}
                        </button>
                      ))}
                    {/* excesso atrás do "Mais": chips da matriz/hoje,
                        seletor de quadro (terminando com adicionar um
                        novo), editar e excluir */}
                    {moreCardId === card.id && (
                      <div
                        className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)]/60 px-3 py-3"
                        role="group"
                        aria-label={`Mais opções de "${card.title}"`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => cycleCardQuadrant(card)}
                            aria-label={
                              card.quadrant
                                ? `Cartão "${card.title}" está na matriz como ${QUADRANTS.find((q) => q.key === card.quadrant)?.label}. Toque para mudar a classificação.`
                                : `Classificar cartão "${card.title}" na matriz de tarefas`
                            }
                            className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 text-sm font-semibold text-[var(--dim)]"
                          >
                            <span
                              aria-hidden
                              className="h-2 w-2 rounded-full"
                              style={{
                                background:
                                  QUADRANTS.find((q) => q.key === card.quadrant)?.color ??
                                  "var(--border)",
                              }}
                            />
                            {card.quadrant
                              ? QUADRANTS.find((q) => q.key === card.quadrant)?.label
                              : "Matriz: classificar"}
                          </button>
                          <button
                            type="button"
                            aria-pressed={card.dueToday === true}
                            aria-label={
                              card.dueToday
                                ? `Tirar "${card.title}" das tarefas de hoje`
                                : `Colocar "${card.title}" nas tarefas de hoje`
                            }
                            onClick={() => toggleCardToday(card)}
                            className={`flex h-11 items-center rounded-full px-3.5 text-sm font-semibold ${
                              card.dueToday
                                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "bg-[var(--surface)] text-[var(--dim)]"
                            }`}
                          >
                            Hoje{card.dueToday ? " ✓" : ""}
                          </button>
                          {scheduledLabel(card, state.simDate) && (
                            <span className="flex h-11 items-center gap-1 rounded-full bg-[var(--gold-soft)] px-3.5 text-sm font-semibold text-[var(--gold)]">
                              <CalendarDays size={14} aria-hidden />
                              {scheduledLabel(card, state.simDate)}
                            </span>
                          )}
                          {fatalLabel(card, state.simDate) && (
                            <span className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] px-3.5 text-sm font-bold" style={{ color: fatalColor(card, state.simDate) }}>
                              <Flag size={14} aria-hidden />
                              {fatalLabel(card, state.simDate)}
                            </span>
                          )}
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          <label
                            htmlFor={`mover-quadro-${card.id}`}
                            className="shrink-0 text-sm font-medium text-[var(--dim)]"
                          >
                            Quadro
                          </label>
                          <select
                            id={`mover-quadro-${card.id}`}
                            value={cardNewBoardId === card.id ? "__new__" : board.id}
                            aria-label={`Mover cartão "${card.title}" para outro quadro`}
                            onChange={(e) => {
                              if (e.target.value === "__new__") {
                                setCardNewBoardId(card.id);
                                setCardNewBoardName("");
                              } else {
                                setCardNewBoardId(null);
                                moveCardToBoard(card, e.target.value);
                              }
                            }}
                            className="h-11 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-semibold outline-none focus:border-[var(--accent)]"
                          >
                            {state.boards.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                            <option value="__new__">Adicionar um novo quadro…</option>
                          </select>
                        </div>
                        {cardNewBoardId === card.id && (
                          <div className="anim-rise mt-2.5">
                            <label
                              htmlFor={`novo-quadro-cartao-${card.id}`}
                              className="text-sm font-semibold"
                            >
                              Nome do novo quadro
                            </label>
                            <input
                              id={`novo-quadro-cartao-${card.id}`}
                              value={cardNewBoardName}
                              onChange={(e) => setCardNewBoardName(e.target.value)}
                              maxLength={40}
                              placeholder="Ex.: Trabalho, Estudos, Viagem…"
                              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                            />
                            {cardNewBoardError && (
                              <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
                                {cardNewBoardError}
                              </p>
                            )}
                            <div className="mt-2.5 flex gap-2.5">
                              <button
                                type="button"
                                onClick={() => createBoardForCard(card)}
                                className="btn-primary h-11 flex-1 basis-0 rounded-full text-sm font-extrabold"
                              >
                                Criar e mover para lá
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCardNewBoardId(null);
                                  setCardNewBoardError("");
                                }}
                                className="h-11 flex-1 basis-0 rounded-full bg-[var(--surface)] text-sm font-semibold"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="mt-2.5 flex gap-2.5">
                          <button
                            type="button"
                            aria-label={`Editar cartão "${card.title}"`}
                            onClick={() => {
                              setEditingCardId(card.id);
                              setEditCardTitle(card.title);
                              setEditCardDate(card.scheduledDate ?? "");
                              setEditCardTime(card.scheduledTime ?? "");
                              setEditCardFatal(card.fatalDeadline ?? "");
                              setMoreCardId(null);
                            }}
                            className="flex h-11 flex-1 basis-0 items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] text-sm font-semibold text-[var(--dim)]"
                          >
                            <Pencil size={16} aria-hidden /> Editar
                          </button>
                          <button
                            type="button"
                            aria-label={`Excluir cartão "${card.title}"`}
                            onClick={() =>
                              updateBoard({
                                ...board,
                                cards: board.cards.filter((c) => c.id !== card.id),
                              })
                            }
                            className="flex h-11 flex-1 basis-0 items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] text-sm font-semibold text-[var(--danger)]"
                          >
                            <Trash2 size={16} aria-hidden /> Excluir
                          </button>
                        </div>
                      </div>
                    )}
                    </>
                  )}
                </li>
                );
              })}
            </ul>
            )}
            {cards.length === 0 && (
              <p className="rounded-3xl bg-[var(--surface)] px-4 py-4 text-center text-sm text-[var(--dim)]">
                Nada aqui por enquanto.
              </p>
            )}
            {addingCol === col.id ? (
              <div className="mt-2.5 rounded-3xl bg-[var(--surface)] px-4 py-4">
                <label htmlFor={`novo-cartao-${col.id}`} className="text-base font-semibold">
                  Novo cartão em {col.name}
                </label>
                <input
                  id={`novo-cartao-${col.id}`}
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  maxLength={80}
                  placeholder="Ex.: Ligar para o banco"
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                />
                {/* Quadros e matriz interligados: o cartão já nasce
                    tarefa na matriz, na prioridade escolhida aqui;
                    mover para Feito conclui lá também */}
                <p className="mt-4 text-base font-semibold" id={`novo-cartao-prioridade-${col.id}`}>
                  Prioridade na matriz de tarefas
                </p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">
                  O cartão já entra na matriz nessa prioridade — é a mesma tarefa nos dois lugares.
                </p>
                <div
                  className="mt-2 grid grid-cols-2 gap-2"
                  role="group"
                  aria-labelledby={`novo-cartao-prioridade-${col.id}`}
                >
                  {QUADRANTS.map((q) => (
                    <button
                      key={q.key}
                      type="button"
                      aria-pressed={newCardQuadrant === q.key}
                      aria-label={`Prioridade ${q.label}, ${q.hint}`}
                      onClick={(event) => preserveScrollDuring(() => setNewCardQuadrant(q.key), event.currentTarget)}
                      className="flex min-h-11 items-center gap-2 rounded-full px-3.5 text-left text-sm font-bold"
                      style={
                        newCardQuadrant === q.key
                          ? { background: q.color, color: q.onColor }
                          : { background: "var(--surface-2)", color: "var(--dim)" }
                      }
                    >
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          background: newCardQuadrant === q.key ? q.onColor : q.color,
                        }}
                      />
                      <span className="min-w-0 leading-tight">{q.label}</span>
                    </button>
                  ))}
                </div>
                {dateTimeFields(`novo-cartao-${col.id}`, newCardDate, setNewCardDate, newCardTime, setNewCardTime, newCardFatal, setNewCardFatal)}
                <p className="mt-4 text-base font-semibold">
                  Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
                </p>
                <div className="mt-2">
                  <LabelEditor
                    defaultOpen
                    allLabels={cardAllLabels}
                    selected={cardLabelsDraft}
                    itemLabel="o novo cartão"
                    onChange={(selected, nextAll) => { setCardLabelsDraft(selected); setCardAllLabels(nextAll); }}
                  />
                </div>
                <div className="mt-3 flex gap-3">
                  <button type="button" onClick={() => addCard(col.id)} className="h-11 flex-1 basis-0 rounded-full bg-[var(--accent)] text-base font-bold text-[var(--on-accent)]">
                    Adicionar cartão
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCol(null);
                      setCardTitle("");
                    }}
                    className="flex-1 rounded-full bg-[var(--surface-2)] py-3 text-base font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAddingCol(col.id);
                  setCardTitle("");
                }}
                aria-label={`Adicionar cartão em ${col.name}`}
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-[var(--border)] py-3.5 text-base font-semibold text-[var(--accent)]"
              >
                <Plus size={18} aria-hidden /> Adicionar cartão
              </button>
            )}
            </div>
          </section>
        );
      })}

      <section aria-label="Etapas do quadro" className="mt-6">
        {boardAddStage("fim")}
        {addingStage && (
          <div
            className="anim-rise mt-3 rounded-3xl bg-[var(--surface)] px-4 py-4"
            role="group"
            aria-label={`Nova etapa do quadro ${board.name}`}
          >
            <label htmlFor="nome-nova-etapa" className="text-base font-semibold">
              Nome da nova etapa
            </label>
            <input
              id="nome-nova-etapa"
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              maxLength={30}
              placeholder="Ex.: Revisando, Aguardando cliente…"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <p className="mt-3 text-sm font-semibold">Cor da etapa</p>
            {stageColorPicker(newStageColor, setNewStageColor, newStageName.trim() || "nova")}
            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              Ela entra antes de “{doneStageName}”, para “{doneStageName}” continuar sendo
              o fim do fluxo. Depois é só arrastar os cartões para ela.
            </p>
            {stageError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{stageError}</p>
            )}
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={addStage}
                className="h-11 flex-1 basis-0 rounded-full bg-[var(--accent)] text-base font-bold text-[var(--on-accent)]"
              >
                Adicionar etapa
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingStage(false);
                  setStageError("");
                }}
                className="h-11 flex-1 basis-0 rounded-full bg-[var(--surface-2)] text-base font-semibold"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>

      <section aria-label="Excluir quadro" className="mt-8 rounded-3xl bg-[var(--surface)] px-4 py-4">
        {!confirmDeleteBoard ? (
          <button
            type="button"
            onClick={(event) => preserveScrollDuring(() => setConfirmDeleteBoard(true), event.currentTarget)}
            className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--danger)]"
          >
            <Trash2 size={16} aria-hidden /> Excluir este quadro
          </button>
        ) : (
          <div
            className="anim-rise"
            role="group"
            aria-label={`Excluir quadro ${board.name}: ${board.cards.length} ${board.cards.length === 1 ? "tarefa/cartão afetada" : "tarefas/cartões afetadas"}`}
          >
            <p className="text-base font-semibold leading-snug">
              Excluir o quadro “{board.name}”?
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
              {board.cards.length === 0
                ? "Ele está vazio: nenhuma tarefa é afetada."
                : `Ele tem ${board.cards.length} ${board.cards.length === 1 ? "tarefa/cartão" : "tarefas/cartões"}: ${board.cards.filter((c) => c.col !== "done").length} aberta${board.cards.filter((c) => c.col !== "done").length === 1 ? "" : "s"}, ${board.cards.filter((c) => c.col === "done").length} concluída${board.cards.filter((c) => c.col === "done").length === 1 ? "" : "s"}${board.cards.some((c) => c.quadrant) ? `, ${board.cards.filter((c) => c.quadrant).length} na matriz` : ""}${board.cards.some((c) => c.dueToday) ? `, ${board.cards.filter((c) => c.dueToday).length} nas Tarefas de hoje` : ""}. ${
                    board.name === AVULSA_BOARD_NAME
                      ? "Este já é o quadro padrão das avulsas: excluir apaga as tarefas junto."
                      : `Dá para mover tudo para “${AVULSA_BOARD_NAME}” e excluir só o quadro, sem perder nada.`
                  }`}
            </p>
            <div className="mt-3 grid gap-2">
              {board.cards.length > 0 && board.name !== AVULSA_BOARD_NAME && (
                <button
                  type="button"
                  onClick={() => deleteBoard("move")}
                  aria-label={`Mover ${board.cards.length} ${board.cards.length === 1 ? "tarefa" : "tarefas"} para ${AVULSA_BOARD_NAME} e excluir o quadro ${board.name}`}
                  className="h-11 rounded-full bg-[var(--accent)] px-4 text-base font-bold text-[var(--on-accent)]"
                >
                  Mover para “{AVULSA_BOARD_NAME}” e excluir
                </button>
              )}
              <button
                type="button"
                onClick={() => deleteBoard("delete")}
                aria-label={
                  board.cards.length > 0
                    ? `Excluir o quadro ${board.name} e apagar junto ${board.cards.length} ${board.cards.length === 1 ? "tarefa/cartão" : "tarefas/cartões"}`
                    : `Excluir o quadro vazio ${board.name}`
                }
                className="h-11 rounded-full bg-[var(--danger-fill)] px-4 text-base font-bold text-[#2b0f08]"
              >
                {board.cards.length > 0
                  ? `Excluir e apagar ${board.cards.length} ${board.cards.length === 1 ? "tarefa" : "tarefas"} junto`
                  : "Sim, excluir"}
              </button>
              <button
                type="button"
                onClick={(event) => preserveScrollDuring(() => setConfirmDeleteBoard(false), event.currentTarget)}
                className="h-11 rounded-full bg-[var(--surface-2)] px-4 text-base font-semibold"
              >
                Manter quadro
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
