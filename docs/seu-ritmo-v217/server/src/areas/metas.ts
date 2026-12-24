/* Servidor — metas: plano prático da meta maior.
   No aplicativo real continua no servidor, com limite de custo
   por usuário e o plano gravado em goals/goal_steps.

   Regra do Maurício (19/12/2026): o plano tem que ser prático
   e útil de verdade, conforme o tipo da meta —
   - meta diária/repetida (ex.: ler 10 páginas por dia): plano
     é um ritual simples para cumprir naquele dia (preparar o
     ambiente, tirar distração, foco com tempo, fazer, marcar),
     NUNCA quebrado em faixas de dias ("dia 1 ao 4...") que
     obriguem a voltar a dar check a cada poucos dias;
   - meta curta/simples: plano simples e direto, poucos passos,
     sem encher de etapas;
   - meta de progresso/projeto (ex.: primeiros 10 km, escrever
     um livro): aí sim, marcos em ordem de evolução. */
import { defineAction, z } from "@hatch/space-sdk";

const planKind = z.enum(["ritual-diario", "simples", "progressivo"]);

/* teto de passos por tipo: ritual e simples são enxutos de
   propósito; só o progressivo pode ter mais marcos */
const MAX_STEPS: Record<z.infer<typeof planKind>, number> = {
  "ritual-diario": 5,
  simples: 4,
  progressivo: 7,
};

/* rede de segurança determinística: se o modelo escapar e
   escrever faixa de dias/semanas num plano que não é
   progressivo, tira o prefixo da faixa e fica só a ação */
function cleanStep(step: string, kind: z.infer<typeof planKind>): string {
  const trimmed = step.trim().replace(/^\d+[.)]\s*/, "");
  if (kind === "progressivo") return trimmed;
  return trimmed
    .replace(/^(dias?|semanas?)\s*\d+\s*(a|ao|até|-|–)\s*\d+\s*[:\-–]?\s*/i, "")
    .replace(/^(dia|semana)\s*\d+\s*[:\-–]\s*/i, "")
    .trim();
}

export const generateGoalPlan = defineAction({
  description:
    "Creates a practical plan for a bigger goal: a daily ritual for repeated goals, a short direct plan for simple goals, or ordered milestones for progress goals.",
  request: z.object({
    name: z.string().trim().min(1).max(60),
    horizon: z.enum(["curto", "medio", "longo"]),
    why: z.string().max(200).optional(),
    /* hábitos ligados à meta, com as vezes por semana, para a
       IA reconhecer meta repetida e montar ritual, não faixas */
    habits: z.array(z.string().trim().min(1).max(80)).max(6).optional(),
  }),
  response: z.object({
    kind: planKind,
    intro: z.string(),
    steps: z.array(z.string()).min(3).max(8),
  }),
  async handler(ctx, args) {
    const prazo =
      args.horizon === "curto"
        ? "curto prazo (21 dias)"
        : args.horizon === "medio"
          ? "médio prazo (90 dias)"
          : "longo prazo (1 ano)";
    const habitos = (args.habits ?? []).filter(Boolean);
    const result = await ctx.inference.complete(
      [
        `Monte um plano prático e útil de verdade, em português do Brasil, para esta meta de ${prazo}: "${args.name}".`,
        args.why?.trim() ? `O motivo da pessoa: "${args.why.trim()}".` : "",
        habitos.length > 0
          ? `Hábitos ligados a ela: ${habitos.join("; ")}.`
          : "",
        "",
        "Primeiro classifique a meta em UM destes tipos e monte o plano só nesse formato:",
        "",
        '1) "ritual-diario" — a meta é uma ação que se repete todo dia ou quase todo dia (ex.: ler 10 páginas por dia, meditar 5 minutos, treinar, estudar 30 minutos, dormir antes das 23h). O plano é o RITUAL daquele dia, para repetir igual a cada dia: de 3 a 5 passos curtos, na ordem de fazer, explicando o que fazer de verdade — preparar o ambiente e deixar tudo à mão antes (ex.: livro no lugar certo), tirar a distração (ex.: desligar notificações, celular longe), marcar o tempo/foco (ex.: ativar um Pomodoro), fazer a ação combinada e fechar marcando o hábito no aplicativo. PROIBIDO quebrar em faixas de dias ou semanas ("dia 1 ao 4", "na primeira semana...") e proibido passo que só se conclui dias depois: cada passo se faz no mesmo dia, em minutos. A introdução (intro) diz, em uma frase curta, que é um ritual para repetir a cada dia — sem falar de check nem de hábito, porque a tela já explica isso uma vez só, em outra cor, e texto repetido confunde.',
        "",
        '2) "simples" — meta curta e simples, que se resolve com poucas ações diretas (ex.: organizar a mesa, marcar uma consulta e ir, terminar de ler um livro específico, juntar um valor pequeno). Plano simples e direto: de 3 a 4 passos, só o necessário, sem encher de etapas, sem faixas de dias e sem inventar fases. A introdução diz em uma frase que é um plano curto, para fazer e concluir.',
        "",
        '3) "progressivo" — meta de progresso ou projeto, em que a pessoa evolui por marcos ao longo do prazo (ex.: correr os primeiros 10 km, escrever um livro, aprender um instrumento, montar um negócio). De 4 a 7 marcos concretos e marcáveis, em ordem, começando bem leve e evoluindo, cada um uma conquista visível — sem transformar em calendário dia a dia. A introdução diz em uma frase que são marcos em ordem, para dar check ao concluir cada um.',
        "",
        "Regras para todos: cada passo é uma frase curta, direta e acionável, dizendo o que fazer (verbo no infinitivo ou imperativo), sem numeração e sem explicação longa; nada de conselho médico específico, foque em comportamento, ambiente e rotina; use só o que a meta diz, sem inventar número, prazo ou recurso que a pessoa não mencionou (tempo de foco e quantidades só os que já estão na meta ou os óbvios do ritual, como um Pomodoro).",
      ]
        .filter(Boolean)
        .join("\n"),
      {
        schema: z.object({
          kind: planKind,
          intro: z.string().min(10).max(240),
          steps: z.array(z.string().min(3).max(160)).min(3).max(8),
        }),
      },
    );
    const steps = result.steps
      .map((s) => cleanStep(s, result.kind))
      .filter(Boolean)
      .slice(0, MAX_STEPS[result.kind]);
    return {
      kind: result.kind,
      intro: result.intro.trim(),
      /* se a limpeza derrubar passo demais, devolve os
         originais aparados em vez de um plano quebrado */
      steps:
        steps.length >= 3
          ? steps
          : result.steps.map((s) => s.trim()).filter(Boolean).slice(0, 8),
    };
  },
});
