/* Rotina: tarefa do dia (check conclui o cartão, fonte única), Foco do dia, editar/criar hábito e ícone, metas maiores com plano e etiquetas, exclusões com desfazer e resgatar missão. No real, cada ação grava na tabela da área dona (board_cards, daily_focuses, habits, big_goals) e emite o evento. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { freeModuleOpen, type SimState } from "./estado";
import { dailyFocusForDate, resolveDailyFocus, selectDailyFocusTarget, setDailyFocusDone } from "./foco-do-dia-regras";
import { resolveNewGoal, type NewHabitInput } from "./habitos-formulario";
import type { Habit, IconKey } from "./habitos-tipos";
import type { BigGoalInput } from "./metas-regras";
import type { BigGoal } from "./metas-tipos";
import { POINTS, WEEKLY_MISSIONS, type MissionId } from "./moedas";
import { firstOpenStageId } from "./quadros-regras";
import { applyGain, awardTaskCompletion } from "./recompensas";
import type { RefObject } from "react";

export interface CriarAcoesRotinaEntrada {
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  toggleHabit: (id: string) => void;
  showSimNotice: (text: string, force?: boolean) => void;
  openShareDraft: (title: string, icon: IconKey, habitId?: string | undefined) => void;
}

export function criarAcoesRotina({ stateRef, commit, toggleHabit, showSimNotice, openShareDraft }: CriarAcoesRotinaEntrada) {
  /* tarefa do dia: check conclui o cartão no quadro (fonte única),
     pontua e alimenta a missão de tarefas, uma vez por dia */
  function toggleTask(cardId: string) {
    const s = stateRef.current;
    const card = s.boards.flatMap((b) => b.cards).find((c) => c.id === cardId);
    if (!card) return;
    const completing = card.col !== "done";
    const next: SimState = {
      ...s,
      boards: s.boards.map((b) => ({
        ...b,
        cards: b.cards.map((c) =>
          c.id === cardId
            ? {
                ...c,
                col: completing ? "done" : firstOpenStageId(b),
                /* feita fica visível na inicial até o fim do dia;
                   reaberta volta para as abertas de hoje */
                doneDate: completing ? s.simDate : undefined,
                dueToday: completing ? c.dueToday : true,
              }
            : c,
        ),
      })),
    };
    commit(completing ? awardTaskCompletion(next, card) : next);
  }

  /* Foco do dia (20/12/2026): check da linha do Foco do dia no card inicial da Hoje e da
     ferramenta. Marcar sincroniza o item ligado — tarefa
     conclui, hábito marca hoje, meta só registra o foco feito
     sem concluir a meta maior. Desmarcar desfaz os dois lados. */
  function toggleDailyFocus() {
    const s = stateRef.current;
    /* Simples antes do baú do Foco do dia abrir: nada de
       marcar foco escondido (20/12/2026, à noite) */
    if (!freeModuleOpen(s, "foco")) return;
    const focus = dailyFocusForDate(s.dailyFocuses, s.simDate);
    if (!focus) return;
    const resolved = resolveDailyFocus(s, focus);
    const nextDone = !resolved.done;
    commit({
      ...s,
      dailyFocuses: setDailyFocusDone(s.dailyFocuses, s.simDate, nextDone),
    });
    if (focus.kind === "tarefa") {
      const card = stateRef.current.boards
        .flatMap((b) => b.cards)
        .find((c) => c.id === focus.targetId);
      if (card && (card.col === "done") !== nextDone) toggleTask(card.id);
    } else if (focus.kind === "habito") {
      const habit = stateRef.current.habits.find((h) => h.id === focus.targetId);
      if (habit && habit.doneToday !== nextDone) toggleHabit(habit.id);
    }
  }

  /* selecionar como Foco do dia pelo card/expandido de hábito
     ou tarefa (20/12/2026): só no modo card, nunca na lista
     simples. Tocar de novo no item que já é o foco tira o
     foco. Escolher outro depois de cumprir o anterior troca a
     linha da Hoje para o novo foco — o cumprido some da linha
     para não tirar atenção e continua riscado onde foi feito,
     em Hábitos ou Tarefas. */
  function selectDailyFocus(kind: "tarefa" | "habito", targetId: string) {
    const s = stateRef.current;
    /* Simples antes do baú abrir: o botãozinho já aparece
       bloqueado e abre a prévia; aqui é a segunda trava */
    if (!freeModuleOpen(s, "foco")) return;
    const result = selectDailyFocusTarget(s, s.dailyFocuses, s.simDate, kind, targetId);
    if (result.focuses === s.dailyFocuses) return;
    commit({ ...s, dailyFocuses: result.focuses });
    showSimNotice(
      result.selected
        ? `“${result.title}” virou o foco do dia. Ele fica dentro do card inicial da Hoje, e o assistente cobra no fim do dia se ainda não estiver feito.`
        : `Foco do dia tirado de “${result.title}”. Escolha outro quando quiser.`,
    );
  }

  /* Revisão do dia: foco cumprido vira vitória compartilhável
     no Juntos pelo fluxo existente — abre o editar da
     conquista já preenchido, nunca publica direto. Já
     compartilhado não duplica. */
  function shareDailyFocusWin() {
    const s = stateRef.current;
    const focus = dailyFocusForDate(s.dailyFocuses, s.simDate);
    if (!focus) return;
    const resolved = resolveDailyFocus(s, focus);
    if (!resolved.done) return;
    const alreadyShared = s.myPosts.some(
      (post) =>
        post.source === `habit:${focus.targetId}` ||
        post.source === `card:${focus.targetId}` ||
        post.title.toLowerCase() === resolved.title.toLowerCase(),
    );
    if (alreadyShared) {
      showSimNotice(`“${resolved.title}” já está nas Vitórias de hoje.`);
      return;
    }
    const habit =
      focus.kind === "habito" ? s.habits.find((h) => h.id === focus.targetId) : undefined;
    openShareDraft(resolved.title, habit?.icon ?? "meditate", habit?.id);
  }

  /* editar hábito na área de Hábitos: nome, meta ligada, ícone e
     vezes por semana, sem perder tracinhos nem marcação de hoje */
  function editHabit(habitId: string, input: NewHabitInput) {
    const s = stateRef.current;
    const resolved = resolveNewGoal(s.bigGoals, input, s.simDate);
    commit({
      ...s,
      labels: input.allLabels ?? s.labels,
      bigGoals: resolved.bigGoals,
      habits: s.habits.map((h) =>
        h.id === habitId
          ? {
              ...h,
              name: input.name.slice(0, 40),
              icon: input.icon,
              iconLabel: input.iconLabel,
              bigGoalId: resolved.goalId,
              meta: resolved.goalName
                ? `Meta maior: ${resolved.goalName}`
                : input.meta.trim()
                  ? `Combinado: ${input.meta.trim()}`
                  : `Combinado: ${input.weekTarget}x por semana`,
              weekTarget: input.weekTarget,
              labels: input.labels ?? h.labels,
            }
          : h,
      ),
    });
  }

  /* adicionar hábito direto da tela inicial, sem ir até a área Eu */
  function addHabitFromHome(input: NewHabitInput) {
    const s = stateRef.current;
    const resolved = resolveNewGoal(s.bigGoals, input, s.simDate);
    const habit: Habit = {
      id: `h-${Date.now()}`,
      name: input.name.slice(0, 40),
      icon: input.icon,
      iconLabel: input.iconLabel,
      bigGoalId: resolved.goalId,
      meta: resolved.goalName
        ? `Meta maior: ${resolved.goalName}`
        : input.meta.trim()
          ? `Combinado: ${input.meta.trim()}`
          : `Combinado: ${input.weekTarget}x por semana`,
      weekDone: 0,
      weekTarget: input.weekTarget,
      doneToday: false,
      chain: [],
      labels: input.labels,
    };
    commit({
      ...s,
      labels: input.allLabels ?? s.labels,
      bigGoals: resolved.bigGoals,
      habits: [...s.habits, habit],
      customHabitIcons:
        input.iconLabel &&
        !s.customHabitIcons.some((c) => c.toLowerCase() === input.iconLabel!.toLowerCase())
          ? [...s.customHabitIcons, input.iconLabel]
          : s.customHabitIcons,
    });
  }

  /* ícone criado pela pessoa no formulário: entra na lista na hora e
     fica salvo para uso futuro, mesmo se ela cancelar o hábito */
  function createCustomIcon(name: string) {
    const s = stateRef.current;
    if (s.customHabitIcons.some((c) => c.toLowerCase() === name.toLowerCase())) return;
    commit({ ...s, customHabitIcons: [...s.customHabitIcons, name] });
  }

  /* metas maiores: plano maior com nome, prazo e por quê; os hábitos
     marcados na criação já nascem ligados a ela */
  function saveBigGoal(input: BigGoalInput) {
    const s = stateRef.current;
    const goalId = input.id ?? `meta-maior-${Date.now()}`;
    const previous = s.bigGoals.find((g) => g.id === goalId);
    const goal: BigGoal = {
      id: goalId,
      name: input.name.slice(0, 60),
      deadline: input.deadline,
      why: input.why.slice(0, 200),
      labels: input.labels ?? previous?.labels,
      planKind: input.planKind ?? previous?.planKind,
      planIntro: input.planIntro ?? previous?.planIntro,
      plan: input.planTitles.map((title, i) => ({
        id: previous?.plan.find((p) => p.title === title)?.id ?? `${goalId}-passo-${i}-${Date.now()}`,
        title: title.slice(0, 160),
        done: previous?.plan.find((p) => p.title === title)?.done ?? false,
      })),
    };
    commit({
      ...s,
      labels: input.allLabels ?? s.labels,
      bigGoals: input.id
        ? s.bigGoals.map((g) => (g.id === goalId ? goal : g))
        : [...s.bigGoals, goal],
      habits: [
        ...s.habits.map((h) =>
          input.habitIds.includes(h.id)
            ? { ...h, bigGoalId: goalId, meta: `Meta maior: ${goal.name}` }
            : h.bigGoalId === goalId && input.id
              ? { ...h, bigGoalId: undefined, meta: `Combinado: ${h.weekTarget}x por semana` }
              : h,
        ),
        /* hábitos criados na hora já nascem ligados a esta meta */
        ...input.newHabits.map(
          (nh, i): Habit => ({
            id: `h-${Date.now()}-${i}`,
            name: nh.name.slice(0, 40),
            icon: "walk",
            bigGoalId: goalId,
            meta: `Meta maior: ${goal.name}`,
            weekDone: 0,
            weekTarget: nh.weekTarget,
            doneToday: false,
            chain: [],
          }),
        ),
      ],
    });
  }

  function toggleGoalPlanStep(goalId: string, stepId: string) {
    const s = stateRef.current;
    const goal = s.bigGoals.find((g) => g.id === goalId);
    const step = goal?.plan.find((st) => st.id === stepId);
    const markingDone = !!step && !step.done;
    const awardKey = `${goalId}:${stepId}`;
    const firstAward = markingDone && !s.goalStepsAwarded.includes(awardKey);
    let next: SimState = {
      ...s,
      goalStepsAwarded: firstAward
        ? [...s.goalStepsAwarded, awardKey]
        : s.goalStepsAwarded,
      bigGoals: s.bigGoals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              plan: g.plan.map((st) =>
                st.id === stepId ? { ...st, done: !st.done } : st,
              ),
            }
          : g,
      ),
    };
    if (firstAward) next = applyGain(next, POINTS.goalStep);
    commit(next);
  }

  function setGoalLabels(goalId: string, selected: string[], allLabels: string[]) {
    const s = stateRef.current;
    commit({
      ...s,
      labels: allLabels,
      bigGoals: s.bigGoals.map((g) =>
        g.id === goalId ? { ...g, labels: selected } : g,
      ),
    });
  }

  function setHabitLabels(habitId: string, selected: string[], allLabels: string[]) {
    const s = stateRef.current;
    commit({
      ...s,
      labels: allLabels,
      habits: s.habits.map((h) => (h.id === habitId ? { ...h, labels: selected } : h)),
    });
  }


  /* excluir hábito: sai da lista e das metas ligadas; os pontos já
     ganhos ficam, e o Desfazer aparece embaixo da tela */
  function deleteHabit(habitId: string) {
    const s = stateRef.current;
    const habit = s.habits.find((h) => h.id === habitId);
    commit({
      ...s,
      habits: s.habits.filter((h) => h.id !== habitId),
      publishedHabit:
        s.publishedHabit === habitId || s.publishedHabit === habit?.name
          ? null
          : s.publishedHabit,
    });
  }

  /* excluir tarefa/cartão onde ela é cadastrada (matriz,
     Quadros, página da meta — nunca na Hoje, que é só check):
     fonte única nos quadros, some de todos os lugares */
  function deleteTask(cardId: string) {
    const s = stateRef.current;
    commit({
      ...s,
      boards: s.boards.map((b) => ({
        ...b,
        cards: b.cards.filter((c) => c.id !== cardId),
      })),
    });
  }

  /* excluir um passo do plano da meta, na página detalhada dela */
  function deletePlanStep(goalId: string, stepId: string) {
    const s = stateRef.current;
    commit({
      ...s,
      goalStepsAwarded: s.goalStepsAwarded.filter(
        (key) => key !== `${goalId}:${stepId}`,
      ),
      bigGoals: s.bigGoals.map((g) =>
        g.id === goalId
          ? { ...g, plan: g.plan.filter((st) => st.id !== stepId) }
          : g,
      ),
    });
  }

  /* excluir a conversa privada inteira com uma pessoa */
  function deletePrivateConversation(personId: string) {
    const s = stateRef.current;
    commit({
      ...s,
      privateMessages: s.privateMessages.filter((m) => m.personId !== personId),
    });
  }

  function deleteBigGoal(goalId: string) {
    const s = stateRef.current;
    commit({
      ...s,
      bigGoals: s.bigGoals.filter((g) => g.id !== goalId),
      habits: s.habits.map((h) => (h.bigGoalId === goalId ? { ...h, bigGoalId: undefined } : h)),
      boards: s.boards.map((b) => ({
        ...b,
        cards: b.cards.map((c) => (c.bigGoalId === goalId ? { ...c, bigGoalId: undefined } : c)),
      })),
    });
  }

  function linkTaskToGoal(cardId: string, goalId: string | null) {
    const s = stateRef.current;
    commit({
      ...s,
      boards: s.boards.map((b) => ({
        ...b,
        cards: b.cards.map((c) =>
          c.id === cardId ? { ...c, bigGoalId: goalId ?? undefined } : c,
        ),
      })),
    });
  }

  function linkHabitToGoal(habitId: string, goalId: string | null) {
    const s = stateRef.current;
    const goal = goalId ? s.bigGoals.find((g) => g.id === goalId) : undefined;
    commit({
      ...s,
      habits: s.habits.map((h) =>
        h.id === habitId
          ? goal
            ? { ...h, bigGoalId: goal.id, meta: `Meta maior: ${goal.name}` }
            : { ...h, bigGoalId: undefined, meta: `Combinado: ${h.weekTarget}x por semana` }
          : h,
      ),
    });
  }

  function claimMission(id: MissionId) {
    const mission = WEEKLY_MISSIONS.find((m) => m.id === id);
    if (!mission) return;
    const s = stateRef.current;
    if (s.missions.claimed.includes(id)) return;
    if ((s.missions.progress[id] ?? 0) < mission.target) return;
    commit(
      applyGain(
        { ...s, missions: { ...s.missions, claimed: [...s.missions.claimed, id] } },
        mission.bonus,
        "bonus",
      ),
    );
  }
  return { toggleTask, toggleDailyFocus, selectDailyFocus, shareDailyFocusWin, editHabit, addHabitFromHome, createCustomIcon, saveBigGoal, toggleGoalPlanStep, setGoalLabels, setHabitLabels, deleteHabit, deleteTask, deletePlanStep, deletePrivateConversation, deleteBigGoal, linkTaskToGoal, linkHabitToGoal, claimMission };
}
