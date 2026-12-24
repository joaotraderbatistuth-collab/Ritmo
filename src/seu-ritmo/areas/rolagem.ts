/* Rolagem que fica onde a pessoa clicou — módulo único
   (auditoria completa aprovada em 20/12/2026).
   Regra geral: clicar dentro da mesma tela não sobe ao topo.
   Vale para Hoje (Dia × Painel, recolher/expandir e ajustar),
   Juntos, Praça, Ferramentas internas, Eu, Personalização,
   lista × cartão, calendários e abrir/voltar de página
   interna. Trocar de aba ou abrir uma ferramenta nova é outra
   tela e abre do topo; ao voltar da ferramenta, o App repõe a
   posição de onde a pessoa saiu. Revelar um formulário que
   nasceu longe do botão continua levando até ele, senão ele
   nasce invisível (atalhos-criacao.ts).
   Regra reforçada em 20/12/2026: clicou em registrar, cai
   direto na parte de registrar, sem ir para cima — sempre cair
   no ponto direto que a pessoa pediu. Vale para Registrar
   atividade (qualquer botão, inclusive o da meta ligada),
   registrar/editar a Revisão do dia (lembrete, botão +,
   histórico) e qualquer criar que nasça longe do toque.
   Padrão travado em 20/12/2026, à noite (pedido do
   Maurício depois de tocar no botão do modo minimalista e a
   tela rolar para o início): sempre que selecionar um botão,
   a tela fica parada no menu onde o botão foi selecionado —
   o botão tocado fica travado no mesmo lugar da tela, mesmo
   se o conteúdo acima dele crescer ou encolher com a troca
   (foi o que acontecia ao ligar/desligar o minimalista: as
   alturas acima mudavam e a tela andava junto). Para isso, o
   módulo lembra o último botão tocado (toque e clique, antes
   de qualquer troca de estado) e usa ele como âncora mesmo
   quando quem chama não passa o elemento — no celular, tocar
   num botão nem sempre foca ele, então confiar só no foco
   deixava a âncora vazia e a tela solta.
   Como funciona: no toque guarda a posição de tudo que está
   rolado e a altura do botão clicado na tela. Depois da troca
   repõe as posições e corrige pelo botão, para ele continuar
   no mesmo lugar. Um mecanismo só e um conjunto só de tempos:
   quadro seguinte, quadro depois, 150 ms e 420 ms (animação
   de entrada/foco). */

export interface ScrollPosition {
  element: Element;
  top: number;
  id?: string;
}

export interface CapturedScroll {
  positions: ScrollPosition[];
  anchor?: Element;
  anchorId?: string;
  /* nome acessível do botão tocado: se a troca remontar o
     botão (elemento novo, sem id), a âncora se reencontra
     pelo nome, que é o mesmo antes e depois */
  anchorLabel?: string;
  anchorTop?: number;
}

/* Compatibilidade de leitura para quem ainda nomeia o tipo
   antigo; código novo usa CapturedScroll. */
export type ScrollPositions = CapturedScroll;

export const SCROLL_RESTORE_DELAYS_MS = [150, 420] as const;

const INTERACTIVE_SELECTOR =
  "button, [role='button'], [role='switch'], a, input, select, textarea, summary";

/* último botão tocado, lembrado antes de qualquer troca de
   estado: é a âncora padrão de toda captura sem elemento
   explícito, para o botão selecionado ficar travado no
   lugar em qualquer menu, sem cada área precisar passar o
   elemento na mão */
let lastInteractedElement: Element | undefined;
let lastInteractedAtMs = 0;
let interactionListenerInstalled = false;

/* janela em que o toque ainda é "este" clique: captura
   programática bem depois do toque (voltar de tela, por
   exemplo) não herda âncora velha de outro lugar */
const LAST_INTERACTION_WINDOW_MS = 2000;

function rememberInteractedElement(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const interactive = target.closest(INTERACTIVE_SELECTOR);
  if (!interactive) return;
  lastInteractedElement = interactive;
  lastInteractedAtMs = Date.now();
}

function installInteractionListener() {
  if (interactionListenerInstalled || typeof document === "undefined") {
    return;
  }
  interactionListenerInstalled = true;
  /* captura, antes do clique valer na área: quando a troca de
     estado acontecer, a âncora já é o botão que a pessoa
     selecionou. Toque (pointerdown) cobre o celular, onde o
     botão tocado nem sempre recebe foco; clique cobre
     teclado e mouse */
  document.addEventListener(
    "pointerdown",
    (event) => rememberInteractedElement(event.target),
    { capture: true, passive: true },
  );
  document.addEventListener(
    "click",
    (event) => rememberInteractedElement(event.target),
    { capture: true, passive: true },
  );
}

function anchorFromEventTarget(target: EventTarget | null): Element | undefined {
  return target instanceof Element
    ? (target.closest(INTERACTIVE_SELECTOR) ?? target)
    : undefined;
}

