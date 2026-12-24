/* Entrar no assistente é sempre conversa nova, tela nova: a anterior fica salva na lista e a nova nasce com a abertura pelo que está pendente hoje. Já estando dentro, não reinicia nada. Módulo próprio porque a voz também abre o assistente. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { assistantOpener } from "./assistente-logica";
import { startFreshAssistantConversation } from "./assistente-tipos";
import type { SimState } from "./estado";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface CriarAberturaAssistenteEntrada {
  assistantOpen: boolean;
  setAssistantOpen: Dispatch<SetStateAction<boolean>>;
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
}

export function criarAberturaAssistente({ assistantOpen, setAssistantOpen, stateRef, commit }: CriarAberturaAssistenteEntrada) {
  /* entrar no assistente é sempre conversa nova, tela nova
     (pedido do Maurício em 20/12/2026): nunca volta para a
     conversa que estava aberta — a anterior fica salva na
     lista de conversas, e a nova nasce com a abertura pelo que
     está pendente hoje. Já estando dentro, não reinicia nada. */
  function openAssistant() {
    if (assistantOpen) return;
    setAssistantOpen(true);
    const base = stateRef.current;
    const opener = assistantOpener(base);
    commit(
      startFreshAssistantConversation(base, {
        id: `msg-abertura-${base.simDate}-${Date.now()}`,
        from: "jarvis",
        text: opener.text,
        date: base.simDate,
        read: true,
        question: opener.question,
        blocks: opener.blocks,
      }),
    );
  }
  return { openAssistant };
}
