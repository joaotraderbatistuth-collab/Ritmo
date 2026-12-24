/* Área: assistente — tipos de aviso, pergunta, mensagem e conversa. No aplicativo real: `assistant_conversations` e `assistant_messages`, com o serviço de IA no servidor. */
import {
type SimState
} from "./estado";

export type AssistantActionKind =
  | "focus" | "financas" | "review" | "juntos" | "desafios"
  | "tarefas" | "habitos";

/* resposta em blocos coloridos e tocáveis (20/12/2026, pedido
   do Maurício: interativo, com cores, tarefa urgente em
   destaque, sem textão). O texto da mensagem vira a manchete
   curta; o detalhe mora nos blocos. Ação de bloco ou manda a
   frase que o motor já entende (command) ou abre a área certa
   (target) — nunca um link genérico. */
export type AssistantBlockTone =
  | "urgente" | "atencao" | "habitos" | "financas" | "meta" | "info" | "ok";

export interface AssistantBlockTarget {
  tab?: string;
  tool?: string;
  juntosPart?: string;
  comunidadesPart?: string;
  afiliados?: boolean;
  profile?: boolean;
  area?: string;
}

export interface AssistantBlockAction {
  label: string;
  command?: string;
  target?: AssistantBlockTarget;
}

export interface AssistantBlock {
  tone: AssistantBlockTone;
  title: string;
  text?: string;
  items?: string[];
  actions?: AssistantBlockAction[];
}

export interface AssistantNotice {
  taskId: string | null;
  taskTitle: string | null;
  actionLabel: string | null;
  actionKind: AssistantActionKind | null;
  dismissKeys: string[];
  actionDismissKeys: string[];
  resolved: boolean;
}

/* pergunta que o assistente pessoal fez e espera resposta na conversa:
   "hoje você tinha uma meta, você vai fazer?" — a pessoa responde
   tocando num botõezinho de quebra-gelo ("Já fiz: Ler", "Remarca
   pra amanhã") ou escrevendo/falando do jeito dela, e ele age
   sobre o estado real. Conversa de verdade, sem formulário. */
export interface AssistantQuestion {
  kind:
    | "meta-dia"
    | "foco-dia"
    | "tarefa"
    | "meta-grande"
    | "revisao"
    | "incentivar"
    | "aviso-acao"
    | "abrir"
    | "conversa";
  habitIds?: string[];
  taskId?: string;
  goalId?: string;
}

export interface AssistantMessage {
  id: string;
  from: "jarvis" | "me";
  text: string;
  date: string;
  read: boolean;
  notice?: AssistantNotice;
  question?: AssistantQuestion;
  /* blocos coloridos da resposta; sem eles, a tela monta
     blocos do próprio texto quando ele é longo */
  blocks?: AssistantBlock[];
  targetTab?: string;
  targetTool?: string;
  targetJuntosPart?: string;
  targetComunidadesPart?: string;
  targetAfiliados?: boolean;
  /* atalho direto: meu perfil público ou um tópico das comunidades */
  targetProfile?: boolean;
  /* área sobreposta: selos, liga, evolução, hábitos ou metas */
  targetArea?: string;
  targetCommunityId?: string;
  targetTopicId?: string;
}

/* conversa salva do assistente pessoal, no estilo ChatGPT: cada
   conversa fica guardada na lista da esquerda e a pessoa volta
   nela quando quiser — conversa nova nunca apaga a anterior.
   assistantMessages continua sendo o espelho da conversa aberta
   (avisos, contador e motor leem dele); a lista guarda todas. */
export interface AssistantConversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: AssistantMessage[];
}

/* título da conversa na lista: a primeira coisa que a pessoa
   pediu; sem pedido ainda, fica "Nova conversa" */
export function assistantConversationTitle(messages: AssistantMessage[]): string {
  const mine = messages.find((m) => m.from === "me" && m.text.trim());
  if (!mine) return "Nova conversa";
  const clean = mine.text.trim().replace(/\s+/g, " ");
  return clean.length > 44 ? `${clean.slice(0, 44).trimEnd()}…` : clean;
}

