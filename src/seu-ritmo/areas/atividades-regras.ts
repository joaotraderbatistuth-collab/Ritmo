/* Área: atividades — réguas puras (detalhe, ícone, tipo ligado,
   resumos e evolução em números), sem tela e sem biblioteca de
   gráfico. Separado de atividades.tsx na auditoria de desempenho
   (20/12/2026): quem só precisa da régua (Hoje, assistente,
   desafios) não puxa o gráfico (recharts) já na abertura; o
   gráfico mora em atividades.tsx e só avalia quando a
   ferramenta Atividades abre. No aplicativo real: leitura de
   `activities` da área dona, sem endpoint novo. */
import { addDaysKey, formatDurationSec, formatKm } from "./formatacao";
import type { ActivityRecord } from "./atividades-tipos";
import type { Habit, IconKey } from "./habitos-tipos";
import { normalizeVoice } from "./navegacao-e-voz";

export function activityDetail(activity: ActivityRecord): string {
  const parts: string[] = [];
  if (activity.distanceKm) parts.push(formatKm(activity.distanceKm));
  if (activity.durationSec) parts.push(formatDurationSec(activity.durationSec));
  if (activity.distanceKm && activity.durationSec) {
    const paceSec = activity.durationSec / activity.distanceKm;
    parts.push(`${formatDurationSec(paceSec)} /km`);
  }
  return parts.join(" · ");
}

export function activityIconKey(type: string): IconKey {
  const t = normalizeVoice(type);
  if (/corrida|correr/.test(t)) return "run";
  if (/bicicleta|bike|pedal|ciclismo/.test(t)) return "bike";
  if (/musculacao|treino|academia|forca/.test(t)) return "dumbbell";
  if (/caminhada|caminhar/.test(t)) return "walk";
  if (/natacao|nadar|piscina/.test(t)) return "water";
  if (/leitura|ler|livro|curso|certificacao|estudo/.test(t)) return "book";
  if (/desenvolvimento|carreira|trabalho/.test(t)) return "write";
  if (/saude|medita|bem-estar|bem estar/.test(t)) return "meditate";
  return "run";
}

/* meta/hábito de atividade física e ferramenta Atividades são a
   mesma fonte: meta física criada (na Hoje, na Eu, por voz ou ao
   compartilhar) já aparece em Atividades como meta ligada, sem criar
   de novo lá; e atividade registrada hoje conta para a meta ligada.
   O tipo ligado sai do nome da meta ou do ícone dela. */
export function physicalActivityTypeForHabit(habit: Habit): string | null {
  const name = normalizeVoice(habit.name);
  const byName: [RegExp, string][] = [
    [/corrida|correr/, "Corrida"],
    [/bicicleta|bike|pedal|ciclismo/, "Bicicleta"],
    [/musculacao|academia|treino de forca|levantar peso/, "Musculação"],
    [/caminhada|caminhar/, "Caminhada"],
    [/natacao|nadar/, "Natação"],
    [/yoga/, "Yoga"],
    [/pilates/, "Pilates"],
    [/alongamento|alongar/, "Alongamento"],
    [/futebol/, "Futebol"],
    [/tenis/, "Tênis"],
    [/remo|remar/, "Remo"],
    [/danca|dancar/, "Dança"],
    [/boxe|luta|jiu|muay|karate|judo/, "Luta"],
    [/escalada|escalar/, "Escalada"],
    [/skate|patins|patinar/, "Skate"],
    [/surfe|surf/, "Surfe"],
    [/ler|leitura|livro|paginas/, "Leitura"],
    [/curso|estudar|estudo|aula/, "Curso"],
    [/certificacao|certificado/, "Certificação"],
    [/desenvolvimento pessoal|autoconhecimento|diario|escrever/, "Desenvolvimento pessoal"],
    [/carreira|trabalho|profissional/, "Carreira"],
    [/saude|meditar|meditacao|dormir|sono|exame/, "Saúde"],
  ];
  for (const [pattern, type] of byName) {
    if (pattern.test(name)) return type;
  }
  if (habit.icon === "run") return "Corrida";
  if (habit.icon === "bike") return "Bicicleta";
  if (habit.icon === "dumbbell") return "Musculação";
  if (habit.icon === "book") return "Leitura";
  if (habit.icon === "write") return "Desenvolvimento pessoal";
  if (habit.icon === "meditate") return "Saúde";
  return null;
}

export function activityDateShort(key: string): string {
  const d = new Date(`${key}T12:00:00`);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

/* resumo da semana (segunda a domingo) e do mês do dia da simulação */
export function activitySummaries(activities: ActivityRecord[], simDate: string) {
  const ref = new Date(`${simDate}T12:00:00`);
  const mondayOffset = (ref.getDay() + 6) % 7;
  const weekStart = addDaysKey(simDate, -mondayOffset);
  const weekEnd = addDaysKey(weekStart, 6);
  const monthPrefix = simDate.slice(0, 7);
  const summarize = (list: ActivityRecord[]) => ({
    count: list.length,
    distanceKm: list.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0),
    durationSec: list.reduce((sum, a) => sum + (a.durationSec ?? 0), 0),
  });
  return {
    week: summarize(activities.filter((a) => a.date >= weekStart && a.date <= weekEnd)),
    month: summarize(activities.filter((a) => a.date.startsWith(monthPrefix))),
  };
}

