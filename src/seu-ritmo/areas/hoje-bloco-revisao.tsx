/* Hoje → bloco Revisão do dia na tela inicial: passo opcional depois de fechar o dia, com os últimos 7 dias e a sequência de revisões. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import type { SimState } from "./estado";
import { addDaysKey } from "./formatacao";
import { POINTS } from "./moedas";
import { reviewDateLabel, type ReviewEntry } from "./revisao-regras";
import { Check, ChevronRight, Lightbulb, ListChecks, Moon, Smile, Zap } from "lucide-react";

export interface BlocoRevisaoHojeProps {
  state: SimState;
  todayReview: ReviewEntry | undefined;
  onGoReview: () => void;
}

export function BlocoRevisaoHoje({ state, todayReview, onGoReview }: BlocoRevisaoHojeProps) {
  return (
  state.todayClosed
    ? (() => {
        const scales = [
          { label: "Energia", icon: Zap, color: "#ff9f1c", value: todayReview?.energy ?? null },
          { label: "Humor", icon: Smile, color: "#00dc82", value: todayReview?.mood ?? null },
          { label: "Planejado", icon: ListChecks, color: "#7c6cff", value: todayReview?.planned ?? null },
        ];
        const reviewDates = new Set(state.reviews.map((r) => r.date));
        /* últimos 7 dias, hoje por último: bolinha cheia = revisão feita */
        const week = Array.from({ length: 7 }, (_, k) => {
          const date = addDaysKey(state.simDate, k - 6);
          return {
            date,
            done: reviewDates.has(date),
            isToday: k === 6,
            initial: new Date(`${date}T12:00:00`)
              .toLocaleDateString("pt-BR", { weekday: "narrow" })
              .toUpperCase(),
          };
        });
        /* sequência de dias seguidos com revisão, contando de hoje
           (ou de ontem, enquanto a de hoje não foi feita) para trás */
        let streak = 0;
        for (
          let cursor = todayReview ? state.simDate : addDaysKey(state.simDate, -1);
          reviewDates.has(cursor);
          cursor = addDaysKey(cursor, -1)
        ) {
          streak += 1;
        }
        const lastBeforeToday = [...state.reviews]
          .filter((r) => r.date < state.simDate)
          .sort((a, b) => b.date.localeCompare(a.date))[0];
        const nextStep = todayReview?.nextStep.trim() ?? "";
        return (
          <button
            type="button"
            onClick={onGoReview}
            aria-label={
              todayReview
                ? `Revisão de hoje feita: energia ${todayReview.energy}, humor ${todayReview.mood}, consegui fazer o que planejei ${todayReview.planned}, de 5.${nextStep ? ` Próximo passo para amanhã: ${nextStep}.` : ""}${streak > 1 ? ` ${streak} dias seguidos de revisão.` : ""} Toque para revisar ou editar no diário.`
                : `Fazer a revisão do dia no diário: energia, humor e se conseguiu fazer o que planejou hoje, de 1 a 5, o que ajudou, o que atrapalhou e o próximo passo de amanhã. Opcional, leva uns 2 minutos e vale mais ${POINTS.review} pontos.${streak > 0 ? ` Você vem de ${streak} ${streak === 1 ? "dia seguido" : "dias seguidos"} de revisão.` : ""}`
            }
            className="block w-full rounded-[28px] border border-[#2a4a66] py-4 pl-4 pr-14 text-left"
            style={{
              background:
                "linear-gradient(150deg, var(--blue-soft) 0%, var(--surface) 55%, var(--surface) 100%)",
            }}
          >
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--blue-soft)] text-[var(--blue)]">
                <Moon size={22} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className="block text-lg font-bold leading-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {todayReview ? "Revisão de hoje feita" : "Revisão do dia"}
                </span>
                <span className="block text-sm text-[var(--dim)]">
                  {todayReview
                    ? "dia fechado com calma — toque para revisar"
                    : "feche o dia com calma, no diário"}
                </span>
              </span>
              {todayReview ? (
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--green-soft)] px-2.5 py-1 text-sm font-bold text-[var(--green)]">
                  <Check size={16} strokeWidth={3} aria-hidden /> feita
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-[var(--blue-soft)] px-2.5 py-1 text-sm font-bold text-[var(--blue)]">
                  2 min · +{POINTS.review} pts
                </span>
              )}
            </span>

            {/* energia, humor e planejado: preenchidos quando feita,
                esperando marcação quando pendente */}
            <span className="mt-3.5 grid grid-cols-3 gap-2.5">
              {scales.map((scale) => (
                <span
                  key={scale.label}
                  className="block rounded-2xl bg-[var(--surface-2)]/80 px-3 py-2.5 text-center"
                >
                  <span className="flex items-center justify-center gap-1 text-xs font-medium text-[var(--dim)]">
                    <scale.icon size={14} style={{ color: scale.color }} aria-hidden />
                    {scale.label}
                  </span>
                  <span
                    className="mt-0.5 block text-xl font-extrabold leading-none"
                    style={{
                      color: scale.value === null ? "var(--dim)" : scale.color,
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    {scale.value ?? "—"}
                    <span className="text-sm font-medium text-[var(--dim)]">/5</span>
                  </span>
                  <span className="mt-2 flex gap-1" aria-hidden>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="h-1.5 flex-1 rounded-full"
                        style={{
                          background:
                            scale.value !== null && n <= scale.value
                              ? scale.color
                              : "var(--border)",
                        }}
                      />
                    ))}
                  </span>
                </span>
              ))}
            </span>

            {todayReview && nextStep ? (
              <span className="mt-3 flex items-start gap-2 rounded-2xl bg-[var(--blue-soft)]/70 px-3.5 py-2.5 text-sm leading-relaxed">
                <Lightbulb size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
                <span>
                  <strong>Para amanhã:</strong> {nextStep}
                </span>
              </span>
            ) : !todayReview && lastBeforeToday ? (
              <span className="mt-3 block text-sm leading-relaxed text-[var(--dim)]">
                Última revisão {reviewDateLabel(lastBeforeToday.date, state.simDate).toLowerCase()}:
                energia {lastBeforeToday.energy} · humor {lastBeforeToday.mood} · planejado{" "}
                {lastBeforeToday.planned}. Hoje, como foi?
              </span>
            ) : null}

            {/* semana de revisões + sequência, e a chamada para agir */}
            <span className="mt-3.5 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <span className="flex gap-1.5" aria-hidden>
                  {week.map((day) => (
                    <span key={day.date} className="flex flex-col items-center gap-1">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-2xs font-bold ${
                          day.done
                            ? "bg-[#8fd0ff] text-[#0a1a29]"
                            : "bg-[var(--surface-2)] text-[var(--dim)]"
                        } ${day.isToday && !day.done ? "ring-2 ring-[#8fd0ff]/70" : ""}`}
                      >
                        {day.done ? <Check size={14} strokeWidth={3.2} aria-hidden /> : day.initial}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="text-sm font-medium text-[var(--dim)]">
                  {streak > 1
                    ? `${streak} dias seguidos`
                    : streak === 1
                      ? todayReview
                        ? "primeiro dia da sequência"
                        : "ontem você fez"
                      : "comece a sequência hoje"}
                </span>
              </span>
              <ChevronRight size={22} className="shrink-0 text-[var(--blue)]" aria-hidden />
            </span>

            {!todayReview && (
              <span className="btn-primary mt-3.5 flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-base font-extrabold">
                <Moon size={18} aria-hidden /> Fazer revisão de hoje
              </span>
            )}
          </button>
        );
      })()
    : null
  );
}
