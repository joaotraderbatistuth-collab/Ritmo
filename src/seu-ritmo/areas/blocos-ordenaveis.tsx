/* Blocos internos ordenáveis (20/12/2026, depois; ampliado
   na mesma data a pedido do Maurício — Foco rápido e Foco do
   dia não tinham, e ele mandou ver onde mais dava): onde
   fizer sentido mover — calendário em cima ou embaixo em
   Tarefas, gráfico no início ou frase embaixo na Revisão,
   resumo/registrar/lista em Atividades, módulos das
   Finanças, relógio/resumo/sessões no Foco rápido,
   hoje/escolher/histórico no Foco do dia, planta/trilha/
   pontos/missões/baús na Minha evolução,
   contadores/fases/quadro/reflexão na Sua Vida em Semanas e
   as seções do Eu (Geral e Conquistas) — os blocos trocam de
   lugar pelas setinhas e a ordem fica salva
   (settings.toolBlockOrder). A explicação de cima é fixa,
   fora dos blocos, e aviso/pergunta passageira também.
   Onde a ordem é o próprio sentido, não força: lista única
   de Hábitos, Metas por prazo, etapas dos Quadros (cartão já
   arrasta entre elas), posição do Ranking, feed do Juntos,
   ordem aprovada da Praça e grupos da Personalização.
   No aplicativo real isto é preferência de tela em
   user_settings, um mapa área → ordem dos blocos. */
import { useState, type ReactNode } from "react";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { preserveScrollDuring } from "./rolagem";

export type ToolBlockOrder = Record<string, string[]>;

/* ordem salva de uma ferramenta, sem repetir nem inventar
   bloco: o que a pessoa ordenou vem primeiro, bloco novo (ou
   que faltava) entra no fim, na ordem de partida */
export function sanitizeToolBlockOrder(
  saved: ToolBlockOrder | undefined,
  tool: string,
  defaultIds: readonly string[],
): string[] {
  const valid = new Set(defaultIds);
  const chosen: string[] = [];
  const raw = saved?.[tool];
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (typeof id === "string" && valid.has(id) && !chosen.includes(id)) {
        chosen.push(id);
      }
    }
  }
  for (const id of defaultIds) {
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}

/* leitura segura do mapa inteiro vindo do estado salvo */
export function sanitizeToolBlockOrders(raw: unknown): ToolBlockOrder {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const orders: ToolBlockOrder = {};
  for (const [tool, ids] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(ids)) continue;
    const clean = ids.filter(
      (id, i, arr): id is string =>
        typeof id === "string" && arr.indexOf(id) === i,
    );
    if (clean.length > 0) orders[tool] = clean;
  }
  return orders;
}

/* order + onOrderChange prontos para o BlocosOrdenaveis, a
   partir do estado único: a ordem salva da área e o salvar
   na hora, sem apagar a ordem das outras áreas */
export function blocosOrdenaveisProps<
  S extends { settings: { toolBlockOrder?: ToolBlockOrder } },
>(
  state: S,
  setState: (s: S) => void,
  tool: string,
  defaultIds: readonly string[],
): { order: string[]; onOrderChange: (nextOrder: string[]) => void } {
  return {
    order: sanitizeToolBlockOrder(state.settings.toolBlockOrder, tool, defaultIds),
    onOrderChange: (next) =>
      setState({
        ...state,
        settings: {
          ...state.settings,
          toolBlockOrder: { ...state.settings.toolBlockOrder, [tool]: next },
        },
      }),
  };
}

export interface OrdenavelBlock {
  id: string;
  label: string;
  node: ReactNode;
}

/* os blocos de uma ferramenta, na ordem salva, com o botão
   Reordenar blocos: ligado, cada bloco ganha setinhas para
   subir/descer e a ordem nova salva na hora, sem a tela pular */
