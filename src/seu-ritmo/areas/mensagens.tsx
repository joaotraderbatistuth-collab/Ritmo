/* Mensagens privadas e caixa de avisos. No aplicativo real: `messages` e `notifications`, com bloqueio valendo para os dois lados. */
import {
Avatar,
DeleteConfirm
} from "./compartilhado";
import {
communityAuthor
} from "./comunidades";
import {
type SimState
} from "./estado";
import {
ArrowLeft,
Award,
Bell,
Bot,
Check,
ChevronRight,
Heart,
Mail,
MessagesSquare,
Send,
Trash2,
X
} from "lucide-react";
import {
type PrivateMessage
} from "./pessoas";
import {
COMPLIMENT_TYPES
} from "./pessoas-reconhecimento";
import {
useEffect,
useRef,
useState
} from "react";

export function PrivateMessagesArea({
  state,
  initialPersonId,
  onClose,
  onOpenPersonProfile,
  onSendPrivate,
  onMarkPrivateRead,
  onDeleteConversation,
  typingPersonId,
  onSelectPerson,
}: {
  state: SimState;
  initialPersonId: string | null;
  onClose: () => void;
  onOpenPersonProfile: (id: string) => void;
  onSendPrivate: (personId: string, text: string) => void;
  onMarkPrivateRead: (personId: string) => void;
  onDeleteConversation: (personId: string) => void;
  /* quem está digitando a resposta agora, em tempo real */
  typingPersonId: string | null;
  onSelectPerson: (personId: string) => void;
}) {
  const groups = (() => {
    const byPerson = new Map<string, PrivateMessage[]>();
    state.privateMessages.forEach((m) => {
      const list = byPerson.get(m.personId) ?? [];
      list.push(m);
      byPerson.set(m.personId, list);
    });
    const sorted = [...byPerson.entries()]
      .map(([personId, messages]) => ({
        personId,
        messages,
        last: messages[messages.length - 1],
        lastIndex: state.privateMessages.lastIndexOf(
          messages[messages.length - 1] as PrivateMessage,
        ),
        unread: messages.filter((m) => m.from === "them" && !m.read).length,
      }))
      .filter((g) => g.last && state.friends.some((f) => f.id === g.personId))
      .sort((a, b) => b.lastIndex - a.lastIndex);
    /* veio do cartão/perfil de quem ainda não trocou mensagem:
       a conversa dela abre mesmo vazia, para escrever a primeira */
    if (
      initialPersonId &&
      state.friends.some((f) => f.id === initialPersonId) &&
      !sorted.some((g) => g.personId === initialPersonId)
    ) {
      sorted.unshift({
        personId: initialPersonId,
        messages: [],
        last: undefined as unknown as (typeof sorted)[number]["last"],
        lastIndex: -1,
        unread: 0,
      });
    }
    return sorted;
  })();
  const [selectedId, setSelectedId] = useState<string | null>(initialPersonId);
  const [confirmDeleteConversation, setConfirmDeleteConversation] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySent, setReplySent] = useState(false);
  const messagesRef = useRef<HTMLUListElement | null>(null);

  /* veio da notificação/perfil com uma pessoa: abre nela */
  useEffect(() => {
    if (initialPersonId) {
      setSelectedId(initialPersonId);
      setReplyText("");
      setReplyError(null);
      setReplySent(false);
    }
  }, [initialPersonId]);

  const selectedGroup =
    groups.find((g) => g.personId === selectedId) ?? groups[0];
  const selectedFriend = selectedGroup
    ? state.friends.find((f) => f.id === selectedGroup.personId)
    : undefined;
  const selectedFirstName = selectedFriend
    ? (selectedFriend.name.split(" ")[0] ?? selectedFriend.name)
    : "";

  /* conversa aberta na tela conta como lida */
  const selectedPersonId = selectedGroup?.personId ?? null;
  const selectedUnread = selectedGroup?.unread ?? 0;
  useEffect(() => {
    if (selectedPersonId && selectedUnread > 0) {
      onMarkPrivateRead(selectedPersonId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPersonId, selectedUnread]);

  /* conversa sempre na última mensagem */
  const selectedCount = selectedGroup?.messages.length ?? 0;
  const selectedTyping = typingPersonId !== null && typingPersonId === selectedPersonId;
  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selectedPersonId, selectedCount, selectedTyping]);

  function selectPerson(personId: string) {
    setSelectedId(personId);
    onSelectPerson(personId);
    setReplyText("");
    setReplyError(null);
    setReplySent(false);
    onMarkPrivateRead(personId);
  }

  return (
    <div
      className="pagina-cheia fixed inset-0 z-40 flex flex-col bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Mensagens privadas"
      style={{
        backgroundImage:
          "radial-gradient(600px 300px at 50% -60px, rgba(0,220,140,0.14), transparent 70%)",
      }}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[860px] flex-1 flex-col px-3 pb-safe-offset-36 pt-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar das mensagens privadas"
            className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
          >
            <ArrowLeft size={18} aria-hidden /> Voltar
          </button>
          <div className="min-w-0">
            <h1
              className="flex items-center gap-2 truncate text-2xl font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <Mail size={20} className="shrink-0 text-[var(--accent)]" aria-hidden />
              Mensagens privadas
            </h1>
            <p className="text-sm leading-tight text-[var(--dim)]">
              Nome à esquerda, conversa ao lado.
            </p>
          </div>
        </div>

        {groups.length === 0 || !selectedGroup || !selectedFriend ? (
          <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-8 text-center">
            <span
              aria-hidden
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"
            >
              <Mail size={26} />
            </span>
            <p className="mt-3 text-lg font-bold">Nenhuma conversa ainda</p>
            <p className="mx-auto mt-1 max-w-[340px] text-base leading-relaxed text-[var(--dim)]">
              Quando alguém mandar mensagem privada para você — ou você mandar
              pelo perfil de uma pessoa —, o nome dela aparece aqui à esquerda e
              a conversa, ao lado.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid min-h-0 flex-1 grid-cols-[104px_minmax(0,1fr)] gap-2.5 min-[400px]:grid-cols-[124px_minmax(0,1fr)] sm:grid-cols-[228px_minmax(0,1fr)] sm:gap-4">
            {/* esquerda: quem já trocou mensagem privada com você */}
            <nav
              aria-label="Pessoas que já trocaram mensagem privada com você"
              className="min-h-0 overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2"
            >
              <p className="px-1.5 pb-1.5 pt-1 text-sm font-extrabold text-[var(--dim)]">
                Conversas
              </p>
              <ul className="space-y-1.5">
                {groups.map((group) => {
                  const person = state.friends.find((f) => f.id === group.personId);
                  if (!person) return null;
                  const selected = group.personId === selectedGroup.personId;
                  return (
                    <li key={group.personId}>
                      <button
                        type="button"
                        onClick={() => selectPerson(group.personId)}
                        aria-current={selected ? "true" : undefined}
                        aria-label={
                          group.last
                            ? `Conversa privada com ${person.name}${group.unread > 0 ? `, ${group.unread} ${group.unread === 1 ? "mensagem não lida" : "mensagens não lidas"}` : ""}. Última mensagem: ${group.last.text}`
                            : `Nova conversa privada com ${person.name}: ainda sem mensagens, escreva a primeira`
                        }
                        className={`relative flex w-full flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-center sm:flex-row sm:gap-2.5 sm:px-2.5 sm:text-left ${
                          selected
                            ? "bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/60"
                            : "bg-[var(--surface-2)]"
                        }`}
                      >
                        <span className="relative shrink-0">
                          <Avatar
                            initials={person.initials}
                            color={person.color}
                            size={40}
                            photoUrl={person.photoDataUrl}
                          />
                          {group.unread > 0 && (
                            <span
                              aria-hidden
                              className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-xs font-extrabold text-[#2b1f02]"
                            >
                              {group.unread}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block break-words text-sm font-bold leading-tight">
                            {person.name}
                          </span>
                          {group.last ? (
                            <>
                              <span className="mt-0.5 hidden truncate text-sm leading-tight text-[var(--dim)] sm:block">
                                {group.last.from === "me" ? "Você: " : ""}
                                {group.last.text}
                              </span>
                              <span className="mt-0.5 block text-xs font-semibold text-[var(--dim)]">
                                {group.last.whenLabel}
                              </span>
                            </>
                          ) : (
                            <span className="mt-0.5 block text-xs font-semibold text-[var(--accent)]">
                              nova conversa
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* ao lado: a conversa com a pessoa escolhida */}
            <section
              aria-label={`Conversa privada com ${selectedFriend.name}`}
              className="flex min-h-0 min-w-0 flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="flex items-center gap-1 border-b border-[var(--border)] pr-2">
              <button
                type="button"
                onClick={() => onOpenPersonProfile(selectedFriend.id)}
                aria-label={`Ver perfil de ${selectedFriend.name}`}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-2.5 text-left"
              >
                <Avatar
                  initials={selectedFriend.initials}
                  color={selectedFriend.color}
                  size={38}
                  photoUrl={selectedFriend.photoDataUrl}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold">
                    {selectedFriend.name}
                  </span>
                  <span className="block text-sm text-[var(--dim)]" role="status">
                    {selectedTyping
                      ? `${selectedFirstName} está digitando…`
                      : "mensagem privada · ver perfil"}
                  </span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
              </button>
              {selectedGroup.messages.length > 0 && (
                <button
                  type="button"
                  aria-expanded={confirmDeleteConversation}
                  aria-label={`Excluir a conversa privada com ${selectedFriend.name}`}
                  onClick={() => setConfirmDeleteConversation((v) => !v)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--danger)]"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              )}
              </div>
              {confirmDeleteConversation && selectedGroup.messages.length > 0 && (
                <div className="px-3.5">
                  <DeleteConfirm
                    question={`Excluir a conversa inteira com ${selectedFriend.name}? As mensagens somem daqui.`}
                    confirmLabel="Excluir conversa"
                    onConfirm={() => {
                      onDeleteConversation(selectedFriend.id);
                      setConfirmDeleteConversation(false);
                      setSelectedId(null);
                    }}
                    onCancel={() => setConfirmDeleteConversation(false)}
                  />
                </div>
              )}

              <ul
                ref={messagesRef}
                className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3.5"
                aria-label={`Mensagens trocadas com ${selectedFriend.name}`}
              >
                {selectedGroup.messages.length === 0 && (
                  <li className="rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-sm leading-relaxed text-[var(--dim)]">
                    Nenhuma mensagem ainda com {selectedFirstName}. Escreva a
                    primeira aqui embaixo — ela recebe a notificação e a
                    conversa continua neste lugar.
                  </li>
                )}
                {selectedGroup.messages.map((m) => (
                  <li
                    key={m.id}
                    className={`max-w-[94%] rounded-2xl px-3.5 py-3 sm:max-w-[78%] ${
                      m.from === "me"
                        ? "ml-auto bg-[var(--accent-soft)]"
                        : "bg-[var(--surface-2)]"
                    }`}
                  >
                    <p className="text-xs font-bold text-[var(--dim)]">
                      {m.from === "me" ? "Você" : selectedFriend.name} · {m.whenLabel}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-base leading-relaxed">
                      {m.text}
                    </p>
                  </li>
                ))}
                {selectedTyping && (
                  <li
                    className="max-w-[94%] rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 sm:max-w-[78%]"
                    role="status"
                    aria-label={`${selectedFriend.name} está digitando`}
                  >
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
                      <span aria-hidden className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" style={{ animationDelay: "150ms" }} />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" style={{ animationDelay: "300ms" }} />
                      </span>
                      {selectedFirstName} está digitando…
                    </p>
                  </li>
                )}
              </ul>

              <div className="border-t border-[var(--border)] px-3.5 pb-3.5 pt-3">
                <label htmlFor="resposta-privada-area" className="block text-sm font-semibold">
                  {selectedGroup.messages.length === 0
                    ? `Escrever para ${selectedFirstName}`
                    : `Responder para ${selectedFirstName}`}
                </label>
                <textarea
                  id="resposta-privada-area"
                  value={replyText}
                  maxLength={500}
                  rows={2}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    setReplyError(null);
                    setReplySent(false);
                  }}
                  placeholder="Escreva sua mensagem..."
                  aria-label={`Escrever mensagem privada para ${selectedFriend.name}`}
                  className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base leading-relaxed outline-none focus:border-[var(--accent)]"
                />
                {replyError && (
                  <p role="alert" className="mt-2 text-sm font-semibold text-[#ff9d8a]">
                    {replyError}
                  </p>
                )}
                {replySent && (
                  <p
                    role="status"
                    className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[var(--green)]"
                  >
                    <Check size={16} strokeWidth={3} aria-hidden /> Mensagem enviada —{" "}
                    {selectedFirstName} recebe a notificação.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!replyText.trim()) {
                      setReplyError("Escreva a mensagem antes de enviar.");
                      return;
                    }
                    onSendPrivate(selectedFriend.id, replyText);
                    setReplyText("");
                    setReplySent(true);
                  }}
                  aria-label={`Enviar a mensagem privada para ${selectedFriend.name}`}
                  className="btn-primary mt-2.5 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-extrabold"
                >
                  <Send size={18} aria-hidden /> Enviar mensagem
                </button>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                  Mensagem simples entre perfis (vale passar o WhatsApp por
                  aqui): a resposta chega como notificação, e a conversa
                  continua aqui.
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

/* Notificações: só o aviso do que chegou para você — mensagem
   privada, elogios, incentivos, comentários e selos novos. Aqui
   não se responde mensagem privada: tocar no aviso abre a área de
   mensagens privadas, com a conversa da pessoa. */
export function MessagesInbox({
  state,
  onClose,
  onOpenProfile,
  onOpenPersonProfile,
  onOpenTopic,
  onGoJuntos,
  onOpenAssistant,
  onOpenPrivate,
}: {
  state: SimState;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenPersonProfile: (id: string) => void;
  onOpenTopic: (communityId: string, topicId: string) => void;
  onGoJuntos: () => void;
  onOpenAssistant: () => void;
  /* tocar no aviso de mensagem privada abre a área de mensagens
     privadas na conversa da pessoa (null: na mais recente) */
  onOpenPrivate: (personId: string | null) => void;
}) {
  /* avisos de mensagem privada, um por pessoa: só a última
     mensagem como prévia; a conversa em si mora na área privada */
  const privateByPerson = (() => {
    const groups = new Map<string, PrivateMessage[]>();
    for (const m of state.privateMessages) {
      const list = groups.get(m.personId) ?? [];
      list.push(m);
      groups.set(m.personId, list);
    }
    return [...groups.entries()]
      .map(([personId, messages]) => ({
        personId,
        messages,
        last: messages[messages.length - 1],
        unread: messages.filter((m) => m.from === "them" && !m.read).length,
      }))
      .filter((g) => g.last && state.friends.some((f) => f.id === g.personId))
      .reverse();
  })();
  const assistantUnread = state.assistantMessages.filter(
    (m) => m.from === "jarvis" && !m.read,
  ).length;
  const events = state.assistantMessages
    .filter((m) => m.targetProfile || m.targetCommunityId)
    .slice()
    .reverse();
  const cheers = state.myPosts.flatMap((post) =>
    (post.received ?? []).map((cheer) => ({ post, cheer })),
  );
  const comments = state.communities
    .filter((c) => c.memberIds.includes("me"))
    .flatMap((community) =>
      community.topics.flatMap((topic) =>
        topic.comments
          .filter((comment) => comment.authorId !== "me")
          .map((comment) => ({ community, topic, comment })),
      ),
    )
    .slice(-6)
    .reverse();
  const totalCompliments = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  const empty =
    events.length === 0 &&
    cheers.length === 0 &&
    comments.length === 0 &&
    privateByPerson.length === 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Notificações"
    >
      <div className="anim-rise max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-5 pb-safe-offset-36 pt-5">
        <div className="flex items-center justify-between">
          <p
            className="flex items-center gap-2 text-lg font-bold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Bell size={22} className="text-[var(--accent)]" aria-hidden /> Notificações
          </p>
          <button
            type="button"
            aria-label="Fechar notificações"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-base text-[var(--dim)]">
          Avisos que chegaram para você. Mensagem privada você lê e responde na
          área de mensagens privadas — aqui é só o aviso.
        </p>

        {/* atalho pequeno para o assistente: a casa dele continua
            sendo o cartão esticado no topo das Ferramentas */}
        <button
          type="button"
          onClick={onOpenAssistant}
          aria-label={`Abrir o assistente pessoal: cobrar, lançar e resumir clicando ou falando${assistantUnread > 0 ? `, ${assistantUnread} ${assistantUnread === 1 ? "mensagem nova" : "mensagens novas"}` : ""}`}
          className="mt-4 flex w-full items-center gap-3 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] py-2 pl-2 pr-3.5 text-left"
        >
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]"
          >
            <Bot size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold leading-tight">
              Assistente pessoal
            </span>
            <span className="block text-sm leading-tight text-[var(--dim)]">
              Cobrar, lançar e resumir — clicando ou falando
            </span>
          </span>
          {assistantUnread > 0 && (
            <span className="shrink-0 rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
              {assistantUnread} {assistantUnread === 1 ? "nova" : "novas"}
            </span>
          )}
          <ChevronRight size={18} className="shrink-0 text-[var(--accent)]" aria-hidden />
        </button>

        {privateByPerson.length > 0 && (
          <section aria-label="Avisos de mensagens privadas" className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <h2
                className="flex items-center gap-2 text-lg font-extrabold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Mail size={18} className="text-[var(--accent)]" aria-hidden /> Mensagens
                privadas
              </h2>
              <button
                type="button"
                onClick={() => onOpenPrivate(null)}
                aria-label="Abrir a área de mensagens privadas: pessoas à esquerda e a conversa ao lado"
                className="flex min-h-11 items-center gap-0.5 rounded-full px-2 text-sm font-extrabold text-[var(--accent)]"
              >
                Abrir área <ChevronRight size={16} aria-hidden />
              </button>
            </div>
            <ul className="mt-1 space-y-2.5">
                {privateByPerson.map((group) => {
                  const person = state.friends.find((f) => f.id === group.personId);
                  if (!person || !group.last) return null;
                  return (
                    <li key={group.personId}>
                      <button
                        type="button"
                        onClick={() => onOpenPrivate(group.personId)}
                        aria-label={`Notificação de mensagem privada de ${person.name}${group.unread > 0 ? `, ${group.unread} não ${group.unread === 1 ? "lida" : "lidas"}` : ""}: ${group.last.text}. Toque para abrir a conversa na área de mensagens privadas.`}
                        className={`flex w-full items-start gap-3 rounded-3xl border px-4 py-3.5 text-left ${
                          group.unread > 0
                            ? "border-[var(--accent)]/60 bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--surface-2)]"
                        }`}
                      >
                        <Avatar initials={person.initials} color={person.color} size={40} photoUrl={person.photoDataUrl} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-base font-bold">{person.name}</span>
                            <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">
                              {group.last.whenLabel}
                            </span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 text-base leading-snug text-[var(--dim)]">
                            {group.last.from === "me" ? "Você: " : ""}
                            {group.last.text}
                          </span>
                        </span>
                        {group.unread > 0 && (
                          <span
                            aria-hidden
                            className="mt-1 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-xs font-extrabold text-[#2b1f02]"
                          >
                            {group.unread}
                          </span>
                        )}
                        <ChevronRight size={18} className="mt-1 shrink-0 text-[var(--dim)]" aria-hidden />
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>
        )}

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label={`Ver meu perfil público: ${totalCompliments} elogios recebidos`}
          className="mt-4 flex w-full items-center gap-3 rounded-3xl bg-[var(--surface-2)] px-4 py-3.5 text-left"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#33101f] text-[var(--pink)]"
          >
            <Heart size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">
              {totalCompliments} {totalCompliments === 1 ? "elogio" : "elogios"} no seu
              perfil
            </span>
            <span className="block text-sm text-[var(--dim)]">
              {COMPLIMENT_TYPES.map(
                (type) => `${type.label} ${state.myComplimentsReceived[type.key] ?? 0}`,
              ).join(" · ")}
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
        </button>

        {empty ? (
          <p className="mt-5 rounded-3xl bg-[var(--surface-2)] px-4 py-5 text-center text-base text-[var(--dim)]">
            Nada por aqui ainda. Quando alguém mandar mensagem privada, elogiar,
            incentivar ou comentar nas suas comunidades, o aviso chega aqui.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {events.map((message) => (
              <li key={message.id}>
                <button
                  type="button"
                  aria-label={`${message.text} ${message.targetProfile ? "Ver meu perfil." : "Ver o tópico."}`}
                  onClick={() => {
                    if (message.targetProfile) onOpenProfile();
                    else if (message.targetCommunityId && message.targetTopicId) {
                      onOpenTopic(message.targetCommunityId, message.targetTopicId);
                    }
                  }}
                  className="flex w-full items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 text-left"
                >
                  <span
                    aria-hidden
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]"
                  >
                    {message.targetProfile ? <Award size={18} /> : <MessagesSquare size={18} />}
                  </span>
                  <span className="min-w-0 flex-1 text-base leading-snug">{message.text}</span>
                  {!message.read && (
                    <span
                      aria-hidden
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--gold-fill)]"
                    />
                  )}
                </button>
              </li>
            ))}
            {cheers.map(({ post, cheer }, i) => {
              const sender = state.friends.find(
                (f) => f.name === cheer.from || f.name.split(" ")[0] === cheer.from,
              );
              return (
                <li
                  key={`${post.id}-${cheer.from}-${i}`}
                  className="flex items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5"
                >
                  {sender ? (
                    <button
                      type="button"
                      onClick={() => onOpenPersonProfile(sender.id)}
                      aria-label={`Ver perfil de ${sender.name}`}
                      className="min-h-0 shrink-0 rounded-full"
                    >
                      <Avatar initials={sender.initials} color={sender.color} size={40} />
                    </button>
                  ) : (
                    <span
                      aria-hidden
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)]"
                    >
                      <Heart size={18} />
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Incentivo de ${cheer.from} na sua conquista ${post.title}: ${cheer.message}. Abrir Juntos.`}
                    onClick={onGoJuntos}
                    className="min-w-0 flex-1 text-left text-base leading-snug"
                  >
                    <span className="font-bold">{cheer.from}</span> incentivou “{post.title}”:
                    <span className="block text-[var(--dim)]">“{cheer.message}”</span>
                  </button>
                </li>
              );
            })}
            {comments.map(({ community, topic, comment }) => {
              const author = communityAuthor(state, comment.authorId);
              return (
                <li
                  key={comment.id}
                  className="flex items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPersonProfile(comment.authorId)}
                    aria-label={`Ver perfil de ${author.name}`}
                    className="min-h-0 shrink-0 rounded-full"
                  >
                    <Avatar initials={author.initials} color={author.color} size={40} photoUrl={author.photoUrl} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Comentário de ${author.name} em ${topic.title}, na comunidade ${community.name}: ${comment.text}. Ver o tópico.`}
                    onClick={() => onOpenTopic(community.id, topic.id)}
                    className="flex min-w-0 flex-1 items-start gap-2 text-left"
                  >
                    <span className="min-w-0 flex-1 text-base leading-snug">
                      <span className="font-bold">{author.name.split(" ")[0]}</span> comentou
                      em “{topic.title}”
                      <span className="block truncate text-[var(--dim)]">
                        {community.name} · “{comment.text}”
                      </span>
                    </span>
                    <ChevronRight
                      size={18}
                      className="mt-1 shrink-0 text-[var(--dim)]"
                      aria-hidden
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}


/* Meu perfil público, como as pessoas veem: só nível na liga,
   planta, selos e elogios. Aberto pela opção dentro do Eu (a bolinha do topo abre o Eu);
   a área Eu continua sendo a visão privada. */
