/* Destino de voz, baús do gratuito e Foco rápido: timer que conta em qualquer aba, foco total com aviso antes do ciclo, ciclo vinculado a tarefa/hábito/Foco do dia e a pergunta do fim do ciclo. No real, a sessão grava em focus_sessions e o aparelho controla Não Perturbe pelo ponto de conexão documentado. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { grantChestFreeze } from "./congelamentos";
import { challengeNote } from "./desafios-regras";
import { FREE_UNLOCKS, freeChestWaiting, freeUnlockOpened, surpriseChestAvailable, type FreeUnlockId, type SimState } from "./estado";
import { simulationReferenceDate } from "./financas-regras";
import { focusCompleted, focusDayStats, focusMonthStats, focusPaused, focusResumed, focusStarted, type FocusDailyLink } from "./foco";
import { dailyFocusForDate, resolveDailyFocus } from "./foco-do-dia-regras";
import { focusTotalMode } from "./foco-total";
import { addDaysKey, sessionCountLabel } from "./formatacao";
import type { ComunidadesPart, JuntosPart, Tab, ToolView, VoiceTarget } from "./navegacao-e-voz";
import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";

export interface UseAcoesFocoEntrada {
  openTool: (view: ToolView, origin?: Tab | null) => void;
  tab: Tab;
  setTab: Dispatch<SetStateAction<Tab>>;
  simpleMode: boolean;
  setToolBoardId: Dispatch<SetStateAction<string | null>>;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
  setComunidadesPart: Dispatch<SetStateAction<ComunidadesPart>>;
  goAfiliados: () => void;
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  showChestPopup: (text: string) => void;
  state: SimState;
  showSimNotice: (text: string, force?: boolean) => void;
  setReviewRegisterNonce: Dispatch<SetStateAction<number>>;
  nowMs: number;
  focusDuration: number;
  setNowMs: Dispatch<SetStateAction<number>>;
  setDailyFocusCyclePrompt: Dispatch<SetStateAction<{ date: string; kind: "tarefa" | "habito" | "meta"; targetId: string; title: string; minutes: number; isDailyFocus?: boolean | undefined; } | null>>;
  setFocusNotice: Dispatch<SetStateAction<{ kind: "done" | "info"; text: string; } | null>>;
  toolView: ToolView;
  dismissAssistantNotice: () => void;
  dismissPrivateNotice: () => void;
  dismissChestPopup: () => void;
  setReviewNotice: Dispatch<SetStateAction<boolean>>;
  setSimNotice: Dispatch<SetStateAction<string | null>>;
  setGainToast: Dispatch<SetStateAction<{ amount: number; leveledTo: string | null; } | null>>;
  setFocusTotalPrompt: Dispatch<SetStateAction<{ minutes: number; link: FocusDailyLink | null; goToClock: boolean; notice?: string | undefined; } | null>>;
  focusTotalPrompt: { minutes: number; link: FocusDailyLink | null; goToClock: boolean; notice?: string | undefined; } | null;
  setFocusClockSignal: Dispatch<SetStateAction<number | null>>;
  dailyFocusCyclePrompt: { date: string; kind: "tarefa" | "habito" | "meta"; targetId: string; title: string; minutes: number; isDailyFocus?: boolean | undefined; } | null;
  toggleDailyFocus: () => void;
  toggleTask: (cardId: string) => void;
  toggleHabit: (id: string) => void;
}

export function useAcoesFoco({ openTool, tab, setTab, simpleMode, setToolBoardId, setJuntosPart, setComunidadesPart, goAfiliados, stateRef, commit, showChestPopup, state, showSimNotice, setReviewRegisterNonce, nowMs, focusDuration, setNowMs, setDailyFocusCyclePrompt, setFocusNotice, toolView, dismissAssistantNotice, dismissPrivateNotice, dismissChestPopup, setReviewNotice, setSimNotice, setGainToast, setFocusTotalPrompt, focusTotalPrompt, setFocusClockSignal, dailyFocusCyclePrompt, toggleDailyFocus, toggleTask, toggleHabit }: UseAcoesFocoEntrada) {
  /* assistente de voz: qualquer comando, de qualquer aba */

  function goVoiceTarget(target: VoiceTarget) {
    /* Modo Simples: destino escondido cai na parte simples da
       mesma aba, nunca abre a área do Completo em silêncio */
    if (target.toolView) openTool(target.toolView, tab);
    else setTab(target.tab);
    if (target.boardId && !simpleMode) setToolBoardId(target.boardId);
    if (target.juntosPart)
      setJuntosPart(simpleMode ? "vitorias" : target.juntosPart);
    if (target.comunidadesPart)
      setComunidadesPart(simpleMode ? "forum" : target.comunidadesPart);
    if (target.afiliados && !simpleMode) goAfiliados();
  }

  /* abrir baú do gratuito (20/12/2026, à noite): a pessoa
     escolhe entre os módulos que ainda faltam — área de
     baús, Foco do dia, Atividades, Revisão do dia e Sua Vida
     em Semanas — o que faz mais sentido para ela; o que
     sobrar fica para os próximos baús. Ranking, Marketplace
     e afiliados não entram na escolha: só no Completo. Só
     abre com baú ganho pelo estágio e módulo ainda fechado */
  function openFreeChest(id: FreeUnlockId) {
    const s = stateRef.current;
    const waiting = freeChestWaiting(s);
    const chosen = FREE_UNLOCKS.find((unlock) => unlock.id === id);
    if (!waiting || !chosen || freeUnlockOpened(s, id)) return;
    const remainingAfter = waiting.remaining.filter(
      (unlock) => unlock.id !== id,
    );
    commit(
      grantChestFreeze({
        ...s,
        freeUnlocksOpened: [...(s.freeUnlocksOpened ?? []), id],
      }),
    );
    showChestPopup(
      `${chosen.unlockedMessage} ${
        remainingAfter.length > 0
          ? `O que sobrou — ${remainingAfter.map((unlock) => unlock.title).join(", ")} — você escolhe nos próximos baús, conforme o que fizer mais sentido para você. `
          : "Foi o último módulo dos baús do gratuito — o resto das funções mora no Completo. "
      }E +1 congelamento ficou guardado para proteger sua chama num dia que escapar — veja na página da chama.`,
    );
  }

  /* baú surpresa de domingo: uma vez só, no Galhinho, ainda
     havendo módulo para escolher, com pontos em dobro na
     semana para o próximo baú chegar logo */
  function openSurpriseChest() {
    const s = stateRef.current;
    if (!surpriseChestAvailable(s)) return;
    commit(
      grantChestFreeze({
        ...s,
        surpriseChestOpened: true,
        doublePointsUntil: addDaysKey(s.simDate, 6),
      }),
    );
    showChestPopup(
      "Baú surpresa de domingo aberto! Semana em dobro ligada: seus pontos valem 2x por 7 dias, para o próximo baú chegar logo. E +1 congelamento ficou guardado para proteger sua chama (veja na página da chama). É uma vez só — aproveita a semana.",
    );
  }

  function goReview() {
    if (simpleMode && !freeUnlockOpened(state, "revisao")) {
      const waiting = freeChestWaiting(state);
      showSimNotice(
        waiting
          ? "Um baú chegou na Hoje, embaixo nos baús: escolha a Revisão do dia nele e ela libera aqui, de graça. O que sobrar fica para os próximos baús."
          : "A Revisão do dia vem num baú do gratuito: ao abrir cada baú, você escolhe entre os módulos que faltam o que faz mais sentido para você. No Completo ela já vem liberada — toque em Completo no topo para ver, sem cobrança nesta simulação.",
      );
      return;
    }
    setReviewRegisterNonce((n) => n + 1);
    openTool("revisao", tab);
  }

  /* sessão de foco rápido: timer vive aqui, conta em qualquer aba */
  const focusTimer = state.focusTimer;
  const focusRemainingSec = focusTimer
    ? focusTimer.running && focusTimer.endsAt
      ? Math.max(0, Math.ceil((focusTimer.endsAt - nowMs) / 1000))
      : focusTimer.remainingSec
    : focusDuration * 60;
  const focusMonth = focusMonthStats(state.focusSessions, simulationReferenceDate(state.simDate));
  const focusToday = focusDayStats(state.focusSessions, state.simDate);

  useEffect(() => {
    if (!state.focusTimer?.running) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, [state.focusTimer?.running, state.focusTimer?.endsAt]);

  useEffect(() => {
    const t = state.focusTimer;
    if (!t?.running || !t.endsAt || nowMs < t.endsAt) return;
    const done = focusCompleted(stateRef.current, simulationReferenceDate(stateRef.current.simDate).getTime());
    if (!done) return;
    commit(done.next);
    const stats = focusMonthStats(done.next.focusSessions, simulationReferenceDate(done.next.simDate));
    /* ciclo vinculado (Foco do dia ou outra tarefa ou hábito):
       não marca feito sozinho — pergunta se concluiu aquilo ou
       precisa de mais uma sessão, com as duas opções claras na
       tela. Só pergunta se a pendência ainda estiver aberta. */
    const linkedFocus = done.dailyFocus
      ? dailyFocusForDate(done.next.dailyFocuses, done.next.simDate)
      : null;
    const linkIsCurrentDailyFocus = Boolean(
      done.dailyFocus &&
        linkedFocus &&
        linkedFocus.kind === done.dailyFocus.kind &&
        linkedFocus.targetId === done.dailyFocus.targetId,
    );
    const linkedStillPending = (() => {
      if (!done.dailyFocus) return false;
      if (linkIsCurrentDailyFocus && linkedFocus) {
        return !resolveDailyFocus(done.next, linkedFocus).done;
      }
      if (done.dailyFocus.kind === "tarefa") {
        const card = done.next.boards
          .flatMap((b) => b.cards)
          .find((c) => c.id === done.dailyFocus?.targetId);
        return Boolean(card && card.col !== "done");
      }
      if (done.dailyFocus.kind === "habito") {
        const habit = done.next.habits.find((h) => h.id === done.dailyFocus?.targetId);
        return Boolean(habit && !habit.doneToday);
      }
      return false;
    })();
    const askLinked = done.dailyFocus && linkedStillPending ? done.dailyFocus : null;
    if (askLinked) {
      setDailyFocusCyclePrompt({
        ...askLinked,
        minutes: done.session.minutes,
        isDailyFocus: linkIsCurrentDailyFocus,
      });
    }
    const text = `Sessão de ${done.session.minutes} min concluída e registrada${done.points > 0 ? ` (+${done.points} pontos)` : " (teto de pontos de foco de hoje já atingido)"}. São ${sessionCountLabel(stats.count)} neste mês.${challengeNote(done.next, ["foco"])}${askLinked ? (linkIsCurrentDailyFocus ? ` Você concluiu o foco do dia, “${askLinked.title}”, ou precisa de mais uma sessão?` : ` Você concluiu “${askLinked.title}”, ou precisa de mais uma sessão?`) : ""}`;
    setFocusNotice({ kind: "done", text });
    /* fora da tela do foco, o aviso aparece onde a pessoa está */
    if (!(tab === "ferramentas" && toolView === "foco")) showSimNotice(text);
  }, [nowMs, state.focusTimer, tab, toolView]);

  /* foco total automático ao começar: o que já estava chamando
     na tela some junto — assistente, mensagem, lembrete da
     Revisão, baú, pontos e aviso interno. No manual, nada é
     desligado sozinho, nem o que já estava na tela */
  function silenceInternalNoticesForFocus() {
    if (focusTotalMode(stateRef.current) !== "automatico") return;
    dismissAssistantNotice();
    dismissPrivateNotice();
    dismissChestPopup();
    setReviewNotice(false);
    setSimNotice(null);
    setGainToast(null);
  }

  function beginFocus(minutes: number, link?: FocusDailyLink | null, notice?: string) {
    silenceInternalNoticesForFocus();
    setFocusNotice(
      notice
        ? { kind: "info", text: notice }
        : link
          ? {
              kind: "info",
              text: link.isDailyFocus
                ? `Focando agora em “${link.title}”, seu foco do dia: ciclo de ${minutes} minutos da técnica Pomodoro. No fim, pergunto se você concluiu o foco ou precisa de mais uma sessão.`
                : `Sessão de ${minutes} minutos atribuída a “${link.title}”. No fim do ciclo, pergunto se você concluiu aquilo ou precisa de mais uma sessão.`,
            }
          : null,
    );
    setNowMs(Date.now());
    commit({ ...focusStarted(stateRef.current, minutes, link ?? null), focusDurationMin: minutes });
  }

  /* iniciar pelo botão da tela do Foco rápido passa antes pelo
     aviso do foco total: desligar tudo que tire o foco, com a
     lista do celular; confirmar é que começa o ciclo */
  function handleStartFocus(minutes: number, link?: FocusDailyLink | null) {
    setFocusTotalPrompt({ minutes, link: link ?? null, goToClock: false });
  }

  function confirmFocusTotalPrompt() {
    const prompt = focusTotalPrompt;
    if (!prompt) return;
    setFocusTotalPrompt(null);
    setDailyFocusCyclePrompt(null);
    beginFocus(prompt.minutes, prompt.link, prompt.notice);
    if (prompt.goToClock) {
      setFocusClockSignal(Date.now());
      openTool("foco", tab);
    }
  }

  function handlePauseFocus() {
    const next = focusPaused(stateRef.current);
    if (next) commit(next);
  }

  function handleResumeFocus() {
    const next = focusResumed(stateRef.current);
    if (next) {
      setNowMs(Date.now());
      commit(next);
    }
  }

  /* sem concluir manual: o ciclo fecha sozinho quando o tempo
     acaba (efeito do timer acima). Antes disso, só pausar ou
     cancelar sem registrar. */

  function handleCancelFocus() {
    commit({ ...stateRef.current, focusTimer: null });
    setFocusNotice({ kind: "info", text: "Sessão cancelada, sem registro. Quando quiser, começa outra." });
  }

  /* "Focar agora" (linha da Hoje) e "Iniciar agora o Pomodoro"
     (explicação do topo da ferramenta Foco do dia): abre o
     Foco rápido da técnica Pomodoro direto no relógio/ciclo
     (sem parar na explicação do topo) e começa o ciclo na
     duração escolhida. Com foco do dia pendente, o ciclo nasce
     ligado àquela tarefa ou hábito; sem foco (ou já cumprido),
     abre solto, para focar no que quiser. Já havendo ciclo
     rodando, liga ele a esta pendência sem reiniciar o tempo
     (solto, só abre a tela sem mexer no ciclo). No Simples o
     Foco rápido é do Completo: explica em vez de cair numa
     tela escondida. */
  function focusDailyNow() {
    const s = stateRef.current;
    const focus = dailyFocusForDate(s.dailyFocuses, s.simDate);
    const resolved = focus ? resolveDailyFocus(s, focus) : null;
    if (simpleMode) {
      showSimNotice(
        "O Foco rápido da técnica Pomodoro fica no Modo Completo. Toque em Completo no topo para conhecer o plano.",
      );
      return;
    }
    if (!focus || !resolved || resolved.done) {
      if (s.focusTimer) {
        setDailyFocusCyclePrompt(null);
        setNowMs(Date.now());
        setFocusNotice({
          kind: "info",
          text: "Já tem um ciclo de Pomodoro rodando: ele continua como está, sem reiniciar.",
        });
        setFocusClockSignal(Date.now());
        openTool("foco", tab);
      } else {
        /* ciclo novo passa pelo aviso do foco total antes de
           começar; confirmando, abre direto no relógio */
        setFocusTotalPrompt({
          minutes: focusDuration,
          link: null,
          goToClock: true,
          notice: `Pomodoro iniciado: ciclo de ${focusDuration} minutos de foco numa coisa só, com descanso depois. Sem foco do dia pendente, este ciclo vai solto — escolhendo um foco, o próximo já nasce ligado a ele.`,
        });
      }
      return;
    }
    const link = {
      date: focus.date,
      kind: focus.kind,
      targetId: focus.targetId,
      title: resolved.title,
      isDailyFocus: true,
    };
    if (s.focusTimer) {
      setDailyFocusCyclePrompt(null);
      setNowMs(Date.now());
      commit({ ...s, focusTimer: { ...s.focusTimer, dailyFocus: link } });
      setFocusNotice({
        kind: "info",
        text: `Ciclo ligado ao foco do dia: “${resolved.title}”. Quando o tempo terminar, pergunto se você concluiu o foco ou precisa de mais uma sessão.`,
      });
      setFocusClockSignal(Date.now());
      openTool("foco", tab);
    } else {
      /* ciclo novo passa pelo aviso do foco total antes de
         começar; confirmando, abre direto no relógio, já ligado
         ao foco do dia */
      setFocusTotalPrompt({ minutes: focusDuration, link, goToClock: true });
    }
  }

  /* resposta à pergunta do fim do ciclo vinculado: concluir
     marca a pendência (sendo o Foco do dia, marca nos dois
     lados; sendo outra tarefa ou hábito, marca ele); mais uma
     sessão começa outro ciclo vinculado, na mesma duração. */
  function answerDailyFocusCycle(concluded: boolean) {
    const prompt = dailyFocusCyclePrompt;
    if (!prompt) return;
    setDailyFocusCyclePrompt(null);
    const s = stateRef.current;
    const focus = dailyFocusForDate(s.dailyFocuses, s.simDate);
    const stillCurrent = Boolean(
      focus && focus.kind === prompt.kind && focus.targetId === prompt.targetId,
    );
    if (concluded) {
      if (stillCurrent && focus && !resolveDailyFocus(s, focus).done) {
        toggleDailyFocus();
        showSimNotice(`Foco do dia concluído: “${prompt.title}”. Marcado aqui e no item ligado.`);
      } else if (prompt.kind === "tarefa") {
        const card = s.boards.flatMap((b) => b.cards).find((c) => c.id === prompt.targetId);
        if (card && card.col !== "done") {
          toggleTask(card.id);
          showSimNotice(`Tarefa concluída: “${prompt.title}”.`);
        } else {
          showSimNotice(`“${prompt.title}” já estava marcado como feito. Nada mudou.`);
        }
      } else if (prompt.kind === "habito") {
        const habit = s.habits.find((h) => h.id === prompt.targetId);
        if (habit && !habit.doneToday) {
          toggleHabit(habit.id);
          showSimNotice(`Hábito marcado hoje: “${prompt.title}”.`);
        } else {
          showSimNotice(`“${prompt.title}” já estava marcado como feito. Nada mudou.`);
        }
      } else {
        showSimNotice(`“${prompt.title}” já estava marcado como feito. Nada mudou.`);
      }
      return;
    }
    silenceInternalNoticesForFocus();
    setNowMs(Date.now());
    commit({
      ...focusStarted(s, prompt.minutes, {
        date: prompt.date,
        kind: prompt.kind,
        targetId: prompt.targetId,
        title: prompt.title,
        isDailyFocus: stillCurrent,
      }),
      focusDurationMin: prompt.minutes,
    });
    setFocusNotice({
      kind: "info",
      text: stillCurrent
        ? `Mais uma sessão de ${prompt.minutes} minutos ligada ao foco do dia: “${prompt.title}”. No fim, pergunto de novo.`
        : `Mais uma sessão de ${prompt.minutes} minutos atribuída a “${prompt.title}”. No fim, pergunto de novo.`,
    });
    openTool("foco", tab);
  }
  return { goVoiceTarget, openFreeChest, openSurpriseChest, goReview, focusTimer, focusRemainingSec, focusMonth, focusToday, handleStartFocus, confirmFocusTotalPrompt, handlePauseFocus, handleResumeFocus, handleCancelFocus, focusDailyNow, answerDailyFocusCycle };
}
