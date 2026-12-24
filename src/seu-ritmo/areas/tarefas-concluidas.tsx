/* Área: página das tarefas concluídas (decisão de 20/12/2026).
   A tela de Tarefas não lista mais as concluídas — com o tempo
   seriam mil itens empurrando o que falta fazer. No lugar fica
   só o link "Clique aqui para ver as tarefas concluídas", que
   abre esta página: todas as concluídas, filtráveis por mês,
   etiqueta, classificação da matriz e área/quadro (a área só
   aparece no Completo, onde os Quadros existem; no Simples os
   outros três filtros valem igual). Tocar numa concluída
   reabre a tarefa, e excluir continua com confirmação — o
   mesmo gesto de antes, só mudou de lugar. As regras puras de
   filtro moram em tarefas-concluidas-regras.ts; quem grava no
   estado é Ferramentas, pelos callbacks. */
import { useState } from "react";
import { Check, Flag, ListChecks, Trash2, X } from "lucide-react";
import { BackPill, DeleteConfirm, TabHero } from "./compartilhado";
import { LabelChips } from "./etiquetas";
import { MinimalRow } from "./lista-minimalista";
import { QUADRANTS, type BoardCard } from "./quadros-regras";
import {
DONE_TASK_FILTERS_ALL,
doneTaskDateLabel,
doneTaskFilterOptions,
filterDoneTasks,
type DoneTask,
type DoneTaskFilterOption,
type DoneTaskFilters,
} from "./tarefas-concluidas-regras";
import { TUTORIAL_TAREFAS } from "./tutoriais";

