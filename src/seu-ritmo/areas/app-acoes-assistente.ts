/* Conversa do assistente pessoal: responder à pergunta dele clicando ou escrevendo, comando de ação executa aqui mesmo sem IA, pergunta sobre os dados responde com os dados, conversa livre com IA e lista de conversas salvas. No real, a conversa grava em assistant_messages e a IA responde pelo servidor. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { api } from "../api";
import { isAssistantCobrarAsk, isAssistantWeekSummaryAsk } from "./assistente";
import { assistantAnswer, assistantDataContext, assistantOpener, assistantWeekBlocks } from "./assistente-logica";
import { newAssistantConversationId, startFreshAssistantConversation, syncAssistantConversations, type AssistantMessage, type AssistantQuestion } from "./assistente-tipos";
import type { SimState } from "./estado";
import type { FocusDailyLink } from "./foco";
import { dailyFocusForDate, resolveDailyFocus } from "./foco-do-dia-regras";
import { addDaysKey, simulationDateLabel } from "./formatacao";
import type { BigGoal } from "./metas-tipos";
import { POINTS } from "./moedas";
import { normalizeVoice, type ComunidadesPart, type JuntosPart, type Tab, type ToolView, type VoiceResult } from "./navegacao-e-voz";
import type { RankingTab } from "./ranking";
import { taskAwardedToday } from "./recompensas";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface CriarAcoesAssistenteEntrada {
  setAssistantOpen: Dispatch<SetStateAction<boolean>>;
  setPublicProfileOpen: Dispatch<SetStateAction<boolean>>;
  setCommunityNav: Dispatch<SetStateAction<{ communityId: string; topicId: string | null; nonce: number; } | null>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  simpleMode: boolean;
  setBadgesOpen: Dispatch<SetStateAction<boolean>>;
  openRanking: (tab?: RankingTab) => void;
  setEvolutionOpen: Dispatch<SetStateAction<boolean>>;
  openHabits: () => void;
  openGoals: (goalId?: string | undefined) => void;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  tab: Tab;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
  setComunidadesPart: Dispatch<SetStateAction<ComunidadesPart>>;
  goAfiliados: () => void;
  stateRef: RefObject<SimState>;
  toggleDailyFocus: () => void;
  toggleHabit: (id: string) => void;
  commit: (nextInput: SimState) => void;
  toggleTask: (cardId: string) => void;
  handleStartFocus: (minutes: number, link?: FocusDailyLink | null | undefined) => void;
  focusDuration: number;
  addPlanStepToRoutine: (goal: BigGoal, stepTitle: string, kind: "tarefa" | "habito", weekTarget?: number) => void;
  goReview: () => void;
  cheer: (id: string, message?: string | undefined) => void;
  appendAssistantMessages: (messages: AssistantMessage[]) => void;
  executeVoiceCommand: (rawInput: string, confirmed?: boolean) => VoiceResult;
  showSimNotice: (text: string, force?: boolean) => void;
  goJuntos: (part?: JuntosPart) => void;
}

export function criarAcoesAssistente({ setAssistantOpen, setPublicProfileOpen, setCommunityNav, setTab, simpleMode, setBadgesOpen, openRanking, setEvolutionOpen, openHabits, openGoals, openTool, tab, setJuntosPart, setComunidadesPart, goAfiliados, stateRef, toggleDailyFocus, toggleHabit, commit, toggleTask, handleStartFocus, focusDuration, addPlanStepToRoutine, goReview, cheer, appendAssistantMessages, executeVoiceCommand, showSimNotice, goJuntos }: CriarAcoesAssistenteEntrada) {
  /* abrir o lugar que a resposta mencionou, quando a pessoa
     responde "sim" ao "quer que eu abra pra você?" */
  function openAssistantTarget(message: AssistantMessage) {
    setAssistantOpen(false);
    if (message.targetProfile) {
      setPublicProfileOpen(true);
    } else if (message.targetCommunityId && message.targetTopicId) {
      setCommunityNav({
        communityId: message.targetCommunityId,
        topicId: message.targetTopicId,
        nonce: Date.now(),
      });
      setTab("comunidades");
    } else if (message.targetArea) {
      if (message.targetArea === "badges" && !simpleMode) setBadgesOpen(true);
      else if (message.targetArea === "ranking") openRanking();
      else if (message.targetArea === "evolution" && !simpleMode) setEvolutionOpen(true);
      else if (message.targetArea === "habits") openHabits();
      else if (message.targetArea === "goals") openGoals();
    } else if (message.targetTab) {
      if (message.targetTool) openTool(message.targetTool as ToolView, tab);
      else setTab(message.targetTab as Tab);
      if (message.targetJuntosPart)
        setJuntosPart(message.targetJuntosPart as JuntosPart);
      if (message.targetComunidadesPart)
        setComunidadesPart(message.targetComunidadesPart as ComunidadesPart);
      if (message.targetAfiliados) goAfiliados();
    }
  }

  /* resposta à pergunta do assistente pessoal, em texto: entende "já fiz",
     "vou fazer", "remarca pra amanhã", "deixa como está", "sim" e
     "não" no contexto da última pergunta e age sobre o estado
     real. Null quando a pessoa mudou de assunto — aí quem responde
     é a pergunta sobre os dados ou o motor de comandos. */
  function assistantReplyToQuestion(
    pending: AssistantMessage,
    raw: string,
  ): { text: string; question?: AssistantQuestion } | null {
    const t = normalizeVoice(raw).trim();
    const question = pending.question;
    const kind = question?.kind ?? (pending.notice?.taskId ? "tarefa" : "conversa");
    const taskId = question?.taskId ?? pending.notice?.taskId ?? null;
    const resolveNotice = () => {
      if (pending.notice && !pending.notice.resolved) {
        resolveAssistantNotice(pending.id, pending.notice.actionDismissKeys);
      }
    };
    const doneIntent =
      /\b(ja fiz|fiz|conclui|concluida|concluido|pronto|terminei|acabei|feito)\b/.test(t);
    const yesIntent =
      /^(sim|vou|quero|bora|pode|claro|com certeza|aham|uhum|beleza|abre|incentiva|vira tarefa|faz isso)\b/.test(t) ||
      /\b(vou fazer|quero sim|pode sim)\b/.test(t);
    const noIntent =
      /^(nao|hoje nao|nao vou|nao consigo|sem chance|melhor nao|deixa pra depois|agora nao|prefiro descansar|descansar|encerrar)\b/.test(t);
    const rescheduleIntent =
      /\b(remarca|remarcar|adia|adiar|passa pra amanha|deixa pra amanha|so amanha)\b/.test(t);
    const keepIntent =
      /\b(deixa como esta|nao fazer nada|agora nao|deixa ai|mantem|deixa quieto)\b/.test(t);

    if (kind === "foco-dia") {
      const base = stateRef.current;
      const focus = dailyFocusForDate(base.dailyFocuses, base.simDate);
      if (!focus) {
        resolveNotice();
        return {
          text: "Hoje não tem foco escolhido — e tudo bem, não é obrigatório ter um todo dia. Se hoje tem uma coisa que você precisa mesmo fazer e quer ver logo de primeira, é só abrir o Foco do dia e marcar uma tarefa ou hábito que já existe.",
          question: { kind: "conversa" },
        };
      }
      const resolved = resolveDailyFocus(base, focus);
      if (doneIntent) {
        if (!resolved.done) toggleDailyFocus();
        resolveNotice();
        return {
          text: `Pronto: foco do dia feito — “${resolved.title}”. ${focus.kind === "tarefa" ? "A tarefa ligada concluiu junto." : focus.kind === "habito" ? "O hábito ligado marcou hoje junto." : "Registrei o foco feito; a meta maior continua no prazo dela."} Dia com direção, fechado do jeito certo.`,
        };
      }
      if (yesIntent) {
        return {
          text: `Combinado: “${resolved.title}” ainda hoje. Quando terminar, me fala “já fiz” ou marca o check na linha do Foco do dia no card inicial da Hoje que eu registro aqui.`,
          question,
        };
      }
      if (noIntent || keepIntent) {
        resolveNotice();
        return {
          text: `Tudo bem, sem culpa. Deixo “${resolved.title}” como foco de hoje sem cobrar de novo; outro dia, se tiver uma coisa que precisa mesmo sair, você marca um novo foco — nem todo dia precisa ter um.`,
          question: { kind: "conversa" },
        };
      }
      return null;
    }

    if (kind === "meta-dia") {
      const pendingHabits = stateRef.current.habits.filter(
        (h) => !h.doneToday && (question?.habitIds ?? []).includes(h.id),
      );
      const named = pendingHabits.find((h) => {
        const name = normalizeVoice(h.name);
        const firstWord = name.split(" ")[0] ?? name;
        return t.includes(name) || (firstWord.length >= 4 && t.includes(firstWord));
      });
      if (doneIntent || (named && /\b(fiz|feito|pronto)\b/.test(t))) {
        const habit = named ?? (pendingHabits.length === 1 ? pendingHabits[0] : undefined);
        if (!habit) {
          return {
            text: `Boa! Qual deles você fez: ${pendingHabits.map((h) => h.name).join(", ")}? Me fala o nome que eu marco aqui.`,
            question,
          };
        }
        toggleHabit(habit.id);
        resolveNotice();
        const after = stateRef.current;
        const done = after.habits.filter((h) => h.doneToday).length;
        return {
          text: after.todayClosed
            ? `Marquei “${habit.name}” como feito — e com isso a meta do dia está batida, corrente de ${after.streak} dias mantida. O resto hoje é bônus, só se quiser.`
            : `Marquei “${habit.name}” como feito. Agora são ${Math.min(done, after.goalTarget)} de ${after.goalTarget}${done > after.goalTarget ? `, mais ${done - after.goalTarget} de bônus` : ""}; ${after.goalTarget - done === 1 ? "falta 1" : `faltam ${after.goalTarget - done}`} pra fechar o dia. Você vai fazer ainda hoje?`,
          question: after.todayClosed
            ? undefined
            : {
                kind: "meta-dia",
                habitIds: after.habits.filter((h) => !h.doneToday).map((h) => h.id),
              },
        };
      }
      if (/\bamanha\b/.test(t) || noIntent) {
        resolveNotice();
        return {
          text: "Sem culpa, de verdade. Deixo a meta de hoje quieta e amanhã a gente retoma — se hoje ainda der um passo bem leve, me conta aqui que eu marco. Como você está se sentindo?",
          question: { kind: "conversa" },
        };
      }
      if (named) {
        return {
          text: `Boa escolha: “${named.name}”. Quando terminar, me fala “já fiz” que eu marco e a gente vê quanto falta pra meta.`,
          question,
        };
      }
      if (yesIntent) {
        return {
          text:
            pendingHabits.length > 1
              ? `Boa. Qual você vai fazer primeiro: ${pendingHabits.map((h) => h.name).join(", ")}? Quando terminar, me fala “já fiz” que eu marco aqui.`
              : `Boa. Quando terminar${pendingHabits[0] ? ` “${pendingHabits[0].name}”` : ""}, me fala “já fiz” que eu marco e fecho o dia com você.`,
          question,
        };
      }
      return null;
    }

    if (kind === "tarefa" && taskId) {
      const card = stateRef.current.boards
        .flatMap((b) => b.cards)
        .find((c) => c.id === taskId);
      if (!card) return { text: "Essa tarefa não está mais nos quadros. Quer que eu te conte o que ainda está aberto pra hoje?" };
      if (rescheduleIntent) {
        const date = addDaysKey(stateRef.current.simDate, 1);
        const base = stateRef.current;
        commit({
          ...base,
          boards: base.boards.map((b) => ({
            ...b,
            cards: b.cards.map((c) =>
              c.id === card.id
                ? { ...c, scheduledDate: date, dueToday: false }
                : c,
            ),
          })),
        });
        resolveNotice();
        return {
          text: `Remarquei “${card.title}” para amanhã, ${simulationDateLabel(date)}. Ela sai das tarefas de hoje e volta amanhã — te lembro por aqui.`,
        };
      }
      if (keepIntent) {
        resolveNotice();
        return {
          text: `Beleza, deixo “${card.title}” como está, sem mudar nada. Se mudar de ideia, é só me chamar.`,
        };
      }
      if (doneIntent) {
        if (card.col === "done") {
          resolveNotice();
          return { text: `“${card.title}” já estava concluída. Tá tudo certo por aqui.` };
        }
        const alreadyAwarded = taskAwardedToday(stateRef.current, card);
        toggleTask(card.id);
        resolveNotice();
        return {
          text: `Pronto: “${card.title}” concluída${card.quadrant && !alreadyAwarded ? `, +${POINTS.task} pontos e progresso na missão de tarefas` : ""}. Já refletiu na matriz e nos Quadros.`,
        };
      }
      if (/\bfoco\b/.test(t)) {
        resolveNotice();
        setAssistantOpen(false);
        if (!stateRef.current.focusTimer) handleStartFocus(focusDuration);
        openTool("foco", tab);
        return {
          text: `Iniciei o foco rápido pra “${card.title}”. Quando terminar, volta aqui e me fala “já fiz”.`,
        };
      }
      if (/\bdireto\b/.test(t)) {
        return {
          text: `Combinado: “${card.title}” ainda hoje, direto, sem foco. Quando terminar, me fala “já fiz” que eu concluo aqui.`,
          question,
        };
      }
      if (yesIntent) {
        return {
          text: `Combinado: “${card.title}” ainda hoje. Quer que eu inicie um foco rápido de ${focusDuration} minutos pra começar, ou você vai direto? Quando terminar, me fala “já fiz”.`,
          question,
        };
      }
      if (noIntent) {
        return {
          text: `Tudo bem. Quer que eu remarca “${card.title}” pra amanhã, ou prefere deixar como está?`,
          question,
        };
      }
      return null;
    }

    if (kind === "meta-grande") {
      if (yesIntent) {
        const goal = stateRef.current.bigGoals.find((g) => g.id === question?.goalId);
        const step = goal?.plan.find((item) => !item.done);
        if (goal && step) {
          addPlanStepToRoutine(goal, step.title, "tarefa");
          return {
            text: `Pronto: “${step.title}” virou tarefa de hoje, ligada a “${goal.name}”. Quando fizer, me conta aqui ou dá o check em Metas.`,
          };
        }
        return { text: "Essa meta já não tem passo pendente no plano. Quer que eu te conte como ela está?" };
      }
      if (noIntent) {
        return {
          text: "Sem problema, ela continua lá no seu ritmo. Quando quiser adiantar um passo, me chama.",
        };
      }
      return null;
    }

    if (kind === "revisao") {
      if (yesIntent) {
        setAssistantOpen(false);
        goReview();
        return { text: "Abrindo sua revisão do dia. Dois minutinhos e o ciclo fecha." };
      }
      if (noIntent) {
        return {
          text: "Beleza, fica pra depois, sem pressa. Quer conversar sobre outra coisa do app?",
          question: { kind: "conversa" },
        };
      }
      return null;
    }

    if (kind === "incentivar") {
      if (yesIntent) {
        const friend = stateRef.current.friends.find(
          (f) => f.doneToday !== false && !f.cheered,
        );
        resolveNotice();
        if (!friend) return { text: "Você já incentivou todo mundo que fez hoje. Corrente de todo mundo mantida." };
        cheer(friend.id);
        return {
          text: `Incentivei ${friend.name} por você: “${friend.phrase}” (+${POINTS.cheer} pontos). Se quiser comentar também, é no Juntos.`,
        };
      }
      if (noIntent) {
        resolveNotice();
        return { text: "Tudo bem, fica pra próxima. Quer que eu te conte como está seu dia?" };
      }
      return null;
    }

    if (kind === "aviso-acao") {
      if (yesIntent) {
        assistantNoticeAction(pending);
        return { text: "Abrindo pra você." };
      }
      if (noIntent || keepIntent) {
        resolveNotice();
        return { text: "Beleza, deixo pra depois. Me chama quando quiser." };
      }
      return null;
    }

    if (kind === "abrir") {
      if (yesIntent) {
        openAssistantTarget(pending);
        return { text: "Abrindo pra você." };
      }
      if (noIntent) return { text: "Beleza, ficamos por aqui então. O que mais você quer saber?" };
      return null;
    }

    /* conversa livre: responde ao tom e mantém a conversa aberta */
    if (/\b(cansado|cansada|exausto|exausta|mal|triste|estressado|estressada)\b/.test(t)) {
      return {
        text: "Sinto muito que o dia esteja pesado. Hoje o app pode ser só um passo bem leve — ou nenhum. Quer que eu te mostre o passo mais leve que falta, ou prefere encerrar por aqui e descansar?",
        question: { kind: "conversa" },
      };
    }
    if (/\b(bem|otimo|otima|feliz|animado|animada|tranquilo|tranquila)\b/.test(t) || yesIntent) {
      return {
        text: "Que bom. Quer que eu te conte como está seu dia até aqui, ou prefere planejar amanhã comigo?",
        question: { kind: "conversa" },
      };
    }
    if (noIntent) {
      return { text: "Combinado. Fico por aqui — quando quiser, é só chamar." };
    }
    return null;
  }

  /* conversa: primeiro, a resposta à pergunta que o assistente pessoal fez;
     depois, pergunta sobre os dados responde na hora e comando de
     ação executa pelo motor de voz, com a confirmação aqui */
  async function sendAssistantMessage(raw: string): Promise<string> {
    const text = raw.trim();
    if (!text) return "";
    const mine: AssistantMessage = {
      id: `msg-me-${Date.now()}`,
      from: "me",
      text,
      date: stateRef.current.simDate,
      read: true,
    };
    /* quebra-gelo das ações principais: cobrar e resumir caem
       direto na função, mesmo no meio de outra conversa — a
       cobrança volta com a pergunta viva, para a resposta de
       um toque executar na hora */
    const normalizedAsk = normalizeVoice(text);
    if (isAssistantCobrarAsk(normalizedAsk) || isAssistantWeekSummaryAsk(normalizedAsk)) {
      const cobrar = isAssistantCobrarAsk(normalizedAsk);
      const opener = cobrar ? assistantOpener(stateRef.current) : null;
      const week = cobrar ? null : assistantWeekBlocks(stateRef.current);
      const replyText = opener ? opener.text : week!.text;
      appendAssistantMessages([
        mine,
        {
          id: `msg-assistente-${Date.now()}`,
          from: "jarvis",
          text: replyText,
          date: stateRef.current.simDate,
          read: true,
          question: opener ? opener.question : { kind: "conversa" },
          blocks: opener ? opener.blocks : week!.blocks,
        },
      ]);
      return replyText;
    }
    const messages = stateRef.current.assistantMessages;
    const last = messages[messages.length - 1];
    const pending =
      last?.from === "jarvis" &&
      (last.question || (last.notice && !last.notice.resolved))
        ? last
        : null;
    if (pending) {
      const reply = assistantReplyToQuestion(pending, text);
      if (reply) {
        appendAssistantMessages([
          mine,
          {
            id: `msg-assistente-${Date.now()}`,
            from: "jarvis",
            text: reply.text,
            date: stateRef.current.simDate,
            read: true,
            question: reply.question,
          },
        ]);
        return reply.text;
      }
    }
    /* comando de ação executa aqui mesmo, sem IA: lançar, marcar,
       criar, abrir, confirmar — o motor do aplicativo faz e confirma */
    const commandLike =
      /^(gastei|paguei|comprei|recebi|ganhei|entrada|saida|entrou|saiu|despesa|receita|gasto|lanca|lançar|lancar|cria|criar|adiciona|adicionar|coloca|colocar|ja fiz|ja corri|ja treinei|ja li|ja meditei|fiz hoje|confirmo|confirma|cancela|cancelar|abre|abrir|vai pra|vai para|inicia|iniciar|comeca|começa|marca|marcar|desmarca|conclui|concluir|remarca|remarcar|move|mover|apaga|apagar|exclui|excluir|da parabens|incentiva|simula|simular|quero fazer minha revisao)\b/.test(
        normalizedAsk,
      ) || /\b(gastei|paguei|comprei|recebi|ganhei|entrada|saida|entrou|saiu)\s+\d/.test(normalizedAsk);
    if (commandLike) {
      const result = executeVoiceCommand(text);
      if (result.ok) {
        appendAssistantMessages([
          mine,
          {
            id: `msg-assistente-${Date.now()}`,
            from: "jarvis",
            text: result.message,
            date: stateRef.current.simDate,
            read: true,
            targetTab: result.target?.tab,
            targetTool: result.target?.toolView,
            targetJuntosPart: result.target?.juntosPart,
            targetComunidadesPart: result.target?.comunidadesPart,
            targetAfiliados: result.target?.afiliados,
          },
        ]);
        return result.message;
      }
    }
    /* pergunta sobre os dados (tarefas, finanças, resumo,
       performar...) responde na hora, em blocos coloridos com
       o caminho para a área certa — sem passar pela IA e virar
       textão (20/12/2026). Conversa livre continua com a IA. */
    const localAnswer = assistantAnswer(stateRef.current, text);
    if (localAnswer?.structured) {
      appendAssistantMessages([
        mine,
        {
          id: `msg-assistente-${Date.now()}`,
          from: "jarvis",
          text: localAnswer.text,
          date: stateRef.current.simDate,
          read: true,
          question: { kind: "conversa" },
          blocks: localAnswer.blocks,
          targetTab: localAnswer.targetTab,
          targetTool: localAnswer.targetTool,
          targetJuntosPart: localAnswer.targetJuntosPart,
          targetComunidadesPart: localAnswer.targetComunidadesPart,
          targetAfiliados: localAnswer.targetAfiliados,
          targetProfile: localAnswer.targetProfile,
          targetArea: localAnswer.targetArea,
        },
      ]);
      return localAnswer.text;
    }
    /* conversa livre responde como inteligência artificial
       normal, com base nos dados do aplicativo — a mensagem da
       pessoa entra na hora e a resposta chega logo depois */
    appendAssistantMessages([mine]);
    const history = stateRef.current.assistantMessages
      .slice(-11, -1)
      .map((m) => ({ from: m.from, text: m.text.slice(0, 1200) }));
    try {
      const ai = await api.assistantChat({
        message: text.slice(0, 600),
        context: assistantDataContext(stateRef.current),
        history,
      });
      const replyText = ai.reply.trim();
      if (replyText) {
        appendAssistantMessages([
          {
            id: `msg-assistente-${Date.now()}`,
            from: "jarvis",
            text: replyText,
            date: stateRef.current.simDate,
            read: true,
            question: { kind: "conversa" },
          },
        ]);
        return replyText;
      }
      throw new Error("resposta vazia");
    } catch {
      /* sem IA agora: responde com os dados daqui mesmo, sem
         deixar a pessoa falando sozinha */
      const answer = assistantAnswer(stateRef.current, text);
      const replyText = answer
        ? answer.text
        : "Não consegui responder agora. Toca numa das frases curtas aqui embaixo, ou escreve/fala do seu jeito: “gastei 50 no mercado”, “já corri”, “cria tarefa ligar pro banco amanhã”.";
      appendAssistantMessages([
        {
          id: `msg-assistente-${Date.now()}`,
          from: "jarvis",
          text: replyText,
          date: stateRef.current.simDate,
          read: true,
          question: { kind: "conversa" },
          blocks: answer?.blocks,
          targetTab: answer?.targetTab,
          targetTool: answer?.targetTool,
          targetJuntosPart: answer?.targetJuntosPart,
          targetComunidadesPart: answer?.targetComunidadesPart,
          targetAfiliados: answer?.targetAfiliados,
          targetProfile: answer?.targetProfile,
          targetArea: answer?.targetArea,
        },
      ]);
      return replyText;
    }
  }

  function resolveAssistantNotice(
    messageId: string,
    dismissKeys: string[],
    confirmation?: string,
  ) {
    const base = stateRef.current;
    commit({
      ...base,
      noticeDismissedDate: null,
      noticeDismissedKeys: [
        ...new Set([...base.noticeDismissedKeys, ...dismissKeys]),
      ],
      assistantMessages: [
        ...base.assistantMessages.map((m) =>
          m.id === messageId && m.notice
            ? { ...m, read: true, notice: { ...m.notice, resolved: true } }
            : m,
        ),
        ...(confirmation
          ? [
              {
                id: `msg-assistente-${Date.now()}`,
                from: "jarvis" as const,
                text: confirmation,
                date: base.simDate,
                read: true,
              },
            ]
          : []),
      ].slice(-100),
    });
  }

  /* conversa nova, estilo ChatGPT: a anterior fica salva na
     lista da esquerda, intacta — nada some. A nova nasce com a
     pergunta do que está pendente hoje. */
  function newAssistantConversation() {
    const base = stateRef.current;
    const opener = assistantOpener(base);
    commit(
      startFreshAssistantConversation(base, {
        id: `msg-abertura-${base.simDate}-${Date.now()}`,
        from: "jarvis",
        text: opener.text,
        date: base.simDate,
        read: true,
        question: opener.question,
        blocks: opener.blocks,
      }),
    );
  }

  /* voltar numa conversa salva da lista: ela vira a aberta, com
     tudo que tinha — e continua de onde parou */
  function selectAssistantConversation(id: string) {
    const base = syncAssistantConversations(stateRef.current);
    const conversation = (base.assistantConversations ?? []).find(
      (c) => c.id === id,
    );
    if (!conversation) return;
    commit({
      ...base,
      assistantMessages: conversation.messages.map((m) => ({ ...m, read: true })),
      assistantActiveConversationId: conversation.id,
    });
  }

  /* excluir uma conversa salva (só a que a pessoa mandar, com
     confirmação na lista); se era a aberta, abre a seguinte */
  function deleteAssistantConversation(id: string) {
    const base = syncAssistantConversations(stateRef.current);
    const rest = (base.assistantConversations ?? []).filter((c) => c.id !== id);
    if (base.assistantActiveConversationId !== id) {
      commit({ ...base, assistantConversations: rest });
      return;
    }
    const next = rest[0];
    if (next) {
      commit({
        ...base,
        assistantConversations: rest,
        assistantMessages: next.messages.map((m) => ({ ...m, read: true })),
        assistantActiveConversationId: next.id,
      });
    } else {
      const opener = assistantOpener(base);
      const opening: AssistantMessage = {
        id: `msg-abertura-${base.simDate}-${Date.now()}`,
        from: "jarvis",
        text: opener.text,
        date: base.simDate,
        read: true,
        question: opener.question,
        blocks: opener.blocks,
      };
      const freshId = newAssistantConversationId();
      commit({
        ...base,
        assistantConversations: [
          {
            id: freshId,
            title: "Nova conversa",
            updatedAt: Date.now(),
            messages: [opening],
          },
        ],
        assistantMessages: [opening],
        assistantActiveConversationId: freshId,
      });
    }
  }

  function assistantNoticeAction(message: AssistantMessage) {
    const notice = message.notice;
    if (!notice?.actionKind) return;
    resolveAssistantNotice(message.id, notice.actionDismissKeys);
    setAssistantOpen(false);
    if (notice.actionKind === "focus") {
      if (simpleMode) {
        showSimNotice(
          "O Foco rápido fica no Modo Completo. Toque em Completo no topo de tudo para conhecer o plano.",
        );
        return;
      }
      if (!stateRef.current.focusTimer) handleStartFocus(focusDuration);
      openTool("foco", tab);
    } else if (notice.actionKind === "financas") {
      openTool("financas", tab);
    } else if (notice.actionKind === "review") {
      goReview();
    } else if (notice.actionKind === "juntos") {
      goJuntos("vitorias");
    } else if (notice.actionKind === "desafios") {
      goJuntos("desafios");
    } else if (notice.actionKind === "tarefas") {
      openTool("tarefas", tab);
    } else if (notice.actionKind === "habitos") {
      openHabits();
    }
  }
  return { openAssistantTarget, sendAssistantMessage, newAssistantConversation, selectAssistantConversation, deleteAssistantConversation };
}
