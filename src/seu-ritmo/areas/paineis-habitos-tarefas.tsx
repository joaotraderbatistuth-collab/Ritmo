/* Painel interativo → detalhe do painel constanciachama: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa. Só leitura das fontes da área + ações de sempre, sem endpoint novo. Submódulo extraído de paineis-detalhados.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { HabitIcon } from "./compartilhado";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
import { streakFreezesLeft } from "./congelamentos";
import type { SimState } from "./estado";
import { flameName, levelInfo } from "./gamificacao";
import { type PainelAcoes, Shell, Stats, Bar, CheckAction, EmptyNote } from "./paineis-pecas";
import { QUADRANTS, compareByFatal, fatalDays, fatalLabel, scheduledLabel, type BoardCard } from "./quadros-regras";
import { Flag, Flame, ListChecks, Repeat, Sparkles } from "lucide-react";

export interface PainelConstanciaChamaProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelConstanciaChama({ state, integrado, open, acoes }: PainelConstanciaChamaProps) {
  /* Constância + Chama num painel só (20/12/2026): dias
     seguidos e nome da chama, check-in de hoje, congelamentos
     e a constância da semana hábito a hábito */
  const doneToday = state.habits.filter((h) => h.doneToday).length;
  const missingToday = Math.max(0, state.goalTarget - doneToday);
  const weekDone = state.habits.reduce(
    (sum, h) => sum + Math.min(h.weekDone, h.weekTarget),
    0,
  );
  const weekTarget = state.habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const weekPct = weekTarget > 0 ? Math.round((weekDone / weekTarget) * 100) : 0;
  const flame = flameName(levelInfo(state.points).index);
  return (
    <Shell
      integrado={integrado}
      icon={Flame}
      title="Chama, constância e planta"
      subtitle={
        state.todayClosed
          ? `Chama ${flame} garantida hoje: check-in feito, ${state.streak} dias seguidos.`
          : `Chama ${flame}, ${state.streak} dias seguidos — faltam ${missingToday} hábito${missingToday === 1 ? "" : "s"} para o check-in de hoje manter a chama.`
      }
      color="var(--gold)"
      soft="var(--gold-soft)"
      openLabel="Abrir Minha constância"
      onOpen={open}
    >
      <Stats
        items={[
          { value: `${state.streak} dias`, label: "de chama seguida", color: "var(--gold)" },
          {
            value: state.todayClosed ? "feito" : `${Math.min(doneToday, state.goalTarget)}/${state.goalTarget}`,
            label: "check-in de hoje",
            color: "var(--green)",
          },
          { value: String(streakFreezesLeft(state)), label: "congelamentos guardados" },
        ]}
      />
      <p className="mt-3 text-sm font-semibold">
        Constância da semana: {weekPct}% · {weekDone} de {weekTarget}{" "}
        marcações combinadas
      </p>
      <Bar
        pct={weekPct}
        color="var(--gold)"
        label={`Constância da semana: ${weekDone} de ${weekTarget} marcações combinadas, ${weekPct}%`}
      />
      <ul className="mt-3 space-y-2">
        {state.habits.map((habit) => {
          const chainDone = habit.chain.filter((t) => t === "done").length;
          return (
            <li
              key={habit.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
            >
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]"
              >
                <HabitIcon icon={habit.icon} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold leading-snug">
                  {habit.name}
                </span>
                <span className="block text-sm leading-snug text-[var(--dim)]">
                  Semana: {Math.min(habit.weekDone, habit.weekTarget)} de{" "}
                  {habit.weekTarget}
                  {habit.weekDone >= habit.weekTarget
                    ? " · semana fechada"
                    : ` · faltam ${habit.weekTarget - habit.weekDone}`}
                  {chainDone > 0
                    ? ` · ${chainDone} semana${chainDone === 1 ? "" : "s"} completa${chainDone === 1 ? "" : "s"} na corrente`
                    : ""}
                </span>
              </span>
              <CheckAction
                done={habit.doneToday}
                doneLabel="Feito"
                todoLabel="Fiz hoje"
                ariaLabel={
                  habit.doneToday
                    ? `${habit.name} já feito hoje. Toque para desmarcar.`
                    : `Marcar ${habit.name} como feito hoje`
                }
                onClick={() => acoes.onToggleHabit(habit.id)}
              />
              {(!habit.doneToday ||
                (dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                  dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === habit.id)) && (
                <DailyFocusSelectButton
                  title={habit.name}
                  kind="habito"
                  selected={
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === habit.id
                  }
                  onSelect={() => acoes.onSelectDailyFocus("habito", habit.id)}
                />
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2.5 text-sm leading-snug text-[var(--dim)]">
        A chama acende com o check-in (o combinado de hábitos do dia) e
        os congelamentos protegem num dia que escapar. O mês de cada
        hábito, dia a dia, fica em Minha constância.
      </p>
      {/* planta no mesmo cartão (20/12/2026) */}
      {(() => {
        const plant = levelInfo(state.points);
        return (
          <div className="mt-3 rounded-2xl bg-[var(--bg)] px-3.5 py-3 ring-1 ring-[var(--border)]">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--green)]">
              <Sparkles size={16} aria-hidden /> Minha planta · {plant.level.name}
              <span className="font-semibold text-[var(--dim)]">
                nível {plant.index + 1} · {state.points} pontos
              </span>
            </p>
            <Bar
              pct={plant.progressPct}
              color="var(--green)"
              label={
                plant.next
                  ? `Progresso de ${plant.level.name} para ${plant.next.name}: ${Math.round(plant.progressPct)}%, faltam ${plant.missing} pontos`
                  : "Topo da jornada da planta"
              }
            />
            <p className="mt-1.5 text-sm leading-snug text-[var(--dim)]">
              {plant.next
                ? `${Math.round(plant.progressPct)}% do caminho para ${plant.next.name} · faltam ${plant.missing} pontos · ${state.weekPoints ?? 0} na semana, ${state.monthPoints ?? 0} no mês.`
                : "Topo da jornada."}{" "}
              A planta nunca retroage: mesmo se a chama apagar um dia, ela
              fica onde está.
            </p>
          </div>
        );
      })()}
    </Shell>
  );
}

export interface PainelHabitosProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelHabitos({ state, integrado, open, acoes }: PainelHabitosProps) {
  const done = state.habits.filter((h) => h.doneToday).length;
  const capped = Math.min(done, state.goalTarget);
  const bonus = Math.max(0, done - state.goalTarget);
  const missing = Math.max(0, state.goalTarget - done);
  return (
    <Shell
      integrado={integrado}
      icon={Repeat}
      title="Hábitos de hoje"
      subtitle={
        state.todayClosed
          ? `Dia fechado: ${done} feitos, chama garantida hoje${bonus > 0 ? ` e +${bonus} de bônus` : ""}.`
          : `Faltam ${missing} para fechar o dia e manter a chama acesa (combinado de ${state.goalTarget}).`
      }
      color="var(--green)"
      soft="var(--green-soft)"
      openLabel="Abrir Hábitos"
      onOpen={open}
    >
      <Stats
        items={[
          { value: `${capped}/${state.goalTarget}`, label: "para fechar o dia", color: "var(--green)" },
          { value: String(done), label: "feitos hoje" },
          { value: `${state.streak} dias`, label: "de chama seguida", color: "var(--gold)" },
        ]}
      />
      <Bar
        pct={state.goalTarget > 0 ? (capped / state.goalTarget) * 100 : 0}
        color="var(--green)"
        label={`Check-in de hoje: ${capped} de ${state.goalTarget} hábitos para fechar o dia`}
      />
      <ul className="mt-3 space-y-2">
        {state.habits.map((habit) => (
          <li
            key={habit.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
          >
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--green-soft)] text-[var(--green)]"
            >
              <HabitIcon icon={habit.icon} size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-base font-semibold leading-snug ${habit.doneToday ? "text-[var(--dim)] line-through" : ""}`}
              >
                {habit.name}
              </span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                Semana: {Math.min(habit.weekDone, habit.weekTarget)} de{" "}
                {habit.weekTarget}
                {habit.weekDone >= habit.weekTarget
                  ? " · semana fechada"
                  : ` · faltam ${habit.weekTarget - habit.weekDone}`}
              </span>
            </span>
            <CheckAction
              done={habit.doneToday}
              doneLabel="Feito"
              todoLabel="Fiz hoje"
              ariaLabel={
                habit.doneToday
                  ? `${habit.name} já feito hoje. Toque para desmarcar.`
                  : `Marcar ${habit.name} como feito hoje`
              }
              onClick={() => acoes.onToggleHabit(habit.id)}
            />
            {(!habit.doneToday ||
              (dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === habit.id)) && (
              <DailyFocusSelectButton
                title={habit.name}
                kind="habito"
                selected={
                  dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                  dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === habit.id
                }
                onSelect={() => acoes.onSelectDailyFocus("habito", habit.id)}
              />
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-sm leading-snug text-[var(--dim)]">
        Congelamentos guardados: {streakFreezesLeft(state)} — protegem a
        chama num dia que escapar.
      </p>
    </Shell>
  );
}

export interface PainelTarefasProps {
  openCards: BoardCard[];
  allCards: BoardCard[];
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelTarefas({ openCards, allCards, state, integrado, open, acoes }: PainelTarefasProps) {
  const todayOpen = openCards.filter((c) => c.dueToday);
  const doneToday = allCards.filter(
    (c) => c.col === "done" && c.doneDate === state.simDate,
  ).length;
  const doing = openCards.filter((c) => c.col === "doing").length;
  /* Prazo fatal junto de Tarefas (20/12/2026), destacado:
     vencido e o de hoje vêm primeiro, em vermelho */
  const fatal = openCards
    .filter((c) => c.fatalDeadline)
    .sort(compareByFatal);
  const fatalOverdue = fatal.filter(
    (c) => (fatalDays(c, state.simDate) ?? 0) < 0,
  );
  const fatalToday = fatal.filter(
    (c) => fatalDays(c, state.simDate) === 0,
  );
  const quadrantOrder = new Map(QUADRANTS.map((q, i) => [q.key, i]));
  const top = [...openCards]
    .sort(
      (a, b) =>
        Number(b.dueToday ?? false) - Number(a.dueToday ?? false) ||
        compareByFatal(a, b) ||
        (quadrantOrder.get(a.quadrant ?? "agendar") ?? 9) -
          (quadrantOrder.get(b.quadrant ?? "agendar") ?? 9) ||
        a.title.localeCompare(b.title, "pt-BR"),
    )
    .slice(0, 4);
  return (
    <Shell
      integrado={integrado}
      icon={ListChecks}
      title="Tarefas e matriz"
      subtitle="Tarefas, matriz de prioridades e prazo fatal juntos: o fatal vem destacado primeiro. Conclua aqui mesmo."
      color="#ffd21f"
      soft="#33300a"
      openLabel="Abrir Tarefas e a matriz"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(openCards.length), label: "abertas no total" },
          { value: String(todayOpen.length), label: "para hoje", color: "#ffd21f" },
          { value: String(doneToday), label: "concluídas hoje", color: "var(--green)" },
        ]}
      />
      {fatal.length > 0 && (
        <div
          className="mt-3 rounded-2xl bg-[var(--danger-fill)]/15 px-3 py-2.5 ring-1 ring-[#ff0000]/60"
          aria-label={`Prazo fatal: ${fatalOverdue.length} vencido${fatalOverdue.length === 1 ? "" : "s"}, ${fatalToday.length} vencendo hoje, ${fatal.length} no total`}
        >
          <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#ff5c73]">
            <Flag size={16} aria-hidden /> Prazo fatal
            {fatalOverdue.length > 0
              ? ` · ${fatalOverdue.length} vencido${fatalOverdue.length === 1 ? "" : "s"}`
              : fatalToday.length > 0
                ? ` · ${fatalToday.length} vence${fatalToday.length === 1 ? "" : "m"} hoje`
                : ""}
          </p>
          <ul className="mt-2 space-y-2">
            {fatal.slice(0, 3).map((card) => {
              const days = fatalDays(card, state.simDate) ?? 0;
              return (
                <li key={card.id} className="flex flex-wrap items-center gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold leading-snug">
                      {card.title}
                    </span>
                    <span
                      className={`block text-sm font-bold leading-snug ${days <= 0 ? "text-[#ff5c73]" : "text-[var(--dim)]"}`}
                    >
                      {days < 0
                        ? `venceu há ${Math.abs(days)} dia${Math.abs(days) === 1 ? "" : "s"}`
                        : days === 0
                          ? "vence hoje"
                          : `restam ${days} dia${days === 1 ? "" : "s"}`}
                    </span>
                  </span>
                  <CheckAction
                    done={false}
                    doneLabel="Feita"
                    todoLabel="Concluir"
                    ariaLabel={`Concluir a tarefa ${card.title}, de prazo fatal`}
                    onClick={() => acoes.onToggleTask(card.id)}
                  />
                  <DailyFocusSelectButton
                    title={card.title}
                    kind="tarefa"
                    selected={
                      dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "tarefa" &&
                      dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === card.id
                    }
                    onSelect={() => acoes.onSelectDailyFocus("tarefa", card.id)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <p className="mt-3 text-sm font-extrabold">Matriz de prioridades</p>
      <ul className="mt-1.5 grid grid-cols-2 gap-2" aria-label="Tarefas abertas em cada quadrante da matriz">
        {QUADRANTS.map((q) => {
          const count = openCards.filter((c) => c.quadrant === q.key).length;
          return (
            <li
              key={q.key}
              className="rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
              style={{ boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${q.color} 20%, transparent)` }}
            >
              <span className="flex items-center gap-1.5 text-sm font-bold leading-tight">
                <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: q.color }} />
                {q.label}
              </span>
              <span className="mt-0.5 block text-xs leading-tight text-[var(--dim)]">{q.hint}</span>
              <strong className="mt-1 block text-lg leading-none" style={{ color: q.color }}>
                {count}
              </strong>
            </li>
          );
        })}
      </ul>
      {doing > 0 && (
        <p className="mt-2 text-sm text-[var(--dim)]">
          {doing} {doing === 1 ? "tarefa já está" : "tarefas já estão"} em
          andamento nos Quadros.
        </p>
      )}
      {top.length === 0 ? (
        <EmptyNote>Nenhuma tarefa aberta. Dia limpo por aqui.</EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2">
          {top.map((card) => {
            const q = QUADRANTS.find((item) => item.key === card.quadrant);
            const when =
              fatalLabel(card, state.simDate) ??
              scheduledLabel(card, state.simDate) ??
              (card.dueToday ? "para hoje" : null);
            return (
              <li
                key={card.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug">
                    {card.title}
                  </span>
                  <span className="block text-sm leading-snug text-[var(--dim)]">
                    {q ? (
                      <span style={{ color: q.color }} className="font-semibold">
                        {q.label}
                      </span>
                    ) : null}
                    {when ? ` · ${when}` : ""}
                    {card.fatalDeadline ? (
                      <span className="ml-1.5 rounded-full bg-[#ff0000] px-2 py-0.5 text-2xs font-extrabold text-white">
                        prazo fatal
                      </span>
                    ) : null}
                  </span>
                </span>
                <CheckAction
                  done={false}
                  doneLabel="Feita"
                  todoLabel="Concluir"
                  ariaLabel={`Concluir a tarefa ${card.title}`}
                  onClick={() => acoes.onToggleTask(card.id)}
                />
                <DailyFocusSelectButton
                  title={card.title}
                  kind="tarefa"
                  selected={
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "tarefa" &&
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === card.id
                  }
                  onSelect={() => acoes.onSelectDailyFocus("tarefa", card.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}

export interface PainelPrazoFatalProps {
  openCards: BoardCard[];
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelPrazoFatal({ openCards, state, integrado, open, acoes }: PainelPrazoFatalProps) {
  const fatal = openCards.filter((c) => c.fatalDeadline).sort(compareByFatal);
  const overdue = fatal.filter((c) => (fatalDays(c, state.simDate) ?? 0) < 0);
  const today = fatal.filter((c) => fatalDays(c, state.simDate) === 0);
  const next7 = fatal.filter((c) => {
    const days = fatalDays(c, state.simDate) ?? 999;
    return days > 0 && days <= 7;
  });
  return (
    <Shell
      integrado={integrado}
      icon={Flag}
      title="Prazo fatal"
      subtitle="O último dia possível de cada tarefa, do mais urgente para o menos. Vencido aparece primeiro."
      color={overdue.length > 0 ? "#ff5a6e" : "var(--gold)"}
      soft={overdue.length > 0 ? "#33141c" : "var(--gold-soft)"}
      openLabel="Abrir Tarefas"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(overdue.length), label: "vencidos", color: overdue.length > 0 ? "#ff5a6e" : undefined },
          { value: String(today.length), label: "vencem hoje", color: "var(--gold)" },
          { value: String(next7.length), label: "nos próximos 7 dias" },
        ]}
      />
      {fatal.length === 0 ? (
        <EmptyNote>
          Nenhuma tarefa com prazo fatal em aberto. Quando uma tiver data
          limite, ela aparece aqui com a contagem.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2">
          {fatal.slice(0, 5).map((card) => {
            const days = fatalDays(card, state.simDate);
            const q = QUADRANTS.find((item) => item.key === card.quadrant);
            return (
              <li
                key={card.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug">
                    {card.title}
                  </span>
                  <span
                    className="block text-sm font-semibold leading-snug"
                    style={{
                      color:
                        days !== null && days < 0
                          ? "#ff5a6e"
                          : days !== null && days <= 1
                            ? "var(--gold)"
                            : "var(--dim)",
                    }}
                  >
                    {fatalLabel(card, state.simDate)}
                    {q ? <span className="font-normal text-[var(--dim)]"> · {q.label}</span> : null}
                  </span>
                </span>
                <CheckAction
                  done={false}
                  doneLabel="Feita"
                  todoLabel="Concluir"
                  ariaLabel={`Concluir a tarefa ${card.title}, ${fatalLabel(card, state.simDate) ?? "com prazo fatal"}`}
                  onClick={() => acoes.onToggleTask(card.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}
