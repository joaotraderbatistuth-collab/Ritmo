/* Hoje → bloco dos painéis de baixo do Painel interativo: minimizado mostra a informação importante, tocar expande o detalhe completo, com reordenar pelas barrinhas. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import type { SimState } from "./estado";
import { HOME_CARD_OPTIONS, type HomeCardId } from "./hoje-catalogo";
import { PainelDetalhado } from "./paineis-detalhados";
import { preserveScrollDuring } from "./rolagem";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export interface BlocoCartoesHojeProps {
  otherHomeCardIds: HomeCardId[];
  onMinimizeAllPanels: () => void;
  reorganizingWidgets: boolean;
  setReorganizingWidgets: Dispatch<SetStateAction<boolean>>;
  state: SimState;
  onToggleHomeCardExpanded: (id: HomeCardId) => void;
  homeCardSummaries: Partial<Record<HomeCardId, string>>;
  painelAcoes: { onOpenArea: (panelId: HomeCardId) => void; onOpenBreathing: () => void; onOpenGoal: (goalId: string) => void; onToggleHabit: (id: string) => void; onToggleTask: (cardId: string) => void; onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void; onCheer: (friendId: string) => void; cumprimentoListMode: boolean; onSetCumprimentoListMode: (list: boolean) => void; focusTodayCount: number; focusTodayMinutes: number; focusMonthCount: number; focusMonthMinutes: number; focusRunning: boolean; focusPaused: boolean; focusRemainingSec: number; };
  homeCardNodes: Record<HomeCardId, ReactNode>;
  onMoveHomeCard: (from: number, to: number) => void;
}

export function BlocoCartoesHoje({ otherHomeCardIds, onMinimizeAllPanels, reorganizingWidgets, setReorganizingWidgets, state, onToggleHomeCardExpanded, homeCardSummaries, painelAcoes, homeCardNodes, onMoveHomeCard }: BlocoCartoesHojeProps) {
  return (
  otherHomeCardIds.length === 0 ? null : (
      <section aria-label="Outros painéis do Painel interativo, minimizados embaixo do bloco inicial">
        {/* cabeçalho e botões soltos acima dos painéis de
            baixo, sem cartão-mãe conectando */}
        <div className="px-1">
          <span className="min-w-0">
            <h3
              className="text-lg font-extrabold leading-tight text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Painéis
            </h3>
            <span className="block text-sm leading-tight text-[var(--dim)]">
              {otherHomeCardIds.length} embaixo · toque numa barrinha para abrir o detalhe
            </span>
          </span>
          <span className="mt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Minimizar todos os painéis de baixo do Painel interativo de uma vez"
            onClick={(event) => preserveScrollDuring(() => onMinimizeAllPanels(), event.currentTarget)}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)]/60 px-3.5 text-sm font-extrabold text-[var(--dim)]"
          >
            <ChevronUp size={16} aria-hidden /> Minimizar todos
          </button>
          <button
            type="button"
            aria-pressed={reorganizingWidgets}
            aria-label={
              reorganizingWidgets
                ? "Pronto, terminar de reordenar os painéis do Painel interativo"
                : "Reordenar os painéis do Painel interativo: cada painéizinho ganha setas para trocar de lugar"
            }
            onClick={(event) => preserveScrollDuring(() => setReorganizingWidgets((v) => !v), event.currentTarget)}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold ${
              reorganizingWidgets
                ? "btn-primary"
                : "border border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--dim)]"
            }`}
          >
            <ArrowUpDown size={16} aria-hidden />
            {reorganizingWidgets ? "Pronto" : "Reordenar"}
          </button>
          </span>
        </div>
        {reorganizingWidgets && (
          <p className="mt-2 text-sm leading-tight text-[var(--dim)]">
            Use as setas de cada painel para mover para cima ou para
            baixo. O painel do início fica fixado junto da explicação
            e não move — trocar ele é na Personalização. A ordem fica
            salva — e também dá para reordenar na Personalização.
          </p>
        )}
        <div
          role="group"
          aria-label={`Painéis de baixo do Painel interativo: ${otherHomeCardIds
            .map((id) => HOME_CARD_OPTIONS.find((o) => o.id === id)?.label ?? id)
            .join(", ")}. Toque numa barrinha para abrir o detalhe do painel.`}
          className="mt-3.5 grid grid-cols-2 items-start gap-2.5"
        >
          {otherHomeCardIds.map((id, otherSlot) => {
            /* posição na lista inteira: o fixado é o primeiro,
               então os de baixo começam na segunda posição */
            const slot = otherSlot + 1;
            const option = HOME_CARD_OPTIONS.find((o) => o.id === id);
            const label = option?.label ?? id;
            const minimized = !(state.settings.homeCardsExpanded ?? []).includes(id);
            return (
              <div
                key={id}
                className={`anim-rise relative min-w-0 [&>button]:w-full [&>button]:transition-transform [&>button]:active:scale-[0.97] col-span-2`}
                style={{ animationDelay: `${slot * 45}ms` }}
              >
                {minimized ? (
                  <button
                    type="button"
                    onClick={(event) => preserveScrollDuring(() => onToggleHomeCardExpanded(id), event.currentTarget)}
                    aria-expanded={false}
                    aria-label={`${label}: ${homeCardSummaries[id] ?? option?.hint ?? ""}. Painel minimizado; toque para expandir o painel completo.`}
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-left"
                  >
                    {option && (
                      <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)]">
                        <option.icon size={16} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold leading-tight text-[var(--text)]">
                        {label}
                      </span>
                      <span className="block text-sm leading-tight text-[var(--dim)]">
                        {homeCardSummaries[id] ?? option?.hint}
                      </span>
                    </span>
                    <ChevronDown size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                  </button>
                ) : (
                  <>
                    {option ? (
                      <PainelDetalhado
                        id={id}
                        state={state}
                        acoes={painelAcoes}
                      />
                    ) : (
                      homeCardNodes[id]
                    )}
                    <button
                      type="button"
                      onClick={(event) => preserveScrollDuring(() => onToggleHomeCardExpanded(id), event.currentTarget)}
                      aria-expanded={true}
                      aria-label={`Minimizar o painel ${label}: volta para a barrinha com a informação importante`}
                      className="absolute right-1 top-1 z-10 flex h-11 !w-11 items-center justify-center rounded-full text-[var(--dim)]"
                    >
                      <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full bg-black/35 ring-1 ring-white/15">
                        <ChevronUp size={16} />
                      </span>
                    </button>
                  </>
                )}
                {reorganizingWidgets && (
                    <span className="absolute inset-x-0 -bottom-1.5 z-10 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={otherSlot === 0}
                        aria-label={`Mover o painel ${label} para cima, posição ${otherSlot} de ${otherHomeCardIds.length} entre os painéis de baixo`}
                        onClick={(event) => preserveScrollDuring(() => onMoveHomeCard(slot, slot - 1), event.currentTarget)}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/25 backdrop-blur disabled:opacity-30"
                      >
                        <ChevronUp size={20} aria-hidden />
                      </button>
                      <span aria-hidden className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-xs font-extrabold text-[var(--on-accent)]">
                        {otherSlot + 1}
                      </span>
                      <button
                        type="button"
                        disabled={otherSlot === otherHomeCardIds.length - 1}
                        aria-label={`Mover o painel ${label} para baixo, posição ${otherSlot + 2} de ${otherHomeCardIds.length} entre os painéis de baixo`}
                        onClick={(event) => preserveScrollDuring(() => onMoveHomeCard(slot, slot + 1), event.currentTarget)}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/25 backdrop-blur disabled:opacity-30"
                      >
                        <ChevronDown size={20} aria-hidden />
                      </button>
                    </span>
                  )}
              </div>
            );
          })}
        </div>
      </section>
    )
  );
}
