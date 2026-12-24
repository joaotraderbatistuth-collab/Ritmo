/* Parte social real — quando sincronizar (o "o quê" mora em
   areas/social-ponte.ts). Roda ao abrir, logo depois de cada
   mudança no estado, a cada 30 segundos com o app na tela e ao
   voltar para ele. Uma sincronização por vez; o que a pessoa fizer
   durante o envio vai na próxima volta. Sem internet, tenta de novo
   depois, sem perder nada (criar é idempotente no servidor). */
import { useEffect, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";
import { api, SessaoExpiradaError } from "../api";
import { contaReal } from "./conta-real";
import type { SimState } from "./estado";
import { aplicarDados, assinaturaPerfil, opsEntre } from "./social-ponte";
import type { OpSocial } from "./social-contrato";

export interface SocialRealEntrada {
  state: SimState;
  stateRef: RefObject<SimState>;
  setState: Dispatch<SetStateAction<SimState>>;
  commit: (next: SimState) => void;
  showSimNotice: (text: string, force?: boolean) => void;
  showPrivateNotice: (personId: string, text: string) => void;
}

export function useSocialReal({ state, stateRef, setState, commit, showSimNotice, showPrivateNotice }: SocialRealEntrada) {
  const baseRef = useRef<SimState | null>(null);
  const perfilRef = useRef<string>("");
  const emVooRef = useRef(false);
  const pendenteRef = useRef(false);
  const falhasRef = useRef(0);
  const avisadoSilencioRef = useRef(false);
  /* impressão digital da última visão social recebida */
  const hashRef = useRef<string | undefined>(undefined);

  async function sincronizar() {
    if (emVooRef.current) {
      pendenteRef.current = true;
      return;
    }
    emVooRef.current = true;
    try {
      let voltas = 0;
      do {
        pendenteRef.current = false;
        voltas++;
        const enviado = stateRef.current;
        const ops: OpSocial[] = baseRef.current ? opsEntre(baseRef.current, enviado) : [];
        const perfil = assinaturaPerfil(enviado, contaReal().nome);
        const perfilTexto = JSON.stringify(perfil);
        if (perfilTexto !== perfilRef.current) ops.unshift(perfil);
        /* só pede "nada mudou?" quando já existe base e não há nada a enviar */
        const resposta = await api.socialSync(ops, enviado.simDate, baseRef.current && ops.length === 0 ? hashRef.current : undefined);
        perfilRef.current = perfilTexto;
        falhasRef.current = 0;
        if (resposta.igual) continue;
        hashRef.current = resposta.hash;

        const agora = stateRef.current;
        /* a pessoa mexeu enquanto enviava: manda isso primeiro, sem
           passar a versão do servidor por cima do que ela acabou de fazer */
        if (opsEntre(enviado, agora).length > 0) {
          baseRef.current = enviado;
          pendenteRef.current = true;
          continue;
        }
        const primeira = baseRef.current === null;
        const aplicado = aplicarDados(agora, resposta.dados);
        if (primeira) {
          /* primeira leitura: só mostra, sem virar "novidade" no assistente */
          stateRef.current = aplicado;
          setState(aplicado);
          baseRef.current = aplicado;
        } else {
          /* novidade de gente de verdade: mensagem nova e pedido de conexão */
          const msgsAntes = new Set(agora.privateMessages.map((m) => m.id));
          const nova = aplicado.privateMessages.find((m) => m.from === "them" && !m.read && !msgsAntes.has(m.id));
          const pedidosAntes = new Set(
            agora.friends.filter((f) => (f as { pedidoRecebido?: boolean }).pedidoRecebido).map((f) => f.id),
          );
          const pedido = aplicado.friends.find(
            (f) => (f as { pedidoRecebido?: boolean }).pedidoRecebido && !pedidosAntes.has(f.id),
          );
          commit(aplicado);
          baseRef.current = stateRef.current;
          if (nova) showPrivateNotice(nova.personId, nova.text);
          else if (pedido) {
            showSimNotice(`${pedido.name} quer se conectar com você para se incentivarem. Abra o perfil no Juntos para aceitar.`);
          }
        }
        if (resposta.recusadas.length > 0) {
          showSimNotice(resposta.recusadas[0]!.motivo, true);
        }
        if (resposta.dados.silenciado && !avisadoSilencioRef.current) {
          avisadoSilencioRef.current = true;
          showSimNotice("Sua conta está silenciada pela moderação: você continua vendo tudo, mas não publica nem manda mensagem por enquanto.", true);
        }
      } while (pendenteRef.current && voltas < 5);
    } catch (e) {
      if (e instanceof SessaoExpiradaError) {
        window.location.href = "/login";
        return;
      }
      falhasRef.current++;
      /* sem conexão: tenta de novo em alguns segundos, sem perder nada */
      window.setTimeout(() => void sincronizar(), Math.min(60_000, 4_000 * 2 ** Math.min(4, falhasRef.current)));
    } finally {
      emVooRef.current = false;
    }
  }

  const sincronizarRef = useRef(sincronizar);
  sincronizarRef.current = sincronizar;

  /* ao abrir, a cada 25 s com o app visível e ao voltar para ele */
  useEffect(() => {
    void sincronizarRef.current();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void sincronizarRef.current();
    }, 30_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void sincronizarRef.current();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  /* logo depois de cada mudança feita pela pessoa */
  useEffect(() => {
    const base = baseRef.current;
    if (!base || base === state) return;
    if (opsEntre(base, state).length === 0) return;
    const t = window.setTimeout(() => void sincronizarRef.current(), 500);
    return () => window.clearTimeout(t);
  }, [state]);
}
