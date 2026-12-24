/* Parte social real: a ponte tira do estado as operações certas,
   sem inventar nada e sem duplicar, e põe a resposta do servidor de
   volta sem apagar o que é só da pessoa. */
import { describe, expect, test } from "bun:test";
import { DEFAULT_STATE as VAZIO } from "../../src/seu-ritmo/areas/simulacao-estado";
import { aplicarDados, opsEntre } from "../../src/seu-ritmo/areas/social-ponte";
import type { SimState } from "../../src/seu-ritmo/areas/estado";
import type { DadosSociais, PessoaReal } from "../../src/seu-ritmo/areas/social-contrato";

const ana: PessoaReal = {
  id: "u2",
  name: "Ana",
  initials: "AN",
  color: "#00c9a7",
  action: "Correu 5 km",
  detail: "",
  icon: "run",
  streak: 3,
  since: "desde dezembro",
  phrase: "",
  points: 10,
  cheered: false,
  connected: true,
  vitoriaId: "v7",
  myComments: [],
  myCompliments: [],
  testimonials: [],
};

const base: SimState = {
  ...structuredClone(VAZIO),
  simDate: "2026-12-24",
  friends: [ana],
  communities: [
    {
      id: "sc1",
      name: "Corredores",
      description: "",
      category: "Esporte",
      icon: "run",
      color: "#00c9a7",
      ownerId: "u2",
      memberIds: ["u2"],
      topics: [
        { id: "st3", title: "Sábado", body: "7h?", authorId: "u2", whenLabel: "", likes: 0, comments: [] },
      ],
      poll: { id: "poll-sc1", question: "Hora?", authorId: "u2", options: [{ id: "a", label: "7h", votes: 0 }], myVote: null },
    },
  ],
  marketplaceListings: [],
  privateMessages: [{ id: "m9", personId: "u2", from: "them", text: "Oi!", whenLabel: "", read: false }],
};

