/* Atividades ligadas ao resto: atividade de hoje marca hábito correspondente, avança meta e fecha cartão do quadro; prêmio de prova do Strava; sincronizar e conectar/desconectar o Strava. No real, a atividade chega da API do Strava ou do lançamento manual e emite o mesmo evento. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { activityDetail, activityIconKey, physicalActivityTypeForHabit } from "./atividades-regras";
import type { ActivityRecord, NewActivityInput } from "./atividades-tipos";
import { challengeNote } from "./desafios-regras";
import type { SimState } from "./estado";
import type { Habit, IconKey } from "./habitos-tipos";
import { POINTS } from "./moedas";
import { normalizeVoice } from "./navegacao-e-voz";
import type { MyPost } from "./pessoas";
import type { BoardCard, ColKey } from "./quadros-regras";
import { applyGain, awardTaskCompletion } from "./recompensas";
import { useEffect, useRef, type RefObject } from "react";

export interface UseAcoesAtividadesEntrada {
  markHabitDone: (base: SimState, habitId: string) => SimState;
  stateRef: RefObject<SimState>;
  syncDayWithHabits: (next: SimState, prevPoints: number) => SimState;
  commit: (nextInput: SimState) => void;
  openShareDraft: (title: string, icon: IconKey, habitId?: string | undefined) => void;
  state: SimState;
  showSimNotice: (text: string, force?: boolean) => void;
}

export function useAcoesAtividades({ markHabitDone, stateRef, syncDayWithHabits, commit, openShareDraft, state, showSimNotice }: UseAcoesAtividadesEntrada) {
  /* atividade física alimenta o hábito correspondente do dia
     (corrida -> Correr, musculação -> Treinar...) quando é de hoje */
  function habitForActivityType(base: SimState, type: string): Habit | undefined {
    const linked = base.habits.find(
      (h) =>
        physicalActivityTypeForHabit(h)?.toLowerCase() === type.toLowerCase(),
    );
    if (linked) return linked;
    const t = normalizeVoice(type);
    const keywords: [RegExp, RegExp][] = [
      [/corrida|correr/, /correr|corrida/],
      [/bicicleta|bike|pedal|ciclismo/, /pedalar|bicicleta|bike|ciclismo/],
      [/musculacao|academia|forca/, /treinar|musculacao|academia/],
      [/caminhada|caminhar/, /caminhar|caminhada/],
      [/natacao|nadar/, /nadar|natacao/],
      [/leitura|ler|livro/, /ler|leitura|livro|paginas/],
      [/curso|estudo/, /curso|estudar|estudo|aula/],
      [/certificacao/, /certificacao|certificado|curso/],
      [/desenvolvimento/, /desenvolvimento|autoconhecimento|diario|escrever|meditar/],
      [/carreira/, /carreira|trabalho|profissional/],
      [/saude/, /saude|meditar|meditacao|dormir|sono|exame/],
    ];
    for (const [typePattern, habitPattern] of keywords) {
      if (typePattern.test(t)) {
        return base.habits.find((h) => habitPattern.test(normalizeVoice(h.name)));
      }
    }
    return base.habits.find((h) => normalizeVoice(h.name) === t);
  }

  /* prêmio de prova: atividade de hoje comprovada pelo Strava vale
     +7, lançada à mão +2 — uma vez por dia, e se a manual veio
     antes, a do Strava completa a diferença. Compartilhar a mesma
     atividade depois não pontua de novo. */
  function awardActivityProof(
    base: SimState,
    activity: ActivityRecord,
  ): { next: SimState; premium: number } {
    if (activity.date !== base.simDate) return { next: base, premium: 0 };
    const desired =
      activity.source === "strava"
        ? POINTS.activityProofStrava
        : POINTS.activityProofManual;
    const already = base.habitAwarded.includes("activity-proof-strava")
      ? POINTS.activityProofStrava
      : base.habitAwarded.includes("activity-proof-manual")
        ? POINTS.activityProofManual
        : 0;
    const premium = Math.max(0, desired - already);
    if (premium === 0) return { next: base, premium: 0 };
    const key =
      activity.source === "strava" ? "activity-proof-strava" : "activity-proof-manual";
    return {
      next: applyGain(
        { ...base, habitAwarded: [...base.habitAwarded, key] },
        premium,
      ),
      premium,
    };
  }

  /* Atividades é a alma do app: uma atividade de hoje (Strava
     detectou ou lançamento manual) já marca o hábito do dia,
     avança um check da meta maior ligada e fecha o cartão do
     quadro que era dessa atividade — uma fonte só, sem a pessoa
     marcar a mesma coisa em três lugares. */
  function applyActivityConnections(
    base: SimState,
    activity: ActivityRecord,
  ): { next: SimState; habitName: string | null; goalName: string | null; cardTitle: string | null } {
    let next = base;
    const habit = habitForActivityType(next, activity.type);
    let habitName: string | null = null;
    let goalName: string | null = null;
    if (habit && !habit.doneToday) {
      const goalBefore = habit.bigGoalId
        ? next.bigGoals.find((g) => g.id === habit.bigGoalId)
        : undefined;
      const doneBefore = goalBefore?.plan.filter((step) => step.done).length ?? 0;
      next = markHabitDone(next, habit.id);
      habitName = habit.name;
      const goalAfter = habit.bigGoalId
        ? next.bigGoals.find((g) => g.id === habit.bigGoalId)
        : undefined;
      if (
        goalAfter &&
        goalAfter.plan.filter((step) => step.done).length > doneBefore
      ) {
        goalName = goalAfter.name;
      }
    }
    /* cartão do quadro dessa atividade, para hoje e ainda aberto:
       fecha um só (o de maior prioridade), sem varrer o quadro */
    const typeNorm = normalizeVoice(activity.type);
    const keywords: [RegExp, RegExp][] = [
      [/corrida|correr/, /correr|corrida|treino de corrida/],
      [/bicicleta|bike|pedal|ciclismo/, /pedalar|bicicleta|bike|ciclismo|pedal/],
      [/musculacao|academia|forca|treino/, /treinar|musculacao|academia|treino/],
      [/caminhada|caminhar/, /caminhar|caminhada/],
      [/natacao|nadar/, /nadar|natacao/],
      [/leitura|ler|livro/, /ler|leitura|livro|paginas/],
      [/curso|estudo/, /curso|estudar|estudo|aula|concluir/],
      [/certificacao/, /certificacao|certificado/],
      [/desenvolvimento/, /desenvolvimento|autoconhecimento|diario|escrever/],
      [/carreira/, /carreira|trabalho|profissional/],
      [/saude/, /saude|meditar|meditacao|exame|consulta/],
    ];
    const matchPattern =
      keywords.find(([typePattern]) => typePattern.test(typeNorm))?.[1] ??
      new RegExp(typeNorm.replace(/[^a-z0-9 ]/g, "").trim() || "^$");
    const quadrantRank = (c: BoardCard) =>
      c.quadrant === "fazer" ? 0 : c.quadrant === "agendar" ? 1 : c.quadrant === "delegar" ? 2 : 3;
    const candidate = next.boards
      .flatMap((b) => b.cards.map((card) => ({ board: b, card })))
      .filter(
        ({ card }) =>
          card.col !== "done" &&
          (card.dueToday ||
            (card.scheduledDate !== undefined &&
              card.scheduledDate <= next.simDate)) &&
          matchPattern.test(normalizeVoice(card.title)),
      )
      .sort((a, b) => quadrantRank(a.card) - quadrantRank(b.card))[0];
    let cardTitle: string | null = null;
    if (candidate) {
      cardTitle = candidate.card.title;
      next = {
        ...next,
        boards: next.boards.map((b) => ({
          ...b,
          cards: b.cards.map((c) =>
            c.id === candidate.card.id
              ? { ...c, col: "done" as ColKey, doneDate: next.simDate }
              : c,
          ),
        })),
      };
      next = awardTaskCompletion(next, candidate.card);
    }
    return { next, habitName, goalName, cardTitle };
  }

  function activityConnectionNote(result: {
    habitName: string | null;
    goalName: string | null;
    cardTitle: string | null;
  }): string {
    const parts: string[] = [];
    if (result.habitName) parts.push(`marcou o hábito “${result.habitName}” de hoje`);
    if (result.goalName) parts.push(`avançou um check da meta “${result.goalName}”`);
    if (result.cardTitle) parts.push(`fechou o cartão “${result.cardTitle}” no quadro`);
    return parts.length > 0 ? ` Já ${parts.join(", ")}.` : "";
  }

  function makeActivityPost(base: SimState, activity: ActivityRecord): MyPost {
    const closeFriends = base.friends.filter((f) => f.close);
    const cheerers = (closeFriends.length > 0 ? closeFriends : base.friends).slice(0, 2);
    const cheerTexts = ["Que ritmo bonito! Parabéns!", "Constância que inspira!"];
    return {
      id: `post-${Date.now()}`,
      title: activity.title,
      phrase: activityDetail(activity),
      icon: activityIconKey(activity.type),
      photoDataUrl: null,
      source: `activity:${activity.id}`,
      received: cheerers.map((f, i) => ({
        from: f.name.split(" ")[0] ?? f.name,
        message: cheerTexts[i] ?? cheerTexts[0] ?? "Parabéns!",
      })),
    };
  }

  function registerActivity(input: NewActivityInput): string {
    const s = stateRef.current;
    const activity: ActivityRecord = {
      id: `act-${Date.now()}`,
      type: input.type,
      title: input.title.trim() || input.type,
      date: input.date,
      distanceKm: input.distanceKm,
      durationSec: input.durationSec,
      source: "manual",
      labels: input.labels,
    };
    const activityTypes = s.activityTypes.some(
      (t) => t.toLowerCase() === input.type.toLowerCase(),
    )
      ? s.activityTypes
      : [...s.activityTypes, input.type];
    let next: SimState = {
      ...s,
      labels: input.allLabels ?? s.labels,
      activities: [activity, ...s.activities],
      activityTypes,
    };
    const detail = activityDetail(activity);
    let message = `Atividade registrada: ${activity.title}${detail ? ` (${detail})` : ""}.`;
    /* qualquer atividade lançada pode virar conquista direto no
       feed do Juntos, se a pessoa deixar a opção ligada */
    if (input.shareAsWin) {
      next = {
        ...next,
        myPosts: [makeActivityPost(next, activity), ...next.myPosts],
        publishedHabit: activity.title,
        activities: next.activities.map((a) =>
          a.id === activity.id ? { ...a, shared: true } : a,
        ),
      };
      message += " Já foi como conquista para o feed do Juntos.";
    }
    if (input.date === s.simDate) {
      const habit = habitForActivityType(next, input.type);
      const habitWasDone = habit?.doneToday ?? false;
      const connections = applyActivityConnections(next, activity);
      next = connections.next;
      const proof = awardActivityProof(next, activity);
      next = proof.next;
      message += activityConnectionNote(connections);
      if (connections.habitName) {
        message += ` (+${POINTS.habit} do hábito${proof.premium > 0 ? ` e +${proof.premium} de prova manual` : ""}.)`;
      } else if (proof.premium > 0) {
        message += ` +${proof.premium} pontos de prova manual — atividade comprovada pelo Strava valeria +${POINTS.activityProofStrava}.`;
      } else if (habitWasDone) {
        message += ` O hábito “${habit?.name}” de hoje já estava feito e o prêmio de prova de hoje já foi dado, sem ponto dobrado.`;
      }
      message += challengeNote(next, ["corrida", "movimento"]);
      syncDayWithHabits(next, s.points);
      return message;
    }
    message += " Entrou no histórico e nos resumos da semana/mês — ponto só na atividade de hoje.";
    commit(next);
    return message;
  }

  /* compartilhar atividade em Juntos: entra no feed de hoje e, se for
     atividade de hoje, marca o hábito do dia e pontua uma vez por
     atividade; atividade antiga compartilha sem pontuar */
  function shareActivity(activity: ActivityRecord): string {
    const s = stateRef.current;
    const current = s.activities.find((a) => a.id === activity.id) ?? activity;
    if (current.shared) {
      return `“${current.title}” já foi compartilhada em Juntos.`;
    }
    const habit = habitForActivityType(s, current.type);
    openShareDraft(current.title, habit?.icon ?? "run", habit?.id);
    return `“${current.title}” abriu no Juntos para você editar e compartilhar — foto é opcional.`;
  }

  /* Strava detectou atividade de hoje: marca hábito, avança a
     meta ligada e fecha o cartão do quadro sozinho, uma vez por
     atividade — sem a pessoa caçar onde marcar */
  const stravaProcessedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!state.stravaConnected) return;
    const todayStrava = state.activities.filter(
      (a) => a.source === "strava" && a.date === state.simDate,
    );
    for (const activity of todayStrava) {
      const key = `${state.simDate}:${activity.id}`;
      if (stravaProcessedRef.current.has(key)) continue;
      stravaProcessedRef.current.add(key);
      const base = stateRef.current;
      const connections = applyActivityConnections(base, activity);
      const proof = awardActivityProof(connections.next, activity);
      const changed =
        connections.habitName !== null ||
        connections.cardTitle !== null ||
        proof.premium > 0;
      if (!changed) continue;
      syncDayWithHabits(proof.next, base.points);
      showSimNotice(
        `Strava detectou “${activity.title}” hoje.${activityConnectionNote(connections)}${
          proof.premium > 0 ? ` +${proof.premium} de prova do Strava.` : ""
        }`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.stravaConnected, state.simDate, state.activities]);

  /* sincronizar agora: relê as atividades do Strava de hoje e
     liga hábito, meta e quadro na hora, sem inventar atividade */
  function syncStravaNow(): string {
    const s = stateRef.current;
    if (!s.stravaConnected) {
      return "O Strava está desconectado. Conecte para ele detectar suas atividades e marcar hábito, meta e quadro sozinho.";
    }
    let next: SimState = {
      ...s,
      connections: {
        notifications: false,
        calendar: false,
        payment: false,
        plan: null,
        paymentMethod: null,
        ...s.connections,
        stravaLastSync: s.simDate,
      },
    };
    const todayStrava = next.activities.filter(
      (a) => a.source === "strava" && a.date === next.simDate,
    );
    const notes: string[] = [];
    for (const activity of todayStrava) {
      const connections = applyActivityConnections(next, activity);
      next = connections.next;
      const proof = awardActivityProof(next, activity);
      next = proof.next;
      const note = activityConnectionNote(connections);
      if (note) notes.push(`“${activity.title}”:${note}`);
    }
    syncDayWithHabits(next, s.points);
    return notes.length > 0
      ? `Sincronizado com o Strava. ${notes.join(" ")}`
      : "Sincronizado com o Strava: nenhuma atividade nova de hoje por aqui. Quando você treinar e o Strava registrar, ela entra e marca hábito, meta e quadro sozinha.";
  }

  function toggleStravaConnection(): string {
    const s = stateRef.current;
    const connected = !s.stravaConnected;
    /* aplicativo real: a conexão com o Strava ainda não existe; não
       finge conectar nem traz atividade de exemplo */
    if (connected) {
      return "A conexão com o Strava chega em breve. Por enquanto, registre a atividade aqui no app: ela já marca hábito, meta e quadro do mesmo jeito.";
    }
    if (!connected) {
      commit({ ...s, stravaConnected: false });
      return "Strava desconectado. As atividades já registradas ficam.";
    }
    /* ao conectar, se já há atividade do Strava de hoje, ela já
       marca hábito, meta e quadro na hora */
    let next: SimState = {
      ...s,
      stravaConnected: true,
      connections: {
        notifications: false,
        calendar: false,
        payment: false,
        plan: null,
        paymentMethod: null,
        ...s.connections,
        stravaLastSync: s.simDate,
      },
    };
    const todayStrava = next.activities.filter(
      (a) => a.source === "strava" && a.date === next.simDate,
    );
    const notes: string[] = [];
    for (const activity of todayStrava) {
      const connections = applyActivityConnections(next, activity);
      next = connections.next;
      const proof = awardActivityProof(next, activity);
      next = proof.next;
      const note = activityConnectionNote(connections);
      if (note) notes.push(`“${activity.title}”:${note}`);
    }
    syncDayWithHabits(next, s.points);
    return notes.length > 0
      ? `Strava conectado e já detectou atividade de hoje. ${notes.join(" ")}`
      : "Strava conectado. Quando ele detectar uma atividade de hoje, já marca o hábito do dia, avança a meta ligada e fecha o cartão do quadro — enquanto a conexão ficar ativa no Muse.";
  }
  return { registerActivity, shareActivity, syncStravaNow, toggleStravaConnection };
}
