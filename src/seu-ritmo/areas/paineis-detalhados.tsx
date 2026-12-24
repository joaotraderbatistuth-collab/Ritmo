/* Painéis detalhados do Painel interativo (20/12/2026): o
   Maurício achou os painéis simplesinhos — minimizado mostra a
   informação importante na barrinha e, ao tocar, abre aqui o
   detalhe de verdade de cada um, no mesmo espírito do painel
   Cumprimento de hábitos: números que importam, barra quando
   ajuda, a lista curta do que está em jogo e a ação ali mesmo
   (marcar hábito/tarefa, incentivar, abrir a meta), sem precisar
   sair da tela. O botão no fim abre a área completa.
   Só leitura das mesmas fontes de cada área (estado único da
   simulação) mais as ações de sempre; nenhum endpoint novo.
   No aplicativo real cada painel lê as tabelas da área dele. */

import type { SimState } from "./estado";

import type { HomeCardId } from "./hoje-catalogo";

import { PertoDeCompletarSemana } from "./perto-de-completar-semana";

import { PainelConstanciaChama, PainelHabitos, PainelPrazoFatal, PainelTarefas } from "./paineis-habitos-tarefas";
import { PainelCorrida, PainelFoco, PainelMetas, PainelRevisao } from "./paineis-revisao-metas";
import { PainelComunidades, PainelDesafios, PainelPlanta, PainelSaldo, PainelVidaSemanas, PainelVitorias } from "./paineis-saldo-social";

export type { PainelAcoes } from "./paineis-pecas";
import type { PainelAcoes } from "./paineis-pecas";

export function PainelDetalhado(props: {
  id: HomeCardId;
  state: SimState;
  acoes: PainelAcoes;
  /* fixado no início: integrado à explicação, sem cartão */
  integrado?: boolean;
}) {
  const { id, state, acoes, integrado } = props;
  const open = () => acoes.onOpenArea(id);
  const allCards = state.boards.flatMap((b) => b.cards);
  const openCards = allCards.filter((c) => c.col !== "done");

  switch (id) {
    case "cumprimento-habitos":
      return (
        <PertoDeCompletarSemana
          integrado={integrado}
          habits={state.habits}
          weekPoints={state.weekPoints}
          listMode={acoes.cumprimentoListMode}
          onSetListMode={acoes.onSetCumprimentoListMode}
          onToggleHabit={acoes.onToggleHabit}
          onOpenHabits={open}
        />
      );

    case "constancia-chama": {
      return <PainelConstanciaChama state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "habitos": {
      return <PainelHabitos state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "tarefas": {
      return <PainelTarefas openCards={openCards} allCards={allCards} state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "prazo-fatal": {
      return <PainelPrazoFatal openCards={openCards} state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "revisao": {
      return <PainelRevisao state={state} integrado={integrado} open={open} />;
    }

    case "metas": {
      return <PainelMetas state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "foco": {
      return <PainelFoco state={state} acoes={acoes} integrado={integrado} open={open} />;
    }

    case "corrida": {
      return <PainelCorrida state={state} integrado={integrado} open={open} />;
    }

    case "saldo": {
      return <PainelSaldo state={state} integrado={integrado} open={open} />;
    }

    case "planta": {
      return <PainelPlanta state={state} integrado={integrado} open={open} />;
    }

    case "vitorias": {
      return <PainelVitorias state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    case "desafios": {
      return <PainelDesafios state={state} integrado={integrado} open={open} />;
    }

    case "comunidades": {
      return <PainelComunidades state={state} integrado={integrado} open={open} />;
    }

    case "vida-semanas": {
      return <PainelVidaSemanas state={state} integrado={integrado} open={open} acoes={acoes} />;
    }

    default:
      return null;
  }
}