export function BlocosOrdenaveis({
  toolLabel,
  blocks,
  order,
  onOrderChange,
  headerRight,
}: {
  toolLabel: string;
  blocks: OrdenavelBlock[];
  order: string[];
  onOrderChange: (nextOrder: string[]) => void;
  /* controle que mora na mesma linha do Reordenar blocos, do
     lado direito (em Tarefas, os ícones de alternar
     visualização da matriz — pedido do Maurício, 20/12/2026) */
  headerRight?: ReactNode;
}) {
  const [reordering, setReordering] = useState(false);
  const ordered = order
    .map((id) => blocks.find((b) => b.id === id))
    .filter((b): b is OrdenavelBlock => Boolean(b));
  if (ordered.length < 2) {
    return <>{ordered.map((b) => <div key={b.id}>{b.node}</div>)}</>;
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= ordered.length || from === to) return;
    const visible = ordered.map((b) => b.id);
    const [moved] = visible.splice(from, 1);
    if (!moved) return;
    visible.splice(to, 0, moved);
    /* bloco que não está na tela agora (histórico vazio,
       seção só do Simples ou só do Completo) guarda o lugar
       dele na ordem salva: só os visíveis trocam entre si */
    let slot = 0;
    const next = order.map((id) =>
      visible.includes(id) ? (visible[slot++] as string) : id,
    );
    onOrderChange(next);
  }

  return (
    <div>
      {/* Reordenar blocos à esquerda e, quando a ferramenta tem
          ícones de alternar visualização, eles à direita na
          mesma linha (20/12/2026, depois) — nada de duas linhas
          empilhadas em Tarefas */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-pressed={reordering}
          aria-label={
            reordering
              ? `Pronto, terminar de reordenar os blocos de ${toolLabel}`
              : `Reordenar os blocos de ${toolLabel}: cada bloco ganha setinhas para trocar de lugar, com a ordem salva`
          }
          onClick={(event) =>
            preserveScrollDuring(
              () => setReordering((v) => !v),
              event.currentTarget,
            )
          }
          className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold ${
            reordering
              ? "btn-primary"
              : "border border-[var(--border)] bg-[var(--surface-2)]/60 text-[var(--dim)]"
          }`}
        >
          <ArrowUpDown size={16} aria-hidden />
          {reordering ? "Pronto" : "Reordenar blocos"}
        </button>
        {headerRight}
      </div>
      {reordering && (
        <p className="mt-2 text-sm leading-tight text-[var(--dim)]">
          Use as setinhas de cada bloco para mover para cima ou para
          baixo. A explicação de cima fica fixa e a ordem fica salva —
          do jeito que você deixar, é assim que abre da próxima vez.
        </p>
      )}
      {ordered.map((block, slot) => (
        <div key={block.id} className="relative">
          {reordering && (
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-dashed border-[var(--accent)]/50 bg-[var(--surface)] px-3 py-1.5">
              <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-xs font-extrabold text-[var(--on-accent)]">
                {slot + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-extrabold">
                {block.label}
              </span>
              <button
                type="button"
                disabled={slot === 0}
                aria-label={`Mover o bloco ${block.label} para cima, posição ${slot} de ${ordered.length} em ${toolLabel}`}
                onClick={(event) =>
                  preserveScrollDuring(
                    () => move(slot, slot - 1),
                    event.currentTarget,
                  )
                }
                className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-30"
              >
                <ChevronUp size={20} aria-hidden />
              </button>
              <button
                type="button"
                disabled={slot === ordered.length - 1}
                aria-label={`Mover o bloco ${block.label} para baixo, posição ${slot + 2} de ${ordered.length} em ${toolLabel}`}
                onClick={(event) =>
                  preserveScrollDuring(
                    () => move(slot, slot + 1),
                    event.currentTarget,
                  )
                }
                className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-30"
              >
                <ChevronDown size={20} aria-hidden />
              </button>
            </div>
          )}
          {block.node}
        </div>
      ))}
    </div>
  );
}
