/* Assistente pessoal, central de comunicação: aviso ocasional entra como mensagem não lida uma vez por chave, cobrança ao longo do dia e lembrete da Revisão no horário programado, sem spam e sem duplicar. A lógica do que avisar mora em areas/assistente-logica.ts. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { assistantOpener, buildAssistantHeadsUp } from "./assistente-logica";
import type { AssistantMessage, AssistantQuestion } from "./assistente-tipos";
import { freeUnlockOpened, isSimpleMode, type SimState } from "./estado";
import type { FocusTimer } from "./foco";
import { dailyFocusChargeDue } from "./foco-do-dia-regras";
import { focusTotalSilences } from "./foco-total";
import { reviewReminderDue } from "./revisao-regras";
import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";

export interface UseAvisosAssistenteEntrada {
  state: SimState;
  doneCount: number;
  focusTimer: FocusTimer | null;
  assistantOpen: boolean;
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  showAssistantNotice: (text: string) => void;
  setReviewNotice: Dispatch<SetStateAction<boolean>>;
}

export function useAvisosAssistente({ state, doneCount, focusTimer, assistantOpen, stateRef, commit, showAssistantNotice, setReviewNotice }: UseAvisosAssistenteEntrada) {
  /* ---------- Assistente pessoal: central de comunicação ---------- */

  /* avisos ocasionais moram na central: quando um aviso novo nasce,
     ele entra como mensagem não lida (contador no botãozinho do
     topo), uma vez só por chave — sem spam e sem duplicar */
  const currentNotice = buildAssistantHeadsUp(
    state,
    doneCount,
    Boolean(focusTimer),
  );
  useEffect(() => {
    if (!currentNotice) return;
    if (state.assistantDeliveredKeys.includes(currentNotice.key)) return;
    /* o aviso chega como conversa, com pergunta no fim — a
       resposta em texto resolve, sem card de botões no balão */
    const noticeQuestion: AssistantQuestion = currentNotice.question
      ? currentNotice.question
      : currentNotice.task
      ? { kind: "tarefa", taskId: currentNotice.task.id }
      : currentNotice.actionKind === "review"
        ? { kind: "revisao" }
        : currentNotice.actionKind === "juntos"
          ? { kind: "incentivar" }
          : currentNotice.actionKind
            ? { kind: "aviso-acao" }
            : {
                kind: "meta-dia",
                habitIds: state.habits.filter((h) => !h.doneToday).map((h) => h.id),
              };
    const noticeAsk = currentNotice.task
      ? " Você vai fazer ainda hoje? Me responde aqui: “já fiz”, “vou fazer”, “remarca pra amanhã” ou “deixa como está”."
      : noticeQuestion.kind === "revisao"
        ? " Quer fazer agora? Responde “sim” que eu abro pra você."
        : noticeQuestion.kind === "incentivar"
          ? " Quer que eu incentive por você? Responde “sim”."
          : noticeQuestion.kind === "aviso-acao"
            ? " Quer que eu abra pra você? Responde “sim”."
            : " Você vai fazer ainda hoje?";
    const message: AssistantMessage = {
      id: `msg-${currentNotice.key}`,
      from: "jarvis",
      /* aviso em blocos: manchete curta, sem pergunta colada
         virando textão; a resposta continua clicável */
      text: currentNotice.blocks
        ? currentNotice.text
        : `${currentNotice.text}${noticeAsk}`,
      blocks: currentNotice.blocks,
      date: state.simDate,
      read: assistantOpen,
      question: noticeQuestion,
      notice: {
        taskId: currentNotice.task?.id ?? null,
        taskTitle: currentNotice.task?.title ?? null,
        actionLabel: currentNotice.actionLabel,
        actionKind: currentNotice.actionKind,
        dismissKeys: currentNotice.dismissKeys,
        actionDismissKeys: currentNotice.actionDismissKeys,
        resolved: false,
      },
    };
    const base = stateRef.current;
    if (!base.assistantDeliveredKeys.includes(currentNotice.key)) {
      commit({
        ...base,
        assistantMessages: [...base.assistantMessages, message].slice(-100),
        assistantDeliveredKeys: [
          ...base.assistantDeliveredKeys,
          currentNotice.key,
        ].slice(-80),
      });
      if (!assistantOpen) showAssistantNotice(message.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentNotice?.key]);

  /* cobrança ao longo do dia: de tempos em tempos (a cada 2 horas
     com o aplicativo aberto, em horário de gente), se o dia ainda
     estiver aberto ou tiver tarefa urgente, o assistente cobra
     com notificação e a pergunta cai na conversa para responder
     clicando. Sem spam: respeita o liga/desliga e os dias dos
     avisos, e não empilha cobrança se a anterior espera resposta. */
  useEffect(() => {
    function chargeIfDue() {
      const base = stateRef.current;
      if (!base.settings.reminder) return;
      if (base.settings.reminderDays === "dias-uteis") {
        const weekday = new Date(`${base.simDate}T12:00:00`).getDay();
        if (weekday === 0 || weekday === 6) return;
      }
      const hour = new Date().getHours();
      if (hour < 8 || hour >= 21) return;
      const done = base.habits.filter((h) => h.doneToday).length;
      const urgent = base.boards
        .flatMap((b) => b.cards)
        .some((c) => c.quadrant === "fazer" && c.col !== "done");
      const dailyFocusDue = dailyFocusChargeDue(
        base,
        base.dailyFocuses,
        base.simDate,
        hour,
        new Date().getMinutes(),
      );
      const pending =
        (!base.todayClosed && done < base.goalTarget) || urgent || Boolean(dailyFocusDue);
      if (!pending) return;
      const last = base.assistantMessages[base.assistantMessages.length - 1];
      if (
        last?.from === "jarvis" &&
        last.date === base.simDate &&
        (last.question || (last.notice && !last.notice.resolved))
      ) {
        return;
      }
      const now = Date.now();
      if (
        base.assistantLastChargeAt &&
        now - base.assistantLastChargeAt < 2 * 60 * 60 * 1000
      ) {
        return;
      }
      const opener = assistantOpener(base);
      commit({
        ...base,
        assistantLastChargeAt: now,
        assistantMessages: [
          ...base.assistantMessages,
          {
            id: `msg-cobranca-${now}`,
            from: "jarvis" as const,
            text: opener.text,
            date: base.simDate,
            read: assistantOpen,
            question: opener.question,
            blocks: opener.blocks,
          },
        ].slice(-100),
      });
      if (!assistantOpen) showAssistantNotice(opener.text);
    }
    /* cobra com o aplicativo aberto, ao abrir e ao voltar para
       ele; fechado, nesta simulação não há push — no aplicativo
       de verdade a cobrança vira notificação do aparelho */
    const first = window.setTimeout(chargeIfDue, 4000);
    const timer = window.setInterval(chargeIfDue, 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") chargeIfDue();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", chargeIfDue);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", chargeIfDue);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistantOpen]);

  /* lembrete da Revisão do dia (20/12/2026): no horário
     programável da Personalização (padrão 19:30), se a revisão
     de hoje ainda não foi feita, o assistente lembra como
     notificação lá em cima — sem alerta na tela e sem cair na
     conversa; tocar abre direto a Revisão. Uma vez por dia
     (a chave fica guardada), respeita o liga/desliga e os dias
     dos avisos, e no Simples só depois que o baú libera a
     Revisão. Fechado, nesta simulação não há push — no
     aplicativo de verdade é a notificação do aparelho. */
  useEffect(() => {
    function reviewReminderIfDue() {
      const base = stateRef.current;
      /* foco total automático: o lembrete espera o ciclo
         terminar, sem gastar o aviso do dia */
      if (focusTotalSilences(base)) return;
      if (isSimpleMode(base) && !freeUnlockOpened(base, "revisao")) return;
      if (base.settings.reminderDays === "dias-uteis") {
        const weekday = new Date(`${base.simDate}T12:00:00`).getDay();
        if (weekday === 0 || weekday === 6) return;
      }
      const key = `${base.simDate}:revisao-lembrete`;
      const now = new Date();
      const due = reviewReminderDue({
        enabled: base.settings.reviewReminder !== false,
        time: base.settings.reviewReminderTime,
        hasReviewToday: base.reviews.some((r) => r.date === base.simDate),
        alreadyShownToday: base.noticeDismissedKeys.includes(key),
        nowMinutes: now.getHours() * 60 + now.getMinutes(),
      });
      if (!due) return;
      commit({
        ...base,
        noticeDismissedKeys: [...new Set([...base.noticeDismissedKeys, key])],
      });
      setReviewNotice(true);
      try {
        if (
          base.connections?.notifications &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification("Seu Ritmo · Revisão do dia", {
            body: "Hora de fechar o dia: dois minutinhos de revisão e o dia fica registrado.",
          });
        }
      } catch {
        // sem notificação do aparelho aqui: a faixa no topo já avisa
      }
    }
    const first = window.setTimeout(reviewReminderIfDue, 4000);
    const timer = window.setInterval(reviewReminderIfDue, 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") reviewReminderIfDue();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", reviewReminderIfDue);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", reviewReminderIfDue);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function appendAssistantMessages(messages: AssistantMessage[]) {
    const base = stateRef.current;
    commit({
      ...base,
      assistantMessages: [...base.assistantMessages, ...messages].slice(-100),
    });
  }
  return { appendAssistantMessages };
}
