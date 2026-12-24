/* Área: metas maiores — tipo da meta (21/90/365 dias). No aplicativo real: `goals` e `goal_steps`. */

/* Tipo do plano gerado pela IA (decisão de 19/12/2026: plano
   prático conforme a meta, nunca faixa de dias em meta
   repetida): ritual-diario = ritual para repetir a cada dia;
   simples = plano curto e direto; progressivo = marcos em
   ordem. Plano antigo, sem tipo, é tratado como progressivo */
export type GoalPlanKind = "ritual-diario" | "simples" | "progressivo";

export const GOAL_PLAN_LABELS: Record<GoalPlanKind, string> = {
  "ritual-diario": "Ritual diário",
  simples: "Plano simples",
  progressivo: "Plano em marcos",
};
export interface BigGoal {
  id: string;
  name: string;
  /* prazo, YYYY-MM-DD, quando a pessoa define um */
  deadline?: string;
  /* por que essa meta importa para a pessoa */
  why: string;
  /* plano criado com a ajuda da IA do app: o tipo dele e a
     frase que explica como usar (opcionais: meta antiga abre
     sem eles) */
  planKind?: GoalPlanKind;
  planIntro?: string;
  /* passos do plano: no progressivo, marcos para dar check; no
     ritual, as partes do ritual do dia; no simples, as poucas
     ações diretas */
  /* etiquetas universais opcionais, as mesmas das tarefas */
  labels?: string[];
  plan: {
    id: string;
    title: string;
    done: boolean;
    /* check dado pelo hábito ligado, neste dia: desmarcar o
       hábito no mesmo dia desfaz só este check */
    viaHabitId?: string;
    viaHabitDate?: string;
  }[];
}

/* Personalização da aba Juntos: o que a pessoa quer ver primeiro.
   Fica salva no estado, sem virar rolagem infinita nem competição. */
