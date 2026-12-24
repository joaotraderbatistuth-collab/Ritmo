/* Área: desafios entre amigos — regras, períodos, métricas e progresso. seedChallenges é SIMULAÇÃO. No aplicativo real: `challenges` e `challenge_participants`; o progresso lê a métrica da área dona por serviço, sem escrever nela. */
import {
mondayKeyOf
} from "./atividades-regras";
import {
type SimState
} from "./estado";
import {
addDaysKey,
dateKey
} from "./formatacao";
import {
Activity,
Award,
Bike,
Dumbbell,
Flag,
Footprints,
Heart,
Moon,
Timer,
Waves,
Zap,
type LucideIcon
} from "lucide-react";

/* ---------- desafios entre amigos (aba Juntos) ----------
   Desafio da semana sem competição direta: cada pessoa se compromete
   com a PRÓPRIA meta (a minha vem de um hábito meu, ao vivo; a dos
   amigos, da meta deles) e quem cumpre a sua ganha o bônus — todo
   mundo pode ganhar, ninguém perde para ninguém. Vale de segunda a
   domingo; na virada da semana o desafio fecha e fica no histórico,
   com o bônus ainda resgatável por quem cumpriu. */
export interface ChallengeParticipant {
  /* "me" ou o id do amigo */
  id: string;
  goalLabel: string;
  /* hábito meu ligado ao desafio: meu progresso vem dele, ao vivo */
  habitId?: string;
  done: number;
  target: number;
  /* bônus já entregue (amigo recebe na hora; eu resgato com um toque) */
  rewarded?: boolean;
  /* vitória já compartilhada nas Vitórias (uma vez, sem ponto extra) */
  sharedWin?: boolean;
  /* último registro manual da atividade personalizada (1x/dia) */
  lastDoneDate?: string;
}

export type ChallengePeriod = "hoje" | "fim-de-semana" | "semana" | "21-dias" | "personalizado";
export type ChallengeMetric =
  | "corrida"
  | "ciclismo"
  | "caminhada"
  | "natacao"
  | "treino"
  | "movimento"
  | "foco"
  | "tarefas"
  | "incentivos"
  | "revisoes"
  | "elogios"
  | "pontos"
  | "personalizada";

export interface FriendChallenge {
  id: string;
  title: string;
  /* segunda-feira da semana do desafio, YYYY-MM-DD */
  weekKey: string;
  bonus: number;
  participants: ChallengeParticipant[];
  closed?: boolean;
  /* "habito": meta de cada um na semana (o de sempre).
     "tempo-atividade": duração escolhida (hoje, fim de semana,
     semana, 21 dias) × atividade medida nos dados reais do app
     (km de corrida, minutos de foco, tarefas, incentivos...);
     meu progresso é o que andou desde a entrada (baseline). */
  kind?: "habito" | "tempo-atividade";
  metric?: ChallengeMetric;
  period?: ChallengePeriod;
  startDate?: string;
  endDate?: string;
  baseline?: number;
  /* opção criada pela pessoa ("criar uma nova"): atividade com nome
     e unidade próprios, ícone genérico, contagem manual 1x/dia;
     duração personalizada guarda quantos dias são */
  metricLabel?: string;
  metricUnit?: string;
  periodDays?: number;
  labels?: string[];
  /* campos personalizáveis ao criar (20/12/2026): a meta total
     mora no participante (target) e pode ser escolhida pela
     pessoa, não só a sugerida pela tabela; timesPerWeek é a
     regularidade combinada (0 ou ausente = no seu ritmo, sem
     regularidade fixa; 7 = todo dia) e perTime é quanto de cada
     vez (ex.: corrida de 5 km, 3x na semana = 15 km na semana).
     No aplicativo real viram colunas de `challenges`. */
  timesPerWeek?: number;
  perTime?: number;
}

/* durações dos desafios por tempo: quanto maior o compromisso,
   maior o bônus — relâmpago de hoje é porta de entrada, 21 dias
   é para virar ritmo */
export const CHALLENGE_PERIODS: {
  key: ChallengePeriod;
  label: string;
  hint: string;
  bonus: number;
}[] = [
  { key: "hoje", label: "Relâmpago", hint: "termina hoje", bonus: 15 },
  { key: "fim-de-semana", label: "Fim de semana", hint: "até domingo", bonus: 25 },
  { key: "semana", label: "Semana inteira", hint: "7 dias corridos", bonus: 30 },
  { key: "21-dias", label: "21 dias", hint: "para virar ritmo", bonus: 80 },
];

