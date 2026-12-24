/* Aba Juntos — Vitórias, Desafios e Jogos. No Simples, Vitórias abre e Desafios/Jogos aparecem bloqueados como versão paga, sem sumir (20/12/2026). */
import { api, type PessoaEncontrada } from "../api";
import { contaReal } from "./conta-real";
import { myInitials, myPhoto, BotaoAdicionarTopo, HabitIcon, TextoBloqueado, TabHero, Toggle } from "./compartilhado";
import { ICON_OPTIONS, type IconKey } from "./habitos-tipos";
import { FriendCard, OwnPostCard, fileToPhotoDataUrl, PeopleChip } from "./juntos-pessoas";
import { type PeopleFirst, WIN_TYPE_LABELS, type PeoplePrefs } from "./pessoas-reconhecimento";
import { Camera, Heart, Share2, Check, ChevronDown, Filter, Gamepad2, Medal, Plus, SlidersHorizontal, Target, Trophy, UserPlus, Users, X } from "lucide-react";
import {
revealCreateForm,
type QuickCreateSignal
} from "./atalhos-criacao";
import { abrirPreviaBloqueada } from "./previa-bloqueada";
import {
TUTORIAL_JUNTOS
} from "./tutoriais";
import {
type PeopleQuickFilter
} from "./comunidades";
import {
ChallengesSection
} from "./desafios";
import {
activeChallenges,
claimableChallenges
} from "./desafios-regras";
import {
isSimpleMode,
type SimState
} from "./estado";
import {
sortFriendsByPreferences
} from "./evolucao";
import {
JogosSection
} from "./jogos";
import {
normalizeVoice,
type JuntosPart
} from "./navegacao-e-voz";
import {
PERSON_INTERESTS,
friendInterests,
type Friend
} from "./pessoas";
import {
useEffect,
useLayoutEffect,
useRef,
useState,
type ChangeEvent
} from "react";
import {
captureScroll,
restoreScroll,
type ScrollPositions
} from "./rolagem";

