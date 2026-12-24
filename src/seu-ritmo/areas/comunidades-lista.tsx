/* Praça → lista de comunidades: busca, minhas comunidades e outras, lista simples ou cartão, criar comunidade e alternar Fórum × Marketplace. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { revealCreateForm } from "./atalhos-criacao";
import { BotaoAdicionarTopo, HabitIcon, TabHero } from "./compartilhado";
import { BotoesTrocaPraca, type CommunityFilter } from "./comunidades-pecas";
import { COMMUNITY_COLORS } from "./comunidades-exemplos";
import { CommunityForm, type CommunityFormValues } from "./comunidades-formulario";
import { topicSubjects, type Community } from "./comunidades-tipos";
import type { SimState } from "./estado";
import { MinimalRow } from "./lista-minimalista";
import { MarketplaceSection } from "./marketplace";
import { normalizeVoice, type ComunidadesPart } from "./navegacao-e-voz";
import { stageTextColor } from "./quadros-regras";
import { TUTORIAL_COMUNIDADES, TUTORIAL_MARKETPLACE } from "./tutoriais";
import { Check, Crown, Heart, Megaphone, MessagesSquare, Plus, Search, Store, Trees, Users } from "lucide-react";
import type { Dispatch, ReactElement, SetStateAction } from "react";

export interface ComunidadesListaProps {
  search: string;
  state: SimState;
  myCommunities: Community[];
  openCommunity: (id: string) => void;
  joinCommunity: (c: Community) => void;
  filter: CommunityFilter;
  part: ComunidadesPart;
  simpleMode: boolean;
  switchPart: (next: ComunidadesPart) => void;
  setMarketplaceFormSignal: Dispatch<SetStateAction<number>>;
  createOpen: boolean;
  setCreateOpen: Dispatch<SetStateAction<boolean>>;
  setState: (s: SimState) => void;
  onOpenProfile: (id: string) => void;
  marketplaceFormSignal: number;
  noticeBanner: "" | ReactElement | null;
  createCommunity: (values: CommunityFormValues) => string | null;
  setSearch: Dispatch<SetStateAction<string>>;
  setFilter: Dispatch<SetStateAction<CommunityFilter>>;
  communitiesToggle: ReactElement;
  communitiesListMode: boolean;
}

export function ComunidadesLista({ search, state, myCommunities, openCommunity, joinCommunity, filter, part, simpleMode, switchPart, setMarketplaceFormSignal, createOpen, setCreateOpen, setState, onOpenProfile, marketplaceFormSignal, noticeBanner, createCommunity, setSearch, setFilter, communitiesToggle, communitiesListMode }: ComunidadesListaProps) {
  /* ---------- lista de comunidades ---------- */
  const query = normalizeVoice(search);
  const matchesSearch = (c: Community) =>
    !query ||
    normalizeVoice(
      `${c.name} ${c.description} ${c.category} ${c.topics.map((t) => `${t.title} ${topicSubjects(t).join(" ")}`).join(" ")}`,
    ).includes(query);
  const visible = state.communities.filter(matchesSearch);
  const visibleMine = visible.filter((c) => c.memberIds.includes("me"));
  const visibleOthers = visible.filter((c) => !c.memberIds.includes("me"));
  const filterOptions: { key: CommunityFilter; label: string; count: number }[] = [
    { key: "todas", label: "Todas", count: state.communities.length },
    { key: "minhas", label: "Minhas", count: myCommunities.length },
    {
      key: "descobrir",
      label: "Descobrir",
      count: state.communities.length - myCommunities.length,
    },
  ];

  /* Card quadrado da lista (2 por linha, pedido do Maurício):
     foto ou cor com ícone em cima, nome e contagens embaixo.
     Descrição, membros e último tópico ficam dentro da
     comunidade, que continua como está — blocos um abaixo do
     outro, como tópicos do fórum. */
  function communityCard(c: Community) {
    const isMember = c.memberIds.includes("me");
    const isOwner = c.ownerId === "me";
    return (
      <li
        key={c.id}
        className="relative aspect-square overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]"
      >
        <button
          type="button"
          aria-label={`Abrir a comunidade ${c.name}`}
          onClick={() => openCommunity(c.id)}
          className="flex h-full w-full flex-col text-left"
        >
          <span
            aria-hidden
            className="relative block min-h-0 w-full flex-1 overflow-hidden"
            style={c.image ? undefined : { background: c.color }}
          >
            {c.image ? (
              <img loading="lazy" decoding="async"
                src={c.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <span
                className="absolute inset-0 flex items-center justify-center"
                style={{ color: stageTextColor(c.color) }}
              >
                <HabitIcon icon={c.icon} size={34} />
              </span>
            )}
            <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full bg-black/45 px-2 py-0.5 text-2xs font-bold text-white">
              {c.category}
            </span>
            {isOwner ? (
              <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-1 text-2xs font-bold text-[var(--gold)]">
                <Crown size={12} aria-hidden /> Você criou
              </span>
            ) : isMember ? (
              <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-[var(--green-soft)] px-2 py-1 text-2xs font-bold text-[var(--green)]">
                <Check size={12} strokeWidth={3} aria-hidden /> Você participa
              </span>
            ) : null}
          </span>
          <span className="block px-3.5 pb-3.5 pt-2.5">
            <span
              className="line-clamp-2 block min-h-[2.75rem] text-base font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {c.name}
            </span>
            <span className="mt-1 flex items-center justify-between gap-2 text-sm font-semibold text-[var(--dim)]">
              <span>
                {c.memberIds.length} {c.memberIds.length === 1 ? "membro" : "membros"}
              </span>
              <span>
                {c.topics.length} {c.topics.length === 1 ? "tópico" : "tópicos"}
              </span>
            </span>
          </span>
        </button>
        {/* Participar sobre a capa em dourado (20/12/2026): o
            verde vivo brigava com a capa; dourado é a cor
            secundária da casa, separa de qualquer foto/cor e
            continua bem visível, com sombra e anel claro */}
        {!isMember && (
          <button
            type="button"
            aria-label={`Participar da comunidade ${c.name}`}
            onClick={() => joinCommunity(c)}
            className="absolute right-2.5 top-2.5 z-10 h-11 rounded-full bg-[var(--gold-fill)] px-4 text-sm font-extrabold text-[#2b1f02] shadow-[0_8px_20px_rgba(0,0,0,0.45)] ring-1 ring-white/40"
          >
            Participar
          </button>
        )}
      </li>
    );
  }

  const sections: { title: string; items: Community[] }[] =
    filter === "minhas"
      ? [{ title: "Minhas comunidades", items: visibleMine }]
      : filter === "descobrir"
        ? [{ title: "Para descobrir", items: visibleOthers }]
        : [
            { title: "Minhas comunidades", items: visibleMine },
            { title: "Para descobrir", items: visibleOthers },
          ];

  return (
    <main className="anim-rise pt-3 [overflow-anchor:none]">
      {/* Praça como ele aprovou (19/12/2026): primeiro a
          explicação do que é um e outro, junto do card para
          escolher entre Comunidades e Marketplace; depois
          aparece a explicação da área escolhida, e ao trocar
          essa explicação alterna; embaixo dela ficam os mesmos
          botões de troca de cima, no mesmo padrão. Trocar em qualquer
          um deles mantém a posição da tela — só o conteúdo
          muda, sem subir para o topo */}
      <section
        aria-label="Praça: Comunidades e Marketplace"
        className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-center"
      >
        <span aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full border-[14px] border-[var(--accent)]/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-12 -right-8 h-36 w-36 rounded-full border-[16px] border-[var(--gold)]/10" />
        <div className="relative">
          {/* ícone da Praça no padrão dos cabeçalhos das áreas
              (20/12/2026: o mesmo h-14/ícone 27 do TabHero),
              com os botões de Comunidades/Marketplace um
              pouco menores embaixo */}
          <span aria-hidden className="logo-tile mx-auto flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-emerald-500/25">
            <Trees size={26} strokeWidth={2.1} />
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Praça
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-snug text-[var(--dim)]">
            O lugar de encontro do aplicativo, com duas áreas:{" "}
            <span className="font-bold text-[var(--green)]">Comunidades</span>, para
            conversar com a sua turma, e{" "}
            <span className="font-bold text-[var(--orange)]">Marketplace</span>, para
            anunciar e comprar. Escolha uma aqui:
          </p>
          {/* botões para escolher, fininhos: só nome e
              iconezinho com moldura na cor da área; a
              descrição fica no texto acima e na explicação
              da área escolhida, logo abaixo (decisão de
              19/12/2026, à noite) */}
          <BotoesTrocaPraca
            part={part}
            simpleMode={simpleMode}
            communitiesCount={state.communities.length}
            listingsCount={state.marketplaceListings.length}
            onSwitch={switchPart}
          />
        </div>
      </section>

      {/* explicação da área escolhida: alterna ao trocar */}
      <div className="mt-3">
      {part === "marketplace" ? (
        <TabHero
          gold
          tutorial={TUTORIAL_MARKETPLACE}
          icon={Store}
          leftIcon={Megaphone}
          rightIcon={Store}
          title="Marketplace"
          subtitle="Ainda é uma prévia: dá para olhar os anúncios e testar anunciar aqui dentro, mas compra, venda e pagamento de verdade ainda não acontecem. Serviço, produto e outros entre as pessoas — e ofertas de empresas parceiras. Cada tipo tem sua cor no cartão: serviço verde, produto azul, empresa dourado e outros cinza. Aqui é só venda."
        >
        </TabHero>
      ) : (
        <TabHero
          tutorial={TUTORIAL_COMUNIDADES}
          icon={MessagesSquare}
          leftIcon={Users}
          rightIcon={Heart}
          title="Comunidades"
          subtitle={
            simpleMode ? (
              <>
                No Modo Simples, aqui fica só o{" "}
                <span className="font-bold text-[var(--green)]">Fórum</span>: você
                encontra sua turma pelo interesse em comum, entra numa
                comunidade, abre tópicos e conversa. O Marketplace entra no
                Completo, junto de bônus e descontos.
              </>
            ) : (
              <>
                No <span className="font-bold text-[var(--green)]">Fórum</span>, você
                encontra sua turma pelo interesse em comum, entra numa comunidade,
                abre tópicos e conversa. Quer vender um serviço ou um produto? Use
                o <span className="font-bold text-[var(--orange)]">Marketplace</span>:
                é lá que as pessoas anunciam serviços, produtos, outros e ofertas de
                empresas — conversa no fórum, venda no Marketplace, sem misturar.
              </>
            )
          }
        >
        </TabHero>
      )}
      </div>

      {/* os mesmos botões de troca de cima, no mesmo padrão e
          na mesma posição de sempre, embaixo da explicação da
          área escolhida: trocar aqui só alterna a explicação
          e o conteúdo, mantendo a posição da tela, sem a
          pessoa precisar voltar lá para cima. No Simples o
          Marketplace continua aqui, bloqueado como versão paga */}
      <BotoesTrocaPraca
        embaixo
        part={part}
        simpleMode={simpleMode}
        communitiesCount={state.communities.length}
        listingsCount={state.marketplaceListings.length}
        onSwitch={switchPart}
      />

      {/* criar/anunciar logo abaixo da explicação simples e
          dos botões de troca, antes dos itens (padrão de
          todas as áreas; ordem da Praça mantida) */}
      {part === "marketplace" ? (
        <BotaoAdicionarTopo
          label="Anunciar na prévia"
          ariaLabel="Anunciar na prévia do Marketplace: vai direto ao formulário de novo anúncio; venda de verdade ainda não acontece"
          onClick={() => setMarketplaceFormSignal((v) => v + 1)}
        />
      ) : (
        !createOpen && (
          <BotaoAdicionarTopo
            label="Criar comunidade"
            ariaLabel="Criar comunidade: vai direto ao formulário de nova comunidade"
            onClick={() => {
              setCreateOpen(true);
              revealCreateForm("criar-comunidade");
            }}
          />
        )
      )}

      {part === "marketplace" ? (
        <div className="mt-5">
          <MarketplaceSection state={state} setState={setState} onOpenProfile={onOpenProfile} openFormSignal={marketplaceFormSignal} />
        </div>
      ) : (
        <>
      {noticeBanner}

      {/* criar discreto logo no início; o alternar lista x
          blocos mora logo acima da lista, depois da busca e
          dos filtros, para a troca se ver na hora — aqui no
          topo ele ficava longe das comunidades (19/12/2026) */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          aria-expanded={createOpen}
          aria-label="Criar uma nova comunidade"
          onClick={() => setCreateOpen((v) => !v)}
          className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> Criar comunidade
        </button>
      </div>
      {createOpen && (
        <div id="criar-comunidade" className="scroll-mt-32">
        <CommunityForm
          title="Nova comunidade"
          submitLabel="Criar comunidade"
          categories={state.communityCategories}
          showIdeas
          initial={{
            name: "",
            description: "",
            category: state.communityCategories[0] ?? "Interesses",
            icon: "moon",
            color: COMMUNITY_COLORS[0] ?? "#00c9a7",
            image: null,
            isNewCategory: false,
          }}
          onSubmit={createCommunity}
          onCancel={() => setCreateOpen(false)}
        />
        </div>
      )}

      <div className="relative mt-4">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dim)]"
          aria-hidden
        />
        <label htmlFor="buscar-comunidade" className="sr-only">
          Buscar comunidade ou tópico
        </label>
        <input
          id="buscar-comunidade"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar comunidade ou tópico…"
          autoComplete="off"
          className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
        />
      </div>

      <div className="mt-3 flex gap-2" role="group" aria-label="Filtrar comunidades">
        {filterOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={filter === option.key}
            aria-label={`Mostrar comunidades: ${option.label}, ${option.count}`}
            onClick={() => setFilter(option.key)}
            className={`h-11 flex-1 rounded-full text-sm font-bold ${
              filter === option.key
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {option.label} · {option.count}
          </button>
        ))}
      </div>

      {/* botãozinho logo acima de onde as comunidades começam */}
      <div className="mt-3 flex justify-end">{communitiesToggle}</div>

      {visible.length === 0 ? (
        <div className="mt-2 rounded-3xl bg-[var(--surface)] px-4 py-8 text-center">
          <MessagesSquare size={36} className="mx-auto text-[var(--dim)]" aria-hidden />
          <p className="mt-2 text-base font-semibold">
            {query
              ? `Nenhuma comunidade combina com “${search.trim()}”`
              : filter === "minhas"
                ? "Você ainda não participa de nenhuma comunidade"
                : "Nenhuma comunidade por aqui ainda"}
          </p>
          <p className="mt-1 text-base text-[var(--dim)]">
            {query
              ? "Tenta outra palavra — ou cria a comunidade com esse nome."
              : "Cria a primeira com um nome divertido e chama a turma."}
          </p>
          {query && (
            <button
              type="button"
              aria-label="Limpar a busca de comunidades"
              onClick={() => setSearch("")}
              className="mt-3 h-11 rounded-full bg-[var(--surface-2)] px-5 text-sm font-bold text-[var(--accent)]"
            >
              Limpar busca
            </button>
          )}
        </div>
      ) : (
        sections
          .filter((section) => section.items.length > 0)
          .map((section, sectionIndex) => (
            <section key={section.title} aria-label={section.title} className={sectionIndex === 0 ? "mt-2" : "mt-5"}>
              <h2
                className="text-lg font-extrabold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {section.title}
              </h2>
              {communitiesListMode ? (
                <ul
                  className="mt-1.5"
                  aria-label={`${section.title} em lista minimalista: só o iconezinho e o nome de cada comunidade`}
                >
                  {section.items.map((c) => (
                    <MinimalRow
                      key={c.id}
                      name={c.name}
                      icon={<HabitIcon icon={c.icon} size={16} />}
                      chevron
                      ariaLabel={`Abrir a comunidade ${c.name}`}
                      onClick={() => openCommunity(c.id)}
                      actions={
                        !c.memberIds.includes("me") ? (
                          <button
                            type="button"
                            aria-label={`Participar da comunidade ${c.name}`}
                            onClick={() => joinCommunity(c)}
                            className="h-11 shrink-0 rounded-full bg-[var(--gold-fill)] px-3.5 text-sm font-extrabold text-[#2b1f02] ring-1 ring-[var(--gold)]/50"
                          >
                            Participar
                          </button>
                        ) : undefined
                      }
                    />
                  ))}
                </ul>
              ) : (
                <ul className="mt-3 grid grid-cols-2 gap-3">{section.items.map(communityCard)}</ul>
              )}
            </section>
          ))
      )}
        </>
      )}
    </main>
  );
}
