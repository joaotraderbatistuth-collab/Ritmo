/* Juntos → perfil de uma pessoa: conquistas, elogios, depoimentos, conectar, bloquear/denunciar e mensagem privada. Perfil público nunca mostra finanças, metas nem hábitos. Submódulo extraído de juntos-pessoas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { Avatar, HabitIcon } from "./compartilhado";
import { communityAuthor } from "./comunidades";
import { isSimpleMode, type SimState } from "./estado";
import { PlantIcon, RhythmFlame, flameName, levelInfo } from "./gamificacao";
import { DIVISIONS, POINTS, divisionIndexFor } from "./moedas";
import { friendInterests, interestIcon, type Friend, type Testimonial } from "./pessoas";
import { COMPLIMENT_TYPES, complimentTotal, profileBadges } from "./pessoas-reconhecimento";
import { BlockConfirmSheet, ReportSheet } from "./seguranca";
import { ArrowLeft, Award, Ban, Check, ChevronRight, Flag, Flame, Heart, Lock, Mail, Medal, MessagesSquare, PenLine, Send, ShieldCheck, Sparkles, Star, Trash2, UserPlus, X } from "lucide-react";
import { useState } from "react";

export function TestimonialsSection({
  state,
  testimonials,
  personName,
  onWrite,
  onDelete,
  onOpenProfile,
}: {
  state: SimState;
  testimonials: Testimonial[];
  personName: string;
  /* sem onWrite é o meu próprio perfil: só mostra os recebidos */
  onWrite?: (text: string) => void;
  onDelete?: (id: string) => void;
  onOpenProfile?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const firstName = personName.split(" ")[0] ?? personName;

  function submit() {
    const text = draft.trim();
    if (!text) {
      setError(`Escreva o depoimento para ${firstName} antes de enviar.`);
      return;
    }
    onWrite?.(text.slice(0, 400));
    setDraft("");
    setError(null);
    setOpen(false);
  }

  return (
    <section
      aria-label={`Depoimentos para ${personName}`}
      className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          className="flex items-center gap-2 text-lg font-extrabold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <PenLine size={18} className="text-[var(--gold)]" aria-hidden /> Depoimentos ·{" "}
          {testimonials.length}
        </h2>
        {onWrite && (
          <button
            type="button"
            aria-expanded={open}
            aria-label={`Escrever um depoimento para ${personName}`}
            onClick={() => setOpen((v) => !v)}
            className="btn-primary flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold"
          >
            <PenLine size={16} aria-hidden /> Escrever depoimento
          </button>
        )}
      </div>

      {open && onWrite && (
        <form
          className="anim-rise mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label htmlFor={`depoimento-${firstName}`} className="text-sm font-semibold">
            Seu depoimento para {firstName}
          </label>
          <textarea
            id={`depoimento-${firstName}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={400}
            rows={3}
            placeholder={`Conta o que ${firstName} significa para você…`}
            className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              aria-label={`Enviar depoimento para ${personName}`}
              className="btn-primary flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-base font-extrabold"
            >
              <Send size={16} aria-hidden /> Enviar depoimento
            </button>
            <button
              type="button"
              aria-label="Cancelar o depoimento"
              onClick={() => setOpen(false)}
              className="h-12 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--dim)]"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {testimonials.length === 0 ? (
        <p className="mt-2.5 text-base text-[var(--dim)]">
          {onWrite
            ? `Ninguém escreveu ainda. Seja a primeira pessoa a deixar um depoimento para ${firstName}.`
            : "Ninguém escreveu ainda. Os depoimentos que a turma deixar aparecem aqui."}
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {testimonials.map((testimonial) => {
            const author = communityAuthor(state, testimonial.authorId);
            return (
              <li
                key={testimonial.id}
                className="rounded-3xl bg-[var(--surface-2)] px-4 py-3.5"
              >
                <div className="flex items-center gap-2.5">
                  {!author.isMe && onOpenProfile ? (
                    <button
                      type="button"
                      onClick={() => onOpenProfile(testimonial.authorId)}
                      aria-label={`Ver perfil de ${author.name}`}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <Avatar initials={author.initials} color={author.color} size={34} />
                      <span className="min-w-0 flex-1 truncate text-base font-bold">
                        {author.name}{" "}
                        <span className="text-sm font-normal text-[var(--dim)]">
                          · {testimonial.whenLabel}
                        </span>
                      </span>
                      <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                    </button>
                  ) : (
                    <>
                      <Avatar initials={author.initials} color={author.color} size={34} />
                      <p className="min-w-0 flex-1 text-base font-bold">
                        {author.name}{" "}
                        {author.isMe && (
                          <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
                            Você
                          </span>
                        )}{" "}
                        <span className="text-sm font-normal text-[var(--dim)]">
                          · {testimonial.whenLabel}
                        </span>
                      </p>
                    </>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed">
                  “{testimonial.text}”
                </p>
                {onDelete && testimonial.authorId === "me" && deleteId !== testimonial.id && (
                  <button
                    type="button"
                    aria-label="Excluir meu depoimento"
                    onClick={() => setDeleteId(testimonial.id)}
                    className="mt-1 flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                  >
                    <Trash2 size={16} aria-hidden /> Excluir
                  </button>
                )}
                {deleteId === testimonial.id && onDelete && (
                  <div className="mt-1 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--surface)] px-3 py-2.5">
                    <p className="text-sm font-medium">Excluir este depoimento?</p>
                    <button
                      type="button"
                      aria-label="Confirmar exclusão do depoimento"
                      onClick={() => {
                        onDelete(testimonial.id);
                        setDeleteId(null);
                      }}
                      className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
                    >
                      Sim, excluir
                    </button>
                    <button
                      type="button"
                      aria-label="Manter o depoimento"
                      onClick={() => setDeleteId(null)}
                      className="h-11 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
                    >
                      Manter
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* Perfil público, o que aparece para as pessoas: só nível na liga,
   planta, selos e elogios. Finanças, metas e hábitos nunca aparecem
   aqui — a área Eu é a visão privada da própria pessoa. */
export function PersonProfile({
  friend,
  onBack,
  onRequestConnection,
  onCancelConnection,
  onDisconnect,
  onToggleClose,
  onCompliment,
  state,
  onSendPrivate,
  onOpenPrivateMessages,
  onWriteTestimonial,
  onDeleteTestimonial,
  onOpenProfile,
  blocked,
  onToggleBlock,
  onReportPerson,
}: {
  friend: Friend;
  onBack: () => void;
  onRequestConnection: (id: string) => void;
  onCancelConnection: (id: string) => void;
  onDisconnect: (id: string) => void;
  onToggleClose: (id: string) => void;
  onCompliment: (friendId: string, typeKey: string) => void;
  state: SimState;
  onSendPrivate: (personId: string, text: string) => void;
  onOpenPrivateMessages: (personId: string) => void;
  onWriteTestimonial: (friendId: string, text: string) => void;
  onDeleteTestimonial: (friendId: string, testimonialId: string) => void;
  onOpenProfile?: (id: string) => void;
  /* social seguro (areas/seguranca.tsx) */
  blocked: boolean;
  onToggleBlock: (id: string) => void;
  onReportPerson: (reason: string, detail: string) => void;
}) {
  const simpleMode = isSimpleMode(state);
  const level = levelInfo(friend.points);
  const division =
    DIVISIONS[divisionIndexFor(friend.monthPoints ?? 0)] ??
    { name: "Bronze", points: 0, color: "#d08a4e", icon: Medal };
  const DivisionIcon = division.icon;
  const totalCompliments = complimentTotal(friend);
  const { badges, nextComplimentBadge } = profileBadges(friend);
  const firstName = friend.name.split(" ")[0] ?? friend.name;
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeText, setComposeText] = useState("");
  const [composeError, setComposeError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);
  const privateCount = state.privateMessages.filter((m) => m.personId === friend.id).length;
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label={`Voltar do perfil de ${friend.name}`}
        className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
      >
        <ArrowLeft size={18} aria-hidden /> Voltar
      </button>

      <section aria-label={`Perfil de ${friend.name}`} className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5 text-center">
        <div className="flex justify-center">
          <Avatar initials={friend.initials} color={friend.color} size={80} photoUrl={friend.photoDataUrl} />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          {friend.name}
        </h1>
        {/* chama dela logo abaixo do nome, bem visível: chama viva
            nas cores do nível (a cor apagada do avatar sumia no
            fundo escuro), dentro do círculo dourado igual ao da
            Hoje, com o anel na cor da pessoa */}
        <div
          className="mt-2 flex flex-col items-center"
          role="img"
          aria-label={`Chama de ${friend.name}: ${flameName(level.index)}, ${friend.streak > 0 ? `${friend.streak} dias seguidos` : "começando agora"}`}
        >
          <span
            className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[var(--gold-soft)]/70 ring-2"
            style={{ ["--tw-ring-color" as string]: friend.color }}
          >
            <RhythmFlame level={level.index} size={60} pulse />
          </span>
          <p className="mt-1.5 text-base font-extrabold leading-tight">
            {friend.streak > 0 ? `${friend.streak} dias seguidos` : "começando agora"}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-[var(--gold)]">
            <Flame size={14} aria-hidden /> {flameName(level.index)}
          </p>
        </div>
        <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--dim)]">
          <span>mantendo {friend.since}</span>
          {friend.close && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
              <Star size={12} fill="currentColor" aria-hidden /> amigo próximo
            </span>
          )}
        </p>
        {friend.doneToday !== false && (
          <p className="mx-auto mt-3 flex max-w-[340px] items-center justify-center gap-2 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-semibold">
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)]">
              <HabitIcon icon={friend.icon} size={16} />
            </span>
            <span className="min-w-0 text-left leading-snug">
              Hoje: {friend.action}
              {friend.whenLabel && (
                <span className="block text-xs font-medium text-[var(--dim)]">{friend.whenLabel}</span>
              )}
            </span>
          </p>
        )}
        {!simpleMode && (
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
          <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
            <PlantIcon level={level.index} size={40} />
            <p className="min-w-0 leading-tight">
              <span className="block text-xs font-semibold text-[var(--dim)]">Planta</span>
              <span className="block truncate text-base font-extrabold text-[var(--green)]">
                {level.level.name}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
            <span
              aria-hidden
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ background: `color-mix(in srgb, ${division.color} 15%, transparent)`, color: division.color }}
            >
              <DivisionIcon size={20} />
            </span>
            <p className="min-w-0 leading-tight">
              <span className="block text-xs font-semibold text-[var(--dim)]">Nível no ranking</span>
              <span
                className="block break-words text-sm font-extrabold leading-snug"
                style={{ color: division.color }}
              >
                Divisão {division.name}
              </span>
            </p>
          </div>
        </div>
        )}
        <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--dim)]">
          <span className="flex items-center gap-1">
            <Heart size={16} className="text-[var(--pink)]" aria-hidden /> {totalCompliments}{" "}
            {totalCompliments === 1 ? "elogio recebido" : "elogios recebidos"}
          </span>
          {!simpleMode && (
            <span className="flex items-center gap-1">
              <Award size={16} className="text-[var(--gold)]" aria-hidden /> {badges.length}{" "}
              {badges.length === 1 ? "selo" : "selos"}
            </span>
          )}
        </p>
        {friend.connected || friend.close ? (
          <>
            <p
              role="status"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--green-soft)] py-3 text-base font-bold text-[var(--green)]"
            >
              <Check size={18} strokeWidth={3} aria-hidden /> Conectado para incentivar
            </p>
            {/* depois da conexão, a estrelinha marca o amigo próximo */}
            <button
              type="button"
              aria-pressed={friend.close === true}
              onClick={() => onToggleClose(friend.id)}
              aria-label={
                friend.close
                  ? `${friend.name} está marcado como amigo próximo. Toque para tirar a estrelinha.`
                  : `Marcar ${friend.name} como amigo próximo com a estrelinha`
              }
              className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-base font-bold ${
                friend.close
                  ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "bg-[var(--surface-2)] text-[var(--text)]"
              }`}
            >
              <Star size={18} fill={friend.close ? "currentColor" : "none"} aria-hidden />
              {friend.close ? "Amigo próximo" : "Marcar como amigo próximo"}
            </button>
            <button
              type="button"
              onClick={() => onDisconnect(friend.id)}
              aria-label={`Desfazer a conexão de amizade com ${friend.name}`}
              className="mt-1.5 min-h-11 rounded-full px-4 text-sm font-semibold text-[var(--dim)]"
            >
              Desfazer conexão
            </button>
          </>
        ) : friend.connectionRequested ? (
          <>
            <p
              role="status"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-soft)] py-3 text-base font-bold text-[var(--accent)]"
            >
              <Check size={18} strokeWidth={3} aria-hidden /> Pedido enviado · aguardando aceite
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Quando {firstName} aceitar, vocês ficam conectados para incentivar.
              A estrelinha de amigo próximo você marca depois, se quiser.
            </p>
            <button
              type="button"
              onClick={() => onCancelConnection(friend.id)}
              aria-label={`Cancelar o pedido de conexão para ${friend.name}`}
              className="mt-1.5 min-h-11 rounded-full px-4 text-sm font-semibold text-[var(--dim)]"
            >
              Cancelar pedido
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onRequestConnection(friend.id)}
              aria-label={`Conectar para incentivar ${friend.name}: envia um pedido de conexão de amizade; depois do aceite, você pode marcar a estrelinha de amigo próximo`}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-extrabold"
            >
              <UserPlus size={18} aria-hidden />{" "}
              {(friend as { pedidoRecebido?: boolean }).pedidoRecebido ? "Aceitar conexão" : "Conectar para incentivar"}
            </button>
            {(friend as { pedidoRecebido?: boolean }).pedidoRecebido && (
              <p role="status" className="mt-2 text-sm font-semibold text-[var(--accent)]">
                {firstName} quer se conectar com você para se incentivarem.
              </p>
            )}
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Envia um pedido de conexão de amizade para {firstName}. Depois do
              aceite, a estrelinha marca quem é amigo próximo.
            </p>
          </>
        )}
        {/* mensagem privada simples, sem chat: chega como
            notificação para a pessoa e a conversa mora na área de
            mensagens privadas (ex.: trocar WhatsApp) */}
        <button
          type="button"
          onClick={() => {
            setSentNotice(false);
            setComposeError(null);
            setComposeOpen(true);
          }}
          aria-label={`Enviar mensagem privada para ${friend.name}: mensagem simples, sem chat, que chega como notificação para ela e abre a conversa na área de mensagens privadas`}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[var(--accent)]/50 bg-[var(--accent-soft)] py-3.5 text-base font-extrabold text-[var(--accent)]"
        >
          <Mail size={18} aria-hidden /> Enviar mensagem privada
        </button>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          Sem chat: {firstName} recebe a notificação e lê na área de mensagens
          privadas — bom para combinar um treino ou trocar WhatsApp.
          {privateCount > 0 &&
            ` Vocês já trocaram ${privateCount} ${privateCount === 1 ? "mensagem" : "mensagens"}; a conversa fica na área de mensagens privadas.`}
        </p>
        {(privateCount > 0 || sentNotice) && (
          <button
            type="button"
            onClick={() => onOpenPrivateMessages(friend.id)}
            aria-label={`Ver a conversa privada com ${friend.name} na área de mensagens privadas, com as pessoas à esquerda e a conversa ao lado`}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] py-3 text-base font-bold"
          >
            <MessagesSquare size={18} className="text-[var(--accent)]" aria-hidden />
            Ver conversa com {firstName}
            <ChevronRight size={16} className="text-[var(--dim)]" aria-hidden />
          </button>
        )}
        {sentNotice && (
          <p
            role="status"
            className="mt-3 flex items-start justify-center gap-2 rounded-2xl bg-[var(--green-soft)] px-3.5 py-3 text-sm font-bold leading-snug text-[var(--green)]"
          >
            <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            Mensagem enviada para {friend.name}. Ela recebe a notificação e a
            resposta volta como notificação para você; a conversa fica na área
            de mensagens privadas.
          </p>
        )}
      </section>

      {composeOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-label={`Enviar mensagem privada para ${friend.name}`}
        >
          <div className="anim-rise max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-5 pb-safe-offset-36 pt-5">
            <div className="flex items-center justify-between gap-3">
              <p
                className="flex min-w-0 items-center gap-2.5 text-lg font-bold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Avatar initials={friend.initials} color={friend.color} size={38} photoUrl={friend.photoDataUrl} />
                <span className="truncate">Mensagem para {firstName}</span>
              </p>
              <button
                type="button"
                aria-label="Fechar o envio de mensagem privada"
                onClick={() => setComposeOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
              Mensagem privada e simples, sem chat: chega como notificação para{" "}
              {firstName}; ao tocar, ela abre a conversa na área de mensagens
              privadas e responde por lá.
            </p>
            <button
              type="button"
              onClick={() =>
                setComposeText(
                  `Oi, ${firstName}! Quer trocar WhatsApp para combinarmos um treino?`,
                )
              }
              aria-label="Usar a frase pronta para trocar WhatsApp"
              className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3.5 text-sm font-bold text-[var(--accent)]"
            >
              <Sparkles size={16} aria-hidden /> Frase pronta: trocar WhatsApp
            </button>
            <label htmlFor="mensagem-privada" className="mt-4 block text-sm font-semibold">
              Sua mensagem
            </label>
            <textarea
              id="mensagem-privada"
              value={composeText}
              maxLength={500}
              rows={4}
              autoFocus
              onChange={(e) => {
                setComposeText(e.target.value);
                setComposeError(null);
              }}
              placeholder={`Oi, ${firstName}! ...`}
              aria-label={`Escrever mensagem privada para ${friend.name}`}
              className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base leading-relaxed outline-none focus:border-[var(--accent)]"
            />
            {composeError && (
              <p role="alert" className="mt-2 text-sm font-semibold text-[#ff9d8a]">
                {composeError}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                if (!composeText.trim()) {
                  setComposeError("Escreva a mensagem antes de enviar.");
                  return;
                }
                onSendPrivate(friend.id, composeText);
                setComposeText("");
                setComposeOpen(false);
                setSentNotice(true);
              }}
              aria-label={`Enviar a mensagem privada para ${friend.name}`}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-extrabold"
            >
              <Send size={18} aria-hidden /> Enviar mensagem
            </button>
            <button
              type="button"
              onClick={() => setComposeOpen(false)}
              aria-label="Cancelar o envio da mensagem privada"
              className="mt-1.5 w-full rounded-full py-2.5 text-base font-semibold text-[var(--dim)]"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* elogios de um toque: rende pontos para os dois lados, conta
          na missão da semana e acumula para os selos */}
      {friendInterests(friend).length > 0 && (
        <section aria-label={`Interesses de ${friend.name}`} className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            <Sparkles size={16} className="text-[var(--gold)]" aria-hidden /> Interesses
          </h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {simpleMode
              ? `Conexão por hábitos saudáveis: os interesses de ${friend.name.split(" ")[0]}.`
              : `Conexão por hábitos saudáveis: é por esses interesses que ${friend.name.split(" ")[0]} aparece nos filtros do Juntos.`}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {friendInterests(friend).map((label) => {
              const InterestIcon = interestIcon(label);
              return (
                <span
                  key={label}
                  className="flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--accent)]"
                >
                  <InterestIcon size={16} aria-hidden /> {label}
                </span>
              );
            })}
          </div>
        </section>
      )}

      <section aria-label={`Elogiar ${friend.name}`} className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Elogiar {firstName}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          {simpleMode
            ? `Um toque elogia ${firstName} — incentivo rápido, sem competição.`
            : `Um toque elogia: rende +${POINTS.complimentGive} pontos para você e +${POINTS.complimentReceive} para ${firstName}, uma vez por elogio, e conta na missão da semana. Os elogios acumulados destravam selos aqui no perfil.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {COMPLIMENT_TYPES.map((type) => {
            const count = friend.compliments?.[type.key] ?? 0;
            const mine = (friend.myCompliments ?? []).includes(type.key);
            const Icon = type.icon;
            return (
              <button
                key={type.key}
                type="button"
                aria-pressed={mine}
                aria-label={
                  mine
                    ? `Você elogiou ${friend.name} como ${type.label}, ${count} ${count === 1 ? "elogio" : "elogios"} no total. Toque para retirar o seu elogio.`
                    : `Elogiar ${friend.name} como ${type.label}, ${count} ${count === 1 ? "elogio" : "elogios"} até agora`
                }
                onClick={() => onCompliment(friend.id, type.key)}
                className={`flex min-h-11 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm font-bold ${
                  mine
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--dim)]"
                }`}
              >
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ background: `color-mix(in srgb, ${type.color} 15%, transparent)`, color: type.color }}
                >
                  <Icon size={16} />
                </span>
                {type.label}
                <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-extrabold text-[var(--text)]">
                  {count}
                </span>
                {mine && (
                  <span className="flex items-center gap-0.5 text-xs font-extrabold text-[var(--green)]">
                    <Check size={14} strokeWidth={3.5} aria-hidden /> você
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* selos de reconhecimento: só no Completo */}
      {!simpleMode && (
      <section aria-label={`Selos de reconhecimento de ${friend.name}`} className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          <Award size={18} className="text-[var(--gold)]" aria-hidden /> Selos de reconhecimento
        </h2>
        {badges.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <li
                  key={badge.id}
                  className="flex min-h-11 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-bold"
                  style={{ background: badge.soft, color: badge.color }}
                >
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]">
                    <Icon size={16} />
                  </span>
                  {badge.label}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1.5 text-base text-[var(--dim)]">
            Os selos aparecem conforme os elogios e as conquistas acumulam.
          </p>
        )}
        {nextComplimentBadge && (
          <div className="mt-3.5">
            <p className="text-sm text-[var(--dim)]">
              Faltam{" "}
              <span className="font-bold text-[var(--text)]">
                {nextComplimentBadge.missing}{" "}
                {nextComplimentBadge.missing === 1 ? "elogio" : "elogios"}
              </span>{" "}
              para o selo {nextComplimentBadge.label} ({totalCompliments} de{" "}
              {nextComplimentBadge.threshold}).
            </p>
            <div
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={totalCompliments}
              aria-valuemin={0}
              aria-valuemax={nextComplimentBadge.threshold}
              aria-label={`Progresso para o selo ${nextComplimentBadge.label}: ${totalCompliments} de ${nextComplimentBadge.threshold} elogios`}
            >
              <div
                className="h-full rounded-full bg-[var(--gold-fill)] transition-all"
                style={{
                  width: `${Math.min(100, (totalCompliments / nextComplimentBadge.threshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </section>
      )}

      <TestimonialsSection
        state={state}
        testimonials={friend.testimonials ?? []}
        personName={friend.name}
        onWrite={(text) => onWriteTestimonial(friend.id, text)}
        onDelete={(id) => onDeleteTestimonial(friend.id, id)}
        onOpenProfile={onOpenProfile}
      />

      {/* social seguro: denunciar e bloquear, no fim do perfil */}
      <section aria-label={`Segurança no perfil de ${friend.name}`} className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          <ShieldCheck size={18} className="text-[var(--accent)]" aria-hidden /> Segurança
        </h2>
        {blocked ? (
          <>
            <p role="status" className="mt-2 flex items-start gap-2 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-sm font-bold leading-snug">
              <Ban size={16} className="mt-0.5 shrink-0 text-[var(--danger)]" aria-hidden />
              {firstName} está bloqueado(a): saiu das suas conexões, não te manda
              mensagem privada nem incentivo, e as postagens dela somem do seu Juntos.
            </p>
            <button
              type="button"
              aria-label={`Desbloquear ${friend.name}`}
              onClick={() => {
                onToggleBlock(friend.id);
                setSafetyNotice(`${friend.name} desbloqueado(a). Vocês voltam a se ver normalmente; a conexão de amizade você refaz se quiser.`);
              }}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] py-3 text-base font-extrabold text-[var(--accent)]"
            >
              Desbloquear {firstName}
            </button>
          </>
        ) : (
          <>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
              Algo errado por aqui? Denunciar é sigiloso e vai para a
              moderação. Bloquear corta o contato na hora, sem avisar a pessoa.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-label={`Denunciar ${friend.name} para a moderação`}
                onClick={() => setReportOpen(true)}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-3 text-base font-extrabold text-[var(--orange)]"
              >
                <Flag size={16} aria-hidden /> Denunciar
              </button>
              <button
                type="button"
                aria-label={`Bloquear ${friend.name}`}
                onClick={() => setBlockOpen(true)}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-3 text-base font-extrabold text-[var(--danger)]"
              >
                <Ban size={16} aria-hidden /> Bloquear
              </button>
            </div>
          </>
        )}
        {safetyNotice && (
          <p role="status" className="anim-pop mt-3 flex items-start gap-2 rounded-2xl bg-[var(--green-soft)] px-3.5 py-3 text-sm font-bold leading-snug text-[var(--green)]">
            <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            {safetyNotice}
          </p>
        )}
      </section>

      {reportOpen && (
        <ReportSheet
          targetKind="pessoa"
          targetLabel={friend.name}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason, detail) => {
            onReportPerson(reason, detail);
            setReportOpen(false);
            setSafetyNotice(`Denúncia enviada para a moderação. ${firstName} não fica sabendo que foi você; acompanhe em Ajuda e segurança, no Eu, aba Geral.`);
          }}
        />
      )}
      {blockOpen && (
        <BlockConfirmSheet
          personName={friend.name}
          onClose={() => setBlockOpen(false)}
          onConfirm={() => {
            onToggleBlock(friend.id);
            setBlockOpen(false);
            setSafetyNotice(`${friend.name} bloqueado(a). Para desfazer, toque em Desbloquear aqui ou em Ajuda e segurança, no Eu, aba Geral.`);
          }}
        />
      )}

      <p className="mt-4 flex items-start gap-2 rounded-3xl bg-[var(--surface)] px-4 py-3.5 text-sm leading-relaxed text-[var(--dim)]">
        <Lock size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
        {simpleMode
          ? "Perfil público: só chama, elogios e depoimentos. Finanças, metas e hábitos nunca aparecem aqui."
          : "Perfil público: só chama, nível na liga, planta, selos, elogios e depoimentos. Finanças, metas e hábitos nunca aparecem aqui."}
      </p>
    </main>
  );
}

/* ---------- aba Juntos ---------- */

/* filtros rápidos de pessoas no Juntos, combináveis com o
   filtro por interesse */
