/* SIMULAÇÃO — cenários de teste do protótipo (20/12/2026).
   Atalhos para chegar nas regras difíceis de alcançar jogando
   (baú surpresa de domingo, baú esperando, pergunta do
   congelamento) sem avançar semanas na mão. Isto é ferramenta
   de teste da simulação: NÃO vai para o aplicativo real e sai
   inteiro na exportação para o sócio (ver FLUXOS.md e
   ENTREGA-AO-SOCIO.md). Nenhuma regra do produto mora aqui —
   cada cenário só arruma o estado para a regra de verdade
   (areas/estado.ts, areas/congelamentos.tsx) aparecer. */
import { useState } from "react";
import { FlaskConical } from "lucide-react";
import type { SimState } from "./estado";
import { addDaysKey } from "./formatacao";
import { LEVELS, levelIndexFor } from "./gamificacao";

export interface CenarioSimulacao {
  id: string;
  titulo: string;
  descricao: string;
  aplicar: (state: SimState) => SimState;
}

/* próximo domingo a partir do dia da simulação (hoje, se já
   for domingo) */
function proximoDomingo(key: string): string {
  const dia = new Date(`${key}T12:00:00`).getDay();
  return addDaysKey(key, (7 - dia) % 7);
}

export const CENARIOS_SIMULACAO: CenarioSimulacao[] = [
  {
    id: "domingo-bau-surpresa",
    titulo: "Domingo do baú surpresa",
    descricao:
      "Modo Simples, planta no Galhinho, ainda com módulo para escolher nos baús, num domingo: o baú surpresa aparece para abrir.",
    aplicar: (state) => ({
      ...state,
      simDate: proximoDomingo(state.simDate),
      points: LEVELS[3]?.points ?? 1800,
      freeUnlocksOpened: ["baus", "foco", "atividades"],
      surpriseChestOpened: false,
      doublePointsUntil: null,
      settings: { ...state.settings, appMode: "simples" },
    }),
  },
  {
    id: "primeiro-bau-esperando",
    titulo: "Primeiro baú esperando",
    descricao:
      "Planta no Broto e nenhum módulo liberado ainda: o baú da área de baús fica esperando abrir, como no começo do gratuito.",
    aplicar: (state) => ({
      ...state,
      points: LEVELS[1]?.points ?? 150,
      freeUnlocksOpened: [],
      surpriseChestOpened: false,
      doublePointsUntil: null,
      settings: { ...state.settings, appMode: "simples" },
    }),
  },
  {
    id: "perto-de-subir",
    titulo: "Perto de subir de nível",
    descricao:
      "Faltam 10 pontos para o próximo estágio da planta: marcar um hábito e fechar o dia já faz subir, para ver a celebração.",
    aplicar: (state) => {
      const proximo = LEVELS[levelIndexFor(state.points) + 1];
      if (!proximo) return state;
      return { ...state, points: Math.max(0, proximo.points - 10) };
    },
  },
  {
    id: "ontem-escapou",
    titulo: "Ontem escapou (congelamento)",
    descricao:
      "O dia de ontem não fechou e a pergunta do congelamento aparece, com 1 congelamento do mês disponível para gastar ou recomeçar.",
    aplicar: (state) => ({
      ...state,
      streak: Math.max(state.streak, 5),
      todayClosed: false,
      streakFreezeMonth: state.simDate.slice(0, 7),
      streakFreezesUsed: 1,
      streakFreezesBonus: 0,
      streakFrozenDate: null,
      streakFreezePending: {
        missedDate: addDaysKey(state.simDate, -1),
        streakAtRisk: Math.max(state.streak, 5),
      },
    }),
  },
];

export function CenariosSimulacao({
  state,
  setState,
}: {
  state: SimState;
  setState: (s: SimState) => void;
}) {
  const [aplicado, setAplicado] = useState<string | null>(null);
  return (
    <div className="mt-4 border-t border-[var(--border)] pt-3.5">
      <h3 className="flex items-center gap-1.5 text-base font-extrabold">
        <FlaskConical size={16} aria-hidden className="text-[var(--accent)]" />
        Cenários para testar
      </h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Atalhos só desta simulação, para ver as regras difíceis sem jogar
        semanas. Não vão para o aplicativo real. Aplicar mexe nos pontos e
        no dia da simulação — o backup continua valendo se quiser voltar.
      </p>
      <div className="mt-3 flex flex-col gap-2.5">
        {CENARIOS_SIMULACAO.map((cenario) => (
          <button
            key={cenario.id}
            type="button"
            aria-label={`Aplicar cenário de teste: ${cenario.titulo}. ${cenario.descricao}`}
            onClick={() => {
              setState(cenario.aplicar(state));
              setAplicado(cenario.titulo);
            }}
            className="rounded-3xl bg-[var(--surface-2)] px-4 py-3 text-left"
          >
            <span className="block text-base font-bold">{cenario.titulo}</span>
            <span className="mt-0.5 block text-sm text-[var(--dim)]">
              {cenario.descricao}
            </span>
          </button>
        ))}
      </div>
      {aplicado && (
        <p className="mt-2.5 text-sm font-semibold text-[var(--accent)]" role="status">
          Cenário aplicado: {aplicado}. Olhe a Hoje e os baús para ver a regra.
        </p>
      )}
    </div>
  );
}
