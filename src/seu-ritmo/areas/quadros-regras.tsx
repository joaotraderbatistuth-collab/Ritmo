/* Área: tarefas e quadros — cartão, quadro, etapas, matriz (quadrantes), prazo para realizar e prazo fatal. No aplicativo real: `boards`, `board_stages`, `cards`. */
import {
addDaysKey,
simulationDateLabel
} from "./formatacao";
import {
CalendarDays,
Flag
} from "lucide-react";
import {
normalizeVoice
} from "./navegacao-e-voz";

export type ColKey = string;

export interface BoardStage {
  id: ColKey;
  name: string;
  color: string;
  soft?: string;
  onColor?: string;
}

/* Matriz de Eisenhower, linguagem simples. Quadros e matriz são
   interligados de verdade (decisão de 19/12/2026): a tarefa é o
   próprio cartão do quadro (fonte única) e todo cartão tem
   prioridade na matriz — criar nos Quadros já entra na matriz,
   mover para Feito conclui a tarefa pendente lá, e concluir na
   matriz move o cartão para Feito aqui. Não existe cartão fora
   da matriz nem tarefa fora dos Quadros. */
export type QuadrantKey = "fazer" | "agendar" | "delegar" | "eliminar";

/* prioridade de quem nasce sem classificação (cartão antigo salvo
   antes da interligação, cartão por voz): Agendar — importante,
   sem pressa — até a pessoa mover de quadrante, na matriz ou no
   próprio cartão. */
export const DEFAULT_QUADRANT: QuadrantKey = "agendar";

export const QUADRANTS: {
  key: QuadrantKey;
  label: string;
  hint: string;
  color: string;
  /* texto legível sobre o cabeçalho colorido da seção */
  onColor: string;
  urgent: boolean;
  important: boolean;
}[] = [
  /* cores recalibradas a pedido do Maurício (20/12/2026), com folga
     entre os três tons quentes para não confundir nos iconezinhos
     das tarefas — bloco da Hoje, matriz, Quadros e onde a
     prioridade aparecer: vermelho bem vívido, puro (#ff0000) =
     fazer imediatamente; laranja normal (#ff8c00), afastado do
     vermelho para nunca parecer vermelho = agendar; amarelo bem
     mais claro (#ffe873), leve contra o laranja fechado = delegar;
     cinza = descartar */
  { key: "fazer", label: "Fazer imediatamente", hint: "urgente e importante", color: "#ff0000", onColor: "#ffffff", urgent: true, important: true },
  { key: "agendar", label: "Agendar", hint: "importante, sem pressa", color: "#ff8c00", onColor: "#2b1700", urgent: false, important: true },
  { key: "delegar", label: "Delegar", hint: "urgente, outra pessoa faz", color: "#ffe873", onColor: "#2b2100", urgent: true, important: false },
  { key: "eliminar", label: "Descartar", hint: "nem urgente, nem importante", color: "#9aa3a8", onColor: "#14181a", urgent: false, important: false },
];

/* urgente/importante da tarefa andam sempre junto com o quadrante:
   mover de quadrante na matriz atualiza os dois na hora, na fonte
   única (o cartão), então Quadros e tarefa mostram o mesmo. */
export function quadrantFlags(key: QuadrantKey): { urgent: boolean; important: boolean } {
  const q = QUADRANTS.find((item) => item.key === key);
  return { urgent: q?.urgent ?? false, important: q?.important ?? false };
}

/* garante a interligação: cartão sem prioridade ganha a padrão
   (com urgente/importante junto), para nunca ficar fora da matriz */
export function ensureQuadrant(card: BoardCard): BoardCard {
  if (card.quadrant) return card;
  return { ...card, quadrant: DEFAULT_QUADRANT, ...quadrantFlags(DEFAULT_QUADRANT) };
}

export function flagsLabel(key: QuadrantKey): string {
  const { urgent, important } = quadrantFlags(key);
  return `${urgent ? "urgente" : "não urgente"} · ${important ? "importante" : "não importante"}`;
}

