/* Área: tarefas concluídas — regras puras da página própria
   (decisão de 20/12/2026: concluída não fica mais listada na
   tela de Tarefas, para a lista não virar mil itens; mora numa
   página separada, aberta pelo link "Clique aqui para ver as
   tarefas concluídas", com filtro por mês, etiqueta,
   classificação da matriz e área/quadro). A data que manda no
   mês é o doneDate do cartão (dia em que foi concluída);
   concluída antiga sem data registrada cai em "Sem data
   registrada", nunca num mês inventado. No aplicativo real
   isto é consulta sobre `cards` (col = done), com os mesmos
   filtros virando parâmetros da busca. */
import { QUADRANTS, type Board, type BoardCard, type QuadrantKey } from "./quadros-regras";

export interface DoneTask {
  board: Board;
  card: BoardCard;
}

export interface DoneTaskFilters {
  /* "todas" | "AAAA-MM" | "sem-data" */
  month: string;
  /* "todas" | nome da etiqueta | "sem-etiqueta" */
  label: string;
  /* "todas" | QuadrantKey */
  quadrant: string;
  /* "todas" | id do quadro (a área da tarefa) */
  area: string;
}

export const DONE_TASK_FILTERS_ALL: DoneTaskFilters = {
  month: "todas",
  label: "todas",
  quadrant: "todas",
  area: "todas",
};

export function doneTaskMonthKey(card: BoardCard): string {
  return card.doneDate ? card.doneDate.slice(0, 7) : "sem-data";
}

export function doneTaskMonthLabel(monthKey: string): string {
  if (monthKey === "sem-data") return "Sem data registrada";
  const label = new Date(`${monthKey}-15T12:00:00`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function doneTaskDateLabel(card: BoardCard): string {
  if (!card.doneDate) return "sem data registrada";
  return new Date(`${card.doneDate}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function matchesFilters({ board, card }: DoneTask, filters: DoneTaskFilters): boolean {
  if (filters.month !== "todas" && doneTaskMonthKey(card) !== filters.month) return false;
  if (filters.label === "sem-etiqueta") {
    if ((card.labels ?? []).length > 0) return false;
  } else if (filters.label !== "todas" && !(card.labels ?? []).includes(filters.label)) {
    return false;
  }
  if (filters.quadrant !== "todas" && card.quadrant !== (filters.quadrant as QuadrantKey)) {
    return false;
  }
  if (filters.area !== "todas" && board.id !== filters.area) return false;
  return true;
}

/* filtradas e ordenadas: concluída mais recente primeiro;
   sem data registrada por último; empate pelo nome */
export function filterDoneTasks(tasks: DoneTask[], filters: DoneTaskFilters): DoneTask[] {
  return tasks
    .filter((task) => matchesFilters(task, filters))
    .sort((a, b) => {
      const dateA = a.card.doneDate ?? "";
      const dateB = b.card.doneDate ?? "";
      if (dateA !== dateB) return dateB.localeCompare(dateA);
      return a.card.title.localeCompare(b.card.title, "pt-BR");
    });
}

export interface DoneTaskFilterOption {
  key: string;
  label: string;
  count: number;
}

/* opções de cada filtro, só com o que existe nas concluídas
   (com a contagem), para nenhum filtro levar a lista vazia
   sozinho: mês do mais recente ao mais antigo, com "sem data"
   por último; etiqueta em ordem alfabética, com "sem etiqueta"
   por último quando houver; classificação na ordem da matriz;
   área/quadro em ordem alfabética */
export function doneTaskFilterOptions(tasks: DoneTask[]): {
  months: DoneTaskFilterOption[];
  labels: DoneTaskFilterOption[];
  quadrants: DoneTaskFilterOption[];
  areas: DoneTaskFilterOption[];
} {
  const monthCounts = new Map<string, number>();
  const labelCounts = new Map<string, number>();
  let unlabeled = 0;
  const quadrantCounts = new Map<string, number>();
  const areaCounts = new Map<string, { name: string; count: number }>();
  for (const { board, card } of tasks) {
    const month = doneTaskMonthKey(card);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
    const labels = card.labels ?? [];
    if (labels.length === 0) unlabeled += 1;
    for (const label of labels) labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
    if (card.quadrant) {
      quadrantCounts.set(card.quadrant, (quadrantCounts.get(card.quadrant) ?? 0) + 1);
    }
    const area = areaCounts.get(board.id);
    areaCounts.set(board.id, { name: board.name, count: (area?.count ?? 0) + 1 });
  }
  const months = [...monthCounts.entries()]
    .sort(([a], [b]) => (a === "sem-data" ? 1 : b === "sem-data" ? -1 : b.localeCompare(a)))
    .map(([key, count]) => ({ key, label: doneTaskMonthLabel(key), count }));
  const labels = [...labelCounts.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
    .map(([key, count]) => ({ key, label: key, count }));
  if (unlabeled > 0) labels.push({ key: "sem-etiqueta", label: "Sem etiqueta", count: unlabeled });
  const quadrants = QUADRANTS.filter((q) => quadrantCounts.has(q.key)).map((q) => ({
    key: q.key,
    label: q.label,
    count: quadrantCounts.get(q.key) ?? 0,
  }));
  const areas = [...areaCounts.entries()]
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, "pt-BR"))
    .map(([key, { name, count }]) => ({ key, label: name, count }));
  return { months, labels, quadrants, areas };
}
