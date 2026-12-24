/* Ferramentas → Quadros (lista): um quadro para cada coisa da vida, criar quadro e abrir o quadro escolhido. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; estado local continua em Ferramentas e chega por props. No aplicativo real, lê boards/board_stages/board_cards (areas/quadros-regras.tsx). */
import { revealCreateForm } from "./atalhos-criacao";
import { BackPill, BotaoAdicionarTopo, TabHero } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import type { AreaViewMode, ListViewArea, SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { MinimalRow, ViewModeToggle } from "./lista-minimalista";
import type { ToolView } from "./navegacao-e-voz";
import { boardStages } from "./quadros-regras";
import { TUTORIAL_QUADROS } from "./tutoriais";
import { Check, ChevronRight, Flag, LayoutGrid, Plus, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface FerramentasQuadrosProps {
  setView: (v: ToolView) => void;
  newBoardOpen: boolean;
  setNewBoardOpen: Dispatch<SetStateAction<boolean>>;
  boardsListMode: boolean;
  setAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  boardNotice: string | null;
  setBoardNotice: Dispatch<SetStateAction<string | null>>;
  state: SimState;
  setBoardId: (id: string | null) => void;
  setConfirmDeleteBoard: Dispatch<SetStateAction<boolean>>;
  setAddingStage: Dispatch<SetStateAction<boolean>>;
  closeStageForms: () => void;
  setBoardLabels: (boardId: string, selected: string[], allLabels: string[]) => void;
  boardName: string;
  setBoardName: Dispatch<SetStateAction<string>>;
  boardAllLabels: string[];
  boardLabels: string[];
  setBoardLabelsDraft: Dispatch<SetStateAction<string[]>>;
  setBoardAllLabels: Dispatch<SetStateAction<string[]>>;
  boardError: string;
  createBoard: () => void;
}

export function FerramentasQuadros({ setView, newBoardOpen, setNewBoardOpen, boardsListMode, setAreaView, boardNotice, setBoardNotice, state, setBoardId, setConfirmDeleteBoard, setAddingStage, closeStageForms, setBoardLabels, boardName, setBoardName, boardAllLabels, boardLabels, setBoardLabelsDraft, setBoardAllLabels, boardError, createBoard }: FerramentasQuadrosProps) {
    return (
      <main className="anim-rise pt-3">
        <BackPill onBack={() => setView("menu")} />
        <div className="mt-3">
          <TabHero
            why={POR_QUE_FAZER.quadros}
            tutorial={TUTORIAL_QUADROS}
            icon={LayoutGrid}
            leftIcon={Flag}
            title="Quadros"
            subtitle={
              <>
                <span className="block">
                  Você pode criar{" "}
                  <span className="font-bold text-[var(--text)]">
                    um quadro para cada coisa da sua vida
                  </span>{" "}
                  — trabalho, estudos, viagem, a casa. Dentro de cada um, os
                  cartões andam de{" "}
                  <span className="font-bold text-[var(--text)]">etapa</span>{" "}
                  conforme a coisa anda: A fazer, Fazendo, Feito e as etapas
                  que você criar, com nome e cor próprios.
                </span>
                <span className="mt-1 block">
                  Quadros e matriz são interligados: todo cartão já entra na
                  matriz na prioridade dele, e concluir num lugar conclui nos
                  dois.
                </span>
              </>
            }
          >
          </TabHero>
        </div>
        {!newBoardOpen && (
          <BotaoAdicionarTopo
            label="Adicionar quadro"
            ariaLabel="Adicionar quadro: vai direto ao formulário de novo quadro"
            onClick={() => {
              setNewBoardOpen(true);
              revealCreateForm("criar-quadro", "novo-quadro");
            }}
          />
        )}
        <div className="mt-1 flex justify-end">
          <ViewModeToggle
            listMode={boardsListMode}
            label="os Quadros"
              detail="só o iconezinho e o nome de cada quadro; dentro do quadro, iconezinho e nome de cada cartão, a bolinha de check sozinha à direita — só ela marca — e as setinhas de voltar e avançar embaixo do nome, longe dela"
              onToggle={() =>
                setAreaView("quadros", boardsListMode ? "cartao" : "lista")
              }
            />
          </div>
        {boardNotice && (
          <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
            <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            <p className="min-w-0 flex-1 text-base leading-snug">{boardNotice}</p>
            <button
              type="button"
              aria-label="Fechar aviso dos quadros"
              onClick={() => setBoardNotice(null)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}
        {boardsListMode ? (
          <ul
            className="mt-2"
            aria-label="Quadros em lista minimalista: só o iconezinho e o nome de cada quadro"
          >
            {state.boards.map((b) => (
              <MinimalRow
                key={b.id}
                name={b.name}
                icon={<LayoutGrid size={16} />}
                chevron
                ariaLabel={`Abrir quadro ${b.name}`}
                onClick={() => {
                  setBoardId(b.id);
                  setConfirmDeleteBoard(false);
                  setAddingStage(false);
                  closeStageForms();
                  setView("quadro");
                }}
              />
            ))}
          </ul>
        ) : (
        <div className="mt-5 space-y-3">
          {state.boards.map((b) => {
            const bStages = boardStages(b);
            const counts = bStages.map(
              (stage) => b.cards.filter((card) => card.col === stage.id).length,
            );
            const openCount = b.cards.filter((card) => card.col !== "done").length;
            const doneCount = b.cards.filter((card) => card.col === "done").length;
            return (
              <div
                key={b.id}
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
              >
              <button
                type="button"
                onClick={() => {
                  setBoardId(b.id);
                  setConfirmDeleteBoard(false);
                  setAddingStage(false);
                  closeStageForms();
                  setView("quadro");
                }}
                aria-label={`Abrir quadro ${b.name}. Neste quadro: ${bStages.map((stage, i) => `${counts[i] ?? 0} em ${stage.name}`).join(", ")}.${(b.labels ?? []).length > 0 ? ` Etiquetas: ${(b.labels ?? []).join(", ")}.` : ""}`}
                className="flex w-full items-center gap-4 text-left"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <LayoutGrid size={24} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>{b.name}</span>
                  <span className="block text-sm text-[var(--dim)]">
                    neste quadro:{" "}
                    {bStages.length <= 3
                      ? bStages
                          .map((stage, i) => `${counts[i] ?? 0} ${stage.name.toLowerCase()}`)
                          .join(" · ")
                      : `${openCount} ${openCount === 1 ? "aberto" : "abertos"} · ${doneCount} ${doneCount === 1 ? "concluído" : "concluídos"} · ${bStages.length} etapas`}
                  </span>
                </span>
                <ChevronRight size={22} className="shrink-0 text-[var(--dim)]" aria-hidden />
              </button>
              <div className="mt-2">
                <LabelEditor
                  allLabels={state.labels}
                  selected={b.labels ?? []}
                  itemLabel={`o quadro ${b.name}`}
                  onChange={(selected, allLabels) =>
                    setBoardLabels(b.id, selected, allLabels)
                  }
                />
              </div>
              </div>
            );
          })}
        </div>
        )}
        <div className="mt-3">
          {!newBoardOpen ? (
            <button
              type="button"
              onClick={() => setNewBoardOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-[var(--border)] text-base font-semibold text-[var(--accent)]"
              style={{ paddingTop: 18, paddingBottom: 18 }}
            >
              <Plus size={20} aria-hidden /> Adicionar um novo quadro
            </button>
          ) : (
            <div id="criar-quadro" className="scroll-mt-32 rounded-3xl bg-[var(--surface)] px-4 py-4">
              <label htmlFor="novo-quadro" className="text-base font-semibold">Nome do quadro</label>
              <input
                id="novo-quadro"
                value={boardName}
                onChange={(e) => setBoardName(e.target.value)}
                maxLength={40}
                placeholder="Ex.: Trabalho, Estudos, Viagem…"
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
              />
              <p className="mt-4 text-base font-semibold">
                Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
              </p>
              <div className="mt-2">
                <LabelEditor
                  defaultOpen
                  allLabels={boardAllLabels}
                  selected={boardLabels}
                  itemLabel="o novo quadro"
                  onChange={(selected, nextAll) => { setBoardLabelsDraft(selected); setBoardAllLabels(nextAll); }}
                />
              </div>
              {boardError && (
                <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{boardError}</p>
              )}
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={createBoard} className="flex-1 rounded-full bg-[var(--accent)] py-3.5 text-base font-bold text-[var(--on-accent)]">
                  Criar quadro
                </button>
                <button type="button" onClick={() => setNewBoardOpen(false)} className="flex-1 rounded-full bg-[var(--surface-2)] py-3.5 text-base font-semibold">
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    );
}
