/* Hoje → bloco Tarefas de hoje: tarefas do dia pela matriz de Eisenhower, lista simples ou cartão, feita fica visível e riscada até o fim do dia. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import { freeUnlockOpened, type SimState } from "./estado";
import { LabelTag, cardLabels } from "./etiquetas";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
import { addDaysKey, simulationDateLabel } from "./formatacao";
import { HomeViewSwitchButton } from "./hoje-componentes";
import { QUADRANTS, TaskDatePills, compareByFatal, fatalDays, fatalLabel, scheduledLabel, type BoardCard } from "./quadros-regras";
import { preserveScrollDuring } from "./rolagem";
import { Check, ChevronDown, ListChecks, Plus } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface BlocoTarefasHojeProps {
  state: SimState;
  doneTasksOpen: boolean;
  simpleMode: boolean;
  onSetHomeTasksView: (view: "cartao" | "lista") => void;
  onToggleTask: (cardId: string) => void;
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  setDoneTasksOpen: Dispatch<SetStateAction<boolean>>;
  onAddTask: () => void;
  onGoTarefas: () => void;
}

export function BlocoTarefasHoje({ state, doneTasksOpen, simpleMode, onSetHomeTasksView, onToggleTask, onSelectDailyFocus, setDoneTasksOpen, onAddTask, onGoTarefas }: BlocoTarefasHojeProps) {
  return (
  (() => {
    const todayTasks = state.boards.flatMap((b) =>
      b.cards
        .filter(
          (c) =>
            c.quadrant &&
            c.dueToday &&
            /* marcada fica visível durante o dia; no dia seguinte
               sai da inicial e só ficam as não feitas (que
               continuam aparecendo até serem feitas) */
            (c.col !== "done" || !c.doneDate || c.doneDate === state.simDate),
        )
        .map((c) => ({ board: b, card: c })),
    );
    /* ordem de prioridade pela cor: vermelhas (Fazer imediatamente),
       laranjas (Agendar), amarelas (Delegar) e cinzas
       (Descartar) por último — laranja vencendo hoje continua
       depois das vermelhas. Dentro de cada cor, ordena pelo
       prazo: a que vence primeiro (prazo fatal) fica no topo. */
    const priorityRank = (c: BoardCard) =>
      c.quadrant === "fazer" ? 0 : c.quadrant === "agendar" ? 1 : c.quadrant === "delegar" ? 2 : 3;
    /* concluída vai para o final de todas as tarefas, lá
       embaixo, toda cinza e riscada (decisão de 19/12/2026) */
    const orderedTasks = [...todayTasks].sort(
      (a, b) =>
        Number(a.card.col === "done") - Number(b.card.col === "done") ||
        priorityRank(a.card) - priorityRank(b.card) ||
        compareByFatal(a.card, b.card),
    );
    const done = todayTasks.filter(({ card }) => card.col === "done");
    /* nasce na lista simples; o botãozinho alterna para o
       cartão detalhado e a escolha fica salva
       (settings.homeTasksView, decisão de 20/12/2026) */
    const tasksListMode = state.settings.homeTasksView !== "cartao";
    const visibleTasks = doneTasksOpen
      ? orderedTasks
      : orderedTasks.filter(({ card }) => card.col !== "done");
    return (
      <section
        id="tarefas-de-hoje"
        aria-label="Tarefas de hoje"
        className="relative scroll-mt-32 overflow-hidden rounded-[24px] border border-[var(--orange-fill)]/25 px-4 py-4 shadow-[0_14px_40px_rgba(255,140,20,0.10)]"
        style={{
          background:
            "radial-gradient(300px 170px at 18% 0%, rgba(255,140,20,0.18), transparent 70%), var(--card-tasks-base)",
        }}
      >
        {/* bloco único como o de hábitos (20/12/2026):
            quadradinho laranja com a lista, título branco e
            quantas feitas do dia embaixo; sem o + e sem a
            matriz no cabeçalho — a matriz fica no fim do
            bloco, em "Ver a matriz". O recolher do bloco
            fica no cantinho, no Completo. */}
        <div className={`flex items-center gap-3 ${simpleMode ? "pr-12" : "pr-24"}`}>
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[var(--text)] shadow-[0_8px_22px_rgba(255,140,20,0.35)]"
            style={{ background: "linear-gradient(145deg, #ffa02e, #e85d04)" }}
          >
            <ListChecks size={24} strokeWidth={2.2} />
          </span>
          <span className="min-w-0 flex-1">
            <h2
              className="truncate text-lg font-extrabold leading-tight text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Tarefas de hoje
            </h2>
            <span className="mt-0.5 block text-sm leading-tight text-[var(--dim)]">
              {todayTasks.length === 0 ? (
                "Nenhuma para hoje"
              ) : (
                <>
                  <strong className="font-bold text-[var(--orange)]">{done.length}</strong>{" "}
                  de {todayTasks.length}{" "}
                  {done.length === 1 ? "feita" : "feitas"}
                </>
              )}
            </span>
          </span>
        </div>
        {/* trocar lista/card ao lado do recolher do bloco */}
        {todayTasks.length > 0 && (
          <HomeViewSwitchButton
            listMode={tasksListMode}
            label="as tarefas de hoje"
            simpleMode={simpleMode}
            tone="orange"
            onToggle={() => onSetHomeTasksView(tasksListMode ? "cartao" : "lista")
            }
          />
        )}
        {todayTasks.length === 0 ? (
          <p className="mt-2 text-base text-[var(--dim)]">
            Nenhuma tarefa para hoje. Quando quiser, crie uma em
            Adicionar tarefa, aqui embaixo.
          </p>
        ) : (
          /* lista simples (como nasce): linhas dentro do bloco,
             divididas como as dos hábitos, só check redondo,
             iconezinho e nome. Cartão detalhado: cardzinho com
             prazo, etiqueta da prioridade e demais detalhes,
             dentro do mesmo bloco. Feita vai para o final,
             cinza e riscada, nos dois modos. */
          <ul
            className={
              tasksListMode
                ? "mt-1 divide-y divide-white/[0.07]"
                : "mt-2.5 space-y-2.5"
            }
            aria-label={
              tasksListMode
                ? "Tarefas de hoje em lista simples"
                : "Tarefas de hoje em cartões detalhados"
            }
          >
            {visibleTasks.map(({ board, card }) => {
              const quadrant = QUADRANTS.find((q) => q.key === card.quadrant);
              const isDone = card.col === "done";
              const tagLabel =
                card.quadrant === "fazer"
                  ? "Urgente"
                  : card.quadrant === "agendar"
                    ? "Agendar"
                    : card.quadrant === "delegar"
                      ? "Delegar"
                      : "Descartar";
              const subtitle =
                fatalLabel(card, state.simDate) ??
                scheduledLabel(card, state.simDate) ??
                (!simpleMode ? board.name : null);
              const taskAriaLabel = `${isDone ? "Reabrir" : "Concluir"} tarefa ${card.title}${isDone ? ", feita hoje, sai da tela inicial amanhã" : ""}${quadrant ? `, ${quadrant.label}` : ""}${simpleMode ? "" : `, quadro ${board.name}`}${!simpleMode && cardLabels(card).length > 0 ? `, etiquetas ${cardLabels(card).join(", ")}` : ""}${scheduledLabel(card, state.simDate) ? `, ${scheduledLabel(card, state.simDate)}` : ""}${fatalLabel(card, state.simDate) ? `, ${fatalLabel(card, state.simDate)}` : ""}`;
              /* check menor do lado direito, igual ao de
                 hábitos (20/12/2026): círculo verde
                 preenchido quando feita, contorno quando
                 não — nos dois modos de ver, e a linha
                 inteira continua tocável */
              const taskCheck = (
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isDone
                      ? "bg-[var(--orange-fill)] text-[#2b1602] shadow-[0_6px_18px_rgba(255,160,46,0.35)]"
                      : "border-2 border-[var(--orange-fill)]/70 text-transparent"
                  }`}
                >
                  <Check size={16} strokeWidth={3.2} />
                </span>
              );
              if (tasksListMode) {
                return (
                  <li key={card.id}>
                    <button
                      type="button"
                      aria-pressed={isDone}
                      aria-label={taskAriaLabel}
                      onClick={() => onToggleTask(card.id)}
                      className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
                    >
                      <span
                        aria-hidden
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-2)] ${isDone ? "opacity-60 grayscale" : ""}`}
                      >
                        <ListChecks
                          size={16}
                          style={{ color: quadrant?.color ?? "#ffa02e" }}
                        />
                      </span>
                      <span
                        className={`min-w-0 flex-1 text-base font-semibold leading-snug ${isDone ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {card.title}
                      </span>
                      {taskCheck}
                    </button>
                  </li>
                );
              }
              return (
                <li
                  key={card.id}
                  className={`overflow-hidden rounded-[20px] border shadow-[0_10px_28px_rgba(0,0,0,0.28)] ${
                    isDone
                      ? "border-[var(--border)]/60 grayscale"
                      : (fatalDays(card, state.simDate) ?? 99) <= 1
                        ? "border-[#ff5a6e]/50"
                        : "border-[var(--orange-fill)]/20"
                  }`}
                  style={{
                    background:
                      "radial-gradient(260px 120px at 0% 0%, rgba(255,140,20,0.16), transparent 70%), var(--card-tasks-base)",
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={isDone}
                    aria-label={taskAriaLabel}
                    onClick={() => onToggleTask(card.id)}
                    className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span
                        className={`line-clamp-2 text-base font-semibold leading-snug ${isDone ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {card.title}
                      </span>
                      {subtitle && (
                        <span className={`mt-0.5 block text-sm leading-tight text-[var(--dim)] ${isDone ? "line-through" : ""}`}>
                          {subtitle}
                        </span>
                      )}
                      {!simpleMode && cardLabels(card).length > 0 && (
                        <span className="mt-1.5 flex flex-wrap gap-1.5">
                          {cardLabels(card).map((label) => (
                            <LabelTag key={label} label={label} />
                          ))}
                        </span>
                      )}
                      {!isDone && <TaskDatePills card={card} simDate={state.simDate} />}
                      {!isDone && card.scheduledDate && card.scheduledDate > state.simDate && (
                        <span className="mt-1.5 block text-xs font-semibold text-[var(--gold)]">
                          Está aqui porque foi marcada para aparecer hoje; o
                          prazo para realizar continua sendo{" "}
                          {card.scheduledDate === addDaysKey(state.simDate, 1)
                            ? "amanhã"
                            : simulationDateLabel(card.scheduledDate)}
                          .
                        </span>
                      )}
                    </span>
                    {/* direita do cartão: etiqueta da prioridade
                        em cima e o check embaixo, igual ao de
                        hábitos, fácil de bater o dedo */}
                    <span className="flex shrink-0 flex-col items-end justify-between gap-2 self-stretch">
                      {quadrant ? (
                        <span
                          aria-hidden
                          className="rounded-full px-3 py-1 text-xs font-bold"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${quadrant.color} 17%, transparent)`,
                            color: isDone ? "var(--dim)" : quadrant.color,
                          }}
                        >
                          {tagLabel}
                        </span>
                      ) : (
                        <span aria-hidden />
                      )}
                      {taskCheck}
                    </span>
                  </button>
                  {/* card da tarefa na Hoje: selecionar como
                      Foco do dia dali mesmo; na lista simples
                      não aparece, para não poluir */}
                  {(!isDone ||
                    (dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "tarefa" &&
                      dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === card.id)) && (
                    <div className="flex px-4 pb-3">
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
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {done.length > 0 && (
          <button
            type="button"
            aria-expanded={doneTasksOpen}
            aria-label={
              doneTasksOpen
                ? "Recolher tarefas concluídas"
                : `Mostrar tarefas concluídas, ${done.length} ${done.length === 1 ? "tarefa feita hoje, riscada embaixo" : "tarefas feitas hoje, riscadas embaixo"}`
            }
            onClick={(event) => preserveScrollDuring(() => setDoneTasksOpen((v) => !v), event.currentTarget)}
            className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
          >
            <Check size={16} strokeWidth={3} className="text-[var(--green)]" aria-hidden />
            {doneTasksOpen
              ? "Recolher tarefas concluídas"
              : "Mostrar tarefas concluídas"}
            <ChevronDown
              size={16}
              aria-hidden
              className={`transition-transform ${doneTasksOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
        {/* botãozinho de adicionar embaixo das tarefas,
            antes de Ver a matriz (20/12/2026): abre Tarefas
            já no formulário de Nova tarefa, nos dois modos */}
        <button
          type="button"
          onClick={onAddTask}
          aria-label="Adicionar tarefa: abrir o formulário de Nova tarefa em Tarefas"
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-3xl border border-dashed border-[var(--orange-fill)]/45 py-2.5 text-sm font-semibold text-[var(--orange)]"
        >
          <Plus size={16} aria-hidden /> Adicionar tarefa
        </button>
        {/* matriz no fim das tarefas (20/12/2026): é lá que
            se vê tudo por prioridade */}
        <div className="mt-3 flex justify-center border-t border-[var(--border)]/60 pt-3.5">
          <button
            type="button"
            onClick={onGoTarefas}
            aria-label="Ver a matriz de Eisenhower em Tarefas: todas as tarefas por prioridade, e onde criar uma nova"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--orange-fill)]/55 px-5 text-base font-extrabold text-[var(--orange)]"
          >
            <span aria-hidden className="grid shrink-0 grid-cols-2 gap-[2.5px]">
              {QUADRANTS.map((q) => (
                <span
                  key={q.key}
                  className="h-[8px] w-[8px] rounded-[2.5px]"
                  style={{ backgroundColor: q.color }}
                />
              ))}
            </span>
            Ver a matriz
          </button>
        </div>
      </section>
    );
  })()
  );
}
