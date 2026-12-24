/* Cliente da API do Seu Ritmo no aplicativo real.
   Substitui o cliente do Muse (@hatch/space-sdk) mantendo os mesmos
   nomes de ação, para o resto do app não mudar: cada chamada vai
   para uma rota própria do servidor (TanStack Start), autenticada
   pelo cookie de sessão da conta. O estado é sempre da pessoa logada
   (o servidor confere o dono pelo token, nunca por id vindo daqui). */

export class SessaoExpiradaError extends Error {}

async function chamar<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    credentials: "same-origin",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 401) {
    throw new SessaoExpiradaError("Sessão expirada.");
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error((data && data.error) || `Erro ${res.status}`);
  }
  return data;
}

export interface GoalPlanArgs {
  name: string;
  horizon: "curto" | "medio" | "longo";
  why?: string;
  habits?: string[];
}
export interface GoalPlanResult {
  kind: "ritual-diario" | "simples" | "progressivo";
  intro: string;
  steps: string[];
}
export interface AssistantChatArgs {
  message: string;
  context: string;
  history?: { from: "me" | "jarvis"; text: string }[];
}

import type { OpSocial, RespostaSync } from "./areas/social-contrato";

export interface PessoaEncontrada {
  id: string;
  name: string;
  initials: string;
  color: string;
  photo: string | null;
  interests: string[];
}

export const api = {
  getSimulationState: (_args: Record<string, never>) =>
    chamar<{ data: string | null; version: number }>("/api/seu-ritmo"),
  saveSimulationState: (args: { data: string; baseVersion?: number }) =>
    chamar<{ ok: boolean; conflict: boolean; version: number }>("/api/seu-ritmo", {
      action: "save",
      ...args,
    }),
  resetSimulationState: (_args: Record<string, never>) =>
    chamar<{ ok: boolean }>("/api/seu-ritmo", { action: "reset" }),
  generateGoalPlan: (args: GoalPlanArgs) =>
    chamar<GoalPlanResult>("/api/seu-ritmo-ia", { action: "goal_plan", ...args }),
  socialSync: (ops: OpSocial[], hoje: string, hash?: string) =>
    chamar<RespostaSync>("/api/seu-ritmo-social", { action: "sync", ops, hoje, hash }),
  buscarPessoas: (termo: string) =>
    chamar<{ pessoas: PessoaEncontrada[] }>("/api/seu-ritmo-social", { action: "buscar", termo }),
  assistantChat: (args: AssistantChatArgs) =>
    chamar<{ reply: string }>("/api/seu-ritmo-ia", { action: "chat", ...args }),
};
