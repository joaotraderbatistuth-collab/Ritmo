/* Ferramentas → menu (grade/linhas de ferramentas): tela inicial da aba, com a ordem que a pessoa organizou, bloqueios do Simples e baús. Submódulo extraído de ferramentas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado e navegação continua sendo Ferramentas, que passa dados e callbacks por props. No aplicativo real, esta tela lê o resumo de cada módulo (saldo, urgentes, foco) da API do módulo dono, sem escrever na tabela de outro. */
import { TabHero } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import { abrirPreviaBloqueada, previaPorNome } from "./previa-bloqueada";
import { FREE_UNLOCKS, areaViewMode, freeChestWaiting, freeUnlockOpened, nextFreeChest, type AreaViewMode, type ListViewArea, type SimState } from "./estado";
import { mergeToolOrder, orderSimpleTools, orderToolsBySavedOrder } from "./ferramentas-ordem";
import { dailyFocusForDate, resolveDailyFocus } from "./foco-do-dia-regras";
import { formatBrazilianReal, formatClock, formatKm, sessionCountLabel } from "./formatacao";
import { LEVELS } from "./gamificacao";
import { MinimalRow, toggleKeepingButtonInPlace } from "./lista-minimalista";
import type { ToolView } from "./navegacao-e-voz";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_FERRAMENTAS } from "./tutoriais";
import { formatLifeNumber, lifeSquaresStats } from "./vida-em-quadrinhos";
import { Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronRight, Crosshair, Flag, Gift, Grid2x2, GripVertical, LayoutGrid, LayoutList, List, Lock, MessageCircle, Moon, Repeat, Target, Timer, UserPlus, Wallet, Wrench, type LucideIcon } from "lucide-react";
import type { Dispatch, PointerEvent as ReactPointerEvent, SetStateAction } from "react";
import type { FinanceTotals } from "./financas-regras";
import type { FocusTimer } from "./foco";
import type { ReviewEntry } from "./revisao-regras";

export interface FerramentasMenuProps {
  state: SimState;
  onOpenAssistant: () => void;
  totals: FinanceTotals;
  setView: (v: ToolView) => void;
  todayOpenTasks: number;
  onOpenGoals: () => void;
  onOpenHabits: () => void;
  activitySummary: { week: { count: number; distanceKm: number; durationSec: number; }; month: { count: number; distanceKm: number; durationSec: number; }; };
  setActivityDate: Dispatch<SetStateAction<string>>;
  openCardCount: number;
  focusTimer: FocusTimer | null;
  focusRemainingSec: number;
  focusToday: { count: number; minutes: number; };
  focusMonth: { count: number; minutes: number; };
  todayReview: ReviewEntry | null;
  onGoAfiliados: () => void;
  simpleMode: boolean;
  organizingTools: boolean;
  setState: (s: SimState) => void;
  setDragToolKey: Dispatch<SetStateAction<string | null>>;
  setAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  setOrganizingTools: Dispatch<SetStateAction<boolean>>;
  dragToolKey: string | null;
}

