/* Ferramentas → Tarefas: matriz de Eisenhower com todos os cartões classificados de todos os quadros, calendário de prazos, criar/editar tarefa com as duas datas e etiquetas. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; estado local e regras de cartão continuam em Ferramentas e chegam por props. No aplicativo real, lê board_cards/board_stages (areas/quadros-regras.tsx) — tarefa e cartão são o mesmo registro. */
import { BlocosOrdenaveis } from "./blocos-ordenaveis";
import { AreaTutorialButton, BackPill, DeleteConfirm, TabHero, Toggle } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import { areaListMode, freeUnlockOpened, type AreaViewMode, type ListViewArea, type SimState } from "./estado";
import { LabelEditor, cardLabels } from "./etiquetas";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
import { MinimalRow, ViewModeToggle } from "./lista-minimalista";
import { useMinimalistLayout } from "./minimalista-contexto";
import {
  coloredHeaderBadgeStyle,
  coloredHeaderStyle,
} from "./minimalista-cabecalhos";
import { GeneralTasksCalendar } from "./metas-habitos";
import type { ToolView } from "./navegacao-e-voz";
import { QUADRANTS, TaskDatePills, compareByFatal, fatalColor, fatalDays, fatalLabel, flagsLabel, scheduledLabel, stageLabel, type Board, type BoardCard, type QuadrantKey } from "./quadros-regras";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_EISENHOWER, TUTORIAL_TAREFAS } from "./tutoriais";
import { ArrowRightLeft, Check, ChevronRight, Flag, Grid2x2, ListChecks, Plus, Trash2 } from "lucide-react";
import { type Dispatch, type SetStateAction, type ReactElement } from "react";

export interface FerramentasTarefasProps {
  state: SimState;
  matrixTasks: { board: Board; card: BoardCard; }[];
  setView: (v: ToolView) => void;
  simpleMode: boolean;
  taskNotice: string | null;
  taskOpen: boolean;
  setTaskOpen: Dispatch<SetStateAction<boolean>>;
  taskTitle: string;
  setTaskTitle: Dispatch<SetStateAction<string>>;
  taskUrgent: boolean;
  setTaskUrgent: Dispatch<SetStateAction<boolean>>;
  taskImportant: boolean;
  setTaskImportant: Dispatch<SetStateAction<boolean>>;
  taskQuadrant: QuadrantKey;
  taskBoardId: string;
  setTaskBoardId: Dispatch<SetStateAction<string>>;
  taskNewBoardOpen: boolean;
  setTaskNewBoardOpen: Dispatch<SetStateAction<boolean>>;
  taskNewBoardName: string;
  setTaskNewBoardName: Dispatch<SetStateAction<string>>;
  createBoardForTask: () => void;
  taskToday: boolean;
  setTaskToday: Dispatch<SetStateAction<boolean>>;
  dateTimeFields: (idPrefix: string, date: string, setDate: (v: string) => void, time: string, setTime: (v: string) => void, fatal: string, setFatal: (v: string) => void) => ReactElement;
  taskDate: string;
  setTaskDate: Dispatch<SetStateAction<string>>;
  taskTime: string;
  setTaskTime: Dispatch<SetStateAction<string>>;
  taskFatal: string;
  setTaskFatal: Dispatch<SetStateAction<string>>;
  taskAllLabels: string[];
  taskLabels: string[];
  setTaskLabels: Dispatch<SetStateAction<string[]>>;
  setTaskAllLabels: Dispatch<SetStateAction<string[]>>;
  taskError: string;
  createTask: () => void;
  toolBlockOrder: (tool: string, defaults: readonly string[]) => string[];
  setToolBlockOrder: (tool: string, next: string[]) => void;
  setAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  toggleTaskCard: (boardId: string, card: BoardCard) => void;
  setCardLabels: (boardId: string, cardId: string, selected: string[], allLabels: string[]) => void;
  confirmDeleteCardId: string | null;
  setConfirmDeleteCardId: Dispatch<SetStateAction<string | null>>;
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  movingTaskId: string | null;
  setMovingTaskId: Dispatch<SetStateAction<string | null>>;
  deleteCardFromBoard: (boardId: string, card: BoardCard) => void;
  moveTaskQuadrant: (boardId: string, card: BoardCard, target: QuadrantKey) => void;
  updateScheduledCard: (boardId: string, cardId: string, patch: Partial<BoardCard>) => void;
}

