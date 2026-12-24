/* Navegação (abas e partes) e entendimento do comando de voz — a parte que interpreta a frase antes de executar. No aplicativo real a interpretação continua no cliente ou vira intenção tipada no serviço do assistente; executar é sempre da área dona. */
import {
type SimState
} from "./estado";
import {
simulationReferenceDate
} from "./financas-regras";
import {
addDaysKey,
dateKey
} from "./formatacao";
import {
type Habit,
type IconKey
} from "./habitos-tipos";
import {
type Board,
type BoardCard,
type QuadrantKey
} from "./quadros-regras";

/* ---------- assistente de voz: entendimento do comando ---------- */

export type Tab = "hoje" | "juntos" | "comunidades" | "ferramentas" | "eu";
export const TAB_LABELS: Record<Tab, string> = {
  hoje: "Hoje",
  juntos: "Juntos",
  comunidades: "Praça",
  ferramentas: "Ferramentas",
  eu: "Eu",
};
/* "tarefas-concluidas": página própria das concluídas, aberta
   pelo link em Tarefas (20/12/2026), nos dois modos */
export type ToolView = "menu" | "financas" | "quadros" | "quadro" | "tarefas" | "tarefas-concluidas" | "atividades" | "foco" | "foco-do-dia" | "revisao" | "vida";
/* Juntos em três partes: Vitórias (o feed), Desafios e Jogos */
export type JuntosPart = "vitorias" | "desafios" | "jogos";
/* Comunidades em duas partes: Fórum (conversa) e Marketplace
   (venda) — lado a lado, sem misturar um com o outro */
export type ComunidadesPart = "forum" | "marketplace";

export interface VoiceTarget {
  tab: Tab;
  toolView?: ToolView;
  boardId?: string;
  juntosPart?: JuntosPart;
  comunidadesPart?: ComunidadesPart;
  /* abrir direto o programa de afiliados, no Eu */
  afiliados?: boolean;
}

export interface VoiceResult {
  ok: boolean;
  message: string;
  target?: VoiceTarget;
  showTarget?: boolean;
}

export function normalizeVoice(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^assistente\s+/, "")
    .replace(/\bpor favor\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function capitalize(text: string): string {
  const t = text.trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

export const NUM_WORDS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7,
  oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14,
  quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20,
  trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80,
  noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400,
  quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900,
};

export function parseVoiceAmount(text: string): number | null {
  const digit = text.match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/);
  if (digit) {
    const raw = digit[0];
    const value = raw.includes(",")
      ? Number(raw.replace(/\./g, "").replace(",", "."))
      : Number(raw);
    if (Number.isFinite(value) && value > 0) return value;
  }
  let total = 0;
  let current = 0;
  let found = false;
  for (const token of text.split(" ")) {
    if (token === "mil") {
      total += (current || 1) * 1000;
      current = 0;
      found = true;
    } else if (NUM_WORDS[token] !== undefined) {
      current += NUM_WORDS[token];
      found = true;
    } else if (token === "e" && found) {
      continue;
    } else if (found) {
      break;
    }
  }
  const value = total + current;
  return found && value > 0 ? value : null;
}

export function inferCategory(text: string, categories: string[]): string {
  const explicit = categories.find((c) => text.includes(normalizeVoice(c)));
  if (explicit) return explicit;
  const rules: [string, RegExp][] = [
    ["Alimentação", /mercado|supermercado|padaria|restaurante|lanche|comida|feira|acougue|pizza/],
    ["Transporte", /gasolina|combustivel|uber|onibus|transporte|estacionamento|pedagio|carro/],
    ["Moradia", /aluguel|condominio|conta de luz|internet|moradia|iptu/],
    ["Saúde", /farmacia|remedio|medico|dentista|saude|exame|plano de saude/],
    ["Trabalho", /salario|trabalho|cliente|freela|extra|honorarios/],
    ["Lazer", /cinema|show|lazer|viagem|livro|jogo|streaming/],
  ];
  for (const [category, pattern] of rules) {
    if (pattern.test(text)) return category;
  }
  return "Outros";
}

export function financeDescription(raw: string, type: "in" | "out", category: string): string {
  const amountMatch = raw.match(/\d[\d.,]*/);
  if (amountMatch && amountMatch.index !== undefined) {
    const after = raw
      .slice(amountMatch.index + amountMatch[0].length)
      .replace(/^\s*(reais|real|conto|contos)?\s*/i, "")
      .replace(/^(no|na|em|de|do|da|com|para|pra|pro|pelo|pela)\s+/i, "")
      .replace(/^(um|uma|o|a)\s+/i, "")
      .replace(/[.!?]+$/, "")
      .trim();
    if (after) return capitalize(after.slice(0, 50));
    const before = raw
      .slice(0, amountMatch.index)
      .replace(/^(assistente[, ]*)?(gastei|paguei|comprei|recebi|ganhei|entrou|saiu|entrada|saída|saida|despesa|receita|gasto|lança|lanca|lançar|lancar)\s+/i, "")
      .replace(/^(um|uma|o|a)\s+/i, "")
      .replace(/\s+(por|de|em|no|na)$/i, "")
      .trim();
    if (before && !/^(reais|real)$/i.test(before)) return capitalize(before.slice(0, 50));
  }
  return type === "in" ? "Receita" : category === "Outros" ? "Gasto" : category;
}

