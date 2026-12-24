/* Foco do dia — regras (20/12/2026, pedido do Maurício):
   uma coisa importante por dia, ligada a uma tarefa ou hábito
   pendente que já existe — meta não entra na escolha (decisão
   do Maurício na mesma leva: foco do dia é coisa de hoje).
   Não é lista nova nem cadastro paralelo: o foco aponta para o
   item dono, e marcar o foco marca o item (tarefa conclui,
   hábito marca hoje, nos dois lados). O tipo "meta" fica só
   para ler foco salvo de versão anterior sem quebrar.
   No aplicativo real: tabela daily_focuses (user_id, date,
   kind, target_id, title_snapshot, done, charged_at), uma linha
   por dia; a cobrança do fim do dia é notificação do aparelho
   no horário combinado, aqui é o aviso do assistente.
   Ligação com a Revisão do dia (20/12/2026, sugestão aprovada
   pelo Maurício): a Revisão mostra se o foco foi cumprido;
   cumprido, oferece compartilhar a vitória no Juntos pelo
   fluxo de editar antes de publicar; não cumprido, pergunta
   se mantém como foco de amanhã (keepDailyFocusForNextDay).
   Seleção pelo card/expandido de hábito ou tarefa entra aqui
   também (selectDailyFocusTarget); na lista simples, não. */
import { freeModuleOpen, type FreeUnlockId } from "./acesso";
import { addDaysKey } from "./formatacao";

export type DailyFocusKind = "tarefa" | "meta" | "habito";

export interface DailyFocus {
  /* dia do foco, YYYY-MM-DD: um por dia, trocar substitui */
  date: string;
  kind: DailyFocusKind;
  /* id do item dono: cartão da tarefa, meta maior ou hábito */
  targetId: string;
  /* nome no momento da escolha: histórico continua legível
     mesmo se o item for renomeado ou excluído depois */
  title: string;
  /* foco feito pelo check da linha no card inicial/Ferramenta; tarefa e
     hábito também refletem o estado do item dono */
  done: boolean;
  /* horário da cobrança do assistente no fim do dia (HH:MM) */
  chargeTime: string;
}

export const DAILY_FOCUS_KIND_LABEL: Record<DailyFocusKind, string> = {
  tarefa: "Tarefa",
  meta: "Meta",
  habito: "Hábito",
};

export const DEFAULT_DAILY_FOCUS_CHARGE_TIME = "18:00";
export const DAILY_FOCUS_CHARGE_TIMES = ["17:00", "18:00", "19:00", "20:00", "21:00"];

export function dailyFocusForDate(
  focuses: DailyFocus[] | undefined,
  date: string,
): DailyFocus | null {
  return (focuses ?? []).find((f) => f.date === date) ?? null;
}

/* escolher/trocar: um por dia, o novo substitui o do dia e o
   histórico dos outros dias fica intacto, mais novo primeiro */
export function upsertDailyFocus(
  focuses: DailyFocus[] | undefined,
  focus: DailyFocus,
): DailyFocus[] {
  return [focus, ...(focuses ?? []).filter((f) => f.date !== focus.date)]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 180);
}

export function removeDailyFocus(
  focuses: DailyFocus[] | undefined,
  date: string,
): DailyFocus[] {
  return (focuses ?? []).filter((f) => f.date !== date);
}

export function setDailyFocusDone(
  focuses: DailyFocus[] | undefined,
  date: string,
  done: boolean,
): DailyFocus[] {
  return (focuses ?? []).map((f) => (f.date === date ? { ...f, done } : f));
}

/* estado vivo do item dono, sem importar o estado inteiro:
   título atual, feito ou não e se o item ainda existe */
export interface DailyFocusSource {
  boards: { cards: { id: string; title: string; col: string }[] }[];
  bigGoals: { id: string; name: string; plan: { done: boolean }[] }[];
  habits: { id: string; name: string; doneToday: boolean }[];
  /* acesso (20/12/2026, à noite): no Simples, antes do baú
     do Foco do dia abrir, o assistente não cobra foco nenhum
     — nem foco escolhido antes, no Completo */
  settings?: { appMode?: "simples" | "completo" };
  freeUnlocksOpened?: FreeUnlockId[];
}

