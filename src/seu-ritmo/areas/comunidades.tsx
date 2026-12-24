/* Comunidades — fórum: lista, formulário de comunidade e tela das comunidades. Categorias em areas/categorias.tsx; segurança em areas/seguranca.tsx. */
import {
type QuickCreateSignal,
revealCreateForm
} from "./atalhos-criacao";

import { type CommunityComment, type CommunityTopic, type Community } from "./comunidades-tipos";
import { areaListMode, isSimpleMode, withAreaView, type SimState } from "./estado";
import {
fileToPhotoDataUrl
} from "./juntos-pessoas";

import {
type ComunidadesPart,
normalizeVoice
} from "./navegacao-e-voz";
import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from "react";

import { ViewModeToggle } from "./lista-minimalista";
import {
captureScroll,
restoreScroll,
type ScrollPositions
} from "./rolagem";


import { type CommunityFormValues } from "./comunidades-formulario";
import { ComunidadeTopico } from "./comunidades-topico";
import { ComunidadeDetalhe } from "./comunidades-detalhe";
import { ComunidadesLista } from "./comunidades-lista";

export {
  COMMUNITY_ICON_OPTIONS,
  CommunityForm,
  CommunityTile,
  MemberStack,
  communityAuthor,
  type CommunityFormValues,
  type PeopleQuickFilter,
} from "./comunidades-formulario";

import { type CommunityFilter } from "./comunidades-pecas";
export type { CommunityFilter } from "./comunidades-pecas";

/* posição da rolagem guardada ao alternar entre Comunidades e
   Marketplace na Praça, fora do componente: vale mesmo se a
   tela remontar na troca (areas/rolagem.ts) */
let pracaScrollRestore: ScrollPositions | null = null;

