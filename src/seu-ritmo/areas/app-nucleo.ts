/* Núcleo do dia: commit (todo ganho passa por aqui, com aviso de pontos e resgates automáticos de missão/passe/desafio/baú), fechar o dia, sincronizar dia com hábitos e marcar/desmarcar hábito creditando meta ligada. No aplicativo real, commit vira o serviço de eventos: a área emite o fato e recompensas, missões e corrente escutam, sem escrever na tabela da outra. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { syncAssistantConversations, type AssistantMessage } from "./assistente-tipos";
import { communityAuthor } from "./comunidades-formulario";
import { grantChestFreeze } from "./congelamentos";
import { claimableChallenges } from "./desafios-regras";
import { isSimpleMode, type SimState } from "./estado";
import { leveledUpName } from "./gamificacao";
import { DAILY_POINT_CAPS, PASS_STEPS, POINTS, STREAK_MILESTONE_BONUS, WEEKLY_MISSIONS } from "./moedas";
import { COMPLIMENT_TYPES } from "./pessoas-reconhecimento";
import { applyGain, awardedTodayCount, bumpMission, unopenedChests } from "./recompensas";
import { BADGE_TIERS, myBadges } from "./selos";
import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";

export interface UseNucleoAppEntrada {
  focusTotalSilencingNow: () => boolean;
  stateRef: RefObject<SimState>;
  showSimNotice: (text: string, force?: boolean) => void;
  assistantOpen: boolean;
  undoTimerRef: RefObject<ReturnType<typeof setTimeout> | null>;
  setUndoToast: Dispatch<SetStateAction<{ label: string; snapshot: SimState; } | null>>;
  setState: Dispatch<SetStateAction<SimState>>;
  setCelebrating: Dispatch<SetStateAction<boolean>>;
}

export function useNucleoApp({ focusTotalSilencingNow, stateRef, showSimNotice, assistantOpen, undoTimerRef, setUndoToast, setState, setCelebrating }: UseNucleoAppEntrada) {
  /* pontos: todo ganho passa por commit, que mostra o "+X pontos" e,
     ao cruzar um marco, celebra a planta crescendo */
  const [gainToast, setGainToast] = useState<{ amount: number; leveledTo: string | null } | null>(null);
  const [closeGain, setCloseGain] = useState<{ amount: number; leveledTo: string | null } | null>(null);
  const suppressToastRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showGainToast(amount: number, leveledTo: string | null) {
    /* foco total automático: aviso de pontos não interrompe o ciclo */
    if (focusTotalSilencingNow()) return;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setGainToast({ amount, leveledTo });
    toastTimerRef.current = setTimeout(() => setGainToast(null), leveledTo ? 4500 : 2600);
  }

  /* resgates automáticos: missão pronta, degrau do passe, desafio
     cumprido e baú desbloqueado creditam sozinhos, com aviso —
     sem botão de resgatar para a pessoa caçar */
  function autoClaimRewards(base: SimState): { next: SimState; notes: string[] } {
    let next = base;
    const notes: string[] = [];
    for (const mission of WEEKLY_MISSIONS) {
      if (
        !next.missions.claimed.includes(mission.id) &&
        (next.missions.progress[mission.id] ?? 0) >= mission.target
      ) {
        next = applyGain(
          {
            ...next,
            missions: { ...next.missions, claimed: [...next.missions.claimed, mission.id] },
          },
          mission.bonus,
          "bonus",
        );
        notes.push(`Missão cumprida: “${mission.title}” (+${mission.bonus} pontos, já creditados).`);
      }
    }
    for (const step of PASS_STEPS) {
      if (
        !(next.passClaimed ?? []).includes(step.points) &&
        (next.passPoints ?? next.monthPoints ?? 0) >= step.points
      ) {
        next = applyGain(
          { ...next, passClaimed: [...(next.passClaimed ?? []), step.points] },
          step.bonus,
          "bonus",
        );
        notes.push(`Passe do mês: degrau de ${step.points} pontos (+${step.bonus}, já creditados).`);
      }
    }
    for (const challenge of claimableChallenges(next)) {
      next = applyGain(
        {
          ...next,
          missions: bumpMission(next, "challenge"),
          challenges: next.challenges.map((c) =>
            c.id === challenge.id
              ? {
                  ...c,
                  participants: c.participants.map((part) =>
                    part.id === "me" ? { ...part, rewarded: true } : part,
                  ),
                }
              : c,
          ),
        },
        challenge.bonus,
        "bonus",
      );
      notes.push(`Desafio cumprido: “${challenge.title}” (+${challenge.bonus} pontos, já creditados).`);
    }
    for (const chest of unopenedChests(next)) {
      /* abrir baú guarda +1 congelamento extra, que não vence
         no fim do mês (régua em areas/congelamentos.tsx) */
      next = grantChestFreeze({
        ...next,
        openedChests: [...next.openedChests, chest.id],
        openedRewards: next.openedRewards.some((r) => r.id === chest.id)
          ? next.openedRewards
          : [...next.openedRewards, chest],
      });
      notes.push(
        `Baú aberto sozinho: ${chest.milestone}. Sua recompensa “${chest.reward.title}” está guardada em Minhas recompensas, na evolução, e +1 congelamento ficou guardado para proteger sua chama (veja na página da chama).`,
      );
    }
    return { next, notes };
  }

  const undoCreatedRef = useRef(0);
  /* dinheiro ou apagar por voz: guarda o comando e só executa
     depois do "confirmo" — com desfazer depois de feito */
  const pendingVoiceConfirmRef = useRef<string | null>(null);

  function commit(nextInput: SimState) {
    const prev = stateRef.current;
    /* no Simples, bônus de missão/passe/desafio/baú não resgata nem
       avisa: o progresso fica guardado e credita ao entrar no
       Completo, quando o resgate automático volta a rodar */
    const claimed = isSimpleMode(nextInput)
      ? { next: nextInput, notes: [] as string[] }
      : autoClaimRewards(nextInput);
    let next = claimed.next;
    if (claimed.notes.length > 0) {
      const notes = claimed.notes;
      window.setTimeout(() => showSimNotice(notes.join(" ")), 60);
    }
    const events: {
      key: string;
      text: string;
      targetTab?: string;
      targetProfile?: boolean;
      targetCommunityId?: string;
      targetTopicId?: string;
    }[] = [];
    for (const type of COMPLIMENT_TYPES) {
      const before = prev.myComplimentsReceived[type.key] ?? 0;
      const after = next.myComplimentsReceived[type.key] ?? 0;
      if (after > before) {
        events.push({
          key: `elogio-recebido:${next.simDate}:${type.key}:${after}`,
          text: `Você recebeu um elogio: “${type.label}”. Já são ${after} nesse tipo — ele aparece no seu perfil público.`,
          targetProfile: true,
        });
      }
    }
    const prevBadges = myBadges(prev);
    for (const badge of isSimpleMode(next) ? [] : myBadges(next)) {
      const before = prevBadges.find((b) => b.id === badge.id);
      if (before && badge.tier > before.tier && badge.tier > 0) {
        events.push({
          key: `selo-novo:${badge.id}:${badge.tier}`,
          text: `Selo novo: ${badge.label} ${BADGE_TIERS[badge.tier].label}! ${badge.value} ${badge.unit}. Ele já está no seu perfil e na área de selos da área Eu.`,
          targetProfile: true,
        });
      }
    }
    const prevCommentIds = new Set(
      prev.communities.flatMap((c) =>
        c.topics.flatMap((t) => t.comments.map((comment) => comment.id)),
      ),
    );
    const prevTopicIds = new Set(
      prev.communities.flatMap((c) => c.topics.map((t) => t.id)),
    );
    for (const community of next.communities) {
      for (const topic of community.topics) {
        if (!prevTopicIds.has(topic.id) && topic.authorId !== "me") {
          const author = communityAuthor(next, topic.authorId);
          events.push({
            key: `movimento-topico:${topic.id}`,
            text: `Movimento nas comunidades: ${author.name.split(" ")[0]} abriu o tópico “${topic.title}” em ${community.name}.`,
            targetTab: "comunidades",
            targetCommunityId: community.id,
            targetTopicId: topic.id,
          });
        }
        for (const comment of topic.comments) {
          if (!prevCommentIds.has(comment.id) && comment.authorId !== "me") {
            const author = communityAuthor(next, comment.authorId);
            events.push({
              key: `movimento-comentario:${comment.id}`,
              text: `Movimento nas comunidades: ${author.name.split(" ")[0]} comentou em “${topic.title}”, na comunidade ${community.name}: “${comment.text}”`,
              targetTab: "comunidades",
              targetCommunityId: community.id,
              targetTopicId: topic.id,
            });
          }
        }
      }
    }
    const freshEvents = events.filter(
      (event) => !next.assistantDeliveredKeys.includes(event.key),
    );
    if (freshEvents.length > 0) {
      next = {
        ...next,
        assistantMessages: [
          ...next.assistantMessages,
          ...freshEvents.map(
            (event): AssistantMessage => ({
              id: `msg-${event.key}`,
              from: "jarvis",
              text: event.text,
              date: next.simDate,
              read: assistantOpen,
              targetTab: event.targetTab,
              targetProfile: event.targetProfile,
              targetCommunityId: event.targetCommunityId,
              targetTopicId: event.targetTopicId,
            }),
          ),
        ].slice(-100),
        assistantDeliveredKeys: [
          ...next.assistantDeliveredKeys,
          ...freshEvents.map((event) => event.key),
        ].slice(-80),
      };
    }
    /* desfazer: se algo sumiu (exclusão) ou o dia virou, oferece
       voltar ao retrato anterior por alguns segundos */
    const countOf = (s: SimState) => ({
      cards: s.boards.reduce((n, b) => n + b.cards.length, 0),
      boards: s.boards.length,
      habits: s.habits.length,
      goals: s.bigGoals.length,
      finances: s.finances.length,
      communities: s.communities.length,
      topics: s.communities.reduce((n, c) => n + c.topics.length, 0),
      comments: s.communities.reduce(
        (n, c) => n + c.topics.reduce((m, t) => m + t.comments.length, 0),
        0,
      ),
      activities: s.activities.length,
      testimonials: s.myTestimonials.length,
      friends: s.friends.length,
      challenges: s.challenges.length,
    });
    const before = countOf(prev);
    const after = countOf(next);
    const removedLabel =
      after.cards < before.cards
        ? "Tarefa excluída."
        : after.boards < before.boards
          ? "Quadro excluído."
          : after.habits < before.habits
            ? "Hábito excluído."
            : after.goals < before.goals
              ? "Meta excluída."
              : after.finances < before.finances
                ? "Lançamento excluído."
                : after.topics < before.topics
                  ? "Tópico excluído."
                  : after.communities < before.communities
                    ? "Comunidade excluída."
                    : after.comments < before.comments
                      ? "Comentário excluído."
                      : after.activities < before.activities
                        ? "Atividade excluída."
                        : after.testimonials < before.testimonials
                          ? "Depoimento excluído."
                          : after.friends < before.friends
                            ? "Pessoa removida."
                            : after.challenges < before.challenges
                              ? "Desafio excluído."
                            : next.simDate !== prev.simDate
                              ? "Um novo dia começou."
                              : after.finances > before.finances
                                ? "Lançamento registrado."
                                : null;
    if (removedLabel) {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      undoCreatedRef.current = Date.now();
      setUndoToast({ label: removedLabel, snapshot: prev });
      undoTimerRef.current = setTimeout(() => setUndoToast(null), 10000);
    } else if (Date.now() - undoCreatedRef.current > 800) {
      /* a pessoa já fez outra coisa depois da exclusão: voltar ao
         retrato apagaria esse trabalho — o desfazer se aposenta */
      setUndoToast((current) => (current ? null : current));
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }
    /* conversa do assistente: o espelho da aberta entra na lista
       de conversas salvas aqui, uma vez só, para nenhuma escrita
       apagar conversa anterior */
    next = syncAssistantConversations(next);
    stateRef.current = next;
    setState(next);
    const diff = next.points - prev.points;
    if (
      diff > 0 &&
      !isSimpleMode(next) &&
      !suppressToastRef.current &&
      claimed.notes.length === 0
    ) {
      showGainToast(diff, leveledUpName(prev.points, next.points));
    }
  }

  /* bônus que já estava pronto ao abrir credita sozinho também,
     sem esperar o primeiro toque nem mostrar "presente para retirar" */
  const autoClaimOnLoadRef = useRef(false);
  useEffect(() => {
    if (autoClaimOnLoadRef.current) return;
    autoClaimOnLoadRef.current = true;
    if (
      !isSimpleMode(stateRef.current) &&
      autoClaimRewards(stateRef.current).notes.length > 0
    ) {
      commit(stateRef.current);
    }
    // só na abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function closeDay(next: SimState, prevPoints: number = stateRef.current.points): SimState {
    /* bônus, corrente, missão e festa acontecem uma vez por dia:
       desmarcar e remarcar só reacende o indicador, sem repetir */
    if (next.closeRewardDate === next.simDate) {
      const relit = { ...next, todayClosed: true };
      commit(relit);
      return relit;
    }
    const newStreak = next.streak + 1;
    const closed = applyGain(
      {
        ...next,
        todayClosed: true,
        closeRewardDate: next.simDate,
        streak: newStreak,
        missions: bumpMission(next, "close"),
      },
      POINTS.closeDay + (STREAK_MILESTONE_BONUS[newStreak] ?? 0),
    );
    setCloseGain({
      amount: closed.points - prevPoints,
      leveledTo: leveledUpName(prevPoints, closed.points),
    });
    suppressToastRef.current = true;
    commit(closed);
    suppressToastRef.current = false;
    /* no Simples, fechar o dia só acende a chama: sem celebração
       com pontos/planta e sem empurrar a revisão */
    if (!isSimpleMode(closed)) {
      if (closed.settings.celebrations) setCelebrating(true);
      else showGainToast(closed.points - prevPoints, leveledUpName(prevPoints, closed.points));
    }
    return closed;
  }

  /* "Corrente mantida hoje" não é botão: é indicador automático das
     tarefas. Cumprir a meta do dia acende (fecha o dia, com pontos e
     celebração na primeira vez); desmarcar e cair abaixo da meta apaga
     sozinho, sem tirar pontos já ganhos. */
  function syncDayWithHabits(next: SimState, prevPoints: number): SimState {
    const count = next.habits.filter((h) => h.doneToday).length;
    if (!next.todayClosed && count >= next.goalTarget) return closeDay(next, prevPoints);
    if (next.todayClosed && count < next.goalTarget) {
      const reopened = { ...next, todayClosed: false };
      commit(reopened);
      return reopened;
    }
    commit(next);
    return next;
  }

  /* marca um hábito como feito hoje (um toque, voz ou compartilhar):
     soma na semana e pontua só na primeira vez do dia */
  function markHabitDone(base: SimState, habitId: string): SimState {
    const habit = base.habits.find((h) => h.id === habitId);
    if (!habit || habit.doneToday) return base;
    /* hábito ligado a uma meta maior avança um check do plano
       dela: um placar só, sem a meta ficar em 0% com o hábito
       andando. Sem ponto extra — o hábito já pontuou. Só no
       plano progressivo (marcos): no ritual diário e no plano
       simples, marcar o hábito é o que conta o dia, sem
       consumir passo do plano a cada dia (decisão de
       19/12/2026) */
    const linkedGoal = habit.bigGoalId
      ? base.bigGoals.find(
          (g) =>
            g.id === habit.bigGoalId &&
            (g.planKind === undefined || g.planKind === "progressivo"),
        )
      : undefined;
    const nextStep = linkedGoal?.plan.find((step) => !step.done);
    const bigGoals =
      linkedGoal && nextStep
        ? base.bigGoals.map((g) =>
            g.id === linkedGoal.id
              ? {
                  ...g,
                  plan: g.plan.map((step) =>
                    step.id === nextStep.id
                      ? {
                          ...step,
                          done: true,
                          viaHabitId: habitId,
                          viaHabitDate: base.simDate,
                        }
                      : step,
                  ),
                }
              : g,
          )
        : base.bigGoals;
    const key = `habit:${habitId}`;
    const awarded = base.habitAwarded.includes(key);
    const withinCap = awardedTodayCount(base, "habit:") < DAILY_POINT_CAPS.habit;
    const now = new Date();
    return applyGain(
      {
        ...base,
        checkInTimes: [
          ...(base.checkInTimes ?? []),
          now.getHours() * 60 + now.getMinutes(),
        ].slice(-30),
        habits: base.habits.map((h) =>
          h.id === habitId ? { ...h, doneToday: true, weekDone: h.weekDone + 1 } : h,
        ),
        bigGoals,
        habitAwarded: awarded ? base.habitAwarded : [...base.habitAwarded, key],
      },
      awarded || !withinCap ? 0 : POINTS.habit,
    );
  }

  function toggleHabit(id: string) {
    const s = stateRef.current;
    const target = s.habits.find((h) => h.id === id);
    if (!target) return;
    if (target.doneToday) {
      const next = {
        ...s,
        habits: s.habits.map((h) =>
          h.id === id
            ? { ...h, doneToday: false, weekDone: Math.max(0, h.weekDone - 1) }
            : h,
        ),
        /* desfaz só o check que este hábito deu hoje na meta ligada */
        bigGoals: s.bigGoals.map((g) => ({
          ...g,
          plan: g.plan.map((step) =>
            step.viaHabitId === id && step.viaHabitDate === s.simDate
              ? { ...step, done: false, viaHabitId: undefined, viaHabitDate: undefined }
              : step,
          ),
        })),
      };
      syncDayWithHabits(next, s.points);
      return;
    }
    syncDayWithHabits(markHabitDone(s, id), s.points);
  }
  return { gainToast, setGainToast, closeGain, setCloseGain, showGainToast, pendingVoiceConfirmRef, commit, closeDay, syncDayWithHabits, markHabitDone, toggleHabit };
}