/* atividades que o app já mede de verdade; a meta cresce com a
   duração escolhida, sem a pessoa precisar calcular nada */
export const CHALLENGE_METRICS: {
  key: ChallengeMetric;
  label: string;
  unit: string;
  icon: LucideIcon;
  color: string;
  hint: string;
  /* como chamar o "de cada vez" ao personalizar a meta */
  perTimeLabel: string;
  /* na criação escolhe-se SÓ a atividade (correr, ciclismo,
     caminhada, natação, treino, movimento) + criar uma nova
     (20/12/2026); foco/tarefas/incentivos/revisões/elogios/
     pontos continuam medindo desafios antigos, mas não são
     mais oferecidos ao criar */
  activity: boolean;
  targets: Record<Exclude<ChallengePeriod, "personalizado">, number>;
}[] = [
  { key: "corrida", label: "Correr", unit: "km", icon: Footprints, color: "var(--green)", hint: "soma Strava e manual", perTimeLabel: "distância de cada corrida", activity: true, targets: { hoje: 5, "fim-de-semana": 10, semana: 20, "21-dias": 60 } },
  { key: "ciclismo", label: "Ciclismo", unit: "km", icon: Bike, color: "var(--blue)", hint: "pedal registrado, Strava e manual", perTimeLabel: "distância de cada pedal", activity: true, targets: { hoje: 15, "fim-de-semana": 30, semana: 60, "21-dias": 180 } },
  { key: "caminhada", label: "Caminhada", unit: "km", icon: Footprints, color: "var(--blue)", hint: "caminhada registrada", perTimeLabel: "distância de cada caminhada", activity: true, targets: { hoje: 3, "fim-de-semana": 6, semana: 15, "21-dias": 45 } },
  { key: "natacao", label: "Natação", unit: "min", icon: Waves, color: "#4db8ff", hint: "tempo nadando registrado", perTimeLabel: "tempo de cada nado", activity: true, targets: { hoje: 30, "fim-de-semana": 60, semana: 120, "21-dias": 360 } },
  { key: "treino", label: "Treino e força", unit: "min", icon: Dumbbell, color: "var(--orange)", hint: "musculação e treino registrados", perTimeLabel: "tempo de cada treino", activity: true, targets: { hoje: 40, "fim-de-semana": 80, semana: 160, "21-dias": 480 } },
  { key: "movimento", label: "Movimento qualquer", unit: "min", icon: Activity, color: "var(--cyan)", hint: "qualquer atividade registrada", perTimeLabel: "tempo de cada atividade", activity: true, targets: { hoje: 30, "fim-de-semana": 90, semana: 180, "21-dias": 600 } },
  { key: "foco", label: "Foco", unit: "min", icon: Timer, color: "var(--purple)", hint: "sessões de foco rápido", perTimeLabel: "tempo de cada sessão", activity: false, targets: { hoje: 25, "fim-de-semana": 50, semana: 150, "21-dias": 500 } },
  { key: "tarefas", label: "Tarefas", unit: "tarefas", icon: Flag, color: "var(--orange)", hint: "tarefas concluídas", perTimeLabel: "tarefas de cada vez", activity: false, targets: { hoje: 3, "fim-de-semana": 6, semana: 12, "21-dias": 40 } },
  { key: "incentivos", label: "Incentivos", unit: "pessoas", icon: Heart, color: "var(--pink)", hint: "parabéns dados à turma", perTimeLabel: "pessoas de cada vez", activity: false, targets: { hoje: 3, "fim-de-semana": 6, semana: 15, "21-dias": 50 } },
  { key: "revisoes", label: "Revisões", unit: "revisões", icon: Moon, color: "var(--blue)", hint: "diário e revisão do dia", perTimeLabel: "revisões de cada vez", activity: false, targets: { hoje: 1, "fim-de-semana": 2, semana: 5, "21-dias": 15 } },
  { key: "elogios", label: "Elogios", unit: "elogios", icon: Award, color: "var(--gold)", hint: "elogios no perfil das pessoas", perTimeLabel: "elogios de cada vez", activity: false, targets: { hoje: 2, "fim-de-semana": 4, semana: 8, "21-dias": 20 } },
  { key: "pontos", label: "Pontos", unit: "pontos", icon: Zap, color: "var(--gold)", hint: "pontos ganhos no período", perTimeLabel: "pontos de cada vez", activity: false, targets: { hoje: 30, "fim-de-semana": 60, semana: 150, "21-dias": 500 } },
];

