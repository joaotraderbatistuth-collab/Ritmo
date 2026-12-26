/* Aplicativo real (26/12/2026): notificações de verdade no aparelho,
   pelo mesmo servidor do Ritmo (web push em /api/push). Substitui a
   simulação do protótipo em Eu → Geral → Notificações. */
import { pushSupported, isIOS, isStandalone, subscribeThisDevice } from "../../lib/push-client";

export async function ligarNotificacoes(): Promise<{ ok: boolean; mensagem: string }> {
  if (!pushSupported()) {
    return {
      ok: false,
      mensagem:
        isIOS() && !isStandalone()
          ? "No iPhone, primeiro instale o app: toque em Compartilhar, Adicionar à Tela de Início, abra o Ritmo por lá e ative de novo."
          : "Este navegador não aceita notificações. Tente pelo Chrome no Android ou pelo app instalado no iPhone.",
    };
  }
  try {
    const permissao = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permissao !== "granted") {
      return { ok: false, mensagem: "As notificações estão bloqueadas para o Ritmo. Libere nas configurações do navegador ou do celular e tente de novo." };
    }
    const r = await subscribeThisDevice();
    return { ok: true, mensagem: r?.message || "Notificações ligadas neste aparelho." };
  } catch (e) {
    return { ok: false, mensagem: e instanceof Error ? e.message : "Não foi possível ligar agora. Tente de novo em instantes." };
  }
}

export async function desligarNotificacoes(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    await fetch("/api/push", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unsubscribe", endpoint: sub?.endpoint || "" }),
    });
    await sub?.unsubscribe();
  } catch {
    /* sem conexão: tenta de novo na próxima vez */
  }
}

export async function testarNotificacao(): Promise<void> {
  try {
    await fetch("/api/push", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test" }),
    });
  } catch {
    /* ignora */
  }
}