/* ---------- gráfico de evolução da atividade principal ----------
   Cada pessoa vê a evolução da SUA atividade principal (a que ela mais
   registra — no caso do Maurício, corrida): distância somada por
   semana ou por mês, juntando Strava e lançamento manual na mesma
   fonte. Tipo sem distância (musculação) evolui em minutos; sem tempo
   nem distância, em sessões. O gráfico começa na primeira semana/mês
   com registro (antes disso é desconhecido, não zero) e mostra no
   máximo as últimas 8 semanas ou 6 meses; semana/mês atual entra
   marcado como em andamento. */
export type EvolutionGranularity = "semanas" | "meses";
export type EvolutionMetric = "km" | "min" | "sessoes";

export interface EvolutionPoint {
  key: string;
  label: string;
  fullLabel: string;
  value: number;
  count: number;
  distanceKm: number;
  durationSec: number;
  current: boolean;
}

/* tipos registrados, do principal para o resto: mais registros primeiro,
   desempate por distância/tempo total e pelo registro mais recente */
export function activityTypesByUse(activities: ActivityRecord[]): string[] {
  const groups = new Map<
    string,
    { label: string; count: number; distanceKm: number; durationSec: number; latest: string }
  >();
  for (const a of activities) {
    const key = a.type.trim().toLowerCase();
    if (!key) continue;
    const group = groups.get(key) ?? {
      label: a.type.trim(),
      count: 0,
      distanceKm: 0,
      durationSec: 0,
      latest: "",
    };
    group.count += 1;
    group.distanceKm += a.distanceKm ?? 0;
    group.durationSec += a.durationSec ?? 0;
    if (a.date > group.latest) group.latest = a.date;
    groups.set(key, group);
  }
  return [...groups.values()]
    .sort(
      (a, b) =>
        b.count - a.count ||
        b.distanceKm - a.distanceKm ||
        b.durationSec - a.durationSec ||
        b.latest.localeCompare(a.latest),
    )
    .map((g) => g.label);
}

export function mondayKeyOf(key: string): string {
  const ref = new Date(`${key}T12:00:00`);
  return addDaysKey(key, -((ref.getDay() + 6) % 7));
}

export function activityEvolution(
  activities: ActivityRecord[],
  simDate: string,
  type: string,
  granularity: EvolutionGranularity,
): { metric: EvolutionMetric; points: EvolutionPoint[] } {
  const mine = activities
    .filter(
      (a) => a.type.trim().toLowerCase() === type.trim().toLowerCase() && a.date <= simDate,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const metric: EvolutionMetric = mine.some((a) => (a.distanceKm ?? 0) > 0)
    ? "km"
    : mine.some((a) => (a.durationSec ?? 0) > 0)
      ? "min"
      : "sessoes";
  if (mine.length === 0) return { metric, points: [] };

  const first = mine[0]?.date ?? simDate;
  const periods: { key: string; label: string; fullLabel: string; start: string; end: string; current: boolean }[] = [];
  if (granularity === "semanas") {
    const currentMonday = mondayKeyOf(simDate);
    const earliest = addDaysKey(currentMonday, -7 * 7);
    const firstMonday = mondayKeyOf(first);
    let cursor = firstMonday > earliest ? firstMonday : earliest;
    while (cursor <= currentMonday) {
      const end = addDaysKey(cursor, 6);
      const startDate = new Date(`${cursor}T12:00:00`);
      const endDate = new Date(`${end}T12:00:00`);
      const monthShort = (d: Date) =>
        d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
      periods.push({
        key: cursor,
        label: activityDateShort(cursor),
        fullLabel:
          startDate.getMonth() === endDate.getMonth()
            ? `Semana de ${startDate.getDate()} a ${endDate.getDate()} de ${monthShort(endDate)}`
            : `Semana de ${startDate.getDate()} de ${monthShort(startDate)} a ${endDate.getDate()} de ${monthShort(endDate)}`,
        start: cursor,
        end,
        current: cursor === currentMonday,
      });
      cursor = addDaysKey(cursor, 7);
    }
  } else {
    const currentMonth = simDate.slice(0, 7);
    const firstMonth = first.slice(0, 7);
    const [cy = 1970, cm = 1] = currentMonth.split("-").map(Number);
    const earliestDate = new Date(cy, cm - 1 - 5, 1);
    const earliest = `${earliestDate.getFullYear()}-${String(earliestDate.getMonth() + 1).padStart(2, "0")}`;
    let cursor = firstMonth > earliest ? firstMonth : earliest;
    while (cursor <= currentMonth) {
      const [y = 1970, m = 1] = cursor.split("-").map(Number);
      const monthDate = new Date(y, m - 1, 1);
      const lastDay = new Date(y, m, 0).getDate();
      periods.push({
        key: cursor,
        label: `${monthDate.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}/${String(y).slice(2)}`,
        fullLabel: monthDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }),
        start: `${cursor}-01`,
        end: `${cursor}-${String(lastDay).padStart(2, "0")}`,
        current: cursor === currentMonth,
      });
      const next = new Date(y, m, 1);
      cursor = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
    }
  }

  const points = periods.map((period) => {
    const inPeriod = mine.filter((a) => a.date >= period.start && a.date <= period.end);
    const distanceKm = inPeriod.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    const durationSec = inPeriod.reduce((sum, a) => sum + (a.durationSec ?? 0), 0);
    const value =
      metric === "km"
        ? Math.round(distanceKm * 100) / 100
        : metric === "min"
          ? Math.round(durationSec / 60)
          : inPeriod.length;
    return {
      key: period.key,
      label: period.label,
      fullLabel: period.fullLabel,
      value,
      count: inPeriod.length,
      distanceKm,
      durationSec,
      current: period.current,
    };
  });
  return { metric, points };
}

