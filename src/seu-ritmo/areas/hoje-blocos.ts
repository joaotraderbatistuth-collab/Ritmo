/* Área: Hoje — blocos da tela inicial, ordem salva e rolagem automática ao arrastar. É só preferência de tela; os números vêm das outras áreas. */
import {
useEffect,
useRef
} from "react";

export type HomeBlockId =
  | "corrente"
  | "habitos"
  | "tarefas"
  /* cartões personalizáveis (no padrão, quatro atalhos), num
     bloco próprio depois de hábitos e tarefas */
  | "cartoes"
  | "revisao"
  | "metas"
  | "proximo"
  /* três blocos com os nomes de sempre, cada um recolhendo
     sozinho com seu resumo: Quem já fez hoje, Movimento nas
     comunidades e Movimento no Marketplace */
  | "conquistas"
  | "comunidades"
  | "marketplace"
  | "afiliados"
  | "atalhos";

export const HOME_BLOCK_LABELS: Record<HomeBlockId, string> = {
  corrente: "Chama",
  habitos: "Hábitos de marcar",
  tarefas: "Tarefas de hoje",
  cartoes: "Cartões",
  revisao: "Revisão do dia",
  metas: "Metas",
  proximo: "Próximo passo",
  conquistas: "Quem já fez hoje",
  comunidades: "Movimento nas comunidades",
  marketplace: "Movimento no Marketplace",
  afiliados: "Programa de afiliados",
  atalhos: "Atalhos rápidos",
};

/* sem bloco da planta na Hoje e sem a frase "Hoje você é Broto"
   no fim do primeiro cartão: a planta mora no Eu e na evolução */
/* Metas mora lá embaixo, logo antes do cartão de Afiliados
   (o dos percentuais), a pedido do Maurício */
export const DEFAULT_HOME_ORDER: HomeBlockId[] = [
  "corrente",
  "habitos",
  "tarefas",
  "cartoes",
  "revisao",
  "proximo",
  "conquistas",
  "comunidades",
  "marketplace",
  "metas",
  "afiliados",
  "atalhos",
];

/* único bloco fixo da Hoje: o primeiro, o da chama (logo
   abaixo do nome, ranking sem pontos e nível do broto
   clicáveis; depois tempo vivido de ponta a ponta e frase do
   dia por último). Hábitos, tarefas e cartões a pessoa
   movimenta no modo Editar, para qualquer posição abaixo
   dele. */
export const PINNED_HOME_BLOCKS: HomeBlockId[] = ["corrente"];

/* Hoje enxuta (decisões do Maurício em 18/12/2026): no cartão da
   chama, pirâmide de informações — chama com o nome dela no topo,
   posição no ranking no meio e dias seguidos por último, cada
   linha mais larga que a de cima; chama só até a frase, com a vida logo
   abaixo e sem botão de hábito nem de tarefa; depois hábitos de
   marcar, tarefas de hoje e os cartões personalizáveis (no
   padrão, quatro cartões, com a Personalização como está) e
   quatro atalhos personalizáveis embaixo dos blocos, sem
   repetir o que já está na Hoje. No Simples (19/12/2026) a
   ordem fixa é chama, hábitos, tarefas e cartões, com os
   atalhos depois deles e o cartão dos baús no final. Saíram
   da Hoje os blocos de Revisão do
   dia, Quem já fez hoje, Movimento nas comunidades, Movimento
   no Marketplace, Próximo passo, Metas, Programa de afiliados e
   o bloco antigo de Atalhos rápidos; as áreas continuam onde
   sempre estiveram (abas de baixo, Ferramentas e Eu). A ordem
   salva dos blocos que saíram fica guardada no estado, sem
   apagar nada, para voltar se ele pedir. */
export const HOME_VISIBLE_BLOCKS: HomeBlockId[] = [
  "corrente",
  "habitos",
  "tarefas",
  "cartoes",
];

/* ordem salva pode vir de versão anterior ou incompleta: mantém o que é
   válido, sem repetir, completa com os blocos que faltarem (na posição
   da ordem padrão) e mantém só o primeiro bloco, o da chama e dos
   cartões, fixo na frente — todos os outros ficam onde a pessoa pôs */
export function sanitizeHomeOrder(raw: unknown): HomeBlockId[] {
  const valid = new Set<string>(DEFAULT_HOME_ORDER);
  const seen = new Set<HomeBlockId>();
  const order: HomeBlockId[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      /* ordem salva da versão do bloco único: ele se abre nos
         três blocos de sempre — Quem já fez hoje, Movimento nas
         comunidades e Movimento no Marketplace — na posição em
         que o bloco único estava */
      const ids: unknown[] =
        item === "movimento"
          ? ["conquistas", "comunidades", "marketplace"]
          : [item];
      for (const id of ids) {
        if (typeof id === "string" && valid.has(id) && !seen.has(id as HomeBlockId)) {
          seen.add(id as HomeBlockId);
          order.push(id as HomeBlockId);
        }
      }
    }
  }
  for (const id of DEFAULT_HOME_ORDER) {
    if (seen.has(id)) continue;
    /* cartões é bloco novo (18/12/2026): ordem salva antiga não
       tem ele, e ele nasce logo depois das tarefas */
    if (id === "cartoes") {
      const tarefasAt = order.indexOf("tarefas");
      if (tarefasAt >= 0) {
        order.splice(tarefasAt + 1, 0, id);
        continue;
      }
    }
    /* bloco que falta entra antes do próximo vizinho da ordem
       padrão que já está na lista (Metas, por exemplo, entra
       logo antes de Afiliados) */
    const at = DEFAULT_HOME_ORDER.slice(DEFAULT_HOME_ORDER.indexOf(id) + 1)
      .map((next) => order.indexOf(next))
      .find((index) => index >= 0);
    if (at !== undefined && at >= 0) order.splice(at, 0, id);
    else order.push(id);
  }
  return [
    ...PINNED_HOME_BLOCKS,
    ...order.filter((id) => !PINNED_HOME_BLOCKS.includes(id)),
  ];
}

/* Arrastar (blocos da tela inicial e cartões dos quadros): enquanto a
   pessoa segura perto da borda de cima ou de baixo da tela, a página
   rola sozinha e a posição do item arrastado é recalculada, para dar
   para levar um bloco ou cartão para longe sem soltar o dedo/mouse. */
export function useEdgeAutoScroll(
  active: boolean,
  getClientY: () => number | null,
  onTick: () => void,
) {
  const getYRef = useRef(getClientY);
  getYRef.current = getClientY;
  const tickRef = useRef(onTick);
  tickRef.current = onTick;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      const y = getYRef.current();
      if (y === null) return;
      const vh = window.innerHeight;
      let delta = 0;
      if (y < 84) delta = -Math.ceil((84 - y) / 4) - 4;
      else if (y > vh - 120) delta = Math.ceil((y - (vh - 120)) / 4) + 4;
      if (delta !== 0) {
        window.scrollBy(0, delta);
        tickRef.current();
      }
    }, 16);
    return () => window.clearInterval(timer);
  }, [active]);
}

/* Assistente pessoal: central de comunicação do app. A conversa com
   o assistente pessoal guarda avisos ocasionais (que moram aqui, com contador de
   não lidas no botãozinho do topo), sugestões e respostas usando os
   dados reais do estado. Aviso entregue não duplica: a chave dele
   fica registrada. */
