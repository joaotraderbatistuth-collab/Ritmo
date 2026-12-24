/* Aba Hoje separada em dois painéis (decisão do Maurício em 20/12/2026, no estilo da foto sugerida): Dia de hoje — chama simples e compacta em cima, hábitos, tarefas e atalhos, para fazer; Painel interativo — explicação simples em cima com o painel fixado integrado a ela num bloco só (de partida o Cumprimento de hábitos, trocável na Personalização) e os outros painéis minimizados embaixo: minimizado mostra a informação importante, tocar abre o detalhe completo de cada um (areas/paineis-detalhados.tsx), dá para minimizar e reordenar os de baixo pelo botão Reordenar direto no Painel; no fim, Personalizar leva à Personalização para ativar/desativar painéis (pedido de 20/12/2026, substituindo o "sem escrito Personalizar" só neste fim de tela). No card da chama ficam, pequenos, o botão do ranking e o tempo de vida. No Simples o alternador aparece igual ao do Completo — Dia de hoje um pouco maior e selecionado, Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar abre a prévia interativa, sem entrar (painéis só no Completo) — e o cartão dos baús do gratuito fica na tela inicial, abaixo dos atalhos. */
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { type HomeBlockId, HOME_BLOCK_LABELS, HOME_VISIBLE_BLOCKS, PINNED_HOME_BLOCKS, sanitizeHomeOrder, useEdgeAutoScroll } from "./hoje-blocos";
import { type HomeCardId, type HomeShortcutId, HOME_CARD_OPTIONS, HOME_CARD_ACCESS, HOME_SHORTCUT_ACCESS, HOME_SHORTCUT_OPTIONS, homeAccessAllowed, homeCardSizesFor, sanitizeHomeCards, sanitizePinnedHomePanel, sanitizeHomeFooterShortcuts } from "./hoje-catalogo";
import type { NewHabitInput } from "./habitos-formulario";
import type { MarketplaceListing } from "./marketplace-regras";

import { HabitIcon, HabitTicks, ticksCaption, type PersonalizacaoSection } from "./compartilhado";



import { freeUnlockOpened, isSimpleMode, type AreaViewMode, type FreeUnlockId, type ListViewArea, type SimState } from "./estado";
import { LabelChips, habitLabels } from "./etiquetas";

import { financeTotals, simulationReferenceDate } from "./financas-regras";
import { addDaysKey } from "./formatacao";
import { levelInfo } from "./gamificacao";
import {
habitChainRule,
habitMetaLabel
} from "./habitos-tipos";

import { Check } from "lucide-react";

import { QUADRANTS } from "./quadros-regras";

import { lifeSquaresStats } from "./vida-em-quadrinhos";
import { montarNosDosPaineis } from "./hoje-paineis-nos";
import { BlocoCorrente } from "./hoje-bloco-corrente";
import { BlocoHabitosHoje } from "./hoje-bloco-habitos";
import { BlocoTarefasHoje } from "./hoje-bloco-tarefas";
import { BlocoCartoesHoje } from "./hoje-bloco-cartoes";
import { BlocoRevisaoHoje } from "./hoje-bloco-revisao";
import { BlocoMetasHoje } from "./hoje-bloco-metas";
import { BlocoAfiliadosHoje, BlocoAtalhosHoje, BlocoComunidadesHoje, BlocoConquistasHoje, BlocoMarketplaceHoje, BlocoProximoHoje } from "./hoje-blocos-movimento";
import { HojeTela } from "./hoje-tela";

/* botão de compartilhar do hábito feito na tela inicial
   (20/12/2026): tamanho mantido, só a cor diferencia. Ainda
   não compartilhado é cinza, símbolo + "Compartilhar"; depois
   de compartilhar vira só "Compartilhado" escrito verdinho, sem check na frente, em verde mais
   escuro, meio transparente/opaco — a cor muda de verdade,
   não só o ícone, para ver de relance o que já foi. */
