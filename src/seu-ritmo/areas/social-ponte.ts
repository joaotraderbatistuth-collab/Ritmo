/* Parte social real — ponte entre as telas do protótipo e o servidor.

   As telas continuam exatamente como no protótipo: mexem no estado
   (friends, myPosts, communities, marketplaceListings,
   privateMessages, blockedPeople, safetyReports...). Esta ponte:
   1. compara o estado que o servidor já conhece (base) com o estado
      de agora e tira dele operações curtas (opsEntre);
   2. manda as operações e recebe de volta a visão social da pessoa
      (contrato em areas/social-contrato.ts);
   3. põe essa visão no estado (aplicarDados), sem tocar no que é só
      da pessoa (amigo próximo, preferências, hábitos, finanças...).
   Nada aqui inventa pessoa, resposta ou ponto: quem responde é
   gente de verdade, pelo servidor. */

import type { SimState } from "./estado";
import type { Community } from "./comunidades-tipos";
import type { MarketplaceListing } from "./marketplace-regras";
import type { Friend, MyPost } from "./pessoas";
import type { DadosSociais, OpSocial, PessoaReal } from "./social-contrato";
import { challengeProgress, questMetricValue, type ChallengeMetric, type FriendChallenge } from "./desafios-regras";
import type { QuizChallenge } from "./jogos";
import type { TruthMythGame } from "./verdadeiro-ou-mito";
import { quizPoints, truthMythPoints } from "./jogos-regras";

const ID_SERVIDOR = /^(u|v|sc|st|sk|sa|sd|sq|m|d)\d+$/;
export const ehDoServidor = (id: string) => ID_SERVIDOR.test(id);

function mesmoJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/* ---------------------------------------------------------------- perfil público */

export function assinaturaPerfil(s: SimState, nomeConta: string): OpSocial {
  /* o app ainda não guarda interesses da própria pessoa: vai vazio */
  const interesses: string[] = [];
  return {
    t: "perfil",
    nome: (s.settings.displayName || nomeConta || "").trim().slice(0, 60),
    foto: typeof s.settings.profilePhoto === "string" && s.settings.profilePhoto.length < 200_000 ? s.settings.profilePhoto : null,
    interesses,
    sequencia: s.streak,
    pontos: s.points,
    pontosSemana: s.weekPoints ?? 0,
    pontosMes: s.monthPoints ?? 0,
    rankingLigado: s.settings.competition !== false,
  };
}

/* ---------------------------------------------------------------- diferenças → operações */