function FilterGroup({
  title,
  options,
  total,
  value,
  onChange,
}: {
  title: string;
  options: DoneTaskFilterOption[];
  /* total de concluídas, para o chip Todas (etiqueta conta em
     dobro quem tem duas, então não é a soma das opções) */
  total: number;
  value: string;
  onChange: (key: string) => void;
}) {
  if (options.length === 0) return null;
  const chips: DoneTaskFilterOption[] = [{ key: "todas", label: "Todas", count: total }, ...options];
  return (
    <div className="mt-4">
      <p className="text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Filtrar tarefas concluídas por ${title.toLowerCase()}`}>
        {chips.map((chip) => {
          const active = value === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              aria-label={`${title}: ${chip.label}, ${chip.count} ${chip.count === 1 ? "tarefa concluída" : "tarefas concluídas"}`}
              onClick={() => onChange(chip.key)}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-4 text-base ${
                active
                  ? "bg-[var(--accent)] font-bold text-[var(--on-accent)]"
                  : "bg-[var(--surface-2)] font-medium text-[var(--dim)]"
              }`}
            >
              {chip.label}
              <span className={active ? "text-sm font-bold opacity-80" : "text-sm opacity-70"}>
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TarefasConcluidas({
  doneTasks,
  simDate,
  simpleMode,
  listMode,
  onBack,
  onReopen,
  onDelete,
  confirmDeleteCardId,
  setConfirmDeleteCardId,
}: {
  doneTasks: DoneTask[];
  simDate: string;
  simpleMode: boolean;
  /* mesma forma de ver escolhida em Tarefas: lista ou cartão */
  listMode: boolean;
  onBack: () => void;
  onReopen: (boardId: string, card: BoardCard) => void;
  onDelete: (boardId: string, card: BoardCard) => void;
  confirmDeleteCardId: string | null;
  setConfirmDeleteCardId: (id: string | null) => void;
}) {
  const options = doneTaskFilterOptions(doneTasks);
  /* abre já no mês corrente quando há concluída nele; senão,
     em Todas, para nada nascer escondido */
  const [filters, setFilters] = useState<DoneTaskFilters>(() => {
    const currentMonth = simDate.slice(0, 7);
    return options.months.some((month) => month.key === currentMonth)
      ? { ...DONE_TASK_FILTERS_ALL, month: currentMonth }
      : DONE_TASK_FILTERS_ALL;
  });
  const [notice, setNotice] = useState<string | null>(null);
  const visible = filterDoneTasks(doneTasks, filters);
  const filtering =
    filters.month !== "todas" ||
    filters.label !== "todas" ||
    filters.quadrant !== "todas" ||
    filters.area !== "todas";

  function reopen(boardId: string, card: BoardCard) {
    onReopen(boardId, card);
    setNotice(`“${card.title}” reaberta: voltou para a lista de Tarefas, pendente de novo.`);
  }

  return (
    <main className="anim-rise pt-3">
      <BackPill onBack={onBack} label="Voltar para Tarefas" />
      <div className="mt-3">
        <TabHero
          tutorial={TUTORIAL_TAREFAS}
          icon={ListChecks}
          leftIcon={Flag}
          title="Tarefas concluídas"
          subtitle={
            simpleMode
              ? "Tudo o que você já concluiu, guardado fora da lista principal. Filtre por mês, etiqueta ou classificação; tocar numa tarefa reabre ela."
              : "Tudo o que você já concluiu, guardado fora da lista principal. Filtre por mês, etiqueta, classificação ou área; tocar numa tarefa reabre ela."
          }
        />
      </div>

      {notice && (
        <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
          <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1 text-base leading-snug">{notice}</p>
        </div>
      )}

      <section aria-label="Filtros das tarefas concluídas" className="mt-2">
        <FilterGroup
          title="Mês"
          options={options.months}
          total={doneTasks.length}
          value={filters.month}
          onChange={(month) => setFilters({ ...filters, month })}
        />
        <FilterGroup
          title="Etiqueta"
          options={options.labels}
          total={doneTasks.length}
          value={filters.label}
          onChange={(label) => setFilters({ ...filters, label })}
        />
        <FilterGroup
          title="Classificação"
          options={options.quadrants}
          total={doneTasks.length}
          value={filters.quadrant}
          onChange={(quadrant) => setFilters({ ...filters, quadrant })}
        />
        {!simpleMode && (
          <FilterGroup
            title="Área"
            options={options.areas}
          total={doneTasks.length}
            value={filters.area}
            onChange={(area) => setFilters({ ...filters, area })}
          />
        )}
        {filtering && (
          <button
            type="button"
            onClick={() => setFilters(DONE_TASK_FILTERS_ALL)}
            aria-label="Limpar filtros das tarefas concluídas e mostrar todas"
            className="mt-4 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
          >
            <X size={16} aria-hidden /> Limpar filtros
          </button>
        )}
      </section>

      <p role="status" className="mt-5 text-sm font-semibold text-[var(--dim)]">
        {visible.length === doneTasks.length
          ? `${doneTasks.length} ${doneTasks.length === 1 ? "tarefa concluída" : "tarefas concluídas"}`
          : `${visible.length} de ${doneTasks.length} tarefas concluídas com esses filtros`}
      </p>

      {visible.length === 0 ? (
        <div className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5 text-center">
          <p className="text-base font-semibold">Nenhuma tarefa concluída com esses filtros.</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Troque um filtro ou limpe todos para ver a lista inteira.
          </p>
          <button
            type="button"
            onClick={() => setFilters(DONE_TASK_FILTERS_ALL)}
            aria-label="Limpar filtros e mostrar todas as tarefas concluídas"
            className="btn-primary mt-4 min-h-11 rounded-full px-5 text-base font-extrabold"
          >
            Mostrar todas
          </button>
        </div>
      ) : listMode ? (
        <ul
          className="mt-1.5"
          aria-label="Tarefas concluídas em lista minimalista: riscadas, o iconezinho, o nome e a caixa marcada à direita"
        >
          {visible.map(({ board: taskBoard, card }) => {
            const quadrant = QUADRANTS.find((q) => q.key === card.quadrant);
            return (
              <MinimalRow
                key={card.id}
                name={card.title}
                icon={
                  <ListChecks
                    size={16}
                    style={quadrant ? { color: quadrant.color } : undefined}
                  />
                }
                checked
                checkTone="orange"
                muted
                below={
                  <span className="block text-xs text-[var(--dim)]">
                    {quadrant?.label}
                    {simpleMode ? "" : ` · ${taskBoard.name}`} · concluída em{" "}
                    {doneTaskDateLabel(card)}
                  </span>
                }
                ariaLabel={`Reabrir tarefa ${card.title}${simpleMode ? "" : `, quadro ${taskBoard.name}`}`}
                onClick={() => reopen(taskBoard.id, card)}
              />
            );
          })}
        </ul>
      ) : (
        <ul className="mt-3 space-y-2">
          {visible.map(({ board: taskBoard, card }) => (
            <li key={card.id}>
              <div className="flex items-stretch gap-2">
                <button
                  type="button"
                  aria-pressed={true}
                  aria-label={
                    simpleMode
                      ? `Reabrir tarefa ${card.title}`
                      : `Reabrir tarefa ${card.title}, quadro ${taskBoard.name}`
                  }
                  onClick={() => reopen(taskBoard.id, card)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 px-3.5 py-3 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium leading-snug text-[var(--dim)] line-through">
                      {card.title}
                    </span>
                    <span className="block text-xs text-[var(--dim)]">
                      {QUADRANTS.find((q) => q.key === card.quadrant)?.label}
                      {simpleMode ? "" : ` · ${taskBoard.name}`} · concluída em{" "}
                      {doneTaskDateLabel(card)}
                    </span>
                    <LabelChips labels={card.labels} />
                  </span>
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[var(--orange-fill)] bg-[var(--orange-fill)] text-[#2b1602] shadow-[0_6px_18px_rgba(255,160,46,0.30)]">
                    <Check size={16} strokeWidth={3.2} />
                  </span>
                </button>
                <button
                  type="button"
                  aria-expanded={confirmDeleteCardId === card.id}
                  aria-label={`Excluir tarefa concluída ${card.title}`}
                  onClick={() =>
                    setConfirmDeleteCardId(confirmDeleteCardId === card.id ? null : card.id)
                  }
                  className="flex w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--danger)]"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </div>
              {confirmDeleteCardId === card.id && (
                <DeleteConfirm
                  question={`Excluir a tarefa concluída “${card.title}”?`}
                  confirmLabel="Excluir tarefa"
                  onConfirm={() => {
                    onDelete(taskBoard.id, card);
                    setNotice(`Tarefa concluída “${card.title}” excluída.`);
                  }}
                  onCancel={() => setConfirmDeleteCardId(null)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