/* meta da atividade pronta para a duração escolhida; duração
   personalizada escala a meta da semana pelos dias */
export function questTargetFor(
  metric: (typeof CHALLENGE_METRICS)[number],
  period: ChallengePeriod,
  periodDays?: number,
): number {
  if (period !== "personalizado") return metric.targets[period];
  return Math.max(1, Math.ceil((metric.targets.semana * (periodDays ?? 7)) / 7));
}

/* atividades oferecidas ao criar desafio: só atividade +
   criar uma nova, sem nome fixo com distância */
export const CHALLENGE_ACTIVITY_METRICS = CHALLENGE_METRICS.filter(
  (metric) => metric.activity,
);

export function challengeMetricDef(metric?: ChallengeMetric) {
  return CHALLENGE_METRICS.find((m) => m.key === metric);
}

export function challengePeriodDef(period?: ChallengePeriod) {
  return CHALLENGE_PERIODS.find((p) => p.key === period);
}

export function challengePeriodEnd(
  period: ChallengePeriod,
  start: string,
  periodDays?: number,
): string {
  if (period === "hoje") return start;
  if (period === "fim-de-semana") return addDaysKey(mondayKeyOf(start), 6);
  if (period === "semana") return addDaysKey(start, 6);
  if (period === "personalizado") return addDaysKey(start, Math.max(1, (periodDays ?? 7) - 1));
  return addDaysKey(start, 20);
}

/* bônus da duração personalizada, na mesma régua das prontas */
export function challengeBonusForDays(days: number): number {
  if (days <= 1) return 15;
  if (days <= 3) return 25;
  if (days <= 7) return 30;
  if (days <= 14) return 50;
  if (days <= 21) return 80;
  if (days <= 45) return 120;
  if (days <= 90) return 180; // três meses
  if (days <= 180) return 300; // seis meses
  return 450; // um ano ou quase
}

/* meta da atividade personalizada: registrar em metade dos dias */
export function customMetricTarget(period: ChallengePeriod, periodDays?: number): number {
  if (period === "hoje") return 1;
  if (period === "fim-de-semana") return 2;
  if (period === "semana") return 4;
  if (period === "21-dias") return 14;
  return Math.max(1, Math.ceil((periodDays ?? 7) / 2));
}

/* ---------- campos personalizáveis do desafio ----------
   Além da meta sugerida pela tabela, a pessoa escolhe a meta
   total (ex.: distância da corrida no período), a regularidade
   (quantas vezes por semana; 0 = no seu ritmo) e quanto de cada
   vez — e o plano calcula a meta total sozinho. */
export function regularityLabel(timesPerWeek?: number): string {
  if (!timesPerWeek || timesPerWeek <= 0) return "no seu ritmo";
  if (timesPerWeek >= 7) return "todo dia";
  if (timesPerWeek === 1) return "1x na semana";
  return `${timesPerWeek}x na semana`;
}

/* quantas vezes a regularidade acontece dentro do período:
   todo dia = todos os dias; 3x na semana em 21 dias = 9 vezes;
   sem regularidade fixa não tem contagem (null) */
export function occurrencesInPeriod(
  timesPerWeek: number,
  periodDays: number,
): number | null {
  if (!timesPerWeek || timesPerWeek <= 0) return null;
  const days = Math.max(1, Math.floor(periodDays));
  if (timesPerWeek >= 7) return days;
  return Math.max(1, Math.round((timesPerWeek * days) / 7));
}

/* meta total que o plano sugere: quanto de cada vez × quantas
   vezes a regularidade cai no período (5 km × 3x em 7 dias = 15) */
export function planTarget(
  perTime: number,
  timesPerWeek: number,
  periodDays: number,
  unit?: string,
): number | null {
  const occurrences = occurrencesInPeriod(timesPerWeek, periodDays);
  if (!perTime || perTime <= 0 || occurrences === null) return null;
  const total = perTime * occurrences;
  return unit === "km" ? Math.round(total * 10) / 10 : Math.max(1, Math.round(total));
}