export const HABIT_VOICE: Record<IconKey, string[]> = {
  run: ["corri", "corrida", "correr", "correu", "corro"],
  book: ["li", "ler", "leitura", "livro", "paginas", "capitulo"],
  dumbbell: ["treinei", "treino", "treinar", "academia", "musculacao", "exercicio", "me exercitei"],
  meditate: ["meditei", "meditar", "meditacao"],
  walk: ["caminhei", "caminhada", "caminhar", "andei"],
  water: ["bebi agua", "agua", "hidratei"],
  music: ["toquei", "musica", "violao", "piano", "cantei"],
  write: ["escrevi", "escrever", "escrita"],
  bike: ["pedalei", "pedalar", "bicicleta", "bike", "ciclismo"],
  moon: ["dormi", "dormir", "sono"],
  coffee: ["cafe"],
  sun: ["sol", "acordei cedo"],
  custom: [],
};

export function matchHabit(habits: Habit[], text: string): Habit | null {
  const tokens = new Set(text.split(" "));
  let best: Habit | null = null;
  let bestScore = 0;
  for (const habit of habits) {
    let score = 0;
    const nameNorm = normalizeVoice(habit.name);
    if (text.includes(nameNorm)) score += 5;
    for (const token of nameNorm.split(" ")) {
      if (token.length > 2 && tokens.has(token)) score += 3;
    }
    for (const keyword of HABIT_VOICE[habit.icon] ?? []) {
      if (keyword.includes(" ") ? text.includes(keyword) : tokens.has(keyword)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = habit;
    }
  }
  return bestScore > 0 ? best : null;
}

/* quadrante dito por voz: pelo nome ("para agendar") ou pelas
   respostas ("não urgente e importante") */
export function parseQuadrantVoice(text: string): QuadrantKey | null {
  if (/\bfazer (agora|imediatamente)\b/.test(text)) return "fazer";
  if (/\bagendar\b/.test(text)) return "agendar";
  if (/\bdelegar\b/.test(text)) return "delegar";
  if (/\b(eliminar|descartar)\b/.test(text)) return "eliminar";
  const mentionsUrgent = /\burgente\b/.test(text);
  const mentionsImportant = /\bimportante\b/.test(text);
  if (!mentionsUrgent && !mentionsImportant) return null;
  const urgent = mentionsUrgent && !/\b(nao|nem) urgente\b/.test(text);
  const important = mentionsImportant && !/\b(nao|nem) importante\b/.test(text);
  return urgent && important
    ? "fazer"
    : important
      ? "agendar"
      : urgent
        ? "delegar"
        : "eliminar";
}

/* acha a tarefa citada no comando, ignorando as palavras do comando
   ("move a tarefa X para agendar", "remarca X para amanhã às 9h") */
export function findVoiceTask(
  state: SimState,
  text: string,
): { board: Board; card: BoardCard } | null {
  const stop = new Set([
    "move", "mover", "muda", "mudar", "passa", "passar", "troca", "trocar",
    "coloca", "colocar", "remarca", "remarcar", "reagenda", "reagendar",
    "agenda", "agendar", "insere", "inserir", "conclui", "concluir",
    "termina", "terminar", "finaliza", "finalizar", "marca", "marcar",
    "tarefa", "tarefas", "cartao", "para", "pra", "pro", "quadrante",
    "matriz", "fazer", "agora", "imediatamente", "delegar", "eliminar", "descartar", "urgente",
    "importante", "nao", "nem", "hoje", "amanha", "depois", "semana",
    "que", "vem", "dia", "dias", "segunda", "terca", "quarta", "quinta",
    "sexta", "sabado", "domingo", "feira", "proxima", "proximo", "as",
    "hora", "horas", "minutos", "na", "no", "sem", "a", "o", "de", "da",
    "do", "e", "me", "por", "favor", "como", "feita", "feito", "mim",
    "essa", "esse", "isso", "esta", "este",
  ]);
  const wantedTokens = text
    .split(" ")
    .filter((token) => token.length > 1 && !stop.has(token) && !/^\d+$/.test(token));
  const wanted = wantedTokens.join(" ");
  const all = state.boards.flatMap((board) =>
    board.cards.map((card) => ({ board, card })),
  );
  const ordered = [
    ...all.filter(({ card }) => card.quadrant),
    ...all.filter(({ card }) => !card.quadrant),
  ];
  let best: { board: Board; card: BoardCard } | null = null;
  let bestScore = 0;
  for (const item of ordered) {
    const title = normalizeVoice(item.card.title);
    let score = 0;
    if (wanted && title.includes(wanted)) score += 10;
    if (wanted && wanted.includes(title)) score += 10;
    for (const token of wantedTokens) {
      if (token.length > 2 && title.split(" ").includes(token)) score += 3;
      else if (token.length > 3 && title.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return bestScore >= 3 ? best : null;
}

/* dia dito por voz: hoje, amanhã, depois de amanhã, daqui a X dias,
   semana que vem, dia da semana ou "dia 20" */
export function parseVoiceDate(text: string, simDate: string): string | null {
  if (/\bdepois de amanha\b/.test(text)) return addDaysKey(simDate, 2);
  if (/\bamanha\b/.test(text)) return addDaysKey(simDate, 1);
  if (/\bsemana que vem\b/.test(text)) return addDaysKey(simDate, 7);
  const inDays = text.match(/\bdaqui a (\d+|[a-z]+) dias?\b/);
  if (inDays?.[1]) {
    const days = /^\d+$/.test(inDays[1]) ? Number(inDays[1]) : NUM_WORDS[inDays[1]];
    if (days && days >= 1 && days <= 60) return addDaysKey(simDate, days);
  }
  const weekdays: [string, number][] = [
    ["domingo", 0],
    ["segunda", 1],
    ["terca", 2],
    ["quarta", 3],
    ["quinta", 4],
    ["sexta", 5],
    ["sabado", 6],
  ];
  for (const [name, weekday] of weekdays) {
    if (new RegExp(`\\b${name}\\b`).test(text)) {
      const today = simulationReferenceDate(simDate).getDay();
      let diff = (weekday - today + 7) % 7;
      if (diff === 0 && /\bproxima\b|\bproximo\b/.test(text)) diff = 7;
      return addDaysKey(simDate, diff);
    }
  }
  const dayOfMonth = text.match(/\bdia (\d{1,2})\b/);
  if (dayOfMonth?.[1]) {
    const day = Number(dayOfMonth[1]);
    if (day >= 1 && day <= 31) {
      const sim = simulationReferenceDate(simDate);
      const thisMonth = dateKey(
        new Date(
          sim.getFullYear(),
          sim.getMonth(),
          Math.min(day, new Date(sim.getFullYear(), sim.getMonth() + 1, 0).getDate()),
        ),
      );
      if (thisMonth >= simDate) return thisMonth;
      const next = new Date(sim.getFullYear(), sim.getMonth() + 1, 1);
      return dateKey(
        new Date(
          next.getFullYear(),
          next.getMonth(),
          Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()),
        ),
      );
    }
  }
  if (/\bhoje\b/.test(text)) return simDate;
  return null;
}

/* horário dito por voz: "às 9h", "14h30", "às 9:30", "às nove horas",
   meio-dia, meia-noite. Devolve HH:MM. */
export function parseVoiceTime(text: string): string | null {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (/\bmeio dia\b/.test(text)) return "12:00";
  if (/\bmeia noite\b/.test(text)) return "00:00";
  const colon = text.match(/\b(\d{1,2}):(\d{2})\b/);
  if (colon?.[1] && colon[2]) {
    const hour = Number(colon[1]);
    const minute = Number(colon[2]);
    if (hour <= 23 && minute <= 59) return `${pad(hour)}:${pad(minute)}`;
  }
  const withH = text.match(/\b(\d{1,2})\s*h(?:\s*(\d{2}))?\b/);
  if (withH?.[1]) {
    const hour = Number(withH[1]);
    const minute = withH[2] ? Number(withH[2]) : 0;
    if (hour <= 23 && minute <= 59) return `${pad(hour)}:${pad(minute)}`;
  }
  const atHour = text.match(/\bas (\d{1,2})(?:\s*horas?)?\b/);
  if (atHour?.[1]) {
    const hour = Number(atHour[1]);
    if (hour <= 23) return `${pad(hour)}:00`;
  }
  const wordHour = text.match(/\bas ([a-z]+)(?:\s*horas?)?\b/);
  if (wordHour?.[1]) {
    const hour = NUM_WORDS[wordHour[1]];
    if (hour !== undefined && hour <= 23) return `${pad(hour)}:00`;
  }
  const bareWordHour = text.match(/\b([a-z]+) horas\b/);
  if (bareWordHour?.[1]) {
    const hour = NUM_WORDS[bareWordHour[1]];
    if (hour !== undefined && hour <= 23) return `${pad(hour)}:00`;
  }
  return null;
}

