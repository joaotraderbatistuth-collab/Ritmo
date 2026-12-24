/* Frase/reflexão da Revisão do dia (20/12/2026, pedido do
   Maurício): saiu do card inicial da Hoje e mora aqui, ligada
   a como foi o dia da pessoa. A escolha lê o que já foi
   colhido — revisão anterior (energia, humor, planejado e os
   textos), foco daquele dia e hábitos — de forma que, no dia
   seguinte, a frase tenha relação com o dia anterior: humor
   ou energia baixos chamam acolhimento, foco pendente ou
   pouco do planejado chama recomeço, foco cumprido e hábitos
   em dia chamam constância. Citação sempre com autor citado;
   a ponte embaixo da frase diz, com os dados da própria
   pessoa, por que ela veio. Sem registro anterior, a frase é
   de propósito e a ponte avisa que, a partir do próximo dia,
   ela nasce do dia anterior. No aplicativo real: mesma regra
   sobre daily_reviews + daily_focuses + hábitos do dia. */
import { addDaysKey } from "./formatacao";
import {
  dailyFocusForDate,
  resolveDailyFocus,
  type DailyFocus,
  type DailyFocusSource,
} from "./foco-do-dia-regras";
import type { ReviewEntry } from "./revisao-regras";

export type ReflectionTheme =
  | "acolhimento"
  | "recomeco"
  | "constancia"
  | "disciplina"
  | "coragem"
  | "proposito";

interface ReflectionQuote {
  text: string;
  author: string;
}

/* acervo que já era a frase do dia da Hoje, agora agrupado
   por tema para a escolha acompanhar o dia da pessoa */
export const REFLECTION_QUOTES: Record<ReflectionTheme, ReflectionQuote[]> = {
  acolhimento: [
    { text: "A paciência é amarga, mas seu fruto é doce.", author: "Jean-Jacques Rousseau" },
    { text: "Devagar se vai ao longe.", author: "Provérbio popular" },
    { text: "Mente sã em corpo são.", author: "Juvenal" },
    { text: "A primeira riqueza é a saúde.", author: "Ralph Waldo Emerson" },
    { text: "Cuide do seu corpo: é o único lugar que você tem para viver.", author: "Jim Rohn" },
  ],
  recomeco: [
    { text: "Comece onde você está. Use o que você tem. Faça o que você pode.", author: "Arthur Ashe" },
    { text: "O segredo de ir em frente é começar.", author: "Mark Twain" },
    { text: "Tudo parece impossível até que seja feito.", author: "Nelson Mandela" },
    { text: "Feito é melhor que perfeito.", author: "Sheryl Sandberg" },
    { text: "A jornada de mil milhas começa com um único passo.", author: "Lao Tsé" },
  ],
  constancia: [
    { text: "O sucesso é a soma de pequenos esforços repetidos dia após dia.", author: "Robert Collier" },
    { text: "A motivação faz você começar. O hábito faz você continuar.", author: "Jim Ryun" },
    { text: "Somos o que fazemos repetidamente. Excelência não é um ato, é um hábito.", author: "Will Durant" },
    { text: "Água mole em pedra dura, tanto bate até que fura.", author: "Provérbio popular" },
    { text: "Não importa quão devagar você vá, desde que não pare.", author: "Confúcio" },
  ],
  disciplina: [
    { text: "A disciplina é a ponte entre metas e realizações.", author: "Jim Rohn" },
    { text: "A energia e a persistência conquistam todas as coisas.", author: "Benjamin Franklin" },
    { text: "O futuro depende do que você faz hoje.", author: "Mahatma Gandhi" },
    { text: "A melhor maneira de prever o futuro é criá-lo.", author: "Peter Drucker" },
    { text: "Não espere. O tempo nunca será o ideal.", author: "Napoleon Hill" },
  ],
  coragem: [
    { text: "A coragem não é ausência de medo, é a vitória sobre ele.", author: "Nelson Mandela" },
    { text: "A sorte favorece os corajosos.", author: "Virgílio" },
    { text: "Impossível é só uma opinião.", author: "Paulo Coelho" },
    { text: "Acredite que você pode e já estará no meio do caminho.", author: "Theodore Roosevelt" },
  ],
  proposito: [
    { text: "Quem tem um porquê enfrenta qualquer como.", author: "Friedrich Nietzsche" },
    { text: "Não conte os dias, faça os dias contarem.", author: "Muhammad Ali" },
    { text: "É caminhando que se faz o caminho.", author: "Antonio Machado" },
    { text: "O que vale na vida não é o ponto de partida, e sim a caminhada.", author: "Cora Coralina" },
    { text: "Quem vai acompanhado vai mais longe.", author: "Provérbio africano" },
    { text: "Seja você mesmo; todos os outros já existem.", author: "Oscar Wilde" },
    { text: "A vida é o que acontece enquanto fazemos outros planos.", author: "John Lennon" },
    { text: "A única maneira de fazer um ótimo trabalho é amar o que você faz.", author: "Steve Jobs" },
  ],
};

export interface ReviewReflection {
  quote: string;
  author: string;
  theme: ReflectionTheme;
  heading: string;
  /* por que esta frase, com os dados da própria pessoa */
  bridge: string;
  /* dia que alimentou a escolha (YYYY-MM-DD), null sem registro */
  basedOnDate: string | null;
}

export interface ReflectionSource extends DailyFocusSource {
  reviews: ReviewEntry[];
  dailyFocuses?: DailyFocus[];
  habits: { id: string; name: string; doneToday: boolean }[];
}