/* frase do plano para o cartão e para a meta de cada um:
   "5 km por vez · 3x na semana"; vazio quando nada foi
   personalizado além da meta sugerida */
export function challengePlanLabel(challenge: FriendChallenge): string {
  const parts: string[] = [];
  if (challenge.perTime && challenge.perTime > 0) {
    parts.push(
      `${formatChallengeValue(challenge.perTime, challengeMetricUnit(challenge))} ${challengeMetricUnit(challenge)} por vez`,
    );
  }
  if (challenge.timesPerWeek && challenge.timesPerWeek > 0) {
    parts.push(regularityLabel(challenge.timesPerWeek));
  }
  return parts.join(" · ");
}

export function challengeMetricLabel(challenge: FriendChallenge): string {
  return challenge.metricLabel ?? challengeMetricDef(challenge.metric)?.label ?? "Desafio";
}

export function challengeMetricUnit(challenge: FriendChallenge): string {
  return challenge.metricUnit ?? challengeMetricDef(challenge.metric)?.unit ?? "";
}

export function challengePeriodLabel(challenge: FriendChallenge): string {
  if (challenge.period === "personalizado") {
    const days = challenge.periodDays ?? 7;
    return days >= 60 ? `${days} dias (${Math.round(days / 30)} meses)` : `${days} dias`;
  }
  return challengePeriodDef(challenge.period)?.label ?? "Combinado de cada um";
}

export function daysBetweenKeys(from: string, to: string): number {
  return Math.round(
    (new Date(`${to}T12:00:00`).getTime() - new Date(`${from}T12:00:00`).getTime()) /
      86400000,
  );
}

/* desafio rolando: o de hábito vive na semana dele; o de tempo e
   atividade vive até a data final escolhida */
export function isChallengeActive(state: SimState, challenge: FriendChallenge): boolean {
  if (challenge.closed) return false;
  if (challenge.kind === "tempo-atividade") {
    return !challenge.endDate || state.simDate <= challenge.endDate;
  }
  return challenge.weekKey === mondayKeyOf(state.simDate);
}

export function activeChallenges(state: SimState): FriendChallenge[] {
  return state.challenges.filter((c) => isChallengeActive(state, c));
}

/* valor acumulado da atividade nos dados reais; o desafio conta
   só o que andou depois da entrada (baseline) */
export function questMetricValue(state: SimState, metric: ChallengeMetric): number {
  switch (metric) {
    case "corrida":
      return state.activities
        .filter((a) => a.type.trim().toLowerCase() === "corrida")
        .reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    case "ciclismo":
      return state.activities
        .filter((a) => /bicicleta|cicl|pedal|bike/i.test(a.type))
        .reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    case "caminhada":
      return state.activities
        .filter((a) => /caminh/i.test(a.type))
        .reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    case "natacao":
      return state.activities
        .filter((a) => /nata|nad/i.test(a.type))
        .reduce((sum, a) => sum + (a.durationSec ?? 0) / 60, 0);
    case "treino":
      return state.activities
        .filter((a) => /muscul|treino|for[çc]a|academia/i.test(a.type))
        .reduce((sum, a) => sum + (a.durationSec ?? 0) / 60, 0);
    case "movimento":
      return state.activities.reduce((sum, a) => sum + (a.durationSec ?? 0) / 60, 0);
    case "foco":
      return state.focusSessions.reduce((sum, s) => sum + s.minutes, 0);
    case "tarefas":
      return state.boards.reduce(
        (sum, b) => sum + b.cards.filter((c) => c.col === "done").length,
        0,
      );
    case "incentivos":
      return state.cheersGivenTotal;
    case "revisoes":
      return state.reviews.length;
    case "elogios":
      return state.complimentAwarded.length;
    case "pontos":
      return state.actionPoints ?? state.points;
    case "personalizada":
      return 0;
  }
}

export function formatChallengeValue(value: number, unit?: string): string {
  const rounded = unit === "km" ? Math.round(value * 10) / 10 : Math.floor(value);
  return rounded.toLocaleString("pt-BR", {
    minimumFractionDigits: unit === "km" && rounded % 1 !== 0 ? 1 : 0,
    maximumFractionDigits: 1,
  });
}

