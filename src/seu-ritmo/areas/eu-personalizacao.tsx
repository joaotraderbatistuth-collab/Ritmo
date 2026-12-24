/* Eu — Personalização: combinado da chama, etiquetas, aparência e Do seu jeito, painéis, atalhos e opções do +. Separado de eu-configuracoes.tsx na auditoria de 20/12/2026, sem mudar visual nem comportamento; aparência é grátis nos dois modos e a régua mora em areas/acesso.ts. */
import { useFocoDeDialogo } from "./acessibilidade";
import {
DEFAULT_QUICK_ADD,
QUICK_ADD_OPTIONS,
type QuickAddId,
sanitizeQuickAddOptions
} from "./atalhos-criacao";
import {
AreaPagaBloqueada,
Toggle,
type PersonalizacaoSection
} from "./compartilhado";
import { DEFAULT_GOAL_TARGET, GOAL_TARGET_MANY_FROM, MIN_GOAL_TARGET, freeUnlockOpened, isSimpleMode, type SimState } from "./estado";
import {
PersonalizarEtiquetas
} from "./eu-perfil";
import {
captureScroll,
restoreScroll
} from "./rolagem";
import {
focusTotalMode
} from "./foco-total";
import {
FocusTotalChecklist
} from "./foco-total-aviso";
import {
DEFAULT_HOME_FOOTER_SHORTCUTS,
HOME_CARD_ACCESS,
HOME_CARD_OPTIONS,
HOME_SHORTCUT_ACCESS,
HOME_SHORTCUT_OPTIONS,
SIMPLE_HOME_BLOCKED_SHORTCUTS,
homeAccessAllowed,
type HomeCardId,
type HomeCardSize,
type HomeShortcutId,
homeCardSizesFor,
sanitizeHomeCardLayout,
sanitizeHomeCardSizes,
sanitizeHomeCards,
sanitizeHomeFooterShortcuts,
sanitizePinnedHomePanel
} from "./hoje-catalogo";
import {
type Tab
} from "./navegacao-e-voz";
import { ChevronDown, ChevronRight, ChevronUp, GripVertical, LayoutGrid, Pin, BellOff, Hand, Moon, Plug, Plus, RotateCcw, SlidersHorizontal, Sparkles, Sun, Tag, X, ArrowDown, ArrowLeft, ArrowUp, BookOpen } from "lucide-react";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

/* Seletor do combinado da chama: quantos hábitos por dia
   fecham o dia. Um desenho só, usado em dois lugares — Eu,
   aba Perfil, em Meus hábitos, e o cartão "Hábitos para
   fechar o dia" da Personalização, para onde o link da
   explicação da página da chama leva direto (decisão de
   19/12/2026). Atalhos de 1 a 7 e o +/− para qualquer número
   acima: padrão dois, mínimo um (1 hábito só, se a pessoa
   quiser), máximo quantos ela quiser, e mudar para três ou
   mais avisa que a partir de três começa a ficar muito
   hábito, pedindo certeza antes de gravar (21/12/2026).
   Trocar a régua não fecha o dia
   sozinha: bônus, corrente e festa só acontecem marcando
   hábito */
