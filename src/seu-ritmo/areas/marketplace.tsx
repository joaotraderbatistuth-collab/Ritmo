/* Marketplace — a parte de venda de Comunidades: anúncios, interesses e contato. Só no Completo. No aplicativo real: `listings`, `listing_interests`, denúncia e bloqueio valendo no servidor. */
import {
physicalActivityTypeForHabit
} from "./atividades-regras";
import {
CategoryTag,
type CategoryTagStyle
} from "./categorias";
import {
Avatar,
myInitials,
myPhoto
} from "./compartilhado";
import {
communityAuthor
} from "./comunidades";
import {
areaListMode,
withAreaView,
type SimState
} from "./estado";
import {
LabelEditor
} from "./etiquetas";
import {
Check,
ChevronRight,
Eye,
Flag,
Heart,
Megaphone,
Plus,
Search,
Sparkles,
Store,
Trash2,
X
} from "lucide-react";
import {
MARKETPLACE_KINDS,
marketplaceCategoryStyle,
marketplaceKindInfo,
type MarketplaceKind,
type MarketplaceListing
} from "./marketplace-regras";
import {
MinimalRow,
ViewModeToggle
} from "./lista-minimalista";
import {
normalizeVoice
} from "./navegacao-e-voz";
import {
useEffect,
useId,
useState
} from "react";
import {
revealCreateForm
} from "./atalhos-criacao";
import {
MarketplaceSafetyTip,
ReportSheet
} from "./seguranca";

/* ---------- Marketplace: a parte de venda de Comunidades ----------
   Fica ao lado do fórum, sem misturar: conversa é no fórum,
   venda é aqui. Serviço, produto e outros entre as pessoas —
   cada tipo com sua cor no cartão — e o espaço em destaque
   para empresas parceiras anunciarem ofertas (inclusive
   produtos perto da validade). */