export function formatTimeLabel(time?: string): string | null {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [hour = "0", minute = "00"] = time.split(":");
  const h = Number(hour);
  return minute === "00" ? `${h}h` : `${h}h${minute}`;
}

/* selo visível da data pra fazer (a primeira das duas datas) */
export function scheduledLabel(card: BoardCard, simDate: string): string | null {
  if (!card.scheduledDate) return null;
  const when =
    card.scheduledDate === simDate
      ? "hoje"
      : card.scheduledDate === addDaysKey(simDate, 1)
        ? "amanhã"
        : card.scheduledDate === addDaysKey(simDate, -1)
          ? "ontem"
          : simulationDateLabel(card.scheduledDate);
  const time = formatTimeLabel(card.scheduledTime);
  return `prazo para realizar: ${when}${time ? ` · ${time}` : ""}${card.inAgenda ? " · na agenda" : ""}`;
}

/* prazo fatal: a segunda data, o último dia possível. É ele que
   guia a ordem e o destaque de qualquer tarefa — com força maior
   em Fazer imediatamente (urgente e importante) e em Agendar (importante,
   sem pressa): vencido primeiro, depois o mais perto; sem prazo
   fatal, por último. Perto (até 3 dias), o assistente pessoal alerta. */
export function fatalDays(card: BoardCard, simDate: string): number | null {
  if (!card.fatalDeadline) return null;
  return Math.round(
    (new Date(`${card.fatalDeadline}T12:00:00`).getTime() -
      new Date(`${simDate}T12:00:00`).getTime()) /
      86400000,
  );
}

export function shortDateLabel(key: string): string {
  const [, month = "", day = ""] = key.split("-");
  return `${day}/${month}`;
}

export function fatalLabel(card: BoardCard, simDate: string): string | null {
  const days = fatalDays(card, simDate);
  if (days === null || !card.fatalDeadline) return null;
  if (days < -1) return `prazo fatal venceu há ${-days} dias (${shortDateLabel(card.fatalDeadline)})`;
  if (days === -1) return "prazo fatal venceu ontem";
  if (days === 0) return "prazo fatal: é hoje";
  if (days === 1) return "prazo fatal: resta 1 dia (amanhã)";
  return `prazo fatal: restam ${days} dias (${shortDateLabel(card.fatalDeadline)})`;
}

/* cor do prazo fatal: vencido/hoje/amanhã em vermelho forte,
   perto (até 3 dias) em dourado, longe discreto */
export function fatalColor(card: BoardCard, simDate: string): string {
  const days = fatalDays(card, simDate);
  if (days === null) return "var(--dim)";
  if (days <= 1) return "#ff5a6e";
  if (days <= 3) return "var(--gold)";
  return "var(--dim)";
}

/* as duas datas como selinhos limpos, sem poluir: dourado para o
   prazo para realizar, vermelho/dourado para o prazo fatal conforme
   a proximidade. Nos quadros vai o nome inteiro dos dois prazos;
   na matriz e na Hoje, a forma curta. */
export function TaskDatePills({
  card,
  simDate,
  compact = false,
}: {
  card: BoardCard;
  simDate: string;
  compact?: boolean;
}) {
  const fatal = fatalLabel(card, simDate);
  const days = fatalDays(card, simDate);
  if (!card.scheduledDate && !fatal) return null;
  const when = card.scheduledDate
    ? card.scheduledDate === simDate
      ? "hoje"
      : card.scheduledDate === addDaysKey(simDate, 1)
        ? "amanhã"
        : card.scheduledDate === addDaysKey(simDate, -1)
          ? "ontem"
          : shortDateLabel(card.scheduledDate)
    : null;
  const time = formatTimeLabel(card.scheduledTime);
  const fatalShort =
    days === null
      ? null
      : days < 0
        ? "fatal venceu"
        : days === 0
          ? "fatal: é hoje"
          : days === 1
            ? "fatal: resta 1d"
            : `fatal: restam ${days}d`;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {card.scheduledDate && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--gold)]">
          <CalendarDays size={12} aria-hidden />
          {compact
            ? `realizar ${when}${time ? ` · ${time}` : ""}`
            : scheduledLabel(card, simDate)}
        </span>
      )}
      {fatal && (
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
          style={{
            color: fatalColor(card, simDate),
            background:
              days !== null && days <= 1
                ? "rgba(255,90,110,0.16)"
                : days !== null && days <= 3
                  ? "var(--gold-soft)"
                  : "var(--surface)",
            border: `1px solid ${days !== null && days <= 1 ? "rgba(255,90,110,0.55)" : "var(--border)"}`,
          }}
        >
          <Flag size={12} aria-hidden />
          {compact ? fatalShort : fatal}
        </span>
      )}
    </span>
  );
}

