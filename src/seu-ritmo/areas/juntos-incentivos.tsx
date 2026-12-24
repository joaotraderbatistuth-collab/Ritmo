/* Juntos → incentivos recebidos e controles de parabéns/comentário: um toque por tipo, comentário continua aberto depois do parabéns. Submódulo extraído de juntos-pessoas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { Avatar } from "./compartilhado";
import { POINTS } from "./moedas";
import type { Friend, ReceivedCheer } from "./pessoas";
import { CHEER_PHRASES } from "./pessoas-reconhecimento";
import { Check, ChevronDown, ChevronUp, Heart, Mail, MessageCircle, Send, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";

export function ReceivedCheers({
  friend,
  friends,
  onOpenProfile,
}: {
  friend: Friend;
  friends?: Friend[];
  onOpenProfile?: (id: string) => void;
}) {
  const sentMessage = friend.cheerMessage ?? friend.phrase;
  const items: ReceivedCheer[] = [
    ...(friend.cheered ? [{ from: "Você", message: sentMessage }] : []),
    ...(friend.myComments ?? []).map((message) => ({ from: "Você", message })),
    /* a resposta dela ao meu parabéns/comentário, em tempo real */
    ...(friend.repliesToMe ?? []).map((message) => ({
      from: friend.name.split(" ")[0] ?? friend.name,
      message,
    })),
    ...(friend.received ?? []),
  ];
  const senderId = (from: string) =>
    from === "Você"
      ? undefined
      : friends?.find(
          (f) => f.name === from || f.name.split(" ")[0] === from,
        )?.id;
  if (items.length === 0) {
    if (friend.doneToday === false) return null;
    return (
      <p className="mt-3 text-sm text-[var(--dim)]">
        Ainda sem incentivos — seja a primeira pessoa a incentivar.
      </p>
    );
  }
  return (
    <div className="mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
        <Heart size={14} className="text-[var(--accent)]" aria-hidden />
        Incentivos recebidos · {items.length}
      </p>
      <ul className="mt-1.5 space-y-1">
        {items.slice(0, 4).map((item, i) => {
          const fromId = senderId(item.from);
          return (
            <li key={`${item.from}-${i}`} className="text-sm leading-snug">
              {fromId && onOpenProfile ? (
                <button
                  type="button"
                  onClick={() => onOpenProfile(fromId)}
                  aria-label={`Ver perfil de ${item.from}`}
                  className="min-h-0 font-semibold underline decoration-dotted underline-offset-2"
                >
                  {item.from}
                </button>
              ) : (
                <span className={`font-semibold ${item.from === "Você" ? "text-[var(--green)]" : ""}`}>
                  {item.from}
                </span>
              )}{" "}
              <span className="text-[var(--dim)]">“{item.message}”</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* Parabéns de um toque: bolinha laranja no canto inferior direito
   do cartão, coração branco — comentar e conectar discretos ao
   lado dela, sem botão grande ocupando o cartão. */
export function CheerControls({
  friend,
  onCheer,
  onConnect,
  compact = false,
  onPrivate,
  detailsOpen = false,
  onToggleDetails,
  myInitials: mineInitials = "MT",
  myPhoto: minePhoto = null,
  simpleMode = false,
}: {
  friend: Friend;
  onCheer: (id: string, message?: string) => void;
  /* conectar para incentivar, direto do cartão (pedido de conexão) */
  onConnect?: (id: string) => void;
  compact?: boolean;
  /* enviar mensagem no privado, pequeno ao lado de Comentar */
  onPrivate?: (id: string) => void;
  /* cartão enxuto do Quem já fez hoje: reduzido por padrão,
     detalhes (comentar, privado, conectar) ao tocar */
  detailsOpen?: boolean;
  onToggleDetails?: () => void;
  myInitials?: string;
  myPhoto?: string | null;
  /* Modo Simples: incentivar sem selo nem promessa de pontos */
  simpleMode?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [commentOpen, setCommentOpen] = useState(false);
  /* comentar sob demanda, um cartão por vez: abrir um fecha os
     outros, para três caixas não competirem com o parabéns */
  useEffect(() => {
    const onOtherOpen = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail !== friend.id) setCommentOpen(false);
    };
    window.addEventListener("seu-ritmo:comment-open", onOtherOpen);
    return () => window.removeEventListener("seu-ritmo:comment-open", onOtherOpen);
  }, [friend.id]);
  function toggleComment() {
    setCommentOpen((open) => {
      if (!open) {
        window.dispatchEvent(
          new CustomEvent("seu-ritmo:comment-open", { detail: friend.id }),
        );
      }
      return !open;
    });
  }
  const inputId = `incentivo-${friend.id}-${compact ? "hoje" : "juntos"}`;
  const sentMessage = friend.cheerMessage ?? friend.phrase;
  const notDone = friend.doneToday === false;
  const firstName = friend.name.split(" ")[0] ?? friend.name;

  function sendCustom() {
    const message = draft.trim();
    if (!message) return;
    onCheer(friend.id, message);
    setDraft("");
    setCommentOpen(false);
  }

  const customForm = (
    <form
      className="mt-2.5 flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        sendCustom();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        {friend.cheered
          ? `Comentar na conquista de ${friend.name}, mesmo depois do parabéns`
          : `Escrever um incentivo para ${friend.name}`}
      </label>
      <input
        id={inputId}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={200}
        placeholder={
          friend.cheered
            ? `Comentar também para ${firstName}...`
            : "Escreva um incentivo..."
        }
        autoComplete="off"
        className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
      />
      <button
        type="submit"
        disabled={!draft.trim()}
        aria-label={
          friend.cheered
            ? `Enviar comentário para ${friend.name}`
            : `Enviar incentivo para ${friend.name}`
        }
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-3 text-base font-bold transition-opacity ${
          draft.trim()
            ? "bg-[var(--accent)] text-[var(--on-accent)]"
            : "bg-[var(--surface-2)] text-[var(--dim)] opacity-60"
        }`}
      >
        <Send size={16} aria-hidden /> {friend.cheered ? "Comentar" : "Enviar"}
      </button>
    </form>
  );

  const commentArea = commentOpen && (
    <div className="anim-rise">
      {!compact && !friend.cheered && (
        <div
          className="mt-2.5 flex flex-wrap gap-2"
          role="group"
          aria-label={`Frases prontas para incentivar ${friend.name}`}
        >
          {CHEER_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => {
                onCheer(friend.id, phrase);
                setCommentOpen(false);
              }}
              aria-label={`Incentivar ${friend.name} com a frase: ${phrase}`}
              className="min-h-11 rounded-full bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-medium"
            >
              {phrase}
            </button>
          ))}
        </div>
      )}
      {customForm}
    </div>
  );

  const detailsToggle = compact && onToggleDetails && (
    <button
      type="button"
      aria-expanded={detailsOpen}
      aria-label={
        detailsOpen
          ? `Ocultar detalhes da conquista de ${friend.name}`
          : `Ver detalhes da conquista de ${friend.name}: comentário, mensagem no privado e mais`
      }
      onClick={onToggleDetails}
      className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold text-[var(--dim)]"
    >
      Detalhes
      {detailsOpen ? (
        <ChevronUp size={16} className="text-[var(--green)]" aria-hidden />
      ) : (
        <ChevronDown size={16} className="text-[var(--green)]" aria-hidden />
      )}
    </button>
  );

  /* comentar e conectar discretos, ao lado da bolinha; no cartão
     reduzido, só o Detalhes — o resto mora na área expandida */
  const discreetActions =
    compact && !detailsOpen ? (
      <>{detailsToggle}</>
    ) : (
    <>
      <button
        type="button"
        aria-expanded={commentOpen}
        aria-label={
          friend.cheered
            ? `Comentar na conquista de ${friend.name}`
            : `Comentar um incentivo para ${friend.name}`
        }
        onClick={toggleComment}
        className={`flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold ${
          commentOpen ? "bg-[var(--surface-2)] text-[var(--accent)]" : "text-[var(--dim)]"
        }`}
      >
        <MessageCircle size={16} className={compact ? "text-[var(--green)]" : undefined} aria-hidden /> Comentar
      </button>
      {compact && onPrivate && (
        <button
          type="button"
          aria-label={`Enviar mensagem no privado para ${friend.name}: abre a conversa com ela na área de mensagens privadas`}
          onClick={() => onPrivate(friend.id)}
          className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dim)]"
        >
          <Mail size={16} className="text-[var(--green)]" aria-hidden />
          Enviar mensagem no privado
        </button>
      )}
      {onConnect &&
        (friend.connected || friend.close ? (
          <span
            role="status"
            aria-label={`Você e ${friend.name} já estão conectados`}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold text-[var(--green)]"
          >
            <Check size={16} strokeWidth={3} aria-hidden /> Conectados
          </span>
        ) : friend.connectionRequested ? (
          <span
            role="status"
            aria-label={`Pedido de conexão enviado para ${friend.name}, aguardando aceite`}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold text-[var(--accent)]"
          >
            <Check size={16} strokeWidth={3} aria-hidden /> Pedido enviado
          </span>
        ) : (
          <button
            type="button"
            aria-label={`Conectar para incentivar ${friend.name}: envia um pedido de conexão de amizade`}
            onClick={() => onConnect(friend.id)}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-semibold text-[var(--dim)]"
          >
            <UserPlus size={16} className={compact ? "text-[var(--green)]" : undefined} aria-hidden />{" "}
            {(friend as { pedidoRecebido?: boolean }).pedidoRecebido ? "Aceitar" : "Conectar"}
          </button>
        ))}
      {detailsToggle}
    </>
    );

  /* parabéns dado não fecha a conversa: comentar continua ao lado
     da bolinha, agora verdinha de feito */
  if (friend.cheered) {
    return (
      <div>
        {compact && detailsOpen && (
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl px-4 py-3" style={{ background: "rgba(47,224,140,0.12)" }} role="status">
            <Avatar initials={mineInitials} color="#0b6e4f" size={28} photoUrl={minePhoto} />
            <div className="min-w-0 flex-1 text-base leading-snug text-[var(--text)]">
              <p>
                <span className="font-semibold">Você</span> incentivou: “{sentMessage}”
              </p>
              {(friend.myComments ?? []).map((message, i) => (
                <p key={i} className="mt-1">
                  <span className="font-semibold">Você</span> comentou: “{message}”
                </p>
              ))}
              {(friend.repliesToMe ?? []).map((message, i) => (
                <p key={`resposta-${i}`} className="mt-1">
                  <span className="font-semibold">
                    {friend.name.split(" ")[0] ?? friend.name}
                  </span>{" "}
                  respondeu: “{message}”
                </p>
              ))}
            </div>
            <Heart size={18} fill="currentColor" className="mt-0.5 shrink-0 text-[var(--green)]" aria-hidden />
          </div>
        )}
        <div className={`mt-2 flex items-center justify-end gap-0.5 ${compact ? "flex-wrap" : ""}`}>
          <span className="mr-auto shrink-0 text-sm font-extrabold text-[var(--green)]">
            Parabéns dado!
          </span>
          {discreetActions}
          <span
            role="img"
            aria-label={`Parabéns já dado para ${friend.name}`}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 ${
              compact
                ? "text-white ring-[var(--green)]/60"
                : "bg-[var(--green-soft)] text-[var(--green)] ring-[var(--green)]/50"
            }`}
            style={compact ? { background: "linear-gradient(145deg, #00e676 0%, #00dc82 55%, #00c9a7 100%)" } : undefined}
          >
            <Heart size={20} fill="currentColor" aria-hidden />
          </span>
        </div>
        {commentArea}
      </div>
    );
  }

  return (
    <div>
      <div className={`mt-2 flex items-center justify-end gap-0.5 ${compact ? "flex-wrap" : ""}`}>
        <span className="mr-auto shrink-0 text-sm font-extrabold">
          {notDone ? "Incentivar" : "Parabéns!"}
        </span>
        {discreetActions}
        <button
          type="button"
          onClick={() => onCheer(friend.id)}
          aria-label={`${notDone ? "Incentivar" : "Dar parabéns para"} ${friend.name}: ${friend.phrase}${compact || simpleMode ? "" : ` Vale +${POINTS.cheer} pontos.`}`}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
            compact
              ? "shadow-[0_8px_24px_rgba(0,220,140,0.4)]"
              : "shadow-[0_8px_24px_rgba(255,150,20,0.4)]"
          }`}
          style={{
            background: compact
              ? "linear-gradient(145deg, #00e676 0%, #00dc82 55%, #00c9a7 100%)"
              : "linear-gradient(145deg, #ffc21c 0%, #ff9a1f 70%, #ff7a1a 100%)",
          }}
        >
          <Heart size={20} fill="currentColor" aria-hidden />
          {!compact && !simpleMode && (
            <span
              aria-hidden
              className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-2xs font-extrabold text-[#2b1f02] ring-2 ring-[var(--surface)]"
            >
              +{POINTS.cheer}
            </span>
          )}
        </button>
      </div>
      {commentArea}
    </div>
  );
}