export function opsEntre(base: SimState, atual: SimState): OpSocial[] {
  const ops: OpSocial[] = [];

  /* vitórias que eu compartilhei hoje */
  const basePosts = new Map(base.myPosts.map((p) => [p.id, p]));
  for (const p of atual.myPosts) {
    if (basePosts.has(p.id) || ehDoServidor(p.id)) continue;
    ops.push({
      t: "vitoria",
      chave: p.id,
      titulo: p.title,
      frase: p.phrase,
      icone: p.icon,
      foto: p.photoDataUrl,
      metaNome: p.goalName,
      etiquetas: p.labels,
      dia: atual.simDate,
    });
  }
  /* a virada do dia limpa a lista de hoje: isso não é excluir */
  if (base.simDate === atual.simDate) {
    const atuais = new Set(atual.myPosts.map((p) => p.id));
    for (const p of base.myPosts) {
      if (!atuais.has(p.id) && ehDoServidor(p.id)) ops.push({ t: "vitoria_remover", id: p.id });
    }
  }

  /* pessoas: conexão, parabéns, comentário, elogio, depoimento */
  const baseFriends = new Map(base.friends.map((f) => [f.id, f as PessoaReal]));
  for (const f of atual.friends as PessoaReal[]) {
    if (!/^u\d+$/.test(f.id)) continue;
    const b = baseFriends.get(f.id);
    const antesPedido = Boolean(b?.connectionRequested);
    const antesConectado = Boolean(b?.connected);
    if (f.connectionRequested && !antesPedido && !f.connected) ops.push({ t: "conectar", pessoa: f.id });
    if (!f.connectionRequested && antesPedido && !f.connected) ops.push({ t: "cancelar_pedido", pessoa: f.id });
    if (!f.connected && antesConectado) ops.push({ t: "desconectar", pessoa: f.id });
    if (!b) continue;
    const vitoria = f.vitoriaId ?? b.vitoriaId ?? null;
    if (vitoria && f.cheered && !b.cheered) {
      ops.push({ t: "parabens", vitoria, mensagem: f.cheerMessage ?? "", chave: `parabens-${vitoria}` });
    }
    const comentariosAntes = b.myComments?.length ?? 0;
    if (vitoria && (f.myComments?.length ?? 0) > comentariosAntes) {
      (f.myComments ?? []).slice(comentariosAntes).forEach((mensagem, i) =>
        ops.push({ t: "comentario_vitoria", vitoria, mensagem, chave: `coment-${vitoria}-${comentariosAntes + i}-${mensagem.length}` }),
      );
    }
    const elogiosAntes = new Set(b.myCompliments ?? []);
    for (const tipo of f.myCompliments ?? []) {
      if (!elogiosAntes.has(tipo)) ops.push({ t: "elogio", pessoa: f.id, tipo });
    }
    const depoAntes = new Set((b.testimonials ?? []).map((d) => d.id));
    for (const d of f.testimonials ?? []) {
      if (d.authorId === "me" && !depoAntes.has(d.id) && !ehDoServidor(d.id)) {
        ops.push({ t: "depoimento", pessoa: f.id, texto: d.text, chave: d.id });
      }
    }
  }
  /* pessoa conectada que saiu da lista (desfazer conexão por outro caminho) */
  const atuaisIds = new Set(atual.friends.map((f) => f.id));
  for (const b of base.friends) {
    if (/^u\d+$/.test(b.id) && !atuaisIds.has(b.id) && (b.connected || b.connectionRequested)) {
      ops.push({ t: b.connected ? "desconectar" : "cancelar_pedido", pessoa: b.id });
    }
  }

  /* bloqueios (valem para os dois lados no servidor) */
  const bloqAntes = new Set(base.blockedPeople ?? []);
  const bloqAgora = new Set(atual.blockedPeople ?? []);
  for (const id of bloqAgora) if (!bloqAntes.has(id) && /^u\d+$/.test(id)) ops.push({ t: "bloquear", pessoa: id });
  for (const id of bloqAntes) if (!bloqAgora.has(id) && /^u\d+$/.test(id)) ops.push({ t: "desbloquear", pessoa: id });

  /* denúncias: entram na fila de moderação do painel */
  const denAntes = new Set((base.safetyReports ?? []).map((r) => r.id));
  for (const r of atual.safetyReports ?? []) {
    if (denAntes.has(r.id)) continue;
    ops.push({
      t: "denuncia",
      chave: r.id,
      alvoTipo: r.targetKind,
      alvoId: r.targetId,
      alvoRotulo: r.targetLabel,
      motivo: r.reason,
      detalhe: r.detail,
    });
  }

  /* mensagens privadas */
  const msgAntes = new Map(base.privateMessages.map((m) => [m.id, m]));
  const lidas = new Set<string>();
  for (const m of atual.privateMessages) {
    const b = msgAntes.get(m.id);
    if (!b) {
      if (m.from === "me" && !ehDoServidor(m.id) && /^u\d+$/.test(m.personId)) {
        ops.push({ t: "mensagem", pessoa: m.personId, texto: m.text, chave: m.id });
      }
      continue;
    }
    if (m.from === "them" && m.read && !b.read) lidas.add(m.personId);
  }
  for (const pessoa of lidas) if (/^u\d+$/.test(pessoa)) ops.push({ t: "mensagens_lidas", pessoa });

  ops.push(...opsComunidades(base.communities, atual.communities));
  ops.push(...opsMarketplace(base, atual));
  ops.push(...opsDesafios(base, atual));
  ops.push(...opsDuelos(base, atual));
  return ops;
}

/* desafio entre amigos: quem cria manda a definição; cada um grava
   só o próprio progresso, medido nos dados do próprio aparelho */