export function compareByFatal(a: BoardCard, b: BoardCard): number {
  const fa = a.fatalDeadline ?? "9999-12-31";
  const fb = b.fatalDeadline ?? "9999-12-31";
  if (fa !== fb) return fa.localeCompare(fb);
  const sa = a.scheduledDate ?? "9999-12-31";
  const sb = b.scheduledDate ?? "9999-12-31";
  if (sa !== sb) return sa.localeCompare(sb);
  return Number(b.dueToday ?? false) - Number(a.dueToday ?? false);
}

/* sessão de foco rápido só combina com trabalho concentrado
   (escrever, estudar, planejar, revisar documento...). Tarefa rápida
   ou administrativa — pagar conta, ligar, comprar, marcar — o assistente pessoal
   sugere fazer agora em poucos minutos ou remarcar/agendar, nunca foco. */
export function taskFitsFocus(card: BoardCard): boolean {
  const title = normalizeVoice(card.title);
  const quickAdmin =
    /\b(pagar|pagamento|conta|boleto|ligar|telefonar|comprar|marcar|agendar|reservar|buscar|pegar|levar|trazer|imprimir|assinar|renovar|depositar|sacar|transferir|pix|enviar mensagem|responder mensagem|confirmar presenca|trocar lampada|regar|lavar|separar roupa)\b/;
  if (quickAdmin.test(title)) return false;
  const concentrated =
    /\b(escrever|redigir|estudar|planejar|revisar|analisar|desenvolver|programar|codificar|pesquisar|documento|relatorio|apresentacao|proposta|planilha|projeto|contrato|peticao|parecer|artigo|texto|roteiro|aula|prova|concurso|ler livro|ler capitulo|editar video|gravar video|montar plano|criar conteudo)\b|\bpreparar (apresentacao|reuniao|aula|proposta|documento|relatorio|defesa)\b/;
  return concentrated.test(title);
}

export interface BoardCard {
  id: string;
  title: string;
  col: ColKey;
  /* classificação na matriz: todo cartão tem uma (Quadros e
     matriz interligados); ausente só em estado antigo, que a
     leitura completa com DEFAULT_QUADRANT */
  quadrant?: QuadrantKey;
  /* espelho do quadrante, atualizado junto ao mover na matriz */
  urgent?: boolean;
  important?: boolean;
  /* aparece no bloco Tarefas de hoje da tela inicial */
  dueToday?: boolean;
  /* dia em que foi concluída (YYYY-MM-DD): feita continua visível
     na inicial até o fim desse dia; no dia seguinte sai da inicial
     (segue concluída nos Quadros). Não feita continua aparecendo. */
  doneDate?: string;
  /* remarcada pelo aviso do assistente pessoal para este dia (YYYY-MM-DD);
     quando o dia chega na simulação, volta para Tarefas de hoje */
  scheduledDate?: string;
  /* horário da agenda da simulação (HH:MM), quando a pessoa escolhe */
  scheduledTime?: string;
  /* a pessoa aceitou inserir na agenda ao remarcar (registro na
     simulação, sem integração externa) */
  inAgenda?: boolean;
  /* prazo fatal (YYYY-MM-DD): o último dia possível, depois da data
     pra fazer; guia ordem e destaque nas importantes */
  fatalDeadline?: string;
  /* meta maior à qual esta tarefa menor está ligada: a meta maior se
     quebra em tarefas e hábitos do dia a dia */
  bigGoalId?: string;
  /* etiquetas universais opcionais: a mesma lista vale para
     tarefa, cartão do quadro, meta e atividade; clicar na
     etiqueta abre para trocar, tirar ou criar outra */
  labels?: string[];
}

