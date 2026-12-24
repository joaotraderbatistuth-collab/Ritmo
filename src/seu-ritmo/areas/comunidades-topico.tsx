/* Praça → dentro do tópico (o fórum): título, assuntos, enquete, comentários com foto, curtir, responder e excluir o próprio comentário/tópico. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { SubjectTags } from "./categorias";
import { Avatar } from "./compartilhado";
import { communityAuthor } from "./comunidades-formulario";
import { topicSubjects, type Community, type CommunityComment, type CommunityTopic } from "./comunidades-tipos";
import type { SimState } from "./estado";
import { ArrowLeft, Camera, ChevronRight, Heart, MessageCircle, Send, Trash2, X } from "lucide-react";
import type { ChangeEvent, Dispatch, ReactElement, RefObject, SetStateAction } from "react";

export interface ComunidadeTopicoProps {
  community: Community;
  state: SimState;
  topic: CommunityTopic;
  setTopicId: Dispatch<SetStateAction<string | null>>;
  noticeBanner: "" | ReactElement | null;
  onOpenProfile: (id: string) => void;
  toggleTopicLike: (c: Community, t: CommunityTopic) => void;
  confirmDeleteTopic: boolean;
  setConfirmDeleteTopic: Dispatch<SetStateAction<boolean>>;
  deleteTopic: (c: Community, t: CommunityTopic) => void;
  toggleCommentLike: (c: Community, t: CommunityTopic, comment: CommunityComment) => void;
  deleteCommentId: string | null;
  setDeleteCommentId: Dispatch<SetStateAction<string | null>>;
  deleteComment: (c: Community, t: CommunityTopic, commentId: string) => void;
  addComment: (c: Community, t: CommunityTopic) => void;
  commentDraft: string;
  setCommentDraft: Dispatch<SetStateAction<string>>;
  commentPhotoRef: RefObject<HTMLInputElement | null>;
  onCommentPhoto: (e: ChangeEvent<HTMLInputElement, ReactElement>) => Promise<void>;
  commentPhoto: string | null;
  setCommentPhoto: Dispatch<SetStateAction<string | null>>;
  commentError: string | null;
  joinCommunity: (c: Community) => void;
}

export function ComunidadeTopico({ community, state, topic, setTopicId, noticeBanner, onOpenProfile, toggleTopicLike, confirmDeleteTopic, setConfirmDeleteTopic, deleteTopic, toggleCommentLike, deleteCommentId, setDeleteCommentId, deleteComment, addComment, commentDraft, setCommentDraft, commentPhotoRef, onCommentPhoto, commentPhoto, setCommentPhoto, commentError, joinCommunity }: ComunidadeTopicoProps) {
  const isMember = community.memberIds.includes("me");
  const author = communityAuthor(state, topic.authorId);
  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={() => setTopicId(null)}
        aria-label={`Voltar para a comunidade ${community.name}`}
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> {community.name}
      </button>
      {noticeBanner}

      <h1
        className="mt-2 text-2xl font-extrabold leading-snug"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {topic.title}
      </h1>
      {topicSubjects(topic).length > 0 && (
        <div className="mt-2">
          <SubjectTags subjects={topicSubjects(topic)} />
        </div>
      )}
      {/* mensagem que abre o tópico */}
      <article className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        {author.isMe ? (
          <div className="flex items-center gap-3">
            <Avatar initials={author.initials} color={author.color} size={40} photoUrl={author.photoUrl} />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1.5 text-base font-bold">
                {author.name}
                <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
                  Você
                </span>
              </p>
              <p className="text-sm text-[var(--dim)]">abriu o tópico · {topic.whenLabel}</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onOpenProfile(topic.authorId)}
            aria-label={`Ver perfil de ${author.name}, que abriu este tópico`}
            className="flex w-full items-center gap-3 text-left"
          >
            <Avatar initials={author.initials} color={author.color} size={40} photoUrl={author.photoUrl} />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold">{author.name}</span>
              <span className="block text-sm text-[var(--dim)]">abriu o tópico · {topic.whenLabel}</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        )}
        {topic.body && (
          <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed">{topic.body}</p>
        )}
        {topic.image && (
          <img loading="lazy" decoding="async"
            src={topic.image}
            alt={`Foto enviada no tópico ${topic.title}`}
            className="mt-3 max-h-80 w-full rounded-2xl object-cover"
          />
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={Boolean(topic.likedByMe)}
            aria-label={`${topic.likedByMe ? "Descurtir" : "Curtir"} o tópico ${topic.title}`}
            onClick={() => toggleTopicLike(community, topic)}
            className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold ${
              topic.likedByMe
                ? "bg-[var(--danger-fill)]/15 text-[var(--danger)]"
                : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
          >
            <Heart
              size={16}
              aria-hidden
              fill={topic.likedByMe ? "currentColor" : "none"}
            />
            {topic.likes} {topic.likes === 1 ? "curtida" : "curtidas"}
          </button>
          <span className="flex h-11 items-center gap-1.5 px-2 text-sm font-semibold text-[var(--dim)]">
            <MessageCircle size={16} aria-hidden />
            {topic.comments.length}{" "}
            {topic.comments.length === 1 ? "comentário" : "comentários"}
          </span>
          {topic.authorId === "me" && !confirmDeleteTopic && (
            <button
              type="button"
              aria-label={`Excluir o tópico ${topic.title}`}
              onClick={() => setConfirmDeleteTopic(true)}
              className="ml-auto flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
            >
              <Trash2 size={16} aria-hidden /> Excluir tópico
            </button>
          )}
        </div>
        {confirmDeleteTopic && (
          <div className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
            <p className="text-base font-medium">
              Excluir este tópico e os {topic.comments.length}{" "}
              {topic.comments.length === 1 ? "comentário" : "comentários"} dele?
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                aria-label="Confirmar exclusão do tópico"
                onClick={() => deleteTopic(community, topic)}
                className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
              >
                Sim, excluir
              </button>
              <button
                type="button"
                aria-label="Manter o tópico"
                onClick={() => setConfirmDeleteTopic(false)}
                className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                Manter
              </button>
            </div>
          </div>
        )}
      </article>

      {/* comentários */}
      <h2
        className="mt-5 text-lg font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Comentários
      </h2>
      {topic.comments.length === 0 ? (
        <p className="mt-2 rounded-3xl bg-[var(--surface)] px-4 py-4 text-base text-[var(--dim)]">
          Ninguém comentou ainda. Seja a primeira pessoa a puxar conversa aqui embaixo.
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {topic.comments.map((comment) => {
            const commentAuthor = communityAuthor(state, comment.authorId);
            return (
              <li
                key={comment.id}
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
              >
                {commentAuthor.isMe ? (
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      initials={commentAuthor.initials}
                      color={commentAuthor.color}
                      size={34}
                      photoUrl={commentAuthor.photoUrl}
                    />
                    <p className="min-w-0 flex-1 text-base font-bold">
                      {commentAuthor.name}{" "}
                      <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
                        Você
                      </span>{" "}
                      <span className="text-sm font-normal text-[var(--dim)]">
                        · {comment.whenLabel}
                      </span>
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenProfile(comment.authorId)}
                    aria-label={`Ver perfil de ${commentAuthor.name}`}
                    className="flex w-full items-center gap-2.5 text-left"
                  >
                    <Avatar
                      initials={commentAuthor.initials}
                      color={commentAuthor.color}
                      size={34}
                      photoUrl={commentAuthor.photoUrl}
                    />
                    <span className="min-w-0 flex-1 truncate text-base font-bold">
                      {commentAuthor.name}{" "}
                      <span className="text-sm font-normal text-[var(--dim)]">
                        · {comment.whenLabel}
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                  </button>
                )}
                {comment.text && (
                  <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed">
                    {comment.text}
                  </p>
                )}
                {comment.image && (
                  <img loading="lazy" decoding="async"
                    src={comment.image}
                    alt={`Foto enviada por ${commentAuthor.name} no comentário`}
                    className="mt-2.5 max-h-72 w-full rounded-2xl object-cover"
                  />
                )}
                <div className="mt-1.5 flex items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={Boolean(comment.likedByMe)}
                    aria-label={`${comment.likedByMe ? "Descurtir" : "Curtir"} comentário de ${commentAuthor.name}`}
                    onClick={() => toggleCommentLike(community, topic, comment)}
                    className={`flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${
                      comment.likedByMe ? "text-[var(--danger)]" : "text-[var(--dim)]"
                    }`}
                  >
                    <Heart
                      size={16}
                      aria-hidden
                      fill={comment.likedByMe ? "currentColor" : "none"}
                    />
                    {comment.likes}
                  </button>
                  {comment.authorId === "me" && deleteCommentId !== comment.id && (
                    <button
                      type="button"
                      aria-label="Excluir meu comentário"
                      onClick={() => setDeleteCommentId(comment.id)}
                      className="flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                    >
                      <Trash2 size={16} aria-hidden /> Excluir
                    </button>
                  )}
                </div>
                {deleteCommentId === comment.id && (
                  <div className="mt-1 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5">
                    <p className="text-sm font-medium">Excluir este comentário?</p>
                    <button
                      type="button"
                      aria-label="Confirmar exclusão do comentário"
                      onClick={() => deleteComment(community, topic, comment.id)}
                      className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
                    >
                      Sim, excluir
                    </button>
                    <button
                      type="button"
                      aria-label="Manter o comentário"
                      onClick={() => setDeleteCommentId(null)}
                      className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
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

      {/* comentar: só quem participa; quem não participa entra primeiro */}
      {isMember ? (
        <form
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            addComment(community, topic);
          }}
        >
          <label htmlFor="novo-comentario" className="text-base font-bold">
            Comentar neste tópico
          </label>
          <textarea
            id="novo-comentario"
            value={commentDraft}
            onChange={(e) => setCommentDraft(e.target.value)}
            maxLength={600}
            rows={2}
            placeholder="Escreva sua resposta para a turma…"
            className="mt-2 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          <input
            ref={commentPhotoRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Adicionar foto ao comentário"
            onChange={onCommentPhoto}
          />
          {commentPhoto ? (
            <div className="mt-3">
              <img loading="lazy" decoding="async"
                src={commentPhoto}
                alt="Prévia da foto do comentário"
                className="max-h-56 w-full rounded-2xl object-cover"
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  aria-label="Trocar a foto do comentário"
                  onClick={() => commentPhotoRef.current?.click()}
                  className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
                >
                  <Camera size={16} aria-hidden /> Trocar foto
                </button>
                <button
                  type="button"
                  aria-label="Remover a foto do comentário"
                  onClick={() => setCommentPhoto(null)}
                  className="flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                >
                  <X size={16} aria-hidden /> Remover
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Adicionar foto ao comentário (opcional)"
              onClick={() => commentPhotoRef.current?.click()}
              className="mt-3 flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
            >
              <Camera size={16} aria-hidden /> Adicionar foto (opcional)
            </button>
          )}
          {commentError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
              {commentError}
            </p>
          )}
          <button
            type="submit"
            aria-label="Enviar comentário"
            className="btn-primary mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full text-base font-extrabold"
          >
            <Send size={18} aria-hidden /> Comentar
          </button>
        </form>
      ) : (
        <section
          aria-label="Participar para comentar"
          className="mt-4 rounded-3xl border border-[var(--accent)]/50 bg-[var(--surface)] px-4 py-4 text-center"
        >
          <p className="text-base font-medium">
            Você está só olhando. Entre na comunidade para comentar neste tópico.
          </p>
          <button
            type="button"
            aria-label={`Participar da comunidade ${community.name}`}
            onClick={() => joinCommunity(community)}
            className="btn-primary mt-3 h-12 w-full rounded-full text-base font-extrabold"
          >
            Participar da comunidade
          </button>
        </section>
      )}
    </main>
  );
}