/* id único da conversa: relógio sozinho pode repetir no mesmo
   milissegundo (duas conversas com o mesmo id marcariam as duas
   como abertas na lista) */
export function newAssistantConversationId(): string {
  return `conversa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* mantém a lista de conversas em dia com o espelho da conversa
   aberta: toda escrita passa por commit, que chama isto — aviso
   novo, resposta, leitura, tudo cai na conversa certa e as
   outras ficam intactas. Estado antigo (sem lista) vira a
   primeira conversa, sem perder nada. */
export function syncAssistantConversations(state: SimState): SimState {
  const messages = state.assistantMessages.slice(-100);
  /* conversa antiga com id repetido ganha id próprio, para a
     lista nunca marcar duas como abertas */
  const seenIds = new Set<string>();
  const list = (state.assistantConversations ?? []).map((c) => {
    if (!seenIds.has(c.id)) {
      seenIds.add(c.id);
      return c;
    }
    const renamed = { ...c, id: newAssistantConversationId() };
    seenIds.add(renamed.id);
    return renamed;
  });
  const activeId = state.assistantActiveConversationId ?? null;
  const active = list.find((c) => c.id === activeId);
  if (!active) {
    if (messages.length === 0) {
      return list.length === 0 && activeId === null
        ? state
        : { ...state, assistantConversations: list, assistantActiveConversationId: null };
    }
    const created: AssistantConversation = {
      id: newAssistantConversationId(),
      title: assistantConversationTitle(messages),
      updatedAt: Date.now(),
      messages,
    };
    return {
      ...state,
      assistantMessages: messages,
      assistantConversations: [created, ...list].slice(0, 30),
      assistantActiveConversationId: created.id,
    };
  }
  if (JSON.stringify(active.messages) === JSON.stringify(messages)) {
    const deduped = list.some((c, i) => c !== (state.assistantConversations ?? [])[i]);
    if (!deduped && state.assistantMessages === messages) return state;
    return { ...state, assistantMessages: messages, assistantConversations: list };
  }
  const updated: AssistantConversation = {
    ...active,
    title: assistantConversationTitle(messages),
    updatedAt: Date.now(),
    messages,
  };
  const rest = list.filter((c) => c.id !== active.id);
  return {
    ...state,
    assistantMessages: messages,
    assistantConversations: [updated, ...rest].slice(0, 30),
  };
}

/* Entrar no assistente é sempre tela nova (pedido do Maurício
   em 20/12/2026): nunca volta para a conversa que estava aberta.
   A anterior fica salva na lista de conversas, acessível por
   lá, e a nova nasce só com a abertura do dia. Casca vazia não
   vira registro: se a anterior era só a abertura, sem a pessoa
   ter falado nada, ela é substituída em vez de empilhar "Nova
   conversa" vazia na lista a cada entrada — conversa de verdade,
   com fala da pessoa, fica guardada sempre. */
export function startFreshAssistantConversation(
  state: SimState,
  opening: AssistantMessage,
): SimState {
  const synced = syncAssistantConversations({
    ...state,
    assistantMessages: state.assistantMessages.map((m) => ({ ...m, read: true })),
  });
  const previous = (synced.assistantConversations ?? []).filter(
    (c) =>
      c.id !== synced.assistantActiveConversationId ||
      c.messages.some((m) => m.from === "me"),
  );
  const conversation: AssistantConversation = {
    id: newAssistantConversationId(),
    title: "Nova conversa",
    updatedAt: Date.now(),
    messages: [opening],
  };
  return {
    ...synced,
    assistantMessages: [opening],
    assistantConversations: [conversation, ...previous].slice(0, 30),
    assistantActiveConversationId: conversation.id,
  };
}

/* Versão do formato do estado salvo. Pensando na exportação para o
   aplicativo de verdade: quem importar lê esta versão e migra campo
   a campo, em vez de adivinhar. Campo novo entra opcional, com
   padrão no parseState — estado antigo nunca quebra ao abrir. */
