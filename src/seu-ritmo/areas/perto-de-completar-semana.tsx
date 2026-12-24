/* Painel "Cumprimento de hábitos" (no Painel interativo da
   Hoje, só no Completo — mudou da área Hábitos para cá em
   20/12/2026 e, no mesmo dia, ganhou nome próprio, saiu de
   cima da explicação e virou o painel fixado no início,
   movível, expandido detalhado no padrão — só ele) — módulo
   próprio, como tudo que nasce no
   aplicativo (diretriz de 19/12/2026).

   Decisões do Maurício em 20/12/2026:
   - percentuais, explicados na tela (o "Semana %" solto no
     topo confundia): o percentual grande é o cumprimento da
     semana — quantas das marcações combinadas de todos os
     hábitos já foram feitas ("14 de 20"); em cada hábito, sem
     tracinhos, fica o percentual que FALTA daquele hábito
     para completar a semana dele ("Falta 40%"), com barra
     contínua do progresso dele;
   - diferente do Dia de hoje: bloquinhos sempre 2 por 2, mesmo
     com número ímpar (o último fica no tamanho dele, sem
     esticar); opção de lista também, com o mesmo percentual
     que falta em cada linha, e a escolha fica salva;
   - os já cumpridos ficam no final, destacados embaixo em
     linhas verdes com check (20/12/2026, depois) — a corrida
     no mesmo destaque, sem ficar xoxa numa linha apagada;
     nome em cima e a conta ("3 de 3 · semana completa")
     logo abaixo, cada um na sua linha e sem quebrar o texto
     (20/12/2026, correção: no modo lista o nome estava
     espremido letra por letra ao lado do selo "Fechou");
   - sem parte de baixo repetindo ao clicar: cada bloquinho já
     traz progresso e o check — check para marcar se ainda não
     fez hoje, check verde se já fez. Marcar ali mesmo é o
     mesmo check-in de sempre.
   No aplicativo real isto é só leitura de habits/check_ins da
   semana (weekDone/weekTarget) mais o mesmo check-in de sempre;
   nenhum endpoint novo. */
import { CalendarCheck, Check, ChevronRight, Trophy } from "lucide-react";
import { HabitIcon } from "./compartilhado";
import type { Habit } from "./habitos-tipos";
import { ViewModeToggle } from "./lista-minimalista";

/* percentual que falta para fechar a semana do hábito */
function missingPctOf(habit: Habit): number {
  if (habit.weekTarget <= 0) return 0;
  const missing = Math.max(0, habit.weekTarget - habit.weekDone);
  return Math.round((missing / habit.weekTarget) * 100);
}