function opsDesafios(base: SimState, atual: SimState): OpSocial[] {
  const ops: OpSocial[] = [];
  const baseMap = new Map(base.challenges.map((c) => [c.id, c]));
  for (const c of atual.challenges) {
    const b = baseMap.get(c.id);
    const eu = c.participants.find((p) => p.id === "me");
    if (!b) {
      if (ehDoServidor(c.id) || !c.participants.some((p) => /^u\d+$/.test(p.id))) continue;
      const { participants, closed: _closed, baseline: _baseline, ...dados } = c;
      ops.push({
        t: "desafio",
        chave: c.id,
        dados: dados as Record<string, unknown>,
        participantes: participants
          .filter((p) => p.id === "me" || /^u\d+$/.test(p.id))
          .map((p) => ({ pessoa: p.id, meta: p.goalLabel, alvo: p.target })),
      });
      continue;
    }
    const ebase = b.participants.find((p) => p.id === "me");
    if (!eu || !ebase) continue;
    if (!c.participants.some((p) => p.id !== "me")) continue;
    const agora = challengeProgress(atual, eu, c);
    const antes = challengeProgress(base, ebase, b);
    if (agora.done !== antes.done || agora.target !== antes.target || agora.completed !== antes.completed) {
      ops.push({ t: "desafio_progresso", desafio: c.id, feito: agora.done, alvo: agora.target, cumpriu: agora.completed });
    }
  }
  return ops;
}

/* duelos de jogo: quem chama manda as perguntas/cartas; cada um
   grava só o próprio placar */
function opsDuelos(base: SimState, atual: SimState): OpSocial[] {
  const ops: OpSocial[] = [];
  const quizBase = new Map((base.quizChallenges ?? []).map((q) => [q.id, q]));
  for (const q of atual.quizChallenges ?? []) {
    const b = quizBase.get(q.id);
    if (!b && !ehDoServidor(q.id) && /^u\d+$/.test(q.opponentId)) {
      ops.push({
        t: "duelo",
        chave: q.id,
        tipo: "quiz",
        oponente: q.opponentId,
        dados: { theme: q.theme, mode: q.mode, difficulty: q.difficulty, secondsPerQuestion: q.secondsPerQuestion, questions: q.questions },
      });
    }
    if (q.myScore !== null && (b?.myScore ?? null) === null && /^u\d+$/.test(q.opponentId)) {
      ops.push({ t: "duelo_placar", duelo: q.id, placar: q.myScore });
    }
  }
  const vmBase = new Map((base.truthMythGames ?? []).map((g) => [g.id, g]));
  for (const g of atual.truthMythGames ?? []) {
    if (!g.opponentId || !/^u\d+$/.test(g.opponentId)) continue;
    const b = vmBase.get(g.id);
    if (!b && !ehDoServidor(g.id)) {
      ops.push({ t: "duelo", chave: g.id, tipo: "vm", oponente: g.opponentId, dados: { category: g.category, cardIds: g.cardIds } });
    }
    if (g.myScore >= 0 && (b === undefined || b.myScore < 0)) {
      ops.push({ t: "duelo_placar", duelo: g.id, placar: g.myScore });
    }
  }
  return ops;
}

