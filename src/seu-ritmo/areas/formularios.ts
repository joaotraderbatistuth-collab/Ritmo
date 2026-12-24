/* Limites dos campos de formulário, iguais aos que o servidor
   confere em /api/seu-ritmo-ia (src/routes/api.seu-ritmo-ia.ts),
   para a tela e o servidor nunca discordarem (maxLength, required).
   No protótipo vinham do schema das ações do Muse; aqui ficam
   escritos uma vez e o servidor usa os mesmos números. */
export const GOAL_PLAN_LIMITS = { nameMax: 60, whyMax: 200 } as const;

export const FIELDS = {
  generateGoalPlan: {
    name: { maxLength: GOAL_PLAN_LIMITS.nameMax, required: true },
    why: { maxLength: GOAL_PLAN_LIMITS.whyMax },
  },
} as const;