export function PertoDeCompletarSemana({
  habits,
  weekPoints,
  listMode,
  onSetListMode,
  onToggleHabit,
  onOpenHabits,
  integrado = false,
}: {
  /* fixado no início do Painel interativo (20/12/2026): sem
     cartão próprio, fluido dentro do bloco da explicação */
  integrado?: boolean;
  habits: Habit[];
  /* pontos da semana (o antigo Resumo da semana mora aqui,
     juntado ao Perto de completar — 20/12/2026) */
  weekPoints?: number;
  /* false = bloquinhos 2 por 2 (padrão); true = lista, também
     com o percentual que falta e o check em cada hábito */
  listMode: boolean;
  onSetListMode: (list: boolean) => void;
  /* marca/desmarca o hábito de hoje (o mesmo check de sempre) */
  onToggleHabit: (habitId: string) => void;
  /* abre a área Hábitos (botão Ver da semana completa) */
  onOpenHabits: () => void;
}) {
  if (habits.length === 0) return null;

  /* o que ainda falta para fechar a semana, na ordem de agir:
     primeiro quem dá para marcar hoje (do que falta menos para
     o que falta mais), depois quem já fez hoje e só fecha nos
     próximos dias */
  const open = habits
    .filter((h) => h.weekDone < h.weekTarget)
    .sort(
      (a, b) =>
        Number(a.doneToday) - Number(b.doneToday) ||
        a.weekTarget - a.weekDone - (b.weekTarget - b.weekDone) ||
        a.name.localeCompare(b.name, "pt-BR"),
    );

  if (open.length === 0) {
    return (
      <section
        aria-label="Cumprimento de hábitos: semana completa em todos os hábitos"
        className={
          integrado
            ? "flex items-center gap-3"
            : "flex items-center gap-3 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
        }
      >
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--green-soft)] text-[var(--green)]"
        >
          <Trophy size={22} />
        </span>
        <p className="min-w-0 flex-1 text-base font-semibold leading-snug">
          Cumprimento de hábitos: 100% da semana.
          <span className="block text-sm font-normal text-[var(--dim)]">
            Todas as marcações combinadas já foram feitas — nada falta
            para fechar, e a corrente segue verde.
          </span>
        </p>
        <button
          type="button"
          onClick={onOpenHabits}
          aria-label="Ver meus hábitos: abre a área Hábitos"
          className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--surface-2)] px-3.5 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <ChevronRight size={16} aria-hidden /> Ver
        </button>
      </section>
    );
  }

  const totalMissing = open.reduce(
    (sum, h) => sum + (h.weekTarget - h.weekDone),
    0,
  );
  const canMarkToday = open.filter((h) => !h.doneToday).length;
  /* a semana inteira num gráfico só, para o início do card:
     todas as marcações combinadas × as já feitas */
  const weekTarget = habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const weekDone = habits.reduce(
    (sum, h) => sum + Math.min(h.weekDone, h.weekTarget),
    0,
  );
  const weekPct =
    weekTarget > 0 ? Math.round((weekDone / weekTarget) * 100) : 0;
  const closedHabits = habits.filter((h) => h.weekDone >= h.weekTarget);
  const doneTodayCount = habits.filter((h) => h.doneToday).length;

  /* check de cada bloquinho: vazio para marcar se ainda não fez
     hoje; verde e cheio se já fez (tocar de novo desmarca) */
  const checkButton = (habit: Habit, missing: number, missingPct: number) => (
    <button
      type="button"
      onClick={() => onToggleHabit(habit.id)}
      aria-pressed={habit.doneToday}
      aria-label={
        habit.doneToday
          ? `${habit.name} já feito hoje. Falta ${missingPct}% da semana dele. Toque para desmarcar hoje.`
          : `Marcar ${habit.name} como feito hoje: falta ${missingPct}% da semana dele, ${missing === 1 ? "marcando hoje a semana dele fecha" : `depois de hoje ainda ${missing - 1 === 1 ? "falta 1 vez" : `faltam ${missing - 1} vezes`}`}.`
      }
      className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold ${
        habit.doneToday
          ? "bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/50"
          : "bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-[var(--border)]"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          habit.doneToday
            ? "bg-[var(--green-fill)] text-[var(--on-accent)]"
            : "border-2 border-[var(--dim)] text-transparent"
        }`}
      >
        <Check size={14} strokeWidth={3.5} />
      </span>
      {habit.doneToday ? "Hoje feito" : "Fiz hoje"}
    </button>
  );

  return (
    <section
      aria-label={`Cumprimento de hábitos: acompanhamento da semana, ${weekPct}% das marcações combinadas já feitas, ${weekDone} de ${weekTarget}`}
      className={
        integrado
          ? ""
          : "rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
      }
    >
      <div className={`flex items-center gap-3 ${integrado ? "" : "pr-12"}`}>
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]"
        >
          <CalendarCheck size={22} />
        </span>
        <h2
          className="min-w-0 flex-1 text-lg font-extrabold leading-snug text-[var(--gold)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Cumprimento de hábitos
        </h2>
      </div>
      <div className="mt-2 flex items-start gap-3">
        <p className="min-w-0 flex-1 text-sm leading-snug text-[var(--dim)]">
          Acompanhamento da semana: o percentual é quantas das marcações
          combinadas de todos os hábitos já foram feitas. Em cada hábito,
          “Falta %” é o que falta para fechar a semana dele.
        </p>
        <span className="shrink-0 text-right">
          <span
            className="block text-3xl font-extrabold leading-none text-[var(--gold)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {weekPct}%
          </span>
          <span className="mt-1 block text-xs font-semibold leading-tight text-[var(--dim)]">
            da semana feita
          </span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Cumprimento da semana: ${weekDone} de ${weekTarget} marcações combinadas feitas, ${weekPct}% da semana, ${totalMissing === 1 ? "falta 1 marcação" : `faltam ${totalMissing} marcações`}`}
        aria-valuenow={weekPct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--gold-soft)]"
      >
        <div
          aria-hidden
          className="h-full rounded-full"
          style={{
            width: `${weekPct}%`,
            background: "linear-gradient(92deg, var(--green), var(--gold))",
          }}
        />
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <p className="min-w-0 flex-1 text-sm leading-snug text-[var(--dim)]">
          <strong className="text-[var(--text)]">
            {weekDone} de {weekTarget}
          </strong>{" "}
          marcações da semana
          {typeof weekPoints === "number"
            ? ` · ${weekPoints} pontos na semana`
            : ""}{" "}
          ·{" "}
          {totalMissing === 1
            ? "falta só 1 para fechar tudo"
            : `faltam ${totalMissing} em ${open.length} ${open.length === 1 ? "hábito" : "hábitos"}`}
        </p>
        <ViewModeToggle
          listMode={listMode}
          label="Cumprimento de hábitos"
          detail="um hábito por linha, com o percentual que falta de cada um"
          onToggle={() => onSetListMode(!listMode)}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <span className="rounded-2xl bg-[var(--bg)] px-2 py-2 ring-1 ring-[var(--border)]">
          <span className="block text-lg font-extrabold leading-none text-[var(--green)]" style={{ fontFamily: "var(--font-display)" }}>{doneTodayCount}</span>
          <span className="mt-1 block text-xs leading-tight text-[var(--dim)]">feitos hoje</span>
        </span>
        <span className="rounded-2xl bg-[var(--bg)] px-2 py-2 ring-1 ring-[var(--border)]">
          <span className="block text-lg font-extrabold leading-none text-[var(--gold)]" style={{ fontFamily: "var(--font-display)" }}>{canMarkToday}</span>
          <span className="mt-1 block text-xs leading-tight text-[var(--dim)]">dá para marcar hoje</span>
        </span>
        <span className="rounded-2xl bg-[var(--bg)] px-2 py-2 ring-1 ring-[var(--border)]">
          <span className="block text-lg font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>{closedHabits.length}/{habits.length}</span>
          <span className="mt-1 block text-xs leading-tight text-[var(--dim)]">hábitos já fecharam a semana</span>
        </span>
      </div>

      {/* bloquinhos sempre 2 por 2, mesmo com número ímpar de
          hábitos; na lista, um por linha. Nos dois, cada hábito
          com o seu percentual que falta, barra de progresso e o
          check — sem parte de baixo repetindo ao clicar */}
      <ul
        className={
          listMode ? "mt-3 space-y-2" : "mt-3 grid grid-cols-2 gap-2.5"
        }
      >
        {open.map((habit) => {
          const missing = habit.weekTarget - habit.weekDone;
          const missingPct = missingPctOf(habit);
          const donePct =
            habit.weekTarget > 0
              ? (Math.min(habit.weekDone, habit.weekTarget) /
                  habit.weekTarget) *
                100
              : 0;
          const progress = (
            <span
              aria-hidden
              className="block h-2 w-full overflow-hidden rounded-full bg-[var(--gold-soft)]"
            >
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${donePct}%`,
                  background:
                    "linear-gradient(92deg, var(--green), var(--gold))",
                }}
              />
            </span>
          );
          const conta = `${habit.weekDone} de ${habit.weekTarget} · ${
            missing === 1 ? "falta 1 vez" : `faltam ${missing} vezes`
          }`;
          const falta = (
            <span aria-hidden className="flex shrink-0 flex-col items-end">
              <span className="text-xs font-semibold leading-none text-[var(--dim)]">
                Falta
              </span>
              <span
                className="mt-0.5 text-xl font-extrabold leading-none text-[var(--gold)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {missingPct}%
              </span>
            </span>
          );
          return (
            <li
              key={habit.id}
              className={`rounded-2xl bg-[var(--bg)] p-3 ring-1 ring-[var(--border)] ${
                listMode ? "flex items-center gap-3" : "flex flex-col"
              }`}
            >
              {listMode ? (
                <>
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]"
                  >
                    <HabitIcon icon={habit.icon} size={18} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-semibold leading-snug">
                      {habit.name}
                    </span>
                    <span className="mt-1.5">{progress}</span>
                    <span className="mt-1 text-sm leading-snug text-[var(--dim)]">
                      {conta}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    {falta}
                    {checkButton(habit, missing, missingPct)}
                  </span>
                </>
              ) : (
                <>
                  <span className="flex w-full items-start justify-between gap-2">
                    <span
                      aria-hidden
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]"
                    >
                      <HabitIcon icon={habit.icon} size={18} />
                    </span>
                    {falta}
                  </span>
                  <span className="mt-2 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug">
                    {habit.name}
                  </span>
                  <span className="mt-1">{progress}</span>
                  <span className="mt-1.5 text-sm leading-snug text-[var(--dim)]">
                    {conta}
                  </span>
                  <span className="mt-2.5 flex">
                    {checkButton(habit, missing, missingPct)}
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {/* já cumpridos no final, destacados embaixo (20/12/2026):
          nada de linha apagada — cada hábito fechado ganha linha
          verde com check, a corrida incluída no mesmo destaque
          dos outros, sem ficar xoxa. Organizado sem quebrar o
          texto (correção de 20/12/2026): nos dois modos, linha
          inteira com ícone, nome em cima e a conta logo abaixo
          do nome, numa linha só; o selo "Fechou" fica à direita
          da linha do nome, sem espremer nome nem conta */}
      {closedHabits.length > 0 && (
        <div className="mt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-[var(--green)]">
            <Trophy size={16} aria-hidden /> Já cumpridos na semana
          </h3>
          <ul
            className="mt-2 space-y-2"
            aria-label={`Hábitos já cumpridos nesta semana: ${closedHabits.map((h) => h.name).join(", ")}`}
          >
            {closedHabits.map((habit) => (
              <li
                key={habit.id}
                className="rounded-2xl bg-[var(--green-soft)] p-3 ring-1 ring-[var(--green)]/55"
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--green-fill)] text-[var(--on-accent)]"
                  >
                    <HabitIcon icon={habit.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1 text-base font-extrabold leading-snug text-[var(--green)]">
                    {habit.name}
                  </span>
                  <span
                    aria-hidden
                    className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--green-fill)] px-2.5 py-1 text-xs font-extrabold text-[var(--on-accent)]"
                  >
                    <Check size={14} strokeWidth={3.5} /> Fechou
                  </span>
                </span>
                <span className="mt-1 block whitespace-nowrap pl-12 text-sm font-semibold leading-snug text-[var(--dim)]">
                  {habit.weekDone} de {habit.weekTarget} · semana completa
                </span>
                {/* barrinha cheia: semana 100% concluída
                    (20/12/2026), igual à barra de progresso dos
                    que ainda faltam, só que completa */}
                <span className="mt-2 flex items-center gap-2 pl-12">
                  <span
                    role="progressbar"
                    aria-label={`${habit.name}: semana 100% concluída, ${habit.weekDone} de ${habit.weekTarget}`}
                    aria-valuenow={100}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="block h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--bg)]"
                  >
                    <span
                      aria-hidden
                      className="block h-full w-full rounded-full"
                      style={{
                        background:
                          "linear-gradient(92deg, var(--green), var(--gold))",
                      }}
                    />
                  </span>
                  <span
                    aria-hidden
                    className="shrink-0 whitespace-nowrap text-sm font-extrabold leading-none text-[var(--green)]"
                  >
                    100%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={onOpenHabits}
        aria-label="Abrir a área Hábitos: ver todos os hábitos, correntes e combinados"
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--accent)] ring-1 ring-[var(--border)]"
      >
        Abrir Hábitos <ChevronRight size={16} aria-hidden />
      </button>
    </section>
  );
}
