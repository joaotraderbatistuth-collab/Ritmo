/* Área: finanças — recorrentes, saldo atual × resultado do mês e próximos vencimentos. No aplicativo real: `finance_entries` e `recurring_series`; importação de planilha marca a origem. */
import {
type FinEntry
} from "./financas-tipos";
import {
addDaysKey,
formatBrazilianReal,
dateKey
} from "./formatacao";

export function generateRecurringEntries(
  finances: FinEntry[],
  fromKey: string,
  toKey: string,
): FinEntry[] {
  if (toKey <= fromKey) return finances;
  const series = new Map<string, FinEntry[]>();
  for (const f of finances) {
    if (!f.recurring || !f.recurDay) continue;
    const key = f.recurId ?? f.id;
    series.set(key, [...(series.get(key) ?? []), f]);
  }
  if (series.size === 0) return finances;
  const generated: FinEntry[] = [];
  const from = new Date(`${fromKey}T12:00:00`);
  const to = new Date(`${toKey}T12:00:00`);
  for (const [recurId, entries] of series) {
    const template = [...entries].sort((a, b) =>
      (a.date ?? "").localeCompare(b.date ?? ""),
    )[entries.length - 1];
    if (!template?.recurDay) continue;
    const monthsWithEntry = new Set(
      entries.map((f) => (f.date ?? "").slice(0, 7)).filter(Boolean),
    );
    const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
    while (cursor <= to) {
      const year = cursor.getFullYear();
      const month = cursor.getMonth();
      const lastDay = new Date(year, month + 1, 0).getDate();
      const due = dateKey(new Date(year, month, Math.min(template.recurDay, lastDay)));
      if (
        due > fromKey &&
        due <= toKey &&
        !monthsWithEntry.has(due.slice(0, 7)) &&
        !finances.some((f) => f.id === `f-rec-${recurId}-${due}`)
      ) {
        generated.push({
          id: `f-rec-${recurId}-${due}`,
          desc: template.desc,
          amount: template.amount,
          type: template.type,
          category: template.category,
          when: due,
          date: due,
          recurring: true,
          recurDay: template.recurDay,
          recurId,
          auto: true,
        });
        monthsWithEntry.add(due.slice(0, 7));
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }
  return generated.length > 0 ? [...generated, ...finances] : finances;
}

export function simulationReferenceDate(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

/* ---------- finanças: saldo atual × resultado do mês ---------- */

/* data do lançamento para os cálculos; lançamento antigo sem data
   ("5 dez", "hoje", "ontem") é interpretado em relação ao simDate,
   sem reescrever o registro guardado */
export function financeEntryDateKey(entry: FinEntry, simDate: string): string | null {
  if (entry.date && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return entry.date;
  const when = entry.when.trim().toLowerCase();
  if (when === "hoje") return simDate;
  if (when === "ontem") return addDaysKey(simDate, -1);
  const match = when.match(/^(\d{1,2})\s+(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/);
  if (match) {
    const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    const month = months.indexOf(match[2] ?? "");
    const day = Number(match[1]);
    if (month >= 0 && day >= 1 && day <= 31) {
      const sim = simulationReferenceDate(simDate);
      const year = month > sim.getMonth() ? sim.getFullYear() - 1 : sim.getFullYear();
      const lastDay = new Date(year, month + 1, 0).getDate();
      return dateKey(new Date(year, month, Math.min(day, lastDay)));
    }
  }
  return null;
}

export interface FinanceTotals {
  /* acumulado de todos os lançamentos — é o saldo atual, não "do mês" */
  saldoAtual: number;
  entradasMes: number;
  saidasMes: number;
  resultadoMes: number;
  gastoHoje: number;
  monthLabel: string;
}

export function financeTotals(finances: FinEntry[], simDate: string): FinanceTotals {
  const monthKey = simDate.slice(0, 7);
  let saldoAtual = 0;
  let entradasMes = 0;
  let saidasMes = 0;
  let gastoHoje = 0;
  for (const entry of finances) {
    if (entry.skipped) continue;
    const entryDate = financeEntryDateKey(entry, simDate);
    /* ocorrência futura de recorrência registrada antes do dia não
       entra no saldo nem no mês até o dia chegar */
    if (entryDate && entryDate > simDate) continue;
    const signed = entry.type === "in" ? entry.amount : -entry.amount;
    saldoAtual += signed;
    if (entryDate && entryDate.slice(0, 7) === monthKey) {
      if (entry.type === "in") entradasMes += entry.amount;
      else saidasMes += entry.amount;
    }
    if (entry.type === "out" && entryDate === simDate) gastoHoje += entry.amount;
  }
  return {
    saldoAtual,
    entradasMes,
    saidasMes,
    resultadoMes: entradasMes - saidasMes,
    gastoHoje,
    monthLabel: simulationReferenceDate(simDate).toLocaleDateString("pt-BR", { month: "long" }),
  };
}


export interface UpcomingRecurring {
  seriesId: string;
  desc: string;
  amount: number;
  type: "in" | "out";
  category: string;
  recurDay: number;
  dueDate: string;
  daysUntil: number;
}

/* próximo vencimento de cada recorrência mensal: ocorrência já lançada
   para hoje/amanhã ou a que a simulação vai gerar sozinha no dia certo
   (mês que já tem lançamento da série não gera de novo) */
export function upcomingRecurring(
  finances: FinEntry[],
  simDate: string,
  maxDays: number,
): UpcomingRecurring[] {
  const limit = addDaysKey(simDate, maxDays);
  const series = new Map<string, FinEntry[]>();
  for (const entry of finances) {
    if (!entry.recurring || !entry.recurDay) continue;
    const key = entry.recurId ?? entry.id;
    series.set(key, [...(series.get(key) ?? []), entry]);
  }
  const upcoming: UpcomingRecurring[] = [];
  for (const [seriesId, entries] of series) {
    const template = [...entries].sort((a, b) =>
      (financeEntryDateKey(a, simDate) ?? "").localeCompare(
        financeEntryDateKey(b, simDate) ?? "",
      ),
    )[entries.length - 1];
    if (!template?.recurDay) continue;
    const monthsWithEntry = new Set(
      entries
        .map((entry) => financeEntryDateKey(entry, simDate)?.slice(0, 7))
        .filter((month): month is string => Boolean(month)),
    );
    const candidates: string[] = [];
    for (const entry of entries) {
      if (entry.skipped) continue;
      const entryDate = financeEntryDateKey(entry, simDate);
      if (entryDate && entryDate >= simDate && entryDate <= limit) {
        candidates.push(entryDate);
      }
    }
    const sim = simulationReferenceDate(simDate);
    for (let offset = 0; offset <= 2; offset++) {
      const cursor = new Date(sim.getFullYear(), sim.getMonth() + offset, 1);
      const lastDay = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
      const due = dateKey(
        new Date(
          cursor.getFullYear(),
          cursor.getMonth(),
          Math.min(template.recurDay, lastDay),
        ),
      );
      if (due > simDate && due <= limit && !monthsWithEntry.has(due.slice(0, 7))) {
        candidates.push(due);
      }
    }
    const dueDate = candidates.sort()[0];
    if (!dueDate) continue;
    const daysUntil = Math.round(
      (simulationReferenceDate(dueDate).getTime() - simulationReferenceDate(simDate).getTime()) / 86400000,
    );
    upcoming.push({
      seriesId,
      desc: template.desc,
      amount: template.amount,
      type: template.type,
      category: template.category,
      recurDay: template.recurDay,
      dueDate,
      daysUntil,
    });
  }
  return upcoming.sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || b.amount - a.amount,
  );
}

/* primeira ocorrência ao registrar uma recorrência: se o dia do mês
   ainda não chegou, a série fica registrada com a ocorrência datada
   no dia certo, sem lançar hoje; se o dia já passou ou é hoje, a
   ocorrência de hoje entra agora e a série segue nos próximos meses */
export function recurringFirstDate(
  simDate: string,
  recurDay: number,
): { date: string; future: boolean } {
  const sim = simulationReferenceDate(simDate);
  const lastDay = new Date(sim.getFullYear(), sim.getMonth() + 1, 0).getDate();
  const dueDay = Math.min(recurDay, lastDay);
  if (dueDay > sim.getDate()) {
    return {
      date: dateKey(new Date(sim.getFullYear(), sim.getMonth(), dueDay)),
      future: true,
    };
  }
  return { date: simDate, future: false };
}

export function recurringDueText(item: UpcomingRecurring): string {
  const when =
    item.daysUntil <= 0
      ? "Hoje"
      : item.daysUntil === 1
        ? "Amanhã"
        : `Em ${item.daysUntil} dias`;
  const verb = item.type === "in" ? "entra" : "sai";
  return `${when} ${verb} ${item.desc} (${formatBrazilianReal(item.amount)}), recorrente mensal.`;
}


/* ---------- para onde foi o dinheiro: gasto do mês por categoria ---------- */

export interface CategorySpending {
  category: string;
  total: number;
  /* fatia do gasto do mês, 0–100 */
  share: number;
  count: number;
}

/* só saídas do mês corrente, sem ocorrência pulada nem futura:
   a mesma régua do resultado do mês, agrupada por categoria */
export function monthCategorySpending(
  finances: FinEntry[],
  simDate: string,
): CategorySpending[] {
  const monthKey = simDate.slice(0, 7);
  const byCategory = new Map<string, { total: number; count: number }>();
  let monthOut = 0;
  for (const entry of finances) {
    if (entry.skipped || entry.type !== "out") continue;
    const entryDate = financeEntryDateKey(entry, simDate);
    if (!entryDate || entryDate > simDate || entryDate.slice(0, 7) !== monthKey) continue;
    const current = byCategory.get(entry.category) ?? { total: 0, count: 0 };
    current.total += entry.amount;
    current.count += 1;
    byCategory.set(entry.category, current);
    monthOut += entry.amount;
  }
  return [...byCategory.entries()]
    .map(([category, value]) => ({
      category,
      total: value.total,
      count: value.count,
      share: monthOut > 0 ? Math.round((value.total / monthOut) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/* ---------- resumo do mês em linguagem simples ---------- */

export interface MonthSummary {
  /* quanto do que entrou já saiu, em % (null sem entrada no mês) */
  spentShareOfIncome: number | null;
  /* gasto médio por dia até hoje no mês */
  avgOutPerDay: number;
  dayOfMonth: number;
  daysInMonth: number;
  daysLeft: number;
  topCategory: CategorySpending | null;
}

export function monthSummary(finances: FinEntry[], simDate: string): MonthSummary {
  const totals = financeTotals(finances, simDate);
  const sim = simulationReferenceDate(simDate);
  const dayOfMonth = sim.getDate();
  const daysInMonth = new Date(sim.getFullYear(), sim.getMonth() + 1, 0).getDate();
  return {
    spentShareOfIncome:
      totals.entradasMes > 0
        ? Math.round((totals.saidasMes / totals.entradasMes) * 100)
        : null,
    avgOutPerDay: dayOfMonth > 0 ? totals.saidasMes / dayOfMonth : 0,
    dayOfMonth,
    daysInMonth,
    daysLeft: daysInMonth - dayOfMonth,
    topCategory: monthCategorySpending(finances, simDate)[0] ?? null,
  };
}

/* ---------- metas de gasto por categoria ---------- */

export interface BudgetStatus {
  category: string;
  spent: number;
  limit: number;
  /* quanto já usou da meta, em % (pode passar de 100) */
  usedShare: number;
  remaining: number;
  state: "ok" | "perto" | "passou";
}

/* cruza a meta de cada categoria com o gasto real do mês;
   "perto" a partir de 80% para avisar antes de passar */
export function budgetStatuses(
  budgets: Record<string, number> | undefined,
  finances: FinEntry[],
  simDate: string,
): BudgetStatus[] {
  if (!budgets) return [];
  const spending = new Map(
    monthCategorySpending(finances, simDate).map((item) => [item.category, item.total]),
  );
  return Object.entries(budgets)
    .filter(([, limit]) => Number.isFinite(limit) && limit > 0)
    .map(([category, limit]) => {
      const spent = spending.get(category) ?? 0;
      const usedShare = Math.round((spent / limit) * 100);
      return {
        category,
        spent,
        limit,
        usedShare,
        remaining: limit - spent,
        state: (spent > limit ? "passou" : usedShare >= 80 ? "perto" : "ok") as
          | "ok"
          | "perto"
          | "passou",
      };
    })
    .sort((a, b) => b.usedShare - a.usedShare);
}

/* todas as recorrências vivas com o próximo vencimento de cada uma
   (mensal sempre vence em até ~31 dias) e o total que entra/sai
   todo mês sozinho */
export function recurringOverview(
  finances: FinEntry[],
  simDate: string,
): { items: UpcomingRecurring[]; monthlyIn: number; monthlyOut: number } {
  const items = upcomingRecurring(finances, simDate, 62);
  let monthlyIn = 0;
  let monthlyOut = 0;
  for (const item of items) {
    if (item.type === "in") monthlyIn += item.amount;
    else monthlyOut += item.amount;
  }
  return { items, monthlyIn, monthlyOut };
}