function opsComunidades(antes: Community[], agora: Community[]): OpSocial[] {
  const ops: OpSocial[] = [];
  const baseMap = new Map(antes.map((c) => [c.id, c]));
  for (const c of agora) {
    const b = baseMap.get(c.id);
    if (!b) {
      if (c.ownerId === "me" && !ehDoServidor(c.id)) {
        ops.push({
          t: "comunidade",
          chave: c.id,
          nome: c.name,
          descricao: c.description,
          categoria: c.category,
          icone: c.icon,
          cor: c.color,
          foto: c.image ?? null,
          etiquetas: c.labels,
        });
      } else if (!ehDoServidor(c.id)) {
        continue;
      }
    } else if (
      c.ownerId === "me" &&
      (c.name !== b.name ||
        c.description !== b.description ||
        c.category !== b.category ||
        c.icon !== b.icon ||
        c.color !== b.color ||
        (c.image ?? null) !== (b.image ?? null) ||
        !mesmoJson(c.labels, b.labels))
    ) {
      ops.push({
        t: "comunidade_editar",
        id: c.id,
        nome: c.name,
        descricao: c.description,
        categoria: c.category,
        icone: c.icon,
        cor: c.color,
        foto: c.image ?? null,
        etiquetas: c.labels,
      });
    }
    const eraMembro = b ? b.memberIds.includes("me") : c.ownerId === "me";
    const ehMembro = c.memberIds.includes("me");
    if (ehMembro && !eraMembro) ops.push({ t: "entrar", comunidade: c.id });
    if (!ehMembro && eraMembro && b) ops.push({ t: "sair", comunidade: c.id });

    const topBase = new Map((b?.topics ?? []).map((t) => [t.id, t]));
    for (const t of c.topics) {
      const tb = topBase.get(t.id);
      if (!tb) {
        if (t.authorId === "me" && !ehDoServidor(t.id)) {
          ops.push({
            t: "topico",
            comunidade: c.id,
            chave: t.id,
            titulo: t.title,
            corpo: t.body,
            assuntos: t.subjects,
            foto: t.image ?? null,
          });
        }
      } else {
        if (t.authorId === "me" && (t.title !== tb.title || t.body !== tb.body || !mesmoJson(t.subjects, tb.subjects))) {
          ops.push({ t: "topico_editar", id: t.id, titulo: t.title, corpo: t.body, assuntos: t.subjects });
        }
        if (Boolean(t.likedByMe) !== Boolean(tb.likedByMe)) {
          ops.push({ t: "curtir", alvoTipo: "topico", alvo: t.id, curtiu: Boolean(t.likedByMe) });
        }
      }
      const comBase = new Map((tb?.comments ?? []).map((k) => [k.id, k]));
      for (const k of t.comments) {
        const kb = comBase.get(k.id);
        if (!kb) {
          if (k.authorId === "me" && !ehDoServidor(k.id)) {
            ops.push({ t: "comentario", topico: t.id, chave: k.id, texto: k.text, foto: k.image ?? null });
          }
        } else if (Boolean(k.likedByMe) !== Boolean(kb.likedByMe)) {
          ops.push({ t: "curtir", alvoTipo: "comentario", alvo: k.id, curtiu: Boolean(k.likedByMe) });
        }
      }
      if (tb) {
        const ids = new Set(t.comments.map((k) => k.id));
        for (const kb of tb.comments) {
          if (!ids.has(kb.id) && kb.authorId === "me" && ehDoServidor(kb.id)) ops.push({ t: "comentario_remover", id: kb.id });
        }
      }
    }
    if (b) {
      const ids = new Set(c.topics.map((t) => t.id));
      for (const tb of b.topics) {
        if (!ids.has(tb.id) && ehDoServidor(tb.id) && (tb.authorId === "me" || c.ownerId === "me")) {
          ops.push({ t: "topico_remover", id: tb.id });
        }
      }
    }

    /* enquete: criar/trocar (quem é dono ou quem criou) e votar */
    if (c.poll && c.poll.authorId === "me" && (!b?.poll || b.poll.id !== c.poll.id || b.poll.question !== c.poll.question || !mesmoJson(b.poll.options.map((o) => [o.id, o.label]), c.poll.options.map((o) => [o.id, o.label])))) {
      ops.push({
        t: "enquete",
        comunidade: c.id,
        chave: c.poll.id,
        pergunta: c.poll.question,
        opcoes: c.poll.options.map((o) => ({ id: o.id, label: o.label })),
      });
    }
    if (c.poll && (c.poll.myVote ?? null) !== (b?.poll?.myVote ?? null)) {
      ops.push({ t: "votar", comunidade: c.id, opcao: c.poll.myVote ?? null });
    }
  }
  const agoraIds = new Set(agora.map((c) => c.id));
  for (const b of antes) {
    if (!agoraIds.has(b.id) && ehDoServidor(b.id) && b.ownerId === "me") ops.push({ t: "comunidade_remover", id: b.id });
  }
  return ops;
}

