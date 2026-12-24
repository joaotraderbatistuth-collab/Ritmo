/* SIMULAÇÃO: respostas pequenas das pessoas fictícias — digitando, depois a mensagem; incentivo à vitória compartilhada. Só respondem ao que a pessoa faz, uma vez e com contexto. Sai inteiro na exportação; no real, quem responde é gente de verdade pelo servidor. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { SimState } from "./estado";
import type { MyPost } from "./pessoas";
import { POST_REPLY_DELAY_MS, PRIVATE_REPLY_TYPING_MS, WIN_CHEER_DELAY_MS, postReplyText, winCheerText } from "./simulacao-interacao";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface CriarRespostasSimulacaoEntrada {
  stateRef: RefObject<SimState>;
  replyTimersRef: RefObject<Map<string, ReturnType<typeof setTimeout>[]>>;
  setTypingPersonId: Dispatch<SetStateAction<string | null>>;
  commit: (nextInput: SimState) => void;
  showPrivateNotice: (personId: string, text: string) => void;
  showSimNotice: (text: string, force?: boolean) => void;
}

export function criarRespostasSimulacao({ stateRef, replyTimersRef, setTypingPersonId, commit, showPrivateNotice, showSimNotice }: CriarRespostasSimulacaoEntrada) {
  /* agenda a resposta pequena da pessoa alguns segundos depois:
     primeiro o "digitando…", depois a mensagem chegando */
  function schedulePrivateReply(personId: string, replyText: string) {
    if (stateRef.current.settings.liveSimulation === false) return;
    const previous = replyTimersRef.current.get(personId) ?? [];
    previous.forEach((timer) => clearTimeout(timer));
    const typingTimer = setTimeout(() => setTypingPersonId(personId), PRIVATE_REPLY_TYPING_MS);
    const replyTimer = setTimeout(
      () => {
        replyTimersRef.current.delete(personId);
        setTypingPersonId((current) => (current === personId ? null : current));
        const base = stateRef.current;
        if (!base.friends.some((f) => f.id === personId)) return;
        commit({
          ...base,
          privateMessages: [
            ...base.privateMessages,
            {
              id: `pm-${Date.now()}-resposta`,
              personId,
              from: "them" as const,
              text: replyText,
              whenLabel: "agora",
              read: false,
            },
          ].slice(-200),
        });
        showPrivateNotice(personId, replyText);
      },
      3400 + Math.min(2200, replyText.length * 18),
    );
    replyTimersRef.current.set(personId, [typingTimer, replyTimer]);
  }

  /* resposta pequena ao parabéns/comentário na postagem dela:
     só porque a pessoa interagiu primeiro, uma vez, citando o
     que ela fez e o que a pessoa escreveu — e sem aviso por
     cima da tela: a resposta aparece na própria conversa da
     conquista, onde a pessoa já está olhando. No máximo três
     respostas por pessoa, para não virar enxurrada */
  function schedulePostReply(
    friendId: string,
    kind: "cheer" | "comment",
    myText?: string,
  ) {
    if (stateRef.current.settings.liveSimulation === false) return;
    const friend = stateRef.current.friends.find((f) => f.id === friendId);
    if (!friend || (friend.repliesToMe ?? []).length >= 3) return;
    const replyText = postReplyText(
      kind,
      (friend.repliesToMe ?? []).length,
      friend,
      myText,
    );
    setTimeout(() => {
      const base = stateRef.current;
      const current = base.friends.find((f) => f.id === friendId);
      if (!current || (current.repliesToMe ?? []).includes(replyText)) return;
      commit({
        ...base,
        friends: base.friends.map((f) =>
          f.id === friendId
            ? { ...f, repliesToMe: [...(f.repliesToMe ?? []), replyText] }
            : f,
        ),
      });
    }, POST_REPLY_DELAY_MS);
  }

  /* incentivo à vitória que a pessoa compartilhou: um amigo
     próximo só, uma vez, citando a conquista — reação ao que
     ela fez, não parabéns genérico de várias pessoas ao mesmo
     tempo (regra de 19/12/2026) */
  function scheduleWinCheer(post: MyPost) {
    if (stateRef.current.settings.liveSimulation === false) return;
    const base = stateRef.current;
    const close = base.friends.filter((f) => f.close);
    const cheerer = (close.length > 0 ? close : base.friends)[0];
    if (!cheerer) return;
    const firstName = cheerer.name.split(" ")[0] ?? cheerer.name;
    const message = winCheerText({
      title: post.title,
      phrase: post.phrase,
      goalName: post.goalName,
      streak: base.streak,
    });
    setTimeout(() => {
      const current = stateRef.current;
      const currentPost = current.myPosts.find((item) => item.id === post.id);
      if (
        !currentPost ||
        (currentPost.received ?? []).some((r) => r.from === firstName)
      ) {
        return;
      }
      commit({
        ...current,
        myPosts: current.myPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                received: [...(item.received ?? []), { from: firstName, message }],
              }
            : item,
        ),
      });
      showSimNotice(`${firstName} incentivou sua conquista: “${message}”`);
    }, WIN_CHEER_DELAY_MS);
  }
  return { schedulePrivateReply, schedulePostReply, scheduleWinCheer };
}