export function FerramentasTarefas({ state, matrixTasks, setView, simpleMode, taskNotice, taskOpen, setTaskOpen, taskTitle, setTaskTitle, taskUrgent, setTaskUrgent, taskImportant, setTaskImportant, taskQuadrant, taskBoardId, setTaskBoardId, taskNewBoardOpen, setTaskNewBoardOpen, taskNewBoardName, setTaskNewBoardName, createBoardForTask, taskToday, setTaskToday, dateTimeFields, taskDate, setTaskDate, taskTime, setTaskTime, taskFatal, setTaskFatal, taskAllLabels, taskLabels, setTaskLabels, setTaskAllLabels, taskError, createTask, toolBlockOrder, setToolBlockOrder, setAreaView, toggleTaskCard, setCardLabels, confirmDeleteCardId, setConfirmDeleteCardId, onSelectDailyFocus, movingTaskId, setMovingTaskId, deleteCardFromBoard, moveTaskQuadrant, updateScheduledCard }: FerramentasTarefasProps) {
  const minimalistLayout = useMinimalistLayout();
    const tasksListMode = areaListMode(state, "tarefas");
    const openTasks = matrixTasks.filter(({ card }) => card.col !== "done");
    const doneTasks = matrixTasks.filter(({ card }) => card.col === "done");
    return (
      <main className="anim-rise pt-3">
        <BackPill onBack={() => setView("menu")} />
        {/* sem botão Adicionar no topo em Tarefas (decisão de
            19/12/2026, à noite, igual a Hábitos; nas outras
            áreas o padrão continua): o Nova tarefa fica logo
            abaixo da explicação do topo, antes da matriz */}
        <div className="mt-3">
          <TabHero
            why={POR_QUE_FAZER.tarefas}
            tutorial={TUTORIAL_TAREFAS}
            icon={ListChecks}
            leftIcon={Flag}
            title="Tarefas"
            subtitle={
              simpleMode
                ? "Suas tarefas organizadas pela matriz de Eisenhower, uma prioridade embaixo da outra. Cada uma pode ter prazo para realizar e prazo fatal — concluir vale +3 pontos."
                : "Suas tarefas organizadas pela matriz de Eisenhower, uma prioridade embaixo da outra — e interligadas com os Quadros: concluir num lugar conclui nos dois. Cada uma pode ter prazo para realizar e prazo fatal; concluir vale +3 pontos."
            }
          >
            <AreaTutorialButton
              variant="chip"
              icon={Grid2x2}
              label="Entender a matriz de Eisenhower"
              ariaLabel="Entender a matriz de Eisenhower: explicação detalhada dos quatro quadrantes, urgente e importante. Abrir."
              tutorial={TUTORIAL_EISENHOWER}
            />
          </TabHero>
        </div>

        {/* sem botão Calendário de prazos no topo (decisão de
            19/12/2026, à noite): o calendário continua logo
            abaixo da matriz, sem atalho remetendo a ele aqui
            em cima. O botãozinho de trocar a exibição mora
            logo acima da matriz, onde as tarefas começam */}

        {taskNotice && (
          <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
            <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            <p className="min-w-0 flex-1 text-base leading-snug">{taskNotice}</p>
          </div>
        )}

        {!taskOpen ? (
          <button
            type="button"
            onClick={() => setTaskOpen(true)}
            className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 text-lg font-extrabold"
          >
            <Plus size={22} strokeWidth={3} aria-hidden /> Nova tarefa
          </button>
        ) : (
          <section id="criar-tarefa" aria-label="Nova tarefa" className="anim-rise mt-4 scroll-mt-32 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-4">
            <h2 className="mb-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Nova tarefa
            </h2>
            <label htmlFor="nova-tarefa" className="text-base font-semibold">Qual é a tarefa?</label>
            <input
              id="nova-tarefa"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              maxLength={80}
              placeholder="Ex.: Ligar para o banco"
              autoComplete="off"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            {(
              [
                {
                  label: "A tarefa é urgente?",
                  hint: "Precisa ser resolvida logo, tem prazo apertado?",
                  value: taskUrgent,
                  set: setTaskUrgent,
                },
                {
                  label: "A tarefa é importante?",
                  hint: "Faz diferença de verdade para os seus objetivos?",
                  value: taskImportant,
                  set: setTaskImportant,
                },
              ] as const
            ).map((question) => (
              <div key={question.label} className="mt-4">
                <p className="text-base font-semibold">{question.label}</p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">{question.hint}</p>
                <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label={question.label}>
                  {[
                    { label: "Sim", value: true },
                    { label: "Não", value: false },
                  ].map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={question.value === option.value}
                      aria-label={`${question.label} ${option.label}`}
                      onClick={() => question.set(option.value)}
                      className={`rounded-full py-3.5 text-base font-bold ${
                        question.value === option.value
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : "bg-[var(--surface-2)] text-[var(--dim)]"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p role="status" className="mt-4 flex items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-base">
              <span
                aria-hidden
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: QUADRANTS.find((q) => q.key === taskQuadrant)?.color }}
              />
              <span>
                Vai para:{" "}
                <strong>{QUADRANTS.find((q) => q.key === taskQuadrant)?.label}</strong>{" "}
                <span className="text-[var(--dim)]">
                  ({QUADRANTS.find((q) => q.key === taskQuadrant)?.hint})
                </span>
              </span>
            </p>
            {!simpleMode && (
              <>
            <p className="mt-4 text-base font-semibold" id="tarefa-quadro-label">
              Está relacionada a algum quadro?
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="tarefa-quadro-label">
              {state.boards.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={taskBoardId === b.id}
                  aria-label={`Conectar tarefa ao quadro ${b.name}`}
                  onClick={(event) => preserveScrollDuring(() => setTaskBoardId(b.id), event.currentTarget)}
                  className={`flex min-h-11 items-center rounded-full px-4 text-base font-medium ${taskBoardId === b.id ? "bg-[var(--accent)] font-bold text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
                >
                  {b.name}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={taskBoardId === "avulsa"}
                aria-label="Tarefa avulsa, sem quadro: entra no quadro Tarefas avulsas"
                onClick={(event) => preserveScrollDuring(() => setTaskBoardId("avulsa"), event.currentTarget)}
                className={`flex min-h-11 items-center rounded-full px-4 text-base font-medium ${taskBoardId === "avulsa" ? "bg-[var(--accent)] font-bold text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
              >
                Avulsa, sem quadro
              </button>
              <button
                type="button"
                aria-expanded={taskNewBoardOpen}
                aria-label="Adicionar um novo quadro para esta tarefa"
                onClick={(event) => preserveScrollDuring(() => setTaskNewBoardOpen(!taskNewBoardOpen), event.currentTarget)}
                className="flex min-h-11 items-center gap-1 rounded-full border border-dashed border-[var(--border)] px-4 text-base font-medium text-[var(--accent)]"
              >
                <Plus size={16} aria-hidden /> Adicionar um novo
              </button>
            </div>
            {taskNewBoardOpen && (
              <div className="anim-rise mt-2.5 rounded-2xl bg-[var(--surface-2)]/60 px-3.5 py-3">
                <label htmlFor="novo-quadro-tarefa" className="text-sm font-semibold">
                  Nome do novo quadro
                </label>
                <input
                  id="novo-quadro-tarefa"
                  value={taskNewBoardName}
                  onChange={(e) => setTaskNewBoardName(e.target.value)}
                  maxLength={40}
                  placeholder="Ex.: Trabalho, Estudos, Viagem…"
                  className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                />
                <div className="mt-2.5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={createBoardForTask}
                    className="btn-primary h-11 flex-1 basis-0 rounded-full text-sm font-extrabold"
                  >
                    Criar e usar neste quadro
                  </button>
                  <button
                    type="button"
                    onClick={(event) => preserveScrollDuring(() => setTaskNewBoardOpen(false), event.currentTarget)}
                    className="h-11 flex-1 basis-0 rounded-full bg-[var(--surface)] text-sm font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              Avulsa entra em “Tarefas avulsas” — nada fica órfão.
            </p>
              </>
            )}
            <div className="mt-1 border-t border-[var(--border)]">
              <Toggle
                label="Para hoje"
                hint="Aparece no bloco Tarefas de hoje da tela inicial."
                value={taskToday}
                onChange={setTaskToday}
              />
            </div>
            {dateTimeFields("tarefa", taskDate, setTaskDate, taskTime, setTaskTime, taskFatal, setTaskFatal)}
            {!simpleMode && (
              <>
                <p className="mt-4 text-base font-semibold">
                  Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
                </p>
                <div className="mt-2">
                  <LabelEditor
                    defaultOpen
                    allLabels={taskAllLabels}
                    selected={taskLabels}
                    itemLabel="a nova tarefa"
                    onChange={(selected, nextAll) => { setTaskLabels(selected); setTaskAllLabels(nextAll); }}
                  />
                </div>
              </>
            )}
            {taskError && (
              <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">{taskError}</p>
            )}
            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={createTask}
                className="btn-primary flex-1 rounded-full py-3.5 text-base font-extrabold"
              >
                Criar tarefa
              </button>
              <button
                type="button"
                onClick={() => setTaskOpen(false)}
                className="rounded-full bg-[var(--surface-2)] px-5 py-3.5 text-base font-semibold"
              >
                Cancelar
              </button>
            </div>
            {!simpleMode && (
              <p className="mt-2.5 text-sm text-[var(--dim)]">
                Entra nos Quadros em A fazer (vermelho).
              </p>
            )}
          </section>
        )}

        {/* blocos ordenáveis de Tarefas (20/12/2026, depois):
            matriz e calendário trocam de lugar — calendário em
            cima ou embaixo — com a ordem salva; explicação e
            Nova tarefa ficam fixas em cima */}
        <BlocosOrdenaveis
          toolLabel="Tarefas"
          order={toolBlockOrder("tarefas", ["matriz", "calendario"])}
          onOrderChange={(next) => setToolBlockOrder("tarefas", next)}
          /* ícones de alternar visualização na mesma linha do
             Reordenar blocos: ele à esquerda, os ícones à
             direita (pedido do Maurício, 20/12/2026) */
          headerRight={
            <ViewModeToggle
              listMode={tasksListMode}
              tone="orange"
              label="as tarefas da matriz"
              detail="só o iconezinho, o nome e a caixa de marcar à direita de cada tarefa, sem outros detalhes"
              onToggle={() =>
                setAreaView("tarefas", tasksListMode ? "cartao" : "lista")
              }
            />
          }
          blocks={[
            {
              id: "matriz",
              label: "Matriz de Eisenhower",
              node: (
                <>

          {/* a matriz como no Meu Ritmo: nada de quadrados 2x2 — uma
              prioridade embaixo da outra, cabeçalho na cor dela
              (vermelho, laranja, amarelo, cinza) e os cards em
              largura total logo abaixo do título, para enxergar
              título, quadro e prazos sem apertar */}
          <div className="mt-2 space-y-5">
            {QUADRANTS.map((q) => {
              const tasks = openTasks
                .filter(({ card }) => card.quadrant === q.key)
                .sort((a, b) => compareByFatal(a.card, b.card));
              return (
                <section
                  key={q.key}
                  aria-label={`${q.label}: ${q.hint}. ${tasks.length} ${tasks.length === 1 ? "tarefa aberta" : "tarefas abertas"}.`}
                  className="overflow-hidden rounded-3xl border"
                  style={{
                    /* matriz clean nos dois modos (20/12/2026,
                       à noite): fundo transparente e só a
                       bordinha na cor do quadrante — vermelho,
                       laranja, amarelo e cinza, sempre, no
                       minimalista e no normal */
                    background: "transparent",
                    borderColor: q.color,
                  }}
                >
                  <div
                    className="flex items-center gap-3 px-4 py-3"
                    style={coloredHeaderStyle({
                      minimalistLayout,
                      color: q.color,
                      onColor: q.onColor,
                    })}
                  >
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                        {q.label}
                      </h2>
                      <p className="text-sm font-medium opacity-85">
                        {q.hint}
                        {tasks.some(({ card }) => card.fatalDeadline)
                          ? " · pelo prazo fatal"
                          : ""}
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full px-2 text-base font-extrabold"
                      style={coloredHeaderBadgeStyle(minimalistLayout)}
                    >
                      {tasks.length}
                    </span>
                  </div>
                  <div className="px-3 py-3">
                  {tasks.length === 0 ? (
                    <p className="px-1 py-1 text-base text-[var(--dim)]">Nada aqui.</p>
                  ) : tasksListMode ? (
                    <ul aria-label={`${q.label} em lista minimalista: o iconezinho, o nome e a caixa de marcar à direita de cada tarefa`}>
                      {tasks.map(({ board: taskBoard, card }) => (
                        <MinimalRow
                          key={card.id}
                          name={card.title}
                          icon={<ListChecks size={16} style={{ color: q.color }} />}
                          checked={false}
                          checkTone="orange"
                          ariaLabel={`Concluir tarefa ${card.title}, ${q.label}, ${flagsLabel(q.key)}, quadro ${taskBoard.name}`}
                          onClick={() => toggleTaskCard(taskBoard.id, card)}
                        />
                      ))}
                    </ul>
                  ) : (
                    <ul className="space-y-2.5">
                      {tasks.map(({ board: taskBoard, card }) => (
                        <li
                          key={card.id}
                          className="rounded-2xl bg-[var(--surface)] px-3.5 py-3.5"
                          style={{
                            borderLeft: `5px solid ${q.color}`,
                            ...((fatalDays(card, state.simDate) ?? 99) <= 1
                              ? { boxShadow: "inset 0 0 0 1.5px rgba(255,90,110,0.65)" }
                              : {}),
                          }}
                        >
                          <button
                            type="button"
                            aria-pressed={false}
                            aria-label={`Concluir tarefa ${card.title}, ${q.label}, ${flagsLabel(q.key)}${simpleMode ? "" : `, quadro ${taskBoard.name}, ${stageLabel(taskBoard, card.col)}`}${card.dueToday ? ", para hoje" : ""}${scheduledLabel(card, state.simDate) ? `, ${scheduledLabel(card, state.simDate)}` : ""}${fatalLabel(card, state.simDate) ? `, ${fatalLabel(card, state.simDate)}` : ""}`}
                            onClick={() => toggleTaskCard(taskBoard.id, card)}
                            className="flex w-full items-start gap-3 text-left"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block text-base font-semibold leading-snug">{card.title}</span>
                              <span className="mt-0.5 block text-sm text-[var(--dim)]">
                                {simpleMode
                                  ? q.label
                                  : `${taskBoard.name} · ${stageLabel(taskBoard, card.col)}`}
                                {card.dueToday
                                  ? card.scheduledDate && card.scheduledDate > state.simDate
                                    ? " · marcada p/ aparecer hoje"
                                    : " · hoje"
                                  : ""}
                              </span>
                              <TaskDatePills card={card} simDate={state.simDate} />
                            </span>
                            <span
                              aria-hidden
                              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-transparent"
                              style={{ border: "2px solid #ffa02e" }}
                            >
                              <Check size={16} strokeWidth={3.2} />
                            </span>
                          </button>
                          {!simpleMode && (
                            <div className="mt-2">
                              <LabelEditor
                                allLabels={state.labels}
                                selected={cardLabels(card)}
                                itemLabel={`a tarefa ${card.title}`}
                                onChange={(selected, allLabels) =>
                                  setCardLabels(taskBoard.id, card.id, selected, allLabels)
                                }
                              />
                            </div>
                          )}
                          {/* lançou no quadrante errado? move ali mesmo,
                              sem edição separada; reflete nos Quadros.
                              Excluir fica sempre visível, ao lado.
                              No card (não na lista simples) dá para
                              selecionar como Foco do dia dali mesmo. */}
                          <div className="mt-2 flex flex-wrap justify-between gap-2">
                            <button
                              type="button"
                              aria-expanded={confirmDeleteCardId === card.id}
                              aria-label={`Excluir tarefa ${card.title}`}
                              onClick={(event) => preserveScrollDuring(() => setConfirmDeleteCardId(confirmDeleteCardId === card.id ? null : card.id), event.currentTarget)}
                              className="flex h-9 min-h-0 items-center justify-center gap-1 rounded-full border border-[var(--border)] px-3 text-sm font-semibold text-[var(--danger)]"
                            >
                              <Trash2 size={14} aria-hidden /> Excluir
                            </button>
                            <DailyFocusSelectButton
                              title={card.title}
                              kind="tarefa"
                              locked={simpleMode && !freeUnlockOpened(state, "foco")}
                              selected={
                                dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "tarefa" &&
                                dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === card.id
                              }
                              onSelect={() => onSelectDailyFocus("tarefa", card.id)}
                            />
                            <button
                              type="button"
                              aria-expanded={movingTaskId === card.id}
                              aria-label={`Mover tarefa ${card.title} para outra prioridade da matriz. Agora está em ${q.label}.`}
                              onClick={(event) => preserveScrollDuring(() => setMovingTaskId(movingTaskId === card.id ? null : card.id), event.currentTarget)}
                              className="flex h-9 min-h-0 items-center justify-center gap-1 rounded-full border border-[var(--border)] px-3 text-sm font-semibold text-[var(--accent)]"
                            >
                              <ArrowRightLeft size={14} aria-hidden /> Mover
                            </button>
                          </div>
                          {confirmDeleteCardId === card.id && (
                            <DeleteConfirm
                              question={
                                simpleMode
                                  ? `Excluir a tarefa “${card.title}”? Ela some da matriz e da Hoje.`
                                  : `Excluir a tarefa “${card.title}”? Ela some da matriz, dos Quadros e da Hoje.`
                              }
                              confirmLabel="Excluir tarefa"
                              onConfirm={() => deleteCardFromBoard(taskBoard.id, card)}
                              onCancel={() => setConfirmDeleteCardId(null)}
                            />
                          )}
                          {movingTaskId === card.id && (
                            <div className="anim-rise mt-2" role="group" aria-label={`Para onde mover ${card.title}?`}>
                              <p className="text-xs font-medium text-[var(--dim)]">Mover para:</p>
                              <div className="mt-1.5 space-y-1.5">
                                {QUADRANTS.filter((dest) => dest.key !== q.key).map((dest) => (
                                  <button
                                    key={dest.key}
                                    type="button"
                                    aria-label={`Mover tarefa ${card.title} para ${dest.label}, ${flagsLabel(dest.key)}`}
                                    onClick={() => moveTaskQuadrant(taskBoard.id, card, dest.key)}
                                    className="flex min-h-0 w-full items-center gap-2 rounded-full bg-[var(--surface-2)] px-3 py-2 text-left text-sm font-semibold"
                                  >
                                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: dest.color }} />
                                    <span className="min-w-0 flex-1">
                                      {dest.label}
                                      <span className="block text-xs font-normal text-[var(--dim)]">{flagsLabel(dest.key)}</span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setTaskUrgent(q.key === "fazer" || q.key === "delegar");
                      setTaskImportant(q.key === "fazer" || q.key === "agendar");
                      setTaskOpen(true);
                    }}
                    aria-label={`Adicionar tarefa em ${q.label}`}
                    className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full border border-dashed text-base font-semibold"
                    style={{ borderColor: `color-mix(in srgb, ${q.color} 53%, transparent)`, color: q.color }}
                  >
                    <Plus size={16} aria-hidden /> Adicionar em {q.label}
                  </button>
                  </div>
                </section>
              );
            })}
          </div>

          {/* concluídas fora da lista (decisão de 20/12/2026):
              aqui fica só o link; a lista inteira mora na página
              própria, com filtro por mês, etiqueta, classificação
              e área — assim mil concluídas não empurram a matriz */}
          {doneTasks.length > 0 && (
            <button
              type="button"
              onClick={() => setView("tarefas-concluidas")}
              aria-label={`Clique aqui para ver as tarefas concluídas, ${doneTasks.length} ${doneTasks.length === 1 ? "tarefa guardada" : "tarefas guardadas"}, com filtro por mês, etiqueta, classificação${simpleMode ? "" : " e área"}`}
              className="mt-6 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 py-3 text-base font-bold text-[var(--accent)] underline decoration-[var(--accent)]/50 underline-offset-4"
            >
              <ListChecks size={18} aria-hidden />
              Clique aqui para ver as tarefas concluídas ({doneTasks.length})
              <ChevronRight size={16} aria-hidden />
            </button>
          )}
                </>
              ),
            },
            {
              id: "calendario",
              label: "Calendário de tarefas e prazos",
              node: (
                <>
          {/* calendário de tarefas e prazos logo abaixo da matriz:
              criou a tarefa e marcou o prazo aqui em cima, vê o mês
              inteiro aqui embaixo — sem misturar com os calendários
              dos hábitos, que ficam só nos Hábitos, com os tracinhos */}
          <div id="calendario-tarefas-prazos" className="mt-6 scroll-mt-32">
            <GeneralTasksCalendar state={state} />
          </div>

          {(() => {
            const scheduled = matrixTasks
              .filter(
                ({ card }) =>
                  (card.scheduledDate || card.fatalDeadline) && card.col !== "done",
              )
              .sort((a, b) => compareByFatal(a.card, b.card));
            if (scheduled.length === 0) return null;
            return (
              <section aria-label="Datas e prazos fatais" className="mt-6">
                <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  <Flag size={18} className="text-[#ff8a97]" aria-hidden /> Datas e prazos fatais
                </h2>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  Ordenado pelo prazo fatal, o mais perto primeiro. Quando o dia chega, volta para Tarefas de hoje; na agenda, o assistente pessoal lembra.
                </p>
                <ul className="mt-3 space-y-2">
                  {scheduled.map(({ board: taskBoard, card }) => (
                    <li
                      key={card.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-medium">{card.title}</span>
                          {!simpleMode && (
                            <span className="block text-xs text-[var(--dim)]">
                              {taskBoard.name}
                            </span>
                          )}
                          <TaskDatePills card={card} simDate={state.simDate} />
                        </span>
                        {(fatalDays(card, state.simDate) ?? 99) <= 3 && (
                          <span className="shrink-0 rounded-full px-3 py-1.5 text-xs font-bold" style={{ color: fatalColor(card, state.simDate), background: "rgba(255,90,110,0.14)" }}>
                            {(fatalDays(card, state.simDate) ?? 0) < 0 ? "venceu" : (fatalDays(card, state.simDate) ?? 0) === 0 ? "é hoje" : "perto"}
                          </span>
                        )}
                        <button
                          type="button"
                          aria-expanded={confirmDeleteCardId === card.id}
                          aria-label={`Excluir tarefa ${card.title}`}
                          onClick={(event) => preserveScrollDuring(() => setConfirmDeleteCardId(confirmDeleteCardId === card.id ? null : card.id), event.currentTarget)}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--danger)]"
                        >
                          <Trash2 size={16} aria-hidden />
                        </button>
                      </div>
                      {confirmDeleteCardId === card.id && (
                        <DeleteConfirm
                          question={
                            simpleMode
                              ? `Excluir a tarefa “${card.title}”? Ela some da matriz e da Hoje.`
                              : `Excluir a tarefa “${card.title}”? Ela some da matriz, dos Quadros e da Hoje.`
                          }
                          confirmLabel="Excluir tarefa"
                          onConfirm={() => deleteCardFromBoard(taskBoard.id, card)}
                          onCancel={() => setConfirmDeleteCardId(null)}
                        />
                      )}
                      {card.scheduledDate && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`agenda-hora-${card.id}`}
                          className="text-sm font-medium text-[var(--dim)]"
                        >
                          Horário
                        </label>
                        <input
                          id={`agenda-hora-${card.id}`}
                          type="time"
                          value={card.scheduledTime ?? ""}
                          aria-label={`Horário de ${card.title} na agenda`}
                          onChange={(e) =>
                            updateScheduledCard(taskBoard.id, card.id, {
                              scheduledTime: e.target.value || undefined,
                            })
                          }
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-sm font-semibold outline-none focus:border-[var(--accent)]"
                        />
                        <button
                          type="button"
                          aria-pressed={card.inAgenda === true}
                          aria-label={
                            card.inAgenda
                              ? `Tirar ${card.title} da agenda`
                              : `Inserir ${card.title} na agenda, com lembrete no dia`
                          }
                          onClick={() =>
                            updateScheduledCard(taskBoard.id, card.id, {
                              inAgenda: !card.inAgenda,
                            })
                          }
                          className={`rounded-full px-3.5 py-2 text-sm font-bold ${
                            card.inAgenda
                              ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                              : "bg-[var(--surface-2)] text-[var(--accent)]"
                          }`}
                        >
                          {card.inAgenda ? "Na agenda ✓" : "Inserir na agenda"}
                        </button>
                      </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })()}
                </>
              ),
            },
          ]}
        />

        <p className="mt-5 text-sm text-[var(--dim)]">
          Por voz: “cria tarefa ligar pro banco urgente e importante para amanhã, prazo fatal sexta”, “move… para agendar”, “remarca… para amanhã às 9h e insere na agenda”.
        </p>
      </main>
    );
}