import { HabitSharePill } from "./hoje-componentes";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
export {
FreeChestCard,
HabitSharePill,
HomeCardWidget,
HomeMovementSection,
HomeViewSwitchButton
} from "./hoje-componentes";
export function Hoje(props: {
  state: SimState;
  doneCount: number;
  onToggleHabit: (id: string) => void;
  onShareHabit: (id: string) => void;
  onCheer: (id: string, message?: string) => void;
  onConnectFriend: (id: string) => void;
  onGoJuntos: () => void;
  onGoDesafios: () => void;
  onGoComunidades: () => void;
  onGoMarketplace: () => void;
  onGoAfiliados: () => void;
  onOpenCommunityTopic: (communityId: string, topicId: string) => void;
  /* toque na posição do ranking, no cartão da chama: abre o
     Ranking (a chama em si abre a página unificada dela,
     onGoChamas) */
  onGoRanking: () => void;
  /* Sua Vida em Semanas ao tocar no tempo vivido, esticado
     de ponta a ponta no cartão da chama */
  onGoVidaQuadrinhos: () => void;
  /* painel Sua vida em semanas: abre a tela da vida já na
     respiração guiada, depois do quadro */
  onGoRespiracao: () => void;
  onGoEvolution: () => void;
  onGoHabits: () => void;
  onGoCalendar: () => void;
  /* sem id abre a lista de Metas; com id abre direto a página
     detalhada daquela meta */
  onGoGoals: (goalId?: string) => void;
  onCreateCustomIcon: (name: string) => void;
  onGoFocus: () => void;
  /* Foco do dia: linha dentro do card inicial, check
     à direita; tocar no nome abre a ferramenta */
  onGoDailyFocus: () => void;
  onToggleDailyFocus: () => void;
  /* "Focar agora": Foco rápido (Pomodoro) ligado ao foco do dia */
  onFocusDailyNow: () => void;
  /* selecionar como Foco do dia pelo card de hábito/tarefa da
     Hoje; na lista simples não aparece, para não poluir */
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  onGoFinancas: () => void;
  onGoQuadros: () => void;
  onGoTarefas: () => void;
  /* botãozinho embaixo das Tarefas de hoje: abre Tarefas já
     no formulário de Nova tarefa */
  onAddTask: () => void;
  onGoAtividades: () => void;
  onToggleTask: (cardId: string) => void;
  /* forma de ver as Tarefas de hoje: lista simples (padrão,
     como nasce) ou cartão detalhado; a escolha fica salva em
     settings.homeTasksView */
  onSetHomeTasksView: (view: "cartao" | "lista") => void;
  /* forma de ver os Hábitos de hoje: lista (padrão, o padrão
     da foto) ou cardzinho limpo; a escolha fica salva em
     settings.homeHabitsView */
  onSetHomeHabitsView: (view: "cartao" | "lista") => void;
  /* forma de ver o Perto de completar: quadradinhos 2 por 2
     (padrão) ou lista, sempre com o percentual que falta;
     escolha salva em settings.areaViews */
  onSetAreaView: (area: ListViewArea, view: AreaViewMode) => void;
  onOpenProfile: (id: string) => void;
  onAddHabit: (input: NewHabitInput) => void;
  focusTodayCount: number;
  focusTodayMinutes: number;
  focusMonthCount: number;
  focusMonthMinutes: number;
  focusRunning: boolean;
  focusPaused: boolean;
  focusRemainingSec: number;
  nextStep: {
    title: string;
    text: string;
    fromReview: string | null;
    actionLabel: string | null;
    action: () => void;
    secondaryLabel: string | null;
    secondaryAction: () => void;
  };
  onGoReview: () => void;
  /* abrir o baú do gratuito que chegou (Simples) */
  onOpenFreeChest: (id: FreeUnlockId) => void;
  onOpenSurpriseChest: () => void;
  onOpenAssistant: () => void;
  /* Personalizar com destino exato: abre a Personalização já
     na seção daquele item (decisão de 19/12/2026) */
  onGoSettings: (section?: PersonalizacaoSection) => void;
  /* botãozinho do modo minimalista depois dos atalhos, no
     final da Hoje (20/12/2026, à noite): grava a preferência
     sem rolar a tela */
  onPatchSettings: (partial: Partial<SimState["settings"]>) => void;
  onGoJogos: () => void;
  onGoSelos: () => void;
  onGoPublicProfile: () => void;
  onGoInbox: () => void;
  onGoPrivate: () => void;
  onGoEu: () => void;
  onGoFerramentas: () => void;
  onGoSearch: () => void;
  onGoPasse: () => void;
  onGoChamas: () => void;
  onReorder: (order: HomeBlockId[]) => void;
  /* reordenar os painéis do Painel na própria tela e minimizar
     cada painéizinho (20/12/2026); ativar/desativar continua
     só na Personalização */
  onMoveHomeCard: (from: number, to: number) => void;
  onToggleHomeCardExpanded: (id: HomeCardId) => void;
  /* botãozinho Minimizar todos ao lado do Reordenar */
  onMinimizeAllPanels: () => void;
  onToggleCollapsed: (id: HomeBlockId) => void;
  onReplayTutorial: () => void;
  onToggleLiveSimulation: () => void;
  onOpenPrivateMessages: (id: string) => void;
}) {
  const { state, doneCount } = props;
  /* Hoje em dois painéis (decisão de 20/12/2026): Dia de hoje
     abre por padrão, com a chama simples e compacta em cima,
     hábitos, tarefas e os atalhos embaixo — a tela de fazer;
     Painel interativo abre com a aberturinha das informações
     em tempo real e só painéis; ativar/desativar cartão é
     só na Personalização. No Simples os painéis não abrem:
     o alternador mostra Dia de hoje maior e selecionado e
     Painel interativo menor, bloqueado com cadeado e escrito
     Bloqueado, tocar abre a prévia interativa; o Dia é igual e o cartão dos baús
     fica abaixo dos atalhos — no card inicial, o ranking
     aparece bloqueado e o broto de verdade, no mesmo lugar
     e formato do Completo (20/12/2026, à noite); sem
     reorganizar nem recolher; no Completo, hábitos e tarefas trocam de lugar
     no Dia e os cartões recolhem no Painel. */
  const [reorganizingWidgets, setReorganizingWidgets] = useState(false);
  const simpleMode = isSimpleMode(state);
  /* Dia de hoje no padrão visual da foto aprovada
     (20/12/2026), com o ajuste do mesmo dia à noite: tarefas
     num bloco só, como o de hábitos (não cartões soltos), com
     o check redondo verde no mesmo estilo do hábito; nascem
     na lista simples e o botãozinho alterna para o cartão
     detalhado, escolha salva. Sem o + no cabeçalho das
     tarefas: a matriz vira "Ver a matriz" no fim do bloco. */
  /* no Simples, cartões e atalhos só mostram o gratuito e o
     que os baús já desbloquearam — nada de função travada ou
     do Completo; a escolha salva fica guardada e volta no
     Completo (decisão de 19/12/2026) */
  const unlockedModules = {
    foco: freeUnlockOpened(state, "foco"),
    atividades: freeUnlockOpened(state, "atividades"),
    revisao: freeUnlockOpened(state, "revisao"),
  };
  const allowedCardIds = simpleMode
    ? new Set(
        HOME_CARD_OPTIONS.filter((o) =>
          homeAccessAllowed(HOME_CARD_ACCESS[o.id], unlockedModules),
        ).map((o) => o.id),
      )
    : undefined;
  const allowedShortcutIds = simpleMode
    ? new Set(
        HOME_SHORTCUT_OPTIONS.filter((o) =>
          homeAccessAllowed(HOME_SHORTCUT_ACCESS[o.id], unlockedModules),
        ).map((o) => o.id),
      )
    : undefined;
  /* placar sem confusão: a meta nunca passa do teto na tela —
     o que passar vira bônus nomeado (3/3 · +1 bônus, nunca 4/3) */
  const cappedDone = Math.min(doneCount, state.goalTarget);
  const bonusDone = Math.max(0, doneCount - state.goalTarget);
  /* tarefa feita fica embaixo, riscada e visível por padrão,
     nos dois modos e nas duas exibições (decisão de
     19/12/2026); recolher é opção da pessoa */
  const [doneTasksOpen, setDoneTasksOpen] = useState(true);
  /* hábito marcado desce para Feitos, riscado, com recolher
     igual ao das tarefas e aberto por padrão (20/12/2026) */
  const [doneHabitsOpen, setDoneHabitsOpen] = useState(true);
  /* Na Hoje, hábito, tarefa e meta são só para marcar e abrir:
     excluir é só onde eles são cadastrados (Hábitos, Tarefas
     e Metas). */
  const [editing, setEditing] = useState(false);
  /* Hoje em dois painéis no Completo (20/12/2026): Dia de
     hoje abre por padrão — chama compacta, hábitos, tarefas
     e atalhos; Painel interativo guarda só os painéis. No
     grátis/Simples os painéis não abrem (Painel interativo
     menor, bloqueado com cadeado e escrito Bloqueado, sem
     clique): a tela inicial é o Dia de hoje, um pouco maior
     e selecionado no alternador, com a parte dos baús abaixo
     dos atalhos. Trocar de painel não apaga nada;
     voltar à Hoje reabre no Dia. */
  const [painel, setPainel] = useState<"dia" | "painel">("dia");
  /* Conhecer o Completo na prévia do Painel interativo pousa
     direto nele (20/12/2026) */
  useEffect(() => {
    const abrir = () => setPainel("painel");
    window.addEventListener("seu-ritmo:abrir-painel-interativo", abrir);
    return () =>
      window.removeEventListener("seu-ritmo:abrir-painel-interativo", abrir);
  }, []);
  const effectivePainel = simpleMode ? "dia" : painel;
  /* seletor de painel do Painel: qual tamanho a pessoa pediu
     (inteiro ou metade) ou null com o seletor fechado */
  /* reorganizar os cards do Painel (20/12/2026): ligado,
     cada painel ganha setas para trocar de lugar */
  const [addingHabit, setAddingHabit] = useState(false);
  const [moved, setMoved] = useState<HomeBlockId | null>(null);
  const [announce, setAnnounce] = useState("");
  const movedTimer = useRef<number | null>(null);
  /* A sequência é UMA só, a da tela fixa: o modo Editar mostra
     exatamente os mesmos blocos visíveis, na mesma ordem — só ganham
     alça e setas. Só chama, hábitos, tarefas e cartões são blocos
     da Hoje (os quatro atalhos ficam fixos embaixo deles, fora do
     Editar); os outros blocos antigos (Revisão, Quem já fez,
     Movimento, Próximo passo, Metas e Afiliados) não aparecem nem
     no Editar, e a posição salva deles é preservada no estado. */
  const fullOrder = sanitizeHomeOrder(state.homeOrder);
  /* no Simples o painel de painéis não entra (a
     escolha salva fica guardada e volta no Completo) */
  const order: HomeBlockId[] = simpleMode
    ? ["corrente", "habitos", "tarefas"]
    : fullOrder.filter((id) => HOME_VISIBLE_BLOCKS.includes(id));
  /* cada painel mostra os seus blocos, na ordem salva: Dia de
     hoje tem hábitos e tarefas (a chama compacta fica fixa
     em cima e os atalhos, fixos embaixo); Painel interativo
     tem os cartões. Reorganizar mexe só nos blocos do Dia. */
  const diaOrder: HomeBlockId[] = order.filter((id) => id === "habitos" || id === "tarefas");
  const painelOrder: HomeBlockId[] = order.filter((id) => id === "cartoes");
  const orderRef = useRef({ full: fullOrder, visible: diaOrder });
  orderRef.current = { full: fullOrder, visible: diaOrder };
  const plant = levelInfo(state.points);
  /* Sua Vida em Semanas no cartão da chama: dias vividos e
     restantes considerando 100 anos, marcados sozinhos ao entrar
     (conta da data de hoje na leitura) */
  const lifeStats = state.lifeSquares
    ? lifeSquaresStats(state.lifeSquares, state.simDate, 100)
    : null;
  /* posição no ranking da temporada, pela mesma conta da tela do
     Ranking (pontos do mês, desempate pelo nome), para mostrar
     no card da chama do Dia de hoje */
  const competing = state.settings.competition !== false;
  const rankPosition =
    [
      { name: "Você", points: state.monthPoints ?? 0, isMe: true },
      ...state.friends.map((f) => ({
        name: f.name,
        points: f.monthPoints ?? 0,
        isMe: false,
      })),
    ]
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
      .findIndex((r) => r.isMe) + 1;
  const todayReview = state.reviews.find((r) => r.date === state.simDate);

  /* arrastar segurando a alça (dedo ou mouse), além das setas */
  const [dragId, setDragId] = useState<HomeBlockId | null>(null);
  const [dragDy, setDragDy] = useState(0);
  const dragRef = useRef<{
    id: HomeBlockId;
    pointerId: number;
    grabOffset: number;
    lastY: number;
    dy: number;
  } | null>(null);
  const blockEls = useRef(new Map<HomeBlockId, HTMLDivElement>());

  function flashMoved(id: HomeBlockId) {
    setMoved(id);
    if (movedTimer.current) window.clearTimeout(movedTimer.current);
    movedTimer.current = window.setTimeout(() => setMoved(null), 900);
  }

  /* aplica a nova ordem dos blocos visíveis mantendo o bloco oculto
     (revisão, quando o dia não fechou) na posição salva dele */
  function applyVisibleOrder(nextVisible: HomeBlockId[]) {
    const { full } = orderRef.current;
    /* só o primeiro bloco, o da chama e dos cartões, é fixo no
       topo; todos os outros vão para onde a pessoa arrastar ou
       mover com as setas, inclusive para o fim da tela */
    const next = [
      ...PINNED_HOME_BLOCKS.filter((id) => nextVisible.includes(id)),
      ...nextVisible.filter((id) => !PINNED_HOME_BLOCKS.includes(id)),
    ];
    for (const hidden of full) {
      if (!next.includes(hidden)) {
        next.splice(Math.min(full.indexOf(hidden), next.length), 0, hidden);
      }
    }
    props.onReorder(next);
  }

  function moveBlock(id: HomeBlockId, dir: -1 | 1) {
    const visible = orderRef.current.visible;
    const index = visible.indexOf(id);
    const target = index + dir;
    /* hábitos e tarefas trocam de lugar dentro do Dia de hoje;
       a chama compacta fica fixa em cima, fora da troca */
    if (index < 0 || target < 0 || target >= visible.length) return;
    const next = [...visible];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    applyVisibleOrder(next);
    flashMoved(id);
    setAnnounce(
      `Bloco ${HOME_BLOCK_LABELS[id]} agora é o ${target + 1} de ${visible.length} no Dia de hoje.`,
    );
  }

  function updateDragPosition(clientY: number) {
    const drag = dragRef.current;
    if (!drag) return;
    drag.lastY = clientY;
    const el = blockEls.current.get(drag.id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const layoutTop = rect.top - drag.dy;
    const desiredTop = clientY - drag.grabOffset;
    const dy = desiredTop - layoutTop;
    if (Math.abs(dy - drag.dy) > 0.5) {
      drag.dy = dy;
      setDragDy(dy);
    }
    /* troca de posição ao vivo, ao passar do meio do bloco vizinho:
       a pessoa vê para onde o bloco vai antes de soltar */
    const center = desiredTop + rect.height / 2;
    const visible = orderRef.current.visible;
    let target = 0;
    for (const otherId of visible) {
      if (otherId === drag.id) continue;
      const other = blockEls.current.get(otherId);
      if (!other) continue;
      const r = other.getBoundingClientRect();
      if (center > r.top + r.height / 2) target += 1;
    }
    const current = visible.indexOf(drag.id);
    if (current >= 0 && target !== current) {
      const next = [...visible];
      const [item] = next.splice(current, 1);
      if (item) {
        next.splice(target, 0, item);
        applyVisibleOrder(next);
      }
    }
  }

  /* quando a ordem muda no meio do arrastar, compensa o deslocamento
     para o bloco continuar colado no dedo/mouse, sem pulo */
  const visibleKey = order.join("|");
  useLayoutEffect(() => {
    const drag = dragRef.current;
    if (!drag) return;
    const el = blockEls.current.get(drag.id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dy = drag.lastY - drag.grabOffset - (rect.top - drag.dy);
    if (Math.abs(dy - drag.dy) > 0.5) {
      drag.dy = dy;
      setDragDy(dy);
    }
  }, [visibleKey, dragId]);

  useEdgeAutoScroll(
    dragId !== null,
    () => dragRef.current?.lastY ?? null,
    () => {
      const drag = dragRef.current;
      if (drag) updateDragPosition(drag.lastY);
    },
  );

  function startDrag(id: HomeBlockId, e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = blockEls.current.get(id);
    if (!el) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      id,
      pointerId: e.pointerId,
      grabOffset: e.clientY - rect.top,
      lastY: e.clientY,
      dy: 0,
    };
    setDragDy(0);
    setDragId(id);
    setMoved(null);
  }

  function endDrag(e: ReactPointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragId(null);
    setDragDy(0);
    flashMoved(drag.id);
    const visible = orderRef.current.visible;
    const pos = visible.indexOf(drag.id);
    if (pos >= 0) {
      setAnnounce(
        `Bloco ${HOME_BLOCK_LABELS[drag.id]} agora é o ${pos + 1} de ${visible.length} no Dia de hoje.`,
      );
    }
  }

  /* cada seção da tela inicial é um bloco independente: no modo Editar,
     os blocos ganham alça e setas e a pessoa organiza na ordem que
     preferir; fora dele, funcionam normalmente, sem alças atrapalhando */
  /* dados dos três blocos de movimento da Hoje, usados no bloco
     expandido e no resumo reduzido de cada um recolhido */
  const orderedCommunities = [
    ...state.communities.filter((c) => c.memberIds.includes("me")),
    ...state.communities.filter((c) => !c.memberIds.includes("me")),
  ];
  const firstTopics = orderedCommunities.flatMap((c) =>
    c.topics[0] ? [{ community: c, topic: c.topics[0] }] : [],
  );
  const secondTopics = orderedCommunities.flatMap((c) =>
    c.topics[1] ? [{ community: c, topic: c.topics[1] }] : [],
  );
  const movedTopics = [...firstTopics, ...secondTopics].slice(0, 3);
  const movedListings = state.marketplaceListings.slice(0, 3);
  const sellerName = (listing: MarketplaceListing) =>
    listing.sellerId === "me"
      ? "Você"
      : listing.sellerId === "empresa"
        ? (listing.sellerName ?? "Empresa parceira")
        : (state.friends.find((f) => f.id === listing.sellerId)?.name ??
          "Pessoa da comunidade");
  const latestUpdates = [...state.friends]
    .filter((f) => f.doneToday !== false)
    .sort((a, b) => (a.minutesAgo ?? 999) - (b.minutesAgo ?? 999))
    .slice(0, 3);

  /* cartões personalizáveis da Hoje (no padrão, quatro atalhos:
     foco, corrida, tarefas e saldo), na disposição e na ordem
     escolhidas na Personalização — que fica como está. Eles
     moram num bloco próprio, depois de hábitos e tarefas
     (decisão do Maurício em 18/12/2026); o cálculo dos números
     de cada cartão fica aqui, fora do bloco da chama */
    const weekRuns = state.activities.filter((a) => {
      const ref = simulationReferenceDate(state.simDate);
      const weekStart = addDaysKey(state.simDate, -((ref.getDay() + 6) % 7));
      return (
        a.date >= weekStart &&
        a.date <= addDaysKey(weekStart, 6) &&
        /corrida|correr/i.test(a.type)
      );
    });
    const weekRunKm = weekRuns.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0);
    /* visão rápida da matriz no cartão de tarefas: quantas
       tarefas abertas tem em cada quadrante. As tarefas para
       marcar continuam no bloco Tarefas de hoje, lá embaixo. */
    const quadrantCounts = QUADRANTS.map((q) => ({
      ...q,
      count: state.boards
        .flatMap((b) => b.cards)
        .filter((c) => c.col !== "done" && c.quadrant === q.key).length,
    }));
    /* quarto cartão: saldo e gasto de hoje, vindos das Finanças
       (o resuminho do canto superior esquerdo saiu; fica só aqui).
       Saldo é o acumulado; resultado do mês fica ao abrir. */
    const finTotals = financeTotals(state.finances, state.simDate);
    /* os cartões da tela inicial são os que a pessoa escolheu nas
       Personalização, na disposição e na ordem dela (o padrão é o
       de sempre: quatro); aqui cada opção vira um cartão de
       verdade, com os números reais e toque levando à área certa */
    const homeCardSizes = homeCardSizesFor(state.settings);
    const homeCardIds = sanitizeHomeCards(
      state.settings.homeCards,
      homeCardSizes.length,
      allowedCardIds,
    );
    /* painel fixado no início do Painel interativo
       (20/12/2026, depois): integrado à explicação como um
       bloco só, sempre aberto; os outros ficam minimizados
       embaixo. De partida é o Cumprimento de hábitos e a
       Personalização troca o fixado — o escolhido se adapta à
       explicação e o anterior volta para os minimizados. O
       fixado é sempre o primeiro da lista */
    const pinnedPanelId = sanitizePinnedHomePanel(
      state.settings.homePinnedPanel,
      homeCardIds,
    );
    const orderedHomeCardIds = [
      pinnedPanelId,
      ...homeCardIds.filter((id) => id !== pinnedPanelId),
    ];
    const otherHomeCardIds = orderedHomeCardIds.slice(1);
  const { painelAcoes, homeCardSummaries, homeCardNodes } = montarNosDosPaineis({ onGoCalendar: props.onGoCalendar, onGoHabits: props.onGoHabits, onGoTarefas: props.onGoTarefas, onGoReview: props.onGoReview, onGoGoals: props.onGoGoals, onGoFocus: props.onGoFocus, onGoAtividades: props.onGoAtividades, onGoFinancas: props.onGoFinancas, onGoEvolution: props.onGoEvolution, onGoJuntos: props.onGoJuntos, onGoDesafios: props.onGoDesafios, onGoComunidades: props.onGoComunidades, onGoVidaQuadrinhos: props.onGoVidaQuadrinhos, onGoFerramentas: props.onGoFerramentas, onGoRespiracao: props.onGoRespiracao, onToggleHabit: props.onToggleHabit, onToggleTask: props.onToggleTask, onSelectDailyFocus: props.onSelectDailyFocus, onCheer: props.onCheer, state, onSetAreaView: props.onSetAreaView, focusTodayCount: props.focusTodayCount, focusTodayMinutes: props.focusTodayMinutes, focusMonthCount: props.focusMonthCount, focusMonthMinutes: props.focusMonthMinutes, focusRunning: props.focusRunning, focusPaused: props.focusPaused, focusRemainingSec: props.focusRemainingSec, plant, cappedDone, bonusDone, weekRunKm, weekRuns, finTotals, quadrantCounts, doneCount, todayReview, onGoChamas: props.onGoChamas, nextStep: props.nextStep, onGoQuadros: props.onGoQuadros, onGoJogos: props.onGoJogos, onGoPublicProfile: props.onGoPublicProfile, onGoMarketplace: props.onGoMarketplace, onGoInbox: props.onGoInbox, onGoPrivate: props.onGoPrivate, onOpenAssistant: props.onOpenAssistant, onGoAfiliados: props.onGoAfiliados, onGoEu: props.onGoEu, onGoSettings: props.onGoSettings, onGoSearch: props.onGoSearch });
  /* linha de hábito do Dia de hoje no modo lista: bem
     simplesinha e fina (20/12/2026) — só o nome com um
     iconezinho pequeno na frente, sem linha da semana e
     sem etiqueta; o check
     continua à direita, fácil de bater o dedo, e no feito
     fica o Compartilhar. As informações moram no card.
     Marcado: riscado, embaixo, recolhível. Vale também
     no Modo Simples. */
  const habitRow = (h: (typeof state.habits)[number]) => (
            <li key={h.id} className="relative">
              <button
                type="button"
                aria-pressed={h.doneToday}
                aria-label={`${h.doneToday ? "Desmarcar" : "Marcar"} ${h.name}. ${habitMetaLabel(h)} ${habitChainRule(h)} ${h.weekDone} de ${h.weekTarget} nesta semana. Sequência: ${ticksCaption(h).toLowerCase()}.`}
                onClick={() => props.onToggleHabit(h.id)}
                className="absolute inset-0 h-full w-full"
              />
              <div className="pointer-events-none relative flex min-h-11 w-full items-center gap-2.5 py-2 text-left">
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/20 ${h.doneToday ? "opacity-60 grayscale" : ""}`}
                >
                  <HabitIcon icon={h.icon} size={16} />
                </span>
                <span
                  className={`min-w-0 flex-1 truncate text-base font-semibold leading-tight ${h.doneToday ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {h.name}
                </span>
                {h.doneToday && (
                  <HabitSharePill
                    habitName={h.name}
                    shared={state.myPosts.some(
                      (post) =>
                        post.source === `habit:${h.id}` ||
                        post.title.toLowerCase() === h.name.toLowerCase(),
                    )}
                    onShare={() => props.onShareHabit(h.id)}
                  />
                )}
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    h.doneToday
                      ? "bg-[var(--green-fill)] text-[#0b2417] shadow-[0_6px_18px_rgba(47,224,140,0.35)]"
                      : "border-2 border-[var(--dim)]/50 text-transparent"
                  }`}
                >
                  <Check size={16} strokeWidth={3.2} />
                </span>
              </div>
            </li>
  );

  /* Hábitos de hoje em lista (padrão) ou cardzinho ainda
     limpo, mas com um pouquinho mais de informação
     (20/12/2026): além do nome e da semana, a corrente em
     tracinhos com a leitura dela e as etiquetas quando
     houver. Troca pelo botão ao lado do recolher; marcado
     continua descendo riscado nos dois modos */
  const habitsListMode = state.settings.homeHabitsView !== "cartao";
  const habitCardRow = (h: (typeof state.habits)[number]) => {
    const shared = state.myPosts.some(
      (post) =>
        post.source === `habit:${h.id}` ||
        post.title.toLowerCase() === h.name.toLowerCase(),
    );
    return (
      <li key={h.id}>
        <div
          className={`overflow-hidden rounded-[20px] border shadow-[0_10px_26px_rgba(0,0,0,0.28)] ${
            h.doneToday ? "border-[var(--green-fill)]/40" : "border-[var(--border)]"
          }`}
          style={{
            background: h.doneToday
              ? "radial-gradient(240px 120px at 0% 0%, rgba(47,224,140,0.14), transparent 70%), var(--surface)"
              : "radial-gradient(240px 120px at 0% 0%, rgba(0,220,130,0.07), transparent 70%), var(--surface)",
          }}
        >
          <button
            type="button"
            aria-pressed={h.doneToday}
            aria-label={`${h.doneToday ? "Desmarcar" : "Marcar"} ${h.name}. ${habitMetaLabel(h)}.${!simpleMode && habitLabels(h).length > 0 ? ` Etiquetas: ${habitLabels(h).join(", ")}.` : ""} ${habitChainRule(h)} ${h.weekDone} de ${h.weekTarget} nesta semana. Sequência: ${ticksCaption(h).toLowerCase()}.`}
            onClick={() => props.onToggleHabit(h.id)}
            className="flex w-full items-center gap-3.5 px-3.5 py-3 text-left"
          >
            <span
              aria-hidden
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                h.doneToday
                  ? "bg-[var(--green-fill)] text-[#10240f]"
                  : "bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/20"
              }`}
            >
              <HabitIcon icon={h.icon} size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-base font-semibold leading-tight ${h.doneToday ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {h.name}
              </span>
              <span className="mt-0.5 block truncate text-sm leading-tight text-[var(--dim)]">
                {h.bigGoalId
                  ? "meta maior"
                  : h.weekTarget >= 7
                    ? "todo dia"
                    : `${h.weekTarget}x na semana`}{" "}
                · {h.weekDone}/{h.weekTarget}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="[&>span]:mt-0">
                  <HabitTicks habit={h} onlyTicks />
                </span>
                <span className="text-xs font-semibold leading-tight text-[var(--dim)]">
                  {ticksCaption(h)}
                </span>
              </span>
            </span>
            <span
              aria-hidden
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                h.doneToday
                  ? "bg-[var(--green-fill)] text-[#0b2417] shadow-[0_6px_18px_rgba(47,224,140,0.35)]"
                  : "border-2 border-[var(--dim)]/50 text-transparent"
              }`}
            >
              <Check size={16} strokeWidth={3.2} />
            </span>
          </button>
          <div className="flex flex-wrap items-center gap-2 px-3.5 pb-3 [&>span]:mt-0">
              {!simpleMode && <LabelChips labels={habitLabels(h)} />}
              {h.doneToday && (
                <HabitSharePill
                  habitName={h.name}
                  shared={shared}
                  onShare={() => props.onShareHabit(h.id)}
                />
              )}
              {/* card do hábito na Hoje: selecionar como Foco do
                  dia dali mesmo; na lista simples não aparece */}
              {(!h.doneToday ||
                (dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                  dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === h.id)) && (
                <DailyFocusSelectButton
                  title={h.name}
                  kind="habito"
                  locked={simpleMode && !freeUnlockOpened(state, "foco")}
                  selected={
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                    dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === h.id
                  }
                  onSelect={() => props.onSelectDailyFocus("habito", h.id)}
                />
              )}
          </div>
        </div>
      </li>
    );
  };

  const blocks: Record<HomeBlockId, ReactNode> = {
    /* cartão da chama no padrão visual da foto aprovada
       (20/12/2026), nesta ordem: círculo laranja brilhando
       com a chama, nome e dias seguidos com tracinhos; logo
       abaixo, posição do ranking sem pontos e nível do broto
       lado a lado, cada um clicável para a sua área; depois o
       tempo vivido de ponta a ponta; e o Foco do dia integrado ao mesmo card, logo abaixo (a frase motivacional saiu daqui em 20/12/2026 e mora na Revisão do dia, ligada ao dia anterior).
       Tocar na chama leva à página dela. */
    corrente: <BlocoCorrente onGoChamas={props.onGoChamas} plant={plant} state={state} onToggleLiveSimulation={props.onToggleLiveSimulation} onReplayTutorial={props.onReplayTutorial} simpleMode={simpleMode} competing={competing} onGoRanking={props.onGoRanking} rankPosition={rankPosition} onGoEvolution={props.onGoEvolution} onGoVidaQuadrinhos={props.onGoVidaQuadrinhos} lifeStats={lifeStats} onGoDailyFocus={props.onGoDailyFocus} onToggleDailyFocus={props.onToggleDailyFocus} onFocusDailyNow={props.onFocusDailyNow} />,

    habitos: <BlocoHabitosHoje onGoHabits={props.onGoHabits} cappedDone={cappedDone} state={state} bonusDone={bonusDone} simpleMode={simpleMode} doneCount={doneCount} habitsListMode={habitsListMode} onSetHomeHabitsView={props.onSetHomeHabitsView} habitRow={habitRow} habitCardRow={habitCardRow} doneHabitsOpen={doneHabitsOpen} setDoneHabitsOpen={setDoneHabitsOpen} addingHabit={addingHabit} setAddingHabit={setAddingHabit} onCreateCustomIcon={props.onCreateCustomIcon} onAddHabit={props.onAddHabit} onGoCalendar={props.onGoCalendar} />,

    /* tarefas do dia (matriz de Eisenhower), bloco separado das metas:
       check aqui conclui o cartão nos Quadros, fonte única */
    tarefas: <BlocoTarefasHoje state={state} doneTasksOpen={doneTasksOpen} simpleMode={simpleMode} onSetHomeTasksView={props.onSetHomeTasksView} onToggleTask={props.onToggleTask} onSelectDailyFocus={props.onSelectDailyFocus} setDoneTasksOpen={setDoneTasksOpen} onAddTask={props.onAddTask} onGoTarefas={props.onGoTarefas} />,

    /* revisão do dia: passo opcional, sempre depois de fechar o dia.
       Antes de fechar ela não aparece — nem na tela fixa, nem no modo
       Editar — para a sequência ser a mesma nos dois modos. Cartão com
       a cara da noite: pendente convida (escalas por preencher, semana
       e +5 pontos); feita mostra energia, humor e planejado nas cores do
       diário, o próximo passo escrito e a sequência de revisões. */
    /* Painel interativo (20/12/2026, depois): o painel fixado
       no início mora integrado à explicação, como um bloco só
       e sempre aberto (montado junto da explicação, no fim
       desta tela); aqui embaixo ficam os outros painéis,
       minimizados no padrão, um embaixo do outro. Minimizado
       mostra a informação importante na barrinha; tocar abre o
       detalhe completo (paineis-detalhados.tsx) e a setinha
       minimiza de volta. Reordenar mexe só nos de baixo, sem
       passar por cima do fixado; trocar o fixado, mudar o
       "começa expandido/retraído" e desativar painel é na
       Personalização (botão Personalizar no fim do Painel).
       Os painéis só abrem no Completo: no Simples o botão do
       Painel interativo fica bloqueado (tocar abre a prévia interativa), e a
       escolha salva volta ao trocar de modo. */
    cartoes: <BlocoCartoesHoje otherHomeCardIds={otherHomeCardIds} onMinimizeAllPanels={props.onMinimizeAllPanels} reorganizingWidgets={reorganizingWidgets} setReorganizingWidgets={setReorganizingWidgets} state={state} onToggleHomeCardExpanded={props.onToggleHomeCardExpanded} homeCardSummaries={homeCardSummaries} painelAcoes={painelAcoes} homeCardNodes={homeCardNodes} onMoveHomeCard={props.onMoveHomeCard} />,
    revisao: <BlocoRevisaoHoje state={state} todayReview={todayReview} onGoReview={props.onGoReview} />,

    /* cartão de Metas, mais embaixo: percentual dos checks do plano
       e aviso de atraso; as metas vêm separadas por prazo, cada uma
       na cor do seu prazo (curto verde, médio dourado, longo roxo),
       e tocar numa meta abre direto a página detalhada dela */
    metas: <BlocoMetasHoje state={state} onGoGoals={props.onGoGoals} />,

    proximo: <BlocoProximoHoje nextStep={props.nextStep} />,

    /* Quem já fez hoje, bloco próprio com o nome de sempre:
       recolhe sozinho, com o resumo das três últimas atualizações */
    conquistas: <BlocoConquistasHoje onGoJuntos={props.onGoJuntos} state={state} onOpenProfile={props.onOpenProfile} onCheer={props.onCheer} onConnectFriend={props.onConnectFriend} onOpenPrivateMessages={props.onOpenPrivateMessages} />,

    /* Movimento nas comunidades, bloco próprio: recolhe sozinho,
       com o resumo dos tópicos movimentando */
    comunidades: <BlocoComunidadesHoje onGoComunidades={props.onGoComunidades} movedTopics={movedTopics} state={state} onOpenCommunityTopic={props.onOpenCommunityTopic} />,

    /* Movimento no Marketplace, bloco próprio: recolhe sozinho,
       com o resumo dos anúncios fresquinhos */
    marketplace: <BlocoMarketplaceHoje onGoMarketplace={props.onGoMarketplace} movedListings={movedListings} sellerName={sellerName} />,

    /* cartão de Afiliados de volta ao fim da Hoje, mostrando os
       ganhos: tocar abre o programa completo no Eu. Bloco
       próprio, separado dos atalhos — recolhe e expande por
       conta própria, se a pessoa quiser */
    afiliados: <BlocoAfiliadosHoje onGoAfiliados={props.onGoAfiliados} state={state} />,

    /* atalhos rápidos fechando a tela em quadradinhos menores, em
       grade de três colunas, cada um com a sua cor: começa com
       seis — Metas, Hábitos, Quadros, Tarefas, Calendário e
       Finanças, sem moeda secundária — e a pessoa personaliza
       na Personalização,
       podendo trocar e acrescentar mais. Tocar leva para a
       área, diferente do botão +, que já cria a coisa. Bloco
       próprio: recolhe e expande se a pessoa quiser */
    atalhos: <BlocoAtalhosHoje onGoMarketplace={props.onGoMarketplace} onGoHabits={props.onGoHabits} onGoGoals={props.onGoGoals} onGoRanking={props.onGoRanking} onGoQuadros={props.onGoQuadros} onGoFinancas={props.onGoFinancas} onGoTarefas={props.onGoTarefas} onGoAtividades={props.onGoAtividades} onGoFocus={props.onGoFocus} onGoReview={props.onGoReview} onGoComunidades={props.onGoComunidades} onGoDesafios={props.onGoDesafios} onGoCalendar={props.onGoCalendar} onGoAfiliados={props.onGoAfiliados} state={state} onOpenAssistant={props.onOpenAssistant} />,
  };

  /* quatro atalhos no Dia de hoje, embaixo de hábitos e
     tarefas (decisões de 18 e 19/12/2026; em 20/12/2026
     ficaram na tela de fazer, não no Painel interativo), sem
     repetir o que já está nela (o padrão é Metas, Quadros,
     Atividades e Revisão do dia) e trocáveis na
     Personalização. Ficam fixos embaixo: não são bloco do
     Reorganizar, que mexe só em hábitos e tarefas. */
  const footerShortcutActions: Record<HomeShortcutId, () => void> = {
    marketplace: props.onGoMarketplace,
    habitos: props.onGoHabits,
    metas: props.onGoGoals,
    ranking: props.onGoRanking,
    quadros: props.onGoQuadros,
    financas: props.onGoFinancas,
    tarefas: props.onGoTarefas,
    atividades: props.onGoAtividades,
    foco: props.onGoFocus,
    revisao: props.onGoReview,
    comunidades: props.onGoComunidades,
    desafios: props.onGoDesafios,
    calendario: props.onGoCalendar,
    afiliados: props.onGoAfiliados,
  };
  /* no Simples são só 8 atalhos (20/12/2026, à noite): os 4
     liberados mais úteis, na ordem consolidada, e os 4
     bloqueados de SIMPLE_HOME_BLOCKED_SHORTCUTS; a escolha
     salva maior do Completo fica guardada e volta ao trocar
     de modo */
  const footerShortcutsAll = sanitizeHomeFooterShortcuts(
    state.settings.homeFooterShortcuts,
    allowedShortcutIds,
  );
  const footerShortcuts = simpleMode
    ? footerShortcutsAll.slice(0, 4)
    : footerShortcutsAll;

  return <HojeTela blocks={blocks} simpleMode={simpleMode} editing={editing} state={state} latestUpdates={latestUpdates} movedTopics={movedTopics} movedListings={movedListings} onToggleCollapsed={props.onToggleCollapsed} dragId={dragId} blockEls={blockEls} dragDy={dragDy} moved={moved} startDrag={startDrag} dragRef={dragRef} updateDragPosition={updateDragPosition} endDrag={endDrag} moveBlock={moveBlock} setPainel={setPainel} painel={painel} setEditing={setEditing} announce={announce} effectivePainel={effectivePainel} onReorder={props.onReorder} diaOrder={diaOrder} footerShortcuts={footerShortcuts} footerShortcutActions={footerShortcutActions} onGoSettings={props.onGoSettings} onPatchSettings={props.onPatchSettings} onOpenFreeChest={props.onOpenFreeChest} onOpenSurpriseChest={props.onOpenSurpriseChest} onGoDailyFocus={props.onGoDailyFocus} onGoAtividades={props.onGoAtividades} onGoReview={props.onGoReview} onGoVidaQuadrinhos={props.onGoVidaQuadrinhos} homeCardIds={homeCardIds} pinnedPanelId={pinnedPanelId} painelAcoes={painelAcoes} painelOrder={painelOrder} />;
}

/* Incentivos que a pessoa já recebeu nesta conquista, incluindo o seu
   parabéns e os comentários que você escreveu depois dele */
