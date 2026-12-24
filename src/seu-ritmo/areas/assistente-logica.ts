/* Assistente — abertura, contexto de dados, resumo, sugestão, respostas e avisos de cobrança. Lê de todas as áreas; não escreve em nenhuma (lançar emite para a área dona). */

export { assistantOpener, type AssistantReply, assistantDataContext, assistantWeekSummary, assistantSummary, assistantSummaryBlocks, assistantWeekBlocks, assistantPerformBlocks, assistantSuggestion } from "./assistente-abertura-resumo";
export { assistantAnswer, type AssistantHeadsUp } from "./assistente-respostas";
export { buildAssistantHeadsUp, buildAssistantHeadsUpInner } from "./assistente-cobranca";
