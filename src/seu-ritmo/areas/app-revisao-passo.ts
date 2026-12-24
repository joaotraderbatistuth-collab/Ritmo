/* Próximo passo da Revisão do dia na Hoje: o passo escrito na revisão de ontem guia o dia, o de hoje aparece como passo de amanhã, com ação direta (criar tarefa, marcar hábito, incentivar). Lê reviews e grava pela ação de tarefa/hábito de sempre. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { claimableChallenges } from "./desafios-regras";
import type { SimState } from "./estado";
import type { JuntosPart, Tab, ToolView } from "./navegacao-e-voz";
import { ensureAvulsaBoard, firstOpenStageId, quadrantFlags, type BoardCard } from "./quadros-regras";
import { reviewDateLabel } from "./revisao-regras";

export interface MontarProximoPassoRevisaoEntrada {
  state: SimState;
  doneCount: number;
  commit: (nextInput: SimState) => void;
  showSimNotice: (text: string, force?: boolean) => void;
  goJuntos: (part?: JuntosPart) => void;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  tab: Tab;
  toggleHabit: (id: string) => void;
  cheeredCount: number;
}

export function montarProximoPassoRevisao({ state, doneCount, commit, showSimNotice, goJuntos, openTool, tab, toggleHabit, cheeredCount }: MontarProximoPassoRevisaoEntrada) {
  /* o "próximo passo para amanhã" escrito na revisão aparece aqui na
     Hoje: o da última revisão antes de hoje guia o dia; o da revisão
     de hoje aparece como passo de amanhã depois de fechar o dia */
  const reviewStepBefore = state.reviews.find(
    (r) => r.date < state.simDate && r.nextStep.trim(),
  );
  const reviewStepToday = state.reviews.find(
    (r) => r.date === state.simDate && r.nextStep.trim(),
  );
  const habitGuidance =
    doneCount === 0
      ? "Comece pelo mais leve: meditar 5 minutos já mantém o dia vivo."
      : `Falta${state.goalTarget - doneCount === 1 ? "" : "m"} ${state.goalTarget - doneCount} hábito${state.goalTarget - doneCount === 1 ? "" : "s"} para a meta do dia. No seu ritmo.`;
  /* conexão Revisão -> Tarefas: o próximo passo escrito na revisão
     vira tarefa de hoje num toque (matriz + Quadros, fonte única);
     se já virou, o botão leva para as tarefas em vez de duplicar */
  const reviewStepTitle = reviewStepBefore?.nextStep.trim() ?? "";
  const reviewTaskExists =
    reviewStepTitle.length > 0 &&
    state.boards.some((b) =>
      b.cards.some(
        (c) =>
          c.col !== "done" &&
          c.title.trim().toLowerCase() === reviewStepTitle.toLowerCase(),
      ),
    );
  function createTaskFromReviewStep() {
    const title = reviewStepTitle.slice(0, 80);
    if (!title) return;
    const { boards, board } = ensureAvulsaBoard(state.boards);
    const card: BoardCard = {
      id: `c-${Date.now()}`,
      title,
      col: firstOpenStageId(board),
      quadrant: "agendar",
      ...quadrantFlags("agendar"),
      dueToday: true,
    };
    commit({
      ...state,
      boards: boards.map((b) =>
        b.id === board.id ? { ...b, cards: [...b.cards, card] } : b,
      ),
    });
    showSimNotice(
      `“${title}” virou tarefa de hoje — já está no bloco Tarefas de hoje, na matriz (Agendar) e nos Quadros.`,
    );
  }
  const nextStep: {
    title: string;
    text: string;
    fromReview: string | null;
    actionLabel: string | null;
    action: () => void;
    secondaryLabel: string | null;
    secondaryAction: () => void;
  } = claimableChallenges(state).length > 0
    ? {
        title: "Bônus esperando você",
        text: `Você cumpriu ${claimableChallenges(state).length === 1 ? "um desafio" : `${claimableChallenges(state).length} desafios`} e o bônus de +${claimableChallenges(state).reduce((sum, c) => sum + c.bonus, 0)} pontos entra sozinho na sua planta.`,
        fromReview: "Em Juntos → Desafios, com um toque.",
        actionLabel: "Ver desafios",
        action: () => goJuntos("desafios"),
        secondaryLabel: null,
        secondaryAction: () => {},
      }
    : !state.todayClosed
    ? reviewStepBefore
      ? {
          title: "O que você ainda pode fazer",
          text: reviewStepBefore.nextStep.trim(),
          fromReview: `Da sua revisão de ${reviewDateLabel(reviewStepBefore.date, state.simDate).toLowerCase()} · ${habitGuidance}`,
          actionLabel: reviewTaskExists
            ? "Ver nas tarefas de hoje"
            : "Virar tarefa de hoje",
          action: reviewTaskExists
            ? () => {
                openTool("tarefas", tab);
              }
            : createTaskFromReviewStep,
          secondaryLabel:
            doneCount === 0 && state.habits.some((h) => h.id === "meditar")
              ? "Marcar meditação"
              : null,
          secondaryAction: () => toggleHabit("meditar"),
        }
      : {
          title: "O que você ainda pode fazer",
          text: habitGuidance,
          fromReview: null,
          actionLabel:
            doneCount === 0 && state.habits.some((h) => h.id === "meditar")
              ? "Marcar meditação"
              : null,
          action: () => toggleHabit("meditar"),
          secondaryLabel: null,
          secondaryAction: () => {},
        }
    : cheeredCount < state.friends.length
      ? {
          title: "O que você ainda pode fazer",
          text: "Seu dia está fechado. Que tal incentivar alguém que também fez o dele?",
          fromReview: reviewStepToday
            ? `Para amanhã, da sua revisão de hoje: ${reviewStepToday.nextStep.trim()}`
            : null,
          actionLabel: "Ver Vitórias",
          action: () => goJuntos("vitorias"),
          secondaryLabel: null,
          secondaryAction: () => {},
        }
      : {
          title: "Tudo feito por hoje",
          text: "Corrente mantida e todo mundo incentivado. Amanhã a gente continua.",
          fromReview: reviewStepToday
            ? `Para amanhã, da sua revisão de hoje: ${reviewStepToday.nextStep.trim()}`
            : null,
          actionLabel: null,
          action: () => {},
          secondaryLabel: null,
          secondaryAction: () => {},
        };
  return { nextStep };
}
