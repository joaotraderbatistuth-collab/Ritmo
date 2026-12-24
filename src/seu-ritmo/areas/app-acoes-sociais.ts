/* Social: parabéns e comentários, elogios de perfil, depoimentos, conexão, bloquear/denunciar, mensagem privada e a simulação viva liga/desliga. No real, grava nas tabelas sociais (areas/juntos.tsx), bloqueio vale para os dois lados e denúncia entra na fila de moderação. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { SimState } from "./estado";
import { DAILY_POINT_CAPS, POINTS } from "./moedas";
import { applyGain, awardedTodayCount, bumpMission } from "./recompensas";
import type { ReportTargetKind } from "./seguranca";
import { CONNECTION_ACCEPT_DELAY_MS, privateReplyText } from "./simulacao-interacao";
import { useEffect, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";

export interface UseAcoesSociaisEntrada {
  state: SimState;
  commit: (nextInput: SimState) => void;
  schedulePostReply: (friendId: string, kind: "cheer" | "comment", myText?: string | undefined) => void;
  stateRef: RefObject<SimState>;
  schedulePrivateReply: (personId: string, replyText: string) => void;
  setPrivatePersonId: Dispatch<SetStateAction<string | null>>;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  setProfileId: Dispatch<SetStateAction<string | null>>;
  dismissPrivateNotice: () => void;
  setPrivateOpen: Dispatch<SetStateAction<boolean>>;
  replyTimersRef: RefObject<Map<string, ReturnType<typeof setTimeout>[]>>;
  setTypingPersonId: Dispatch<SetStateAction<string | null>>;
  showSimNotice: (text: string, force?: boolean) => void;
}

export function useAcoesSociais({ state, commit, schedulePostReply, stateRef, schedulePrivateReply, setPrivatePersonId, setInboxOpen, setProfileId, dismissPrivateNotice, setPrivateOpen, replyTimersRef, setTypingPersonId, showSimNotice }: UseAcoesSociaisEntrada) {
  function cheer(id: string, message?: string) {
    const friend = state.friends.find((f) => f.id === id);
    if (!friend) return;
    const custom = message?.trim();
    /* já deu parabéns? o comentário continua aberto: entra na
       conversa da conquista, sem ponto dobrado nem missão de novo */
    if (friend.cheered) {
      if (!custom) return;
      commit({
        ...state,
        friends: state.friends.map((f) =>
          f.id === id ? { ...f, myComments: [...(f.myComments ?? []), custom] } : f,
        ),
      });
      schedulePostReply(id, "comment", custom);
      return;
    }
    const withinCap = awardedTodayCount(state, "cheer:") < DAILY_POINT_CAPS.cheer;
    commit(
      applyGain(
        {
          ...state,
          friends: state.friends.map((f) =>
            f.id === id ? { ...f, cheered: true, cheerMessage: custom ? custom : f.phrase } : f,
          ),
          missions: bumpMission(state, "cheer"),
          cheersGivenTotal: state.cheersGivenTotal + 1,
          habitAwarded: withinCap
            ? [...state.habitAwarded, `cheer:${id}`]
            : state.habitAwarded,
        },
        withinCap ? POINTS.cheer : 0,
      ),
    );
    schedulePostReply(id, "cheer", custom);
  }

  /* elogiar no perfil: um toque por tipo; na primeira vez rende
     pontos para quem elogia e para quem recebe e conta na missão
     da semana — retirar e elogiar de novo não rende outra vez */
  function toggleCompliment(friendId: string, typeKey: string) {
    const s = stateRef.current;
    const friend = s.friends.find((f) => f.id === friendId);
    if (!friend) return;
    const mine = (friend.myCompliments ?? []).includes(typeKey);
    const awardKey = `${friendId}:${typeKey}`;
    const firstAward = !mine && !s.complimentAwarded.includes(awardKey);
    let next: SimState = {
      ...s,
      friends: s.friends.map((f) =>
        f.id === friendId
          ? {
              ...f,
              compliments: {
                ...(f.compliments ?? {}),
                [typeKey]: Math.max(
                  0,
                  (f.compliments?.[typeKey] ?? 0) + (mine ? -1 : 1),
                ),
              },
              myCompliments: mine
                ? (f.myCompliments ?? []).filter((key) => key !== typeKey)
                : [...(f.myCompliments ?? []), typeKey],
              points: firstAward ? f.points + POINTS.complimentReceive : f.points,
              weekPoints: firstAward
                ? (f.weekPoints ?? 0) + POINTS.complimentReceive
                : f.weekPoints,
              monthPoints: firstAward
                ? (f.monthPoints ?? 0) + POINTS.complimentReceive
                : f.monthPoints,
            }
          : f,
      ),
      complimentAwarded: firstAward
        ? [...s.complimentAwarded, awardKey]
        : s.complimentAwarded,
      missions: firstAward ? bumpMission(s, "compliment") : s.missions,
    };
    if (firstAward) next = applyGain(next, POINTS.complimentGive);
    commit(next);
  }

  function writeTestimonial(friendId: string, text: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) =>
        f.id === friendId
          ? {
              ...f,
              testimonials: [
                {
                  id: `dep-${Date.now()}`,
                  authorId: "me",
                  text,
                  whenLabel: "agora",
                },
                ...(f.testimonials ?? []),
              ],
            }
          : f,
      ),
    });
  }

  function deleteTestimonial(friendId: string, testimonialId: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) =>
        f.id === friendId
          ? {
              ...f,
              testimonials: (f.testimonials ?? []).filter((t) => t.id !== testimonialId),
            }
          : f,
      ),
    });
  }

  function toggleClose(id: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) => (f.id === id ? { ...f, close: !f.close } : f)),
    });
  }


  /* conectar para incentivar: clicar no perfil envia o pedido de
     conexão de amizade; ao aceitar (simulado em segundos, ou na
     virada do dia), vocês ficam conectados — a estrelinha de
     amigo próximo é a marcação que a pessoa faz depois */
  function requestConnection(id: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) =>
        f.id === id ? { ...f, connectionRequested: true } : f,
      ),
    });
  }

  function cancelConnection(id: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) =>
        f.id === id ? { ...f, connectionRequested: false } : f,
      ),
    });
  }

  function disconnectFriend(id: string) {
    const s = stateRef.current;
    commit({
      ...s,
      friends: s.friends.map((f) =>
        f.id === id
          ? { ...f, connected: false, close: false, connectionRequested: false }
          : f,
      ),
    });
  }

  /* social seguro: bloquear tira a conexão, some do Juntos e
     barra mensagem privada; denunciar entra na fila de
     moderação com andamento em Ajuda e segurança, no fim do Eu, aba Geral */
  function toggleBlockPerson(id: string) {
    const s = stateRef.current;
    const blocked = s.blockedPeople ?? [];
    const isBlocked = blocked.includes(id);
    commit({
      ...s,
      blockedPeople: isBlocked
        ? blocked.filter((item) => item !== id)
        : [...blocked, id],
      friends: isBlocked
        ? s.friends
        : s.friends.map((f) =>
            f.id === id
              ? { ...f, connected: false, close: false, connectionRequested: false }
              : f,
          ),
    });
  }

  function submitSafetyReport(
    targetKind: ReportTargetKind,
    targetId: string,
    targetLabel: string,
    reason: string,
    detail: string,
  ) {
    const s = stateRef.current;
    commit({
      ...s,
      safetyReports: [
        ...(s.safetyReports ?? []),
        {
          id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          targetKind,
          targetId,
          targetLabel,
          reason,
          detail: detail || undefined,
          dateKey: s.simDate,
          status: "recebida" as const,
        },
      ].slice(-50),
    });
  }

  /* mensagem privada simples entre perfis: sai do perfil da
     pessoa ou da área de mensagens privadas, e a conversa mora
     lá. A simulação só responde depois que a pessoa manda —
     aparece "digitando…" e, segundos depois, uma resposta que
     reage ao que foi escrito e ao contexto do dia dela,
     chegando como notificação clicável quando a conversa não
     está aberta. Ninguém puxa conversa do nada. */
  function sendPrivateMessage(personId: string, text: string) {
    const clean = text.trim().slice(0, 500);
    if (!clean) return;
    if ((stateRef.current.blockedPeople ?? []).includes(personId)) return;
    const s = stateRef.current;
    const friend = s.friends.find((f) => f.id === personId);
    const turn =
      s.privateMessages.filter((m) => m.personId === personId && m.from === "me")
        .length + 1;
    commit({
      ...s,
      privateMessages: [
        ...s.privateMessages,
        {
          id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          personId,
          from: "me" as const,
          text: clean,
          whenLabel: "agora",
          read: true,
        },
      ].slice(-200),
    });
    if (friend) {
      const doneHabits = s.habits.filter((h) => h.doneToday);
      schedulePrivateReply(
        personId,
        privateReplyText(friend, clean, turn, {
          streak: s.streak,
          todayClosed: s.todayClosed,
          doneCount: doneHabits.length,
          goalTarget: s.goalTarget,
          pendingHabitName:
            s.habits.find((h) => !h.doneToday)?.name ?? null,
        }),
      );
    }
  }

  function markPrivateRead(personId: string) {
    const s = stateRef.current;
    if (!s.privateMessages.some((m) => m.personId === personId && m.from === "them" && !m.read)) return;
    commit({
      ...s,
      privateMessages: s.privateMessages.map((m) =>
        m.personId === personId && m.from === "them" ? { ...m, read: true } : m,
      ),
    });
  }

  /* abre a área de mensagens privadas (só privadas), já na conversa
     da pessoa quando ela vem da notificação, do perfil ou da
     lista de notificações; sem pessoa, abre na conversa mais
     recente da lista à esquerda */
  function openPrivateMessages(personId?: string | null) {
    if (personId !== undefined) setPrivatePersonId(personId);
    setInboxOpen(false);
    setProfileId(null);
    dismissPrivateNotice();
    setPrivateOpen(true);
    if (personId) markPrivateRead(personId);
  }

  /* liga/desliga a simulação viva pelo botãozinho no cartão da
     chama: desligada, cancela respostas pendentes e ninguém
     interage sozinho; a escolha fica salva. SIMULAÇÃO — só
     deste protótipo, aqui no Muse: essa função não vai
     existir no aplicativo real e não deve ser refletida nem
     recriada a partir do arquivo de exportação; no real, quem
     responde é gente de verdade (areas/simulacao.ts). */
  function toggleLiveSimulation() {
    const base = stateRef.current;
    const nextOn = base.settings.liveSimulation === false;
    if (!nextOn) {
      replyTimersRef.current.forEach((timers) =>
        timers.forEach((timer) => clearTimeout(timer)),
      );
      replyTimersRef.current.clear();
      setTypingPersonId(null);
    }
    commit({
      ...base,
      settings: { ...base.settings, liveSimulation: nextOn },
    });
    showSimNotice(
      nextOn
        ? "Simulação ligada: a turma responde quando você interage, sem enxurrada de mensagens."
        : "Simulação desligada: ninguém responde nem interage sozinho.",
    );
  }

  const connectionTimersRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (state.settings.liveSimulation === false) return;
    for (const f of state.friends) {
      if (!f.connectionRequested || connectionTimersRef.current.has(f.id)) continue;
      connectionTimersRef.current.add(f.id);
      window.setTimeout(() => {
        connectionTimersRef.current.delete(f.id);
        const s = stateRef.current;
        const friend = s.friends.find((x) => x.id === f.id);
        if (!friend?.connectionRequested) return;
        commit({
          ...s,
          friends: s.friends.map((x) =>
            x.id === f.id
              ? { ...x, connected: true, connectionRequested: false }
              : x,
          ),
        });
        showSimNotice(
          `${friend.name} aceitou seu pedido de conexão — agora vocês estão conectados para incentivar. Se quiser, marque a estrelinha de amigo próximo no perfil.`,
        );
      }, CONNECTION_ACCEPT_DELAY_MS);
    }
  }, [state.friends, state.settings.liveSimulation]);

  /* Sem interação espontânea (regra do Maurício em
     19/12/2026): ninguém manda mensagem, incentivo ou aviso do
     nada com o aplicativo aberto. A simulação só responde ao
     que a pessoa faz — mensagem privada, parabéns, comentário,
     vitória compartilhada, pedido de conexão e, na virada do
     dia, elogio pelo dia fechado e continuação em tópico onde
     ela participou. O ritmo e os textos moram em
     areas/simulacao-interacao.ts. */
  return { cheer, toggleCompliment, writeTestimonial, deleteTestimonial, toggleClose, requestConnection, cancelConnection, disconnectFriend, toggleBlockPerson, submitSafetyReport, sendPrivateMessage, markPrivateRead, openPrivateMessages, toggleLiveSimulation };
}
