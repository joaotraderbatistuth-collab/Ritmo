/* Assistente pessoal — conversa estilo chat. A resposta vem da ação `assistantChat` no servidor, só com os dados que o cliente manda; comando de ação executa no motor do aplicativo, nunca finge que executou. */
import {
ASSISTANT_LAUNCH_MODELS,
ASSISTANT_TOP_CHIPS,
assistantQuickReplies,
assistantTextBlocks
} from "./assistente";
import type {
AssistantBlock,
AssistantBlockAction,
AssistantBlockTone,
AssistantMessage
} from "./assistente-tipos";
import {
isSimpleMode,
type SimState
} from "./estado";
import {
AlertTriangle,
ArrowLeft,
Check,
CheckCircle2,
ChevronDown,
ChevronRight,
Flag,
Info,
MessagesSquare,
Mic,
Plus,
Repeat,
Send,
Target,
Trash2,
Volume2,
VolumeX,
Wallet,
X,
type LucideIcon
} from "lucide-react";
import {
useEffect,
useRef,
useState
} from "react";
import { POR_QUE_FAZER, PorQueFazer } from "./por-que-fazer";
import {
reviewDateLabel
} from "./revisao-regras";
import {
getSpeechRecognitionConstructor,
type SpeechRecognitionCtor,
type SpeechRecognitionLike
} from "./voz";

/* ---------- Assistente pessoal: conversa estilo ChatGPT ---------- */

/* A conversa é a tela (pedido do Maurício em 18/12/2026): em cima
   só botõezinhos pequenos pré-programados, embaixo as respostas
   curtas que nascem da pergunta da vez e o botão verdinho de
   falar no meio da caixa de escrever. As conversas ficam salvas
   na lista da esquerda — no celular ela abre como gaveta, na tela
   maior fica fixa ao lado, igual ao ChatGPT. Conversa nova nunca
   apaga a anterior — e entrar no assistente é sempre conversa
   nova, tela nova (20/12/2026): a anterior fica salva na lista,
   nunca reabre sozinha. */
/* cor e ícone de cada tom de bloco: urgente vermelho sempre
   primeiro, atenção âmbar, e cada área na sua cor */
const BLOCK_TONES: Record<
  AssistantBlockTone,
  { color: string; soft: string; icon: LucideIcon }
> = {
  urgente: { color: "var(--danger)", soft: "rgba(255,107,94,0.13)", icon: AlertTriangle },
  atencao: { color: "var(--orange)", soft: "rgba(255,176,46,0.13)", icon: Flag },
  habitos: { color: "var(--green)", soft: "rgba(47,224,140,0.12)", icon: Repeat },
  financas: { color: "var(--gold)", soft: "rgba(255,194,28,0.12)", icon: Wallet },
  meta: { color: "var(--purple)", soft: "rgba(177,140,255,0.13)", icon: Target },
  info: { color: "var(--blue)", soft: "rgba(94,200,230,0.12)", icon: Info },
  ok: { color: "var(--green)", soft: "rgba(47,224,140,0.12)", icon: CheckCircle2 },
};

