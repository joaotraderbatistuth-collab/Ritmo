/* Praça → dentro da comunidade: capa, membros, etiquetas, enquete, tópicos, criar tópico/enquete, participar/sair, editar e excluir comunidade. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { revealCreateForm } from "./atalhos-criacao";
import { SubjectTags, forumSubjectStyle } from "./categorias";
import { Avatar, BotaoAdicionarTopo } from "./compartilhado";
import { CommunityForm, CommunityTile, MemberStack, communityAuthor, type CommunityFormValues } from "./comunidades-formulario";
import { topicSubjects, type Community } from "./comunidades-tipos";
import type { SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { levelInfo } from "./gamificacao";
import { MinimalRow } from "./lista-minimalista";
import { ArrowLeft, Camera, Check, ChevronRight, Crown, ListChecks, MessageCircle, MessagesSquare, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import type { ChangeEvent, Dispatch, ReactElement, RefObject, SetStateAction } from "react";

export interface ComunidadeDetalheProps {
  community: Community;
  state: SimState;
  setCommunityId: Dispatch<SetStateAction<string | null>>;
  noticeBanner: "" | ReactElement | null;
  onOpenProfile: (id: string) => void;
  setState: (s: SimState) => void;
  membersOpen: boolean;
  setMembersOpen: Dispatch<SetStateAction<boolean>>;
  joinCommunity: (c: Community) => void;
  confirmLeave: boolean;
  setConfirmLeave: Dispatch<SetStateAction<boolean>>;
  leaveCommunity: (c: Community) => void;
  editOpen: boolean;
  setEditOpen: Dispatch<SetStateAction<boolean>>;
  confirmDeleteCommunity: boolean;
  setConfirmDeleteCommunity: Dispatch<SetStateAction<boolean>>;
  deleteCommunity: (c: Community) => void;
  topicOpen: boolean;
  setTopicOpen: Dispatch<SetStateAction<boolean>>;
  editCommunity: (c: Community, values: CommunityFormValues) => string | null;
  votePoll: (c: Community, optionId: string) => void;
  confirmDeletePoll: boolean;
  setConfirmDeletePoll: Dispatch<SetStateAction<boolean>>;
  updateCommunity: (id: string, update: (c: Community) => Community) => void;
  setNotice: Dispatch<SetStateAction<string | null>>;
  pollOpen: boolean;
  setPollOpen: Dispatch<SetStateAction<boolean>>;
  createPoll: (c: Community) => void;
  pollQuestion: string;
  setPollQuestion: Dispatch<SetStateAction<string>>;
  pollOptions: string[];
  setPollOptions: Dispatch<SetStateAction<string[]>>;
  pollError: string | null;
  communitiesToggle: ReactElement;
  createTopic: (c: Community) => void;
  selectedSubjects: string[];
  toggleTopicSubject: (subject: string) => void;
  addingSubject: boolean;
  setAddingSubject: Dispatch<SetStateAction<boolean>>;
  newSubject: string;
  setNewSubject: Dispatch<SetStateAction<string>>;
  addNewSubject: () => void;
  topicTitle: string;
  setTopicTitle: Dispatch<SetStateAction<string>>;
  topicBody: string;
  setTopicBody: Dispatch<SetStateAction<string>>;
  topicPhotoRef: RefObject<HTMLInputElement | null>;
  onTopicPhoto: (e: ChangeEvent<HTMLInputElement, ReactElement>) => Promise<void>;
  topicPhoto: string | null;
  setTopicPhoto: Dispatch<SetStateAction<string | null>>;
  topicError: string | null;
  communitiesListMode: boolean;
  openTopic: (id: string) => void;
  setCommentDraft: Dispatch<SetStateAction<string>>;
  setCommentPhoto: Dispatch<SetStateAction<string | null>>;
  setCommentError: Dispatch<SetStateAction<string | null>>;
  setConfirmDeleteTopic: Dispatch<SetStateAction<boolean>>;
  setDeleteCommentId: Dispatch<SetStateAction<string | null>>;
}

export function ComunidadeDetalhe({ community, state, setCommunityId, noticeBanner, onOpenProfile, setState, membersOpen, setMembersOpen, joinCommunity, confirmLeave, setConfirmLeave, leaveCommunity, editOpen, setEditOpen, confirmDeleteCommunity, setConfirmDeleteCommunity, deleteCommunity, topicOpen, setTopicOpen, editCommunity, votePoll, confirmDeletePoll, setConfirmDeletePoll, updateCommunity, setNotice, pollOpen, setPollOpen, createPoll, pollQuestion, setPollQuestion, pollOptions, setPollOptions, pollError, communitiesToggle, createTopic, selectedSubjects, toggleTopicSubject, addingSubject, setAddingSubject, newSubject, setNewSubject, addNewSubject, topicTitle, setTopicTitle, topicBody, setTopicBody, topicPhotoRef, onTopicPhoto, topicPhoto, setTopicPhoto, topicError, communitiesListMode, openTopic, setCommentDraft, setCommentPhoto, setCommentError, setConfirmDeleteTopic, setDeleteCommentId }: ComunidadeDetalheProps) {
  const isMember = community.memberIds.includes("me");
  const isOwner = community.ownerId === "me";
  const owner = communityAuthor(state, community.ownerId);
  const commentTotal = community.topics.reduce(
    (sum, t) => sum + t.comments.length,
    0,
  );
  const pollTotal = community.poll
    ? community.poll.options.reduce((sum, o) => sum + o.votes, 0)
    : 0;
  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={() => setCommunityId(null)}
        aria-label="Voltar para Comunidades"
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> Comunidades
      </button>
      {noticeBanner}

      <section
        aria-label={`Comunidade ${community.name}`}
        className="mt-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      >
        <div className="flex items-start gap-3.5">
          <CommunityTile community={community} size={64} />
          <div className="min-w-0 flex-1">
            <h1
              className="text-2xl font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {community.name}
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold text-[var(--dim)]">
                {community.category}
              </span>
              {isOwner ? (
                <span className="flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-bold text-[var(--gold)]">
                  <Crown size={12} aria-hidden /> Você criou
                </span>
              ) : isMember ? (
                <span className="flex items-center gap-1 rounded-full bg-[var(--green-soft)] px-2.5 py-1 text-xs font-bold text-[var(--green)]">
                  <Check size={12} strokeWidth={3} aria-hidden /> Você participa
                </span>
              ) : null}
            </p>
          </div>
        </div>
        {community.description && (
          <p className="mt-3 text-base leading-relaxed text-[var(--dim)]">
            {community.description}
          </p>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--dim)]">
          <span className="flex items-center gap-1.5">
            <Users size={16} aria-hidden /> {community.memberIds.length}{" "}
            {community.memberIds.length === 1 ? "membro" : "membros"}
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle size={16} aria-hidden /> {community.topics.length}{" "}
            {community.topics.length === 1 ? "tópico" : "tópicos"} · {commentTotal}{" "}
            {commentTotal === 1 ? "comentário" : "comentários"}
          </span>
          <span>
            criada por{" "}
            {owner.isMe ? (
              "você"
            ) : (
              <button
                type="button"
                onClick={() => onOpenProfile(community.ownerId)}
                aria-label={`Ver perfil de ${owner.name}, que criou a comunidade`}
                className="min-h-0 font-semibold text-[var(--text)] underline decoration-dotted underline-offset-2"
              >
                {owner.name}
              </button>
            )}
          </span>
        </p>

        <div className="mt-3">
          <LabelEditor
            allLabels={state.labels}
            selected={community.labels ?? []}
            itemLabel={`a comunidade ${community.name}`}
            onChange={(selected, allLabels) =>
              setState({
                ...state,
                labels: allLabels,
                communities: state.communities.map((c) =>
                  c.id === community.id ? { ...c, labels: selected } : c,
                ),
              })
            }
          />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <MemberStack state={state} memberIds={community.memberIds} onOpenProfile={onOpenProfile} />
          <button
            type="button"
            aria-expanded={membersOpen}
            aria-label={membersOpen ? "Esconder os membros" : "Ver os membros da comunidade"}
            onClick={() => setMembersOpen((v) => !v)}
            className="h-11 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
          >
            {membersOpen ? "Esconder membros" : "Ver membros"}
          </button>
        </div>
        {membersOpen && (
          <ul className="mt-2 divide-y divide-[var(--border)]" aria-label="Membros da comunidade">
            {community.memberIds.map((id) => {
              const member = communityAuthor(state, id);
              const friend = state.friends.find((f) => f.id === id);
              const levelName = friend
                ? levelInfo(friend.points).level.name
                : levelInfo(state.points).level.name;
              const row = (
                <>
                  <Avatar initials={member.initials} color={member.color} size={36} />
                  <span className="min-w-0 flex-1 text-base font-semibold">
                    {member.name}
                    {member.isMe && (
                      <span className="ml-1.5 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
                        Você
                      </span>
                    )}
                    <span className="block text-sm font-normal text-[var(--dim)]">
                      {levelName}
                      {community.ownerId === id ? " · criou a comunidade" : ""}
                    </span>
                  </span>
                  {community.ownerId === id && (
                    <Crown size={18} className="shrink-0 text-[var(--gold)]" aria-hidden />
                  )}
                  {!member.isMe && (
                    <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                  )}
                </>
              );
              return (
                <li key={id}>
                  {member.isMe ? (
                    <div className="flex items-center gap-3 py-2.5">{row}</div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenProfile(id)}
                      aria-label={`Ver perfil de ${member.name}, membro da comunidade`}
                      className="flex w-full items-center gap-3 py-2.5 text-left"
                    >
                      {row}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* entrar / sair / editar */}
        {!isMember && (
          <button
            type="button"
            aria-label={`Participar da comunidade ${community.name}`}
            onClick={() => joinCommunity(community)}
            className="btn-primary mt-4 h-12 w-full rounded-full text-base font-extrabold"
          >
            Participar da comunidade
          </button>
        )}
        {isMember && !isOwner && !confirmLeave && (
          <button
            type="button"
            aria-label={`Sair da comunidade ${community.name}`}
            onClick={() => setConfirmLeave(true)}
            className="mt-4 h-11 rounded-full bg-[var(--surface-2)] px-5 text-sm font-bold text-[var(--dim)]"
          >
            Sair da comunidade
          </button>
        )}
        {confirmLeave && (
          <div className="mt-4 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
            <p className="text-base font-medium">
              Sair de “{community.name}”? Seus comentários continuam lá, e você pode voltar
              quando quiser.
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                aria-label="Confirmar saída da comunidade"
                onClick={() => leaveCommunity(community)}
                className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
              >
                Sim, sair
              </button>
              <button
                type="button"
                aria-label="Continuar na comunidade"
                onClick={() => setConfirmLeave(false)}
                className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                Ficar
              </button>
            </div>
          </div>
        )}
        {isOwner && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              aria-expanded={editOpen}
              aria-label={`Editar a comunidade ${community.name}`}
              onClick={() => setEditOpen((v) => !v)}
              className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
            >
              <Pencil size={16} aria-hidden /> Editar comunidade
            </button>
            {!confirmDeleteCommunity && (
              <button
                type="button"
                aria-label={`Excluir a comunidade ${community.name}`}
                onClick={() => setConfirmDeleteCommunity(true)}
                className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                <Trash2 size={16} aria-hidden /> Excluir
              </button>
            )}
          </div>
        )}
        {confirmDeleteCommunity && (
          <div className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
            <p className="text-base font-medium">
              Excluir “{community.name}” com todos os tópicos e comentários? Não tem volta.
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                aria-label="Confirmar exclusão da comunidade"
                onClick={() => deleteCommunity(community)}
                className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
              >
                Sim, excluir
              </button>
              <button
                type="button"
                aria-label="Manter a comunidade"
                onClick={() => setConfirmDeleteCommunity(false)}
                className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                Manter
              </button>
            </div>
          </div>
        )}
      </section>

      {/* novo tópico abaixo da apresentação da comunidade,
          antes dos tópicos (padrão de todas as áreas) */}
      {isMember && !topicOpen && (
        <BotaoAdicionarTopo
          label="Novo tópico"
          ariaLabel="Novo tópico: vai direto ao formulário de novo tópico nesta comunidade"
          onClick={() => {
            setTopicOpen(true);
            revealCreateForm("criar-topico");
          }}
        />
      )}

      {editOpen && isOwner && (
        <CommunityForm
          title="Editar comunidade"
          submitLabel="Salvar alterações"
          categories={state.communityCategories}
          showIdeas={false}
          initial={{
            name: community.name,
            description: community.description,
            category: community.category,
            icon: community.icon,
            color: community.color,
            image: community.image ?? null,
            isNewCategory: false,
          }}
          onSubmit={(values) => editCommunity(community, values)}
          onCancel={() => setEditOpen(false)}
        />
      )}

      {/* enquete, clássica das comunidades */}
      {community.poll ? (
        <section
          aria-label={`Enquete: ${community.poll.question}`}
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
        >
          <p className="flex items-center gap-2 text-sm font-bold text-[var(--gold)]">
            <ListChecks size={16} aria-hidden /> Enquete da comunidade
          </p>
          <h2 className="mt-1.5 text-lg font-extrabold leading-snug">{community.poll.question}</h2>
          <div className="mt-3 space-y-2">
            {community.poll.options.map((option) => {
              const pct =
                pollTotal > 0 ? Math.round((option.votes / pollTotal) * 100) : 0;
              const mine = community.poll?.myVote === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={!isMember}
                  aria-pressed={mine}
                  aria-label={`Votar em ${option.label}, ${option.votes} ${option.votes === 1 ? "voto" : "votos"}, ${pct} por cento${mine ? ". Seu voto" : ""}`}
                  onClick={() => votePoll(community, option.id)}
                  className={`relative block min-h-11 w-full overflow-hidden rounded-2xl border text-left ${
                    mine
                      ? "border-[var(--accent)]"
                      : "border-[var(--border)]"
                  } ${isMember ? "" : "opacity-80"}`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 ${mine ? "bg-[var(--accent-soft)]" : "bg-[var(--surface-2)]"}`}
                    style={{ width: `${pct}%` }}
                  />
                  <span className="relative flex items-center gap-2 px-4 py-3">
                    <span className="min-w-0 flex-1 text-base font-semibold">
                      {option.label}
                      {mine && (
                        <span className="ml-1.5 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-extrabold text-[var(--on-accent)]">
                          seu voto
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-[var(--dim)]">
                      {pct}% · {option.votes}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-sm text-[var(--dim)]">
            {pollTotal} {pollTotal === 1 ? "voto" : "votos"} ·{" "}
            {isMember
              ? "toque numa opção para votar; tocar de novo tira o voto"
              : "entre na comunidade para votar"}
          </p>
          {community.poll.authorId === "me" && !confirmDeletePoll && (
            <button
              type="button"
              aria-label="Encerrar e excluir a enquete"
              onClick={() => setConfirmDeletePoll(true)}
              className="mt-1 flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
            >
              <Trash2 size={16} aria-hidden /> Encerrar enquete
            </button>
          )}
          {confirmDeletePoll && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5">
              <p className="text-sm font-medium">Encerrar e excluir esta enquete?</p>
              <button
                type="button"
                aria-label="Confirmar encerramento da enquete"
                onClick={() => {
                  updateCommunity(community.id, (item) => ({ ...item, poll: null }));
                  setConfirmDeletePoll(false);
                  setNotice("Enquete encerrada.");
                }}
                className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
              >
                Sim, encerrar
              </button>
              <button
                type="button"
                aria-label="Manter a enquete"
                onClick={() => setConfirmDeletePoll(false)}
                className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                Manter
              </button>
            </div>
          )}
        </section>
      ) : (
        isMember &&
        !pollOpen && (
          <button
            type="button"
            aria-label="Criar uma enquete nesta comunidade"
            onClick={() => setPollOpen(true)}
            className="mt-4 flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--gold)]"
          >
            <ListChecks size={16} aria-hidden /> Criar enquete
          </button>
        )
      )}
      {pollOpen && isMember && !community.poll && (
        <section
          aria-label="Criar enquete"
          className="anim-rise mt-4 rounded-3xl border border-[var(--gold)]/50 bg-[var(--surface)] px-4 py-4"
        >
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Nova enquete
          </h2>
          <form
            className="mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              createPoll(community);
            }}
          >
            <label htmlFor="enquete-pergunta" className="text-sm font-semibold">
              Pergunta
            </label>
            <input
              id="enquete-pergunta"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              maxLength={120}
              placeholder="Ex.: Qual é o melhor horário para treinar?"
              autoComplete="off"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            {pollOptions.map((option, i) => (
              <div key={i} className="mt-2.5">
                <label htmlFor={`enquete-opcao-${i}`} className="text-sm font-semibold">
                  Opção {i + 1}
                  {i >= 2 && <span className="font-normal text-[var(--dim)]"> (opcional)</span>}
                </label>
                <input
                  id={`enquete-opcao-${i}`}
                  value={option}
                  onChange={(e) =>
                    setPollOptions((list) =>
                      list.map((item, index) => (index === i ? e.target.value : item)),
                    )
                  }
                  maxLength={60}
                  placeholder={i === 0 ? "Ex.: De manhã cedo" : i === 1 ? "Ex.: No fim do dia" : ""}
                  autoComplete="off"
                  className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                />
              </div>
            ))}
            {pollError && (
              <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
                {pollError}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                aria-label="Publicar a enquete"
                className="btn-primary h-12 flex-1 rounded-full text-base font-extrabold"
              >
                Publicar enquete
              </button>
              <button
                type="button"
                aria-label="Cancelar a enquete"
                onClick={() => setPollOpen(false)}
                className="h-12 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--dim)]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      {/* tópicos do fórum */}
      <div className="mt-6 flex items-center justify-between gap-2">
        <h2 className="min-w-0 flex-1 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Tópicos
        </h2>
        {communitiesToggle}
        {isMember && (
          <button
            type="button"
            aria-expanded={topicOpen}
            aria-label="Criar um novo tópico"
            onClick={() => setTopicOpen((v) => !v)}
            className="btn-primary flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold"
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Novo tópico
          </button>
        )}
      </div>

      {topicOpen && isMember && (
        <section
          id="criar-topico"
          aria-label="Criar tópico"
          className="anim-rise mt-3 rounded-3xl border border-[var(--accent)]/50 bg-[var(--surface)] px-4 py-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createTopic(community);
            }}
          >
            <p className="text-sm font-semibold" id="topico-assuntos">
              Assunto do post{" "}
              <span className="font-normal text-[var(--dim)]">
                (opcional, pode escolher vários)
              </span>
            </p>
            <p className="mt-0.5 text-sm text-[var(--dim)]">
              A tag colorida aparece no post e ajuda a turma a saber do
              que se trata. Se não encaixar em nenhum, usa Outros.
            </p>
            <div
              className="mt-2 flex flex-wrap gap-2"
              role="group"
              aria-labelledby="topico-assuntos"
            >
              {state.forumSubjects.map((subject) => {
                const subjectStyle = forumSubjectStyle(subject);
                const SubjectIcon = subjectStyle.icon;
                const selected = selectedSubjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Assunto ${subject}${selected ? ", escolhido" : ""}`}
                    onClick={() => toggleTopicSubject(subject)}
                    className="flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold"
                    style={
                      selected
                        ? { background: subjectStyle.color, color: "#07130d" }
                        : { background: subjectStyle.soft, color: subjectStyle.color }
                    }
                  >
                    <SubjectIcon size={16} aria-hidden /> {subject}
                    {selected && <Check size={16} strokeWidth={3} aria-hidden />}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={addingSubject}
                aria-label="Adicionar um novo assunto do fórum"
                onClick={() => setAddingSubject((v) => !v)}
                className={`flex h-11 items-center gap-1 rounded-full px-4 text-sm font-bold ${
                  addingSubject
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface-2)] text-[var(--accent)]"
                }`}
              >
                <Plus size={16} strokeWidth={3} aria-hidden /> adicionar uma nova
              </button>
            </div>
            {addingSubject && (
              <div className="mt-2">
                <label htmlFor="topico-novo-assunto" className="sr-only">
                  Nome do novo assunto
                </label>
                <div className="flex gap-2">
                  <input
                    id="topico-novo-assunto"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    maxLength={30}
                    placeholder="Nome do novo assunto"
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                  <button
                    type="button"
                    aria-label="Adicionar o novo assunto e usar neste post"
                    onClick={addNewSubject}
                    className="btn-primary h-12 shrink-0 rounded-full px-5 text-base font-extrabold"
                  >
                    Adicionar
                  </button>
                </div>
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  O assunto novo entra na lista, com cor própria, para os
                  próximos posts.
                </p>
              </div>
            )}
            <label htmlFor="topico-titulo" className="mt-4 block text-sm font-semibold">
              Título do tópico
            </label>
            <input
              id="topico-titulo"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              maxLength={90}
              placeholder="Ex.: Qual é o recorde de sonecas de vocês?"
              autoComplete="off"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <label htmlFor="topico-mensagem" className="mt-3 block text-sm font-semibold">
              Mensagem inicial <span className="font-normal text-[var(--dim)]">(opcional)</span>
            </label>
            <textarea
              id="topico-mensagem"
              value={topicBody}
              onChange={(e) => setTopicBody(e.target.value)}
              maxLength={600}
              rows={3}
              placeholder="Puxa a conversa: conta o seu lado e pergunta o da turma."
              className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <input
              ref={topicPhotoRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Adicionar foto ao tópico"
              onChange={onTopicPhoto}
            />
            {topicPhoto ? (
              <div className="mt-3">
                <img loading="lazy" decoding="async"
                  src={topicPhoto}
                  alt="Prévia da foto do tópico"
                  className="max-h-56 w-full rounded-2xl object-cover"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    aria-label="Trocar a foto do tópico"
                    onClick={() => topicPhotoRef.current?.click()}
                    className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
                  >
                    <Camera size={16} aria-hidden /> Trocar foto
                  </button>
                  <button
                    type="button"
                    aria-label="Remover a foto do tópico"
                    onClick={() => setTopicPhoto(null)}
                    className="flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                  >
                    <X size={16} aria-hidden /> Remover
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                aria-label="Adicionar foto ao tópico (opcional)"
                onClick={() => topicPhotoRef.current?.click()}
                className="mt-3 flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
              >
                <Camera size={16} aria-hidden /> Adicionar foto (opcional)
              </button>
            )}
            {topicError && (
              <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
                {topicError}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                aria-label="Publicar o tópico"
                className="btn-primary h-12 flex-1 rounded-full text-base font-extrabold"
              >
                Publicar tópico
              </button>
              <button
                type="button"
                aria-label="Cancelar o tópico"
                onClick={() => setTopicOpen(false)}
                className="h-12 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--dim)]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      {community.topics.length === 0 ? (
        <div className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-6 text-center">
          <MessagesSquare size={34} className="mx-auto text-[var(--dim)]" aria-hidden />
          <p className="mt-2 text-base font-semibold">Nenhum tópico ainda</p>
          <p className="mt-1 text-base text-[var(--dim)]">
            {isMember
              ? "Abra o primeiro tópico e puxe a conversa da turma."
              : "Entre na comunidade e abra o primeiro tópico."}
          </p>
        </div>
      ) : (
        communitiesListMode ? (
        <ul
          className="mt-1.5"
          aria-label="Tópicos em lista minimalista: só o iconezinho e o nome de cada tópico"
        >
          {community.topics.map((t) => (
            <MinimalRow
              key={t.id}
              name={t.title}
              icon={<MessageCircle size={16} />}
              chevron
              ariaLabel={`Abrir o tópico ${t.title}${topicSubjects(t).length > 0 ? `, assuntos ${topicSubjects(t).join(", ")}` : ""}, ${t.comments.length} ${t.comments.length === 1 ? "comentário" : "comentários"}`}
              onClick={() => {
                openTopic(t.id);
                setCommentDraft("");
                setCommentPhoto(null);
                setCommentError(null);
                setConfirmDeleteTopic(false);
                setDeleteCommentId(null);
              }}
            />
          ))}
        </ul>
        ) : (
        <ul className="mt-3 space-y-2.5">
          {community.topics.map((t) => {
            const topicAuthor = communityAuthor(state, t.authorId);
            const lastComment = t.comments[t.comments.length - 1];
            const lastAuthor = lastComment
              ? communityAuthor(state, lastComment.authorId)
              : null;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  aria-label={`Abrir o tópico ${t.title}${topicSubjects(t).length > 0 ? `, assuntos ${topicSubjects(t).join(", ")}` : ""}, ${t.comments.length} ${t.comments.length === 1 ? "comentário" : "comentários"}`}
                  onClick={() => {
                    openTopic(t.id);
                    setCommentDraft("");
                    setCommentPhoto(null);
                    setCommentError(null);
                    setConfirmDeleteTopic(false);
                    setDeleteCommentId(null);
                  }}
                  className="flex w-full items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left"
                >
                  {t.image ? (
                    <img
                      src={t.image}
                      alt=""
                      aria-hidden
                      className="h-11 w-11 shrink-0 rounded-2xl object-cover"
                    />
                  ) : (
                    <Avatar
                      initials={topicAuthor.initials}
                      color={topicAuthor.color}
                      size={40}
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold leading-snug">{t.title}</span>
                    {topicSubjects(t).length > 0 && (
                      <span className="mt-1.5 block">
                        <SubjectTags subjects={topicSubjects(t)} />
                      </span>
                    )}
                    <span className="mt-0.5 block text-sm text-[var(--dim)]">
                      {topicAuthor.isMe ? "Você" : topicAuthor.name} · {t.whenLabel} ·{" "}
                      {t.comments.length}{" "}
                      {t.comments.length === 1 ? "comentário" : "comentários"}
                      {t.likes > 0 ? ` · ${t.likes} curtidas` : ""}
                    </span>
                    {lastComment && lastAuthor && (
                      <span className="mt-1 block truncate text-sm text-[var(--dim)]">
                        <span className="font-semibold text-[var(--text)]">
                          {lastAuthor.isMe ? "Você" : lastAuthor.name.split(" ")[0]}:
                        </span>{" "}
                        {lastComment.text}
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    size={20}
                    className="mt-1 shrink-0 text-[var(--dim)]"
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
        )
      )}
    </main>
  );
}