describe("estado → operações", () => {
  test("sem mudança, nenhuma operação", () => {
    expect(opsEntre(base, structuredClone(base))).toEqual([]);
  });

  test("vitória nova vira uma operação com chave (idempotente)", () => {
    const atual = { ...base, myPosts: [{ id: "post-1", title: "Li 10 páginas", phrase: "", icon: "book" as const, photoDataUrl: null }] };
    const ops = opsEntre(base, atual);
    expect(ops).toEqual([expect.objectContaining({ t: "vitoria", chave: "post-1", titulo: "Li 10 páginas", dia: "2026-12-24" })]);
  });

  test("virada do dia limpa a lista sem apagar a vitória do servidor", () => {
    const comPost = { ...base, myPosts: [{ id: "v5", title: "x", phrase: "", icon: "sun" as const, photoDataUrl: null }] };
    expect(opsEntre(comPost, { ...comPost, myPosts: [], simDate: "2026-12-25" })).toEqual([]);
    expect(opsEntre(comPost, { ...comPost, myPosts: [] })).toEqual([{ t: "vitoria_remover", id: "v5" }]);
  });

  test("parabéns, comentário, elogio e depoimento para a pessoa", () => {
    const atual = {
      ...base,
      friends: [
        {
          ...ana,
          cheered: true,
          cheerMessage: "Boa!",
          myComments: ["Que ritmo!"],
          myCompliments: ["constante"],
          testimonials: [{ id: "dep-1", authorId: "me", text: "Inspira a turma", whenLabel: "agora" }],
        },
      ],
    };
    const tipos = opsEntre(base, atual).map((o) => o.t);
    expect(tipos).toEqual(["parabens", "comentario_vitoria", "elogio", "depoimento"]);
  });

  test("pedido de conexão, cancelar e desfazer", () => {
    const novo = { ...ana, id: "u3", connected: false, connectionRequested: true };
    expect(opsEntre(base, { ...base, friends: [ana, novo] })).toEqual([{ t: "conectar", pessoa: "u3" }]);
    const comPedido = { ...base, friends: [ana, novo] };
    expect(opsEntre(comPedido, { ...comPedido, friends: [ana, { ...novo, connectionRequested: false }] })).toEqual([{ t: "cancelar_pedido", pessoa: "u3" }]);
    expect(opsEntre(base, { ...base, friends: [{ ...ana, connected: false }] })).toEqual([{ t: "desconectar", pessoa: "u2" }]);
  });

  test("bloquear e denunciar entram na fila do servidor", () => {
    const atual: SimState = {
      ...base,
      blockedPeople: ["u2"],
      safetyReports: [{ id: "den-1", targetKind: "pessoa", targetId: "u2", targetLabel: "Ana", reason: "Spam", dateKey: "2026-12-24", status: "recebida" }],
    };
    const ops = opsEntre(base, atual);
    expect(ops).toContainEqual({ t: "bloquear", pessoa: "u2" });
    expect(ops).toContainEqual(expect.objectContaining({ t: "denuncia", chave: "den-1", alvoId: "u2", motivo: "Spam" }));
  });

  test("mensagem enviada e mensagem lida", () => {
    const atual = {
      ...base,
      privateMessages: [
        { ...base.privateMessages[0]!, read: true },
        { id: "pm-1", personId: "u2", from: "me" as const, text: "Bora!", whenLabel: "agora", read: true },
      ],
    };
    expect(opsEntre(base, atual)).toEqual([
      { t: "mensagem", pessoa: "u2", texto: "Bora!", chave: "pm-1" },
      { t: "mensagens_lidas", pessoa: "u2" },
    ]);
  });

  test("comunidade: entrar, abrir tópico, comentar, curtir e votar", () => {
    const c = base.communities[0]!;
    const atual = {
      ...base,
      communities: [
        {
          ...c,
          memberIds: [...c.memberIds, "me"],
          topics: [
            { ...c.topics[0]!, likedByMe: true, comments: [{ id: "com-1", authorId: "me", text: "Vou!", whenLabel: "", likes: 0 }] },
            { id: "topic-1", title: "Domingo?", body: "", authorId: "me", whenLabel: "", likes: 0, comments: [] },
          ],
          poll: { ...c.poll!, myVote: "a" },
        },
      ],
    };
    const ops = opsEntre(base, atual);
    expect(ops.map((o) => o.t)).toEqual(["entrar", "curtir", "comentario", "topico", "votar"]);
    expect(ops).toContainEqual(expect.objectContaining({ t: "comentario", topico: "st3", chave: "com-1" }));
    expect(ops).toContainEqual(expect.objectContaining({ t: "topico", comunidade: "sc1", chave: "topic-1" }));
  });

  test("comunidade nova minha leva os tópicos dela na mesma ida", () => {
    const atual = {
      ...base,
      communities: [
        ...base.communities,
        {
          id: "community-1",
          name: "Leitura",
          description: "",
          category: "Leitura",
          icon: "book" as const,
          color: "#4a7fb8",
          ownerId: "me",
          memberIds: ["me"],
          topics: [{ id: "topic-2", title: "Livro do mês", body: "", authorId: "me", whenLabel: "", likes: 0, comments: [] }],
          poll: null,
        },
      ],
    };
    expect(opsEntre(base, atual).map((o) => o.t)).toEqual(["comunidade", "topico"]);
  });

  test("anúncio: criar, editar, apagar e marcar interesse", () => {
    const anuncio = { id: "mk-1", kind: "servico" as const, title: "Aula", description: "", priceLabel: "R$ 50", category: "Esporte", sellerId: "me" };
    expect(opsEntre(base, { ...base, marketplaceListings: [anuncio] })[0]).toEqual(expect.objectContaining({ t: "anuncio", chave: "mk-1" }));
    const comServ = { ...base, marketplaceListings: [{ ...anuncio, id: "sa4" }, { ...anuncio, id: "sa5", sellerId: "u2" }] };
    expect(opsEntre(comServ, { ...comServ, marketplaceListings: [{ ...anuncio, id: "sa4", priceLabel: "R$ 40" }, comServ.marketplaceListings[1]!] })[0]).toEqual(
      expect.objectContaining({ t: "anuncio_editar", id: "sa4", preco: "R$ 40" }),
    );
    expect(opsEntre(comServ, { ...comServ, marketplaceListings: [comServ.marketplaceListings[1]!] })).toEqual([{ t: "anuncio_remover", id: "sa4" }]);
    expect(opsEntre(comServ, { ...comServ, marketplaceInterested: ["sa5"] })).toEqual([{ t: "interesse", anuncio: "sa5" }]);
  });
});