function AssistantBlockCard({
  block,
  interactive,
  onAction,
}: {
  block: AssistantBlock;
  /* só a última resposta aceita toque: bloco antigo é registro,
     não botão que executa fora de contexto */
  interactive: boolean;
  onAction: (action: AssistantBlockAction) => void;
}) {
  const tone = BLOCK_TONES[block.tone] ?? BLOCK_TONES.info;
  const Icon = tone.icon;
  const items = Array.isArray(block.items)
    ? block.items.filter((item) => typeof item === "string" && item.trim())
    : [];
  const actions = interactive && Array.isArray(block.actions) ? block.actions : [];
  return (
    <section
      aria-label={block.title}
      className="rounded-3xl px-3.5 py-3 ring-1"
      style={{ background: tone.soft, ["--tw-ring-color" as string]: `color-mix(in srgb, ${tone.color} 40%, transparent)` }}
    >
      <p
        className="flex items-center gap-1.5 text-sm font-extrabold"
        style={{ color: tone.color }}
      >
        <Icon size={16} aria-hidden /> {block.title}
      </p>
      {block.text && (
        <p className="mt-1 text-base leading-snug">{block.text}</p>
      )}
      {items.length > 0 && (
        <ul className="mt-1.5 space-y-1">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-base leading-snug">
              <span
                aria-hidden
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: tone.color }}
              />
              <span className="min-w-0">{item}</span>
            </li>
          ))}
        </ul>
      )}
      {actions.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => onAction(action)}
              aria-label={
                action.target
                  ? `${action.label}: abrir a área certa`
                  : `Responder: ${action.label}`
              }
              className="flex min-h-11 items-center gap-1 rounded-full bg-[var(--surface)] px-3 text-sm font-extrabold ring-1"
              style={{ color: tone.color, ["--tw-ring-color" as string]: `color-mix(in srgb, ${tone.color} 50%, transparent)` }}
            >
              {action.label}
              {action.target && <ChevronRight size={16} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/* nome da área que a resposta aponta, para o botão de abrir
   dizer exatamente para onde vai */
function assistantTargetLabel(message: AssistantMessage): string | null {
  if (message.targetAfiliados) return "o Programa de afiliados";
  if (message.targetProfile) return "meu perfil";
  if (message.targetArea === "badges") return "os selos";
  if (message.targetArea === "ranking") return "o ranking";
  if (message.targetArea === "evolution") return "a evolução";
  if (message.targetArea === "habits") return "os hábitos";
  if (message.targetArea === "goals") return "as metas";
  if (message.targetTool === "revisao") return "a revisão";
  if (message.targetTool === "financas") return "Finanças";
  if (message.targetTool === "tarefas") return "as tarefas";
  if (message.targetTool === "atividades") return "as atividades";
  if (message.targetTool === "foco") return "o foco rápido";
  if (message.targetTool === "quadros") return "os quadros";
  if (message.targetJuntosPart === "desafios") return "os desafios";
  if (message.targetJuntosPart === "jogos") return "os jogos";
  if (message.targetComunidadesPart === "marketplace") return "o Marketplace";
  if (message.targetTab === "juntos") return "o Juntos";
  if (message.targetTab === "comunidades") return "as comunidades";
  if (message.targetTab === "ferramentas") return "Ferramentas";
  if (message.targetTab === "eu") return "o Eu";
  if (message.targetTab === "hoje") return "a Hoje";
  return null;
}

export function AssistantChat(props: {
  state: SimState;
  onClose: () => void;
  onSend: (text: string) => Promise<string>;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  /* link da resposta abre a área certa dela (20/12/2026):
     quem navega é o App, dono das abas e ferramentas */
  onOpenTarget: (message: AssistantMessage) => void;
}) {
  const { state } = props;
  const simpleMode = isSimpleMode(state);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [micNote, setMicNote] = useState("");
  const [supported] = useState(() => getSpeechRecognitionConstructor() !== null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wantListeningRef = useRef(false);
  const listenDeadlineRef = useRef(0);
  const silenceTimerRef = useRef<number | null>(null);
  const heardRef = useRef("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  /* lista de conversas salvas: gaveta no celular, fixa na tela maior */
  const [listOpen, setListOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  /* modelos de lançamento só aparecem sem microfone: tocar
     preenche o campo para ajustar, nunca lança sozinho */
  const [launchOpen, setLaunchOpen] = useState(false);
  const [resolvedOpen, setResolvedOpen] = useState(false);
  /* IA pensando: bolhinha de digitando enquanto a resposta vem */
  const [typing, setTyping] = useState(false);

  const conversations = [...(state.assistantConversations ?? [])].sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );
  const activeId = state.assistantActiveConversationId ?? null;

  const pendingHabitNames = state.habits.filter((h) => !h.doneToday).map((h) => h.name);
  const lastMessage = state.assistantMessages[state.assistantMessages.length - 1];
  /* contexto vivo para as respostas curtas nascerem do assunto:
     tarefa, meta, pessoa e lugar da pergunta da vez */
  const questionTaskTitle = lastMessage?.question?.taskId
    ? (state.boards
        .flatMap((b) => b.cards)
        .find((c) => c.id === lastMessage.question?.taskId)?.title ?? null)
    : (lastMessage?.notice?.taskTitle ?? null);
  const questionGoal = lastMessage?.question?.goalId
    ? state.bigGoals.find((g) => g.id === lastMessage.question?.goalId)
    : undefined;
  const targetLabel = lastMessage
    ? lastMessage.targetProfile
      ? "meu perfil"
      : lastMessage.targetArea === "badges"
        ? "os selos"
        : lastMessage.targetArea === "ranking"
          ? "o ranking"
          : lastMessage.targetArea === "evolution"
            ? "a evolução"
            : lastMessage.targetArea === "habits"
              ? "os hábitos"
              : lastMessage.targetArea === "goals"
                ? "as metas"
                : lastMessage.targetTool === "revisao"
                  ? "a revisão"
                  : lastMessage.targetTool === "financas"
                    ? "as finanças"
                    : lastMessage.targetTool === "tarefas"
                      ? "as tarefas"
                      : lastMessage.targetTool === "atividades"
                        ? "as atividades"
                        : lastMessage.targetTool === "foco"
                          ? "o foco"
                          : lastMessage.targetTab === "juntos"
                            ? "o Juntos"
                            : lastMessage.targetTab === "comunidades"
                              ? "as comunidades"
                              : lastMessage.targetTab === "eu"
                                ? "o Eu"
                                : lastMessage.targetTab === "hoje"
                                  ? "a Hoje"
                                  : lastMessage.notice?.actionKind === "review"
                                    ? "a revisão"
                                    : lastMessage.notice?.actionKind === "focus"
                                      ? "o foco"
                                      : lastMessage.notice?.actionKind === "financas"
                                        ? "as finanças"
                                        : lastMessage.notice?.actionKind === "juntos"
                                          ? "o Juntos"
                                          : lastMessage.notice?.actionKind === "desafios"
                                            ? "os desafios"
                                            : null
    : null;
  const quickReplies =
    lastMessage?.from === "jarvis"
      ? assistantQuickReplies({
          questionKind:
            lastMessage.question?.kind ??
            (lastMessage.notice && !lastMessage.notice.resolved ? "tarefa" : null),
          pendingHabitNames,
          awaitingConfirm: lastMessage.text.includes("Diga “confirmo”"),
          taskTitle: questionTaskTitle,
          goalName: questionGoal?.name ?? null,
          stepTitle: questionGoal?.plan.find((step) => !step.done)?.title ?? null,
          friendName:
            state.friends.find((f) => f.doneToday !== false && !f.cheered)?.name ?? null,
          targetLabel,
          lastText: lastMessage.text,
          simpleMode,
        })
      : [];

  const resolvedMessages = state.assistantMessages.filter(
    (message) => message.notice?.resolved,
  );
  const visibleMessages = resolvedOpen
    ? state.assistantMessages
    : state.assistantMessages.filter((message) => !message.notice?.resolved);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.assistantMessages.length, activeId, typing]);

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // já encerrado
      }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  function speak(message: string) {
    if (!soundOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "pt-BR";
      utterance.rate = 1.05;
      const voice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith("pt"));
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    } catch {
      // sem voz neste aparelho: a resposta em texto continua valendo
    }
  }

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    setDraft("");
    setMicNote("");
    setLaunchOpen(false);
    setTyping(true);
    try {
      const reply = await props.onSend(clean);
      if (reply) speak(reply);
    } finally {
      setTyping(false);
    }
  }

  function useLaunchModel(model: string) {
    setDraft(model);
    setLaunchOpen(false);
    inputRef.current?.focus();
  }

  /* botão verdinho de falar, embaixo no meio: um toque abre o
     microfone e a pessoa fala o lançamento ou o pedido inteiro;
     sem microfone neste aparelho, abre os modelos clicáveis */
  function toggleTalk() {
    if (listening) {
      stopListening();
      return;
    }
    if (supported) {
      setLaunchOpen(false);
      startListening();
    } else {
      setLaunchOpen((v) => !v);
      inputRef.current?.focus();
    }
  }

  function startListening() {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setLaunchOpen(true);
      setMicNote("Este aparelho não reconhece voz aqui. Toca num modelo ou escreve que eu respondo do mesmo jeito.");
      return;
    }
    wantListeningRef.current = true;
    listenDeadlineRef.current = Date.now() + 60000;
    heardRef.current = "";
    setMicNote("");
    openRecognition(Ctor);
  }

  function openRecognition(Ctor: SpeechRecognitionCtor) {
    if (!wantListeningRef.current) return;
    try {
      const recognition = new Ctor();
      recognition.lang = "pt-BR";
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;
      const baseTranscript = heardRef.current.trim();
      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result) continue;
          transcript += result[0].transcript;
        }
        const clean = [baseTranscript, transcript.trim()].filter(Boolean).join(" ");
        if (clean) {
          heardRef.current = clean;
          setDraft(clean);
          if (silenceTimerRef.current !== null) window.clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = window.setTimeout(() => {
            const phrase = heardRef.current.trim();
            if (phrase && wantListeningRef.current) {
              stopListening();
              send(phrase);
            }
          }, 4000);
        }
      };
      recognition.onerror = (event) => {
        if (
          event.error === "not-allowed" ||
          event.error === "service-not-allowed" ||
          event.error === "audio-capture"
        ) {
          stopListening();
          setLaunchOpen(true);
          setMicNote("Não consegui abrir o microfone. Toca num modelo ou escreve que eu respondo do mesmo jeito.");
        }
      };
      recognition.onend = () => {
        if (!wantListeningRef.current) {
          setListening(false);
          return;
        }
        if (Date.now() < listenDeadlineRef.current) {
          window.setTimeout(() => openRecognition(Ctor), 250);
        } else {
          wantListeningRef.current = false;
          setListening(false);
          if (!heardRef.current.trim()) {
            setMicNote("Parei de ouvir por aqui. Toque no botão verdinho quando quiser falar de novo.");
          }
        }
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      if (wantListeningRef.current && Date.now() < listenDeadlineRef.current) {
        window.setTimeout(() => openRecognition(Ctor), 600);
      } else {
        setListening(false);
      }
    }
  }

  function stopListening() {
    wantListeningRef.current = false;
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // já parado
    }
    recognitionRef.current = null;
    setListening(false);
  }

  function startNewConversation() {
    setListOpen(false);
    setConfirmDeleteId(null);
    setResolvedOpen(false);
    setLaunchOpen(false);
    setDraft("");
    props.onNewConversation();
  }

  function openConversation(id: string) {
    setListOpen(false);
    setConfirmDeleteId(null);
    setResolvedOpen(false);
    setLaunchOpen(false);
    setDraft("");
    props.onSelectConversation(id);
  }

  /* lista de conversas salvas, à esquerda como no ChatGPT */
  const conversationList = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 px-3 pb-2 pt-4">
        <p className="min-w-0 flex-1 text-base font-extrabold">Conversas</p>
        <button
          type="button"
          onClick={() => setListOpen(false)}
          aria-label="Fechar a lista de conversas"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] md:hidden"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={startNewConversation}
          aria-label="Começar uma conversa nova, mantendo as anteriores salvas na lista"
          className="btn-primary flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-extrabold"
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> Nova conversa
        </button>
      </div>
      <div
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3"
        aria-label="Conversas salvas com o assistente pessoal"
      >
        {conversations.length === 0 && (
          <p className="px-2 py-3 text-sm text-[var(--dim)]">
            Nenhuma conversa salva ainda. A que você começar fica guardada aqui.
          </p>
        )}
        {conversations.map((conversation) => {
          const active = conversation.id === activeId;
          const last = conversation.messages[conversation.messages.length - 1];
          const confirming = confirmDeleteId === conversation.id;
          return (
            <div
              key={conversation.id}
              className={`flex items-stretch gap-1 rounded-2xl ${
                active ? "bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/50" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => openConversation(conversation.id)}
                aria-current={active ? "true" : undefined}
                aria-label={`Abrir a conversa salva: ${conversation.title}${last ? `, ${reviewDateLabel(last.date, state.simDate).toLowerCase()}` : ""}${active ? ", conversa aberta agora" : ""}`}
                className="min-w-0 flex-1 rounded-2xl px-3 py-2 text-left"
              >
                <span
                  className={`block truncate text-sm font-bold ${
                    active ? "text-[var(--accent)]" : ""
                  }`}
                >
                  {conversation.title}
                </span>
                <span className="block truncate text-xs text-[var(--dim)]">
                  {last
                    ? `${reviewDateLabel(last.date, state.simDate)} · ${conversation.messages.length} ${conversation.messages.length === 1 ? "mensagem" : "mensagens"}`
                    : "Sem mensagens"}
                </span>
              </button>
              {confirming ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    props.onDeleteConversation(conversation.id);
                  }}
                  aria-label={`Confirmar excluir a conversa: ${conversation.title}`}
                  className="shrink-0 self-center rounded-full bg-[var(--danger-fill)]/15 px-3 text-sm font-bold text-[var(--danger)]"
                >
                  Excluir?
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(conversation.id)}
                  aria-label={`Excluir a conversa salva: ${conversation.title}`}
                  className="flex w-11 shrink-0 items-center justify-center self-center rounded-full text-[var(--dim)]"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  let lastDayShown = "";

  return (
    <div
      className="pagina-cheia fixed inset-0 z-40 bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Assistente pessoal: conversa que cobra com contexto, lança sem navegar e resume a semana, com as conversas salvas à esquerda"
    >
      <div className="mx-auto flex h-full w-full max-w-[430px] md:max-w-[960px]">
        {/* tela maior: lista fixa à esquerda, conversa ao lado */}
        <aside className="hidden w-[264px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] md:block">
          {conversationList}
        </aside>

        {/* celular: lista como gaveta sobre a conversa */}
        {listOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Fechar a lista de conversas"
              onClick={() => setListOpen(false)}
              className="absolute inset-0 h-full w-full bg-black/60"
            />
            <aside className="absolute inset-y-0 left-0 w-[80%] max-w-[300px] border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl">
              {conversationList}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col px-4 pb-safe-offset-36">
          <header className="flex items-center gap-2 pb-2 pt-3">
            <button
              type="button"
              onClick={() => setListOpen(true)}
              aria-label={`Conversas salvas: ${conversations.length} ${conversations.length === 1 ? "conversa guardada" : "conversas guardadas"}. Abrir a lista da esquerda.`}
              aria-expanded={listOpen}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent)] md:hidden"
            >
              <MessagesSquare size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={props.onClose}
              aria-label="Voltar"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]"
            >
              <ArrowLeft size={18} aria-hidden />
            </button>
            <h2
              className="min-w-0 flex-1 truncate text-base font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Assistente pessoal
            </h2>
            <button
              type="button"
              onClick={startNewConversation}
              aria-label="Nova conversa, mantendo as anteriores salvas na lista"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--accent)]"
            >
              <Plus size={18} strokeWidth={2.6} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Desligar resposta falada" : "Ligar resposta falada"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)]"
            >
              {soundOn ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
            </button>
          </header>

          {/* "por que fazer" abrindo a ferramenta, como nas
              outras (20/12/2026, à noite) */}
          <div className="mb-2 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/45 px-4 py-3">
            <PorQueFazer text={POR_QUE_FAZER.assistente} />
          </div>

          {/* atalhos pré-programados: botõezinhos pequenos numa
              linha só — a conversa fica com a tela quase toda */}
          <div
            className="flex flex-wrap gap-1.5 pb-2"
            role="group"
            aria-label="Atalhos rápidos do assistente"
          >
            {ASSISTANT_TOP_CHIPS.filter(
              (chip) => !simpleMode || chip.label !== "Revisão",
            ).map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => send(chip.command)}
                aria-label={chip.aria}
                className="flex min-h-11 items-center rounded-full bg-[var(--surface)] px-3 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-3"
            aria-label="Conversa com o assistente pessoal"
          >
            {resolvedMessages.length > 0 && (
              <button
                type="button"
                aria-expanded={resolvedOpen}
                aria-label={
                  resolvedOpen
                    ? "Esconder os avisos já resolvidos"
                    : `Ver ${resolvedMessages.length} ${resolvedMessages.length === 1 ? "aviso já resolvido" : "avisos já resolvidos"}`
                }
                onClick={() => setResolvedOpen((v) => !v)}
                className="mx-auto flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--dim)]"
              >
                <Check size={16} strokeWidth={3} className="text-[var(--green)]" aria-hidden />
                {resolvedMessages.length}{" "}
                {resolvedMessages.length === 1 ? "aviso resolvido" : "avisos resolvidos"}
                <ChevronDown
                  size={16}
                  aria-hidden
                  className={`transition-transform ${resolvedOpen ? "rotate-180" : ""}`}
                />
              </button>
            )}
            {visibleMessages.map((message) => {
              const showDay = message.date !== lastDayShown;
              lastDayShown = message.date;
              return (
                <div key={message.id} className="space-y-2.5">
                  {showDay && (
                    <p className="pt-1 text-center text-xs font-bold text-[var(--dim)]">
                      {reviewDateLabel(message.date, state.simDate)}
                    </p>
                  )}
                  {(() => {
                    /* resposta dele em blocos coloridos, sem
                       textão (20/12/2026): manchete curta, um
                       bloco por assunto, urgente em vermelho
                       primeiro e botão que abre a área certa */
                    const blocks =
                      message.from === "jarvis"
                        ? message.blocks && message.blocks.length > 0
                          ? message.blocks
                          : assistantTextBlocks(message.text)
                        : [];
                    const isLast =
                      message.id ===
                      visibleMessages[visibleMessages.length - 1]?.id;
                    const openLabel =
                      message.from === "jarvis" && isLast
                        ? assistantTargetLabel(message)
                        : null;
                    if (blocks.length === 0) {
                      return (
                        <div
                          className={`flex ${message.from === "me" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[86%] rounded-3xl px-4 py-3 md:max-w-[75%] ${
                              message.from === "me"
                                ? "rounded-br-lg bg-[var(--accent)] text-[var(--on-accent)]"
                                : "rounded-bl-lg bg-[var(--surface)]"
                            }`}
                          >
                            <p className="whitespace-pre-line text-base leading-snug">
                              {message.text}
                            </p>
                            {openLabel && (
                              <button
                                type="button"
                                onClick={() => props.onOpenTarget(message)}
                                aria-label={`Abrir ${openLabel}, a área desta resposta`}
                                className="mt-2 flex min-h-11 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 text-sm font-extrabold text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                              >
                                Abrir {openLabel}
                                <ChevronRight size={16} aria-hidden />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div className="flex justify-start">
                        <div className="w-full max-w-[94%] space-y-2 md:max-w-[82%]">
                          <p className="px-1 text-base font-bold leading-snug">
                            {message.text}
                          </p>
                          {blocks.map((block, index) => (
                            <AssistantBlockCard
                              key={`${block.title}-${index}`}
                              block={block}
                              interactive={isLast && !typing}
                              onAction={(action) => {
                                if (action.target) {
                                  props.onOpenTarget({
                                    ...message,
                                    targetTab: action.target.tab,
                                    targetTool: action.target.tool,
                                    targetJuntosPart: action.target.juntosPart,
                                    targetComunidadesPart:
                                      action.target.comunidadesPart,
                                    targetAfiliados: action.target.afiliados,
                                    targetProfile: action.target.profile,
                                    targetArea: action.target.area,
                                  });
                                } else if (action.command) {
                                  send(action.command);
                                }
                              }}
                            />
                          ))}
                          {openLabel &&
                            !blocks.some((block) =>
                              (block.actions ?? []).some((a) => a.target),
                            ) && (
                              <button
                                type="button"
                                onClick={() => props.onOpenTarget(message)}
                                aria-label={`Abrir ${openLabel}, a área desta resposta`}
                                className="flex min-h-11 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 text-sm font-extrabold text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                              >
                                Abrir {openLabel}
                                <ChevronRight size={16} aria-hidden />
                              </button>
                            )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>

          {typing && (
            <div className="flex justify-start pb-2" role="status" aria-label="Assistente digitando">
              <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg bg-[var(--surface)] px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)]"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
                <span className="sr-only">Assistente digitando…</span>
              </div>
            </div>
          )}

          {/* modelos de lançamento, só sem microfone: toca, ajusta
              o valor e envia — nunca lança dado inventado */}
          {launchOpen && (
            <div
              className="anim-rise mb-2 rounded-3xl bg-[var(--surface)] px-3.5 py-3"
              role="group"
              aria-label="Lançar sem navegar: toque num modelo e ajuste"
            >
              <p className="text-sm font-bold">Toca num modelo, ajusta e envia:</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ASSISTANT_LAUNCH_MODELS.filter(
                  (model) => !simpleMode || model !== "Já corri",
                ).map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => useLaunchModel(model)}
                    aria-label={`Usar como modelo de lançamento: ${model}. Preenche o campo para ajustar antes de enviar.`}
                    className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-3 text-sm font-medium text-[var(--accent)]"
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* respostas curtas da pergunta da vez, embaixo: umas
              três frases do assunto, tocou, executou */}
          {quickReplies.length > 0 && !listening && !typing && (
            <div
              className="flex flex-wrap gap-1.5 pb-2"
              role="group"
              aria-label="Responder clicando, com frases do assunto da vez"
            >
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => send(reply)}
                  aria-label={`Responder: ${reply}`}
                  className="flex min-h-11 items-center rounded-full bg-[var(--accent-soft)] px-3 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {micNote && (
            <p role="alert" className="pb-2 text-sm text-[var(--dim)]">
              {micNote}
            </p>
          )}
          {listening && (
            <p role="status" className="flex items-center gap-2 pb-2 text-sm font-medium text-[var(--accent)]">
              <span aria-hidden className="flex items-end gap-1">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 animate-bounce rounded-full bg-[var(--accent)]"
                    style={{ height: 12, animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
              Ouvindo… pode falar
            </p>
          )}

          <form
            className="flex items-center gap-2 pb-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <label htmlFor="assistente-mensagem" className="sr-only">
              Escrever para o assistente pessoal
            </label>
            <input
              id="assistente-mensagem"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={300}
              placeholder="Escreve aqui… “gastei 50 no mercado”"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            {/* botão verdinho de falar, menorzinho, no meio */}
            <button
              type="button"
              onClick={toggleTalk}
              aria-pressed={listening}
              aria-label={
                listening
                  ? "Parar de ouvir"
                  : supported
                    ? "Falar com o assistente: lançar por voz ou pedir falando"
                    : "Lançar por voz: abrir os modelos de lançamento"
              }
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                listening
                  ? "bg-[var(--danger-fill)] text-[#2b0f08]"
                  : "btn-primary"
              }`}
            >
              <Mic size={18} aria-hidden />
            </button>
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Enviar mensagem para o assistente pessoal"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-opacity ${
                draft.trim()
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface)] text-[var(--dim)] opacity-60"
              }`}
            >
              <Send size={18} aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

