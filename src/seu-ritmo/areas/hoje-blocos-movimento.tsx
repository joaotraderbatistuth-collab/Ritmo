/* Hoje → bloco Próximo: o compromisso ou passo seguinte em destaque na tela inicial. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import { myInitials, myPhoto } from "./compartilhado";
import { CommunityTile, communityAuthor } from "./comunidades";
import type { Community, CommunityTopic } from "./comunidades-tipos";
import type { SimState } from "./estado";
import { AFFILIATE_LEVELS, affiliateCode } from "./eu-resumos";
import { sortFriendsByPreferences } from "./evolucao";
import { HOME_SHORTCUT_OPTIONS, sanitizeHomeShortcuts, type HomeShortcutId } from "./hoje-catalogo";
import { HomeMovementSection } from "./hoje-componentes";
import { FriendCard, OwnPostCard } from "./juntos-pessoas";
import { marketplaceKindInfo, type MarketplaceListing } from "./marketplace-regras";
import { Bot, ChevronRight, Eye, MessagesSquare, Moon, Store, Trophy, UserPlus } from "lucide-react";

export interface BlocoProximoHojeProps {
  nextStep: { title: string; text: string; fromReview: string | null; actionLabel: string | null; action: () => void; secondaryLabel: string | null; secondaryAction: () => void; };
}

export function BlocoProximoHoje({ nextStep }: BlocoProximoHojeProps) {
  return (
  (
    <section aria-label="Seu próximo passo" className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] py-3.5 pl-4 pr-14">
      <h2 className="text-sm font-extrabold uppercase tracking-wide text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>Seu próximo passo</h2>
      <p className="mt-1 text-base leading-relaxed">{nextStep.text}</p>
      {nextStep.fromReview && (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-[var(--dim)]">
          <Moon size={16} className="mt-0.5 shrink-0" aria-hidden />
          <span>{nextStep.fromReview}</span>
        </p>
      )}
      {(nextStep.actionLabel ||nextStep.secondaryLabel) && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {nextStep.actionLabel && (
            <button type="button" onClick={nextStep.action} className="rounded-full bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--on-accent)]">
              {nextStep.actionLabel}
            </button>
          )}
          {nextStep.secondaryLabel && (
            <button type="button" onClick={nextStep.secondaryAction} className="rounded-full bg-[var(--surface)] px-5 py-3 text-base font-bold text-[var(--accent)] ring-1 ring-[var(--border)]">
              {nextStep.secondaryLabel}
            </button>
          )}
        </div>
      )}
    </section>
  )
  );
}

export interface BlocoConquistasHojeProps {
  onGoJuntos: () => void;
  state: SimState;
  onOpenProfile: (id: string) => void;
  onCheer: (id: string, message?: string | undefined) => void;
  onConnectFriend: (id: string) => void;
  onOpenPrivateMessages: (id: string) => void;
}

export function BlocoConquistasHoje({ onGoJuntos, state, onOpenProfile, onCheer, onConnectFriend, onOpenPrivateMessages }: BlocoConquistasHojeProps) {
  return (
  (
    <section
      aria-label="Quem já fez hoje"
      className="rounded-[28px] border px-3 py-4"
      style={{
        borderColor: "rgba(255,194,28,0.35)",
        background:
          "linear-gradient(180deg, rgba(255,194,28,0.09) 0%, rgba(255,194,28,0.03) 100%), var(--card-movement-base)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,194,28,0.18)",
      }}
    >
      <HomeMovementSection
        first
        icon={Trophy}
      title="Quem já fez hoje"
      explanation="Essas pessoas já venceram o ócio hoje. Um toque no parabéns mantém todo mundo no ritmo."
      color="#ffc21c"
      soft="#33270a"
      seeAllLabel="Ver todos"
      ariaLabel="Quem já fez hoje. Essas pessoas já venceram o ócio hoje. Um toque no parabéns mantém todo mundo no ritmo. Ver todos os amigos na aba Juntos."
      onClick={onGoJuntos}
    >
      <div className="mt-3.5 space-y-2.5">
        {state.myPosts[0] && <OwnPostCard post={state.myPosts[0]} state={state} compact onOpenProfile={onOpenProfile} />}
        {sortFriendsByPreferences(
          (state.peoplePrefs.onlyToday
            ? state.friends.filter((f) => f.doneToday !== false)
            : state.friends
          ).filter((f) => !(state.blockedPeople ?? []).includes(f.id)),
          state.peoplePrefs,
        )
          .slice(0, 3)
          .map((f) => (
            <FriendCard key={f.id} friend={f} onCheer={onCheer} onConnect={onConnectFriend} compact onOpenProfile={onOpenProfile} onPrivate={onOpenPrivateMessages} friends={state.friends} myInitials={myInitials(state)} myPhoto={myPhoto(state)} />
          ))}
      </div>
      </HomeMovementSection>
    </section>
  )
  );
}

export interface BlocoComunidadesHojeProps {
  onGoComunidades: () => void;
  movedTopics: { community: Community; topic: CommunityTopic; }[];
  state: SimState;
  onOpenCommunityTopic: (communityId: string, topicId: string) => void;
}

export function BlocoComunidadesHoje({ onGoComunidades, movedTopics, state, onOpenCommunityTopic }: BlocoComunidadesHojeProps) {
  return (
  (
    <section
      aria-label="Movimento nas comunidades"
      className="rounded-[28px] border px-3 py-4"
      style={{
        borderColor: "rgba(47,224,140,0.35)",
        background:
          "linear-gradient(180deg, rgba(47,224,140,0.08) 0%, rgba(47,224,140,0.03) 100%), var(--card-movement-base)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(47,224,140,0.18)",
      }}
    >
      <HomeMovementSection
        first
        icon={MessagesSquare}
        title="Movimento nas comunidades"
        explanation="O que a turma está conversando agora nos fóruns. Toque num tópico e entre na conversa."
        color="#2fe08c"
        soft="#06301f"
        seeAllLabel="Ver todas"
        ariaLabel="Movimento nas comunidades. O que a turma está conversando agora nos fóruns. Ver todas as comunidades."
        onClick={onGoComunidades}
      >
        {movedTopics.length === 0 ? (
          <div className="mt-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
            <p className="text-base text-[var(--dim)]">
              Nenhum tópico movimentando ainda. Crie uma comunidade com nome divertido e puxe a primeira conversa.
            </p>
            <button
              type="button"
              onClick={onGoComunidades}
              aria-label="Abrir Comunidades para criar a primeira"
              className="btn-primary mt-3 h-11 rounded-full px-5 text-base font-extrabold"
            >
              Criar comunidade
            </button>
          </div>
        ) : (
          <ul className="mt-3.5 space-y-2.5">
            {movedTopics.map(({ community, topic }) => {
              const lastComment = topic.comments[topic.comments.length - 1];
              const lastAuthor = lastComment
                ? communityAuthor(state, lastComment.authorId)
                : null;
              return (
                <li key={`${community.id}-${topic.id}`}>
                  <button
                    type="button"
                    aria-label={`Abrir o tópico ${topic.title} na comunidade ${community.name}, ${topic.comments.length} ${topic.comments.length === 1 ? "comentário" : "comentários"}`}
                    onClick={() => onOpenCommunityTopic(community.id, topic.id)}
                    className="flex w-full items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left"
                  >
                    <CommunityTile community={community} size={44} />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block text-base font-bold leading-snug">
                        {topic.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">
                        {community.name} · {topic.comments.length}{" "}
                        {topic.comments.length === 1 ? "comentário" : "comentários"}
                      </span>
                      {lastComment && lastAuthor && (
                        <span className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">
                          <span className="font-semibold text-[var(--text)]">
                            {lastAuthor.isMe ? "Você" : lastAuthor.name.split(" ")[0]}:
                          </span>{" "}
                          {lastComment.text}
                        </span>
                      )}
                    </span>
                    <ChevronRight size={20} className="mt-1 shrink-0 text-[var(--dim)]" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </HomeMovementSection>
    </section>
  )
  );
}

export interface BlocoMarketplaceHojeProps {
  onGoMarketplace: () => void;
  movedListings: MarketplaceListing[];
  sellerName: (listing: MarketplaceListing) => string;
}

export function BlocoMarketplaceHoje({ onGoMarketplace, movedListings, sellerName }: BlocoMarketplaceHojeProps) {
  return (
  (
    <section
      aria-label="Movimento no Marketplace"
      className="rounded-[28px] border px-3 py-4"
      style={{
        borderColor: "rgba(255,154,31,0.35)",
        background:
          "linear-gradient(180deg, rgba(255,154,31,0.08) 0%, rgba(255,154,31,0.03) 100%), var(--card-movement-base)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,154,31,0.18)",
      }}
    >
      <HomeMovementSection
        first
        icon={Store}
        title="Movimento no Marketplace"
        explanation="Anúncios fresquinhos de quem está no ritmo com você: serviços, produtos e ofertas da comunidade."
        color="#ff9a1f"
        soft="#331d08"
        seeAllLabel="Ver tudo"
        ariaLabel="Movimento no Marketplace. Anúncios fresquinhos de quem está no ritmo com você: serviços, produtos e ofertas da comunidade. Ver tudo no Marketplace, dentro de Comunidades."
        onClick={onGoMarketplace}
      >
        {movedListings.length === 0 ? (
          <div className="mt-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
            <p className="text-base text-[var(--dim)]">
              Nenhum anúncio movimentando ainda. Anuncie um serviço, um produto ou outra oferta para a comunidade.
            </p>
            <button
              type="button"
              onClick={onGoMarketplace}
              aria-label="Abrir o Marketplace para anunciar"
              className="btn-primary mt-3 h-11 rounded-full px-5 text-base font-extrabold"
            >
              Anunciar no Marketplace
            </button>
          </div>
        ) : (
          <ul className="mt-3.5 space-y-2.5">
            {movedListings.map((listing) => {
              const kindInfo = marketplaceKindInfo(listing.kind);
              const KindIcon = kindInfo.tagStyle.icon;
              return (
                <li key={listing.id}>
                  <button
                    type="button"
                    aria-label={`Abrir no Marketplace: ${listing.title}, ${kindInfo.label} de ${listing.category}${listing.priceLabel ? `, ${listing.priceLabel}` : ""}, de ${sellerName(listing)}${listing.example ? ". Anúncio de exemplo" : ""}`}
                    onClick={onGoMarketplace}
                    className="flex w-full items-start gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-left"
                  >
                    <span
                      aria-hidden
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                      style={{ background: kindInfo.tagStyle.soft, color: kindInfo.tagStyle.color }}
                    >
                      <KindIcon size={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block text-base font-bold leading-snug">
                        {listing.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-sm text-[var(--dim)]">
                        <span className="font-semibold" style={{ color: kindInfo.tagStyle.color }}>
                          {kindInfo.label}
                        </span>
                        {" · "}
                        {listing.category}
                        {listing.priceLabel ? ` · ${listing.priceLabel}` : ""}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm text-[var(--dim)]">
                        <span className="font-semibold text-[var(--text)]">{sellerName(listing)}</span>
                        {listing.example && (
                          <span className="flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[var(--dim)] ring-1 ring-[var(--border)]">
                            <Eye size={12} aria-hidden /> Exemplo
                          </span>
                        )}
                      </span>
                    </span>
                    <ChevronRight size={20} className="mt-1 shrink-0 text-[var(--dim)]" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </HomeMovementSection>
    </section>
  )
  );
}

export interface BlocoAfiliadosHojeProps {
  onGoAfiliados: () => void;
  state: SimState;
}

export function BlocoAfiliadosHoje({ onGoAfiliados, state }: BlocoAfiliadosHojeProps) {
  return (
  (
    <section aria-label="Programa de afiliados">
      <button
        type="button"
        onClick={onGoAfiliados}
        aria-label={
          state.affiliateJoined
            ? `Programa de afiliados: você já entrou, seu código é ${affiliateCode(state)}. Seu ganho hoje é zero, sua rede ainda está começando. Indique e ganhe 40% no primeiro nível, 10% no segundo e 5% no terceiro. Exemplo: 10 pessoas pagando 30 reais por mês rendem 120 reais por mês só no primeiro nível. Abrir o programa.`
            : "Programa de afiliados: seu ganho hoje é zero, você ainda não entrou. Indique pessoas e ganhe 40% no primeiro nível, 10% no segundo e 5% no terceiro. Exemplo: 10 pessoas pagando 30 reais por mês rendem 120 reais por mês só no primeiro nível. Abrir o programa e entrar."
        }
        className="w-full rounded-[28px] border border-[var(--gold)]/60 py-4 pl-4 pr-14 text-left"
        style={{
          background:
            "linear-gradient(150deg, rgba(255,194,28,0.20), rgba(0,220,140,0.10) 55%, var(--surface) 90%)",
        }}
      >
        <span className="flex items-center gap-3.5">
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-fill)] text-[#2b1f02] shadow-[0_8px_24px_rgba(255,170,30,0.35)]"
          >
            <UserPlus size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span
                className="text-lg font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Programa de afiliados
              </span>
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
              {state.affiliateJoined
                ? `Você entrou na prévia · seu código é ${affiliateCode(state)}`
                : "Indique pessoas e ganhe comissão em até três níveis"}
            </span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-[var(--gold)]" aria-hidden />
        </span>
        <span className="mt-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <span className="min-w-0">
            <span className="block text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
              {state.affiliateJoined ? "Seus ganhos" : "Seu ganho hoje"}
            </span>
            <span
              className="block text-3xl font-extrabold leading-tight text-[var(--green)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              R$ 0<span className="text-base font-bold text-[var(--dim)]">/mês</span>
            </span>
            <span className="block text-sm leading-snug text-[var(--dim)]">
              {state.affiliateJoined
                ? "Sua rede ainda está começando · exemplo: 10 pessoas a R$ 30/mês rendem R$ 120/mês, só no 1º nível"
                : "Você ainda não entrou · exemplo: 10 pessoas a R$ 30/mês rendem R$ 120/mês, só no 1º nível"}
            </span>
          </span>
          <span className="flex flex-wrap gap-1.5" aria-hidden>
            {AFFILIATE_LEVELS.map((level, i) => (
              <span
                key={level.pct}
                className="rounded-full bg-[var(--surface)]/70 px-2.5 py-1 text-xs font-extrabold text-[var(--gold)]"
              >
                {level.pct}% · {i + 1}º nível
              </span>
            ))}
          </span>
        </span>
      </button>
    </section>
  )
  );
}

export interface BlocoAtalhosHojeProps {
  onGoMarketplace: () => void;
  onGoHabits: () => void;
  onGoGoals: (goalId?: string | undefined) => void;
  onGoRanking: () => void;
  onGoQuadros: () => void;
  onGoFinancas: () => void;
  onGoTarefas: () => void;
  onGoAtividades: () => void;
  onGoFocus: () => void;
  onGoReview: () => void;
  onGoComunidades: () => void;
  onGoDesafios: () => void;
  onGoCalendar: () => void;
  onGoAfiliados: () => void;
  state: SimState;
  onOpenAssistant: () => void;
}

export function BlocoAtalhosHoje({ onGoMarketplace, onGoHabits, onGoGoals, onGoRanking, onGoQuadros, onGoFinancas, onGoTarefas, onGoAtividades, onGoFocus, onGoReview, onGoComunidades, onGoDesafios, onGoCalendar, onGoAfiliados, state, onOpenAssistant }: BlocoAtalhosHojeProps) {
  return (
  (() => {
    const shortcutActions: Record<HomeShortcutId, () => void> = {
      marketplace: onGoMarketplace,
      habitos: onGoHabits,
      metas: onGoGoals,
      ranking: onGoRanking,
      quadros: onGoQuadros,
      financas: onGoFinancas,
      tarefas: onGoTarefas,
      atividades: onGoAtividades,
      foco: onGoFocus,
      revisao: onGoReview,
      comunidades: onGoComunidades,
      desafios: onGoDesafios,
      calendario: onGoCalendar,
      afiliados: onGoAfiliados,
    };
    const shortcuts = sanitizeHomeShortcuts(state.settings.homeShortcuts);
    return (
      <section aria-label="Atalhos rápidos">
        <div className="flex items-center justify-between pr-12">
          <h2 className="flex min-h-11 items-center text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Atalhos rápidos
          </h2>
        </div>
        <nav
          aria-label={`Atalhos rápidos: ${shortcuts
            .map((id) => HOME_SHORTCUT_OPTIONS.find((o) => o.id === id)?.label ?? id)
            .join(", ")}`}
          className="mt-1 grid grid-cols-3 gap-2.5"
        >
          {shortcuts.map((id) => {
            const option = HOME_SHORTCUT_OPTIONS.find((o) => o.id === id);
            if (!option) return null;
            const ShortcutIcon = option.icon;
            return (
              <button
                key={id}
                type="button"
                onClick={shortcutActions[id]}
                aria-label={`Atalho rápido: abrir ${option.label}`}
                className="flex h-[88px] min-w-0 flex-col items-center justify-center gap-1 rounded-3xl px-2 py-2.5 text-center text-sm font-bold leading-tight ring-1"
                style={{
                  background: option.soft,
                  color: option.color,
                  ["--tw-ring-color" as string]: `color-mix(in srgb, ${option.color} 50%, transparent)`,
                }}
              >
                <ShortcutIcon size={22} aria-hidden />
                <span className="min-w-0">{option.label}</span>
              </button>
            );
          })}
        </nav>
        {/* atalho esticado de ponta a ponta, abaixo da grade:
           o Assistente pessoal sempre à mão no fim da Hoje */}
        <button
          type="button"
          onClick={onOpenAssistant}
          aria-label="Atalho: abrir o Assistente pessoal, para cobrar, lançar e resumir clicando ou falando"
          className="mt-2.5 flex h-16 w-full items-center gap-3 rounded-3xl bg-[var(--accent-soft)] px-4 text-left ring-1 ring-[var(--accent)]/50"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--on-accent)]"
          >
            <Bot size={22} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-extrabold leading-tight text-[var(--accent)]">
              Assistente pessoal
            </span>
            <span className="block text-sm text-[var(--dim)]">
              Cobrar, lançar e resumir — clicando ou falando
            </span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-[var(--accent)]" aria-hidden />
        </button>
      </section>
    );
  })()
  );
}
