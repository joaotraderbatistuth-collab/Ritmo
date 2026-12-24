/* Desafios → lista: nenhum rolando, rolando agora com progresso de cada participante, resgatar bônus, compartilhar vitória e desafios encerrados. Submódulo extraído de desafios.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam em desafios.tsx e chegam por props. */
import { challengeDeadlineLabel, challengeMetricDef, challengeMetricLabel, challengePeriodLabel, challengePlanLabel, challengeProgress, type ChallengeParticipant, type FriendChallenge } from "./desafios-regras";
import type { SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { preserveScrollDuring } from "./rolagem";
import { Check, Plus, Share2, Star, Trash2, Trophy } from "lucide-react";
import type { Dispatch, ReactElement, SetStateAction } from "react";

export interface DesafiosListaProps {
  active: FriendChallenge[];
  formOpen: boolean;
  setFormOpen: Dispatch<SetStateAction<boolean>>;
  state: SimState;
  justClaimed: string | null;
  participantRow: (challenge: FriendChallenge, participant: ChallengeParticipant) => ReactElement;
  registerCustomDay: (challenge: FriendChallenge) => void;
  shareChallengeWin: (challenge: FriendChallenge) => void;
  setState: (s: SimState) => void;
  past: FriendChallenge[];
  claimBonus: (challenge: FriendChallenge) => void;
}

export function DesafiosLista({ active, formOpen, setFormOpen, state, justClaimed, participantRow, registerCustomDay, shareChallengeWin, setState, past, claimBonus }: DesafiosListaProps) {
  return (
    <>
  {active.length === 0 && !formOpen && (
    <div className="mt-4 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-6 text-center">
      <Trophy size={28} className="mx-auto text-[var(--gold)]" aria-hidden />
      <p className="mt-2 text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
        Nenhum desafio rolando
      </p>
      <p className="mt-1 text-base text-[var(--dim)]">
        Comece por um relâmpago de hoje ou monte um de 21 dias — sozinho ou chamando a turma.
      </p>
      <button
        type="button"
        onClick={() => setFormOpen(true)}
        aria-label="Criar meu primeiro desafio"
        className="mt-4 rounded-full bg-[var(--gold-fill)] px-5 py-3 text-base font-extrabold text-[#2b1f02]"
      >
        Criar um desafio
      </button>
    </div>
  )}

  {active.length > 0 && (
    <h3 className="mt-5 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
      Rolando agora
    </h3>
  )}
  <div className="mt-2.5 space-y-3">
    {active.map((challenge) => {
      const metricDef = challengeMetricDef(challenge.metric);
      const HeaderIcon =
        metricDef?.icon ?? (challenge.metric === "personalizada" ? Star : Trophy);
      return (
      <article
        key={challenge.id}
        aria-label={`Desafio ${challenge.title}`}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
        style={{ borderColor: `color-mix(in srgb, ${metricDef?.color ?? "#ffc21c"} 33%, transparent)` }}
      >
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)]"
            aria-hidden
          >
            <HeaderIcon size={20} style={{ color: metricDef?.color ?? "#ffc21c" }} />
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="text-base font-extrabold leading-snug" style={{ fontFamily: "var(--font-display)" }}>
              {challenge.title}
            </h4>
            <p className="mt-1 flex flex-wrap gap-1.5 text-xs font-bold">
              <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[var(--dim)]">
                {challenge.kind === "tempo-atividade"
                  ? `${challengePeriodLabel(challenge)} · ${challengeDeadlineLabel(state, challenge)}`
                  : "Combinado de cada um · até domingo"}
              </span>
              <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">
                +{challenge.bonus} para quem cumprir
              </span>
              {challenge.kind === "tempo-atividade" && challengePlanLabel(challenge) && (
                <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[var(--dim)]">
                  {challengePlanLabel(challenge)}
                </span>
              )}
            </p>
          </div>
        </div>
        {justClaimed === challenge.id && (
          <p role="status" className="anim-pop mt-2 rounded-2xl bg-[var(--gold-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--gold)]">
            Bônus resgatado: +{challenge.bonus} pontos na sua planta. Você cumpriu sua meta!
          </p>
        )}
        <ul className="divide-y divide-[var(--border)]/60">
          {challenge.participants.map((p) => participantRow(challenge, p))}
        </ul>
        {challenge.metric === "personalizada" &&
          (() => {
            const mine = challenge.participants.find((p) => p.id === "me");
            if (!mine || challengeProgress(state, mine, challenge).completed) return null;
            const registeredToday = mine.lastDoneDate === state.simDate;
            return (
              <button
                type="button"
                disabled={registeredToday}
                onClick={(event) => preserveScrollDuring(() => registerCustomDay(challenge), event.currentTarget)}
                aria-label={
                  registeredToday
                    ? `Já registrado hoje no desafio ${challenge.title}`
                    : `Registrar hoje no desafio ${challenge.title}: ${challengeMetricLabel(challenge)}`
                }
                className={`mt-1 flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-extrabold ${
                  registeredToday
                    ? "bg-[var(--surface-2)] text-[var(--dim)]"
                    : "bg-[var(--gold-fill)] text-[#2b1f02]"
                }`}
              >
                {registeredToday ? (
                  <>
                    <Check size={16} strokeWidth={3} aria-hidden /> Registrado hoje
                  </>
                ) : (
                  <>
                    <Plus size={16} strokeWidth={3} aria-hidden /> Registrar hoje
                  </>
                )}
              </button>
            );
          })()}
        {(() => {
          const mine = challenge.participants.find((p) => p.id === "me");
          const done = mine ? challengeProgress(state, mine, challenge).completed : false;
          if (!done || !mine) return null;
          return mine.sharedWin ? (
            <p className="mt-1 flex items-center gap-1.5 px-2 py-2 text-sm font-bold text-[var(--green)]">
              <Check size={16} strokeWidth={3} aria-hidden /> Vitória compartilhada nas Vitórias
            </p>
          ) : (
            <button
              type="button"
              onClick={() => shareChallengeWin(challenge)}
              aria-label={`Compartilhar minha vitória no desafio ${challenge.title} nas Vitórias`}
              className="mt-1 flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-2.5 text-sm font-extrabold text-[var(--accent)]"
            >
              <Share2 size={16} aria-hidden /> Compartilhar vitória nas Vitórias
            </button>
          );
        })()}
        <div className="mt-2">
          <LabelEditor
            allLabels={state.labels}
            selected={challenge.labels ?? []}
            itemLabel={`o desafio ${challenge.title}`}
            onChange={(selected, allLabels) =>
              setState({
                ...state,
                labels: allLabels,
                challenges: state.challenges.map((c) =>
                  c.id === challenge.id ? { ...c, labels: selected } : c,
                ),
              })
            }
          />
        </div>
        <button
          type="button"
          onClick={() =>
            setState({
              ...state,
              challenges: state.challenges.filter((c) => c.id !== challenge.id),
            })
          }
          aria-label={`Excluir o desafio ${challenge.title}`}
          className="mt-1 flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-semibold text-[var(--dim)]"
        >
          <Trash2 size={16} aria-hidden /> Excluir desafio
        </button>
      </article>
      );
    })}
  </div>

  {past.length > 0 && (
    <div className="mt-5">
      <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
        Desafios encerrados
      </h3>
      <ul className="mt-2 space-y-2.5">
        {past.map((challenge) => {
          const winners = challenge.participants.filter(
            (p) => challengeProgress(state, p, challenge).completed,
          );
          const mine = challenge.participants.find((p) => p.id === "me");
          const mineProgress = mine ? challengeProgress(state, mine, challenge) : null;
          return (
            <li key={challenge.id} className="rounded-2xl bg-[var(--surface)] px-3.5 py-3">
              <p className="flex flex-wrap items-center gap-2 text-base font-bold leading-snug">
                {challenge.title}
                {challenge.kind === "tempo-atividade" && (
                  <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-bold text-[var(--dim)]">
                    {challengePeriodLabel(challenge)}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[var(--dim)]">
                {winners.length > 0
                  ? `Cumpriram a própria meta: ${winners
                      .map((p) =>
                        p.id === "me"
                          ? "você"
                          : ((state.friends.find((f) => f.id === p.id)?.name ?? state.pessoasPublicas?.[p.id]?.name)?.split(" ")[0] ?? "amigo"),
                      )
                      .join(", ")}.`
                  : "Ninguém cumpriu desta vez — sem culpa, semana que vem tem outra."}
              </p>
              {mine && mineProgress?.completed && !mine.rewarded && (
                <button
                  type="button"
                  onClick={() => claimBonus(challenge)}
                  aria-label={`Resgatar bônus de ${challenge.bonus} pontos do desafio encerrado ${challenge.title}`}
                  className="mt-2 rounded-full bg-[var(--gold-fill)] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1f02]"
                >
                  Receber +{challenge.bonus} agora pontos
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setState({
                    ...state,
                    challenges: state.challenges.filter((c) => c.id !== challenge.id),
                  })
                }
                aria-label={`Excluir o desafio encerrado ${challenge.title}`}
                className="mt-1 flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-semibold text-[var(--dim)]"
              >
                <Trash2 size={16} aria-hidden /> Excluir desafio
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  )}
    </>
  );
}
