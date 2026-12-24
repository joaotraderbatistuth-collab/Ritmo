/* Área: diário e revisão do dia — tipo, rascunho e leitura. seedReviews é SIMULAÇÃO. No aplicativo real: `daily_reviews`. */
import {
addDaysKey,
dateKey
} from "./formatacao";

/* Terceira escala da revisão (decisão de 19/12/2026): saiu o
   "Foco & Clareza", subjetivo demais para marcar; entrou o
   concreto "Consegui fazer o que planejei hoje", de 1 a 5,
   mantendo Energia e Humor. Registro antigo guardava o valor
   em `focus`; a leitura do estado migra para `planned`
   (simulacao-estado.ts), sem perder o histórico do gráfico. */
export const REVIEW_PLANNED_LABEL = "Consegui fazer o que planejei hoje";
export const REVIEW_PLANNED_SHORT = "Planejado";

/* Lembrete da Revisão do dia (20/12/2026, pedido do
   Maurício): por volta das 19h/19h30, horário programável na
   Personalização, o assistente lembra como notificação lá em
   cima — sem alerta na tela; tocar vai direto para a área da
   Revisão, sem abrir o assistente. Alerta na tela, só para
   algo bem importante. Uma vez por dia, e só se a revisão de
   hoje ainda não foi feita. No aplicativo real: notificação
   do aparelho no horário programado, abrindo a Revisão. */
export const DEFAULT_REVIEW_REMINDER_TIME = "19:30";

export function reviewReminderMinutes(time: string | undefined): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time ?? "");
  if (!match) {
    const [h = 19, m = 30] = DEFAULT_REVIEW_REMINDER_TIME.split(":").map(Number);
    return h * 60 + m;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function reviewReminderDue(input: {
  enabled: boolean;
  time: string | undefined;
  hasReviewToday: boolean;
  alreadyShownToday: boolean;
  nowMinutes: number;
}): boolean {
  if (!input.enabled || input.hasReviewToday || input.alreadyShownToday) {
    return false;
  }
  return input.nowMinutes >= reviewReminderMinutes(input.time);
}

export interface ReviewEntry {
  id: string;
  date: string; // YYYY-MM-DD (dia local do registro)
  energy: number; // 1 a 5
  mood: number; // 1 a 5
  planned: number; // 1 a 5 — "Consegui fazer o que planejei hoje"
  /* campo de texto da revisão em tela só (19/12/2026): o que
     vale repetir e torna o resto mais fácil. Registro antigo
     tinha isso separado em workedWell/madeEasier (entrevista);
     a tela junta os dois neste campo ao editar. */
  worthRepeating?: string;
  dontRepeat: string; // o que fiz hoje que não devo repetir (opcional)
  /* o que devo fazer para amanhã (opcional, 20/12/2026):
     campo próprio da revisão, aparece no Próximo passo da
     Hoje e pode virar tarefa; registro antigo já guardava
     texto aqui e ele volta a ser editável */
  nextStep: string;
  notes: string; // anotações gerais do dia (opcional)
  /* campos da entrevista antiga, só em registro velho: a tela
     junta os dois no campo vale repetir ao editar */
  madeEasier: string;
  workedWell: string;
  labels?: string[];
  updatedAt: string; // ISO
}


/* Blocos da tela inicial (aba Hoje): cada seção é um bloco independente
   e a pessoa organiza a ordem no modo Editar; a ordem fica salva. */
export function reviewDateLabel(key: string, refKey: string = dateKey()): string {
  if (key === refKey) return "Hoje";
  if (key === addDaysKey(refKey, -1)) return "Ontem";
  const d = new Date(`${key}T00:00:00`);
  const weekday = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  const rest = d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${rest}`;
}

export type ReviewDraft = Omit<ReviewEntry, "id" | "updatedAt">;

export function blankReview(date: string): ReviewDraft {
  return {
    date,
    energy: 3,
    mood: 3,
    planned: 3,
    worthRepeating: "",
    madeEasier: "",
    dontRepeat: "",
    workedWell: "",
    nextStep: "",
    notes: "",
  };
}

export function seedReviews(): ReviewEntry[] {
  const at = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(21, 30, 0, 0);
    return d;
  };
  const yesterday = at(1);
  const threeDaysAgo = at(3);
  // dias anteriores de exemplo, para a dashboard de variação já nascer
  // mostrando as três linhas subindo e descendo ao longo dos dias
  const earlier: { daysAgo: number; energy: number; mood: number; planned: number; notes: string }[] = [
    { daysAgo: 2, energy: 4, mood: 3, planned: 3, notes: "Fiz só parte do que planejei de manhã, mas recuperei no fim do dia." },
    { daysAgo: 5, energy: 3, mood: 4, planned: 3, notes: "Almoço tranquilo e tarde produtiva." },
    { daysAgo: 7, energy: 4, mood: 3, planned: 4, notes: "Treino cedo e agenda organizada." },
    { daysAgo: 9, energy: 2, mood: 2, planned: 3, notes: "Dia pesado; a caminhada no fim da tarde ajudou." },
    { daysAgo: 11, energy: 3, mood: 3, planned: 3, notes: "Manhã sem celular rendeu mais." },
    { daysAgo: 13, energy: 2, mood: 3, planned: 2, notes: "Comecei o dia devagar, mas fechei o essencial." },
  ];
  return [
    {
      id: `rev-${dateKey(yesterday)}`,
      date: dateKey(yesterday),
      energy: 4,
      mood: 4,
      planned: 3,
      worthRepeating: "Corri de manhã, com a roupa do treino separada na noite anterior — o dia rendeu bem melhor.",
      dontRepeat: "Abrir o celular logo ao acordar e perder a manhã.",
      madeEasier: "",
      workedWell: "",
      nextStep: "Começar pela tarefa mais importante, antes de abrir o celular.",
      notes: "Comecei logo pela tarefa mais importante e fechei o essencial.",
      updatedAt: yesterday.toISOString(),
    },
    ...earlier.slice(0, 1).map((p) => {
      const d = at(p.daysAgo);
      return {
        ...blankReview(dateKey(d)),
        id: `rev-${dateKey(d)}`,
        energy: p.energy,
        mood: p.mood,
        planned: p.planned,
        notes: p.notes,
        updatedAt: d.toISOString(),
      };
    }),
    {
      id: `rev-${dateKey(threeDaysAgo)}`,
      date: dateKey(threeDaysAgo),
      energy: 3,
      mood: 4,
      planned: 4,
      worthRepeating: "Anotei as três tarefas do dia num papel só e mantive a manhã sem olhar o celular.",
      dontRepeat: "Deixar o e-mail aberto o dia todo.",
      madeEasier: "",
      workedWell: "",
      nextStep: "Manter a manhã sem celular e anotar as três tarefas do dia.",
      notes: "Gratidão: jantar tranquilo em família.",
      updatedAt: threeDaysAgo.toISOString(),
    },
    ...earlier.slice(1).map((p) => {
      const d = at(p.daysAgo);
      return {
        ...blankReview(dateKey(d)),
        id: `rev-${dateKey(d)}`,
        energy: p.energy,
        mood: p.mood,
        planned: p.planned,
        notes: p.notes,
        updatedAt: d.toISOString(),
      };
    }),
  ];
}