export interface Board {
  id: string;
  name: string;
  labels?: string[];
  stages?: BoardStage[];
  cards: BoardCard[];
}

export const DEFAULT_STAGES: BoardStage[] = [
  { id: "todo", name: "A fazer", color: "#ff0000", soft: "#3d0a0a", onColor: "#ffffff" },
  { id: "doing", name: "Fazendo", color: "#ffa62b", soft: "#38230a", onColor: "#2b1702" },
  { id: "done", name: "Feito", color: "#2fe08c", soft: "#06301f", onColor: "#10240f" },
];

export const STAGE_COLORS: { name: string; color: string }[] = [
  { name: "Vermelho", color: "#ff0000" },
  { name: "Laranja", color: "#ffa62b" },
  { name: "Verde", color: "#2fe08c" },
  { name: "Dourado", color: "#ffc21c" },
  { name: "Azul", color: "#7fb8e8" },
  { name: "Amarelo", color: "#ffd21f" },
  { name: "Roxo", color: "#b388ff" },
  { name: "Rosa", color: "#ff7ab6" },
  { name: "Teal", color: "#00c9a7" },
  { name: "Cinza", color: "#9aa3a8" },
];

/* cores fixas das três etapas de sempre, como o Maurício pediu:
   A fazer vermelho, Fazendo laranja, Feito verde — valem nas etapas,
   nos botões de voltar/avançar e onde a cor da etapa aparecer,
   inclusive em quadros já salvos com cores antigas. Etapa criada
   pela pessoa mantém a cor que ela escolheu. */
export const CANONICAL_STAGE_COLORS: Record<
  string,
  { color: string; soft: string; onColor: string }
> = {
  todo: { color: "#ff0000", soft: "#3d0a0a", onColor: "#ffffff" },
  doing: { color: "#ffa62b", soft: "#38230a", onColor: "#2b1702" },
  done: { color: "#2fe08c", soft: "#06301f", onColor: "#10240f" },
};

export function normalizeStage(stage: BoardStage): BoardStage {
  const canonical = CANONICAL_STAGE_COLORS[stage.id];
  return canonical ? { ...stage, ...canonical } : stage;
}

export function boardStages(board: Board): BoardStage[] {
  return board.stages && board.stages.length > 0
    ? board.stages.map(normalizeStage)
    : DEFAULT_STAGES.map((stage) => ({ ...stage }));
}

/* texto legível sobre a cor da etapa: escuro nas cores claras,
   branco nas escuras (inclusive cor personalizada) */
export function stageTextColor(color: string): string {
  const hex = color.replace("#", "");
  if (hex.length !== 6) return "#10240f";
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#10240f" : "#ffffff";
}

export function stageOnColor(stage: BoardStage): string {
  return stage.onColor ?? stageTextColor(stage.color);
}

/* primeira etapa aberta do quadro: onde tarefa nova/reaberta entra,
   mesmo se a etapa inicial foi renomeada ou excluída */
export function firstOpenStageId(board: Board): ColKey {
  return boardStages(board).find((stage) => stage.id !== "done")?.id ?? "done";
}

export function stageLabel(board: Board, col: ColKey): string {
  return boardStages(board).find((stage) => stage.id === col)?.name ?? col;
}

export const AVULSA_BOARD_NAME = "Tarefas avulsas";

/* tarefa sem quadro não fica órfã: entra no quadro padrão
   "Tarefas avulsas", criado automaticamente se ainda não existir */
export function ensureAvulsaBoard(boards: Board[]): { boards: Board[]; board: Board } {
  const existing = boards.find((b) => b.name === AVULSA_BOARD_NAME);
  if (existing) return { boards, board: existing };
  const board: Board = {
    id: `b-avulsas-${Date.now()}`,
    name: AVULSA_BOARD_NAME,
    stages: DEFAULT_STAGES.map((stage) => ({ ...stage })),
    cards: [],
  };
  return { boards: [...boards, board], board };
}


