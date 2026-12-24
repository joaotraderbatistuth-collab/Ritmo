/* Ações do servidor, separadas por área em server/src/areas/.
   Este arquivo só monta o mapa que o cliente chama (api.ts).
   No aplicativo real, cada área vira um módulo de API próprio
   sobre as suas tabelas; os nomes aqui são o contrato atual. */
import type { ActionsModule } from "@hatch/space-sdk";
import { assistantChat } from "./areas/assistente";
import { generateGoalPlan } from "./areas/metas";
import { getSimulationState, resetSimulationState, saveSimulationState } from "./areas/simulacao";

export const Actions = {
  getSimulationState,
  saveSimulationState,
  generateGoalPlan,
  assistantChat,
  resetSimulationState,
} satisfies ActionsModule;
