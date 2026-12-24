/* Áreas: metas maiores e hábitos — as telas (Hábitos e Metas). Réguas em metas-regras.ts, formulários em metas-formulario.tsx e habitos-formulario.tsx, calendários em habitos-calendario.tsx (fatiamento de 20/12/2026, sem mudar comportamento; quem importava daqui continua importando daqui). O coração do aplicativo; no real, `goals`/`goal_steps` e `habits`/`check_ins`/`streaks`. */

export {
type BigGoalInput,
type GoalHorizon,
HORIZONS,
NO_HORIZON_STYLE,
daysUntil,
deadlineLabel,
goalColor,
goalConstancy,
horizonOf,
horizonStyle,
linkedHabits,
linkedTasks
} from "./metas-regras";
export {
BigGoalForm,
GoalHabitRow
} from "./metas-formulario";
export {
DAY_STATE_LABEL,
DAY_TICK_COLORS,
type DayTickState,
GENERAL_CAL_KINDS,
type GeneralCalEvent,
type GeneralCalKind,
GeneralTasksCalendar,
HabitMonthCalendar,
WEEKDAY_LETTERS,
habitDayDone,
habitDayState,
habitWeekState,
mondayOf,
monthLabel,
monthWeeks
} from "./habitos-calendario";
export {
HabitForm,
type NewHabitInput,
resolveNewGoal
} from "./habitos-formulario";
export { Habits } from "./habitos-tela";

export { Goals } from "./metas-tela";

/* formulário completo de novo hábito — o MESMO na tela inicial, na
   área Eu e na área de metas: nome, meta ligada (com explicação e
   atalho para as metas maiores), ícone (com opção de criar um ícone
   com o nome que a pessoa quiser, salvo na lista) e vezes por semana */
