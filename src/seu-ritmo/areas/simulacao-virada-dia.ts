/* SIMULAÇÃO: o tempo passa — virada de dia/semana, movimento social calmo, desafios avançando, proteção da corrente com pergunta na manhã seguinte e ranking/passe recomeçando. Sai na exportação; no real, a virada é o relógio do servidor na data da pessoa. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { consumeStreakFreeze, freezesAvailableInMonth, freezesBreakdownLabel, streakFreezesLeft } from "./congelamentos";
import { challengeProgress, daysBetweenKeys } from "./desafios-regras";
import type { SimState } from "./estado";
import { generateRecurringEntries } from "./financas-regras";
import { addDaysKey, isMondayKey, simulationDateLabel } from "./formatacao";
import type { WeekTickState } from "./habitos-tipos";
import { COMPLIMENT_TYPES } from "./pessoas-reconhecimento";
import { communityFollowUpText } from "./simulacao-interacao";
import type { RefObject } from "react";

export interface CriarAcoesViradaDiaEntrada {
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  showSimNotice: (text: string, force?: boolean) => void;
}

export function criarAcoesViradaDia({ stateRef, commit, showSimNotice }: CriarAcoesViradaDiaEntrada) {
  /* virada de dia: hábitos liberam, feed de hoje limpa, incentivos
     resetam; se cair numa segunda, a semana fecha (tracinhos entram na
     corrente, weekDone zera e as missões resetam com bônus de novo) */
  function rolloverDay(
    base: SimState,
    targetDate: string,
  ): {
    next: SimState;
    weekClosed: boolean;
    freezePending: { missedDate: string; streakAtRisk: number } | null;
    receivedCompliment: { from: string; label: string } | null;
  } {
    const weekClosed = isMondayKey(targetDate);
    /* movimento social da virada, calmo e com contexto (regra
       de 19/12/2026, em areas/simulacao-interacao.ts): nada
       chega do nada. Elogio só se o dia anterior fechou — é
       reação à conquista da pessoa, contando para o selo de
       quem mais recebe elogio. Com a simulação desligada,
       ninguém interage sozinho, nem na virada */
    const liveOn = base.settings.liveSimulation !== false;
    const dayNumber = Math.floor(new Date(`${targetDate}T12:00:00`).getTime() / 86400000);
    const complimentType =
      liveOn && base.todayClosed
        ? (COMPLIMENT_TYPES[Math.abs(dayNumber) % COMPLIMENT_TYPES.length] ??
          COMPLIMENT_TYPES[0])
        : undefined;
    const closeFriends = base.friends.filter((f) => f.close);
    const complimentPool = closeFriends.length > 0 ? closeFriends : base.friends;
    const complimentFrom =
      complimentPool[Math.abs(dayNumber) % Math.max(1, complimentPool.length)];
    const receivedCompliment =
      complimentType && complimentFrom
        ? {
            from: complimentFrom.name.split(" ")[0] ?? complimentFrom.name,
            label: complimentType.label,
          }
        : null;
    /* comentário em comunidade só onde a pessoa participou:
       tópico que ela abriu ou comentou, em comunidade da qual
       ela é membro, respondendo ao assunto e ao comentário
       dela — uma vez por participação, sem repetir a cada
       virada de dia no mesmo tópico */
    const participatedTopics = liveOn
      ? base.communities
          .filter((c) => c.memberIds.includes("me"))
          .flatMap((community) =>
            community.topics
              .filter((topic) => {
                const myLastCommentIndex = topic.comments
                  .map((comment) => comment.authorId)
                  .lastIndexOf("me");
                const participated =
                  topic.authorId === "me" || myLastCommentIndex >= 0;
                if (!participated) return false;
                const alreadyAnswered = topic.comments
                  .slice(myLastCommentIndex + 1)
                  .some((comment) => comment.id.startsWith("mov-"));
                return !alreadyAnswered;
              })
              .map((topic) => ({ community, topic })),
          )
      : [];
    const movementPick =
      participatedTopics[
        Math.abs(dayNumber) % Math.max(1, participatedTopics.length)
      ];
    const movementCommunity = movementPick?.community;
    const movementTopic = movementPick?.topic;
    const myLastComment = movementTopic
      ? [...movementTopic.comments]
          .reverse()
          .find((comment) => comment.authorId === "me")?.text
      : undefined;
    const movementAuthors = movementCommunity
      ? movementCommunity.memberIds.filter((id) => id !== "me")
      : [];
    const movementAuthor =
      movementAuthors[Math.abs(dayNumber + 1) % Math.max(1, movementAuthors.length)];
    const movementCommentId = movementCommunity
      ? `mov-${targetDate}-${movementCommunity.id}`
      : null;
    const communitiesWithMovement =
      movementCommunity && movementTopic && movementAuthor && movementCommentId &&
      !movementTopic.comments.some((comment) => comment.id === movementCommentId)
        ? base.communities.map((c) =>
            c.id !== movementCommunity.id
              ? c
              : {
                  ...c,
                  topics: [
                    ...c.topics
                      .filter((t) => t.id === movementTopic.id)
                      .map((t) => ({
                        ...t,
                        comments: [
                          ...t.comments,
                          {
                            id: movementCommentId,
                            authorId: movementAuthor,
                            text: communityFollowUpText({
                              topicTitle: movementTopic.title,
                              myLastComment,
                              turn: Math.abs(dayNumber),
                            }),
                            whenLabel: "hoje",
                            likes: 0,
                          },
                        ],
                      })),
                    ...c.topics.filter((t) => t.id !== movementTopic.id),
                  ],
                },
          )
        : base.communities;
    /* desafios entre amigos: na virada do dia, cada amigo avança na
       própria meta (com um dia de descanso rodando, para não ser
       robô); quem cumpre ganha o bônus na hora. Na virada da semana
       o desafio fecha, meu progresso fica gravado como retrato e o
       bônus continua resgatável no Juntos. */
    const friendChallengeBonus = new Map<string, number>();
    const daysJumped = Math.max(1, daysBetweenKeys(base.simDate, targetDate));
    const challengesNext = base.challenges.map((challenge) => {
      if (challenge.closed) return challenge;
      /* desafio de tempo e atividade fecha na data final dele (não
         na virada da semana); o de hábito fecha na segunda */
      const expired =
        challenge.kind === "tempo-atividade"
          ? !!challenge.endDate && targetDate > challenge.endDate
          : weekClosed;
      if (expired) {
        /* credita os dias decorridos até o fim, inclusive o dia
           final: sem isso, relâmpago e meta curta nunca fechavam
           para os amigos */
        const lastDay =
          challenge.kind === "tempo-atividade" && challenge.endDate
            ? challenge.endDate
            : addDaysKey(targetDate, -1);
        const creditDays = Math.max(
          1,
          Math.min(daysJumped, daysBetweenKeys(base.simDate, lastDay) + 1),
        );
        const totalDays =
          challenge.kind === "tempo-atividade" &&
          challenge.startDate &&
          challenge.endDate
            ? Math.max(1, daysBetweenKeys(challenge.startDate, challenge.endDate) + 1)
            : 7;
        return {
          ...challenge,
          closed: true,
          participants: challenge.participants.map((p) => {
            const progress = challengeProgress(base, p, challenge);
            if (p.id === "me" || progress.completed) {
              return { ...p, done: Math.min(progress.done, progress.target) };
            }
            const restDay =
              (Math.abs(dayNumber) +
                [...p.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) %
                4 ===
              0;
            const step =
              challenge.kind === "tempo-atividade"
                ? Math.max(1, Math.ceil(p.target / totalDays)) * creditDays
                : creditDays;
            const done = Math.min(
              p.target,
              p.done + (restDay && creditDays === 1 ? 0 : step),
            );
            const completedNow = done >= p.target && !p.rewarded;
            if (completedNow) {
              friendChallengeBonus.set(
                p.id,
                (friendChallengeBonus.get(p.id) ?? 0) + challenge.bonus,
              );
            }
            return { ...p, done, rewarded: p.rewarded || completedNow };
          }),
        };
      }
      return {
        ...challenge,
        participants: challenge.participants.map((p) => {
          if (p.id === "me" || p.done >= p.target) return p;
          const restDay =
            (Math.abs(dayNumber) +
              [...p.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) %
              4 ===
            0;
          if (restDay && daysJumped === 1) return p;
          /* amigo avança no ritmo do desafio: meta dividida pelos
             dias do período, vezes os dias que a simulação pulou */
          const totalDays =
            challenge.kind === "tempo-atividade" &&
            challenge.startDate &&
            challenge.endDate
              ? Math.max(1, daysBetweenKeys(challenge.startDate, challenge.endDate) + 1)
              : 7;
          const step =
            challenge.kind === "tempo-atividade"
              ? Math.max(1, Math.ceil(p.target / totalDays)) * daysJumped
              : 1;
          const done = Math.min(p.target, p.done + step);
          const completedNow = done >= p.target && !p.rewarded;
          if (completedNow) {
            friendChallengeBonus.set(
              p.id,
              (friendChallengeBonus.get(p.id) ?? 0) + challenge.bonus,
            );
          }
          return { ...p, done, rewarded: p.rewarded || completedNow };
        }),
      };
    });
    const monthChanged = targetDate.slice(0, 7) !== base.simDate.slice(0, 7);
    /* proteção da corrente: faltou um dia, NADA é gasto sozinho.
       A virada só registra a decisão pendente e a manhã seguinte
       pergunta "você falhou ontem, quer usar um congelamento?",
       mostrando quantos restam; a sequência fica em suspenso até
       a pessoa responder. Sem congelamento restante, ou em pulo
       de vários dias, não há pergunta e a corrente recomeça. */
    const freezeMonth = targetDate.slice(0, 7);
    const freezesUsedThisMonth =
      base.streakFreezeMonth === freezeMonth ? (base.streakFreezesUsed ?? 0) : 0;
    const freezePending =
      !base.todayClosed &&
      base.streak > 0 &&
      daysJumped === 1 &&
      freezesAvailableInMonth(base, freezeMonth) > 0
        ? { missedDate: base.simDate, streakAtRisk: base.streak }
        : null;
    const habits = base.habits.map((h) =>
      weekClosed
        ? {
            ...h,
            doneToday: false,
            weekDone: 0,
            chain: [...h.chain, (h.weekDone >= h.weekTarget ? "done" : "broken") as WeekTickState],
          }
        : { ...h, doneToday: false },
    );
    return {
      weekClosed,
      freezePending,
      receivedCompliment,
      next: {
        ...base,
        simDate: targetDate,
        habits,
        todayClosed: false,
        closeRewardDate: null,
        habitAwarded: [],
        /* com decisão pendente a sequência espera a resposta;
           sem pergunta (dia cumprido ou sem congelamento) vale o
           de sempre: cumprido mantém, falhado recomeça */
        streak: base.todayClosed || freezePending ? base.streak : 0,
        streakFreezeMonth: freezeMonth,
        streakFreezesUsed: freezesUsedThisMonth,
        streakFrozenDate: base.streakFrozenDate ?? null,
        streakFreezePending: freezePending,
        friends: base.friends.map((f) => {
          /* a turma também faz o dia dela: pontos na virada, no
             ritmo de cada um (constância rende mais), para a liga
             se mexer e a perseguição ser de verdade */
          const hash = [...f.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          const daily =
            f.doneToday === false
              ? 4 + ((Math.abs(dayNumber) + hash) % 7)
              : 14 + Math.min(14, Math.floor(f.streak / 2)) + ((Math.abs(dayNumber) + hash) % 9);
          const gain = daily * daysJumped + (friendChallengeBonus.get(f.id) ?? 0);
          return {
            ...f,
            cheered: false,
            cheerMessage: null,
            myComments: [],
            /* pedido de conexão pendente: aceito na virada do dia,
               virando conexão de amizade; a estrelinha de amigo
               próximo é marcação posterior, feita pela pessoa */
            connected: f.connected || f.close || f.connectionRequested === true,
            connectionRequested: false,
            points: f.points + gain,
            weekPoints: weekClosed ? gain : (f.weekPoints ?? 0) + gain,
            monthPoints: monthChanged ? gain : (f.monthPoints ?? 0) + gain,
          };
        }),
        challenges: challengesNext,
        /* ranking da semana e passe do mês recomeçam nas viradas */
        weekPoints: weekClosed ? 0 : (base.weekPoints ?? 0),
        monthPoints: monthChanged ? 0 : (base.monthPoints ?? 0),
        passPoints: monthChanged ? 0 : (base.passPoints ?? base.monthPoints ?? 0),
        passClaimed: monthChanged ? [] : (base.passClaimed ?? []),
        passMonth: targetDate.slice(0, 7),
        finances: generateRecurringEntries(base.finances, base.simDate, targetDate),
        boards: base.boards.map((b) => ({
          ...b,
          cards: b.cards.map((c) => {
            /* feita ontem: sai da tela inicial no dia seguinte
               (continua concluída nos Quadros). Não feita: continua
               aparecendo na inicial até ser feita. */
            if (c.col === "done") return { ...c, dueToday: false };
            /* tarefa remarcada volta para Tarefas de hoje quando o dia chega */
            if (
              (c.scheduledDate && c.scheduledDate <= targetDate) ||
              (c.fatalDeadline && c.fatalDeadline <= targetDate)
            ) {
              return { ...c, dueToday: true };
            }
            return c;
          }),
        })),
        myPosts: [],
        publishedHabit: null,
        /* novo dia, avisos do assistente pessoal liberados de novo, um por tipo */
        noticeDismissedDate: null,
        noticeDismissedKeys: [],
        missions: weekClosed
          ? { progress: { cheer: 0, compliment: 0, close: 0, task: 0, focus: 0, review: 0, challenge: 0 }, claimed: [] }
          : base.missions,
        myComplimentsReceived: complimentType
          ? {
              ...base.myComplimentsReceived,
              [complimentType.key]:
                (base.myComplimentsReceived[complimentType.key] ?? 0) + 1,
            }
          : base.myComplimentsReceived,
        communities: communitiesWithMovement,
      },
    };
  }

  function advanceDay() {
    const s = stateRef.current;
    const target = addDaysKey(s.simDate, 1);
    const { next, weekClosed, freezePending, receivedCompliment } = rolloverDay(s, target);
    commit(next);
    /* com pergunta de congelamento na tela, ela é o aviso: o
       balãozinho atrás dela só expiraria sem ser lido. A
       confirmação vem depois da resposta, em decideStreakFreeze */
    if (freezePending) return;
    const complimentNote = receivedCompliment
      ? ` ${receivedCompliment.from} elogiou você: “${receivedCompliment.label}”.`
      : "";
    showSimNotice(
      (weekClosed
        ? `Nova semana (${simulationDateLabel(target)}): os tracinhos da semana fecharam, as missões resetaram e os bônus estão disponíveis de novo.`
        : `Novo dia (${simulationDateLabel(target)}): hábitos liberados para marcar de novo${s.todayClosed ? ", corrente mantida" : s.streak > 0 ? " — ontem não fechou e não restam congelamentos, então a corrente recomeça, sem culpa" : " — a corrente recomeça, sem culpa"}.`) +
        complimentNote,
    );
  }

  /* resposta à pergunta da manhã seguinte: usar gasta um
     congelamento e mantém os dias seguidos; não usar zera a
     sequência e guarda os congelamentos para outra falha.
     Planta, pontos e selos não mexem em nenhum dos dois. */
  function decideStreakFreeze(use: boolean) {
    const s = stateRef.current;
    const pending = s.streakFreezePending;
    if (!pending) return;
    const left = streakFreezesLeft(s);
    if (use && left > 0) {
      /* gasta primeiro o do mês, para preservar o guardado de
         baú (régua em areas/congelamentos.tsx) */
      const after = consumeStreakFreeze(s, pending.missedDate);
      commit({ ...after, streak: pending.streakAtRisk });
      const remaining = streakFreezesLeft(after);
      showSimNotice(
        `Congelamento usado: sua corrente de ${pending.streakAtRisk} ${pending.streakAtRisk === 1 ? "dia seguido está mantida" : "dias seguidos está mantida"}. ${remaining === 0 ? "Não restam congelamentos" : remaining === 1 ? `Resta 1 congelamento (${freezesBreakdownLabel(after)})` : `Restam ${remaining} congelamentos (${freezesBreakdownLabel(after)})`}. Cumprir o combinado de hoje repara tudo.`,
      );
    } else {
      commit({ ...s, streak: 0, streakFreezePending: null });
      showSimNotice(
        `Sem congelamento: a corrente recomeça hoje, sem culpa. Você continua com ${left} ${left === 1 ? "congelamento" : "congelamentos"} (${freezesBreakdownLabel(s)}) — planta, pontos e selos ficam.`,
      );
    }
  }

  function advanceWeek() {
    const s = stateRef.current;
    let target = addDaysKey(s.simDate, 1);
    while (!isMondayKey(target)) target = addDaysKey(target, 1);
    const { next, freezePending } = rolloverDay(s, target);
    commit(next);
    /* caiu na segunda logo depois da falha: a pergunta do
       congelamento é o aviso (ver advanceDay) */
    if (freezePending) return;
    const greenLinks = s.habits.filter((h) => h.weekDone >= h.weekTarget).length;
    showSimNotice(
      `Semana fechada! ${greenLinks} de ${s.habits.length} hábitos ganharam tracinho verde; os outros, tracinho vermelho e recomeço. Missões resetadas, bônus disponíveis de novo — agora é ${simulationDateLabel(target)}.`,
    );
  }
  /* aplicativo real: o dia vira pelo relógio do aparelho, no fuso
     da pessoa — sem botão de "simular amanhã". Ao abrir (e a cada
     minuto, e ao voltar para o app) passa dia a dia até hoje, com a
     mesma régua da virada (corrente, congelamento perguntado na
     manhã seguinte, semana, mês, passe, recorrentes), e grava uma
     vez só. Se algum dia escapou, a pergunta do congelamento é o
     aviso; senão, um aviso curto só quando a semana fechou. */
  function avancarAteHoje(hoje: string) {
    let s = stateRef.current;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.simDate) || s.simDate >= hoje) return;
    let semanaFechou = false;
    let pergunta = false;
    let voltas = 0;
    while (s.simDate < hoje && voltas < 800) {
      /* pergunta do congelamento que ficou sem resposta e outro
         dia passou: são dois dias escapando — pulo de vários dias
         não tem pergunta, a corrente recomeça (mesma régua) */
      if (s.streakFreezePending) {
        s = { ...s, streak: 0, streakFreezePending: null };
      }
      const alvo = addDaysKey(s.simDate, 1);
      const r = rolloverDay(s, alvo);
      s = r.next;
      if (r.weekClosed) semanaFechou = true;
      if (r.freezePending) pergunta = true;
      voltas++;
    }
    commit(s);
    if (pergunta) return;
    if (semanaFechou) {
      showSimNotice(
        "Nova semana: os tracinhos da semana passada fecharam, as missões resetaram e os bônus estão disponíveis de novo.",
      );
    }
  }
  return { advanceDay, decideStreakFreeze, advanceWeek, avancarAteHoje };
}