function opsMarketplace(base: SimState, atual: SimState): OpSocial[] {
  const ops: OpSocial[] = [];
  const baseMap = new Map(base.marketplaceListings.map((l) => [l.id, l]));
  for (const l of atual.marketplaceListings) {
    if (l.sellerId !== "me") continue;
    const b = baseMap.get(l.id);
    const campos = {
      tipo: l.kind,
      titulo: l.title,
      descricao: l.description,
      preco: l.priceLabel,
      categoria: l.category,
      etiquetas: l.labels,
    };
    if (!b) {
      if (!ehDoServidor(l.id)) ops.push({ t: "anuncio", chave: l.id, ...campos });
    } else if (
      l.kind !== b.kind ||
      l.title !== b.title ||
      l.description !== b.description ||
      l.priceLabel !== b.priceLabel ||
      l.category !== b.category ||
      !mesmoJson(l.labels, b.labels)
    ) {
      ops.push({ t: "anuncio_editar", id: l.id, ...campos });
    }
  }
  const atuais = new Set(atual.marketplaceListings.map((l) => l.id));
  for (const b of base.marketplaceListings) {
    if (b.sellerId === "me" && !atuais.has(b.id) && ehDoServidor(b.id)) ops.push({ t: "anuncio_remover", id: b.id });
  }
  const interAntes = new Set(base.marketplaceInterested);
  for (const id of atual.marketplaceInterested) {
    if (!interAntes.has(id) && ehDoServidor(id)) ops.push({ t: "interesse", anuncio: id });
  }
  return ops;
}

/* ---------------------------------------------------------------- servidor → estado */

