/* Painel interativo → detalhe do painel revisao: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa. Só leitura das fontes da área + ações de sempre, sem endpoint novo. Submódulo extraído de paineis-detalhados.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import type { SimState } from "./estado";
import { addDaysKey, formatClock, formatDurationShort, formatKm, sessionCountLabel } from "./formatacao";
import { deadlineLabel, horizonStyle } from "./metas-regras";
import { POINTS } from "./moedas";
import { type PainelAcoes, Shell, Stats, Bar, EmptyNote } from "./paineis-pecas";
import { reviewDateLabel } from "./revisao-regras";
import { BookOpen, Footprints, Target, Timer } from "lucide-react";

export interface PainelRevisaoProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelRevisao({ state, integrado, open }: PainelRevisaoProps) {
  const todayReview = state.reviews.find((r) => r.date === state.simDate);
  const dates = new Set(state.reviews.map((r) => r.date));
  let streak = 0;
  for (
    let cursor = todayReview ? state.simDate : addDaysKey(state.simDate, -1);
    dates.has(cursor);
    cursor = addDaysKey(cursor, -1)
  ) {
    streak += 1;
  }
  const last7 = state.reviews
    .filter((r) => r.date > addDaysKey(state.simDate, -7) && r.date <= state.simDate)
    .sort((a, b) => b.date.localeCompare(a.date));
  const avg = (pick: (r: (typeof last7)[number]) => number) =>
    last7.length > 0
      ? (last7.reduce((sum, r) => sum + pick(r), 0) / last7.length)
          .toFixed(1)
          .replace(".", ",")
      : "—";
  const last = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date))[0];
  const scales = [
    { label: "Energia", color: "#ff9f1c", value: todayReview?.energy ?? null, average: avg((r) => r.energy) },
    { label: "Humor", color: "#00dc82", value: todayReview?.mood ?? null, average: avg((r) => r.mood) },
    { label: "Planejado", color: "#7c6cff", value: todayReview?.planned ?? null, average: avg((r) => r.planned) },
  ];
  return (
    <Shell
      integrado={integrado}
      icon={BookOpen}
      title="Revisão do dia"
      subtitle={
        todayReview
          ? "Feita hoje. As notas de hoje e a média dos últimos 7 dias, lado a lado."
          : `Pendente hoje: leva uns 2 minutos, vale +${POINTS.review} pontos e fecha o dia com calma.`
      }
      color="#8fd0ff"
      soft="#16293d"
      openLabel={todayReview ? "Ver ou editar a revisão" : "Fazer a revisão de hoje"}
      onOpen={open}
    >
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {scales.map((scale) => (
          <span key={scale.label} className="rounded-2xl bg-[var(--bg)] px-2 py-2.5 ring-1 ring-[var(--border)]">
            <span className="block text-xs font-semibold text-[var(--dim)]">{scale.label}</span>
            <span
              className="mt-0.5 block text-2xl font-extrabold leading-none"
              style={{ fontFamily: "var(--font-display)", color: scale.value === null ? "var(--dim)" : scale.color }}
            >
              {scale.value ?? "—"}
              <span className="text-sm font-medium text-[var(--dim)]">/5</span>
            </span>
            <span className="mt-1 block text-xs leading-tight text-[var(--dim)]">
              média 7 dias: {scale.average}
            </span>
          </span>
        ))}
      </div>
      {/* gráfico das três notas variando nos últimos 7 dias */}
      {(() => {
        const days = Array.from({ length: 7 }, (_, i) => addDaysKey(state.simDate, i - 6));
        const series = [
          { label: "Humor", color: "#00dc82", pick: (r: (typeof state.reviews)[number]) => r.mood },
          { label: "Energia", color: "#ff9f1c", pick: (r: (typeof state.reviews)[number]) => r.energy },
          { label: "Planejado", color: "#7c6cff", pick: (r: (typeof state.reviews)[number]) => r.planned },
        ];
        const x = (i: number) => 18 + i * 44;
        const y = (v: number) => 92 - (v - 1) * 19;
        const dayLabel = (key: string) =>
          ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(`${key}T12:00:00`).getDay()] ?? "";
        return (
          <div className="mt-3 rounded-2xl bg-[var(--bg)] px-3 py-3 ring-1 ring-[var(--border)]">
            <p className="text-sm font-extrabold">Como variaram nos últimos 7 dias</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {series.map((serie) => (
                <span key={serie.label} className="flex items-center gap-1.5 text-xs font-semibold text-[var(--dim)]">
                  <span aria-hidden className="h-2 w-4 rounded-full" style={{ background: serie.color }} />
                  {serie.label}
                </span>
              ))}
            </div>
            <svg
              viewBox="0 0 300 118"
              className="mt-2 w-full"
              role="img"
              aria-label={`Gráfico dos últimos 7 dias: ${series.map((serie) => `${serie.label} ${days.map((d) => { const r = state.reviews.find((rv) => rv.date === d); return r ? String(serie.pick(r)) : "sem revisão"; }).join(", ")}`).join("; ")}`}
            >
              {[1, 2, 3, 4, 5].map((v) => (
                <g key={v}>
                  <line x1="14" x2="286" y1={y(v)} y2={y(v)} stroke="var(--border)" strokeWidth="1" opacity="0.55" />
                  <text x="2" y={y(v) + 3} fontSize="8" fill="var(--dim)">{v}</text>
                </g>
              ))}
              {series.map((serie) => {
                const points = days
                  .map((d, i) => {
                    const r = state.reviews.find((rv) => rv.date === d);
                    return r ? { i, v: serie.pick(r) } : null;
                  })
                  .filter((pt): pt is { i: number; v: number } => pt !== null);
                return (
                  <g key={serie.label}>
                    <polyline
                      points={points.map((pt) => `${x(pt.i)},${y(pt.v)}`).join(" ")}
                      fill="none"
                      stroke={serie.color}
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    {points.map((pt) => (
                      <circle key={pt.i} cx={x(pt.i)} cy={y(pt.v)} r={pt.i === 6 ? 4 : 3} fill={serie.color} stroke="var(--bg)" strokeWidth="1.5" />
                    ))}
                  </g>
                );
              })}
              {days.map((d, i) => (
                <text key={d} x={x(i)} y="112" textAnchor="middle" fontSize="9" fontWeight={i === 6 ? 800 : 500} fill={i === 6 ? "var(--text)" : "var(--dim)"}>
                  {i === 6 ? "hoje" : dayLabel(d)}
                </text>
              ))}
            </svg>
          </div>
        );
      })()}
      <Stats
        items={[
          { value: String(streak), label: streak === 1 ? "dia seguido de revisão" : "dias seguidos de revisão", color: "#8fd0ff" },
          { value: String(state.reviews.length), label: "dias no diário" },
          { value: todayReview ? "feita" : "pendente", label: "revisão de hoje", color: todayReview ? "var(--green)" : "var(--gold)" },
        ]}
      />
      {todayReview?.nextStep.trim() ? (
        <p className="mt-3 rounded-2xl bg-[var(--bg)] px-3.5 py-3 text-sm leading-relaxed ring-1 ring-[var(--border)]">
          <strong>Para amanhã:</strong> {todayReview.nextStep.trim()}
        </p>
      ) : !todayReview && last ? (
        <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
          Última revisão {reviewDateLabel(last.date, state.simDate).toLowerCase()}:
          energia {last.energy} · humor {last.mood} · planejado {last.planned}.
          Hoje, como foi?
        </p>
      ) : null}
    </Shell>
  );
}