describe("servidor → estado", () => {
  const dados: DadosSociais = {
    eu: "u1",
    hoje: "2026-12-24",
    pessoas: [{ ...ana, cheered: true }],
    diretorio: { u9: { name: "Caio", initials: "CA", color: "#4a7fb8" } },
    minhasVitorias: [{ id: "v8", chave: "post-1", titulo: "Li", frase: "", icone: "book", foto: null, recebidos: [{ from: "Ana", message: "Boa!" }] }],
    comunidades: [],
    anuncios: [],
    meusInteresses: ["sa5"],
    mensagens: [],
    depoimentosParaMim: [],
    elogiosRecebidos: { constante: 2 },
    bloqueados: [],
    denuncias: [{ chave: "den-1", status: "em análise" }],
    silenciado: false,
  };

  test("amigo próximo continua sendo escolha minha", () => {
    const local = { ...base, friends: [{ ...ana, close: true }] };
    expect(aplicarDados(local, dados).friends[0]!.close).toBe(true);
  });

  test("minha vitória ganha o id do servidor e os parabéns recebidos", () => {
    const local = { ...base, myPosts: [{ id: "post-1", title: "Li", phrase: "", icon: "book" as const, photoDataUrl: null, source: "habit:ler" }] };
    const r = aplicarDados(local, dados);
    expect(r.myPosts[0]).toEqual(expect.objectContaining({ id: "v8", source: "habit:ler", received: [{ from: "Ana", message: "Boa!" }] }));
  });

  test("andamento da denúncia, elogios e diretório chegam; o resto do estado fica", () => {
    const local: SimState = {
      ...base,
      habits: [{ id: "h1", name: "Ler", icon: "book", meta: "", weekDone: 1, weekTarget: 3, doneToday: true, chain: [] }],
      safetyReports: [{ id: "den-1", targetKind: "pessoa", targetId: "u2", targetLabel: "Ana", reason: "Spam", dateKey: "2026-12-24", status: "recebida" }],
    };
    const r = aplicarDados(local, dados);
    expect(r.safetyReports![0]!.status).toBe("em análise");
    expect(r.myComplimentsReceived).toEqual({ constante: 2 });
    expect(r.pessoasPublicas?.u9?.name).toBe("Caio");
    expect(r.habits).toBe(local.habits);
  });

  test("depois de aplicar, a base não gera operação de volta", () => {
    const r = aplicarDados(base, dados);
    expect(opsEntre(r, structuredClone(r))).toEqual([]);
  });
});