export function aplicarDados(estado: SimState, dados: DadosSociais): SimState {
  const proximoAntes = new Map(estado.friends.map((f) => [f.id, Boolean(f.close)]));
  const friends: Friend[] = dados.pessoas.map((p) => ({
    ...p,
    /* amigo próximo é marcação só minha, guardada no meu estado */
    close: p.connected ? (proximoAntes.get(p.id) ?? false) : false,
  }));

  const postsAntes = new Map(estado.myPosts.map((p) => [p.id, p]));
  const myPosts: MyPost[] = dados.minhasVitorias.map((v) => {
    const local = postsAntes.get(v.chave) ?? postsAntes.get(v.id);
    return {
      id: v.id,
      title: v.titulo,
      phrase: v.frase,
      icon: v.icone as MyPost["icon"],
      photoDataUrl: v.foto,
      source: local?.source,
      goalName: v.metaNome,
      received: v.recebidos,
      labels: v.etiquetas,
    };
  });

  const statusDenuncia = new Map(dados.denuncias.map((d) => [d.chave, d.status]));
  const safetyReports = (estado.safetyReports ?? []).map((r) => {
    const status = statusDenuncia.get(r.id);
    return status ? { ...r, status } : r;
  });

  /* interesse marcado em anúncio que ainda não tem id do servidor fica */
  const interesses = new Set([
    ...dados.meusInteresses,
    ...estado.marketplaceInterested.filter((id) => !ehDoServidor(id)),
  ]);

  /* desafios: definição e progresso dos outros vêm do servidor; o
     que é só meu (hábito ligado, linha de partida, bônus resgatado,
     desafio já fechado aqui) fica do meu aparelho */
  const desafiosAntes = new Map(estado.challenges.map((c) => [c.id, c]));
  const desafiosServidor = dados.desafios ?? [];
  const chavesDesafio = new Set(desafiosServidor.flatMap((d) => [d.id, d.chave]));
  const challenges: FriendChallenge[] = [
    ...desafiosServidor.map((d) => {
      const local = desafiosAntes.get(d.id) ?? (d.criador === "me" ? desafiosAntes.get(d.chave) : undefined);
      const dadosDef = d.dados as Partial<FriendChallenge>;
      const meuLocal = local?.participants.find((p) => p.id === "me");
      const participants = d.participantes.map((p) =>
        p.id === "me"
          ? { ...(meuLocal ?? {}), id: "me", goalLabel: meuLocal?.goalLabel ?? p.goalLabel, done: meuLocal?.done ?? p.done, target: meuLocal?.target ?? p.target, rewarded: meuLocal?.rewarded ?? false }
          : { id: p.id, goalLabel: p.goalLabel, done: p.done, target: p.target, rewarded: p.rewarded },
      );
      const metric = dadosDef.metric as ChallengeMetric | undefined;
      const baseline =
        local?.baseline ??
        (dadosDef.kind === "tempo-atividade" && metric && metric !== "personalizada" ? questMetricValue(estado, metric) : undefined);
      return {
        ...(dadosDef as FriendChallenge),
        id: d.id,
        participants,
        closed: local?.closed ?? false,
        ...(baseline !== undefined ? { baseline } : {}),
      };
    }),
    /* criado agora e ainda a caminho do servidor, ou só meu */
    ...estado.challenges.filter((c) => !ehDoServidor(c.id) && !chavesDesafio.has(c.id)),
  ];

  /* duelos: placar de cada um; os pontos do resultado entram uma
     vez só, quando os dois tiverem jogado */
  let pontosGanhos = 0;
  const duelos = dados.duelos ?? [];
  const quizAntes = new Map((estado.quizChallenges ?? []).map((q) => [q.id, q]));
  const chavesDuelo = new Set(duelos.flatMap((d) => [d.id, d.chave]));
  const quizChallenges: QuizChallenge[] = [
    ...duelos
      .filter((d) => d.tipo === "quiz")
      .map((d) => {
        const local = quizAntes.get(d.id) ?? (d.criador === "me" ? quizAntes.get(d.chave) : undefined);
        const def = d.dados as Partial<QuizChallenge>;
        const myScore = d.meuPlacar ?? local?.myScore ?? null;
        let pointsWon = local?.pointsWon ?? 0;
        let resultadoAplicado = local?.resultadoAplicado ?? false;
        if (myScore !== null && d.placarDele !== null && !resultadoAplicado) {
          pointsWon = quizPoints(myScore, d.placarDele, def.mode === "relampago");
          pontosGanhos += pointsWon;
          resultadoAplicado = true;
        }
        return {
          id: d.id,
          theme: def.theme ?? "",
          mode: (def.mode ?? "classico") as QuizChallenge["mode"],
          difficulty: (def.difficulty ?? "facil") as QuizChallenge["difficulty"],
          secondsPerQuestion: def.secondsPerQuestion ?? 20,
          opponentId: d.outro.id,
          opponentName: d.outro.name,
          questions: def.questions ?? [],
          myAnswers: local?.myAnswers ?? [],
          opponentScore: d.placarDele,
          myScore,
          pointsWon,
          resultadoAplicado,
          createdAt: d.criadoEm,
          status: myScore !== null ? ("concluido" as const) : ("jogando" as const),
        };
      }),
    ...(estado.quizChallenges ?? []).filter((q) => !ehDoServidor(q.id) && !chavesDuelo.has(q.id)),
  ];
  const vmAntes = new Map((estado.truthMythGames ?? []).map((g) => [g.id, g]));
  const truthMythGames: TruthMythGame[] = [
    ...duelos
      .filter((d) => d.tipo === "vm")
      .map((d) => {
        const local = vmAntes.get(d.id) ?? (d.criador === "me" ? vmAntes.get(d.chave) : undefined);
        const def = d.dados as Partial<TruthMythGame>;
        const myScore = d.meuPlacar ?? (local && local.myScore >= 0 ? local.myScore : -1);
        let pointsWon = local?.pointsWon ?? 0;
        let resultadoAplicado = local?.resultadoAplicado ?? false;
        if (myScore >= 0 && d.placarDele !== null && !resultadoAplicado) {
          pointsWon = truthMythPoints(myScore, d.placarDele);
          pontosGanhos += pointsWon;
          resultadoAplicado = true;
        }
        return {
          id: d.id,
          category: (def.category ?? "misturado") as TruthMythGame["category"],
          opponentId: d.outro.id,
          opponentName: d.outro.name,
          cardIds: def.cardIds ?? [],
          myAnswers: local?.myAnswers ?? [],
          myScore,
          opponentScore: d.placarDele,
          pointsWon,
          resultadoAplicado,
          createdAt: d.criadoEm,
        };
      }),
    ...(estado.truthMythGames ?? []).filter((g) => !ehDoServidor(g.id) && !chavesDuelo.has(g.id)),
  ].sort((a, b) => b.createdAt - a.createdAt);

  return {
    ...estado,
    points: estado.points + pontosGanhos,
    monthPoints: (estado.monthPoints ?? 0) + pontosGanhos,
    challenges,
    quizChallenges,
    truthMythGames,
    friends,
    myPosts,
    communities: dados.comunidades,
    marketplaceListings: dados.anuncios as MarketplaceListing[],
    marketplaceInterested: [...interesses],
    privateMessages: dados.mensagens,
    myTestimonials: dados.depoimentosParaMim,
    myComplimentsReceived: dados.elogiosRecebidos,
    blockedPeople: dados.bloqueados,
    safetyReports,
    pessoasPublicas: dados.diretorio,
  };
}