export interface PainelMetasProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelMetas({ state, integrado, open, acoes }: PainelMetasProps) {
  const goals = state.bigGoals;
  const totalSteps = goals.reduce((sum, g) => sum + g.plan.length, 0);
  const doneSteps = goals.reduce(
    (sum, g) => sum + g.plan.filter((st) => st.done).length,
    0,
  );
  const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
  const late = goals.filter(
    (g) =>
      g.deadline &&
      !(g.plan.length > 0 && g.plan.every((st) => st.done)) &&
      g.deadline < state.simDate,
  );
  return (
    <Shell
      integrado={integrado}
      icon={Target}
      title="Metas"
      subtitle="Percentual de cada meta, prazos e o próximo passo — hábito mora no Cumprimento de hábitos."
      color="#ff8a1e"
      soft="#33200a"
      openLabel="Abrir Metas"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(goals.length), label: goals.length === 1 ? "meta ativa" : "metas ativas", color: "#ff8a1e" },
          { value: `${pct}%`, label: "dos checks do plano", color: "var(--green)" },
          { value: String(late.length), label: "com prazo passado", color: late.length > 0 ? "#ff5a6e" : undefined },
        ]}
      />
      <Bar
        pct={pct}
        color="#ff8a1e"
        label={`Progresso das metas: ${doneSteps} de ${totalSteps} checks do plano, ${pct}%`}
      />
      {goals.length === 0 ? (
        <EmptyNote>
          Nenhuma meta ainda. Crie a primeira — 21 dias, 90 dias ou 1 ano —
          e o plano dela aparece aqui com os checks.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2">
          {goals.map((goal) => {
            const done = goal.plan.filter((st) => st.done).length;
            const goalPct =
              goal.plan.length > 0 ? Math.round((done / goal.plan.length) * 100) : 0;
            const style = horizonStyle(goal, state.simDate);
            const nextStep = goal.plan.find((st) => !st.done);
            return (
              <li key={goal.id}>
                <button
                  type="button"
                  onClick={() => acoes.onOpenGoal(goal.id)}
                  aria-label={`Meta ${goal.name}: ${done} de ${goal.plan.length} checks, ${goalPct}%${deadlineLabel(goal, state.simDate) ? `, ${deadlineLabel(goal, state.simDate)}` : ""}. Abrir a meta.`}
                  className="block w-full rounded-2xl bg-[var(--bg)] px-3.5 py-3 text-left ring-1 ring-[var(--border)]"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold leading-snug">
                        {goal.name}
                      </span>
                      <span className="block text-sm leading-snug text-[var(--dim)]">
                        {style ? (
                          <span style={{ color: style.color }} className="font-semibold">
                            {style.label}
                          </span>
                        ) : (
                          "Sem prazo definido"
                        )}
                        {deadlineLabel(goal, state.simDate)
                          ? ` · ${deadlineLabel(goal, state.simDate)}`
                          : ""}
                      </span>
                    </span>
                    <span
                      className="shrink-0 text-xl font-extrabold leading-none"
                      style={{ fontFamily: "var(--font-display)", color: style?.color ?? "var(--text)" }}
                    >
                      {goalPct}%
                    </span>
                  </span>
                  <Bar
                    pct={goalPct}
                    color={style?.color ?? "#9aa3a8"}
                    label={`Meta ${goal.name}: ${goalPct}% do plano`}
                  />
                  <span className="mt-1.5 block text-sm leading-snug text-[var(--dim)]">
                    {done} de {goal.plan.length} checks
                    {nextStep
                      ? ` · próximo: ${nextStep.title}`
                      : " · plano completo"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}

export interface PainelFocoProps {
  state: SimState;
  acoes: PainelAcoes;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelFoco({ state, acoes, integrado, open }: PainelFocoProps) {
  const totalMinutes = state.focusSessions.reduce((sum, s) => sum + s.minutes, 0);
  const recent = [...state.focusSessions]
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, 3);
  const running = acoes.focusRunning || acoes.focusPaused;
  return (
    <Shell
      integrado={integrado}
      icon={Timer}
      title="Foco rápido"
      subtitle={
        running
          ? `Sessão ${acoes.focusPaused ? "pausada" : "em andamento"}: faltam ${formatClock(acoes.focusRemainingSec)}.`
          : `Sua duração escolhida é ${state.focusDurationMin} minutos. Sessão só conta ao concluir o tempo todo.`
      }
      color="#b388ff"
      soft="#2a1e42"
      openLabel={running ? "Voltar para a sessão" : "Começar uma sessão"}
      onOpen={open}
    >
      <Stats
        items={[
          { value: `${acoes.focusTodayMinutes} min`, label: `hoje · ${sessionCountLabel(acoes.focusTodayCount)}`, color: "#b388ff" },
          { value: `${acoes.focusMonthMinutes} min`, label: `no mês · ${sessionCountLabel(acoes.focusMonthCount)}` },
          { value: `${totalMinutes} min`, label: "no total registrado" },
        ]}
      />
      {recent.length === 0 ? (
        <EmptyNote>
          Nenhuma sessão concluída ainda. A primeira pode ser de 10, 25 ou
          50 minutos.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2" aria-label="Últimas sessões de foco concluídas">
          {recent.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg)] px-3.5 py-2.5 ring-1 ring-[var(--border)]"
            >
              <span className="text-sm text-[var(--dim)]">
                {new Date(session.completedAt).toLocaleDateString("pt-BR", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <strong className="text-base" style={{ color: "#b388ff" }}>
                {session.minutes} min de foco
              </strong>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

export interface PainelCorridaProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelCorrida({ state, integrado, open }: PainelCorridaProps) {
  const ref = new Date(`${state.simDate}T12:00:00`);
  const weekStart = addDaysKey(state.simDate, -((ref.getDay() + 6) % 7));
  const weekEnd = addDaysKey(weekStart, 6);
  const isRun = (type: string) => /corrida|correr/i.test(type);
  const weekRuns = state.activities.filter(
    (a) => a.date >= weekStart && a.date <= weekEnd && isRun(a.type),
  );
  const monthRuns = state.activities.filter(
    (a) => a.date.startsWith(state.simDate.slice(0, 7)) && isRun(a.type),
  );
  const weekKm = weekRuns.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
  const monthKm = monthRuns.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
  const weekSec = weekRuns.reduce((sum, a) => sum + (a.durationSec ?? 0), 0);
  const recent = [...state.activities]
    .filter((a) => isRun(a.type))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  /* gráfico percentual da semana: km de cada dia e quanto
     ele representa do total da semana */
  const dayLabels = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
  const weekDays = dayLabels.map((label, i) => {
    const date = addDaysKey(weekStart, i);
    const km = state.activities
      .filter((a) => a.date === date)
      .reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    return {
      label,
      date,
      km,
      pct: weekKm > 0 ? Math.round((km / weekKm) * 100) : 0,
      today: date === state.simDate,
    };
  });
  const maxDayKm = Math.max(...weekDays.map((d) => d.km), 0);
  /* Semana em números junto de Atividades (20/12/2026):
     check-ins, tarefas e revisões da semana aqui dentro —
     sem o percentual de hábitos, que fica sozinho no
     Cumprimento de hábitos (Perto de completar) */
  const last7 = Array.from({ length: 7 }, (_, i) => addDaysKey(state.simDate, i - 6));
  const allCards = state.boards.flatMap((b) => b.cards);
  const tasksDone = allCards.filter((c) => c.col === "done").length;
  const tasksOpen = allCards.filter((c) => c.col !== "done").length;
  const reviewsWeek = state.reviews.filter((r) => last7.includes(r.date)).length;
  const perDay = last7.map((d) => ({
    day: d,
    atividades: state.activities.filter((a) => a.date === d).length,
    revisao: state.reviews.some((r) => r.date === d) ? 1 : 0,
  }));
  const maxDay = Math.max(1, ...perDay.map((d) => d.atividades + d.revisao));
  const shortDayLabel = (key: string) =>
    ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(`${key}T12:00:00`).getDay()] ?? "";
  return (
    <Shell
      integrado={integrado}
      icon={Footprints}
      title="Atividades e semana"
      subtitle={
        weekRuns.length > 0
          ? `${weekRuns.length} ${weekRuns.length === 1 ? "corrida" : "corridas"} de segunda a domingo${weekKm > 0 && weekSec > 0 ? `, ritmo médio de ${formatDurationShort(weekSec / weekKm)}/km` : ""}.`
          : "Nenhuma corrida nesta semana ainda. A última registrada fica logo abaixo."
      }
      color="#ff9a3d"
      soft="#33200a"
      openLabel="Abrir Atividades"
      onOpen={open}
    >
      <Stats
        items={[
          { value: weekKm > 0 ? formatKm(weekKm) : `${weekRuns.length}x`, label: "corridos na semana", color: "#ff9a3d" },
          { value: formatDurationShort(weekSec), label: "tempo correndo na semana" },
          { value: monthKm > 0 ? formatKm(monthKm) : `${monthRuns.length}x`, label: "corridos no mês" },
        ]}
      />
      <p className="mt-3 text-sm font-extrabold">
        Semana dia a dia · percentual do total
      </p>
      <div
        className="mt-2 flex items-end gap-2"
        role="img"
        aria-label={`Gráfico da semana: ${weekDays.map((d) => `${d.label} ${formatKm(d.km)}, ${d.pct}% do total`).join("; ")}`}
      >
        {weekDays.map((day) => (
          <span key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="text-2xs font-extrabold" style={{ color: day.km > 0 ? "#ff9a3d" : "var(--dim)" }}>
              {day.km > 0 ? `${day.pct}%` : "—"}
            </span>
            <span className="flex h-20 w-full items-end rounded-xl bg-[var(--bg)] ring-1 ring-[var(--border)]">
              <span
                aria-hidden
                className="block w-full rounded-xl"
                style={{
                  height: `${maxDayKm > 0 ? Math.max(6, (day.km / maxDayKm) * 100) : 6}%`,
                  background: day.today
                    ? "linear-gradient(180deg,#ffc21c,#ff7a1a)"
                    : "linear-gradient(180deg,#ff9a3d,#c65a10)",
                  opacity: day.km > 0 ? 1 : 0.18,
                }}
              />
            </span>
            <span className={`text-2xs font-semibold ${day.today ? "text-[var(--gold)]" : "text-[var(--dim)]"}`}>
              {day.label}
            </span>
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm font-extrabold">Semana em números</p>
      <Stats
        items={[
          { value: `${state.streak}`, label: state.streak === 1 ? "dia seguido de check-in" : "dias seguidos de check-in", color: "#ff9f1c" },
          { value: String(tasksDone), label: `tarefas concluídas · ${tasksOpen} abertas`, color: "#5ec8e6" },
          { value: `${reviewsWeek}/7`, label: "revisões nesta semana", color: "#7c6cff" },
        ]}
      />
      <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
        {state.todayClosed ? "Check-in de hoje feito, chama garantida." : "Check-in de hoje ainda aberto."}
      </p>
      <div className="mt-3 rounded-2xl bg-[var(--bg)] px-3 py-3 ring-1 ring-[var(--border)]">
        <p className="text-sm font-extrabold">Últimos 7 dias</p>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--dim)]">
            <span aria-hidden className="h-2 w-4 rounded-full bg-[#ff7a3c]" /> Atividades
          </span>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--dim)]">
            <span aria-hidden className="h-2 w-4 rounded-full bg-[#5ec8e6]" /> Revisão do dia
          </span>
        </div>
        <div
          className="mt-3 flex items-end gap-2"
          role="img"
          aria-label={`Gráfico dos últimos 7 dias: ${perDay.map((d) => `${shortDayLabel(d.day)} ${d.atividades} atividades e ${d.revisao ? "revisão feita" : "sem revisão"}`).join("; ")}`}
        >
          {perDay.map((d, i) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs font-bold text-[var(--dim)]">{d.atividades + d.revisao || ""}</span>
              <div className="flex h-24 w-full flex-col justify-end overflow-hidden rounded-lg bg-[var(--surface-2)]">
                <div className="w-full bg-[#5ec8e6]" style={{ height: `${(d.revisao / maxDay) * 100}%` }} />
                <div className="w-full bg-[#ff7a3c]" style={{ height: `${(d.atividades / maxDay) * 100}%` }} />
              </div>
              <span className={`text-xs ${i === 6 ? "font-extrabold" : "font-medium text-[var(--dim)]"}`}>
                {i === 6 ? "hoje" : shortDayLabel(d.day)}
              </span>
            </div>
          ))}
        </div>
      </div>
      {recent.length === 0 ? (
        <EmptyNote>
          Nenhuma corrida registrada ainda — manual ou vinda do Strava, ela
          aparece aqui com distância, tempo e ritmo.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2" aria-label="Corridas mais recentes">
          {recent.map((activity) => (
            <li
              key={activity.id}
              className="rounded-2xl bg-[var(--bg)] px-3.5 py-2.5 ring-1 ring-[var(--border)]"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 flex-1 truncate text-base font-semibold leading-snug">
                  {activity.title}
                </span>
                <strong className="shrink-0" style={{ color: "#ff9a3d" }}>
                  {activity.distanceKm ? formatKm(activity.distanceKm) : activity.type}
                </strong>
              </span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                {new Date(`${activity.date}T12:00:00`).toLocaleDateString("pt-BR", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
                {activity.durationSec
                  ? ` · ${formatDurationShort(activity.durationSec)}`
                  : ""}
                {activity.distanceKm && activity.durationSec
                  ? ` · ${formatDurationShort(activity.durationSec / activity.distanceKm)}/km`
                  : ""}
                {activity.source === "strava" ? " · Strava" : " · manual"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