export function Comunidades({
  state,
  setState,
  onOpenProfile,
  part: rawPart,
  onPartChange,
  nav,
  onNavConsumed,
  quickCreate,
  onQuickCreateConsumed,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onOpenProfile: (id: string) => void;
  /* duas partes lado a lado: Fórum (conversa) e Marketplace (venda) */
  part: ComunidadesPart;
  onPartChange: (part: ComunidadesPart) => void;
  /* tópico pedido a partir da Home; consumido uma vez e limpo */
  nav: { communityId: string; topicId: string | null; nonce: number } | null;
  onNavConsumed: () => void;
  /* "+" → Comunidades: abre direto o formulário de nova comunidade */
  quickCreate?: QuickCreateSignal | null;
  onQuickCreateConsumed?: () => void;
}) {
  /* Modo Simples: Comunidades é só o Fórum — o Marketplace é da
     versão paga e aparece BLOQUEADO na Praça (cadeado + selo
     Completo), sem sumir da tela (20/12/2026) */
  const simpleMode = isSimpleMode(state);
  /* lista x blocos do Fórum, nos dois modos como em
     Ferramentas (decisão de 19/12/2026): comunidades e
     tópicos só com iconezinho e nome na lista; o Marketplace
     tem o alternar dele, nos anúncios */
  const communitiesListMode = areaListMode(state, "comunidades");
  const communitiesToggle = (
    <ViewModeToggle
      listMode={communitiesListMode}
      label="Comunidades"
      detail="só o iconezinho e o nome de cada comunidade e de cada tópico, sem outros detalhes"
      onToggle={() =>
        setState(
          withAreaView(state, "comunidades", communitiesListMode ? "cartao" : "lista"),
        )
      }
    />
  );
  const part: ComunidadesPart = simpleMode ? "forum" : rawPart;
  /* alternar entre Comunidades e Marketplace na Praça nunca
     sobe a tela (decisão de 19/12/2026): guarda a posição da
     rolagem no toque e repõe a mesma posição depois da troca,
     em qualquer um dos quadros, do seletor ou do botão de
     alternar — só o conteúdo da área muda */
  function switchPart(next: ComunidadesPart) {
    if (next === part) return;
    pracaScrollRestore = captureScroll();
    onPartChange(next);
  }
  useLayoutEffect(() => {
    if (!pracaScrollRestore) return;
    const saved = pracaScrollRestore;
    restoreScroll(saved);
    const timer = setTimeout(() => {
      if (pracaScrollRestore === saved) pracaScrollRestore = null;
    }, 200);
    return () => clearTimeout(timer);
  }, [part]);
  const [communityId, setCommunityId] = useState<string | null>(nav?.communityId ?? null);
  const [topicId, setTopicId] = useState<string | null>(nav?.topicId ?? null);
  /* abrir comunidade/tópico não sobe ao topo: fica onde a
     pessoa clicou, e voltar cai no mesmo lugar da lista
     (regra geral de 20/12/2026, areas/rolagem.ts). Guarda a
     posição do toque que abriu cada nível. */
  const communityScrollRef = useRef<ScrollPositions | null>(null);
  const topicScrollRef = useRef<ScrollPositions | null>(null);
  function openTopic(id: string) {
    topicScrollRef.current = captureScroll();
    setTopicId(id);
  }
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CommunityFilter>("todas");
  const [createOpen, setCreateOpen] = useState(false);
  const [marketplaceFormSignal, setMarketplaceFormSignal] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  /* dentro da comunidade */
  const [editOpen, setEditOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDeleteCommunity, setConfirmDeleteCommunity] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [topicTitle, setTopicTitle] = useState("");
  const [topicBody, setTopicBody] = useState("");
  /* assuntos (tags coloridas) do novo post: opcionais, pode
     escolher vários; assunto novo entra na lista para os próximos */
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [addingSubject, setAddingSubject] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [topicError, setTopicError] = useState<string | null>(null);
  const [topicPhoto, setTopicPhoto] = useState<string | null>(null);
  const topicPhotoRef = useRef<HTMLInputElement>(null);
  const [pollOpen, setPollOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", "", "", ""]);
  const [pollError, setPollError] = useState<string | null>(null);
  const [confirmDeletePoll, setConfirmDeletePoll] = useState(false);

  /* dentro do tópico */
  const [commentDraft, setCommentDraft] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentPhoto, setCommentPhoto] = useState<string | null>(null);
  const commentPhotoRef = useRef<HTMLInputElement>(null);
  const [confirmDeleteTopic, setConfirmDeleteTopic] = useState(false);
  const [deleteCommentId, setDeleteCommentId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const positions = topicId
      ? topicScrollRef.current
      : communityId
        ? (topicScrollRef.current ?? communityScrollRef.current)
        : communityScrollRef.current;
    if (positions) restoreScroll(positions);
  }, [communityId, topicId]);

  useEffect(() => {
    if (!nav) return;
    communityScrollRef.current = null;
    topicScrollRef.current = null;
    onPartChange("forum");
    setCommunityId(nav.communityId);
    setTopicId(nav.topicId);
    onNavConsumed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav]);

  useEffect(() => {
    if (quickCreate?.kind !== "comunidades") return;
    communityScrollRef.current = null;
    topicScrollRef.current = null;
    onPartChange("forum");
    setCommunityId(null);
    setTopicId(null);
    setCreateOpen(true);
    revealCreateForm("criar-comunidade");
    onQuickCreateConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickCreate]);

  const community = communityId
    ? state.communities.find((c) => c.id === communityId)
    : undefined;
  const topic =
    community && topicId ? community.topics.find((t) => t.id === topicId) : undefined;
  const myCommunities = state.communities.filter((c) => c.memberIds.includes("me"));

  function updateCommunity(id: string, update: (c: Community) => Community) {
    setState({
      ...state,
      communities: state.communities.map((c) => (c.id === id ? update(c) : c)),
    });
  }

  function openCommunity(id: string) {
    communityScrollRef.current = captureScroll();
    topicScrollRef.current = null;
    setCommunityId(id);
    setTopicId(null);
    setEditOpen(false);
    setMembersOpen(false);
    setConfirmLeave(false);
    setConfirmDeleteCommunity(false);
    setTopicOpen(false);
    setPollOpen(false);
    setConfirmDeletePoll(false);
  }

  function joinCommunity(c: Community) {
    if (c.memberIds.includes("me")) return;
    updateCommunity(c.id, (item) => ({ ...item, memberIds: [...item.memberIds, "me"] }));
    setNotice(`Você entrou em “${c.name}”. Agora é só abrir um tópico ou comentar.`);
  }

  function leaveCommunity(c: Community) {
    updateCommunity(c.id, (item) => ({
      ...item,
      memberIds: item.memberIds.filter((id) => id !== "me"),
    }));
    setConfirmLeave(false);
    setNotice(`Você saiu de “${c.name}”. Pode voltar quando quiser.`);
  }

  function createCommunity(values: CommunityFormValues): string | null {
    const duplicate = state.communities.some(
      (c) => normalizeVoice(c.name) === normalizeVoice(values.name),
    );
    if (duplicate) {
      return "Já existe uma comunidade com esse nome — entra nela ou muda um pouquinho o nome.";
    }
    const created: Community = {
      id: `com-${Date.now()}`,
      name: values.name,
      description: values.description,
      category: values.category,
      icon: values.icon,
      color: values.color,
      image: values.image,
      ownerId: "me",
      memberIds: ["me"],
      topics: [],
      poll: null,
    };
    setState({
      ...state,
      communities: [created, ...state.communities],
      communityCategories: values.isNewCategory
        ? [...state.communityCategories, values.category]
        : state.communityCategories,
    });
    setCreateOpen(false);
    setSearch("");
    setFilter("todas");
    openCommunity(created.id);
    setNotice(
      `Comunidade “${created.name}” criada! Abra o primeiro tópico para chamar a turma.`,
    );
    return null;
  }

  function editCommunity(c: Community, values: CommunityFormValues): string | null {
    const duplicate = state.communities.some(
      (item) => item.id !== c.id && normalizeVoice(item.name) === normalizeVoice(values.name),
    );
    if (duplicate) {
      return "Já existe outra comunidade com esse nome — muda um pouquinho o nome.";
    }
    setState({
      ...state,
      communities: state.communities.map((item) =>
        item.id === c.id
          ? {
              ...item,
              name: values.name,
              description: values.description,
              category: values.category,
              icon: values.icon,
              color: values.color,
              image: values.image,
            }
          : item,
      ),
      communityCategories: values.isNewCategory
        ? [...state.communityCategories, values.category]
        : state.communityCategories,
    });
    setEditOpen(false);
    setNotice("Comunidade atualizada.");
    return null;
  }

  function deleteCommunity(c: Community) {
    setState({
      ...state,
      communities: state.communities.filter((item) => item.id !== c.id),
    });
    setCommunityId(null);
    setTopicId(null);
    setConfirmDeleteCommunity(false);
    setNotice(`Comunidade “${c.name}” excluída.`);
  }

  async function onTopicPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await fileToPhotoDataUrl(file);
    if (dataUrl) setTopicPhoto(dataUrl);
    else setTopicError("Não consegui ler essa foto. Tente outra imagem.");
  }

  async function onCommentPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await fileToPhotoDataUrl(file);
    if (dataUrl) setCommentPhoto(dataUrl);
    else setCommentError("Não consegui ler essa foto. Tente outra imagem.");
  }

  function toggleTopicSubject(subject: string) {
    setTopicError(null);
    setSelectedSubjects((list) =>
      list.includes(subject)
        ? list.filter((item) => item !== subject)
        : list.length >= 4
          ? list
          : [...list, subject],
    );
    if (!selectedSubjects.includes(subject) && selectedSubjects.length >= 4) {
      setTopicError("Até 4 assuntos por post, para a tag continuar fácil de bater o olho.");
    }
  }

  function addNewSubject() {
    const clean = newSubject.trim().slice(0, 30);
    if (!clean) {
      setTopicError("Escreva o nome do novo assunto ou escolha um da lista.");
      return;
    }
    const existing = state.forumSubjects.find(
      (item) => item.toLowerCase() === clean.toLowerCase(),
    );
    const subject = existing ?? clean;
    if (!existing) {
      /* assunto criado entra na lista, com cor própria, antes do
         "Outros" genérico que fecha a lista */
      setState({
        ...state,
        forumSubjects: [
          ...state.forumSubjects.filter((item) => item !== "Outros"),
          subject,
          "Outros",
        ],
      });
    }
    const full = !selectedSubjects.includes(subject) && selectedSubjects.length >= 4;
    if (!selectedSubjects.includes(subject)) toggleTopicSubject(subject);
    setNewSubject("");
    setAddingSubject(false);
    setTopicError(
      full
        ? "Assunto criado e guardado na lista. Este post já tem 4 assuntos; tira um para usar o novo."
        : null,
    );
  }

  function createTopic(c: Community) {
    const title = topicTitle.trim();
    if (!title) {
      setTopicError("Dê um título para o tópico — é ele que chama a turma para conversar.");
      return;
    }
    /* assunto é opcional: sem nenhum, o post sai sem tag; quem
       escreveu um assunto novo e não tocou em adicionar também
       entra, para não perder o que a pessoa digitou */
    const typed = addingSubject ? newSubject.trim().slice(0, 30) : "";
    const existingTyped = typed
      ? state.forumSubjects.find(
          (item) => item.toLowerCase() === typed.toLowerCase(),
        )
      : undefined;
    const subjects = [
      ...new Set([
        ...selectedSubjects,
        ...(typed ? [existingTyped ?? typed] : []),
      ]),
    ].slice(0, 4);
    const created: CommunityTopic = {
      id: `top-${Date.now()}`,
      title: title.slice(0, 90),
      body: topicBody.trim().slice(0, 600),
      subjects,
      image: topicPhoto,
      authorId: "me",
      whenLabel: "agora",
      likes: 0,
      comments: [],
    };
    setState({
      ...state,
      communities: state.communities.map((item) =>
        item.id === c.id ? { ...item, topics: [created, ...item.topics] } : item,
      ),
      forumSubjects:
        typed && !existingTyped
          ? [
              ...state.forumSubjects.filter((item) => item !== "Outros"),
              typed,
              "Outros",
            ]
          : state.forumSubjects,
    });
    setTopicTitle("");
    setTopicBody("");
    setSelectedSubjects([]);
    setAddingSubject(false);
    setNewSubject("");
    setTopicPhoto(null);
    setTopicError(null);
    setTopicOpen(false);
    openTopic(created.id);
    setNotice(
      subjects.length > 0
        ? `Tópico criado com ${subjects.length === 1 ? "a tag" : "as tags"} ${subjects.join(", ")}! A turma já pode comentar.`
        : "Tópico criado! A turma já pode comentar.",
    );
  }

  function createPoll(c: Community) {
    const question = pollQuestion.trim();
    const options = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!question) {
      setPollError("Escreva a pergunta da enquete.");
      return;
    }
    if (options.length < 2) {
      setPollError("Coloque pelo menos duas opções para a turma votar.");
      return;
    }
    updateCommunity(c.id, (item) => ({
      ...item,
      poll: {
        id: `enq-${Date.now()}`,
        question: question.slice(0, 120),
        authorId: "me",
        options: options.slice(0, 4).map((label, i) => ({
          id: `op-${i}-${label}`,
          label: label.slice(0, 60),
          votes: 0,
        })),
        myVote: null,
      },
    }));
    setPollQuestion("");
    setPollOptions(["", "", "", ""]);
    setPollError(null);
    setPollOpen(false);
    setNotice("Enquete no ar! A turma já pode votar.");
  }

  function votePoll(c: Community, optionId: string) {
    if (!c.poll || !c.memberIds.includes("me")) return;
    updateCommunity(c.id, (item) => {
      if (!item.poll) return item;
      const previous = item.poll.myVote;
      return {
        ...item,
        poll: {
          ...item.poll,
          myVote: previous === optionId ? null : optionId,
          options: item.poll.options.map((option) => ({
            ...option,
            votes:
              option.votes +
              (option.id === optionId && previous !== optionId ? 1 : 0) -
              (option.id === previous ? 1 : 0),
          })),
        },
      };
    });
  }

  function toggleTopicLike(c: Community, t: CommunityTopic) {
    updateCommunity(c.id, (item) => ({
      ...item,
      topics: item.topics.map((topicItem) =>
        topicItem.id === t.id
          ? {
              ...topicItem,
              likedByMe: !topicItem.likedByMe,
              likes: Math.max(0, topicItem.likes + (topicItem.likedByMe ? -1 : 1)),
            }
          : topicItem,
      ),
    }));
  }

  function toggleCommentLike(c: Community, t: CommunityTopic, comment: CommunityComment) {
    updateCommunity(c.id, (item) => ({
      ...item,
      topics: item.topics.map((topicItem) =>
        topicItem.id === t.id
          ? {
              ...topicItem,
              comments: topicItem.comments.map((itemComment) =>
                itemComment.id === comment.id
                  ? {
                      ...itemComment,
                      likedByMe: !itemComment.likedByMe,
                      likes: Math.max(
                        0,
                        itemComment.likes + (itemComment.likedByMe ? -1 : 1),
                      ),
                    }
                  : itemComment,
              ),
            }
          : topicItem,
      ),
    }));
  }

  function addComment(c: Community, t: CommunityTopic) {
    const text = commentDraft.trim();
    if (!text && !commentPhoto) {
      setCommentError("Escreva seu comentário ou adicione uma foto antes de enviar.");
      return;
    }
    const comment: CommunityComment = {
      id: `com-${Date.now()}`,
      authorId: "me",
      text: text.slice(0, 600),
      image: commentPhoto,
      whenLabel: "agora",
      likes: 0,
    };
    /* comentar sobe o tópico para o topo da comunidade, como no fórum */
    updateCommunity(c.id, (item) => ({
      ...item,
      topics: [
        ...item.topics
          .filter((topicItem) => topicItem.id === t.id)
          .map((topicItem) => ({
            ...topicItem,
            comments: [...topicItem.comments, comment],
          })),
        ...item.topics.filter((topicItem) => topicItem.id !== t.id),
      ],
    }));
    setCommentDraft("");
    setCommentPhoto(null);
    setCommentError(null);
  }

  function deleteComment(c: Community, t: CommunityTopic, commentId: string) {
    updateCommunity(c.id, (item) => ({
      ...item,
      topics: item.topics.map((topicItem) =>
        topicItem.id === t.id
          ? {
              ...topicItem,
              comments: topicItem.comments.filter((itemComment) => itemComment.id !== commentId),
            }
          : topicItem,
      ),
    }));
    setDeleteCommentId(null);
  }

  function deleteTopic(c: Community, t: CommunityTopic) {
    updateCommunity(c.id, (item) => ({
      ...item,
      topics: item.topics.filter((topicItem) => topicItem.id !== t.id),
    }));
    setTopicId(null);
    setConfirmDeleteTopic(false);
    setNotice("Tópico excluído.");
  }

  const noticeBanner = notice && (
    <div
      role="status"
      className="anim-pop mt-4 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5"
    >
      <p className="text-base font-medium text-[var(--green)]">{notice}</p>
      <button
        type="button"
        aria-label="Fechar aviso"
        onClick={() => setNotice(null)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--green)]"
      >
        <X size={18} aria-hidden />
      </button>
    </div>
  );

  /* ---------- dentro do tópico: o fórum ---------- */
  if (community && topic) {
    return <ComunidadeTopico community={community} state={state} topic={topic} setTopicId={setTopicId} noticeBanner={noticeBanner} onOpenProfile={onOpenProfile} toggleTopicLike={toggleTopicLike} confirmDeleteTopic={confirmDeleteTopic} setConfirmDeleteTopic={setConfirmDeleteTopic} deleteTopic={deleteTopic} toggleCommentLike={toggleCommentLike} deleteCommentId={deleteCommentId} setDeleteCommentId={setDeleteCommentId} deleteComment={deleteComment} addComment={addComment} commentDraft={commentDraft} setCommentDraft={setCommentDraft} commentPhotoRef={commentPhotoRef} onCommentPhoto={onCommentPhoto} commentPhoto={commentPhoto} setCommentPhoto={setCommentPhoto} commentError={commentError} joinCommunity={joinCommunity} />;
  }

  /* ---------- dentro da comunidade ---------- */
  if (community) {
    return <ComunidadeDetalhe community={community} state={state} setCommunityId={setCommunityId} noticeBanner={noticeBanner} onOpenProfile={onOpenProfile} setState={setState} membersOpen={membersOpen} setMembersOpen={setMembersOpen} joinCommunity={joinCommunity} confirmLeave={confirmLeave} setConfirmLeave={setConfirmLeave} leaveCommunity={leaveCommunity} editOpen={editOpen} setEditOpen={setEditOpen} confirmDeleteCommunity={confirmDeleteCommunity} setConfirmDeleteCommunity={setConfirmDeleteCommunity} deleteCommunity={deleteCommunity} topicOpen={topicOpen} setTopicOpen={setTopicOpen} editCommunity={editCommunity} votePoll={votePoll} confirmDeletePoll={confirmDeletePoll} setConfirmDeletePoll={setConfirmDeletePoll} updateCommunity={updateCommunity} setNotice={setNotice} pollOpen={pollOpen} setPollOpen={setPollOpen} createPoll={createPoll} pollQuestion={pollQuestion} setPollQuestion={setPollQuestion} pollOptions={pollOptions} setPollOptions={setPollOptions} pollError={pollError} communitiesToggle={communitiesToggle} createTopic={createTopic} selectedSubjects={selectedSubjects} toggleTopicSubject={toggleTopicSubject} addingSubject={addingSubject} setAddingSubject={setAddingSubject} newSubject={newSubject} setNewSubject={setNewSubject} addNewSubject={addNewSubject} topicTitle={topicTitle} setTopicTitle={setTopicTitle} topicBody={topicBody} setTopicBody={setTopicBody} topicPhotoRef={topicPhotoRef} onTopicPhoto={onTopicPhoto} topicPhoto={topicPhoto} setTopicPhoto={setTopicPhoto} topicError={topicError} communitiesListMode={communitiesListMode} openTopic={openTopic} setCommentDraft={setCommentDraft} setCommentPhoto={setCommentPhoto} setCommentError={setCommentError} setConfirmDeleteTopic={setConfirmDeleteTopic} setDeleteCommentId={setDeleteCommentId} />;
  }

  return <ComunidadesLista search={search} state={state} myCommunities={myCommunities} openCommunity={openCommunity} joinCommunity={joinCommunity} filter={filter} part={part} simpleMode={simpleMode} switchPart={switchPart} setMarketplaceFormSignal={setMarketplaceFormSignal} createOpen={createOpen} setCreateOpen={setCreateOpen} setState={setState} onOpenProfile={onOpenProfile} marketplaceFormSignal={marketplaceFormSignal} noticeBanner={noticeBanner} createCommunity={createCommunity} setSearch={setSearch} setFilter={setFilter} communitiesToggle={communitiesToggle} communitiesListMode={communitiesListMode} />;
}

