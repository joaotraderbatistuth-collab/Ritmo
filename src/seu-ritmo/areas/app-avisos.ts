/* Avisos passageiros da tela: aviso da simulação, pop-up do baú aberto, notificação de mensagem privada, cobrança do assistente e quem está digitando. Foco total automático silencia todos durante o ciclo. No aplicativo real, viram a fila de notificações (push) com as mesmas regras de silêncio. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { SimState } from "./estado";
import { useRef, useState, type RefObject } from "react";

export interface UseAvisosAppEntrada {
  focusTotalSilencingNow: () => boolean;
  stateRef: RefObject<SimState>;
}

export function useAvisosApp({ focusTotalSilencingNow, stateRef }: UseAvisosAppEntrada) {
  /* ---------- o tempo passa na simulação ---------- */
  const [simNotice, setSimNotice] = useState<string | null>(null);
  const simNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function showSimNotice(text: string, force = false) {
    /* foco total automático: aviso interno não interrompe o
       ciclo; force é só para resposta direta a um toque da
       pessoa, que ela está esperando ver */
    if (!force && focusTotalSilencingNow()) return;
    if (simNoticeTimer.current) clearTimeout(simNoticeTimer.current);
    setSimNotice(text);
    simNoticeTimer.current = setTimeout(() => setSimNotice(null), 7000);
  }
  /* pop-up do baú aberto no Simples: aviso passageiro, fora do
     estado salvo — some sozinho, ao tocar para fechar ou ao
     atualizar a tela, e não volta como mensagem fixa. O que fica
     guardado é só o módulo desbloqueado. */
  const [chestPopup, setChestPopup] = useState<string | null>(null);
  const chestPopupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function dismissChestPopup() {
    if (chestPopupTimer.current) clearTimeout(chestPopupTimer.current);
    chestPopupTimer.current = null;
    setChestPopup(null);
  }
  function showChestPopup(text: string) {
    if (focusTotalSilencingNow()) return;
    if (chestPopupTimer.current) clearTimeout(chestPopupTimer.current);
    setChestPopup(text);
    chestPopupTimer.current = setTimeout(() => setChestPopup(null), 8000);
  }
  /* notificação de mensagem privada: mostra quem mandou e a
     mensagem; tocar abre a área de mensagens privadas na conversa
     da pessoa. Não tem campo de resposta — responder é lá dentro. */
  const [privateNotice, setPrivateNotice] = useState<{
    personId: string;
    text: string;
  } | null>(null);
  const privateNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function showPrivateNotice(personId: string, text: string) {
    /* foco total automático: a mensagem fica guardada na área
       dela, só não chama durante o ciclo */
    if (focusTotalSilencingNow()) return;
    if (privateNoticeTimer.current) clearTimeout(privateNoticeTimer.current);
    setPrivateNotice({ personId, text });
    privateNoticeTimer.current = setTimeout(() => setPrivateNotice(null), 14000);
  }
  /* notificação do assistente pessoal cobrando ao longo do dia:
     faixa no topo com a cobrança, tocar abre a conversa para
     responder clicando; com as notificações ativadas nas
     Conectores e permissão do aparelho, vai também como
     notificação do aparelho */
  const [assistantNotice, setAssistantNotice] = useState<string | null>(null);
  const assistantNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function showAssistantNotice(text: string) {
    /* foco total automático: a cobrança fica na conversa, só
       não chama — nem na tela, nem como notificação do aparelho */
    if (focusTotalSilencingNow()) return;
    if (assistantNoticeTimer.current) clearTimeout(assistantNoticeTimer.current);
    setAssistantNotice(text);
    assistantNoticeTimer.current = setTimeout(() => setAssistantNotice(null), 14000);
    try {
      if (
        stateRef.current.connections?.notifications &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        new Notification("Seu Ritmo · Assistente pessoal", { body: text });
      }
    } catch {
      // sem notificação do aparelho aqui: a faixa na tela já avisa
    }
  }
  function dismissAssistantNotice() {
    if (assistantNoticeTimer.current) clearTimeout(assistantNoticeTimer.current);
    setAssistantNotice(null);
  }
  function dismissPrivateNotice() {
    if (privateNoticeTimer.current) clearTimeout(privateNoticeTimer.current);
    setPrivateNotice(null);
  }
  /* quem está "digitando" a resposta na mensagem privada agora:
     aparece na conversa, como num mensageiro de verdade */
  const [typingPersonId, setTypingPersonId] = useState<string | null>(null);
  const replyTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>[]>());
  return { simNotice, setSimNotice, showSimNotice, chestPopup, dismissChestPopup, showChestPopup, privateNotice, showPrivateNotice, assistantNotice, showAssistantNotice, dismissAssistantNotice, dismissPrivateNotice, typingPersonId, setTypingPersonId, replyTimersRef };
}