export function challengeDeadlineLabel(state: SimState, challenge: FriendChallenge): string {
  if (challenge.kind !== "tempo-atividade" || !challenge.endDate) return "até domingo";
  const left = daysBetweenKeys(state.simDate, challenge.endDate);
  if (left < 0) return "encerrado";
  if (left === 0) return "termina hoje";
  if (left === 1) return "termina amanhã";
  return `faltam ${left} dias`;
}

export const CHALLENGE_BONUS = 30;

export const CHALLENGE_TITLE_IDEAS = [
  "Semana no ritmo",
  "Cada um na sua meta",
  "Constância em turma",
  "Sem quebrar a corrente",
];

/* um desafio já rolando para a pessoa sentir o fluxo: eu e três
   amigos, cada um na própria meta da semana */
export function seedChallenges(): FriendChallenge[] {
  return [
    {
      id: "desafio-semana-no-ritmo",
      title: "Semana no ritmo",
      weekKey: mondayKeyOf(dateKey()),
      bonus: CHALLENGE_BONUS,
      participants: [
        { id: "me", goalLabel: "Correr 3x na semana", habitId: "correr", done: 2, target: 3 },
        { id: "ana", goalLabel: "Correr 3x na semana", done: 2, target: 3 },
        { id: "julia", goalLabel: "Treinar 3x na semana", done: 3, target: 3, rewarded: true },
        { id: "pedro", goalLabel: "Meditar todo dia", done: 5, target: 7 },
      ],
    },
  ];
}

/* progresso de um participante: o meu vem do hábito ligado, ao vivo;
   o dos amigos avança na virada do dia da simulação */
export function challengeProgress(
  state: SimState,
  participant: ChallengeParticipant,
  challenge?: FriendChallenge,
): { done: number; target: number; completed: boolean } {
  if (
    participant.id === "me" &&
    challenge?.kind === "tempo-atividade" &&
    challenge.metric &&
    challenge.metric !== "personalizada" &&
    !challenge.closed
  ) {
    const done = Math.max(
      0,
      questMetricValue(state, challenge.metric) - (challenge.baseline ?? 0),
    );
    return { done, target: participant.target, completed: done >= participant.target };
  }
  const habit =
    participant.id === "me" && participant.habitId
      ? state.habits.find((h) => h.id === participant.habitId)
      : undefined;
  const done = habit ? habit.weekDone : participant.done;
  return { done, target: participant.target, completed: done >= participant.target };
}

/* frase curta de progresso para colar nas confirmações do app
   (atividade registrada, foco concluído): o desafio aparece onde a
   pessoa está, sem ela precisar caçar a aba */
export function challengeNote(state: SimState, metrics?: ChallengeMetric[]): string {
  const candidates = activeChallenges(state)
    .filter(
      (c) =>
        c.kind === "tempo-atividade" &&
        (!metrics || (c.metric && metrics.includes(c.metric))),
    )
    .map((challenge) => {
      const mine = challenge.participants.find((p) => p.id === "me");
      if (!mine) return null;
      const progress = challengeProgress(state, mine, challenge);
      const unit = challengeMetricUnit(challenge);
      return { challenge, progress, unit };
    })
    .filter((item) => item !== null)
    .sort(
      (a, b) =>
        b.progress.done / b.progress.target - a.progress.done / a.progress.target,
    );
  const top = candidates[0];
  if (!top) return "";
  if (top.progress.completed) {
    return ` Desafio “${top.challenge.title}” cumprido — o bônus de +${top.challenge.bonus} entra sozinho na sua planta!`;
  }
  return ` No desafio “${top.challenge.title}”: ${formatChallengeValue(top.progress.done, top.unit)} de ${formatChallengeValue(top.progress.target, top.unit)} ${top.unit}.`;
}

/* bônus esperando resgate: cumpri a meta e ainda não peguei */
export function claimableChallenges(state: SimState): FriendChallenge[] {
  return state.challenges.filter((challenge) => {
    const mine = challenge.participants.find((p) => p.id === "me");
    return (
      !!mine &&
      !mine.rewarded &&
      challengeProgress(state, mine, challenge).completed
    );
  });
}

export function myChallengeWins(state: SimState): number {
  return state.challenges.filter((challenge) => {
    const mine = challenge.participants.find((p) => p.id === "me");
    return mine ? challengeProgress(state, mine, challenge).completed : false;
  }).length;
}