describe("desafios e duelos entre pessoas reais", () => {
  const vazioSocial: DadosSociais = {
    eu: "u1", hoje: "2026-12-24", pessoas: [], diretorio: {}, minhasVitorias: [], comunidades: [], anuncios: [],
    meusInteresses: [], mensagens: [], depoimentosParaMim: [], elogiosRecebidos: {}, bloqueados: [], denuncias: [],
    desafios: [], duelos: [], silenciado: false,
  };

  test("duelo de quiz criado manda as perguntas; placar vai uma vez", () => {
    const quiz = {
      id: "quiz-1", theme: "Sono", mode: "classico" as const, difficulty: "facil" as const, secondsPerQuestion: 20,
      opponentId: "u2", opponentName: "Ana", questions: [], myAnswers: [], opponentScore: null, myScore: null,
      pointsWon: 0, createdAt: 1, status: "jogando" as const,
    };
    const criado = opsEntre(base, { ...base, quizChallenges: [quiz] });
    expect(criado.map((o) => o.t)).toEqual(["duelo"]);
    const comQuiz = { ...base, quizChallenges: [quiz] };
    expect(opsEntre(comQuiz, { ...comQuiz, quizChallenges: [{ ...quiz, myScore: 4, status: "concluido" as const }] })).toEqual([
      { t: "duelo_placar", duelo: "quiz-1", placar: 4 },
    ]);
  });

  test("pontos do duelo entram uma vez só, quando os dois jogaram", () => {
    const duelo = {
      id: "sq3", chave: "quiz-1", tipo: "quiz" as const, criador: "me", outro: { id: "u2", name: "Ana" },
      dados: { theme: "Sono", mode: "classico", difficulty: "facil", secondsPerQuestion: 20, questions: [] },
      meuPlacar: 4, placarDele: 2, criadoEm: 1,
    };
    const local = { ...base, points: 100, monthPoints: 50 };
    const r1 = aplicarDados(local, { ...vazioSocial, duelos: [duelo] });
    expect(r1.points).toBe(100 + 28);
    expect(r1.quizChallenges![0]).toEqual(expect.objectContaining({ id: "sq3", pointsWon: 28, resultadoAplicado: true, status: "concluido" }));
    const r2 = aplicarDados(r1, { ...vazioSocial, duelos: [duelo] });
    expect(r2.points).toBe(r1.points);
  });

  test("Verdadeiro ou Mito recebido aparece para jogar o mesmo baralho", () => {
    const duelo = {
      id: "sq4", chave: "verdade-mito-1", tipo: "vm" as const, criador: "u2", outro: { id: "u2", name: "Ana" },
      dados: { category: "saude", cardIds: ["c1", "c2"] }, meuPlacar: null, placarDele: 7, criadoEm: 2,
    };
    const r = aplicarDados(base, { ...vazioSocial, duelos: [duelo] });
    expect(r.truthMythGames![0]).toEqual(expect.objectContaining({ id: "sq4", myScore: -1, opponentScore: 7, cardIds: ["c1", "c2"] }));
    const jogado = { ...r, truthMythGames: [{ ...r.truthMythGames![0]!, myScore: 8 }] };
    expect(opsEntre(r, jogado)).toEqual([{ t: "duelo_placar", duelo: "sq4", placar: 8 }]);
  });

  test("desafio com amigo vai ao servidor; o progresso dos outros vem de lá", () => {
    const desafio = {
      id: "desafio-1", title: "Correr 3x", weekKey: "2026-12-21", bonus: 30,
      participants: [
        { id: "me", goalLabel: "Correr 3x", done: 0, target: 3 },
        { id: "u2", goalLabel: "Correr 3x", done: 0, target: 3 },
      ],
    };
    expect(opsEntre(base, { ...base, challenges: [desafio] })[0]).toEqual(
      expect.objectContaining({ t: "desafio", chave: "desafio-1", participantes: [
        { pessoa: "me", meta: "Correr 3x", alvo: 3 },
        { pessoa: "u2", meta: "Correr 3x", alvo: 3 },
      ] }),
    );
    const doServidor = {
      id: "sd9", chave: "desafio-1", criador: "me", dados: { title: "Correr 3x", weekKey: "2026-12-21", bonus: 30 },
      participantes: [
        { id: "me", goalLabel: "Correr 3x", done: 0, target: 3, rewarded: false },
        { id: "u2", goalLabel: "Correr 3x", done: 2, target: 3, rewarded: false },
      ],
    };
    const r = aplicarDados({ ...base, challenges: [desafio] }, { ...vazioSocial, desafios: [doServidor] });
    expect(r.challenges).toHaveLength(1);
    expect(r.challenges[0]!.participants.find((p) => p.id === "u2")!.done).toBe(2);
    const avancei = { ...r, challenges: [{ ...r.challenges[0]!, participants: r.challenges[0]!.participants.map((p) => (p.id === "me" ? { ...p, done: 1 } : p)) }] };
    expect(opsEntre(r, avancei)).toEqual([{ t: "desafio_progresso", desafio: "sd9", feito: 1, alvo: 3, cumpriu: false }]);
  });
});