export function SeletorCombinadoChama({
  state,
  setState,
}: {
  state: SimState;
  setState: (s: SimState) => void;
}) {
  /* mudar para três ou mais avisa antes de gravar
     (21/12/2026): a partir de três começa a ficar muito
     hábito para cumprir todo dia e manter a chama acesa */
  const [pendingTarget, setPendingTarget] = useState<number | null>(null);
  const chooseTarget = (n: number) => {
    if (n >= GOAL_TARGET_MANY_FROM && n !== state.goalTarget) {
      setPendingTarget(n);
      return;
    }
    setPendingTarget(null);
    setState({ ...state, goalTarget: n });
  };
  return (
    <>
      {/* seletor do combinado: padrão dois, mínimo um, máximo
          quantos a pessoa quiser, personalizável. Trocar a
          régua não fecha o dia sozinha: bônus, corrente e
          festa só acontecem marcando hábito */}
      <div
        className="mt-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Quantidade de hábitos para fechar o dia e manter a chama acesa"
      >
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={state.goalTarget === n}
            aria-label={`Fechar o dia com ${n} ${n === 1 ? "hábito cumprido" : "hábitos cumpridos"}${n === DEFAULT_GOAL_TARGET ? ", o padrão" : ""}${n === MIN_GOAL_TARGET ? ", o mínimo" : ""}`}
            onClick={() => chooseTarget(n)}
            className={`flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-base font-bold ${state.goalTarget === n ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
          >
            {n}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-label="Diminuir a quantidade de hábitos para fechar o dia"
            disabled={state.goalTarget <= MIN_GOAL_TARGET}
            onClick={() =>
              setState({
                ...state,
                goalTarget: Math.max(MIN_GOAL_TARGET, state.goalTarget - 1),
              })
            }
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-lg font-extrabold text-[var(--dim)] disabled:opacity-35"
          >
            −
          </button>
          <span
            className="min-w-16 text-center text-sm font-bold"
            aria-label={`Combinado atual: ${state.goalTarget} ${state.goalTarget === 1 ? "hábito" : "hábitos"} por dia para fechar o dia`}
          >
            {state.goalTarget} por dia
          </span>
          <button
            type="button"
            aria-label="Aumentar a quantidade de hábitos para fechar o dia"
            onClick={() =>
              chooseTarget(state.goalTarget + 1)
            }
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-lg font-extrabold text-[var(--accent)] disabled:opacity-35"
          >
            +
          </button>
        </span>
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]" role="status">
        {state.goalTarget === DEFAULT_GOAL_TARGET
          ? `Seu combinado é o padrão: ${DEFAULT_GOAL_TARGET} hábitos por dia.`
          : `Seu combinado é ${state.goalTarget} ${state.goalTarget === 1 ? "hábito" : "hábitos"} por dia (o padrão é ${DEFAULT_GOAL_TARGET}).`}
        {` Mínimo ${MIN_GOAL_TARGET} — 1 hábito só, se você quiser — e máximo quantos você quiser.`}
        {state.goalTarget <= MIN_GOAL_TARGET
          ? " Você está no mínimo: abaixo de 1 não dá para baixar."
          : ""}
      </p>
      {pendingTarget !== null && (
        <div role="alert" className="mt-3 rounded-2xl bg-[var(--gold-soft)] px-3.5 py-3 ring-1 ring-[var(--gold)]/50">
          <p className="text-sm leading-relaxed">
            <strong>Tem certeza?</strong> A partir de {GOAL_TARGET_MANY_FROM} hábitos
            começa a ficar muito hábito para cumprir todo dia. Com {pendingTarget},
            fica mais difícil fechar o dia e manter a chama acesa todo dia.
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setState({ ...state, goalTarget: pendingTarget });
                setPendingTarget(null);
              }}
              className="btn-primary min-h-11 flex-1 rounded-full px-4 text-sm font-extrabold"
            >
              Sim, quero {pendingTarget} por dia
            </button>
            <button
              type="button"
              onClick={() => setPendingTarget(null)}
              className="min-h-11 flex-1 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold"
            >
              Manter {state.goalTarget} por dia
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* Personalização é só personalização: combinado da chama
   (quantos hábitos fecham o dia), etiquetas, painéis,
   atalhos, opções do + e Do seu jeito. Identidade e o resto
   dos hábitos moram no Eu, aba Perfil; conectores e backup, na aba Geral, em
   Minha conta; glossário, mapa e segurança,
   em Ajuda e segurança, no fim do Geral. */
export function Personalizacao({
  state,
  setState,
  onBack,
  onReplayTutorial,
  backLabel = "Eu",
  onOpenConectores,
  focusSection = null,
  dialogo = false,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  onReplayTutorial?: () => void;
  /* de onde a pessoa veio: o voltar cai nela e diz o nome dela */
  backLabel?: string;
  /* atalho para os Conectores (Google Agenda, Google Sheets e
     Strava), que moram em Minha conta, na aba Geral */
  onOpenConectores?: () => void;
  /* seção pedida pelo botão Personalizar de onde a pessoa
     estava: abre rolado nela, destacada, sem procurar
     (decisão de 19/12/2026) */
  focusSection?: PersonalizacaoSection | null;
  /* aberta como tela sobreposta (busca/voz/atalhos): foco entra
     nela, Escape volta e o foco retorna a quem abriu; dentro
     do Eu é aba comum e nada disso acontece */
  dialogo?: boolean;
}) {
  const dialogoRef = useFocoDeDialogo<HTMLElement>(onBack, dialogo);
  useEffect(() => {
    if (!focusSection) return;
    /* abre rolada na seção pedida (botões Personalizar de
       cada lugar): repete a
       rolagem nos tempos do mecanismo único de rolagem,
       porque a tela sobreposta monta sob demanda e a
       primeira tentativa pode cair antes de a seção existir
       na altura final — sem isso, abria no topo e a pessoa
       tinha que procurar a seção na mão */
    const scrollToSection = () => {
      document
        .getElementById(`personalizacao-${focusSection}`)
        ?.scrollIntoView({ block: "start" });
    };
    const frame = requestAnimationFrame(scrollToSection);
    const timers = [150, 420].map((delay) =>
      window.setTimeout(scrollToSection, delay),
    );
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [focusSection]);
  const focusedRing = (section: PersonalizacaoSection) =>
    focusSection === section ? " ring-2 ring-[var(--accent)]/70" : "";
  const settings = state.settings;
  /* Personalização abre nos dois modos (auditoria de
     20/12/2026): aparência, combinado da chama e atalhos são
     grátis; etiquetas, painéis/cartões e opções do botão +
     são personalização paga e aparecem bloqueados no Simples,
     sem sumir. O atalho de Conectores continua só no Completo */
  const simpleMode = isSimpleMode(state);
  /* clicar aqui não rola a tela (20/12/2026): desativar um
     painel tira a linha da lista e o navegador jogava a tela
     para outro lugar — guarda a posição e repõe depois da
     troca, em qualquer ajuste da Personalização */
  const patch = (partial: Partial<SimState["settings"]>) => {
    const positions = captureScroll();
    setState({ ...state, settings: { ...settings, ...partial } });
    restoreScroll(positions);
  };

  /* os cartões da tela inicial: a pessoa escolhe a disposição (o
     padrão de oito, seis, cinco, ou a
     personalizada, criando os espaços) e preenche cada espaço com
     uma das opções prontas; escolher uma que já está em outro
     espaço troca as duas, para nunca repetir. A ordem de todas as
     opções fica guardada, então trocar de disposição não perde o
     que ela já tinha escolhido. Regra do Maurício: do jeito que a
     pessoa deixar aqui vira o padrão — a escolha entra no estado
     salvo na hora (com gravação imediata ao fechar) e é esse
     estado que vale ao reabrir e na exportação, nunca o padrão de
     fábrica. */
  /* no Simples, cartões e atalhos só oferecem o gratuito e o
     que os baús já desbloquearam; a escolha salva do Completo
     fica guardada e volta ao alternar (19/12/2026) */
  const unlockedModules = {
    foco: freeUnlockOpened(state, "foco"),
    atividades: freeUnlockOpened(state, "atividades"),
    revisao: freeUnlockOpened(state, "revisao"),
  };
  const allowedCardOptions = simpleMode
    ? HOME_CARD_OPTIONS.filter((o) =>
        homeAccessAllowed(HOME_CARD_ACCESS[o.id], unlockedModules),
      )
    : HOME_CARD_OPTIONS;
  const allowedCardIds = simpleMode
    ? new Set(allowedCardOptions.map((o) => o.id))
    : undefined;
  const allowedShortcutOptions = simpleMode
    ? HOME_SHORTCUT_OPTIONS.filter((o) =>
        homeAccessAllowed(HOME_SHORTCUT_ACCESS[o.id], unlockedModules),
      )
    : HOME_SHORTCUT_OPTIONS;
  const allowedShortcutIds = simpleMode
    ? new Set(allowedShortcutOptions.map((o) => o.id))
    : undefined;
  const homeCards = sanitizeHomeCards(settings.homeCards, HOME_CARD_OPTIONS.length);
  const visibleHomeCards = sanitizeHomeCards(
    settings.homeCards,
    HOME_CARD_OPTIONS.length,
    allowedCardIds,
  );
  const homeCardLayout = sanitizeHomeCardLayout(settings.homeCardLayout);
  const homeCardSizes = homeCardSizesFor(settings);
  const customSizes = sanitizeHomeCardSizes(settings.homeCardSizes);
  /* ativar/desativar cartão da tela inicial (20/12/2026): é só
     aqui, na Personalização. Ativo é quem ocupa um espaço;
     desligar tira o espaço junto e ligar entra no fim,
     minimizado. O painel fixado no início (20/12/2026, depois)
     mora integrado à explicação do Painel, sempre aberto, com
     os outros minimizados embaixo: de partida é o Cumprimento
     de hábitos e aqui a pessoa troca o fixado — o escolhido se
     adapta à explicação e o anterior volta para os
     minimizados. Desligar o fixado passa o lugar para o
     próximo ativo. Mexer aqui vira disposição personalizada,
     para a quantidade ser a que a pessoa ligou; pelo menos um
     cartão fica sempre ligado. */
  const activeHomeCards = visibleHomeCards.slice(0, homeCardSizes.length);
  const pinnedPanelId = sanitizePinnedHomePanel(
    settings.homePinnedPanel,
    activeHomeCards,
  );
  /* trocar o painel fixado no início: o escolhido sobe para a
     frente, aberto e integrado à explicação; o anterior volta
     para os minimizados embaixo, sem mexer nos outros */
  function pinHomePanel(id: HomeCardId) {
    if (id === pinnedPanelId || !activeHomeCards.includes(id)) return;
    const nextIds = [id, ...activeHomeCards.filter((c) => c !== id)];
    patch({
      homePinnedPanel: id,
      homeCards: [...nextIds, ...homeCards.filter((c) => !nextIds.includes(c))],
      homeCardsExpanded: [
        ...(settings.homeCardsExpanded ?? []).filter(
          (c) => c !== id && c !== pinnedPanelId,
        ),
        id,
      ],
    });
    const label =
      HOME_CARD_OPTIONS.find((o) => o.id === id)?.label ?? "Painel";
    const previousLabel =
      HOME_CARD_OPTIONS.find((o) => o.id === pinnedPanelId)?.label ??
      "O painel anterior";
    setCardMoveNote(
      `${label} agora é o painel fixado no início, integrado à explicação. ${previousLabel} voltou para os minimizados embaixo.`,
    );
  }
  /* começa expandido ou retraído (20/12/2026): a mesma escolha que
     o Painel usa — minimizar/expandir lá atualiza aqui. O
     fixado do início está sempre aberto junto da explicação;
     aqui muda o começo dos outros */
  function setPanelStartsExpanded(id: HomeCardId, expanded: boolean) {
    const current = settings.homeCardsExpanded ?? [];
    patch({
      homeCardsExpanded: expanded
        ? [...current.filter((c) => c !== id), id]
        : current.filter((c) => c !== id),
    });
  }
  function toggleHomeCard(id: HomeCardId, on: boolean) {
    if (on) {
      if (activeHomeCards.includes(id)) return;
      /* ligado entra no fim, minimizado; para virar o fixado
         do início, a pessoa toca em Fixar no início */
      const nextIds = [...activeHomeCards, id];
      patch({
        homeCardLayout: "personalizado",
        homeCards: [...nextIds, ...homeCards.filter((c) => !nextIds.includes(c))],
        homeCardSizes: [...homeCardSizes, "metade" as HomeCardSize],
      });
    } else {
      const slot = activeHomeCards.indexOf(id);
      if (slot < 0 || activeHomeCards.length <= 1) return;
      const nextIds = activeHomeCards.filter((c) => c !== id);
      /* desligar o fixado passa o início para o próximo ativo,
         aberto e integrado à explicação */
      const nextPinned =
        id === pinnedPanelId ? nextIds[0] : pinnedPanelId;
      patch({
        homeCardLayout: "personalizado",
        homeCards: [...nextIds, ...homeCards.filter((c) => !nextIds.includes(c))],
        homeCardSizes: homeCardSizes.filter((_, i) => i !== slot),
        homePinnedPanel: nextPinned,
        homeCardsExpanded: [
          ...(settings.homeCardsExpanded ?? []).filter(
            (c) => c !== id && c !== nextPinned,
          ),
          ...(nextPinned ? [nextPinned] : []),
        ],
      });
      if (id === pinnedPanelId && nextPinned) {
        const label =
          HOME_CARD_OPTIONS.find((o) => o.id === nextPinned)?.label ??
          "O próximo painel";
        setCardMoveNote(
          `${label} passou a ser o painel fixado no início, integrado à explicação.`,
        );
      }
    }
  }
  /* arrastar um cartão para outro espaço muda a disposição na
     hora, sem excluir nem readicionar: nas disposições prontas o
     cartão assume o tamanho do espaço de destino; na
     personalizada, o tamanho viaja junto com o cartão */
  const [dragCardSlot, setDragCardSlot] = useState<number | null>(null);
  const dragCardRef = useRef<number | null>(null);
  const [cardMoveNote, setCardMoveNote] = useState<string | null>(null);
  function moveHomeCard(from: number, to: number) {
    if (from === to) return;
    /* painel fixado no início, integrado à explicação: ele não
       sai do lugar e nenhum painel passa por cima — trocar o
       fixado é pelo botão Fixar no início */
    if (activeHomeCards[from] === pinnedPanelId || to === 0) {
      return;
    }
    const nextCards = [...homeCards];
    const [movedCard] = nextCards.splice(from, 1);
    if (!movedCard) return;
    nextCards.splice(to, 0, movedCard);
    if (homeCardLayout === "personalizado") {
      const nextSizes = [...customSizes];
      const [movedSize] = nextSizes.splice(from, 1);
      if (movedSize) nextSizes.splice(to, 0, movedSize);
      patch({ homeCards: nextCards, homeCardSizes: nextSizes });
    } else {
      patch({ homeCards: nextCards });
    }
    const label =
      HOME_CARD_OPTIONS.find((o) => o.id === movedCard)?.label ?? "Cartão";
    setCardMoveNote(`${label} agora é o painel ${to + 1} de ${homeCardSizes.length}.`);
  }
  function startCardDrag(slot: number, e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragCardRef.current = slot;
    setDragCardSlot(slot);
  }
  function moveCardDrag(e: ReactPointerEvent<HTMLButtonElement>) {
    const from = dragCardRef.current;
    if (from === null) return;
    const el = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-home-card-slot]") as HTMLElement | null;
    const to = el ? Number(el.dataset.homeCardSlot) : NaN;
    if (!Number.isInteger(to) || to === from) return;
    moveHomeCard(from, to);
    dragCardRef.current = to;
    setDragCardSlot(to);
  }
  function endCardDrag() {
    dragCardRef.current = null;
    setDragCardSlot(null);
  }

  /* os atalhos embaixo dos blocos da Hoje, nos dois modos: a pessoa
     escolhe cada um entre as áreas do catálogo; escolher um que
     já está em outro espaço troca os dois, sem repetir. O
     padrão não repete o que já está na Hoje (Metas, Quadros,
     Atividades e Revisão do dia). No fim da seção, "Mais
     atalhos" acrescenta outro para quem quiser mais que os
     quatro de partida; o acrescentado dá para tirar, sem nunca
     ficar abaixo dos quatro */
  /* no Simples são só 8 atalhos na Hoje (20/12/2026, à
     noite): aqui escolhem-se os 4 liberados; os outros 4
     (Marketplace, Afiliados, Ranking e Desafios) aparecem
     bloqueados escritos Bloqueado com cadeado. A escolha
     maior do Completo fica guardada e volta ao trocar */
  const footerShortcutsAll = sanitizeHomeFooterShortcuts(
    settings.homeFooterShortcuts,
    allowedShortcutIds,
  );
  const footerShortcuts = simpleMode
    ? footerShortcutsAll.slice(0, 4)
    : footerShortcutsAll;
  const savedFooterShortcuts = sanitizeHomeFooterShortcuts(
    settings.homeFooterShortcuts,
  );
  function chooseFooterShortcut(slot: number, id: HomeShortcutId) {
    const next = [...savedFooterShortcuts];
    const other = next.indexOf(id);
    if (other >= 0 && other !== slot) {
      next[other] = footerShortcuts[slot] ?? next[slot]!;
    }
    next[slot] = id;
    patch({ homeFooterShortcuts: next });
  }
  const nextFooterShortcut = allowedShortcutOptions.find(
    (o) => !footerShortcuts.includes(o.id),
  );
  function addFooterShortcut() {
    if (!nextFooterShortcut) return;
    patch({
      homeFooterShortcuts: [...savedFooterShortcuts, nextFooterShortcut.id],
    });
  }
  function removeFooterShortcut(slot: number) {
    if (footerShortcuts.length <= DEFAULT_HOME_FOOTER_SHORTCUTS.length) return;
    const removed = footerShortcuts[slot];
    patch({
      homeFooterShortcuts: savedFooterShortcuts.filter((id) => id !== removed),
    });
  }

  /* opções do "+": quais aparecem e em que ordem, só entre as que
     já existem; pelo menos uma fica, e a ordem montada fica salva */
  const quickAddSelected = sanitizeQuickAddOptions(settings.quickAddOptions);
  function toggleQuickAdd(id: QuickAddId) {
    if (quickAddSelected.includes(id)) {
      if (quickAddSelected.length <= 1) return;
      patch({ quickAddOptions: quickAddSelected.filter((x) => x !== id) });
    } else {
      patch({ quickAddOptions: [...quickAddSelected, id] });
    }
  }
  function moveQuickAdd(id: QuickAddId, dir: -1 | 1) {
    const index = quickAddSelected.indexOf(id);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= quickAddSelected.length) return;
    const next = [...quickAddSelected];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    patch({ quickAddOptions: next });
  }

  const startTabs: { key: Tab; label: string }[] = [
    { key: "hoje", label: "Hoje" },
    { key: "juntos", label: "Juntos" },
    { key: "comunidades", label: "Comunidades" },
    { key: "ferramentas", label: "Ferramentas" },
    { key: "eu", label: "Eu" },
  ];

  return (
    <main ref={dialogoRef} aria-label="Personalização" className="anim-rise pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label={`Voltar para ${backLabel === "Eu" ? "a área Eu" : `a aba ${backLabel}`}`}
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> {backLabel}
      </button>
      <h1
        className="mt-1 text-2xl font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Personalização
      </h1>
      <p className="mt-1 text-base text-[var(--dim)]">
        Deixe o aplicativo do seu jeito. Tudo aqui vale na hora.
      </p>

      {/* conectores: atalho daqui, porque quem procura em
          configurações acha; a área mora em Minha conta, na aba
          Geral, junto do backup */}
      {onOpenConectores && !simpleMode && (
        <button
          type="button"
          onClick={onOpenConectores}
          aria-label={`Abrir os Conectores: Google Agenda ${state.connections?.calendar ? "conectado" : "não conectado"}, Google Sheets ${state.connections?.sheets ? "conectado" : "não conectado"} e Strava ${state.stravaConnected ? "conectado" : "não conectado"}, em Minha conta, na aba Geral`}
          className="mt-4 flex w-full items-center gap-3.5 rounded-3xl bg-[var(--surface)] px-4 py-3.5 text-left"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
          >
            <Plug size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold leading-tight">
              Conectores
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
              Google Agenda, Google Sheets e Strava —{" "}
              {[
                state.connections?.calendar,
                state.connections?.sheets,
                state.stravaConnected,
              ].filter(Boolean).length}{" "}
              de 3 conectados
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
        </button>
      )}

      {/* personalizar no inicio, com destaque: etiquetas, cartoes,
          atalhos e opcoes do + logo de cara; o restante vem mais
          para baixo */}
      <section
        aria-label="Personalização"
        className="mt-5 rounded-[28px] border border-[var(--accent)]/50 px-4 py-4"
        style={{
          background:
            "linear-gradient(150deg, rgba(0,220,140,0.18), var(--surface) 72%)",
        }}
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_8px_24px_rgba(0,220,140,0.30)]"
          >
            <SlidersHorizontal size={22} aria-hidden />
          </span>
          <div className="min-w-0">
            <h2
              className="text-lg font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Personalização
            </h2>
            <p className="text-sm leading-snug text-[var(--dim)]">
              {simpleMode
                ? "Aparência, quantos hábitos fecham o dia e os atalhos da tela inicial, do seu jeito. Etiquetas, painéis e opções do + são da versão paga e aparecem bloqueados abaixo. Vale na hora e fica como você deixar."
                : "Quantos hábitos fecham o dia, etiquetas, painéis e atalhos da tela inicial e as opções do botão +, do seu jeito. Ligue, desligue e ordene os painéis. Vale na hora e fica como você deixar."}
            </p>
          </div>
        </div>
      </section>

      {/* combinado da chama: quantos hábitos por dia fecham o
          dia — o link da página da chama abre a
          Personalização direto neste cartão, destacado
          (decisão de 19/12/2026). O mesmo seletor mora no Eu,
          aba Perfil, em Meus hábitos; nos dois modos, porque a
          chama é do Simples também */}
      <section
        id="personalizacao-chama"
        aria-label="Hábitos para fechar o dia"
        className={`mt-4 scroll-mt-4 rounded-3xl bg-[var(--surface)] px-4 py-2${focusedRing("chama")}`}
      >
        <h2 className="pt-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Hábitos para fechar o dia
        </h2>
        <div className="py-3.5">
          <p className="text-sm leading-snug text-[var(--dim)]">
            Para a chama ficar acesa, marque pelo menos{" "}
            <strong className="text-[var(--text)]">
              {DEFAULT_GOAL_TARGET} hábitos que você se propôs por dia
            </strong>{" "}
            — esse é o padrão: dois. Você pode personalizar esse
            número aqui: o mínimo é {MIN_GOAL_TARGET} (1 hábito só, se
            você quiser) e o máximo é quantos você quiser; a partir
            de {GOAL_TARGET_MANY_FROM}, começa a ficar muito hábito e a
            tela avisa antes. Trocar aqui não fecha o dia sozinho:
            vale a partir do próximo hábito marcado.
          </p>
          <SeletorCombinadoChama state={state} setState={setState} />
        </div>
      </section>

      {/* etiquetas: criar, renomear, cor, ícone, ordem e excluir.
          Personalização paga: no Simples aparece bloqueada */}
      {simpleMode ? (
        <div id="personalizacao-etiquetas" className={`mt-4 scroll-mt-4${focusedRing("etiquetas")}`}>
          <AreaPagaBloqueada
            icon={Tag}
            name="Etiquetas"
            info="Criar, renomear, trocar cor e ícone, ordenar e excluir etiquetas."
          />
        </div>
      ) : (
        <PersonalizarEtiquetas
          state={state}
          setState={setState}
          focused={focusSection === "etiquetas"}
        />
      )}

      {/* personalização */}
      <section
        id="personalizacao-do-seu-jeito"
        aria-label="Do seu jeito"
        className={`mt-4 rounded-3xl bg-[var(--surface)] px-4 py-2 scroll-mt-4${focusedRing("do-seu-jeito")}`}
      >
        <h2 className="pt-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Do seu jeito
        </h2>
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Aparência</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Modo escuro é o visual de sempre; modo claro troca o fundo e as
            superfícies, mantendo verde e dourado. Grátis nos dois modos —
            nada muda na tela inicial além das cores.
          </p>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label="Aparência do aplicativo: modo escuro ou modo claro"
          >
            {(
              [
                { key: "escuro", label: "Escuro", icon: Moon },
                { key: "claro", label: "Claro", icon: Sun },
              ] as const
            ).map((item) => {
              const selected = (settings.appearance ?? "escuro") === item.key;
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Modo ${item.label.toLowerCase()}${selected ? " (escolhido)" : ""}`}
                  onClick={() => patch({ appearance: item.key })}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold ${selected ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
                >
                  <ItemIcon size={16} aria-hidden /> {item.label}
                </button>
              );
            })}
          </div>
        </div>
        {/* o botãozinho do modo minimalista saiu daqui em
            20/12/2026, à noite: mora depois dos atalhos, no
            final da Hoje (areas/minimalista-hoje.tsx), onde ao
            ativar pergunta se quer também sem competição */}
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Aba ao abrir o aplicativo</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Onde você cai quando abre o Seu Ritmo.
          </p>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label="Aba inicial ao abrir o aplicativo"
          >
            {startTabs.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={(settings.startTab ?? "hoje") === item.key}
                aria-label={`Abrir o aplicativo na aba ${item.label}`}
                onClick={() => patch({ startTab: item.key })}
                className={`flex h-11 items-center justify-center rounded-full px-4 text-sm font-bold ${(settings.startTab ?? "hoje") === item.key ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {/* a opção de voltar ao menu inferior anterior saiu
            em 20/12/2026, à noite: fica só o menu atual, reto
            e sofisticado, como única opção */}
        <div className="divide-y divide-[var(--border)]">
          <Toggle
            label="Texto maior"
            hint="Letras um pouco maiores em todo o aplicativo, para ler sem esforço"
            value={Boolean(settings.largeText)}
            onChange={(v) => patch({ largeText: v })}
          />
          <Toggle
            label="Ocultar valores na tela inicial"
            hint={
              simpleMode
                ? "Saldo, resultado, gastos e recorrentes viram ••• nos cartões da Hoje do Completo; em Finanças continuam visíveis"
                : "Saldo, resultado, gastos e recorrentes viram ••• nos cartões da Hoje; em Finanças continuam visíveis"
            }
            value={Boolean(settings.hideMoney)}
            onChange={(v) => patch({ hideMoney: v })}
          />
        </div>
        {/* lembrete da Revisão do dia (20/12/2026): notificação
            lá em cima no horário programado, sem alerta na
            tela; tocar abre direto a Revisão, sem abrir o
            assistente. Alerta na tela, só para algo bem
            importante */}
        <div className="border-t border-[var(--border)] py-3.5">
          <Toggle
            label="Lembrete da Revisão do dia"
            hint="No horário escolhido, o assistente lembra como notificação lá em cima — sem alerta na tela. Tocando nela, você cai direto na Revisão do dia, sem abrir o assistente. Alerta na tela, só para algo bem importante."
            value={settings.reviewReminder !== false}
            onChange={(v) => patch({ reviewReminder: v })}
          />
          {settings.reviewReminder !== false && (
            <div className="mt-1">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="personalizacao-lembrete-revisao-horario"
                  className="whitespace-nowrap text-base font-semibold"
                >
                  Horário do lembrete
                </label>
                <input
                  id="personalizacao-lembrete-revisao-horario"
                  type="time"
                  aria-label="Horário do lembrete da Revisão do dia"
                  value={settings.reviewReminderTime ?? "19:30"}
                  onChange={(e) => {
                    if (e.target.value) patch({ reviewReminderTime: e.target.value });
                  }}
                  className="min-h-11 shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-base font-bold outline-none focus:border-[var(--accent)]"
                />
              </div>
              <p className="mt-1.5 text-sm text-[var(--dim)]">
                Padrão 19:30, uma vez por dia, só se a revisão ainda não foi feita.
              </p>
            </div>
          )}
        </div>
        {/* foco total no Pomodoro (20/12/2026): automático
            desativa sozinho o que dá dentro do aplicativo;
            manual deixa tudo com a pessoa. A lista do celular
            é manual nos dois, e o texto diz o limite */}
        <div className="border-t border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Foco total no Pomodoro</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Ao começar um ciclo do Foco rápido, o aplicativo avisa para
            desligar tudo que tire seu foco. Aqui você escolhe se o que dá
            para desativar automático desativa sozinho, ou se você prefere
            desativar tudo manual.
          </p>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label="Foco total no Pomodoro: desativar automático ou tudo manual"
          >
            {(
              [
                { key: "automatico", label: "Automático", icon: BellOff },
                { key: "manual", label: "Tudo manual", icon: Hand },
              ] as const
            ).map((item) => {
              const selected = focusTotalMode(state) === item.key;
              const ItemIcon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Foco total ${item.label.toLowerCase()}${selected ? " (escolhido)" : ""}`}
                  onClick={() => patch({ focusTotalMode: item.key })}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold ${selected ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
                >
                  <ItemIcon size={16} aria-hidden /> {item.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
            {focusTotalMode(state) === "automatico"
              ? "No automático, durante o ciclo os avisos internos do Seu Ritmo — assistente, mensagens, lembrete da Revisão e avisos de pontos — ficam silenciados sozinho e voltam quando o ciclo termina."
              : "No manual, nada é desativado sozinho: nem os avisos internos do Seu Ritmo. Você desliga tudo na mão, do seu jeito."}{" "}
            Nesta simulação, o aplicativo não controla o Não Perturbe, as
            notificações nem a internet do celular — essa parte é a lista
            abaixo, feita por você antes de começar. No aplicativo real, isso
            se liga ao aparelho com a sua permissão.
          </p>
          <details className="mt-2">
            <summary
              aria-label="Ver a lista do que desligar no celular para focar sem interrupção"
              className="flex min-h-11 cursor-pointer items-center text-base font-bold text-[var(--accent)]"
            >
              Lista do que desligar no celular
            </summary>
            <FocusTotalChecklist />
          </details>
        </div>
      </section>

      {/* Painéis da tela inicial (20/12/2026, pedido do Maurício):
          ligar/desligar o painel inteiro, ordenar os de baixo e
          trocar qual painel fica fixado no início, integrado à
          explicação do Painel e sempre aberto — o anterior volta
          para os minimizados. Minimizar/expandir cada painel de
          baixo (fechar só ele) é no Painel interativo. */}
      {simpleMode ? (
        <div id="personalizacao-cartoes" className={`mt-4 scroll-mt-4${focusedRing("cartoes")}`}>
          <AreaPagaBloqueada
            icon={LayoutGrid}
            name="Painéis da tela inicial"
            info="Trocar o painel fixado no início, ligar, desligar, ordenar e escolher como cada painel começa no Painel interativo."
          />
        </div>
      ) : (
      <section
        id="personalizacao-cartoes"
        aria-label="Painéis da tela inicial"
        className={`mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4 scroll-mt-4${focusedRing("cartoes")}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Painéis da tela inicial
          </h2>
          <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--gold)]">
            {activeHomeCards.length} aparecendo
          </span>
        </div>
        <p className="mt-0.5 text-sm text-[var(--dim)]">
          O primeiro painel fica <strong className="text-[var(--text)]">fixado no início</strong> do
          Painel interativo, integrado à explicação e sempre aberto —
          de partida é o Cumprimento de hábitos. Para trocar, toque em{" "}
          <strong className="text-[var(--text)]">Fixar no início</strong> no painel que você
          quer lá: ele se adapta à explicação e o anterior volta para
          os minimizados embaixo. Ligar ou desligar o painel inteiro,
          ordenar os de baixo e escolher se cada um já começa
          expandido ou retraído também é aqui: desligado, ele some do
          Painel; ligado, volta no fim, minimizado. Desligar o fixado
          passa o início para o próximo painel. Reordene os de baixo
          com as setinhas ou arrastando pela alça — a mesma ordem vale
          no Painel. Minimizar no Painel fecha só aquele painel e
          atualiza a escolha aqui.
        </p>
        {cardMoveNote && (
          <p aria-live="polite" className="mt-2 rounded-2xl bg-[var(--green-soft)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            {cardMoveNote}
          </p>
        )}

        <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">Aparecendo no Painel</h3>
        <div className="mt-2 space-y-2">
          {activeHomeCards.map((id, slot) => {
            const option = allowedCardOptions.find((o) => o.id === id);
            if (!option) return null;
            const Icon = option.icon;
            const onlyOne = activeHomeCards.length <= 1;
            return (
              <div
                key={id}
                data-home-card-slot={slot}
                className={`rounded-3xl border bg-[var(--bg)] px-3 py-2.5 ${dragCardSlot === slot ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
              >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={id === pinnedPanelId}
                  aria-label={
                    id === pinnedPanelId
                      ? `Painel ${option.label} fixado no início, integrado à explicação, não dá para mover`
                      : `Arrastar o painel ${option.label} para reordenar (posição ${slot + 1} de ${activeHomeCards.length}); setas para cima e para baixo também movem`
                  }
                  onPointerDown={(e) => startCardDrag(slot, e)}
                  onPointerMove={moveCardDrag}
                  onPointerUp={endCardDrag}
                  onPointerCancel={endCardDrag}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" && slot > 0) {
                      e.preventDefault();
                      moveHomeCard(slot, slot - 1);
                    } else if (e.key === "ArrowDown" && slot < activeHomeCards.length - 1) {
                      e.preventDefault();
                      moveHomeCard(slot, slot + 1);
                    }
                  }}
                  className="flex min-h-11 w-8 shrink-0 touch-none items-center justify-center text-[var(--dim)] disabled:text-[var(--gold)]"
                >
                  {id === pinnedPanelId ? (
                    <Pin size={16} aria-hidden />
                  ) : (
                    <GripVertical size={18} aria-hidden />
                  )}
                </button>
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-sm font-extrabold text-[var(--accent)]">
                  {slot + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-base font-bold">
                    <Icon size={16} aria-hidden className="text-[var(--accent)]" />
                    <span className="min-w-0">{option.label}</span>
                  </span>
                  <span className="block text-sm text-[var(--dim)]">
                    {option.hint}
                    {id === pinnedPanelId
                      ? " · fixado no início, junto da explicação"
                      : ""}
                  </span>
                </span>
                <button
                  type="button"
                  aria-pressed={true}
                  aria-label={`Desligar o painel ${option.label}`}
                  disabled={onlyOne}
                  onClick={() => toggleHomeCard(id, false)}
                  className="relative h-11 w-14 shrink-0 disabled:opacity-40"
                >
                  <span aria-hidden className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-full bg-[var(--accent)]" />
                  <span aria-hidden className="absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white" style={{ left: 26 }} />
                </button>
              </div>
              {/* Começa expandido/retraído em linha própria, sem
                  quebrar o texto dos botões; as setas de mover
                  ficam na linha de baixo. O fixado do início não
                  tem "começa": ele está sempre aberto, integrado
                  à explicação */}
              {id === pinnedPanelId ? (
                <p className="mt-2 flex items-center gap-1.5 rounded-2xl bg-[var(--gold-soft)] px-3 py-2.5 text-sm font-bold text-[var(--gold)]">
                  <Pin size={16} aria-hidden /> Fixado no início — sempre
                  aberto, junto da explicação do Painel.
                </p>
              ) : (
              <div
                role="group"
                aria-label={`Como o painel ${option.label} começa no Painel interativo`}
                className="mt-2 flex items-center gap-2"
              >
                <span className="shrink-0 text-sm font-semibold text-[var(--dim)]">
                  Começa
                </span>
                {(
                  [
                    { expanded: true, label: "Expandido" },
                    { expanded: false, label: "Retraído" },
                  ] as const
                ).map((choice) => {
                  const selected =
                    (settings.homeCardsExpanded ?? []).includes(id) ===
                    choice.expanded;
                  return (
                    <button
                      key={choice.label}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`Painel ${option.label} começa ${choice.label.toLowerCase()}`}
                      onClick={() =>
                        setPanelStartsExpanded(id, choice.expanded)
                      }
                      className={`min-h-11 min-w-0 flex-1 whitespace-nowrap rounded-full px-2 text-sm font-extrabold ${
                        selected
                          ? "btn-primary"
                          : "border border-[var(--border)] bg-[var(--surface-2)] text-[var(--dim)]"
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
              )}
              <div className="mt-1.5 flex items-center gap-1">
                <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--dim)]">
                  {id === pinnedPanelId
                    ? "Fixado no início, não move"
                    : "Mover de lugar"}
                </span>
                {id !== pinnedPanelId && (
                  <button
                    type="button"
                    aria-label={`Fixar o painel ${option.label} no início do Painel interativo, integrado à explicação; o painel fixado atual volta para os minimizados`}
                    onClick={() => pinHomePanel(id)}
                    className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-[var(--gold-soft)] px-3.5 text-sm font-extrabold text-[var(--gold)] ring-1 ring-[var(--gold)]/40"
                  >
                    <Pin size={16} aria-hidden /> Fixar no início
                  </button>
                )}
                  <button
                    type="button"
                    aria-label={`Subir o painel ${option.label}`}
                    disabled={slot <= 1}
                    onClick={() => moveHomeCard(slot, slot - 1)}
                    className="flex min-h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-30"
                  >
                    <ChevronUp size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Descer o painel ${option.label}`}
                    disabled={
                      slot === activeHomeCards.length - 1 ||
                      id === pinnedPanelId
                    }
                    onClick={() => moveHomeCard(slot, slot + 1)}
                    className="flex min-h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)] disabled:opacity-30"
                  >
                    <ChevronDown size={18} aria-hidden />
                  </button>
              </div>
              </div>
            );
          })}
        </div>
        {activeHomeCards.length <= 1 && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Pelo menos um painel fica sempre ligado.
          </p>
        )}

        {allowedCardOptions.some((o) => !activeHomeCards.includes(o.id)) && (
          <>
            <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">Desligados</h3>
            <div className="mt-2 space-y-2">
              {allowedCardOptions
                .filter((o) => !activeHomeCards.includes(o.id))
                .map((option) => {
                  const Icon = option.icon;
                  return (
                    <div
                      key={option.id}
                      className="flex items-center gap-2 rounded-3xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 opacity-80"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-base font-bold">
                          <Icon size={16} aria-hidden className="text-[var(--accent)]" />
                          <span className="min-w-0">{option.label}</span>
                        </span>
                        <span className="block text-sm text-[var(--dim)]">{option.hint}</span>
                      </span>
                      <button
                        type="button"
                        aria-pressed={false}
                        aria-label={`Ligar o painel ${option.label}`}
                        onClick={() => toggleHomeCard(option.id, true)}
                        className="relative h-11 w-14 shrink-0"
                      >
                        <span aria-hidden className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-full bg-[var(--border)]" />
                        <span aria-hidden className="absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white" style={{ left: 4 }} />
                      </button>
                    </div>
                  );
                })}
            </div>
          </>
        )}
      </section>
      )}

      {/* atalhos embaixo dos blocos da Hoje */}
      <section
        id="personalizacao-atalhos"
        aria-label="Atalhos embaixo dos blocos"
        className={`mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4 scroll-mt-4${focusedRing("atalhos")}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Atalhos embaixo dos blocos
          </h2>
          <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--gold)]">
            {simpleMode
              ? `${footerShortcuts.length + SIMPLE_HOME_BLOCKED_SHORTCUTS.length} atalhos`
              : `${footerShortcuts.length} atalhos`}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-[var(--dim)]">
          {"No Dia de hoje, embaixo de hábitos e tarefas, ficam os atalhos para as áreas que você mais usa"}
          {simpleMode
            ? " — os baús ficam na Hoje, abaixo dos atalhos"
            : ""}
          {simpleMode
            ? ". No Simples são só 8 atalhos: os 4 liberados que você escolhe aqui, só com áreas gratuitas ou já desbloqueadas pelos baús, e 4 bloqueados escritos Bloqueado com cadeado — Marketplace, Afiliados, Ranking e Desafios"
            : ". Começa com quatro — Metas, Quadros, Atividades e Revisão do dia, sem repetir o que já está na Hoje"}
          . Escolha cada um; escolher um que já está
          em outro espaço troca os dois de posição.
          {simpleMode
            ? " Vale na hora."
            : " Quer mais? No fim da lista, toque em Mais atalhos. Vale na hora."}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {footerShortcuts.map((shortcutId, slot) => {
            const option = HOME_SHORTCUT_OPTIONS.find(
              (o) => o.id === shortcutId,
            );
            const OptionIcon = option?.icon ?? Sparkles;
            return (
              <div
                key={shortcutId}
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3"
              >
                <label
                  htmlFor={`config-atalho-${slot}`}
                  className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-[var(--dim)]"
                >
                  <OptionIcon
                    size={16}
                    className="shrink-0"
                    style={{ color: option?.color }}
                    aria-hidden
                  />
                  Atalho {slot + 1}
                </label>
                <select
                  id={`config-atalho-${slot}`}
                  aria-label={`Atalho ${slot + 1} embaixo dos blocos da Hoje: escolher entre as ${allowedShortcutOptions.length} áreas liberadas${simpleMode ? "; as da versão paga aparecem bloqueadas na lista" : ""}`}
                  value={shortcutId}
                  onChange={(e) =>
                    chooseFooterShortcut(slot, e.target.value as HomeShortcutId)
                  }
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2.5 font-semibold text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {HOME_SHORTCUT_OPTIONS.map((o) => {
                    const allowed = allowedShortcutOptions.some(
                      (option) => option.id === o.id,
                    );
                    return (
                      <option key={o.id} value={o.id} disabled={!allowed}>
                        {allowed ? o.label : `${o.label} — bloqueado · somente versão paga`}
                      </option>
                    );
                  })}
                </select>
                {footerShortcuts.length >
                  DEFAULT_HOME_FOOTER_SHORTCUTS.length && (
                  <button
                    type="button"
                    onClick={() => removeFooterShortcut(slot)}
                    aria-label={`Tirar o atalho ${slot + 1}, ${option?.label ?? "atalho"}, dos atalhos embaixo dos blocos`}
                    className="mt-1 flex min-h-11 items-center gap-1 px-1 text-sm font-medium text-[var(--dim)]"
                  >
                    <X size={16} aria-hidden /> Tirar
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {/* no fim da lista: quem quiser mais que os quatro de
            partida acrescenta aqui, um de cada vez, até o
            catálogo inteiro — só no Completo; no Simples ficam
            os 8 (4 liberados + 4 bloqueados) */}
        {simpleMode ? (
          <p className="mt-3 text-center text-sm text-[var(--dim)]">
            Bloqueados no Simples, escritos Bloqueado com cadeado na
            Hoje: Marketplace, Afiliados, Ranking e Desafios — eles
            abrem no Completo.
          </p>
        ) : nextFooterShortcut ? (
          <button
            type="button"
            onClick={addFooterShortcut}
            aria-label={`Mais atalhos: acrescentar um atalho embaixo dos blocos da Hoje, o próximo é ${nextFooterShortcut.label}, e dá para trocar depois`}
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border)] px-4 py-3 text-base font-bold text-[var(--accent)]"
          >
            <Plus size={18} strokeWidth={3} aria-hidden /> Mais atalhos
          </button>
        ) : (
          <p className="mt-3 text-center text-sm text-[var(--dim)]">
            Todas as áreas já estão nos atalhos.
          </p>
        )}
      </section>

      {/* opções do botão +: personalização paga, bloqueada no Simples */}
      {simpleMode ? (
        <div id="personalizacao-opcoes-mais" className={`mt-4 scroll-mt-4${focusedRing("opcoes-mais")}`}>
          <AreaPagaBloqueada
            icon={Plus}
            name="Opções do botão +"
            info="Escolher quais opções aparecem ao tocar no + e a ordem delas."
          />
        </div>
      ) : (
      <section
        id="personalizacao-opcoes-mais"
        aria-label="Opções do botão adicionar"
        className={`mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4 scroll-mt-4${focusedRing("opcoes-mais")}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Opções do botão +
            </h2>
            <p className="mt-0.5 text-sm text-[var(--dim)]">
              Escolha quais opções aparecem ao tocar no + e a ordem delas, com as
              setinhas. Só opções que já existem no aplicativo — nada inventado.
              Pelo menos uma fica.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--gold)]">
            {quickAddSelected.length} de {QUICK_ADD_OPTIONS.length}
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {[
            ...quickAddSelected.map(
              (id) => QUICK_ADD_OPTIONS.find((o) => o.id === id)!,
            ),
            ...QUICK_ADD_OPTIONS.filter((o) => !quickAddSelected.includes(o.id)),
          ].map((option) => {
            const position = quickAddSelected.indexOf(option.id);
            const selected = position >= 0;
            const OptionIcon = option.icon;
            const lastOne = selected && quickAddSelected.length <= 1;
            return (
              <li
                key={option.id}
                className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${
                  selected ? "bg-[var(--surface-2)]" : "bg-[var(--surface-2)]/50 opacity-70"
                }`}
              >
                <span
                  aria-hidden
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    selected
                      ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                      : "bg-[var(--surface)] text-[var(--dim)]"
                  }`}
                >
                  <OptionIcon size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {option.label}
                  </span>
                  <span className="block text-xs text-[var(--dim)]">
                    {selected ? `${position + 1}ª no +` : "fora do +"}
                  </span>
                </span>
                {selected && (
                  <>
                    <button
                      type="button"
                      aria-label={`Subir ${option.label} na ordem do botão adicionar`}
                      disabled={position === 0}
                      onClick={() => moveQuickAdd(option.id, -1)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] disabled:opacity-30"
                    >
                      <ArrowUp size={18} aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={`Descer ${option.label} na ordem do botão adicionar`}
                      disabled={position === quickAddSelected.length - 1}
                      onClick={() => moveQuickAdd(option.id, 1)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] disabled:opacity-30"
                    >
                      <ArrowDown size={18} aria-hidden />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-label={
                    lastOne
                      ? `${option.label} é a única opção do botão adicionar e precisa ficar`
                      : selected
                        ? `Tirar ${option.label} do botão adicionar`
                        : `Pôr ${option.label} no botão adicionar`
                  }
                  disabled={lastOne}
                  onClick={() => toggleQuickAdd(option.id)}
                  className="flex h-11 shrink-0 items-center disabled:opacity-50"
                >
                  <span
                    aria-hidden
                    className={`relative h-8 w-14 rounded-full transition-colors ${
                      selected ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                    }`}
                  >
                    <span
                      className="absolute top-1 h-6 w-6 rounded-full bg-white transition-all"
                      style={{ left: selected ? 26 : 4 }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          aria-label="Voltar às opções padrão do botão adicionar: todas as nove, na ordem de sempre"
          onClick={() => patch({ quickAddOptions: [...DEFAULT_QUICK_ADD] })}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] py-3 text-sm font-bold text-[var(--accent)]"
        >
          <RotateCcw size={16} aria-hidden /> Voltar ao padrão (todas)
        </button>
      </section>
      )}

      {onReplayTutorial && (
        <button
          type="button"
          onClick={onReplayTutorial}
          aria-label="Abrir o tutorial inicial de novo"
          className="mt-4 flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <BookOpen size={16} aria-hidden /> Tutorial inicial de novo
        </button>
      )}

    </main>
  );
}

