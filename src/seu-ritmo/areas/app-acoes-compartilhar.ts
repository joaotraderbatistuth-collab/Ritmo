/* Compartilhar vitória: publicar no Juntos marcando e pontuando, compartilhar hábito, passo do plano da meta virando rotina e cartão concluído virando conquista. Compartilhar nunca publica direto: passa pelo rascunho editável. No real, grava em posts e emite o evento de conquista. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { SimState } from "./estado";
import type { NewHabitInput } from "./habitos-formulario";
import type { Habit, IconKey } from "./habitos-tipos";
import type { BigGoal } from "./metas-tipos";
import { POINTS } from "./moedas";
import type { MyPost } from "./pessoas";
import { ensureAvulsaBoard, firstOpenStageId, quadrantFlags, type BoardCard } from "./quadros-regras";
import { applyGain } from "./recompensas";
import type { RefObject } from "react";

export interface CriarAcoesCompartilharEntrada {
  stateRef: RefObject<SimState>;
  markHabitDone: (base: SimState, habitId: string) => SimState;
  syncDayWithHabits: (next: SimState, prevPoints: number) => SimState;
  scheduleWinCheer: (post: MyPost) => void;
  showSimNotice: (text: string, force?: boolean) => void;
  openShareDraft: (title: string, icon: IconKey, habitId?: string | undefined) => void;
  addHabitFromHome: (input: NewHabitInput) => void;
  commit: (nextInput: SimState) => void;
}

export function criarAcoesCompartilhar({ stateRef, markHabitDone, syncDayWithHabits, scheduleWinCheer, showSimNotice, openShareDraft, addHabitFromHome, commit }: CriarAcoesCompartilharEntrada) {
  /* compartilhar o que fez marca e pontua: meta compartilhada marca o
     hábito, conquista livre que vira meta já nasce feita hoje, e os
     amigos incentivam a conquista no feed */
  function publishWin(payload: {
    title: string;
    icon: IconKey;
    phrase: string;
    photoDataUrl: string | null;
    habitId?: string;
    makeHabit: boolean;
  }) {
    const s = stateRef.current;
    const linkedHabit = payload.habitId
      ? s.habits.find((h) => h.id === payload.habitId)
      : undefined;
    const linkedGoal = linkedHabit?.bigGoalId
      ? s.bigGoals.find((g) => g.id === linkedHabit.bigGoalId)
      : undefined;
    const post: MyPost = {
      id: `post-${Date.now()}`,
      title: payload.title,
      phrase: payload.phrase,
      icon: payload.icon,
      photoDataUrl: payload.photoDataUrl,
      source: payload.habitId ? `habit:${payload.habitId}` : "win",
      goalName: linkedGoal?.name,
      /* os incentivos chegam em tempo real, um de cada vez,
         segundos depois de publicar — não instantâneos */
      received: [],
    };
    let next: SimState = { ...s, myPosts: [post, ...s.myPosts], publishedHabit: payload.title };
    if (payload.habitId) {
      next = markHabitDone(next, payload.habitId);
    } else if (payload.makeHabit) {
      const existing = next.habits.find(
        (h) => h.name.toLowerCase() === payload.title.toLowerCase(),
      );
      if (existing) {
        next = markHabitDone(next, existing.id);
      } else {
        const habit: Habit = {
          id: `meta-${Date.now()}`,
          name: payload.title,
          icon: payload.icon,
          meta: `Combinado: ${payload.title.toLowerCase()} 3x por semana`,
          weekDone: 0,
          weekTarget: 3,
          doneToday: false,
          chain: [],
        };
        next = markHabitDone({ ...next, habits: [...next.habits, habit] }, habit.id);
      }
    } else {
      if (
        !next.customWinTypes.some((c) => c.title.toLowerCase() === payload.title.toLowerCase()) &&
        !next.habits.some((h) => h.name.toLowerCase() === payload.title.toLowerCase())
      ) {
        next = {
          ...next,
          customWinTypes: [...next.customWinTypes, { title: payload.title, icon: payload.icon }],
        };
      }
      const key = `win:${payload.title.toLowerCase()}`;
      if (!next.habitAwarded.includes(key) && !next.habitAwarded.includes("share-win")) {
        next = applyGain(
          { ...next, habitAwarded: [...next.habitAwarded, key, "share-win"] },
          POINTS.habit,
        );
      }
    }
    syncDayWithHabits(next, s.points);
    scheduleWinCheer(post);
  }

  /* botão de compartilhar na home: aparece embaixo do hábito
     marcado e leva ao editar do Juntos já preenchido (foto
     opcional), sem publicar direto. Já compartilhado não duplica. */
  function shareHabitWin(id: string) {
    const s = stateRef.current;
    const habit = s.habits.find((h) => h.id === id);
    if (!habit || !habit.doneToday) return;
    const alreadyShared = s.myPosts.some(
      (post) =>
        post.source === `habit:${habit.id}` ||
        post.title.toLowerCase() === habit.name.toLowerCase(),
    );
    if (alreadyShared) {
      showSimNotice(`“${habit.name}” já está nas Vitórias de hoje.`);
      return;
    }
    openShareDraft(habit.name, habit.icon, habit.id);
  }

  /* passo do plano da IA integrável à rotina, só se a pessoa quiser:
     vira hábito (3x por semana) ou tarefa de hoje, já ligado à meta,
     sem duplicar se já existir */
  function addPlanStepToRoutine(goal: BigGoal, stepTitle: string, kind: "habito" | "tarefa", weekTarget = 3) {
    const s = stateRef.current;
    const title = stepTitle.trim();
    if (!title) return;
    if (kind === "habito") {
      const exists = s.habits.some(
        (h) => h.bigGoalId === goal.id && h.name.toLowerCase() === title.slice(0, 40).toLowerCase(),
      );
      if (exists) {
        showSimNotice(`“${title}” já é um hábito ligado a ${goal.name}.`);
        return;
      }
      addHabitFromHome({
        name: title.slice(0, 40),
        meta: "",
        icon: "custom",
        bigGoalId: goal.id,
        weekTarget,
      });
      showSimNotice(
        `“${title.slice(0, 40)}” virou hábito do dia a dia (${weekTarget}x por semana), ligado a ${goal.name}. É nele que você marca o check do dia.`,
      );
      return;
    }
    const exists = s.boards.some((b) =>
      b.cards.some(
        (c) =>
          c.bigGoalId === goal.id &&
          c.col !== "done" &&
          c.title.toLowerCase() === title.slice(0, 80).toLowerCase(),
      ),
    );
    if (exists) {
      showSimNotice(`“${title}” já é uma tarefa ligada a ${goal.name}.`);
      return;
    }
    const { boards, board } = ensureAvulsaBoard(s.boards);
    const card: BoardCard = {
      id: `c-${Date.now()}`,
      title: title.slice(0, 80),
      col: firstOpenStageId(board),
      quadrant: "agendar",
      ...quadrantFlags("agendar"),
      dueToday: true,
      bigGoalId: goal.id,
    };
    commit({
      ...s,
      boards: boards.map((b) =>
        b.id === board.id ? { ...b, cards: [...b.cards, card] } : b,
      ),
    });
    showSimNotice(
      `“${title.slice(0, 80)}” virou tarefa de hoje, ligada a ${goal.name} — está em Tarefas de hoje, na matriz e nos Quadros.`,
    );
  }

  /* cartão concluído nos Quadros vira conquista no feed de Juntos */
  function shareCardWin(card: BoardCard) {
    const s = stateRef.current;
    if (s.myPosts.some((p) => p.source === `card:${card.id}`)) {
      showSimNotice(`“${card.title}” já está nas Vitórias de hoje.`);
      return;
    }
    openShareDraft(card.title, "meditate");
  }
  return { publishWin, shareHabitWin, addPlanStepToRoutine, shareCardWin };
}