export function Juntos({
  state,
  onCheer,
  onConnectFriend,
  setState,
  onPublish,
  onOpenProfile,
  part: rawPart,
  onPartChange,
  composerNonce = 0,
  onComposerConsumed,
  shareDraft,
  onShareDraftConsumed,
  quickCreate,
  onQuickCreateConsumed,
}: {
  state: SimState;
  onCheer: (id: string, message?: string) => void;
  onConnectFriend: (id: string) => void;
  onGoHoje: () => void;
  setState: (s: SimState) => void;
  /* três partes: Vitórias (o feed), Desafios e Jogos */
  part: JuntosPart;
  onPartChange: (part: JuntosPart) => void;
  /* botão + do menu: abre direto o "Compartilhar o que eu fiz" */
  composerNonce?: number;
  onComposerConsumed?: () => void;
  /* compartilhar vitória de outra área: abre aqui já preenchido
     para editar (foto opcional), sem publicar direto */
  shareDraft?: { title: string; icon: IconKey; habitId?: string; nonce: number } | null;
  onShareDraftConsumed?: () => void;
  /* "+" → Desafio: repassado à seção de desafios */
  quickCreate?: QuickCreateSignal | null;
  onQuickCreateConsumed?: () => void;
  onOpenProfile: (id: string) => void;
  onPublish: (payload: {
    title: string;
    icon: IconKey;
    phrase: string;
    photoDataUrl: string | null;
    habitId?: string;
    makeHabit: boolean;
  }) => void;
}) {
  /* Modo Simples: Juntos é só Vitórias — Desafios e Jogos entram
     no Completo, e filtro/preferência salva não esconde ninguém */
  const simpleMode = isSimpleMode(state);
  const part: JuntosPart = simpleMode ? "vitorias" : rawPart;
  const prefs = simpleMode
    ? { ...state.peoplePrefs, onlyToday: false }
    : state.peoplePrefs;
  const [quickFilter, setQuickFilter] = useState<PeopleQuickFilter>("todos");
  /* filtro por interesse (o mesmo do perfil da pessoa); "outro"
     abre o campo para digitar o interesse que quiser */
  const [interestFilter, setInterestFilter] = useState<string | null>(null);
  const [otherInterest, setOtherInterest] = useState("");
  const [showPrefs, setShowPrefs] = useState(false);
  /* filtro por interesse recolhível numa linha: abre só ao tocar,
     ou sozinho quando já há filtro ativo */
  const [filterOpen, setFilterOpen] = useState(false);
  const [justPublished, setJustPublished] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  /* compartilhar o que eu fiz: o campo já vem aberto no cartão
     "Compartilhe seu ganho"; o "+" só leva até ele e põe o cursor */
  useEffect(() => {
    if (composerNonce > 0) {
      revealCreateForm("compartilhe-ganho", "ganho-hoje");
      onComposerConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composerNonce]);
  const [selection, setSelection] = useState<{
    title: string;
    icon: IconKey;
    habitId?: string;
  } | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [makeHabit, setMakeHabit] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [composerError, setComposerError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (shareDraft) {
      setSelection({ title: shareDraft.title, icon: shareDraft.icon, habitId: shareDraft.habitId });
      setNewTitle("");
      setComposerError(null);
      revealCreateForm("compartilhe-ganho", "ganho-hoje");
      onShareDraftConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareDraft?.nonce]);

  /* adicionar pessoa */
  const [addOpen, setAddOpen] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  /* aplicativo real: procurar quem já está no Seu Ritmo */
  const [buscando, setBuscando] = useState(false);
  const [encontradas, setEncontradas] = useState<PessoaEncontrada[] | null>(null);

  const doneFriends = state.friends.filter((f) => f.doneToday !== false);
  /* parabéns pendente é só de quem já fez hoje; quem ainda não fez
     aparece separado, sem inflar a conta */
  const pendingCheer = doneFriends.filter((f) => !f.cheered).length;
  const notDoneCount = state.friends.length - doneFriends.length;
  /* hábitos já feitos hoje e ainda não compartilhados: viram o
     atalho de um toque do card "Compartilhe seu ganho" */
  const shareableHabits = state.habits.filter(
    (h) =>
      h.doneToday &&
      !state.myPosts.some(
        (post) =>
          post.source === `habit:${h.id}` ||
          post.title.toLowerCase() === h.name.toLowerCase(),
      ),
  );
  const activeChallengeCount = activeChallenges(state).length;
  const hasClaimableBonus = claimableChallenges(state).length > 0;

  /* trocar de parte (Vitórias/Desafios/Jogos) não sobe ao
     topo: fica onde a pessoa clicou, só troca o conteúdo
     (regra geral de 20/12/2026, areas/rolagem.ts) */
  const scrollBeforePartRef = useRef<ScrollPositions | null>(null);
  function switchPart(next: JuntosPart) {
    if (next === part) return;
    scrollBeforePartRef.current = captureScroll();
    onPartChange(next);
  }
  useLayoutEffect(() => {
    if (!scrollBeforePartRef.current) return;
    restoreScroll(scrollBeforePartRef.current);
    scrollBeforePartRef.current = null;
  }, [part]);
  function updatePrefs(partial: Partial<PeoplePrefs>) {
    setState({ ...state, peoplePrefs: { ...prefs, ...partial } });
  }

  function toggleInterest(icon: IconKey) {
    updatePrefs({
      interestTypes: prefs.interestTypes.includes(icon)
        ? prefs.interestTypes.filter((t) => t !== icon)
        : [...prefs.interestTypes, icon],
    });
  }

  function clearFilters() {
    setQuickFilter("todos");
    setInterestFilter(null);
    setOtherInterest("");
  }

  const filtersActive =
    !simpleMode && (quickFilter !== "todos" || interestFilter !== null);

  const matchesInterest = (f: Friend) => {
    if (!interestFilter) return true;
    const interests = friendInterests(f).map((label) => normalizeVoice(label));
    if (interestFilter === "outro") {
      const query = normalizeVoice(otherInterest).trim();
      return query
        ? interests.some((label) => label.includes(query))
        : interests.some(
            (label) =>
              !PERSON_INTERESTS.some(
                (interest) => normalizeVoice(interest.label) === label,
              ),
          );
    }
    return interests.includes(normalizeVoice(interestFilter));
  };

  const visibleFriends = sortFriendsByPreferences(
    state.friends.filter((f) => {
      if ((state.blockedPeople ?? []).includes(f.id)) return false;
      if (!simpleMode && quickFilter === "proximos" && !f.close) return false;
      if (!simpleMode && quickFilter === "hoje" && f.doneToday === false) return false;
      if (!simpleMode && quickFilter === "pendentes" && f.cheered) return false;
      if (!simpleMode && quickFilter === "todos" && prefs.onlyToday && f.doneToday === false) return false;
      if (!simpleMode && !matchesInterest(f)) return false;
      return true;
    }),
    prefs,
  );

  const visiblePosts = filtersActive ? [] : state.myPosts;
  const closeNames = state.friends.filter((f) => f.close).map((f) => f.name.split(" ")[0]);

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await fileToPhotoDataUrl(file);
    if (dataUrl) setPhotoDataUrl(dataUrl);
    else setComposerError("Não consegui usar essa foto. Tente outra, ou compartilhe sem foto.");
  }

  function publish() {
    const typed = newTitle.trim();
    const title = typed || (selection?.title ?? "");
    if (!title) {
      setComposerError("Escreva o que você ganhou no campo, ou toque num botõezinho para selecionar.");
      document.getElementById("ganho-hoje")?.focus();
      return;
    }
    /* escreveu o nome de um hábito que já existe: conta para ele */
    const typedHabit = typed
      ? state.habits.find((h) => h.name.toLowerCase() === typed.toLowerCase())
      : undefined;
    onPublish({
      title,
      icon: typed ? (typedHabit?.icon ?? "meditate") : (selection?.icon ?? "meditate"),
      phrase: "",
      photoDataUrl,
      habitId: typed ? typedHabit?.id : selection?.habitId,
      makeHabit: Boolean(typed) && !typedHabit && makeHabit,
    });
    setSelection(null);
    setNewTitle("");
    setMakeHabit(false);
    setPhotoDataUrl(null);
    setComposerError(null);
    clearFilters();
    setJustPublished(title);
  }

  /* aplicativo real: "Adicionar pessoas" procura quem já tem conta
     pelo nome e manda o pedido de conexão; quem ainda não tem o app
     recebe o convite pelo link (Convidar) */
  async function addPerson() {
    const name = newPersonName.trim();
    if (name.length < 2) {
      setAddError("Escreva pelo menos duas letras do nome da pessoa.");
      return;
    }
    setAddError(null);
    setBuscando(true);
    try {
      const r = await api.buscarPessoas(name);
      setEncontradas(r.pessoas);
      if (r.pessoas.length === 0) {
        setAddError("Ninguém com esse nome no Seu Ritmo ainda. Mande o convite para a pessoa entrar.");
      }
    } catch {
      setAddError("Não consegui procurar agora. Tente de novo em instantes.");
    } finally {
      setBuscando(false);
    }
  }

  function conectarCom(p: PessoaEncontrada) {
    const existente = state.friends.find((f) => f.id === p.id);
    const friend: Friend = existente
      ? { ...existente, connectionRequested: !existente.connected }
      : {
          id: p.id,
          name: p.name,
          initials: p.initials,
          color: p.color,
          action: "Ainda não fez hoje",
          detail: "pedido de conexão enviado",
          icon: "sun",
          streak: 0,
          since: "desde hoje",
          phrase: "Bora? Um passo de cada vez.",
          points: 0,
          cheered: false,
          close: false,
          doneToday: false,
          whenLabel: "ainda hoje",
          minutesAgo: 999,
          received: [],
          goals: [],
          recentWins: [],
          interests: p.interests,
          compliments: {},
          myCompliments: [],
          testimonials: [],
          connectionRequested: true,
        };
    setState({
      ...state,
      friends: existente
        ? state.friends.map((f) => (f.id === p.id ? friend : f))
        : [...state.friends, friend],
      invitedFriends: state.invitedFriends + (existente ? 0 : 1),
    });
    setJustAdded(p.name);
    setEncontradas(null);
    setNewPersonName("");
    setAddOpen(false);
    clearFilters();
    setQuickFilter("todos");
  }

  async function convidar() {
    const codigo = contaReal().codigoIndicacao;
    const link = `${window.location.origin}/login?modo=cadastro${codigo ? `&ref=${encodeURIComponent(codigo)}` : ""}`;
    const texto = `Vem pro Seu Ritmo comigo: a gente se incentiva a manter os hábitos. ${link}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Seu Ritmo", text: texto, url: link });
        return;
      }
      await navigator.clipboard.writeText(texto);
      setAddError("Convite copiado. Cole no WhatsApp ou onde quiser.");
    } catch {
      // a pessoa cancelou o compartilhamento
    }
  }


  const quickOptions: { key: PeopleQuickFilter; label: string; count: number }[] = [
    { key: "todos", label: "Todos", count: state.friends.length },
    { key: "proximos", label: "Amigos próximos", count: state.friends.filter((f) => f.close).length },
    { key: "hoje", label: "Já fizeram hoje", count: state.friends.filter((f) => f.doneToday !== false).length },
    { key: "pendentes", label: "Falta incentivar", count: state.friends.filter((f) => !f.cheered).length },
  ];

  return (
    <main className="anim-rise pt-3">
      {/* topo padrão das abas (TabHero), como Comunidades:
          título centralizado com decoração atrás, sem exagerar */}
      <TabHero
        icon={Users}
        leftIcon={Heart}
        rightIcon={simpleMode ? Medal : Trophy}
        title="Juntos"
        subtitle={
          simpleMode ? (
            /* Simples: primeiro a explicação genérica do Juntos,
               depois o detalhe só do que dá para usar aqui —
               Vitórias. Nada de prometer Desafios/Jogos, que
               aparecem bloqueados como Completo */
            <>
              <span className="block">
                O Juntos é a parte social do Seu Ritmo: o lugar de acompanhar
                a turma e um incentivar o outro para manter a constância —
                sem rolagem infinita e sem comparação.
              </span>
              <span className="mt-2 block">
                <span className="font-bold text-[var(--green)]">Vitórias</span> é
                o feed de conquistas da turma: quem já fez hoje aparece aqui e
                você dá parabéns com um toque. Compartilhe a sua conquista
                para receber incentivo, adicione pessoas e filtre por amigos
                próximos ou por quem já fez hoje.
              </span>
            </>
          ) : (
            /* Completo: primeiro a explicação genérica do Juntos,
               depois, embaixo, o detalhe de cada uma das três
               partes, cada uma na sua cor */
            <>
              <span className="block">
                O Juntos é a parte social do Seu Ritmo: o lugar de acompanhar
                a turma e um incentivar o outro para manter a constância —
                sem rolagem infinita e sem comparação. São três partes:
              </span>
              <span className="mt-2 block">
                <span className="font-bold text-[var(--green)]">Vitórias</span> é
                o feed de conquistas: quem já fez hoje aparece aqui, você dá
                parabéns com um toque e compartilha a sua conquista para
                receber incentivo.
              </span>
              <span className="mt-1 block">
                <span className="font-bold text-[var(--gold)]">Desafios</span>{" "}
                são metas com a turma por um período: cada pessoa cumpre o
                próprio combinado e quem fecha ganha o bônus — sem perdedor.
              </span>
              <span className="mt-1 block">
                <span className="font-bold text-[var(--purple)]">Jogos</span> é
                para brincar e aprender junto: duelo de quiz por tema e
                Verdadeiro ou Mito, sem peso de obrigação.
              </span>
            </>
          )
        }
        tutorial={
          simpleMode
            ? {
                ...TUTORIAL_JUNTOS,
                intro:
                  "O Juntos, no Modo Simples, é só as Vitórias: o feed de conquistas da turma, sem rolagem infinita. Você compartilha o que fez hoje, dá parabéns com um toque, adiciona pessoas e filtra por amigos próximos ou por quem já fez hoje.",
                steps: TUTORIAL_JUNTOS.steps.filter(
                  (step) => !/desafio|jogo/i.test(step.heading),
                ),
                comoUsar: (TUTORIAL_JUNTOS.comoUsar ?? []).filter(
                  (step) => !/desafio|jogo/i.test(step.heading),
                ),
              }
            : TUTORIAL_JUNTOS
        }
      >
      </TabHero>
      {/* compartilhar logo abaixo da explicação simples,
          antes dos itens (padrão de todas as áreas) */}
      <BotaoAdicionarTopo
        label="Compartilhar conquista"
        ariaLabel="Compartilhar conquista: vai direto ao campo de compartilhar o que você fez hoje"
        onClick={() => revealCreateForm("compartilhe-ganho", "ganho-hoje")}
      />
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={addOpen}
          aria-label="Adicionar pessoas"
          onClick={() => setAddOpen((v) => !v)}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2.5 text-sm font-bold text-[var(--accent)]"
        >
          <UserPlus size={16} aria-hidden /> Adicionar pessoas
        </button>
      </div>

      {addOpen && (
        <section aria-label="Adicionar pessoa" className="anim-rise mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Adicionar pessoa</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Procure pelo nome quem já usa o Seu Ritmo e mande o pedido de conexão. Quando a pessoa aceitar, as vitórias dela aparecem aqui.
          </p>
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void addPerson();
            }}
          >
            <label htmlFor="nova-pessoa" className="sr-only">Nome da pessoa</label>
            <input
              id="nova-pessoa"
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              maxLength={60}
              placeholder="Nome da pessoa"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={buscando}
              aria-label="Procurar a pessoa pelo nome"
              className="shrink-0 rounded-full bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--on-accent)]"
            >
              {buscando ? "Procurando…" : "Procurar"}
            </button>
          </form>
          {encontradas && encontradas.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2" aria-label="Pessoas encontradas">
              {encontradas.map((p) => {
                const ja = state.friends.find((f) => f.id === p.id);
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5">
                    {p.photo ? (
                      <img src={p.photo} alt="" aria-hidden className="h-10 w-10 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: p.color }}>
                        {p.initials}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-bold">{p.name}</span>
                      {p.interests.length > 0 && (
                        <span className="block truncate text-sm text-[var(--dim)]">{p.interests.join(" · ")}</span>
                      )}
                    </span>
                    {ja?.connected ? (
                      <span className="shrink-0 text-sm font-semibold text-[var(--green)]">Conectados</span>
                    ) : ja?.connectionRequested ? (
                      <span className="shrink-0 text-sm font-semibold text-[var(--accent)]">Pedido enviado</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => conectarCom(p)}
                        aria-label={`Conectar com ${p.name}: envia o pedido de conexão`}
                        className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--on-accent)]"
                      >
                        <UserPlus size={16} aria-hidden /> {(ja as { pedidoRecebido?: boolean } | undefined)?.pedidoRecebido ? "Aceitar" : "Conectar"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <button
            type="button"
            onClick={() => void convidar()}
            aria-label="Convidar alguém que ainda não usa o Seu Ritmo: compartilha o link de cadastro"
            className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-base font-semibold text-[var(--accent)]"
          >
            <Share2 size={16} aria-hidden /> Convidar quem ainda não tem o app
          </button>
          {addError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">{addError}</p>
          )}
        </section>
      )}

      {justAdded && (
        <div role="status" className="anim-pop mt-4 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5">
          <p className="text-base font-medium text-[var(--green)]">
            {justAdded} recebeu seu pedido de conexão. Quando aceitar, vocês se incentivam aqui.
          </p>
          <button
            type="button"
            aria-label="Fechar aviso de pessoa adicionada"
            onClick={() => setJustAdded(null)}
            className="shrink-0 rounded-full p-1.5 text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      {/* três partes do Juntos: Vitórias (o feed), Desafios e Jogos;
          no Simples Desafios e Jogos aparecem bloqueados como
          versão paga (cadeado + selo Completo), sem sumir */}
      <div
        className="mt-4 grid grid-cols-3 gap-1.5 rounded-full bg-[var(--surface)] p-1.5"
        role="group"
        aria-label="Partes do Juntos"
      >
        <button
          type="button"
          aria-pressed={part === "vitorias"}
          aria-label={`Vitórias, o feed de conquistas${pendingCheer > 0 ? `, ${pendingCheer} ${pendingCheer === 1 ? "incentivo pendente" : "incentivos pendentes"}` : ""}`}
          onClick={() => switchPart("vitorias")}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-extrabold transition-colors ${
            part === "vitorias" ? "bg-[#8ff0bd] text-[#06301f]" : "bg-[var(--accent-soft)] text-[var(--green)]"
          }`}
        >
          <Medal size={18} aria-hidden /> Vitórias
          {pendingCheer > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                part === "vitorias"
                  ? "bg-[#06301f]/15 text-[#06301f]"
                  : "bg-[#8ff0bd]/20 text-[var(--green)]"
              }`}
              aria-hidden
            >
              {pendingCheer}
            </span>
          )}
        </button>
{simpleMode ? (
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("desafios")}
            aria-label="Desafios bloqueado: desafios entre amigos são somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área."
            className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-3xl bg-[var(--gold-soft)]/40 px-2 py-2 text-sm font-extrabold text-[var(--dim)]"
          >
            <span className="flex items-center gap-1.5">
              <Trophy size={18} aria-hidden className="opacity-45" /> Desafios
            </span>
            <TextoBloqueado />
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={part === "desafios"}
            aria-label={`Desafios${activeChallengeCount > 0 ? `, ${activeChallengeCount} rolando` : ""}${hasClaimableBonus ? ", com bônus esperando resgate" : ""}`}
            onClick={() => switchPart("desafios")}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-extrabold transition-colors ${
              part === "desafios" ? "bg-[#ffd76a] text-[#2b1f02]" : "bg-[var(--gold-soft)] text-[var(--gold)]"
            }`}
          >
            <Trophy size={18} aria-hidden /> Desafios
            {activeChallengeCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                  part === "desafios"
                    ? "bg-[#2b1f02]/15 text-[#2b1f02]"
                    : "bg-[var(--gold-soft)] text-[var(--gold)]"
                }`}
                aria-hidden
              >
                {activeChallengeCount}
              </span>
            )}
            {hasClaimableBonus && part !== "desafios" && (
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--gold-fill)]" aria-hidden />
            )}
          </button>
        )}
{simpleMode ? (
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("jogos")}
            aria-label="Jogos bloqueado: duelo de quiz e Verdadeiro ou Mito são somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área."
            className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-3xl bg-[var(--purple-soft)]/60 px-2 py-2 text-sm font-extrabold text-[var(--dim)]"
          >
            <span className="flex items-center gap-1.5">
              <Gamepad2 size={18} aria-hidden className="opacity-45" /> Jogos
            </span>
            <TextoBloqueado />
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={part === "jogos"}
            aria-label={`Jogos, duelo de quiz por tema${(state.quizChallenges ?? []).some((c) => c.status === "jogando" && Date.now() - c.createdAt <= 24 * 60 * 60 * 1000) ? ", com duelo em jogo" : ""}`}
            onClick={() => switchPart("jogos")}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-extrabold transition-colors ${
              part === "jogos" ? "bg-[#c4a8ff] text-[#2a1e4a]" : "bg-[var(--purple-soft)] text-[var(--purple)]"
            }`}
          >
            <Gamepad2 size={18} aria-hidden /> Jogos
          </button>
        )}
      </div>

      {part === "jogos" ? (
        <JogosSection state={state} setState={setState} onOpenProfile={onOpenProfile} />
      ) : part === "desafios" ? (
        <ChallengesSection
          state={state}
          setState={setState}
          onCheer={onCheer}
          onOpenProfile={onOpenProfile}
          createNonce={quickCreate?.kind === "desafio" ? quickCreate.nonce : 0}
          onCreateConsumed={onQuickCreateConsumed}
        />
      ) : (
      <>
      {/* filtrar pessoas: por interesse de hábitos saudáveis (o
          mesmo que aparece no perfil de cada pessoa) e pelos
          filtros rápidos — os dois combinam. A personalização de
          ordem fica escondida no "Ver do meu jeito" */}
      {!simpleMode && (
      <section aria-label="Filtrar pessoas" className="mt-4">
        <button
          type="button"
          aria-expanded={filterOpen || filtersActive}
          aria-label={
            filterOpen || filtersActive
              ? "Fechar o filtro de pessoas por interesse"
              : "Filtrar por interesse: abrir os filtros de pessoas"
          }
          onClick={() => setFilterOpen((v) => !v)}
          className="flex min-h-11 w-full items-center gap-2 rounded-full bg-[var(--surface)] px-4 py-2.5 text-left text-base font-bold"
        >
          <Filter size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
          <span className="min-w-0 flex-1">
            Filtrar por interesse
            {filtersActive && (
              <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-extrabold text-[var(--accent)]">
                filtro ativo
              </span>
            )}
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={`shrink-0 text-[var(--dim)] transition-transform ${filterOpen || filtersActive ? "rotate-180" : ""}`}
          />
        </button>
        {(filterOpen || filtersActive) && (
        <>
        <p className="mt-2.5 text-sm text-[var(--dim)]">
          Por interesse de hábitos saudáveis — conexão com quem gosta do mesmo que você.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Filtrar pessoas por interesse">
          <PeopleChip
            active={interestFilter === null}
            ariaLabel="Mostrar pessoas de todos os interesses"
            onClick={() => setInterestFilter(null)}
          >
            Todos os interesses
          </PeopleChip>
          {PERSON_INTERESTS.map((interest) => {
            const InterestIcon = interest.icon;
            const count = state.friends.filter((f) =>
              friendInterests(f).some(
                (label) => normalizeVoice(label) === normalizeVoice(interest.label),
              ),
            ).length;
            return (
              <PeopleChip
                key={interest.label}
                active={interestFilter === interest.label}
                ariaLabel={`Filtrar por interesse: ${interest.label} (${count} ${count === 1 ? "pessoa" : "pessoas"})`}
                onClick={() =>
                  setInterestFilter((current) =>
                    current === interest.label ? null : interest.label,
                  )
                }
              >
                <InterestIcon size={16} aria-hidden /> {interest.label}{" "}
                <span className="opacity-70">{count}</span>
              </PeopleChip>
            );
          })}
          <PeopleChip
            active={interestFilter === "outro"}
            ariaLabel="Filtrar por outro interesse, digitando qual"
            onClick={() =>
              setInterestFilter((current) => (current === "outro" ? null : "outro"))
            }
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Outro
          </PeopleChip>
        </div>
        {interestFilter === "outro" && (
          <div className="anim-rise mt-3">
            <label htmlFor="filtro-outro-interesse" className="text-sm font-semibold">
              Qual interesse?
            </label>
            <input
              id="filtro-outro-interesse"
              value={otherInterest}
              onChange={(e) => setOtherInterest(e.target.value)}
              maxLength={40}
              placeholder="Ex.: caminhada, meditação, escrita…"
              autoComplete="off"
              className="mt-1.5 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              {otherInterest.trim()
                ? `Mostrando quem tem “${otherInterest.trim()}” nos interesses do perfil.`
                : "Sem digitar, mostra quem tem interesses além da lista acima."}
            </p>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtros rápidos de pessoas">
            {quickOptions.map((option) => (
              <PeopleChip
                key={option.key}
                active={quickFilter === option.key}
                ariaLabel={`Mostrar: ${option.label} (${option.count})`}
                onClick={() => setQuickFilter(option.key)}
              >
                {option.label} <span className="opacity-70">{option.count}</span>
              </PeopleChip>
            ))}
          </div>
          <button
            type="button"
            aria-expanded={showPrefs}
            onClick={() => setShowPrefs((v) => !v)}
            className="ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium text-[var(--dim)]"
          >
            <SlidersHorizontal size={16} aria-hidden />
            Ver do meu jeito
            <ChevronDown size={16} aria-hidden className={`transition-transform ${showPrefs ? "rotate-180" : ""}`} />
          </button>
        </div>
        {filtersActive && (
          <p role="status" className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-[var(--dim)]">
            {visibleFriends.length === 1
              ? "1 pessoa neste filtro."
              : `${visibleFriends.length} pessoas neste filtro.`}
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-[var(--accent)] underline underline-offset-2"
            >
              Limpar filtros
            </button>
          </p>
        )}
        </>
        )}
      </section>
      )}

      {/* Compartilhe seu ganho: o campo de digitar já vem aberto no
          próprio cartão, com botõezinhos de seleção (hábitos já
          feitos hoje primeiro, depois os outros hábitos e as
          conquistas que a pessoa criou) e "adicionar uma nova"
          para escrever outra. Publica dali mesmo, sem abrir outra
          tela; foto é opcional, no botõezinho (a frase curta
          saiu em 20/12/2026, a pedido do Maurício). */}
      <section
        id="compartilhe-ganho"
        aria-label="Compartilhe seu ganho"
        className="mt-4 scroll-mt-32 overflow-hidden rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)]"
      >
        <div
          className="px-4 py-4"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,194,28,0.16) 0%, rgba(255,154,31,0.08) 45%, rgba(0,220,130,0.10) 100%)",
          }}
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[#2b1f02] shadow-[0_8px_24px_rgba(255,150,20,0.4)]"
              style={{
                background:
                  "linear-gradient(145deg, #ffc21c 0%, #ff9a1f 70%, #ff7a1a 100%)",
              }}
            >
              <Medal size={24} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                className="text-xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Compartilhe seu ganho
              </h2>
              <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
                {state.myPosts.length > 0
                  ? `Você já compartilhou hoje: ${state.myPosts.map((post) => post.title).join(", ")}. Ganhou mais alguma coisa? Conta também.`
                  : "Fez algo hoje? Escreva aqui ou toque num botõezinho — aqui só entra o que você ganhou."}
              </p>
            </div>
          </div>

          {/* campo de digitar já aberto */}
          <label htmlFor="ganho-hoje" className="mt-4 block text-base font-semibold">
            O que você ganhou hoje?
          </label>
          <input
            id="ganho-hoje"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              setComposerError(null);
            }}
            maxLength={60}
            placeholder="Ex.: Corri 5 km, estudei 20 minutos, arrumei meu quarto..."
            autoComplete="off"
            className="mt-2 w-full rounded-2xl border border-[var(--gold)]/50 bg-[var(--surface)] px-4 py-3.5 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--gold)]"
          />
          {selection && !newTitle.trim() && (
            <p role="status" className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--gold)]">
              <Check size={16} strokeWidth={3} aria-hidden />
              Selecionado: {selection.title} — é só compartilhar aqui embaixo, ou escrever outra coisa no campo.
            </p>
          )}

          {/* botõezinhos de seleção */}
          <p className="mt-4 text-sm font-semibold">
            {shareableHabits.length > 0
              ? "Já feito hoje, falta compartilhar — ou escolha outro:"
              : "Ou escolha um dos seus:"}
          </p>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Escolher o ganho para compartilhar"
          >
            {[...shareableHabits, ...state.habits.filter((h) => !shareableHabits.some((s) => s.id === h.id))].map((h) => {
              const active = !newTitle.trim() && selection?.habitId === h.id;
              const shareable = shareableHabits.some((s) => s.id === h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Selecionar meu ganho: ${h.name}${h.doneToday ? ", já feito hoje" : ""}${h.bigGoalId ? `, ligado à meta ${state.bigGoals.find((g) => g.id === h.bigGoalId)?.name ?? ""}` : ""}`}
                  onClick={() => {
                    setNewTitle("");
                    setSelection(active ? null : { title: h.name, icon: h.icon, habitId: h.id });
                    setComposerError(null);
                  }}
                  className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ${
                    active
                      ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                      : shareable
                        ? "border border-[var(--gold)]/60 bg-[var(--surface)] text-[var(--text)]"
                        : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"
                  }`}
                >
                  <HabitIcon icon={h.icon} size={16} /> {h.name}
                  {h.doneToday && <Check size={16} strokeWidth={3} aria-hidden />}
                </button>
              );
            })}
            {state.customWinTypes
              .filter((c) => !state.habits.some((h) => h.name.toLowerCase() === c.title.toLowerCase()))
              .map((c) => {
                const active = !newTitle.trim() && selection?.title === c.title && !selection?.habitId;
                return (
                  <button
                    key={c.title}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Selecionar conquista que eu criei: ${c.title}`}
                    onClick={() => {
                      setNewTitle("");
                      setSelection(active ? null : { title: c.title, icon: c.icon });
                      setComposerError(null);
                    }}
                    className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ${
                      active
                        ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                        : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"
                    }`}
                  >
                    <HabitIcon icon={c.icon} size={16} /> {c.title}
                  </button>
                );
              })}
            <button
              type="button"
              aria-label="Adicionar uma nova conquista, fora das minhas metas: escrever no campo acima"
              onClick={() => {
                setSelection(null);
                setComposerError(null);
                document.getElementById("ganho-hoje")?.focus();
              }}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-dashed border-[var(--gold)]/60 bg-transparent px-3.5 py-2 text-sm font-bold text-[var(--gold)]"
            >
              <Plus size={16} strokeWidth={3} aria-hidden /> Adicionar uma nova
            </button>
          </div>

          {!newTitle.trim() &&
            selection?.habitId &&
            (() => {
              const habit = state.habits.find((h) => h.id === selection.habitId);
              const goal = habit?.bigGoalId
                ? state.bigGoals.find((g) => g.id === habit.bigGoalId)
                : undefined;
              return goal ? (
                <p role="status" className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
                  <Target size={14} aria-hidden />
                  Conta para a sua meta: {goal.name} — vai junto na postagem.
                </p>
              ) : null;
            })()}

          {newTitle.trim() &&
            !state.habits.some((h) => h.name.toLowerCase() === newTitle.trim().toLowerCase()) && (
              <div className="mt-2 border-t border-[var(--border)]">
                <Toggle
                  label="Transformar em nova meta/hábito"
                  hint="Entra nas suas metas (3x por semana) já feita hoje, para acompanhar daqui pra frente. Desligado, fica guardado como conquista sua para escolher de novo."
                  value={makeHabit}
                  onChange={setMakeHabit}
                />
              </div>
            )}

          {/* foto opcional, no botõezinho */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Adicionar foto da conquista (opcional)"
              onChange={onPhoto}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label={photoDataUrl ? "Trocar a foto da conquista" : "Adicionar foto da conquista (opcional)"}
              className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold ${
                photoDataUrl
                  ? "bg-[var(--gold-soft)] text-[var(--gold)] ring-1 ring-[var(--gold)]/50"
                  : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"
              }`}
            >
              <Camera size={16} aria-hidden /> {photoDataUrl ? "Trocar foto" : "Foto"}
            </button>
            {photoDataUrl && (
              <>
                <img src={photoDataUrl} alt="Prévia da foto da conquista" className="h-11 w-11 rounded-xl object-cover" />
                <button
                  type="button"
                  aria-label="Remover foto da conquista"
                  onClick={() => setPhotoDataUrl(null)}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)]"
                >
                  <X size={18} aria-hidden />
                </button>
              </>
            )}
          </div>
          {composerError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{composerError}</p>
          )}

          <button
            type="button"
            onClick={publish}
            aria-label={
              newTitle.trim() || selection
                ? `Compartilhar nas Vitórias de hoje: ${newTitle.trim() || selection?.title}`
                : "Compartilhar nas Vitórias de hoje: escreva no campo ou toque num botõezinho antes"
            }
            className="btn-primary mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-base font-extrabold"
          >
            <Share2 size={18} aria-hidden />
            {state.myPosts.length > 0 ? "Compartilhar outro ganho" : "Compartilhar nas Vitórias de hoje"}
          </button>
          <p className="mt-2.5 text-center text-sm text-[var(--dim)]">
            {simpleMode
              ? "Compartilhar marca o hábito como feito hoje e mostra sua vitória para a turma incentivar. Foto é opcional."
              : "Compartilhar marca o hábito como feito hoje e soma pontos na sua planta. Foto é opcional."}
          </p>
        </div>
      </section>

      {justPublished && (
        <div role="status" className="anim-pop mt-3 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5">
          <p className="text-base font-medium text-[var(--green)]">
            Sua conquista entrou nas Vitórias de hoje: {justPublished}. Quer contar mais uma? O campo já está aberto aqui em cima.
          </p>
          <button
            type="button"
            aria-label="Fechar aviso de conquista compartilhada"
            onClick={() => setJustPublished(null)}
            className="shrink-0 rounded-full p-1.5 text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      {prefs.onlyToday && quickFilter === "todos" && (
        <p className="mt-3 flex items-center gap-2 text-sm text-[var(--dim)]">
          Mostrando só quem fez hoje, do seu jeito de ver.
          <button
            type="button"
            onClick={() => updatePrefs({ onlyToday: false })}
            className="font-semibold text-[var(--accent)] underline underline-offset-2"
          >
            Mostrar todos
          </button>
        </p>
      )}

      {/* personalização escondida: o que ver primeiro, salvo */}
      {showPrefs && !simpleMode && (
        <section aria-label="Suas preferências de visualização" className="anim-rise mt-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <p className="text-base font-semibold">Mostrar primeiro</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="O que mostrar primeiro nas Vitórias">
            {(
              [
                { key: "proximos", label: "Amigos próximos" },
                { key: "pendentes", label: "Quem falta incentivar" },
                { key: "recentes", label: "Conquistas recentes" },
              ] as { key: PeopleFirst; label: string }[]
            ).map((option) => (
              <PeopleChip
                key={option.key}
                active={prefs.first === option.key}
                ariaLabel={`Mostrar primeiro: ${option.label}`}
                onClick={() => updatePrefs({ first: option.key })}
              >
                {option.label}
              </PeopleChip>
            ))}
          </div>

          <div className="mt-2 border-t border-[var(--border)]">
            <Toggle
              label="Só quem fez hoje"
              hint="Esconde quem ainda não registrou conquista hoje."
              value={prefs.onlyToday}
              onChange={(v) => updatePrefs({ onlyToday: v })}
            />
          </div>

          <p className="mt-1 text-base font-semibold">Tipos de conquista que me interessam</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">Eles aparecem primeiro nas suas Vitórias.</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Tipos de conquista que me interessam">
            {ICON_OPTIONS.map((option) => (
              <PeopleChip
                key={option.key}
                active={prefs.interestTypes.includes(option.key)}
                ariaLabel={`${prefs.interestTypes.includes(option.key) ? "Remover" : "Adicionar"} ${WIN_TYPE_LABELS[option.key]} dos tipos que me interessam`}
                onClick={() => toggleInterest(option.key)}
              >
                <HabitIcon icon={option.key} size={16} /> {WIN_TYPE_LABELS[option.key]}
              </PeopleChip>
            ))}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
            Amigos próximos: {closeNames.length > 0 ? closeNames.join(", ") : "nenhum ainda"}.
            Para mudar, toque numa pessoa e use a estrela no perfil dela.
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--green)]">
            Suas preferências ficam salvas neste espaço.
          </p>
        </section>
      )}

      {/* feed de hoje: suas conquistas primeiro, depois as pessoas */}
      <div className="mt-5 space-y-4">
        {visiblePosts.map((post) => (
          <OwnPostCard
            key={post.id}
            post={post}
            state={state}
            onOpenProfile={onOpenProfile}
            onDelete={(id) =>
              setState({ ...state, myPosts: state.myPosts.filter((p) => p.id !== id) })
            }
            onSetLabels={(postId, selected, allLabels) =>
              setState({
                ...state,
                labels: allLabels,
                myPosts: state.myPosts.map((item) =>
                  item.id === postId ? { ...item, labels: selected } : item,
                ),
              })
            }
          />
        ))}
        {visibleFriends.map((f) => (
          <FriendCard key={f.id} friend={f} onCheer={onCheer} onConnect={onConnectFriend} onOpenProfile={onOpenProfile} friends={state.friends} myInitials={myInitials(state)} myPhoto={myPhoto(state)} simpleMode={simpleMode} />
        ))}
        {visibleFriends.length === 0 && visiblePosts.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-8 text-center">
            <p className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
              Nada por aqui neste filtro
            </p>
            <p className="mt-1.5 text-base text-[var(--dim)]">
              Ninguém aparece com essa combinação hoje. Limpe os filtros para ver todo mundo.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-full bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--on-accent)]"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      {/* fim explícito do dia: sem rolagem infinita */}
      <div className="mt-6 rounded-3xl bg-[var(--accent-soft)] px-5 py-6 text-center" role="status">
        {filtersActive ? (
          <>
            <p className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>Fim da lista de hoje</p>
            <p className="mt-1.5 text-base text-[var(--dim)]">Você viu tudo neste filtro.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 rounded-full bg-[var(--surface)] px-5 py-2.5 text-base font-bold text-[var(--accent)]"
            >
              Limpar filtros
            </button>
          </>
        ) : pendingCheer === 0 ? (
          <>
            <p className="text-xl font-extrabold text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>
              {notDoneCount > 0
                ? "Você incentivou quem já fez hoje"
                : "Você incentivou todo mundo hoje"}
            </p>
            <p className="mt-1.5 text-base text-[var(--dim)]">
              {notDoneCount > 0
                ? `${notDoneCount} ${notDoneCount === 1 ? "pessoa ainda não fez" : "pessoas ainda não fizeram"} hoje — quando ${notDoneCount === 1 ? "fizer" : "fizerem"}, o parabéns é seu.`
                : "É isso. Fecha o app e vive o dia — amanhã tem mais conquistas."}
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>Isso é tudo por hoje</p>
            <p className="mt-1.5 text-base text-[var(--dim)]">
              {pendingCheer === 1
                ? "Falta 1 parabéns entre quem já fez hoje."
                : `Faltam ${pendingCheer} parabéns entre quem já fez hoje.`}
              {notDoneCount > 0
                ? ` E ${notDoneCount} ainda não ${notDoneCount === 1 ? "fez" : "fizeram"}.`
                : ""}
            </p>
          </>
        )}
      </div>
      </>
      )}
    </main>
  );
}