export function FerramentasMenu({ state, onOpenAssistant, totals, setView, todayOpenTasks, onOpenGoals, onOpenHabits, activitySummary, setActivityDate, openCardCount, focusTimer, focusRemainingSec, focusToday, focusMonth, todayReview, onGoAfiliados, simpleMode, organizingTools, setState, setDragToolKey, setAreaView, setOrganizingTools, dragToolKey }: FerramentasMenuProps) {
    /* Ferramentas em linhas largas, padrão do Meu Ritmo
       (decisão de 19/12/2026): iconezinho colorido à esquerda,
       título em negrito, subtítulo curto explicando o que é a
       ferramenta e setinha à direita — sem informação a mais.
       O modo simples continua só iconezinho e nome. */
    const assistantUnread = state.assistantMessages.filter(
      (m) => m.from === "jarvis" && !m.read,
    ).length;
    const urgentCount = state.boards
      .flatMap((b) => b.cards)
      .filter((c) => c.quadrant === "fazer" && c.col !== "done").length;
    const tools: {
      key: string;
      name: string;
      icon: LucideIcon;
      info: string;
      aria: string;
      onClick: () => void;
      badge?: number;
      wide?: boolean;
    }[] = [
      {
        key: "assistente",
        name: "Assistente pessoal",
        icon: MessageCircle,
        info: "Cobrar, lançar e resumir, clicando ou falando",
        aria: `Abrir o assistente pessoal, cobrar, lançar e resumir clicando ou falando${assistantUnread > 0 ? `. ${assistantUnread} ${assistantUnread === 1 ? "mensagem não lida" : "mensagens não lidas"}` : ""}.`,
        onClick: onOpenAssistant,
        badge: assistantUnread,
      },
      {
        key: "financas",
        name: "Finanças",
        icon: Wallet,
        info: "Saldo, gasto de hoje e lançamentos",
        aria: `Abrir Finanças. Saldo total ${formatBrazilianReal(totals.saldoAtual)}, gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}.`,
        onClick: () => setView("financas"),
      },
      {
        key: "tarefas",
        name: "Tarefas",
        icon: Flag,
        info: "Matriz de Eisenhower e os prazos do dia",
        aria: `Abrir Tarefas, matriz de Eisenhower com o calendário de tarefas e prazos logo abaixo dela. ${urgentCount} ${urgentCount === 1 ? "tarefa urgente e importante aberta" : "tarefas urgentes e importantes abertas"}, ${todayOpenTasks} para hoje.`,
        onClick: () => setView("tarefas"),
      },
      {
        key: "metas",
        name: "Metas",
        icon: Target,
        info: "Curto, médio e longo prazo, com plano",
        aria: `Abrir Metas, seus planos maiores de curto, médio e longo prazo. ${state.bigGoals.length} ${state.bigGoals.length === 1 ? "meta criada" : "metas criadas"}.`,
        onClick: onOpenGoals,
      },
      {
        key: "habitos",
        name: "Hábitos",
        icon: Repeat,
        info: "O dia a dia que mantém a chama acesa",
        aria: `Abrir Hábitos, o dia a dia. ${Math.min(state.habits.filter((h) => h.doneToday).length, state.goalTarget)} de ${state.goalTarget} hábitos feitos hoje${state.habits.filter((h) => h.doneToday).length > state.goalTarget ? `, mais ${state.habits.filter((h) => h.doneToday).length - state.goalTarget} de bônus` : ""}${state.todayClosed ? ", dia fechado" : ""}.`,
        onClick: onOpenHabits,
      },
      {
        key: "atividades",
        name: "Atividades",
        icon: Activity,
        info: "Corridas, treinos e o que você fez no dia",
        aria: `Abrir Atividades. ${activitySummary.week.count} esta semana${activitySummary.week.distanceKm > 0 ? `, ${formatKm(activitySummary.week.distanceKm)}` : ""}. ${state.stravaConnected ? "Strava conectado" : "Strava não conectado"}.`,
        onClick: () => {
          setActivityDate(state.simDate);
          setView("atividades");
        },
      },
      {
        key: "quadros",
        name: "Quadros",
        icon: LayoutGrid,
        info: "Um quadro para cada coisa da sua vida",
        aria: `Abrir Quadros. ${state.boards.length} ${state.boards.length === 1 ? "quadro" : "quadros"}, ${openCardCount} ${openCardCount === 1 ? "cartão aberto" : "cartões abertos"}.`,
        onClick: () => setView("quadros"),
      },
      {
        /* Foco do dia (20/12/2026): uma coisa importante
           ligada a tarefa/hábito existente; no Simples vem
           ao ser escolhido num baú (decisão do Maurício na
           mesma data, à noite), assistente cobra no fim
           do dia */
        key: "foco-do-dia",
        name: "Foco do dia",
        icon: Crosshair,
        info: "Opcional: a coisa que hoje precisa mesmo sair, logo de primeira",
        aria: (() => {
          const dailyFocus = dailyFocusForDate(state.dailyFocuses, state.simDate);
          if (!dailyFocus)
            return "Abrir Foco do dia. Nenhum foco escolhido hoje, e não é obrigatório ter um todo dia: só escolha uma tarefa ou hábito que já existe se hoje tem uma coisa que precisa mesmo sair e você quer ela logo de primeira; o assistente cobra no fim do dia.";
          const resolved = resolveDailyFocus(state, dailyFocus);
          return `Abrir Foco do dia. Hoje: ${resolved.title}, ${resolved.kindLabel.toLowerCase()} ligada, ${resolved.done ? "feito" : `ainda não feito, assistente cobra às ${dailyFocus.chargeTime}`}.`;
        })(),
        onClick: () => setView("foco-do-dia"),
      },
      {
        key: "foco",
        name: "Foco rápido",
        icon: Timer,
        info: "Pomodoro para uma coisa de cada vez",
        aria: focusTimer
          ? `Abrir Sessão de foco rápido. Sessão de ${focusTimer.minutes} minutos ${focusTimer.running ? "em andamento" : "pausada"}, ${formatClock(focusRemainingSec)} restantes.`
          : `Abrir Sessão de foco rápido. Hoje ${sessionCountLabel(focusToday.count)}, ${focusToday.minutes} minutos; neste mês ${sessionCountLabel(focusMonth.count)}, ${focusMonth.minutes} minutos.`,
        onClick: () => setView("foco"),
      },
      {
        key: "revisao",
        name: "Revisão do dia",
        icon: Moon,
        info: "Energia, humor, planejado × feito e o histórico do dia",
        aria: todayReview
          ? `Abrir a Revisão do dia. Revisão de hoje feita, ${state.reviews.length} dias no histórico.`
          : `Abrir a Revisão do dia. Revisão de hoje pendente, ${state.reviews.length} dias no histórico.`,
        onClick: () => setView("revisao"),
      },
      {
        key: "vida",
        name: "Sua Vida em Semanas",
        icon: Grid2x2,
        info: "Sua vida em quadradinhos de semana",
        aria: state.lifeSquares
          ? `Abrir Sua Vida em Semanas. ${formatLifeNumber(lifeSquaresStats(state.lifeSquares, state.simDate, 100).daysLived)} dias vividos e ${formatLifeNumber(lifeSquaresStats(state.lifeSquares, state.simDate, 100).daysRemaining)} dias restantes até os 100 anos.`
          : "Abrir Sua Vida em Semanas. Coloque sua idade e veja sua vida preenchida em quadradinhos, um por semana.",
        onClick: () => setView("vida"),
      },
      {
        /* Afiliados também como ferramenta (20/12/2026), para
           acessar por aqui: abre o mesmo programa do Eu →
           Geral. No Simples não entra nos atalhos liberados e
           aparece bloqueado no mesmo padrão das outras, no fim
           da mesma lista/grade */
        key: "afiliados",
        name: "Afiliados",
        icon: UserPlus,
        info: "Indique pessoas e ganhe em até três níveis",
        aria: state.affiliateJoined
          ? "Abrir o Programa de afiliados. Você já entrou; indique e ganhe 40% no primeiro nível, 10% no segundo e 5% no terceiro."
          : "Abrir o Programa de afiliados. Indique pessoas e ganhe 40% no primeiro nível, 10% no segundo e 5% no terceiro.",
        onClick: onGoAfiliados,
      },
    ];
    /* Simples: abre só o liberado (essencial + brinde de baú
       já aberto); as pagas aparecem bloqueadas no fim da
       MESMA lista/grade, no mesmo padrão visual das
       liberadas — só apagadinhas, com cadeado e "toque para
       ver a prévia" (20/12/2026, à noite: sem seção separada
       embaixo quebrando a leitura; menos é mais). Tocar numa
       bloqueada abre a prévia interativa dela, sem entrar.
       A ordem que a pessoa organizar vale nos dois modos,
       porque mora numa fonte só (toolOrder) — sem ordem
       salva, o padrão é este; bloqueada não se organiza */
    const simpleDefaultKeys = [
      ...(freeUnlockOpened(state, "foco") ? ["foco-do-dia"] : []),
      "habitos",
      "tarefas",
      "metas",
      "financas",
      ...(freeUnlockOpened(state, "atividades") ? ["atividades"] : []),
      ...(freeUnlockOpened(state, "revisao") ? ["revisao"] : []),
      ...(freeUnlockOpened(state, "vida") ? ["vida"] : []),
    ];
    /* ordem em areas/ferramentas-ordem.ts: Assistente não é
       mais fixo (20/12/2026), entra na ordem salva como
       qualquer ferramenta; sem ordem salva, nasce primeiro */
    const orderedTools = simpleMode
      ? orderSimpleTools(tools, simpleDefaultKeys, state.toolOrder)
      : orderToolsBySavedOrder(tools, state.toolOrder);
    /* o que a tela mostra, numa coleção só: liberadas na
       ordem da pessoa e, no Simples, TODAS as bloqueadas
       logo depois, no mesmo desenho — sem título, sem texto
       a mais. Bloqueada paga (Assistente, Quadros, Foco
       rápido, Afiliados) e bloqueada de baú ainda não
       escolhida (Foco do dia, Atividades, Revisão, Sua Vida
       em Semanas) entram igual, só muda o escrito de como
       libera; a explicação dos baús continua logo abaixo */
    const paidLockedKeys = ["assistente", "quadros", "foco", "afiliados"];
    const chestLockedKeys: Record<string, "foco" | "atividades" | "revisao" | "vida"> = {
      "foco-do-dia": "foco",
      atividades: "atividades",
      revisao: "revisao",
      vida: "vida",
    };
    const lockedKindOf = (key: string): "pago" | "bau" | null => {
      if (!simpleMode) return null;
      if (paidLockedKeys.includes(key)) return "pago";
      const chestId = chestLockedKeys[key];
      if (chestId && !freeUnlockOpened(state, chestId)) return "bau";
      return null;
    };
    const displayTools = [
      ...orderedTools.map((tool) => ({
        ...tool,
        locked: false,
        lockedKind: null as "pago" | "bau" | null,
      })),
      ...(simpleMode
        ? tools
            .filter((tool) => lockedKindOf(tool.key) !== null)
            .map((tool) => ({
              ...tool,
              locked: true,
              lockedKind: lockedKindOf(tool.key),
            }))
        : []),
    ];
    const lockedAria = (tool: (typeof displayTools)[number]) =>
      tool.lockedKind === "bau"
        ? `${tool.name} bloqueado no Modo Simples: libera de graça ao ser escolhido num baú, embaixo na Hoje, ou no Completo. Toque para ver a prévia, sem entrar na área.`
        : `${tool.name} bloqueado: somente na versão paga, o Completo. Toque para ver a prévia, sem entrar na área.`;
    const lockedLabel = (tool: (typeof displayTools)[number]) =>
      tool.lockedKind === "bau"
        ? "Bloqueado · libera no baú · toque para ver a prévia"
        : "Bloqueado · toque para ver a prévia";
    const openLockedPreview = (name: string) =>
      abrirPreviaBloqueada(previaPorNome(name));
    /* Organizar e lista x bloco fixos nos dois modos (decisão
       de 19/12/2026): organizar funciona na lista e no bloco,
       sem o botão sumir ao alternar a exibição nem o modo */
    const organizing = organizingTools;
    const toolsView = areaViewMode(state, "ferramentas");
    const toolsListMode = toolsView === "lista";
    /* salvar a ordem das visíveis sem perder o lugar das que
       estão escondidas no Simples: elas guardam a posição
       delas na ordem completa e voltam como estavam */
    const saveToolOrder = (visibleKeys: string[]) => {
      setState({
        ...state,
        toolOrder: mergeToolOrder(
          tools.map((t) => t.key),
          state.toolOrder,
          visibleKeys,
        ),
      });
    };
    /* nenhuma ferramenta é fixa: o Assistente também muda de
       posição (20/12/2026); no Simples ele não aparece */
    const firstMovableIndex = 0;
    const moveTool = (key: string, dir: -1 | 1) => {
      const keys = orderedTools.map((t) => t.key);
      const at = keys.indexOf(key);
      const to = at + dir;
      if (at < firstMovableIndex || to < firstMovableIndex || to >= keys.length)
        return;
      [keys[at], keys[to]] = [keys[to] as string, keys[at] as string];
      saveToolOrder(keys);
    };
    /* arrastar segurando, igual na lista e no bloco */
    const startToolDrag =
      (key: string) => (e: ReactPointerEvent) => {
        e.preventDefault();
        setDragToolKey(key);
        let keys = orderedTools.map((t) => t.key);
        const move = (ev: PointerEvent) => {
          const el = document
            .elementFromPoint(ev.clientX, ev.clientY)
            ?.closest("[data-drag-key]") as HTMLElement | null;
          const overKey = el?.dataset.dragKey;
          if (!overKey || overKey === key) return;
          const from = keys.indexOf(key);
          const to = keys.indexOf(overKey);
          if (from < firstMovableIndex || to < firstMovableIndex) return;
          keys = [...keys];
          keys.splice(from, 1);
          keys.splice(to, 0, key);
          saveToolOrder(keys);
        };
        const up = () => {
          setDragToolKey(null);
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      };
    /* cor original de cada ferramenta, como no Meu Ritmo: a
       mesma no modo completo (linhas largas) e no simplificado
       (lista, só iconezinho e nome) — no simplificado nada de
       tudo verde, e o nome fica branco (decisão de 19/12/2026) */
    const toolColorFor = (key: string) =>
      (
        {
          assistente: "#00dc82",
          financas: "#ffc21c",
          tarefas: "#ff6b5e",
          metas: "#b18cff",
          habitos: "#2fe08c",
          atividades: "#ff7a3c",
          quadros: "#ff9f1c",
          foco: "#2fe08c",
          "foco-do-dia": "#ffc21c",
          revisao: "#5ec8e6",
          vida: "#b18cff",
          afiliados: "#ffc21c",
        } as Record<string, string>
      )[key] ?? "var(--accent)";
    const toolPositionLabel = (tool: (typeof tools)[number], index: number) =>
      `${tool.name}, posição ${index + 1} de ${orderedTools.length}`;
    return (
      <main className="anim-rise pt-3">
        {/* topo padrão das abas (TabHero), como Comunidades */}
        <TabHero
          why={POR_QUE_FAZER.ferramentas}
          tutorial={TUTORIAL_FERRAMENTAS}
          icon={Wrench}
          leftIcon={Repeat}
          rightIcon={Target}
          title="Ferramentas"
          subtitle={
            organizing
              ? "Segure e arraste, ou use as setas. A ordem fica salva."
              : "Cada ferramenta abre a sua área, com explicação rápida no topo e Saiba mais detalhado no botãozinho do canto. Toque para abrir e organize na ordem que você usa mais. No Modo Simples fica o essencial e os baús liberam mais áreas; no Completo, tudo liberado."
          }
        >
        </TabHero>
        <div className="mt-3 flex items-center justify-end gap-2">
          {/* Ferramentas é o único lugar com três formas de
              visualização (decisão de 19/12/2026): lista
              detalhada, lista só com nome e quadradinhos 3 por
              linha. Seletor fixo nos dois modos, ao lado do
              Organizar, sem um esconder o outro; trocar nunca
              rola a tela. O resto do aplicativo fica com duas */}
          <div
            role="group"
            aria-label="Forma de ver as Ferramentas: lista detalhada, lista só com nome ou quadradinhos"
            className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] p-1"
          >
            {(
              [
                { view: "cartao", label: "Lista detalhada", icon: LayoutList },
                { view: "lista", label: "Lista só com nome", icon: List },
                { view: "grade", label: "Quadradinhos, 3 por linha", icon: LayoutGrid },
              ] as { view: AreaViewMode; label: string; icon: LucideIcon }[]
            ).map((option) => {
              const OptionIcon = option.icon;
              const active = toolsView === option.view;
              return (
                <button
                  key={option.view}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Ver as Ferramentas em ${option.label.toLowerCase()}`}
                  onClick={(event) =>
                    toggleKeepingButtonInPlace(event.currentTarget, () =>
                      setAreaView("ferramentas", option.view),
                    )
                  }
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                      : "text-[var(--dim)]"
                  }`}
                >
                  <OptionIcon size={18} aria-hidden />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-pressed={organizing}
            aria-label={organizing ? "Terminar de organizar os ícones das Ferramentas" : "Organizar os ícones das Ferramentas"}
            onClick={(event) => preserveScrollDuring(() => setOrganizingTools((v) => !v), event.currentTarget)}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold ${organizing ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--accent)]"}`}
          >
            <GripVertical size={16} aria-hidden /> {organizing ? "Pronto" : "Organizar"}
          </button>
        </div>
        {toolsView === "grade" ? (
          /* terceira forma, só das Ferramentas: quadradinhos
             como ícones, 3 por linha, iconezinho na cor
             original e nome embaixo */
          <ul
            className="mt-3 grid grid-cols-3 gap-2.5"
            aria-label="Ferramentas em quadradinhos, 3 por linha: iconezinho e nome de cada ferramenta"
          >
            {displayTools.map((tool, toolIndex) => {
              const Icon = tool.icon;
              const toolColor = toolColorFor(tool.key);
              return (
                <li
                  key={tool.key}
                  data-drag-key={tool.locked ? undefined : tool.key}
                  className={`rounded-3xl border bg-[var(--surface)] px-2 py-3 ${
                    dragToolKey === tool.key
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/50"
                      : "border-[var(--border)]/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={
                      organizing
                        ? undefined
                        : tool.locked
                          ? () => openLockedPreview(tool.name)
                          : tool.onClick
                    }
                    aria-label={
                      tool.locked
                        ? lockedAria(tool)
                        : organizing
                          ? toolPositionLabel(tool, toolIndex)
                          : tool.aria
                    }
                    className="flex min-h-[92px] w-full flex-col items-center justify-center gap-2 text-center"
                  >
                    <span
                      className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] ${tool.locked ? "opacity-45" : ""}`}
                      style={{ color: toolColor }}
                      aria-hidden
                    >
                      <Icon size={28} />
                      {tool.locked ? (
                        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] text-[#2b1f02]">
                          <Lock size={12} strokeWidth={3} />
                        </span>
                      ) : (
                        tool.badge !== undefined &&
                        tool.badge > 0 && (
                          <span className="anim-pop absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-xs font-extrabold text-[#2b1f02]">
                            {tool.badge}
                          </span>
                        )
                      )}
                    </span>
                    <span
                      className={`text-sm font-semibold leading-tight ${tool.locked ? "text-[var(--dim)]" : "text-[var(--text)]"}`}
                    >
                      {tool.name}
                    </span>
                    {tool.locked && (
                      <span className="text-2xs font-bold leading-tight text-[var(--gold)]">
                        {tool.lockedKind === "bau"
                          ? "Bloqueado · libera no baú"
                          : "Bloqueado · toque para ver a prévia"}
                      </span>
                    )}
                  </button>
                  {organizing && !tool.locked &&
                    (tool.wide ? (
                      <span className="mt-1 flex items-center justify-center gap-1 text-xs font-semibold text-[var(--dim)]">
                        <Lock size={14} aria-hidden /> Fixo no topo
                      </span>
                    ) : (
                      <span className="mt-1 flex items-center justify-center gap-0.5">
                        <span
                          role="button"
                          tabIndex={-1}
                          aria-label={`Segurar e arrastar ${tool.name} para outra posição`}
                          className="flex h-11 w-9 cursor-grab touch-none items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] active:cursor-grabbing"
                          onPointerDown={startToolDrag(tool.key)}
                        >
                          <GripVertical size={16} aria-hidden />
                        </span>
                        <button
                          type="button"
                          disabled={toolIndex === firstMovableIndex}
                          onClick={() => moveTool(tool.key, -1)}
                          aria-label={`Mover ${tool.name} para antes`}
                          className="flex h-11 w-9 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                        >
                          <ArrowLeft size={16} aria-hidden />
                        </button>
                        <button
                          type="button"
                          disabled={toolIndex === orderedTools.length - 1}
                          onClick={() => moveTool(tool.key, 1)}
                          aria-label={`Mover ${tool.name} para depois`}
                          className="flex h-11 w-9 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                        >
                          <ArrowRight size={16} aria-hidden />
                        </button>
                      </span>
                    ))}
                </li>
              );
            })}
          </ul>
        ) : toolsListMode ? (
          <ul
            className="mt-3"
            aria-label="Ferramentas em lista minimalista: só o iconezinho e o nome de cada ferramenta"
          >
            {displayTools.map((tool, toolIndex) => {
              const Icon = tool.icon;
              return (
                <MinimalRow
                  key={tool.key}
                  dragKey={tool.locked ? undefined : tool.key}
                  name={tool.name}
                  icon={<Icon size={16} />}
                  iconColor={tool.locked ? "var(--dim)" : toolColorFor(tool.key)}
                  nameColor={tool.locked ? "var(--dim)" : "#ffffff"}
                  below={
                    tool.locked ? (
                      <span className="mt-0.5 flex items-center gap-1 text-xs font-bold leading-tight text-[var(--gold)]">
                        <Lock size={12} strokeWidth={3} aria-hidden />
                        {lockedLabel(tool)}
                      </span>
                    ) : undefined
                  }
                  chevron={!organizing && !tool.locked}
                  ariaLabel={
                    tool.locked
                      ? lockedAria(tool)
                      : organizing
                        ? toolPositionLabel(tool, toolIndex)
                        : tool.aria
                  }
                  onClick={
                    organizing
                      ? () => {}
                      : tool.locked
                        ? () => openLockedPreview(tool.name)
                        : tool.onClick
                  }
                  actions={
                    organizing && !tool.locked ? (
                      tool.wide ? (
                        <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
                          <Lock size={16} aria-hidden /> Fixo no topo
                        </span>
                      ) : (
                        <span className="flex shrink-0 items-center gap-1">
                          <span
                            role="button"
                            tabIndex={-1}
                            aria-label={`Segurar e arrastar ${tool.name} para outra posição`}
                            className="flex h-11 w-11 cursor-grab touch-none items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] active:cursor-grabbing"
                            onPointerDown={startToolDrag(tool.key)}
                          >
                            <GripVertical size={16} aria-hidden />
                          </span>
                          <button
                            type="button"
                            disabled={toolIndex === firstMovableIndex}
                            onClick={() => moveTool(tool.key, -1)}
                            aria-label={`Mover ${tool.name} para antes`}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                          >
                            <ArrowUp size={18} aria-hidden />
                          </button>
                          <button
                            type="button"
                            disabled={toolIndex === orderedTools.length - 1}
                            onClick={() => moveTool(tool.key, 1)}
                            aria-label={`Mover ${tool.name} para depois`}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                          >
                            <ArrowDown size={18} aria-hidden />
                          </button>
                        </span>
                      )
                    ) : undefined
                  }
                />
              );
            })}
          </ul>
        ) : (
        <div className="mt-4 grid gap-2.5">
          {displayTools.map((tool, toolIndex) => {
            const Icon = tool.icon;
            const toolColor = toolColorFor(tool.key);
            return (
              <div
                key={tool.key}
                data-drag-key={tool.locked ? undefined : tool.key}
                className={`rounded-[26px] border bg-[var(--surface)] px-4 py-3.5 ${
                  dragToolKey === tool.key
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/50"
                    : "border-[var(--border)]/60"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={
                      organizing
                        ? undefined
                        : tool.locked
                          ? () => openLockedPreview(tool.name)
                          : tool.onClick
                    }
                    aria-label={
                      tool.locked
                        ? lockedAria(tool)
                        : organizing
                          ? toolPositionLabel(tool, toolIndex)
                          : tool.aria
                    }
                    className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                  >
                    <span
                      className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] ${tool.locked ? "opacity-45" : ""}`}
                      style={{ color: toolColor }}
                    >
                      <Icon size={24} aria-hidden />
                      {!tool.locked && tool.badge !== undefined && tool.badge > 0 && (
                        <span
                          aria-hidden
                          className="anim-pop absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-xs font-extrabold text-[#2b1f02]"
                        >
                          {tool.badge}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-lg font-extrabold leading-tight ${tool.locked ? "text-[var(--dim)]" : ""}`}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {tool.name}
                      </span>
                      {tool.locked ? (
                        <span className="mt-0.5 flex items-center gap-1 text-sm font-bold leading-snug text-[var(--gold)]">
                          <Lock size={14} strokeWidth={3} aria-hidden />
                          {lockedLabel(tool)}
                        </span>
                      ) : (
                        <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                          {tool.info}
                        </span>
                      )}
                    </span>
                    {!organizing &&
                      (tool.locked ? (
                        <Lock size={20} className="shrink-0 text-[var(--gold)]" aria-hidden />
                      ) : (
                        <ChevronRight size={22} className="shrink-0 text-[var(--dim)]" aria-hidden />
                      ))}
                  </button>
                  {organizing && !tool.locked && tool.wide && (
                    <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--dim)]">
                      <Lock size={16} aria-hidden /> Fixo no topo
                    </span>
                  )}
                  {organizing && !tool.locked && !tool.wide && (
                    <span className="flex shrink-0 items-center gap-1">
                      <span
                        role="button"
                        tabIndex={-1}
                        aria-label={`Segurar e arrastar ${tool.name} para outra posição`}
                        className="flex h-11 w-11 cursor-grab touch-none items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] active:cursor-grabbing"
                        onPointerDown={startToolDrag(tool.key)}
                      >
                        <GripVertical size={16} aria-hidden />
                      </span>
                      <button
                        type="button"
                        disabled={toolIndex === firstMovableIndex}
                        onClick={() => moveTool(tool.key, -1)}
                        aria-label={`Mover ${tool.name} para antes`}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                      >
                        <ArrowUp size={18} aria-hidden />
                      </button>
                      <button
                        type="button"
                        disabled={toolIndex === orderedTools.length - 1}
                        onClick={() => moveTool(tool.key, 1)}
                        aria-label={`Mover ${tool.name} para depois`}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-35"
                      >
                        <ArrowDown size={18} aria-hidden />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
        {simpleMode && (() => {
          /* explicação dos baús para quem está começando
             (decisão de 19/12/2026; escolha livre em
             20/12/2026, à noite): quais módulos o baú pode
             entregar e as regras — direto do conjunto
             FREE_UNLOCKS, sem texto solto divergindo da regra.
             Não há ordem fixa: em cada baú a pessoa escolhe
             entre os módulos que faltam o que faz mais sentido
             para ela, e o que sobrar fica para os próximos */
          const waiting = freeChestWaiting(state);
          const next = nextFreeChest(state);
          const nextLevel = next ? LEVELS[next.levelIndex] : null;
          const missing = nextLevel
            ? Math.max(0, nextLevel.points - state.points)
            : 0;
          const unlockIcons = {
            baus: Gift,
            foco: Crosshair,
            atividades: Activity,
            revisao: Moon,
            vida: Grid2x2,
          } as const;
          return (
            <section
              aria-label="O que os baús do gratuito desbloqueiam: em cada baú você escolhe entre os módulos que faltam"
              className="mt-5 rounded-[28px] border border-[var(--gold)]/35 bg-[var(--gold-soft)] px-4 py-4"
            >
              <h2
                className="flex items-center gap-2 text-lg font-extrabold text-[var(--gold)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Gift size={20} aria-hidden /> O que os baús desbloqueiam
              </h2>
              <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
                Sua planta cresce com os pontos do que você faz no dia a
                dia — hábitos, tarefas, check-in e o resto. Cada vez que
                ela vira um estágio novo, chega um <strong className="text-[var(--gold)]">baú embaixo
                na tela Hoje</strong>, de graça. E não vem módulo pronto
                dentro dele: <strong className="text-[var(--gold)]">em cada baú, você escolhe entre
                os módulos que ainda faltam</strong> o que faz mais sentido
                para você naquele momento — o que sobrar fica para os
                próximos baús, na ordem que você quiser.
              </p>
              {next && nextLevel ? (
                <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                  {waiting ? (
                    <>
                      <strong className="text-[var(--gold)]">Um baú já chegou</strong>{" "}
                      embaixo na Hoje: é só escolher um dos módulos que
                      faltam para desbloquear agora.
                    </>
                  ) : (
                    <>
                      Seu próximo baú chega ao virar{" "}
                      <strong className="text-[var(--gold)]">{nextLevel.name}</strong>,
                      com {nextLevel.points.toLocaleString("pt-BR")} pontos
                      {missing > 0
                        ? ` — faltam ${missing.toLocaleString("pt-BR")} para você`
                        : ""}
                      .
                    </>
                  )}
                </p>
              ) : null}
              <ul className="mt-3 space-y-2.5">
                {FREE_UNLOCKS.map((unlock) => {
                  const opened = freeUnlockOpened(state, unlock.id);
                  const UnlockIcon = unlockIcons[unlock.id];
                  return (
                    <li
                      key={unlock.id}
                      className={`flex gap-3 rounded-3xl bg-[var(--surface)] px-3.5 py-3 ${opened ? "" : "opacity-90"}`}
                    >
                      <span
                        aria-hidden
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${opened ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--gold-soft)] text-[var(--gold)]"}`}
                      >
                        <UnlockIcon size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <strong className="text-base">{unlock.title}</strong>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${opened ? "bg-[var(--accent-soft)] text-[var(--accent)]" : waiting ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
                          >
                            {opened
                              ? "Aberto"
                              : waiting
                                ? "Disponível no baú que chegou"
                                : "Para escolher num próximo baú"}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                          {unlock.detail}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-base leading-relaxed text-[var(--dim)]">
                No domingo em que sua planta estiver em{" "}
                <strong className="text-[var(--gold)]">Galhinho</strong>, aparece uma vez só um{" "}
                <strong className="text-[var(--gold)]">baú surpresa</strong>: abrir liga pontos em dobro
                por 7 dias, para o próximo baú chegar logo.
              </p>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                {next
                  ? "São cinco baús para os cinco módulos, um por estágio, na ordem que você escolher. "
                  : "Você já abriu todos os baús do gratuito e escolheu todos os módulos. "}
                Ranking, Marketplace e afiliados não entram nessa
                escolha: eles — junto de Quadros, Foco rápido, desafios
                e jogos, bônus e descontos — moram no{" "}
                <strong className="text-[var(--gold)]">Completo</strong>: é só tocar em
                Completo no botão do topo para conhecer.
              </p>
            </section>
          );
        })()}
      </main>
    );
}