export function MarketplaceSection({
  state,
  setState,
  onOpenProfile,
  openFormSignal,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onOpenProfile: (id: string) => void;
  /* botão Anunciar no topo da Praça, antes da explicação:
     cada toque sobe o sinal e o formulário abre aqui */
  openFormSignal?: number;
}) {
  const [filter, setFilter] = useState<"todos" | MarketplaceKind | "meus">("todos");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  useEffect(() => {
    if (!openFormSignal) return;
    setFormOpen(true);
    revealCreateForm("criar-anuncio");
  }, [openFormSignal]);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  /* lista x blocos dos anúncios, igual Ferramentas/Comunidades
     (decisão de 19/12/2026): na lista, iconezinho do tipo,
     nome e preço, sem os detalhes do cartão */
  const listingsListMode = areaListMode(state, "marketplace");
  const [reportListing, setReportListing] = useState<MarketplaceListing | null>(null);

  /* formulário de anunciar */
  const [kind, setKind] = useState<MarketplaceKind>("servico");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(state.marketplaceCategories[0] ?? "Saúde");
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const mine = state.marketplaceListings.filter((item) => item.sellerId === "me");
  const query = normalizeVoice(search);
  /* ponte interesses -> Marketplace: o que combina com os
     hábitos/interesses da pessoa aparece primeiro, com selo */
  const myInterestTypes = [
    ...new Set(
      state.habits
        .map((habit) => physicalActivityTypeForHabit(habit))
        .filter((type): type is string => type !== null),
    ),
  ];
  const interestKeywords: Record<string, RegExp> = {
    Corrida: /corrida|correr|garmin|tenis|relogio/,
    Bicicleta: /bicicleta|bike|pedal|ciclismo/,
    Musculação: /musculacao|treino|academia|personal/,
    Leitura: /leitura|livro|curso|coaching/,
    Curso: /curso|aula|coaching|mentoria/,
    Saúde: /saude|nutricao|fisio|medico|bem-estar|alimentacao/,
    Carreira: /carreira|coaching|mentoria|curso/,
    "Desenvolvimento pessoal": /coaching|mentoria|desenvolvimento|curso/,
  };
  const matchingInterest = (listing: MarketplaceListing): string | null => {
    const text = normalizeVoice(
      `${listing.title} ${listing.description} ${listing.category}`,
    );
    return (
      myInterestTypes.find((type) => interestKeywords[type]?.test(text)) ?? null
    );
  };
  const visible = [...state.marketplaceListings]
    .filter((item) => !(state.blockedPeople ?? []).includes(item.sellerId))
    .sort(
      (a, b) =>
        Number(matchingInterest(b) !== null) - Number(matchingInterest(a) !== null),
    )
    .filter((item) => {
    if (filter === "meus" && item.sellerId !== "me") return false;
    if (filter !== "todos" && filter !== "meus" && item.kind !== filter) return false;
    if (!query) return true;
    return normalizeVoice(
      `${item.title} ${item.description} ${item.category} ${marketplaceKindInfo(item.kind).label} ${item.sellerName ?? ""}`,
    ).includes(query);
  });

  const filterOptions: {
    key: "todos" | MarketplaceKind | "meus";
    label: string;
    count: number;
    tagStyle: CategoryTagStyle | null;
  }[] = [
    { key: "todos", label: "Tudo", count: state.marketplaceListings.length, tagStyle: null },
    ...MARKETPLACE_KINDS.map((item) => ({
      key: item.key as "todos" | MarketplaceKind | "meus",
      label: item.plural,
      count: state.marketplaceListings.filter((listing) => listing.kind === item.key).length,
      tagStyle: item.tagStyle as CategoryTagStyle | null,
    })),
    ...(mine.length > 0
      ? [{ key: "meus" as const, label: "Meus anúncios", count: mine.length, tagStyle: null }]
      : []),
  ];

  function toggleInterest(listing: MarketplaceListing) {
    const interested = state.marketplaceInterested.includes(listing.id);
    setState({
      ...state,
      marketplaceInterested: interested
        ? state.marketplaceInterested.filter((id) => id !== listing.id)
        : [...state.marketplaceInterested, listing.id],
    });
    setNotice(
      interested
        ? `Interesse retirado de “${listing.title}”.`
        : `Interesse enviado em “${listing.title}”. Combine direto com a pessoa.`,
    );
  }

  function publish() {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError(
        kind === "servico"
          ? "Dê um título ao serviço, ex.: “Acompanhamento de nutrição”."
          : kind === "produto"
            ? "Dê um título ao produto, ex.: “Relógio Garmin usado”."
            : "Dê um título ao anúncio, ex.: “Tênis para trocar ou doar”.",
      );
      return;
    }
    const typedCategory = addingCategory ? newCategory.trim().slice(0, 30) : category;
    if (!typedCategory) {
      setFormError("Escreva o nome da nova categoria ou escolha uma da lista.");
      return;
    }
    /* categoria nova que já existe não duplica: usa a da lista */
    const existingCategory = state.marketplaceCategories.find(
      (item) => item.toLowerCase() === typedCategory.toLowerCase(),
    );
    const cleanCategory = existingCategory ?? typedCategory;
    const listing: MarketplaceListing = {
      id: `mk-${Date.now()}`,
      kind,
      title: cleanTitle.slice(0, 80),
      description: description.trim().slice(0, 320),
      priceLabel: price.trim().slice(0, 30) || "A combinar",
      category: cleanCategory,
      sellerId: "me",
    };
    setState({
      ...state,
      marketplaceListings: [listing, ...state.marketplaceListings],
      /* categoria criada entra na lista para os próximos anúncios,
         antes do "Outros" genérico que fecha a lista */
      marketplaceCategories:
        addingCategory && !existingCategory
          ? [
              ...state.marketplaceCategories.filter((item) => item !== "Outros"),
              cleanCategory,
              ...(state.marketplaceCategories.includes("Outros") ? ["Outros"] : []),
            ]
          : state.marketplaceCategories,
    });
    setFormOpen(false);
    setTitle("");
    setDescription("");
    setPrice("");
    setAddingCategory(false);
    setNewCategory("");
    setFormError(null);
    setFilter("meus");
    setSearch("");
    setNotice(
      kind === "servico"
        ? "Serviço anunciado na prévia! Ele aparece aqui no Marketplace, no cartão verde, para a comunidade encontrar."
        : kind === "produto"
          ? "Produto anunciado na prévia! Ele aparece aqui no Marketplace, no cartão azul, para a comunidade encontrar."
          : "Anúncio publicado na prévia, em Outros! Ele aparece aqui no Marketplace, no cartão cinza, para a comunidade encontrar.",
    );
  }

  function removeListing(listing: MarketplaceListing) {
    setState({
      ...state,
      marketplaceListings: state.marketplaceListings.filter((item) => item.id !== listing.id),
      marketplaceInterested: state.marketplaceInterested.filter((id) => id !== listing.id),
    });
    setConfirmDeleteId(null);
    if (filter === "meus" && mine.length <= 1) setFilter("todos");
    setNotice(`Anúncio “${listing.title}” excluído.`);
  }

  function sellerBlock(listing: MarketplaceListing) {
    if (listing.sellerId === "me") {
      return (
        <span className="flex min-w-0 items-center gap-2">
          <Avatar initials={myInitials(state)} color="#0b6e4f" size={30} photoUrl={myPhoto(state)} />
          <span className="min-w-0 truncate text-sm font-semibold">
            Você{" "}
            <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
              seu anúncio
            </span>
          </span>
        </span>
      );
    }
    if (listing.sellerId === "empresa") {
      return (
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]"
          >
            <Store size={16} aria-hidden />
          </span>
          <span className="min-w-0 truncate text-sm font-semibold">
            {listing.sellerName ?? "Empresa parceira"}
          </span>
        </span>
      );
    }
    const author = communityAuthor(state, listing.sellerId);
    return (
      <button
        type="button"
        onClick={() => onOpenProfile(listing.sellerId)}
        aria-label={`Ver perfil de ${author.name}, que anunciou ${listing.title}`}
        className="flex min-h-11 min-w-0 items-center gap-2 text-left"
      >
        <Avatar initials={author.initials} color={author.color} size={30} photoUrl={author.photoUrl} />
        <span className="min-w-0 truncate text-sm font-semibold">{author.name}</span>
        <ChevronRight size={16} className="shrink-0 text-[var(--dim)]" aria-hidden />
      </button>
    );
  }

  return (
    <section aria-label="Marketplace" className="anim-rise">
      <MarketplaceSafetyTip />

      {notice && (
        <div
          role="status"
          className="anim-pop mt-4 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5"
        >
          <p className="text-base font-medium text-[var(--green)]">{notice}</p>
          <button
            type="button"
            aria-label="Fechar aviso do Marketplace"
            onClick={() => setNotice(null)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      {/* anunciar discreto logo no início; o botãozinho de
          trocar a exibição mora logo acima dos anúncios,
          depois da busca e dos filtros, para a troca se ver
          na hora (decisão de 19/12/2026) */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          aria-expanded={formOpen}
          aria-label="Anunciar na prévia do Marketplace: testar serviço, produto ou outros aqui dentro; venda de verdade ainda não acontece"
          onClick={() => setFormOpen((v) => !v)}
          className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--gold)] ring-1 ring-[var(--gold)]/50"
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> Anunciar na prévia
        </button>
      </div>

      {myInterestTypes.length > 0 && (
        <p className="mt-2.5 text-sm text-[var(--dim)]">
          Anúncios que combinam com seus interesses ({myInterestTypes.join(", ")})
          aparecem primeiro, com selo.
        </p>
      )}

      {formOpen && (
        <section
          id="criar-anuncio"
          aria-label="Novo anúncio na prévia do Marketplace"
          className="anim-rise mt-4 rounded-3xl border border-[var(--accent)]/50 bg-[var(--surface)] px-4 py-4"
        >
          <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Novo anúncio na prévia
          </h3>
          <form
            className="mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              publish();
            }}
          >
            <p className="text-sm font-semibold" id={`mk-tipo-${uid}`}>
              O que você quer anunciar?
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-labelledby={`mk-tipo-${uid}`}>
              {(
                [
                  { key: "servico", label: "Serviço", hint: "nutrição, coaching, fisio…" },
                  { key: "produto", label: "Produto", hint: "relógio, tênis, equipamento…" },
                  { key: "outros", label: "Outros", hint: "troca, doação, o que não encaixa" },
                ] as { key: MarketplaceKind; label: string; hint: string }[]
              ).map((option) => {
                const info = marketplaceKindInfo(option.key);
                const Icon = info.tagStyle.icon;
                const selected = kind === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Anunciar: ${option.label}, ${option.hint}`}
                    onClick={() => {
                      setKind(option.key);
                      /* outros já nasce na categoria genérica */
                      if (option.key === "outros") {
                        setCategory("Outros");
                        setAddingCategory(false);
                      }
                    }}
                    className="rounded-2xl px-3 py-3 text-left"
                    style={
                      selected
                        ? { background: info.tagStyle.color, color: "#07130d" }
                        : { background: info.tagStyle.soft, color: info.tagStyle.color }
                    }
                  >
                    <span className="flex items-center gap-1.5 text-base font-extrabold">
                      <Icon size={16} aria-hidden /> {option.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug opacity-80">{option.hint}</span>
                  </button>
                );
              })}
            </div>

            <label htmlFor={`mk-titulo-${uid}`} className="mt-4 block text-sm font-semibold">
              Título do anúncio
            </label>
            <input
              id={`mk-titulo-${uid}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              placeholder={
                kind === "servico"
                  ? "Ex.: Acompanhamento de nutrição"
                  : kind === "produto"
                    ? "Ex.: Relógio Garmin usado, ótimo estado"
                    : "Ex.: Tênis para trocar ou doar"
              }
              autoComplete="off"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />

            <label htmlFor={`mk-desc-${uid}`} className="mt-4 block text-sm font-semibold">
              Descrição <span className="font-normal text-[var(--dim)]">(opcional)</span>
            </label>
            <textarea
              id={`mk-desc-${uid}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={320}
              rows={3}
              placeholder="Conta o que é, para quem serve e como combina."
              className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />

            <label htmlFor={`mk-preco-${uid}`} className="mt-4 block text-sm font-semibold">
              Preço <span className="font-normal text-[var(--dim)]">(opcional)</span>
            </label>
            <input
              id={`mk-preco-${uid}`}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              maxLength={30}
              placeholder={kind === "servico" ? "Ex.: R$ 150/mês" : kind === "produto" ? "Ex.: R$ 650" : "Ex.: Troca / doação"}
              autoComplete="off"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />

            <p className="mt-4 text-sm font-semibold" id={`mk-cat-${uid}`}>
              Categoria
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`mk-cat-${uid}`}>
              {state.marketplaceCategories.map((item) => {
                const catStyle = marketplaceCategoryStyle(item);
                const CatIcon = catStyle.icon;
                const selected = !addingCategory && category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`Categoria ${item}`}
                    onClick={() => {
                      setCategory(item);
                      setAddingCategory(false);
                    }}
                    className="flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold"
                    style={
                      selected
                        ? { background: catStyle.color, color: "#07130d" }
                        : { background: catStyle.soft, color: catStyle.color }
                    }
                  >
                    <CatIcon size={16} aria-hidden /> {item}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={addingCategory}
                aria-label="Adicionar uma nova categoria do Marketplace"
                onClick={() => setAddingCategory(true)}
                className={`flex h-11 items-center gap-1 rounded-full px-4 text-sm font-bold ${
                  addingCategory
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface-2)] text-[var(--accent)]"
                }`}
              >
                <Plus size={16} strokeWidth={3} aria-hidden /> adicionar uma nova
              </button>
            </div>
            {addingCategory && (
              <>
                <label htmlFor={`mk-nova-cat-${uid}`} className="sr-only">
                  Nome da nova categoria
                </label>
                <input
                  id={`mk-nova-cat-${uid}`}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  maxLength={30}
                  placeholder="Nome da nova categoria"
                  autoComplete="off"
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                />
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  A categoria nova entra na lista, com cor própria, para os
                  próximos anúncios. Se não encaixar em nenhuma, usa Outros.
                </p>
              </>
            )}

            {formError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">
                {formError}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                aria-label="Publicar anúncio no Marketplace"
                className="btn-primary h-12 flex-1 rounded-full text-base font-extrabold"
              >
                Publicar anúncio
              </button>
              <button
                type="button"
                aria-label="Cancelar o anúncio"
                onClick={() => setFormOpen(false)}
                className="h-12 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--dim)]"
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="relative mt-4">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dim)]"
          aria-hidden
        />
        <label htmlFor="buscar-marketplace" className="sr-only">
          Buscar no Marketplace
        </label>
        <input
          id="buscar-marketplace"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar serviço, produto ou categoria…"
          autoComplete="off"
          className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar anúncios do Marketplace">
        {filterOptions.map((option) => {
          const FilterIcon = option.tagStyle?.icon;
          const selected = filter === option.key;
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={selected}
              aria-label={`Mostrar anúncios: ${option.label}, ${option.count}`}
              onClick={() => setFilter(option.key)}
              className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold ${
                !option.tagStyle
                  ? selected
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface)] text-[var(--dim)]"
                  : ""
              }`}
              style={
                option.tagStyle
                  ? selected
                    ? { background: option.tagStyle.color, color: "#07130d" }
                    : { background: option.tagStyle.soft, color: option.tagStyle.color }
                  : undefined
              }
            >
              {FilterIcon && <FilterIcon size={16} aria-hidden />}
              {option.label} · {option.count}
            </button>
          );
        })}
      </div>

      {/* botãozinho logo acima de onde os anúncios começam */}
      <div className="mt-3 flex justify-end">
        <ViewModeToggle
          listMode={listingsListMode}
          label="os anúncios do Marketplace"
          detail="só o iconezinho do tipo, o nome e o preço de cada anúncio, sem outros detalhes"
          onToggle={() =>
            setState(
              withAreaView(state, "marketplace", listingsListMode ? "cartao" : "lista"),
            )
          }
        />
      </div>

      {visible.length === 0 ? (
        <div className="mt-2 rounded-3xl bg-[var(--surface)] px-4 py-8 text-center">
          <Store size={36} className="mx-auto text-[var(--dim)]" aria-hidden />
          <p className="mt-2 text-base font-semibold">
            {query
              ? `Nenhum anúncio combina com “${search.trim()}”`
              : "Nenhum anúncio por aqui ainda"}
          </p>
          <p className="mt-1 text-base text-[var(--dim)]">
            {query
              ? "Tenta outra palavra — ou anuncia o seu."
              : "Anuncia um serviço, um produto ou outra oferta e a comunidade encontra aqui."}
          </p>
          {query && (
            <button
              type="button"
              aria-label="Limpar a busca do Marketplace"
              onClick={() => setSearch("")}
              className="mt-3 h-11 rounded-full bg-[var(--surface-2)] px-5 text-sm font-bold text-[var(--accent)]"
            >
              Limpar busca
            </button>
          )}
        </div>
      ) : listingsListMode ? (
        <ul
          className="mt-2"
          aria-label="Anúncios do Marketplace em lista minimalista: só o iconezinho do tipo, o nome e o preço de cada anúncio"
        >
          {visible.map((listing) => {
            const kindInfo = marketplaceKindInfo(listing.kind);
            const KindIcon = kindInfo.tagStyle.icon;
            const interested = state.marketplaceInterested.includes(listing.id);
            const isMine = listing.sellerId === "me";
            return (
              <MinimalRow
                key={listing.id}
                name={listing.title}
                icon={KindIcon ? <KindIcon size={16} /> : undefined}
                ariaLabel={
                  isMine
                    ? `${listing.title}, seu anúncio, ${kindInfo.label}, ${listing.priceLabel}`
                    : `${listing.title}, ${kindInfo.label}, ${listing.priceLabel}${listing.example ? ", anúncio de exemplo" : ""}. ${interested ? "Interesse enviado na prévia; toque para retirar." : "Toque para ter interesse na prévia."}`
                }
                onClick={isMine ? () => {} : () => toggleInterest(listing)}
                below={
                  <span className="block text-sm font-semibold text-[var(--dim)]">
                    <span style={{ color: kindInfo.tagStyle.color }}>
                      {listing.priceLabel}
                    </span>{" "}
                    · {kindInfo.label}
                    {listing.example ? " · exemplo" : ""}
                    {isMine ? " · seu anúncio" : ""}
                  </span>
                }
                actions={
                  isMine ? (
                    confirmDeleteId === listing.id ? (
                      <span className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Confirmar exclusão do anúncio ${listing.title}`}
                          onClick={() => removeListing(listing)}
                          className="h-11 rounded-full bg-[#ff5a4e] px-3 text-sm font-extrabold text-white"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          aria-label="Manter o anúncio"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-11 rounded-full bg-[var(--surface-2)] px-3 text-sm font-bold text-[var(--dim)]"
                        >
                          Manter
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Excluir meu anúncio ${listing.title}`}
                        onClick={() => setConfirmDeleteId(listing.id)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
                      >
                        <Trash2 size={16} aria-hidden />
                      </button>
                    )
                  ) : (
                    <span className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-pressed={interested}
                        aria-label={
                          interested
                            ? `Interesse enviado na prévia em ${listing.title}. Toque para retirar o interesse.`
                            : `Tenho interesse em ${listing.title}, na prévia do Marketplace`
                        }
                        onClick={() => toggleInterest(listing)}
                        className={`flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-extrabold ${
                          interested
                            ? "bg-[var(--green-soft)] text-[var(--green)]"
                            : "btn-primary"
                        }`}
                      >
                        {interested ? (
                          <Check size={16} strokeWidth={3} aria-hidden />
                        ) : (
                          <Heart size={16} aria-hidden />
                        )}
                        {interested ? "Enviado" : "Interesse"}
                      </button>
                      <button
                        type="button"
                        aria-label={`Denunciar o anúncio ${listing.title} para a moderação`}
                        onClick={() => setReportListing(listing)}
                        className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--orange)]"
                      >
                        <Flag size={16} aria-hidden />
                      </button>
                    </span>
                  )
                }
              />
            );
          })}
        </ul>
      ) : (
        <ul className="mt-2 space-y-3">
          {visible.map((listing) => {
            const kindInfo = marketplaceKindInfo(listing.kind);
            const interested = state.marketplaceInterested.includes(listing.id);
            const isMine = listing.sellerId === "me";
            const isCompany = listing.kind === "empresa";
            return (
              <li
                key={listing.id}
                className={`rounded-3xl border px-4 py-4 ${
                  isCompany ? "bg-[var(--gold-soft)]" : "bg-[var(--surface)]"
                }`}
                style={{ borderColor: `color-mix(in srgb, ${kindInfo.tagStyle.color} 60%, transparent)` }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryTag label={kindInfo.label} tagStyle={kindInfo.tagStyle} />
                  {listing.category !== kindInfo.label && (
                    <CategoryTag
                      label={listing.category}
                      tagStyle={marketplaceCategoryStyle(listing.category)}
                    />
                  )}
                  {matchingInterest(listing) && (
                    <span className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
                      <Sparkles size={12} aria-hidden />
                      combina com seu interesse: {matchingInterest(listing)}
                    </span>
                  )}
                  {listing.example && (
                    <span
                      className="flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-[var(--dim)] ring-1 ring-[var(--border)]"
                      aria-label="Anúncio de exemplo, não é uma oferta real"
                    >
                      <Eye size={12} aria-hidden /> Exemplo
                    </span>
                  )}
                </div>
                <h3
                  className="mt-2.5 text-lg font-extrabold leading-snug"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {listing.title}
                </h3>
                {listing.description && (
                  <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
                    {listing.description}
                  </p>
                )}
                <div className="mt-2">
                  <LabelEditor
                    allLabels={state.labels}
                    selected={listing.labels ?? []}
                    itemLabel={`o anúncio ${listing.title}`}
                    onChange={(selected, allLabels) =>
                      setState({
                        ...state,
                        labels: allLabels,
                        marketplaceListings: state.marketplaceListings.map((item) =>
                          item.id === listing.id ? { ...item, labels: selected } : item,
                        ),
                      })
                    }
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {sellerBlock(listing)}
                  {listing.priceLabel && (
                    <span
                      className="text-lg font-extrabold"
                      style={{
                        fontFamily: "var(--font-display)",
                        color: kindInfo.tagStyle.color,
                      }}
                    >
                      {listing.priceLabel}
                    </span>
                  )}
                </div>
                {isMine ? (
                  confirmDeleteId === listing.id ? (
                    <div className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
                      <p className="text-base font-medium">Excluir este anúncio?</p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          aria-label={`Confirmar exclusão do anúncio ${listing.title}`}
                          onClick={() => removeListing(listing)}
                          className="h-11 rounded-full bg-[#ff5a4e] px-4 text-sm font-extrabold text-white"
                        >
                          Sim, excluir
                        </button>
                        <button
                          type="button"
                          aria-label="Manter o anúncio"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-11 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
                        >
                          Manter
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Excluir meu anúncio ${listing.title}`}
                      onClick={() => setConfirmDeleteId(listing.id)}
                      className="mt-2 flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                    >
                      <Trash2 size={16} aria-hidden /> Excluir anúncio
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    aria-pressed={interested}
                    aria-label={
                      interested
                        ? `Interesse enviado na prévia em ${listing.title}. Toque para retirar o interesse.`
                        : `Tenho interesse em ${listing.title}, na prévia do Marketplace`
                    }
                    onClick={() => toggleInterest(listing)}
                    className={`mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full text-base font-extrabold ${
                      interested
                        ? "bg-[var(--green-soft)] text-[var(--green)]"
                        : "btn-primary"
                    }`}
                  >
                    {interested ? (
                      <>
                        <Check size={18} strokeWidth={3} aria-hidden /> Interesse enviado na prévia
                      </>
                    ) : (
                      "Tenho interesse na prévia"
                    )}
                  </button>
                )}
                {listing.sellerId !== "me" && (
                  <button
                    type="button"
                    aria-label={`Denunciar o anúncio ${listing.title} para a moderação`}
                    onClick={() => setReportListing(listing)}
                    className="mt-1 flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
                  >
                    <Flag size={16} className="text-[var(--orange)]" aria-hidden /> Denunciar anúncio
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {reportListing && (
        <ReportSheet
          targetKind="anuncio"
          targetLabel={reportListing.title}
          onClose={() => setReportListing(null)}
          onSubmit={(reason, detail) => {
            setState({
              ...state,
              safetyReports: [
                ...(state.safetyReports ?? []),
                {
                  id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                  targetKind: "anuncio" as const,
                  targetId: reportListing.id,
                  targetLabel: reportListing.title,
                  reason,
                  detail: detail || undefined,
                  dateKey: state.simDate,
                  status: "recebida" as const,
                },
              ].slice(-50),
            });
            setReportListing(null);
            setNotice("Denúncia enviada para a moderação. Quem anunciou não fica sabendo que foi você; acompanhe em Ajuda e segurança, no Eu, aba Geral.");
          }}
        />
      )}

      <section
        aria-label="Espaço para empresas e patrocinadores no Marketplace"
        className="mt-5 rounded-3xl border border-[var(--gold)]/60 bg-[var(--gold-soft)] px-4 py-4"
      >
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--gold)]">
          <Megaphone size={14} aria-hidden /> Para empresas e patrocinadores
        </p>
        <h3
          className="mt-1 text-lg font-extrabold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Um espaço de destaque para a sua empresa
        </h3>
        <p className="mt-1.5 text-base leading-relaxed">
          Empresas parceiras e patrocinadores terão uma área em destaque
          aqui para anunciar ofertas para a comunidade — inclusive produtos
          perto da validade, com preço especial: a empresa divulga e evita
          desperdício, e quem usa o aplicativo economiza. Se você tem uma
          empresa e quer anunciar aqui, este espaço está sendo pensado para
          você.
        </p>
        <button
          type="button"
          aria-pressed={state.marketplaceCompanyInterest}
          aria-label={
            state.marketplaceCompanyInterest
              ? "Interesse de empresa registrado no Marketplace. Toque para retirar."
              : "Sou empresa: quero anunciar ofertas no Marketplace quando abrir"
          }
          onClick={() => {
            const next = !state.marketplaceCompanyInterest;
            setState({ ...state, marketplaceCompanyInterest: next });
            setNotice(
              next
                ? "Interesse de empresa registrado! Quando o Marketplace abrir, o espaço de destaque para empresas e patrocinadores é este aqui."
                : "Interesse de empresa retirado.",
            );
          }}
          className={`mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-extrabold ${
            state.marketplaceCompanyInterest
              ? "bg-[var(--gold-fill)] text-[#2b1f02]"
              : "bg-[var(--surface)] text-[var(--gold)] ring-1 ring-[var(--gold)]/60"
          }`}
        >
          <Store size={16} aria-hidden />
          {state.marketplaceCompanyInterest
            ? "Empresa registrada — toque para retirar"
            : "Sou empresa — quero anunciar aqui"}
        </button>
      </section>

      <p className="px-1 pt-4 text-sm leading-relaxed text-[var(--dim)]">
        O Marketplace ainda é uma prévia dentro da simulação: regras, taxas
        e o jeito de pagar e entregar serão definidos até o lançamento.
      </p>
    </section>
  );
}

