/* Área: metas maiores — réguas (faixas 21/90/365, prazo, cor, ligação com hábitos e tarefas) separadas da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, `goals`/`goal_steps`/`goal_habits`. */
import {
type SimState
} from "./estado";
import {
type Habit,
habitMetaText
} from "./habitos-tipos";
import {
type BigGoal,
type GoalPlanKind
} from "./metas-tipos";
import {
type Board,
type BoardCard
} from "./quadros-regras";

/* Faixas das metas ao longo do tempo: curto até 21 dias, médio até
   3 meses, longo até 1 ano (ou mais). A classificação é natural: a
   pessoa escolhe o prazo ao criar e a meta cai na faixa certa sozinha.
   As metas menores (hábitos do dia a dia) são o curto prazo da vida
   real e ficam na aba "Hábitos". */
export type GoalHorizon = "curto" | "medio" | "longo";

/* cada prazo tem a sua cor, a mesma em todo lugar onde a meta
   aparece: curto verde, médio dourado, longo roxo — dá para saber
   o prazo da meta só de bater o olho na cor dela */
export const HORIZONS: {
  key: GoalHorizon;
  label: string;
  hint: string;
  days: number;
  example: string;
  color: string;
  soft: string;
  onColor: string;
}[] = [
  {
    key: "curto",
    label: "Curto prazo",
    hint: "21 dias",
    days: 21,
    color: "#00dc82",
    soft: "#06301f",
    onColor: "#032117",
    example: "Para começar e adaptar: 21 dias bastam para o hábito nascer e você sentir se encaixa na sua vida. Ex.: alongar 10 minutos ao acordar, dormir antes das 23h.",
  },
  {
    key: "medio",
    label: "Médio prazo",
    hint: "90 dias",
    days: 90,
    color: "#ffc21c",
    soft: "#33270a",
    onColor: "#2b1f02",
    example: "Para consolidar: se 21 dias só fizeram nascer, 90 dias fazem o hábito ficar de pé sozinho, sem depender de força de vontade. Ex.: correr 5 km sem parar, guardar um valor fixo todo mês.",
  },
  {
    key: "longo",
    label: "Longo prazo",
    hint: "1 ano",
    days: 365,
    color: "#b388ff",
    soft: "#2a1e45",
    onColor: "#1d1033",
    example: "Para transformar o estilo de vida: em 1 ano o hábito deixa de ser esforço e vira quem você é. Ex.: completar uma meia-maratona, ler 12 livros no ano.",
  },
];

export function daysUntil(deadline: string, simDate: string): number {
  return Math.round(
    (new Date(`${deadline}T12:00:00`).getTime() -
      new Date(`${simDate}T12:00:00`).getTime()) /
      86400000,
  );
}

export function horizonOf(goal: BigGoal, simDate: string): GoalHorizon | null {
  if (!goal.deadline) return null;
  const days = daysUntil(goal.deadline, simDate);
  if (days <= 21) return "curto";
  if (days <= 90) return "medio";
  return "longo";
}

/* a cor da meta pelo prazo dela; sem prazo, cinza neutro */
export const NO_HORIZON_STYLE = { color: "#9aa3a8", soft: "#23282b", onColor: "#14181a" };
export function horizonStyle(goal: BigGoal, simDate: string) {
  const key = horizonOf(goal, simDate);
  return HORIZONS.find((h) => h.key === key) ?? null;
}
export function goalColor(goal: BigGoal, simDate: string) {
  return horizonStyle(goal, simDate) ?? NO_HORIZON_STYLE;
}

/* hábitos ligados a uma meta maior: pelo vínculo guardado ou porque a
   meta ligada escrita no hábito é o nome dela */
export function linkedHabits(state: SimState, goal: BigGoal): Habit[] {
  return state.habits.filter(
    (h) =>
      h.bigGoalId === goal.id ||
      habitMetaText(h.meta).toLowerCase() === goal.name.trim().toLowerCase(),
  );
}

/* tarefas menores ligadas: a meta maior se quebra em tarefas e
   hábitos do dia a dia */
export function linkedTasks(
  state: SimState,
  goal: BigGoal,
): { board: Board; card: BoardCard }[] {
  return state.boards.flatMap((board) =>
    board.cards
      .filter((card) => card.bigGoalId === goal.id)
      .map((card) => ({ board, card })),
  );
}

/* progresso da meta maior pela constância dos hábitos ligados:
   vezes feitas nesta semana e semanas completas no total */
export function goalConstancy(habits: Habit[]): { done: number; target: number; pct: number; semanas: number } {
  const done = habits.reduce((sum, h) => sum + Math.min(h.weekDone, h.weekTarget), 0);
  const target = habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const semanas = habits.reduce(
    (sum, h) =>
      sum + h.chain.filter((l) => l === "done").length + (h.weekDone >= h.weekTarget ? 1 : 0),
    0,
  );
  return { done, target, pct: target > 0 ? Math.min(100, (done / target) * 100) : 0, semanas };
}

export function deadlineLabel(goal: BigGoal, simDate: string): string | null {
  if (!goal.deadline) return null;
  const date = new Date(`${goal.deadline}T12:00:00`);
  const formatted = date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const days = daysUntil(goal.deadline, simDate);
  const when =
    days > 1 ? `faltam ${days} dias` : days === 1 ? "é amanhã" : days === 0 ? "é hoje" : "prazo passou — ajuste quando quiser";
  return `Prazo: ${formatted} · ${when}`;
}

export interface BigGoalInput {
  id?: string;
  name: string;
  deadline?: string;
  why: string;
  habitIds: string[];
  /* hábitos criados na hora, sem sair da tela de criar a meta */
  newHabits: { name: string; weekTarget: number }[];
  planTitles: string[];
  planKind?: GoalPlanKind;
  planIntro?: string;
  labels?: string[];
  allLabels?: string[];
}