function defaultAnchor(): Element | undefined {
  installInteractionListener();
  if (
    lastInteractedElement?.isConnected &&
    Date.now() - lastInteractedAtMs <= LAST_INTERACTION_WINDOW_MS
  ) {
    return lastInteractedElement;
  }
  /* sem toque recente (teclado, por exemplo): o elemento
     focado, se for uma ação, é a âncora */
  const focused = document.activeElement;
  return focused instanceof Element && focused !== document.body
    ? anchorFromEventTarget(focused)
    : undefined;
}

/* guarda a posição de tudo que está rolado agora; o elemento
   clicado vira a âncora visual — passado por quem chama, ou
   o último botão tocado, que é o padrão travado */
export function captureScroll(
  anchorOrTarget?: Element | EventTarget | null,
): CapturedScroll {
  installInteractionListener();
  const positions: ScrollPosition[] = [];
  const seen = new Set<Element>();
  const rememberPosition = (element: Element) => {
    if (seen.has(element)) return;
    seen.add(element);
    if (element.scrollTop > 0 && element.scrollHeight > element.clientHeight) {
      positions.push({
        element,
        top: element.scrollTop,
        id: element.id || undefined,
      });
    }
  };
  /* a rolagem da página inteira entra sempre, nomeada: é ela
     que fugia para o início quando o conteúdo acima do botão
     mudava de altura */
  if (document.scrollingElement) {
    rememberPosition(document.scrollingElement);
  }
  document.querySelectorAll("*").forEach(rememberPosition);
  const anchor =
    anchorOrTarget instanceof Element
      ? anchorOrTarget
      : anchorOrTarget
        ? anchorFromEventTarget(anchorOrTarget)
        : defaultAnchor();
  return {
    positions,
    anchor,
    anchorId: anchor?.id || undefined,
    anchorLabel: anchor?.getAttribute("aria-label") || undefined,
    anchorTop: anchor?.getBoundingClientRect().top,
  };
}

function scrollableAncestor(element: Element): Element | null {
  let ancestor = element.parentElement;
  while (ancestor) {
    const style = window.getComputedStyle(ancestor);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      ancestor.scrollHeight > ancestor.clientHeight
    ) {
      return ancestor;
    }
    ancestor = ancestor.parentElement;
  }
  return null;
}

function resolveAnchor(captured: CapturedScroll): Element | null {
  if (captured.anchor?.isConnected) return captured.anchor;
  if (captured.anchorId) {
    const byId = document.getElementById(captured.anchorId);
    if (byId) return byId;
  }
  if (captured.anchorLabel) {
    /* o botão foi remontado pela troca: reencontra pelo nome
       acessível, que não muda ao ligar/desligar */
    let found: Element | null = null;
    document
      .querySelectorAll(INTERACTIVE_SELECTOR)
      .forEach((candidate) => {
        if (
          !found &&
          candidate.getAttribute("aria-label") === captured.anchorLabel
        ) {
          found = candidate;
        }
      });
    if (found) return found;
  }
  return null;
}

/* repõe as posições guardadas, agora e nos quadros seguintes,
   corrigindo pelo botão tocado para ele ficar travado no
   mesmo lugar da tela */
export function restoreScroll(captured: CapturedScroll) {
  if (captured.positions.length === 0 && captured.anchorTop === undefined) {
    return;
  }
  const putBack = () => {
    for (const { element, top, id } of captured.positions) {
      const target = element.isConnected
        ? element
        : id
          ? document.getElementById(id)
          : null;
      if (target) target.scrollTop = top;
    }
    const anchor = resolveAnchor(captured);
    if (anchor && captured.anchorTop !== undefined) {
      const movedBy = anchor.getBoundingClientRect().top - captured.anchorTop;
      if (Math.abs(movedBy) >= 1) {
        const scroller = scrollableAncestor(anchor);
        if (scroller) scroller.scrollTop += movedBy;
        else window.scrollBy(0, movedBy);
      }
    }
  };
  putBack();
  requestAnimationFrame(() => {
    putBack();
    requestAnimationFrame(putBack);
  });
  for (const delay of SCROLL_RESTORE_DELAYS_MS) {
    window.setTimeout(putBack, delay);
  }
}

/* Troca dentro da mesma tela sem rolar: captura, executa a
   troca de estado e repõe ancorado no elemento clicado.
   É a forma preferida em botão que alterna conteúdo. */
export function preserveScrollDuring(
  action: () => void,
  anchorOrTarget?: Element | EventTarget | null,
) {
  const captured = captureScroll(anchorOrTarget);
  action();
  restoreScroll(captured);
}

/* Nome descritivo para alternar um botão mantendo ele no
   lugar; substitui o mecanismo que morava na lista. */
export function toggleKeepingElementInPlace(
  element: Element,
  action: () => void,
) {
  preserveScrollDuring(action, element);
}

/* Abrir outra tela (trocar de aba, abrir ferramenta, entrar no Eu)
   começa do topo, sem herdar a rolagem da tela anterior. É a única
   forma de rolar a página inteira para o início: nenhuma área chama
   window.scrollTo por conta própria, para a regra "clicar dentro da
   mesma tela não sobe" continuar valendo em todo o aplicativo. */
export function scrollPageToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}
