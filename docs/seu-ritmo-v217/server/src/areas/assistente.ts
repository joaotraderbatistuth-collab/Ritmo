/* Servidor — assistente: conversa só com os dados que o cliente
   manda. No aplicativo real o serviço lê agregados do usuário no
   banco, com as intenções cobrar/lançar/resumir tipadas; lançar
   emite para a área dona, nunca escreve na tabela alheia. */
import { defineAction, z } from "@hatch/space-sdk";

export const assistantChat = defineAction({
  description:
    "Answers in the assistant chat like a normal AI, grounded only in the app data context the client sends (habits, tasks, missions, goals and the rest of the day).",
  request: z.object({
    message: z.string().trim().min(1).max(600),
    context: z.string().min(1).max(8000),
    history: z
      .array(
        z.object({
          from: z.enum(["me", "jarvis"]),
          text: z.string().max(1200),
        }),
      )
      .max(12)
      .optional(),
  }),
  response: z.object({ reply: z.string() }),
  async handler(ctx, args) {
    const history = (args.history ?? [])
      .map((m) => `${m.from === "me" ? "Pessoa" : "Assistente"}: ${m.text}`)
      .join("\n");
    const result = await ctx.inference.complete(
      "Você é o assistente pessoal do aplicativo Seu Ritmo, conversando em português do Brasil, como uma inteligência artificial normal: natural, direto e humano, sem robô de menu. " +
        "Responda à última mensagem da pessoa usando SOMENTE os dados do aplicativo abaixo — hábitos, tarefas, missões, metas, finanças, atividades, revisão e corrente. Nunca invente número, tarefa, meta ou fato que não esteja nos dados; se algo não estiver nos dados, diga que não está registrado no app. " +
        "Responda em blocos curtos, sem textão: no máximo 4 linhas, uma ideia por linha, cada linha curta começando pelo assunto e dois-pontos (ex.: \u201cUrgente: ...\u201d, \u201cHábitos: ...\u201d, \u201cFinanças: ...\u201d, \u201cPróximo passo: ...\u201d). Tarefa urgente ou prazo fatal sempre na primeira linha, começando com \u201cUrgente:\u201d. Nada de parágrafo longo nem de repetir a pergunta. Quando fizer sentido, termine com um próximo passo leve e cobre com contexto, sem culpa. " +
        "Você não executa ações nesta conversa: se a pessoa pedir para lançar, marcar ou criar algo, oriente a frase exata para ela dizer aqui (ex.: \u201cgastei 50 no mercado\u201d, \u201cjá corri\u201d, \u201ccria tarefa ligar pro banco amanhã\u201d) — nunca afirme que já fez. " +
        "Nada de conselho médico específico.\n\n" +
        `DADOS DO APLICATIVO AGORA:\n${args.context}\n\n` +
        (history ? `CONVERSA ATÉ AQUI:\n${history}\n\n` : "") +
        `ÚLTIMA MENSAGEM DA PESSOA: ${args.message}`,
      { schema: z.object({ reply: z.string().min(1).max(900) }) },
    );
    return { reply: result.reply.trim() };
  },
});
