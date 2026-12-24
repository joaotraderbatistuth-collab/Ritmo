/* Área: foco rápido (Pomodoro) — sessão, timer e regras. seedFocusSessions é SIMULAÇÃO. Regra que não muda: não conclui antes do tempo; parar antes é cancelar sem registro. No aplicativo real: `focus_sessions`. */
import {
type SimState
} from "./estado";
import {
dateKey
} from "./formatacao";
import {
DAILY_POINT_CAPS,
focusPointsFor
} from "./moedas";
import {
applyGain,
bumpMission
} from "./recompensas";

export interface FocusSession {
  id: string;
  minutes: number;
  completedAt: string; // ISO
  /* sessão vinculada a uma pendência (20/12/2026): guarda o
     nome dela para o histórico dizer em que a pessoa focou.
     linkedToDailyFocus distingue o vínculo com o Foco do dia
     do vínculo com outra tarefa ou hábito (sessões antigas,
     sem o campo, eram sempre do Foco do dia) */
  dailyFocusTitle?: string;
  dailyFocusKind?: "tarefa" | "habito" | "meta";
  linkedToDailyFocus?: boolean;
}

/* vínculo do ciclo com uma pendência: o "Focar agora" da
   linha da Hoje e o "Iniciar agora o Pomodoro" da explicação
   do Foco do dia abrem o Foco rápido já apontando para o foco
   (isDailyFocus), e dentro do Foco rápido a primeira pergunta
   oferece atribuir a sessão ao Foco do dia, a outra tarefa ou
   hábito, ou a nada — vínculo nunca é obrigatório. No fim do
   ciclo vinculado, nada é marcado sozinho: o aplicativo
   pergunta se a pessoa concluiu aquilo ou precisa de mais uma
   sessão. */
export interface FocusDailyLink {
  date: string;
  kind: "tarefa" | "habito" | "meta";
  targetId: string;
  title: string;
  /* true: é o Foco do dia; ausente/false: outra tarefa ou
     hábito vinculado só a esta sessão */
  isDailyFocus?: boolean;
}

export interface FocusTimer {
  minutes: number;
  running: boolean;
  endsAt: number | null; // epoch ms, quando rodando
  remainingSec: number; // quando pausado
  dailyFocus?: FocusDailyLink | null;
}

/* Diário e revisão do dia: um registro por dia, editável a qualquer momento */
/* ---------- sessão de foco rápido ---------- */

export const FOCUS_DURATIONS = [10, 25, 50];

export function seedFocusSessions(): FocusSession[] {
  const now = new Date();
  const plan = [
    { daysAgo: 1, minutes: 25 },
    { daysAgo: 2, minutes: 10 },
    { daysAgo: 4, minutes: 25 },
    { daysAgo: 6, minutes: 50 },
    { daysAgo: 8, minutes: 10 },
    { daysAgo: 10, minutes: 25 },
    { daysAgo: 12, minutes: 10 },
  ];
  return plan.map((p, i) => {
    const d = new Date(now);
    d.setDate(Math.max(1, now.getDate() - p.daysAgo));
    d.setHours(9 + i, 15, 0, 0);
    if (d.getTime() > now.getTime()) d.setTime(now.getTime() - (i + 1) * 3600000);
    return { id: `foco-${i + 1}`, minutes: p.minutes, completedAt: d.toISOString() };
  });
}

export function focusMonthStats(sessions: FocusSession[], ref: Date = new Date()): { count: number; minutes: number } {
  const inMonth = sessions.filter((s) => {
    const d = new Date(s.completedAt);
    return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
  });
  return { count: inMonth.length, minutes: inMonth.reduce((sum, s) => sum + s.minutes, 0) };
}

export function focusDayStats(
  sessions: FocusSession[],
  simDate: string,
): { count: number; minutes: number } {
  const today = sessions.filter((s) => dateKey(new Date(s.completedAt)) === simDate);
  return { count: today.length, minutes: today.reduce((sum, s) => sum + s.minutes, 0) };
}


export function focusStarted(
  base: SimState,
  minutes: number,
  dailyFocus?: FocusDailyLink | null,
): SimState {
  return {
    ...base,
    focusTimer: {
      minutes,
      running: true,
      endsAt: Date.now() + minutes * 60000,
      remainingSec: minutes * 60,
      dailyFocus: dailyFocus ?? null,
    },
  };
}

export function focusPaused(base: SimState): SimState | null {
  const t = base.focusTimer;
  if (!t || !t.running || !t.endsAt) return null;
  const remainingSec = Math.max(0, Math.ceil((t.endsAt - Date.now()) / 1000));
  return { ...base, focusTimer: { ...t, running: false, endsAt: null, remainingSec } };
}

export function focusResumed(base: SimState): SimState | null {
  const t = base.focusTimer;
  if (!t || t.running) return null;
  return {
    ...base,
    focusTimer: { ...t, running: true, endsAt: Date.now() + t.remainingSec * 1000 },
  };
}

export function focusCompleted(
  base: SimState,
  completedAtMs: number = Date.now(),
): {
  next: SimState;
  session: FocusSession;
  points: number;
  dailyFocus: FocusDailyLink | null;
} | null {
  const t = base.focusTimer;
  if (!t) return null;
  /* ciclo só conta como concluído se a pessoa concluir de
     verdade: o tempo precisa ter acabado. Antes disso não há
     botão nem comando que conclua — parar antes é cancelar,
     sem registro, sem minutos e sem pontos. A trava mora aqui
     para nenhum caminho (tela, voz, timer) furar a regra. */
  if (!t.running || !t.endsAt || Date.now() < t.endsAt) return null;
  const session: FocusSession = {
    id: `foco-${completedAtMs}`,
    minutes: t.minutes,
    completedAt: new Date(completedAtMs).toISOString(),
    ...(t.dailyFocus
      ? {
          dailyFocusTitle: t.dailyFocus.title,
          dailyFocusKind: t.dailyFocus.kind,
          /* vínculo antigo sem o campo era do Foco do dia */
          linkedToDailyFocus: t.dailyFocus.isDailyFocus !== false,
        }
      : {}),
  };
  /* peso por duração (10/25/50 min = +3/+8/+15), teto de 15/dia:
     repetir sessão curta não vira fábrica de ponto */
  const earnedToday = Math.min(
    DAILY_POINT_CAPS.focus,
    base.focusSessions
      .filter((s) => dateKey(new Date(s.completedAt)) === base.simDate)
      .reduce((sum, s) => sum + focusPointsFor(s.minutes), 0),
  );
  const points = Math.max(
    0,
    Math.min(focusPointsFor(t.minutes), DAILY_POINT_CAPS.focus - earnedToday),
  );
  return {
    next: applyGain(
      { ...base, focusTimer: null, focusSessions: [session, ...base.focusSessions], missions: bumpMission(base, "focus") },
      points,
    ),
    session,
    points,
    /* quem chama pergunta à pessoa: concluiu a pendência
       vinculada ou precisa de mais uma sessão? Aqui nada
       marca tarefa, hábito nem foco. */
    dailyFocus: t.dailyFocus ?? null,
  };
}

