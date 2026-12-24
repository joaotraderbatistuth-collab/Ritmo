/* Hoje → tela: alternador Dia de hoje × Painel interativo (no Simples, Painel menor bloqueado com cadeado), lista de blocos com recolher/expandir e Reorganizar, painel fixado integrado à explicação e atalhos do rodapé. A ordem e o estado continuam em Hoje e chegam por props. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import { AreaTutorialButton, Avatar, myFirstName, type PersonalizacaoSection } from "./compartilhado";
import { CommunityTile } from "./comunidades";
import type { Community, CommunityTopic } from "./comunidades-tipos";
import type { FreeUnlockId, SimState } from "./estado";
import { DEFAULT_HOME_ORDER, HOME_BLOCK_LABELS, PINNED_HOME_BLOCKS, type HomeBlockId } from "./hoje-blocos";
import { HOME_SHORTCUT_OPTIONS, SIMPLE_HOME_BLOCKED_SHORTCUTS, type HomeCardId, type HomeShortcutId } from "./hoje-catalogo";
import { FreeChestCard } from "./hoje-componentes";
import { marketplaceKindInfo, type MarketplaceListing } from "./marketplace-regras";
import { PainelDetalhado } from "./paineis-detalhados";
import type { Friend } from "./pessoas";
import { abrirPreviaBloqueada } from "./previa-bloqueada";
import { MinimalistaHoje } from "./minimalista-hoje";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_PAINEL } from "./tutoriais";
import { ArrowUpDown, ChevronDown, ChevronRight, ChevronUp, GripVertical, LayoutGrid, ListChecks, Lock, SlidersHorizontal } from "lucide-react";
import type { Dispatch, PointerEvent as ReactPointerEvent, ReactNode, RefObject, SetStateAction } from "react";

export interface HojeTelaProps {
  blocks: Record<HomeBlockId, ReactNode>;
  simpleMode: boolean;
  editing: boolean;
  state: SimState;
  latestUpdates: Friend[];
  movedTopics: { community: Community; topic: CommunityTopic; }[];
  movedListings: MarketplaceListing[];
  onToggleCollapsed: (id: HomeBlockId) => void;
  dragId: HomeBlockId | null;
  blockEls: RefObject<Map<HomeBlockId, HTMLDivElement>>;
  dragDy: number;
  moved: HomeBlockId | null;
  startDrag: (id: HomeBlockId, e: ReactPointerEvent<HTMLButtonElement>) => void;
  dragRef: RefObject<{ id: HomeBlockId; pointerId: number; grabOffset: number; lastY: number; dy: number; } | null>;
  updateDragPosition: (clientY: number) => void;
  endDrag: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  moveBlock: (id: HomeBlockId, dir: 1 | -1) => void;
  setPainel: Dispatch<SetStateAction<"dia" | "painel">>;
  painel: "dia" | "painel";
  setEditing: Dispatch<SetStateAction<boolean>>;
  announce: string;
  effectivePainel: "dia" | "painel";
  onReorder: (order: HomeBlockId[]) => void;
  diaOrder: HomeBlockId[];
  footerShortcuts: HomeShortcutId[];
  footerShortcutActions: Record<HomeShortcutId, () => void>;
  onGoSettings: (section?: PersonalizacaoSection | undefined) => void;
  onPatchSettings: (partial: Partial<SimState["settings"]>) => void;
  onOpenFreeChest: (id: FreeUnlockId) => void;
  onOpenSurpriseChest: () => void;
  onGoDailyFocus: () => void;
  onGoAtividades: () => void;
  onGoReview: () => void;
  onGoVidaQuadrinhos: () => void;
  homeCardIds: HomeCardId[];
  pinnedPanelId: HomeCardId;
  painelAcoes: { onOpenArea: (panelId: HomeCardId) => void; onOpenBreathing: () => void; onOpenGoal: (goalId: string) => void; onToggleHabit: (id: string) => void; onToggleTask: (cardId: string) => void; onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void; onCheer: (friendId: string) => void; cumprimentoListMode: boolean; onSetCumprimentoListMode: (list: boolean) => void; focusTodayCount: number; focusTodayMinutes: number; focusMonthCount: number; focusMonthMinutes: number; focusRunning: boolean; focusPaused: boolean; focusRemainingSec: number; };
  painelOrder: HomeBlockId[];
}

export function HojeTela({ blocks, simpleMode, editing, state, latestUpdates, movedTopics, movedListings, onToggleCollapsed, dragId, blockEls, dragDy, moved, startDrag, dragRef, updateDragPosition, endDrag, moveBlock, setPainel, painel, setEditing, announce, effectivePainel, onReorder, diaOrder, footerShortcuts, footerShortcutActions, onGoSettings, onPatchSettings, onOpenFreeChest, onOpenSurpriseChest, onGoDailyFocus, onGoAtividades, onGoReview, onGoVidaQuadrinhos, homeCardIds, pinnedPanelId, painelAcoes, painelOrder }: HojeTelaProps) {
  /* lista de blocos de um painel, com recolher/expandir e,
     no Dia de hoje do Completo, o modo Reorganizar (alça e
     setas) — a mesma lista serve aos dois painéis */
  const renderBlocks = (list: HomeBlockId[]) => (
      <div className="mt-3 space-y-3">
        {list.map((id, index) => {
          const content = blocks[id];
          if (!content) return null;
          if (simpleMode) {
            /* o botãozinho de exibição mora dentro do bloco,
               logo acima da lista dele — não mais sobreposto
               no canto do cabeçalho (decisão de 19/12/2026) */
            return <div key={id}>{content}</div>;
          }
          if (!editing) {
            /* blocos recolhíveis pela pessoa: a chama fica sempre
               aberta; hábitos e tarefas começam expandidos e um
               toque recolhe ou expande cada um, com a escolha
               salva */
            const collapsed = (state.homeCollapsed ?? []).includes(id);
            /* sem botão de retrair tudo acima do Reordenar
               (20/12/2026): o bloco dos Painéis não recolhe —
               cada painel minimiza só ele, na barrinha dele */
            if (id === "corrente" || id === "cartoes")
              return <div key={id}>{content}</div>;
            if (
              collapsed &&
              (id === "conquistas" || id === "comunidades" || id === "marketplace")
            ) {
              /* resumo reduzido de cada bloco recolhido: três
                 linhas do que está movimentando ali dentro */
              const summaryRows: ReactNode =
                id === "conquistas" ? (
                  latestUpdates.length > 0 ? (
                    <ul
                      className="mt-1 divide-y divide-[var(--border)]"
                      aria-label="Três últimas atualizações de quem já fez hoje"
                    >
                      {latestUpdates.map((f) => (
                        <li
                          key={f.id}
                          className="flex min-w-0 items-center gap-2.5 py-2"
                        >
                          <Avatar
                            initials={f.initials}
                            color={f.color}
                            size={30}
                          />
                          <span className="min-w-0 flex-1 text-sm leading-snug">
                            <span className="line-clamp-2">
                              <span className="font-bold text-[var(--text)]">
                                {f.name.split(" ")[0]}
                              </span>{" "}
                              <span className="font-semibold text-[var(--orange)]">
                                {f.action}
                              </span>
                            </span>
                          </span>
                          {f.whenLabel && (
                            <span className="shrink-0 text-xs text-[var(--dim)]">
                              {f.whenLabel}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="pb-1 pt-1 text-sm text-[var(--dim)]">
                      Ninguém fez ainda hoje. Toque para abrir.
                    </p>
                  )
                ) : id === "comunidades" ? (
                  movedTopics.length > 0 ? (
                    <ul
                      className="mt-1 divide-y divide-[var(--border)]"
                      aria-label="Tópicos movimentando nas comunidades"
                    >
                      {movedTopics.map(({ community, topic }) => (
                        <li
                          key={`${community.id}-${topic.id}`}
                          className="flex min-w-0 items-center gap-2.5 py-2"
                        >
                          <CommunityTile community={community} size={30} />
                          <span className="min-w-0 flex-1 text-sm leading-snug">
                            <span className="line-clamp-2 font-bold text-[var(--text)]">
                              {topic.title}
                            </span>
                            {/* comunidade e comentários em linha
                                própria: nunca cortados no celular */}
                            <span className="mt-0.5 block text-xs text-[var(--dim)]">
                              {community.name} · {topic.comments.length}{" "}
                              {topic.comments.length === 1
                                ? "comentário"
                                : "comentários"}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="pb-1 pt-1 text-sm text-[var(--dim)]">
                      Nenhum tópico movimentando ainda. Toque para abrir.
                    </p>
                  )
                ) : movedListings.length > 0 ? (
                  <ul
                    className="mt-1 divide-y divide-[var(--border)]"
                    aria-label="Anúncios fresquinhos no Marketplace"
                  >
                    {movedListings.map((listing) => {
                      const kindInfo = marketplaceKindInfo(listing.kind);
                      const KindIcon = kindInfo.tagStyle.icon;
                      return (
                        <li
                          key={listing.id}
                          className="flex min-w-0 items-center gap-2.5 py-2"
                        >
                          <span
                            aria-hidden
                            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-xl"
                            style={{
                              background: kindInfo.tagStyle.soft,
                              color: kindInfo.tagStyle.color,
                            }}
                          >
                            <KindIcon size={16} />
                          </span>
                          <span className="min-w-0 flex-1 text-sm leading-snug">
                            <span className="line-clamp-2 font-bold text-[var(--text)]">
                              {listing.title}
                            </span>
                            {/* tipo, categoria e preço em linha
                                própria: o preço nunca some cortado */}
                            <span className="mt-0.5 block text-xs text-[var(--dim)]">
                              {kindInfo.label} · {listing.category}
                              {listing.priceLabel ? (
                                <>
                                  {" · "}
                                  <span className="font-extrabold text-[var(--orange)]">
                                    {listing.priceLabel}
                                  </span>
                                </>
                              ) : null}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="pb-1 pt-1 text-sm text-[var(--dim)]">
                    Nenhum anúncio movimentando ainda. Toque para abrir.
                  </p>
                );
              /* nome do bloco recolhido na cor dele, igual ao
                 expandido: amarelo no Quem já fez hoje, verde no
                 Movimento nas comunidades e laranja no
                 Marketplace. Tocar em qualquer parte do cartão
                 recolhido — no nome do bloco, num nome do resumo
                 ou onde for — expande, não só na setinha */
              const summaryColor =
                id === "conquistas"
                  ? "#ffc21c"
                  : id === "comunidades"
                    ? "#2fe08c"
                    : "#ff9a1f";
              const summarySoft =
                id === "conquistas"
                  ? "#33270a"
                  : id === "comunidades"
                    ? "#06301f"
                    : "#331d08";
              return (
                <section
                  key={id}
                  aria-label={`${HOME_BLOCK_LABELS[id]} recolhido, com o resumo`}
                  onClick={(event) => preserveScrollDuring(() => onToggleCollapsed(id), event.currentTarget)}
                  className="cursor-pointer rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                >
                  <button
                    type="button"
                    aria-expanded={false}
                    aria-label={`Expandir o bloco ${HOME_BLOCK_LABELS[id]} da tela Hoje`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCollapsed(id);
                    }}
                    className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
                  >
                    <span
                      className="min-w-0 text-base font-bold"
                      style={{ color: summaryColor }}
                    >
                      {HOME_BLOCK_LABELS[id]}
                    </span>
                    <span
                      aria-hidden
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                      style={{ background: summarySoft, color: summaryColor }}
                    >
                      <ChevronDown size={18} aria-hidden />
                    </span>
                  </button>
                  {summaryRows}
                </section>
              );
            }
            if (collapsed) {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={(event) => preserveScrollDuring(() => onToggleCollapsed(id), event.currentTarget)}
                  aria-expanded={false}
                  aria-label={`Expandir o bloco ${HOME_BLOCK_LABELS[id]} da tela Hoje`}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left"
                >
                  <span className="min-w-0 text-base font-bold">{HOME_BLOCK_LABELS[id]}</span>
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)]"
                  >
                    <ChevronDown size={18} aria-hidden />
                  </span>
                </button>
              );
            }
            /* recolher dentro do cartão, na ponta superior
               direita: sem faixa vazia acima do bloco e sem
               empurrar os cartões para longe um do outro. Os
               cabeçalhos dos blocos guardam respiro no canto
               para a setinha nunca cobrir botão nenhum */
            return (
              <div key={id} className="relative">
                {/* só o recolher fica no canto: o botãozinho de
                    exibição mora dentro do bloco, logo acima da
                    lista de hábitos/tarefas (19/12/2026) */}
                <button
                  type="button"
                  onClick={(event) => preserveScrollDuring(() => onToggleCollapsed(id), event.currentTarget)}
                  aria-expanded={true}
                  aria-label={`Recolher o bloco ${HOME_BLOCK_LABELS[id]} da tela Hoje`}
                  className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] ring-1 ring-[var(--border)]"
                  >
                    <ChevronUp size={18} aria-hidden />
                  </span>
                </button>
                {content}
              </div>
            );
          }
          const label = HOME_BLOCK_LABELS[id];
          const isDragging = dragId === id;
          const pinned = PINNED_HOME_BLOCKS.includes(id);
          return (
            <div
              key={id}
              ref={(el) => {
                if (el) blockEls.current.set(id, el);
                else blockEls.current.delete(id);
              }}
              style={
                isDragging
                  ? { transform: `translateY(${dragDy}px)`, zIndex: 30 }
                  : undefined
              }
              className={`relative rounded-[28px] border-2 p-2.5 transition-colors ${
                isDragging
                  ? "border-solid border-[var(--accent)] bg-[var(--surface)] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                  : moved === id
                    ? "border-dashed border-[var(--accent)] bg-[var(--accent-soft)]/40"
                    : "border-dashed border-[var(--accent)]/45"
              }`}
            >
              <div className="flex items-center gap-1.5 px-1 pb-2.5 pt-1">
                {pinned ? (
                  <>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)]" aria-hidden>
                      <Lock size={18} />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-bold">{label}</span>
                    <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]">
                      fixo no topo
                    </span>
                  </>
                ) : (
                  <>
                <button
                  type="button"
                  aria-label={`Arrastar bloco ${label}. Segure e arraste para mudar a posição, ou use as setas.`}
                  onPointerDown={(e) => startDrag(id, e)}
                  onPointerMove={(e) => {
                    if (dragRef.current?.pointerId === e.pointerId) {
                      updateDragPosition(e.clientY);
                    }
                  }}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onContextMenu={(e) => e.preventDefault()}
                  className={`flex h-11 w-11 shrink-0 touch-none select-none items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] ${
                    isDragging ? "cursor-grabbing" : "cursor-grab"
                  }`}
                >
                  <GripVertical size={22} aria-hidden />
                </button>
                <span className="min-w-0 flex-1 truncate text-base font-bold">{label}</span>
                <span className="shrink-0 text-xs font-medium text-[var(--dim)]">
                  {index + 1} de {list.length}
                </span>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={(event) => preserveScrollDuring(() => moveBlock(id, -1), event.currentTarget)}
                  aria-label={`Mover bloco ${label} para cima`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-25"
                >
                  <ChevronUp size={26} strokeWidth={2.6} aria-hidden />
                </button>
                <button
                  type="button"
                  disabled={index === list.length - 1}
                  onClick={(event) => preserveScrollDuring(() => moveBlock(id, 1), event.currentTarget)}
                  aria-label={`Mover bloco ${label} para baixo`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-25"
                >
                  <ChevronDown size={26} strokeWidth={2.6} aria-hidden />
                </button>
                  </>
                )}
              </div>
              {/* no modo Editar o bloco não responde a toques: só alça e setas */}
              <div inert>{content}</div>
            </div>
          );
        })}
      </div>
  );

  return (
    <main aria-label="Hoje" className="anim-rise">
      {/* dois painéis da Hoje (20/12/2026): Dia de hoje para
          fazer — chama compacta, hábitos, tarefas e atalhos;
          Painel interativo, local das informações interativas
          em tempo real — só painéis. A entrada do Painel é
          bem mais fina e discreta que a do Dia de hoje:
          estreita, baixinha e apagada até ser tocada. No
          grátis/Simples o alternador aparece igual ao do
          Completo (pedido do Maurício em 20/12/2026, à
          noite): Dia de hoje um pouco maior e selecionado, e
          Painel interativo menor, bloqueado com cadeado e
          escrito Bloqueado; tocar abre a prévia interativa, sem entrar — os painéis
          continuam só no Completo e os baús ficam abaixo dos
          atalhos */}
      {simpleMode ? (
        <div
          className="mt-1 grid w-full grid-cols-[1.65fr_1fr] items-center gap-1 rounded-full border border-[var(--border)]/50 bg-[var(--surface)]/50 p-[2px]"
          role="group"
          aria-label="Painéis da Hoje: Dia de hoje selecionado e Painel interativo bloqueado no Modo Simples"
        >
          <button
            type="button"
            aria-pressed={true}
            aria-label="Dia de hoje: chama, ranking, tempo de vida, hábitos, tarefas e atalhos, para fazer. Você já está nele."
            onClick={(event) =>
              preserveScrollDuring(() => setPainel("dia"), event.currentTarget)
            }
            className="flex h-[36px] min-h-0 items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(92deg,rgba(0,220,130,0.30),rgba(0,201,167,0.14))] px-2 text-sm font-extrabold text-[var(--green)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] ring-1 ring-[#00a86b]/70 transition-colors"
          >
            <ListChecks size={16} aria-hidden />
            Dia de hoje
          </button>
          {/* Painel interativo é da versão paga: no Simples
              fica menor, igual ao do Completo, bloqueado com
              cadeado e escrito Bloqueado, sem sumir e sem
              clique para usar */}
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("painel")}
            aria-label="Painel interativo bloqueado: os painéis da tela inicial são somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área."
            className="flex min-h-[32px] select-none flex-col items-center justify-center gap-0.5 self-center rounded-full bg-[var(--gold-soft)]/25 px-1 py-1 text-xs font-semibold leading-tight text-[var(--dim)]/70 ring-1 ring-[var(--gold)]/30"
          >
            <span className="flex items-center gap-1 whitespace-nowrap">
              <LayoutGrid size={12} aria-hidden className="shrink-0 text-[var(--gold)] opacity-45" />
              Painel interativo
            </span>
            <span className="flex items-center gap-1 text-2xs font-extrabold leading-tight text-[var(--gold)]">
              <Lock size={12} strokeWidth={2.8} aria-hidden className="shrink-0" />
              Bloqueado
            </span>
          </button>
        </div>
      ) : (
      <div
        className="mt-1 grid w-full grid-cols-[1.65fr_1fr] items-center gap-1 rounded-full border border-[var(--border)]/50 bg-[var(--surface)]/50 p-[2px]"
        role="group"
        aria-label="Painéis da Hoje: Dia de hoje ou Painel interativo"
      >
        <button
          type="button"
          aria-pressed={painel === "dia"}
          aria-label="Dia de hoje: chama, ranking, tempo de vida, hábitos, tarefas e atalhos, para fazer"
          onClick={(event) =>
            preserveScrollDuring(() => setPainel("dia"), event.currentTarget)
          }
          className={`flex h-[30px] min-h-0 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-extrabold transition-colors ${
            painel === "dia"
              ? "bg-[linear-gradient(92deg,rgba(0,220,130,0.30),rgba(0,201,167,0.14))] text-[var(--green)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] ring-1 ring-[#00a86b]/70"
              : "text-[var(--dim)]"
          }`}
        >
          <ListChecks size={16} aria-hidden />
          Dia de hoje
        </button>
        <button
          type="button"
          aria-pressed={painel === "painel"}
          aria-label="Painel interativo: cartões interativos da tela inicial"
          onClick={(event) =>
            preserveScrollDuring(() => {
              setPainel("painel");
              setEditing(false);
            }, event.currentTarget)
          }
          className={`relative flex h-[26px] min-h-0 items-center justify-center gap-1 self-center rounded-full px-1 text-xs font-semibold transition-colors ${
            painel === "painel"
              ? "bg-[var(--gold-soft)]/80 text-[var(--gold)] ring-1 ring-[var(--gold)]/35"
              : "text-[var(--dim)]/70"
          }`}
        >
          <LayoutGrid size={12} aria-hidden />
          Painel interativo
        </button>
      </div>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
      {effectivePainel === "dia" ? (
        <>
          {blocks.corrente}
      {/* reorganizar a tela inicial: cada seção é um bloco
          movimentável. O botão fica em cima, numa faixinha fina,
          para o primeiro cartão nascer perto do topo, sem uma
          linha alta empurrando os blocos para baixo (pedido do
          Maurício em 18/12/2026) */}
      {simpleMode ? null : editing ? (
        <div className="sticky top-2 z-40 mt-1.5 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>Organize sua tela inicial</p>
              <p className="text-sm text-[var(--dim)]">
                No Dia de hoje, a chama compacta fica fixa em cima e os atalhos, fixos embaixo. Hábitos e tarefas você arrasta pela alça ou move com as setas para trocar a ordem deles. Os cartões moram no Painel interativo.
              </p>
            </div>
            <button
              type="button"
              onClick={(event) => preserveScrollDuring(() => setEditing(false), event.currentTarget)}
              aria-label="Pronto, terminar de organizar os blocos"
              className="btn-primary shrink-0 rounded-full px-5 py-3 text-base font-extrabold"
            >
              Pronto
            </button>
          </div>
          <button
            type="button"
            onClick={() => onReorder([...DEFAULT_HOME_ORDER])}
            className="mt-1 min-h-11 px-1 text-sm text-[var(--dim)] underline underline-offset-4"
          >
            Voltar à ordem original
          </button>
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-end">
          <button
            type="button"
            onClick={(event) => preserveScrollDuring(() => setEditing(true), event.currentTarget)}
            aria-label="Reorganizar blocos do Dia de hoje: arrastar ou mover com as setas para trocar a ordem de hábitos e tarefas"
            className="flex h-9 min-h-0 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 text-sm font-medium text-[var(--dim)]"
          >
            <ArrowUpDown size={14} aria-hidden /> Reorganizar blocos
          </button>
        </div>
      )}

          {renderBlocks(diaOrder)}

      {/* atalhos no Dia de hoje, embaixo de hábitos e tarefas
          (decisão de 20/12/2026: atalhos ficam na tela de
          fazer, não no Painel interativo), nos dois modos:
          quadradinhos, cada um na sua cor, tocando leva à
          área. No Simples são só 8: 4 liberados e 4
          bloqueados escritos Bloqueado com cadeado
          (Marketplace, Afiliados, Ranking e Desafios). No
          Reorganizar (Completo) eles ficam parados embaixo,
          sem responder a toque, para a pessoa ver que não
          mudam de lugar */}
      <section aria-label="Atalhos" className="mt-3" inert={editing || undefined}>
          <div className="flex items-center justify-between">
            <h2
              className="flex min-h-11 items-center text-lg font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Atalhos
            </h2>
          </div>
          <nav
            aria-label={`Atalhos: ${footerShortcuts
              .map((id) => HOME_SHORTCUT_OPTIONS.find((o) => o.id === id)?.label ?? id)
              .join(", ")}${simpleMode ? `; bloqueados no Modo Simples: ${SIMPLE_HOME_BLOCKED_SHORTCUTS.map((id) => HOME_SHORTCUT_OPTIONS.find((o) => o.id === id)?.label ?? id).join(", ")}` : ""}`}
            className="mt-1 grid grid-cols-4 gap-2.5"
          >
            {footerShortcuts.map((id) => {
              const option = HOME_SHORTCUT_OPTIONS.find((o) => o.id === id);
              if (!option) return null;
              const ShortcutIcon = option.icon;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={footerShortcutActions[id]}
                  aria-label={`Atalho: abrir ${option.label}`}
                  className="flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-3xl px-1.5 py-2 text-center text-xs font-bold leading-tight ring-1"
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
            {/* os 4 atalhos bloqueados do Simples (20/12/2026,
                à noite): Marketplace, Afiliados, Ranking e
                Desafios, escritos Bloqueado de verdade, bem
                visível, com cadeado, ícone clarinho e sem
                clicar — fechando os 8 atalhos do Simples */}
            {simpleMode &&
              SIMPLE_HOME_BLOCKED_SHORTCUTS.filter(
                (id) => !footerShortcuts.includes(id),
              ).map((id) => {
                const option = HOME_SHORTCUT_OPTIONS.find((o) => o.id === id);
                if (!option) return null;
                const ShortcutIcon = option.icon;
                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() =>
                      abrirPreviaBloqueada(
                        option.id === "ranking"
                          ? "ranking"
                          : option.id === "marketplace"
                            ? "marketplace"
                            : option.id === "desafios"
                              ? "desafios"
                              : "afiliados",
                      )
                    }
                    aria-label={`${option.label} bloqueado: somente na versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área.`}
                    className="flex min-h-[76px] min-w-0 select-none flex-col items-center justify-center gap-1 rounded-3xl px-1.5 py-2 text-center text-xs font-bold leading-tight ring-1 ring-[var(--gold)]/30"
                    style={{ background: "rgba(51,39,10,0.35)", color: "var(--dim)" }}
                  >
                    <ShortcutIcon size={22} aria-hidden className="opacity-45" style={{ color: option.color }} />
                    <span className="min-w-0 text-2xs">{option.label}</span>
                    <span className="flex items-center gap-1 text-2xs font-extrabold leading-tight text-[var(--gold)]">
                      <Lock size={12} strokeWidth={2.8} aria-hidden className="shrink-0" />
                      Bloqueado
                    </span>
                  </button>
                );
              })}
        </nav>
        {/* opção escrita embaixo dos atalhos (20/12/2026):
            "Personalizar atalhos" por extenso, abrindo a
            Personalização já rolada na seção dos atalhos —
            inclusive para pôr Afiliados como atalho */}
        <button
          type="button"
          onClick={() => onGoSettings("atalhos")}
          aria-label="Personalizar atalhos: escolher quais áreas ficam nos atalhos embaixo dos blocos, na Personalização"
          className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-3 text-base font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <SlidersHorizontal size={16} aria-hidden /> Personalizar atalhos
          <ChevronRight size={16} aria-hidden />
        </button>
      </section>
      {simpleMode && (
        <FreeChestCard
          state={state}
          onOpenChest={onOpenFreeChest}
          onOpenSurpriseChest={onOpenSurpriseChest}
          onGoDailyFocus={onGoDailyFocus}
          onGoAtividades={onGoAtividades}
          onGoReview={onGoReview}
          onGoVida={onGoVidaQuadrinhos}
        />
      )}

        </>
      ) : (
        <>
          {/* bloco inicial do Painel interativo (20/12/2026,
              depois): explicação simples em cima, sem entrar em
              detalhes de fixado/minimizar (isso mora no Saiba
              mais), e o painel fixado integrado logo abaixo
              dela, como um bloco só e sempre aberto — de partida
              o Cumprimento de hábitos, trocável na
              Personalização. Os outros painéis ficam minimizados
              embaixo deste bloco */}
          <div
            className="relative mt-2 overflow-hidden rounded-[28px] border border-[var(--gold)]/35 px-4 pb-4 pt-3.5 shadow-[0_18px_46px_rgba(255,170,20,0.14)]"
            style={{
              background:
                "radial-gradient(300px 190px at 8% 0%, rgba(255,170,20,0.30), transparent 70%), radial-gradient(300px 200px at 100% 100%, rgba(0,220,130,0.22), transparent 70%), linear-gradient(155deg, var(--surface-2) 0%, var(--surface) 58%, var(--bg) 100%)",
            }}
          >
            <span
              aria-hidden
              className="anim-panel-drift pointer-events-none absolute -left-10 -top-14 h-40 w-40 rounded-full bg-[#ffb02e]/25 blur-3xl"
            />
            <span
              aria-hidden
              className="anim-panel-drift pointer-events-none absolute -bottom-16 -right-8 h-44 w-44 rounded-full bg-[#00dc82]/20 blur-3xl"
              style={{ animationDelay: "-4.5s" }}
            />
            <div className="relative">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-[var(--surface)]/75 px-2.5 py-1 text-2xs font-extrabold uppercase tracking-wide text-[var(--gold)] ring-1 ring-[var(--gold)]/45">
                  <span aria-hidden className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--gold-fill)] opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--gold-fill)]" />
                  </span>
                  Ao vivo
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium capitalize text-[var(--dim)]">
                  {new Date(`${state.simDate}T12:00:00`).toLocaleDateString(
                    "pt-BR",
                    { weekday: "short", day: "numeric", month: "short" },
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface)]/75 px-2.5 py-1 text-2xs font-extrabold text-[var(--accent)] ring-1 ring-[var(--accent)]/40">
                  <LayoutGrid size={12} aria-hidden /> {homeCardIds.length} painéis
                </span>
              </div>
              <h2
                className="mt-3 text-2xl font-extrabold leading-tight text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Seu ritmo,{" "}
                <span className="bg-gradient-to-r from-[var(--gold)] to-[var(--accent)] bg-clip-text text-transparent">
                  ao vivo
                </span>
                {myFirstName(state) ? `, ${myFirstName(state)}` : ""}
              </h2>
              <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
                Aqui ficam os seus <strong className="text-[var(--text)]">Painéis</strong>:
                cada um resume uma parte da sua vida em tempo real,
                com os números de verdade. O primeiro já vem aberto,
                aqui embaixo; os outros ficam embaixo dele, só com a
                informação mais importante.
              </p>
              <AreaTutorialButton
                tutorial={TUTORIAL_PAINEL}
                variant="chip"
                label="Saiba mais sobre os Painéis"
                ariaLabel="Saiba mais sobre o Painel interativo: painel fixado no início, painéis minimizados, reordenar e trocar o fixado na Personalização. Abrir."
              />
              {/* painel fixado, integrado à explicação: sem
                  cartão próprio, fluido no mesmo bloco */}
              <div className="mt-4 border-t border-[var(--border)]/60 pt-4">
                <PainelDetalhado
                  id={pinnedPanelId}
                  state={state}
                  acoes={painelAcoes}
                  integrado
                />
              </div>
            </div>
          </div>
          <div className="mt-3">
            {renderBlocks(painelOrder)}
          </div>
          {/* Personalizar no fim do Painel (20/12/2026): leva
              direto à seção Painéis da tela inicial da
              Personalização, para ativar/desativar e reordenar */}
          <button
            type="button"
            onClick={() => onGoSettings("cartoes")}
            aria-label="Personalizar painéis: abrir a Personalização nos Painéis da tela inicial, para trocar o painel fixado no início, ativar ou desativar painéis e reordenar"
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-[24px] border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left"
          >
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]"
            >
              <SlidersHorizontal size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-snug">
                Personalizar painéis
              </span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                Trocar o painel fixado no início, ativar ou desativar,
                escolher como cada um começa e reordenar — na Personalização.
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        </>
      )}

      {editing && effectivePainel === "dia" && (
        <p className="mt-4 text-center text-sm text-[var(--dim)]">
          Quando terminar, toque em Pronto. A ordem fica salva e os blocos voltam a funcionar normalmente.
        </p>
      )}

      {/* botãozinho de liga e desliga do modo minimalista
          (20/12/2026, à noite): depois dos atalhos, no
          finalzinho da Hoje — saiu da Personalização e do
          atalho no Eu. Ao ativar, aparece ali mesmo o
          botãozinho Competição e ranking para desligar
          também, sem pergunta */}
      <MinimalistaHoje
        settings={state.settings}
        onPatchSettings={onPatchSettings}
      />
    </main>
  );
}
