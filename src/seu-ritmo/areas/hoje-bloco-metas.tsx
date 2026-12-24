/* Hoje → bloco Metas na tela inicial: percentual dos checks do plano de cada meta maior, toque abre a página da meta. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import type { SimState } from "./estado";
import { HORIZONS, NO_HORIZON_STYLE, daysUntil, horizonOf } from "./metas-habitos";
import { ChevronRight, Target } from "lucide-react";

export interface BlocoMetasHojeProps {
  state: SimState;
  onGoGoals: (goalId?: string | undefined) => void;
}

export function BlocoMetasHoje({ state, onGoGoals }: BlocoMetasHojeProps) {
  return (
  (() => {
    const goals = state.bigGoals;
    const totalSteps = goals.reduce((sum, g) => sum + g.plan.length, 0);
    const doneSteps = goals.reduce((sum, g) => sum + g.plan.filter((st) => st.done).length, 0);
    const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
    const late = goals.filter((g) => {
      if (!g.deadline) return false;
      const complete = g.plan.length > 0 && g.plan.every((st) => st.done);
      return !complete && daysUntil(g.deadline, state.simDate) < 0;
    });
    const groups = [
      ...HORIZONS.map((horizon) => ({
        key: horizon.key as string,
        label: `${horizon.label} · ${horizon.hint}`,
        style: horizon,
        goals: goals.filter((g) => horizonOf(g, state.simDate) === horizon.key),
      })),
      {
        key: "sem-prazo",
        label: "Sem prazo definido",
        style: NO_HORIZON_STYLE,
        goals: goals.filter((g) => horizonOf(g, state.simDate) === null),
      },
    ].filter((group) => group.goals.length > 0);
    return (
      <section aria-label="Metas de curto, médio e longo prazo" className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <button
          type="button"
          onClick={() => onGoGoals()}
          aria-label={
            goals.length === 0
              ? "Metas: nenhuma meta criada ainda. Toque para criar sua primeira meta de curto, médio ou longo prazo."
              : `Metas: ${goals.length} ${goals.length === 1 ? "meta" : "metas"}, ${pct}% dos checks do plano cumpridos${late.length > 0 ? `, ${late.length} atrasada${late.length === 1 ? "" : "s"} em relação ao prazo` : ""}. Toque para abrir a área de Metas.`
          }
          className="block w-full text-left"
        >
          <span className="flex items-center justify-between gap-3 pr-12">
            <span className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Target size={20} aria-hidden />
              </span>
              <span>
                <span className="block text-lg font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>Metas</span>
                <span className="flex flex-wrap items-center gap-x-2 text-sm text-[var(--dim)]">
                  {HORIZONS.map((horizon) => (
                    <span key={horizon.key} className="flex items-center gap-1">
                      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: horizon.color }} />
                      <span style={{ color: horizon.color }} className="font-semibold">{horizon.label.toLowerCase()}</span>
                    </span>
                  ))}
                </span>
              </span>
            </span>
            {goals.length > 0 && (
              <span className="text-right">
                <span className="block text-3xl font-extrabold leading-none text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>
                  {pct}%
                </span>
                <span className="block text-xs text-[var(--dim)]">dos checks do plano</span>
              </span>
            )}
          </span>
          {goals.length === 0 ? (
            <span className="mt-3 block text-base text-[var(--dim)]">
              Nenhuma meta ainda. Toque para criar a primeira — 21 dias, 90
              dias ou 1 ano, com plano da IA para dar check.
            </span>
          ) : (
            <span
              className="mt-3 block h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Percentual de cumprimento dos checks do plano: ${pct}%`}
            >
              <span className="block h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
            </span>
          )}
        </button>
        {goals.length > 0 && (
          <div className="mt-3 space-y-3.5">
            {groups.map((group) => (
              <div key={group.key}>
                <p
                  className="flex items-center gap-1.5 text-sm font-extrabold"
                  style={{ color: group.style.color }}
                >
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: group.style.color }} />
                  {group.label}
                  <span className="font-semibold text-[var(--dim)]">
                    · {group.goals.length} {group.goals.length === 1 ? "meta" : "metas"}
                  </span>
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {group.goals.map((g) => {
                    const done = g.plan.filter((st) => st.done).length;
                    const goalPct = g.plan.length > 0 ? Math.round((done / g.plan.length) * 100) : null;
                    const days = g.deadline ? daysUntil(g.deadline, state.simDate) : null;
                    const complete = g.plan.length > 0 && done === g.plan.length;
                    return (
                      <li key={g.id}>
                          {/* na Hoje a meta só abre a página dela;
                              excluir fica na área de Metas */}
                          <button
                            type="button"
                            onClick={() => onGoGoals(g.id)}
                            aria-label={`Abrir a página da meta ${g.name}, ${group.label.toLowerCase()}${goalPct !== null ? `, ${done} de ${g.plan.length} checks, ${goalPct} por cento` : ", sem plano ainda"}${complete ? ", concluída" : days !== null && days < 0 ? `, atrasada há ${Math.abs(days)} ${Math.abs(days) === 1 ? "dia" : "dias"}` : ""}`}
                            className="flex w-full min-w-0 items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left"
                            style={{ borderColor: `color-mix(in srgb, ${group.style.color} 27%, transparent)`, borderLeft: `4px solid ${group.style.color}`, background: "var(--surface-2)" }}
                          >
                            <span className="min-w-0">
                              <span className="line-clamp-2 text-base font-semibold">{g.name}</span>
                              <span className="block text-sm text-[var(--dim)]">
                                {goalPct !== null ? `${done} de ${g.plan.length} checks` : "sem plano ainda"}
                                {state.habits.some((h) => h.bigGoalId === g.id)
                                  ? " · hábito ligado avança o check"
                                  : ""}
                              </span>
                            </span>
                            {complete ? (
                              <span className="shrink-0 rounded-full bg-[var(--green-soft)] px-2.5 py-1 text-sm font-bold text-[var(--green)]">concluída</span>
                            ) : days !== null && days < 0 ? (
                              <span className="shrink-0 rounded-full bg-[var(--danger-fill)]/15 px-2.5 py-1 text-sm font-bold text-[var(--danger)]">
                                atrasada há {Math.abs(days)} {Math.abs(days) === 1 ? "dia" : "dias"}
                              </span>
                            ) : (
                              <span className="flex shrink-0 items-center gap-0.5 text-base font-extrabold" style={{ color: group.style.color }}>
                                {goalPct !== null ? `${goalPct}%` : "—"}
                                <ChevronRight size={16} aria-hidden />
                              </span>
                            )}
                          </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {late.length > 0 && (
              <p className="rounded-2xl bg-[var(--danger-fill)]/15 px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]" role="status">
                {late.length === 1
                  ? `“${late[0]?.name}” passou do prazo. Toque nela para ajustar o plano ou o prazo, sem culpa.`
                  : `${late.length} metas passaram do prazo. Toque numa delas para ajustar planos ou prazos, sem culpa.`}
              </p>
            )}
          </div>
        )}
      </section>
    );
  })()
  );
}