export interface ResolvedDailyFocus {
  focus: DailyFocus;
  title: string;
  kindLabel: string;
  done: boolean;
  exists: boolean;
  detail: string;
}

export function resolveDailyFocus(
  source: DailyFocusSource,
  focus: DailyFocus,
): ResolvedDailyFocus {
  const kindLabel = DAILY_FOCUS_KIND_LABEL[focus.kind];
  if (focus.kind === "tarefa") {
    const card = source.boards.flatMap((b) => b.cards).find((c) => c.id === focus.targetId);
    return {
      focus,
      title: card?.title ?? focus.title,
      kindLabel,
      done: focus.done || card?.col === "done",
      exists: Boolean(card),
      detail: card ? (card.col === "done" ? "Tarefa concluída" : "Tarefa aberta") : "Tarefa excluída depois da escolha",
    };
  }
  if (focus.kind === "habito") {
    const habit = source.habits.find((h) => h.id === focus.targetId);
    return {
      focus,
      title: habit?.name ?? focus.title,
      kindLabel,
      done: focus.done || Boolean(habit?.doneToday),
      exists: Boolean(habit),
      detail: habit ? (habit.doneToday ? "Hábito feito hoje" : "Hábito ainda não feito hoje") : "Hábito excluído depois da escolha",
    };
  }
  const goal = source.bigGoals.find((g) => g.id === focus.targetId);
  const nextStep = goal?.plan.find((step) => !step.done);
  return {
    focus,
    title: goal?.name ?? focus.title,
    kindLabel,
    done: focus.done,
    exists: Boolean(goal),
    detail: goal
      ? nextStep
        ? "Meta em andamento"
        : "Meta com todos os passos feitos"
      : "Meta excluída depois da escolha",
  };
}

/* cobrança do fim do dia: foco escolhido, ainda não feito e
   horário combinado já chegou (hora cheia basta para o aviso;
   minutos entram na conta para não cobrar antes) */
export function dailyFocusChargeDue(
  source: DailyFocusSource,
  focuses: DailyFocus[] | undefined,
  date: string,
  nowHour: number,
  nowMinute = 0,
): ResolvedDailyFocus | null {
  if (
    source.settings &&
    !freeModuleOpen(
      {
        settings: source.settings,
        freeUnlocksOpened: source.freeUnlocksOpened,
        points: 0,
        simDate: date,
      },
      "foco",
    )
  )
    return null;
  const focus = dailyFocusForDate(focuses, date);
  if (!focus) return null;
  const resolved = resolveDailyFocus(source, focus);
  if (resolved.done) return null;
  const [chargeHour = 18, chargeMinute = 0] = focus.chargeTime.split(":").map(Number);
  const now = nowHour * 60 + nowMinute;
  const charge = chargeHour * 60 + chargeMinute;
  return now >= charge ? resolved : null;
}

/* ---------- ligação com a Revisão do dia ---------- */

export type DailyFocusReviewStatus = "sem-foco" | "cumprido" | "pendente";

export interface DailyFocusReview {
  status: DailyFocusReviewStatus;
  /* foco do dia revisado, já resolvido pelo item dono */
  resolved: ResolvedDailyFocus | null;
  /* foco já escolhido para amanhã, se houver */
  tomorrow: ResolvedDailyFocus | null;
  /* amanhã já é este mesmo item: manter já está feito */
  tomorrowIsSame: boolean;
  /* dá para manter como foco de amanhã: pendente, item ainda
     existe e é tarefa/hábito (meta legada não volta à escolha) */
  canKeepTomorrow: boolean;
}

/* o que a Revisão do dia mostra sobre o foco daquele dia:
   cumprido ou não, e o que dá para fazer a partir dali */
