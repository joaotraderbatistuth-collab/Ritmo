/* Área: hábitos — calendário do mês de cada hábito e calendário geral de prazos, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, derivam de `check_ins` e dos prazos das tarefas. */
import {
HabitIcon,
ticksCaption
} from "./compartilhado";
import {
type SimState
} from "./estado";
import {
addDaysKey,
dateKey,
simulationDateLabel
} from "./formatacao";
import {
type Habit,
habitMetaLabel
} from "./habitos-tipos";
import {
formatTimeLabel,
shortDateLabel
} from "./quadros-regras";
import {
CalendarDays,
ChevronRight,
ChevronUp,
Flag,
Target
} from "lucide-react";
import {
useEffect,
useState
} from "react";

/* Calendário dos tracinhos: dias do mês a partir da sequência de
   cada hábito. Semana completa (tracinho verde) preenche a semana
   inteira como cumprida — vale para frequência semanal tipo 3x ou
   2x: cumpriu a programação, a semana fecha. Semana que escapou
   mostra os dias feitos sem fechar; a semana vigente mostra o que
   já foi feito. */
export function mondayOf(key: string): string {
  const d = new Date(`${key}T12:00:00`);
  return addDaysKey(key, -((d.getDay() + 6) % 7));
}

export function habitWeekState(
  habit: Habit,
  weekMonday: string,
  simDate: string,
): "done" | "broken" | "current" | "future" | "before" {
  const currentMonday = mondayOf(simDate);
  if (weekMonday === currentMonday) {
    return habit.weekDone >= habit.weekTarget ? "done" : "current";
  }
  if (weekMonday > currentMonday) return "future";
  const weeksAgo = Math.round(
    (new Date(`${currentMonday}T12:00:00`).getTime() -
      new Date(`${weekMonday}T12:00:00`).getTime()) /
      (7 * 86400000),
  );
  const link = habit.chain[habit.chain.length - weeksAgo];
  return link ?? "before";
}

export function habitDayDone(habit: Habit, dayKey: string, simDate: string): boolean {
  if (dayKey > simDate) return false;
  if (dayKey === simDate) return habit.doneToday;
  const monday = mondayOf(dayKey);
  const state = habitWeekState(habit, monday, simDate);
  if (state === "done") return true;
  const dayIndex = Math.round(
    (new Date(`${dayKey}T12:00:00`).getTime() -
      new Date(`${monday}T12:00:00`).getTime()) /
      86400000,
  );
  if (state === "current") {
    const doneBeforeToday = habit.weekDone - (habit.doneToday ? 1 : 0);
    return dayIndex < doneBeforeToday;
  }
  if (state === "broken") return dayIndex < Math.max(0, habit.weekTarget - 1);
  return false;
}

export function monthWeeks(simDate: string): string[][] {
  const ref = new Date(`${simDate}T12:00:00`);
  const first = dateKey(new Date(ref.getFullYear(), ref.getMonth(), 1));
  const last = dateKey(new Date(ref.getFullYear(), ref.getMonth() + 1, 0));
  const weeks: string[][] = [];
  let monday = mondayOf(first);
  while (monday <= last) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDaysKey(monday, i)));
    monday = addDaysKey(monday, 7);
  }
  return weeks;
}