function quoteFor(theme: ReflectionTheme, date: string): ReflectionQuote {
  const list = REFLECTION_QUOTES[theme];
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const index = ((days % list.length) + list.length) % list.length;
  return list[index] ?? list[0] ?? { text: "", author: "" };
}

function shortText(text: string, max = 90): string {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/* reflexão para o dia `date` da Revisão, a partir do dia
   anterior a ele: revisão anterior mais recente, foco
   daquele dia e, sendo hoje, os hábitos já marcados */
export function reviewReflection(
  source: ReflectionSource,
  date: string,
  simDate: string,
): ReviewReflection {
  const previousDate = addDaysKey(date, -1);
  const previousReview =
    [...source.reviews]
      .filter((r) => r.date < date)
      .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;
  const basedOnDate = previousReview?.date ?? null;
  const isYesterday = basedOnDate === previousDate;
  const dayWord = isYesterday ? "ontem" : "no seu último dia registrado";
  const focusDate = basedOnDate ?? previousDate;
  const focus = dailyFocusForDate(source.dailyFocuses, focusDate);
  const resolvedFocus = focus ? resolveDailyFocus(source, focus) : null;
  const habitsTotal = source.habits.length;
  const habitsDone = source.habits.filter((h) => h.doneToday).length;
  const habitsToday =
    date === simDate && habitsTotal > 0
      ? { done: habitsDone, total: habitsTotal }
      : null;

  const signals: string[] = [];
  if (previousReview) {
    signals.push(
      `energia ${previousReview.energy}/5, humor ${previousReview.mood}/5 e planejado ${previousReview.planned}/5 ${dayWord}`,
    );
  }
  if (resolvedFocus) {
    signals.push(
      resolvedFocus.done
        ? `o foco “${shortText(resolvedFocus.title, 60)}” foi cumprido`
        : `o foco “${shortText(resolvedFocus.title, 60)}” ficou pendente`,
    );
  }
  if (habitsToday && habitsToday.done > 0) {
    signals.push(
      `${habitsToday.done} de ${habitsToday.total} ${habitsToday.total === 1 ? "hábito já marcado" : "hábitos já marcados"} hoje`,
    );
  }

  let theme: ReflectionTheme = "proposito";
  let reason =
    "Uma frase de propósito para fechar o dia olhando para o caminho, não só para a lista.";
  if (previousReview && previousReview.mood <= 2) {
    theme = "acolhimento";
    reason = `O humor ${dayWord} ficou em ${previousReview.mood}/5: hoje a frase é de acolhimento, sem cobrança.`;
  } else if (previousReview && previousReview.energy <= 2) {
    theme = "acolhimento";
    reason = `A energia ${dayWord} ficou em ${previousReview.energy}/5: hoje a frase pede cuidado com o corpo antes de qualquer meta.`;
  } else if (
    (resolvedFocus && !resolvedFocus.done) ||
    (previousReview && previousReview.planned <= 2)
  ) {
    theme = "recomeco";
    reason =
      resolvedFocus && !resolvedFocus.done
        ? `O foco ${dayWord} ficou pendente: a frase de hoje é de recomeço leve, um passo de cada vez.`
        : `Pouco do planejado saiu ${dayWord} (${previousReview?.planned}/5): a frase de hoje é de recomeço leve, um passo de cada vez.`;
  } else if (
    resolvedFocus?.done &&
    previousReview &&
    previousReview.planned >= 4
  ) {
    theme = "constancia";
    reason = `Foco cumprido e planejado em ${previousReview.planned}/5 ${dayWord}: a frase de hoje celebra a constância que já está funcionando.`;
  } else if (previousReview?.dontRepeat.trim()) {
    theme = "disciplina";
    reason = `Você anotou ${dayWord} não repetir: “${shortText(previousReview.dontRepeat)}”. A frase de hoje reforça esse combinado com você.`;
  } else if (previousReview?.worthRepeating?.trim()) {
    theme = "constancia";
    reason = `Você anotou ${dayWord} que vale repetir: “${shortText(previousReview.worthRepeating)}”. A frase de hoje é sobre manter esse ritmo.`;
  } else if (
    habitsToday &&
    habitsToday.done > 0 &&
    habitsToday.done / habitsToday.total >= 0.6
  ) {
    theme = "constancia";
    reason = `Com ${habitsToday.done} de ${habitsToday.total} hábitos já marcados hoje, a frase é sobre a força do que se repete.`;
  } else if (previousReview?.nextStep.trim()) {
    theme = "disciplina";
    reason = `Seu passo anotado ${dayWord} foi: “${shortText(previousReview.nextStep)}”. A frase de hoje acompanha esse passo.`;
  } else if (!previousReview && !resolvedFocus) {
    reason =
      "Ainda sem revisão anterior para ligar a frase ao seu dia: a partir de amanhã, ela nasce de como foi o dia anterior — energia, humor, foco e hábitos.";
  }

  const quote = quoteFor(theme, date);
  const bridge = signals.length
    ? `Pelo que ficou registrado — ${signals.join("; ")}. ${reason}`
    : reason;
  return {
    quote: quote.text,
    author: quote.author,
    theme,
    heading: previousReview
      ? isYesterday
        ? "Reflexão pelo seu dia de ontem"
        : "Reflexão pelo seu último dia registrado"
      : "Reflexão para fechar o dia",
    bridge,
    basedOnDate,
  };
}