export function dailyFocusReview(
  source: DailyFocusSource,
  focuses: DailyFocus[] | undefined,
  date: string,
): DailyFocusReview {
  const focus = dailyFocusForDate(focuses, date);
  const tomorrowFocus = dailyFocusForDate(focuses, addDaysKey(date, 1));
  const tomorrow = tomorrowFocus ? resolveDailyFocus(source, tomorrowFocus) : null;
  if (!focus) {
    return { status: "sem-foco", resolved: null, tomorrow, tomorrowIsSame: false, canKeepTomorrow: false };
  }
  const resolved = resolveDailyFocus(source, focus);
  const tomorrowIsSame = Boolean(
    tomorrowFocus && tomorrowFocus.kind === focus.kind && tomorrowFocus.targetId === focus.targetId,
  );
  return {
    status: resolved.done ? "cumprido" : "pendente",
    resolved,
    tomorrow,
    tomorrowIsSame,
    canKeepTomorrow: !resolved.done && resolved.exists && focus.kind !== "meta" && !tomorrowIsSame,
  };
}

/* manter o foco não cumprido como foco de amanhã: mesma
   tarefa/hábito, done zerado e o horário da cobrança junto.
   Se amanhã já tinha outro foco, este substitui (a tela avisa
   antes). Sem foco, já cumprido, item excluído ou meta legada:
   nada muda. */
export function keepDailyFocusForNextDay(
  source: DailyFocusSource,
  focuses: DailyFocus[] | undefined,
  date: string,
): DailyFocus[] {
  const review = dailyFocusReview(source, focuses, date);
  if (!review.canKeepTomorrow || !review.resolved) return focuses ?? [];
  const { focus } = review.resolved;
  return upsertDailyFocus(focuses, {
    date: addDaysKey(date, 1),
    kind: focus.kind,
    targetId: focus.targetId,
    title: review.resolved.title,
    done: false,
    chargeTime: focus.chargeTime,
  });
}

/* ---------- selecionar pelo card/expandido ---------- */

/* tocar em "Foco do dia" no card de um hábito ou tarefa
   pendente: vira o foco de hoje (substituindo o anterior, com
   o horário da cobrança preservado); tocar de novo no item
   que já é o foco tira o foco. Item já feito ou inexistente
   não entra — foco do dia é coisa pendente de hoje. Na lista
   simples esse botão não aparece, para não poluir. */
export function selectDailyFocusTarget(
  source: DailyFocusSource,
  focuses: DailyFocus[] | undefined,
  date: string,
  kind: "tarefa" | "habito",
  targetId: string,
): { focuses: DailyFocus[]; selected: boolean; title: string } {
  const current = dailyFocusForDate(focuses, date);
  if (current && current.kind === kind && current.targetId === targetId) {
    return { focuses: removeDailyFocus(focuses, date), selected: false, title: current.title };
  }
  const candidate: DailyFocus = {
    date,
    kind,
    targetId,
    title: "",
    done: false,
    chargeTime: current?.chargeTime ?? DEFAULT_DAILY_FOCUS_CHARGE_TIME,
  };
  const resolved = resolveDailyFocus(source, candidate);
  if (!resolved.exists || resolved.done) {
    return { focuses: focuses ?? [], selected: false, title: resolved.title };
  }
  return {
    focuses: upsertDailyFocus(focuses, { ...candidate, title: resolved.title }),
    selected: true,
    title: resolved.title,
  };
}

/* leitura segura do estado salvo/backup: campo novo opcional,
   item inválido cai fora sem quebrar a abertura */
export function sanitizeDailyFocuses(value: unknown): DailyFocus[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const clean: DailyFocus[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const date = typeof raw.date === "string" ? raw.date : "";
    const kind = raw.kind;
    const targetId = typeof raw.targetId === "string" ? raw.targetId : "";
    const title = typeof raw.title === "string" ? raw.title.slice(0, 120) : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || seen.has(date)) continue;
    if (kind !== "tarefa" && kind !== "meta" && kind !== "habito") continue;
    if (!targetId || !title) continue;
    seen.add(date);
    clean.push({
      date,
      kind,
      targetId,
      title,
      done: raw.done === true,
      chargeTime:
        typeof raw.chargeTime === "string" && /^\d{2}:\d{2}$/.test(raw.chargeTime)
          ? raw.chargeTime
          : DEFAULT_DAILY_FOCUS_CHARGE_TIME,
    });
  }
  return clean.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 180);
}