export function monthLabel(simDate: string): string {
  const label = new Date(`${simDate}T12:00:00`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export const WEEKDAY_LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];

/* Estado de cada dia no calendário do hábito: embaixo do número
   vai um tracinho na cor do dia. Verde = cumprido; vermelho =
   escapou (a sequência continua verde no dia seguinte); laranja =
   hoje, em curso, ainda dá tempo; cinza = ainda vem ou sem
   registro. Em hábito de frequência semanal (3x, 2x), dia sem
   marcação não é falta: só o domingo da semana que escapou fica
   vermelho, fechando aquela semana. */
export type DayTickState = "done" | "missed" | "today" | "future" | "neutral";

export function habitDayState(habit: Habit, dayKey: string, simDate: string): DayTickState {
  if (dayKey > simDate) return "future";
  if (dayKey === simDate) return habit.doneToday ? "done" : "today";
  if (habitDayDone(habit, dayKey, simDate)) return "done";
  const monday = mondayOf(dayKey);
  const weekState = habitWeekState(habit, monday, simDate);
  const dayIndex = Math.round(
    (new Date(`${dayKey}T12:00:00`).getTime() -
      new Date(`${monday}T12:00:00`).getTime()) /
      86400000,
  );
  if (weekState === "broken") {
    return habit.weekTarget >= 7 || dayIndex === 6 ? "missed" : "neutral";
  }
  if (weekState === "current" && habit.weekTarget >= 7) return "missed";
  return "neutral";
}

export const DAY_TICK_COLORS: Record<DayTickState, string> = {
  done: "#2fe08c",
  missed: "#ff6b6b",
  today: "#ffd23e",
  future: "var(--border)",
  neutral: "var(--border)",
};

export const DAY_STATE_LABEL: Record<DayTickState, string> = {
  done: "cumprido",
  missed: "escapou",
  today: "hoje, em curso — ainda dá tempo",
  future: "ainda vem",
  neutral: "sem marcação",
};

/* Calendário do mês de UM hábito, logo abaixo dele na lista
   (decisão do Maurício em 18/12/2026: primeiro o hábito, depois
   o calendário dele — sem calendário solto longe do hábito, para
   não precisar procurar de quem é). O número do dia limpo, com
   um tracinho colorido embaixo dele — verde no dia cumprido,
   vermelho no que escapou, laranja no dia de hoje, em curso.
   Quem não quiser ver minimiza o calendário daquele hábito. */
export function HabitMonthCalendar({
  habit,
  simDate,
  title,
  hint,
  showLegend = true,
  onMinimize,
  minimizeId,
}: {
  habit: Habit;
  simDate: string;
  title: string;
  hint?: string;
  /* vários calendários abertos na lista, a legenda vai só no
     primeiro, para a sequência não ficar pesada nem apertada */
  showLegend?: boolean;
  /* minimizar este calendário, deixando só o hábito à mostra */
  onMinimize?: () => void;
  minimizeId?: string;
}) {
  const weeks = monthWeeks(simDate);
  const month = simDate.slice(0, 7);
  const legend: { state: DayTickState; label: string }[] = [
    { state: "done", label: "Verde: dia cumprido" },
    { state: "missed", label: "Vermelho: escapou — a sequência continua" },
    { state: "today", label: "Laranja: hoje, em curso" },
    { state: "future", label: "Cinza: ainda vem ou sem registro" },
  ];
  return (
    <section aria-label={title} className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-3 py-4">
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-1 pb-3">
        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--green-soft)] text-[var(--green)]">
          <HabitIcon icon={habit.icon} size={26} />
        </span>
        <div className="min-w-0 flex-1">
          {/* o nome do hábito já está logo acima, na linha dele:
              aqui o título é o mês, sem repetir o nome */}
          <h3 className="text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Minha constância · {monthLabel(simDate).toLowerCase()}
          </h3>
          <p className="text-sm leading-snug text-[var(--dim)]">
            {habitMetaLabel(habit)}
          </p>
          <p className={`text-sm font-semibold leading-snug ${habit.weekDone >= habit.weekTarget ? "text-[var(--green)]" : "text-[var(--dim)]"}`}>
            {ticksCaption(habit)} · {Math.min(habit.weekDone, habit.weekTarget)}/{habit.weekTarget} nesta semana
          </p>
        </div>
        {onMinimize && (
          <button
            type="button"
            id={minimizeId}
            onClick={onMinimize}
            aria-expanded={true}
            aria-label={`Minimizar Minha constância de ${habit.name}`}
            className="flex min-h-11 shrink-0 items-center gap-1 self-start rounded-full bg-[var(--surface-2)] px-3 text-sm font-bold text-[var(--dim)]"
          >
            Minimizar
            <ChevronUp size={16} aria-hidden />
          </button>
        )}
      </div>
      {hint && <p className="mt-2.5 px-1 text-sm leading-snug text-[var(--dim)]">{hint}</p>}
      <div className="mt-3 grid grid-cols-7 text-center" aria-hidden>
        {WEEKDAY_LETTERS.map((letter, i) => (
          <span key={i} className="text-xs font-bold text-[var(--dim)]">{letter}</span>
        ))}
      </div>
      <div className="mt-1 space-y-1.5">
        {weeks.map((week) => (
          <div key={week[0]} className="grid grid-cols-7">
            {week.map((day) => {
              const inMonth = day.startsWith(month);
              const dayState = habitDayState(habit, day, simDate);
              const isToday = day === simDate;
              return (
                <span
                  key={day}
                  role="img"
                  aria-label={`Dia ${Number(day.slice(8, 10))}: ${DAY_STATE_LABEL[dayState]}${isToday && dayState === "done" ? ", hoje" : ""}`}
                  className={`relative flex h-12 flex-col items-center justify-center gap-1.5 ${inMonth ? "" : "opacity-30"}`}
                >
                  <span
                    aria-hidden
                    className={`text-base font-extrabold leading-none ${
                      isToday ? "text-[var(--gold)]" : inMonth ? "" : "text-[var(--dim)]"
                    }`}
                  >
                    {Number(day.slice(8, 10))}
                  </span>
                  {/* tracinho na cor do dia, embaixo do número */}
                  <span
                    aria-hidden
                    className="h-1.5 w-5 rounded-full"
                    style={{ background: DAY_TICK_COLORS[dayState] }}
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {showLegend && (
      <ul className="mt-3 grid grid-cols-1 gap-1.5 px-1 min-[380px]:grid-cols-2" aria-label="Legenda da Minha constância">
        {legend.map((item) => (
          <li key={item.state} className="flex items-center gap-2 text-sm leading-tight text-[var(--dim)]">
            <span
              aria-hidden
              className="h-1.5 w-5 shrink-0 rounded-full"
              style={{ background: DAY_TICK_COLORS[item.state] }}
            />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}

/* Calendário de tarefas e prazos (decisão do Maurício em
   18/12/2026, reversível): mora em Tarefas, logo abaixo da
   matriz — junto de quem cria a tarefa e marca o prazo, e longe
   dos Hábitos, onde só ficam os calendários de cada hábito com
   os tracinhos de cada dia. O mês inteiro com as tarefas e os
   prazos: prazo para realizar em dourado, prazo fatal em
   vermelho e prazo de meta em verde-água. Dia folgado, com
   bolinhas numeradas; tocar no dia mostra, embaixo e sem
   apertar, o que vence nele. */
export type GeneralCalKind = "realizar" | "fatal" | "meta";

export const GENERAL_CAL_KINDS: Record<GeneralCalKind, { label: string; color: string }> = {
  realizar: { label: "Prazo para realizar", color: "#ffc21c" },
  fatal: { label: "Prazo fatal", color: "#ff5a6e" },
  meta: { label: "Prazo da meta", color: "#6ee7d8" },
};

export interface GeneralCalEvent {
  id: string;
  /* tarefa/meta dona do prazo: o número da bolinha é dela, o mesmo
     no prazo para realizar e no prazo fatal, só muda a cor */
  sourceId: string;
  num: number;
  date: string;
  kind: GeneralCalKind;
  title: string;
  detail: string;
}

export function GeneralTasksCalendar({ state }: { state: SimState }) {
  const simDate = state.simDate;
  const [selected, setSelected] = useState(simDate);
  useEffect(() => {
    setSelected(simDate);
  }, [simDate]);
  const events: GeneralCalEvent[] = [];
  for (const board of state.boards) {
    for (const card of board.cards) {
      if (card.col === "done") continue;
      const time = formatTimeLabel(card.scheduledTime);
      if (card.scheduledDate) {
        events.push({
          id: `${card.id}-realizar`,
          sourceId: card.id,
          num: 0,
          date: card.scheduledDate,
          kind: "realizar",
          title: card.title,
          detail: `${GENERAL_CAL_KINDS.realizar.label} · ${board.name}${time ? ` · ${time}` : ""}`,
        });
      }
      if (card.fatalDeadline) {
        events.push({
          id: `${card.id}-fatal`,
          sourceId: card.id,
          num: 0,
          date: card.fatalDeadline,
          kind: "fatal",
          title: card.title,
          detail: `${GENERAL_CAL_KINDS.fatal.label} · ${board.name}`,
        });
      }
    }
  }
  for (const goal of state.bigGoals) {
    if (!goal.deadline) continue;
    events.push({
      id: `${goal.id}-meta`,
      sourceId: goal.id,
      num: 0,
      date: goal.deadline,
      kind: "meta",
      title: goal.name,
      detail: GENERAL_CAL_KINDS.meta.label,
    });
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  /* número estável de cada tarefa/meta, pela ordem do primeiro
     prazo dela: é o número dentro da bolinha colorida no dia e o
     mesmo na legenda embaixo, com o nome da tarefa */
  const numBySource = new Map<string, number>();
  for (const event of events) {
    if (!numBySource.has(event.sourceId)) {
      numBySource.set(event.sourceId, numBySource.size + 1);
    }
    event.num = numBySource.get(event.sourceId) ?? 0;
  }
  const byDay = new Map<string, GeneralCalEvent[]>();
  for (const event of events) {
    const list = byDay.get(event.date) ?? [];
    list.push(event);
    byDay.set(event.date, list);
  }
  const weeks = monthWeeks(simDate);
  const month = simDate.slice(0, 7);
  const selectedEvents = byDay.get(selected) ?? [];
  const upcoming = events.filter((e) => e.date >= simDate).slice(0, 5);
  /* bolinha colorida com o número da tarefa dentro: a cor diz o
     tipo de prazo, o número diz de qual tarefa é (legenda embaixo) */
  const numberedBall = (e: GeneralCalEvent, big = false) => (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold leading-none text-[#14181a] ${
        big ? "h-7 w-7 text-sm" : "h-5 w-5 text-2xs"
      }`}
      style={{ background: GENERAL_CAL_KINDS[e.kind].color }}
    >
      {e.num}
    </span>
  );
  const monthEvents = events.filter((e) => e.date.startsWith(month));
  const legendSources = [...new Map(monthEvents.map((e) => [e.sourceId, e])).values()].sort(
    (a, b) => a.num - b.num,
  );
  const kindIcon = (kind: GeneralCalKind) =>
    kind === "fatal" ? (
      <Flag size={16} aria-hidden />
    ) : kind === "meta" ? (
      <Target size={16} aria-hidden />
    ) : (
      <CalendarDays size={16} aria-hidden />
    );
  return (
    <section
      aria-label="Calendário de tarefas e prazos"
      className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 py-5"
    >
      <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold)]">
          <CalendarDays size={26} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Calendário de tarefas e prazos
          </h3>
          <p className="text-sm leading-snug text-[var(--dim)]">
            Tarefas e prazos de {monthLabel(simDate).toLowerCase()}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
        O mês inteiro dos seus prazos, num lugar só. A
        bolinha colorida tem o número da tarefa: a cor diz o tipo
        de prazo e a legenda embaixo diz de quem é cada número.
        Toque num dia para ver o que vence nele.
      </p>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center" aria-hidden>
        {WEEKDAY_LETTERS.map((letter, i) => (
          <span key={i} className="text-xs font-bold text-[var(--dim)]">{letter}</span>
        ))}
      </div>
      <div className="mt-1.5 space-y-1.5">
        {weeks.map((week) => (
          <div key={week[0]} className="grid grid-cols-7 gap-1.5">
            {week.map((day) => {
              const inMonth = day.startsWith(month);
              const dayEvents = byDay.get(day) ?? [];
              const isToday = day === simDate;
              const isSelected = day === selected;
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${simulationDateLabel(day)}${isToday ? ", hoje" : ""}: ${
                    dayEvents.length === 0
                      ? "nenhum prazo"
                      : dayEvents.map((e) => `${GENERAL_CAL_KINDS[e.kind].label.toLowerCase()} de ${e.title}`).join("; ")
                  }`}
                  onClick={() => setSelected(day)}
                  className={`flex h-16 flex-col items-center justify-center gap-1.5 rounded-2xl px-0.5 ${
                    isSelected
                      ? "bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]"
                      : isToday
                        ? "bg-[var(--gold-soft)] ring-1 ring-[var(--gold)]/60"
                        : "bg-[var(--surface-2)]/50"
                  } ${inMonth ? "" : "opacity-35"}`}
                >
                  <span className={`text-base font-extrabold leading-none ${isToday ? "text-[var(--gold)]" : ""}`}>
                    {Number(day.slice(8, 10))}
                  </span>
                  <span className="flex h-5 items-center gap-0.5" aria-hidden>
                    {dayEvents.slice(0, 2).map((e) => (
                      <span key={e.id}>{numberedBall(e)}</span>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-2xs font-bold leading-none text-[var(--dim)]">
                        +{dayEvents.length - 2}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2" aria-label="Legenda das cores do calendário de tarefas e prazos">
        {(Object.keys(GENERAL_CAL_KINDS) as GeneralCalKind[]).map((kind) => (
          <li key={kind} className="flex items-center gap-2 text-sm text-[var(--dim)]">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: GENERAL_CAL_KINDS[kind].color }} />
            {GENERAL_CAL_KINDS[kind].label}
          </li>
        ))}
      </ul>
      {legendSources.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Legenda das bolinhas numeradas: número e tarefa">
          {legendSources.map((first) => {
            const own = monthEvents.filter((e) => e.sourceId === first.sourceId);
            return (
              <li key={first.sourceId} className="flex items-center gap-2.5">
                <span className="flex shrink-0 items-center gap-1">
                  {own.map((e) => (
                    <span key={e.id}>{numberedBall(e, true)}</span>
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug">{first.title}</span>
                  <span className="block text-sm leading-snug text-[var(--dim)]">
                    {own
                      .map((e) => `${GENERAL_CAL_KINDS[e.kind].label.toLowerCase()} em ${shortDateLabel(e.date)}`)
                      .join(" · ")}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5 border-t border-[var(--border)] pt-4">
        <h4 className="text-base font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          {simulationDateLabel(selected).charAt(0).toUpperCase() + simulationDateLabel(selected).slice(1)}
          {selected === simDate ? " · hoje" : ""}
        </h4>
        {selectedEvents.length === 0 ? (
          <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
            Nenhum prazo neste dia.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {selectedEvents.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)]/60 px-3.5 py-3"
              >
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)]"
                  style={{ color: GENERAL_CAL_KINDS[e.kind].color }}
                >
                  {kindIcon(e.kind)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold leading-snug leading-snug">{e.title}</span>
                  <span className="block text-sm leading-snug text-[var(--dim)]">{e.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {upcoming.length > 0 && (
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <h4 className="text-base font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Próximos prazos
          </h4>
          <ul className="mt-2 space-y-2">
            {upcoming.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-label={`Ver ${shortDateLabel(e.date)}: ${GENERAL_CAL_KINDS[e.kind].label.toLowerCase()} de ${e.title}`}
                  onClick={() => setSelected(e.date)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-[var(--surface-2)]/60 px-3.5 py-3 text-left"
                >
                  <span
                    aria-hidden
                    className="shrink-0 rounded-full px-2.5 py-1 text-sm font-extrabold"
                    style={{
                      color: GENERAL_CAL_KINDS[e.kind].color,
                      background: "var(--surface)",
                    }}
                  >
                    {shortDateLabel(e.date)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold leading-snug leading-snug">{e.title}</span>
                    <span className="block text-sm leading-snug text-[var(--dim)]">{e.detail}</span>
                  </span>
                  <ChevronRight size={16} aria-hidden className="shrink-0 text-[var(--dim)]" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}


