/* Testes das regras críticas do Seu Ritmo (auditoria de
   20/12/2026, ponto 5): pontos, baú surpresa, congelamento e
   liberação progressiva do gratuito — as regras que, se
   quebrarem, só aparecem semanas depois. Rodar com:
   bun test
   Os números esperados vêm das réguas (areas/moedas.tsx,
   areas/gamificacao.tsx, areas/estado.ts,
   areas/congelamentos.tsx); se uma régua mudar de propósito
   com o Maurício, o teste muda junto, na mesma leva. */
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DEFAULT_GOAL_TARGET,
  FREE_UNLOCKS,
  GOAL_TARGET_MANY_FROM,
  MIN_GOAL_TARGET,
  doublePointsActive,
  freeChestWaiting,
  freeModuleOpen,
  isSimpleMode,
  nextFreeChest,
  remainingFreeUnlocks,
  sanitizeGoalTarget,
  surpriseChestAvailable,
  type SimState,
} from "../../src/seu-ritmo/areas/estado";
import {
  bonusFreezes,
  consumeStreakFreeze,
  freezesAvailableInMonth,
  freezesBreakdownLabel,
  grantChestFreeze,
  monthlyFreezesLeft,
  streakFreezesLeft,
} from "../../src/seu-ritmo/areas/congelamentos";
import { LEVELS, levelIndexFor } from "../../src/seu-ritmo/areas/gamificacao";
import { DAILY_POINT_CAPS, POINTS } from "../../src/seu-ritmo/areas/moedas";
import {
  applyGain,
  awardTaskCompletion,
  longestChainRun,
  rewardChests,
  unopenedChests,
} from "../../src/seu-ritmo/areas/recompensas";
import { DEFAULT_STATE as ESTADO_VAZIO, parseState } from "../../src/seu-ritmo/areas/simulacao-estado";
import { DEFAULT_STATE } from "./estado-exemplo";
import { CENARIOS_SIMULACAO } from "../../src/seu-ritmo/areas/simulacao-cenarios";
import type { BoardCard } from "../../src/seu-ritmo/areas/quadros-regras";
import {
  CHALLENGE_ACTIVITY_METRICS,
  challengePlanLabel,
  occurrencesInPeriod,
  planTarget,
  questMetricValue,
  regularityLabel,
} from "../../src/seu-ritmo/areas/desafios-regras";
import {
  DONE_TASK_FILTERS_ALL,
  doneTaskFilterOptions,
  filterDoneTasks,
  type DoneTask,
} from "../../src/seu-ritmo/areas/tarefas-concluidas-regras";
import {
  TRUTH_MYTH_CARDS,
  buildTruthMythDeck,
  truthMythPoints,
  truthMythRoundSize,
} from "../../src/seu-ritmo/areas/verdadeiro-ou-mito";

/* estado de partida fixo: domingo 20/12/2026, modo Simples */
function base(over: Partial<SimState> = {}): SimState {
  return {
    ...DEFAULT_STATE,
    simDate: "2026-12-20",
    points: 260,
    weekPoints: 80,
    monthPoints: 70,
    actionPoints: 260,
    passPoints: 70,
    habitAwarded: [],
    freeUnlocksOpened: [],
    surpriseChestOpened: false,
    doublePointsUntil: null,
    streakFreezeMonth: "2026-12",
    streakFreezesUsed: 0,
    streakFreezesBonus: 0,
    openedChests: [],
    settings: { ...DEFAULT_STATE.settings, appMode: "simples" },
    ...over,
  };
}

describe("pontos (applyGain)", () => {
  test("ponto de ação soma em planta, semana, mês, ação e passe", () => {
    const s = applyGain(base(), POINTS.habit);
    expect(s.points).toBe(260 + POINTS.habit);
    expect(s.weekPoints).toBe(80 + POINTS.habit);
    expect(s.monthPoints).toBe(70 + POINTS.habit);
    expect(s.actionPoints).toBe(260 + POINTS.habit);
    expect(s.passPoints).toBe(70 + POINTS.habit);
  });

  test("bônus soma na planta, mas não vira ponto de ação nem de passe", () => {
    const s = applyGain(base(), 20, "bonus");
    expect(s.points).toBe(280);
    expect(s.actionPoints).toBe(260);
    expect(s.passPoints).toBe(70);
  });

  test("semana em dobro dobra só o ponto de ação, nunca o bônus", () => {
    const dobrando = base({ doublePointsUntil: "2026-12-27" });
    expect(applyGain(dobrando, POINTS.habit).points).toBe(260 + POINTS.habit * 2);
    expect(applyGain(dobrando, 20, "bonus").points).toBe(280);
  });

  test("dobro vencido não dobra; no último dia ainda vale", () => {
    expect(doublePointsActive(base({ doublePointsUntil: "2026-12-19" }))).toBe(false);
    expect(doublePointsActive(base({ doublePointsUntil: "2026-12-20" }))).toBe(true);
    expect(doublePointsActive(base())).toBe(false);
  });

  test("ponto nunca fica abaixo de zero", () => {
    expect(applyGain(base({ points: 5 }), -50).points).toBe(0);
  });
});

describe("tarefa concluída pontua uma vez (awardTaskCompletion)", () => {
  const card: BoardCard = { id: "c1", title: "Teste", col: "feito", quadrant: "fazer" };

  test("primeira conclusão pontua e alimenta a missão", () => {
    const s = awardTaskCompletion(base(), card);
    expect(s.points).toBe(260 + POINTS.task);
    expect(s.missions.progress.task).toBe((DEFAULT_STATE.missions.progress.task ?? 0) + 1);
  });

  test("reabrir e concluir de novo no mesmo dia não duplica", () => {
    const once = awardTaskCompletion(base(), card);
    const twice = awardTaskCompletion(once, card);
    expect(twice.points).toBe(once.points);
    expect(twice.missions.progress.task).toBe(once.missions.progress.task);
  });

  test("cartão sem quadrante não pontua aqui", () => {
    const semQuadrante: BoardCard = { id: "c2", title: "Teste", col: "feito" };
    expect(awardTaskCompletion(base(), semQuadrante).points).toBe(260);
  });

  test("passou do teto diário, conclui sem ponto novo", () => {
    const noTeto = base({
      habitAwarded: Array.from({ length: DAILY_POINT_CAPS.task }, (_, i) => `task:outra-${i}`),
    });
    expect(awardTaskCompletion(noTeto, card).points).toBe(260);
  });
});

describe("liberação progressiva do gratuito", () => {
  test("o conjunto da escolha é baús, Foco do dia, Atividades, Revisão do dia, Sua Vida em Semanas — sem Ranking, Marketplace e afiliados", () => {
    expect(FREE_UNLOCKS.map((u) => u.id)).toEqual(["baus", "foco", "atividades", "revisao", "vida"]);
  });

  test("Foco do dia bloqueado no grátis até ser escolhido num baú (20/12/2026, à noite)", () => {
    expect(freeModuleOpen(base(), "foco")).toBe(false);
    expect(freeModuleOpen(base({ freeUnlocksOpened: ["baus"] }), "foco")).toBe(false);
    expect(freeModuleOpen(base({ freeUnlocksOpened: ["baus", "foco"] }), "foco")).toBe(true);
    const completo = base({ settings: { ...DEFAULT_STATE.settings, appMode: "completo" } });
    expect(freeModuleOpen(completo, "foco")).toBe(true);
  });

  test("no Simples, módulo só abre depois do baú dele; no Completo, tudo abre", () => {
    expect(freeModuleOpen(base(), "atividades")).toBe(false);
    expect(freeModuleOpen(base({ freeUnlocksOpened: ["atividades"] }), "atividades")).toBe(true);
    const completo = base({ settings: { ...DEFAULT_STATE.settings, appMode: "completo" } });
    expect(freeModuleOpen(completo, "vida")).toBe(true);
    expect(isSimpleMode(base())).toBe(true);
    expect(isSimpleMode(completo)).toBe(false);
  });

  test("em cada baú a pessoa escolhe entre os que faltam, sem ordem fixa", () => {
    /* primeiro baú (Broto): pode escolher qualquer um, inclusive
       o Foco do dia logo de cara */
    expect(nextFreeChest(base())?.levelIndex).toBe(1);
    expect(nextFreeChest(base())?.remaining.map((u) => u.id)).toEqual([
      "baus", "foco", "atividades", "revisao", "vida",
    ]);
    /* escolheu o Foco do dia primeiro: o que sobrou fica para os
       próximos baús, e o próximo baú é o da Mudinha */
    const depoisDoFoco = base({ freeUnlocksOpened: ["foco"] });
    expect(nextFreeChest(depoisDoFoco)?.levelIndex).toBe(2);
    expect(remainingFreeUnlocks(depoisDoFoco).map((u) => u.id)).toEqual([
      "baus", "atividades", "revisao", "vida",
    ]);
    /* ordem qualquer vale: vida primeiro, baús por último */
    expect(
      nextFreeChest(base({ freeUnlocksOpened: ["vida", "revisao", "atividades", "foco"] }))
        ?.remaining.map((u) => u.id),
    ).toEqual(["baus"]);
    expect(
      nextFreeChest(base({ freeUnlocksOpened: ["baus", "foco", "atividades", "revisao", "vida"] })),
    ).toBeNull();
  });

  test("baú espera só quando o estágio da planta alcança o próximo baú", () => {
    const broto = LEVELS[1]?.points ?? 150;
    expect(freeChestWaiting(base({ points: broto - 1 }))).toBeNull();
    expect(freeChestWaiting(base({ points: broto }))?.remaining).toHaveLength(5);
    /* já escolheu um módulo: o próximo baú pede Mudinha, e nele
       dá para escolher qualquer um dos quatro que sobraram */
    const mudinha = LEVELS[2]?.points ?? 900;
    expect(freeChestWaiting(base({ points: mudinha - 1, freeUnlocksOpened: ["foco"] }))).toBeNull();
    expect(
      freeChestWaiting(base({ points: mudinha, freeUnlocksOpened: ["foco"] }))?.remaining.map(
        (u) => u.id,
      ),
    ).toEqual(["baus", "atividades", "revisao", "vida"]);
  });
});

describe("baú surpresa de domingo", () => {
  /* cenário certo: Simples, Galhinho (nível 3), ainda com
     módulo para escolher, domingo, nunca aberto */
  const certo = () =>
    base({ points: LEVELS[3]?.points ?? 1800, freeUnlocksOpened: ["baus", "foco", "atividades"] });

  test("aparece no cenário certo", () => {
    expect(surpriseChestAvailable(certo())).toBe(true);
  });

  test("não aparece fora do domingo", () => {
    expect(surpriseChestAvailable({ ...certo(), simDate: "2026-12-21" })).toBe(false);
  });

  test("não repete depois de aberto", () => {
    expect(surpriseChestAvailable({ ...certo(), surpriseChestOpened: true })).toBe(false);
  });

  test("não aparece antes do Galhinho nem depois de escolher todos os módulos", () => {
    expect(
      surpriseChestAvailable(base({ points: LEVELS[2]?.points ?? 900, freeUnlocksOpened: ["baus"] })),
    ).toBe(false);
    expect(
      surpriseChestAvailable({
        ...certo(),
        freeUnlocksOpened: ["baus", "foco", "atividades", "revisao", "vida"],
      }),
    ).toBe(false);
  });

  test("só no Galhinho: antes dele não vem, passou dele não volta", () => {
    expect(surpriseChestAvailable({ ...certo(), points: LEVELS[2]?.points ?? 900 })).toBe(false);
    expect(surpriseChestAvailable({ ...certo(), points: LEVELS[4]?.points ?? 3600 })).toBe(false);
  });

  test("não aparece no Completo", () => {
    expect(
      surpriseChestAvailable({
        ...certo(),
        settings: { ...DEFAULT_STATE.settings, appMode: "completo" },
      }),
    ).toBe(false);
  });
});

describe("congelamento da corrente", () => {
  test("cota é 2 por mês e renova na virada", () => {
    expect(monthlyFreezesLeft(base())).toBe(2);
    expect(monthlyFreezesLeft(base({ streakFreezesUsed: 2 }))).toBe(0);
    expect(monthlyFreezesLeft(base({ streakFreezesUsed: 2 }), "2027-01")).toBe(2);
  });

  test("guardado de baú não vence na virada do mês", () => {
    const s = base({ streakFreezesUsed: 2, streakFreezesBonus: 3 });
    expect(streakFreezesLeft(s)).toBe(3);
    expect(freezesAvailableInMonth(s, "2027-01")).toBe(5);
    expect(bonusFreezes(base({ streakFreezesBonus: -4 }))).toBe(0);
  });

  test("abrir baú guarda +1", () => {
    expect(bonusFreezes(grantChestFreeze(base()))).toBe(1);
    expect(bonusFreezes(grantChestFreeze(base({ streakFreezesBonus: 2 })))).toBe(3);
  });

  test("gasta primeiro o do mês, só depois o guardado", () => {
    const comOsDois = base({ streakFreezesUsed: 1, streakFreezesBonus: 1 });
    const gastouMes = consumeStreakFreeze(comOsDois, "2026-12-19");
    expect(gastouMes.streakFreezesUsed).toBe(2);
    expect(bonusFreezes(gastouMes)).toBe(1);
    expect(gastouMes.streakFrozenDate).toBe("2026-12-19");

    const soGuardado = base({ streakFreezesUsed: 2, streakFreezesBonus: 1 });
    const gastouGuardado = consumeStreakFreeze(soGuardado, "2026-12-19");
    expect(bonusFreezes(gastouGuardado)).toBe(0);
    expect(gastouGuardado.streakFrozenDate).toBe("2026-12-19");
  });

  test("sem nenhum disponível, nada muda", () => {
    const semNada = base({ streakFreezesUsed: 2, streakFreezesBonus: 0 });
    expect(consumeStreakFreeze(semNada, "2026-12-19")).toBe(semNada);
  });

  test("frase de onde vieram acompanha a conta", () => {
    expect(freezesBreakdownLabel(base())).toContain("2 do mês");
    expect(freezesBreakdownLabel(base({ streakFreezesBonus: 1 }))).toContain("1 guardado de baú");
  });
});

describe("planta e baús de recompensa", () => {
  test("nível sobe nas fronteiras de pontos e nunca encolhe por leitura", () => {
    expect(levelIndexFor(0)).toBe(0);
    expect(levelIndexFor((LEVELS[1]?.points ?? 150) - 1)).toBe(0);
    expect(levelIndexFor(LEVELS[1]?.points ?? 150)).toBe(1);
    expect(levelIndexFor(999999)).toBe(LEVELS.length - 1);
  });

  test("baú de recompensa nasce do Ramo em diante, um por nível", () => {
    expect(rewardChests(base({ points: (LEVELS[4]?.points ?? 3600) - 1 }))).toEqual([]);
    const ramo = rewardChests(base({ points: LEVELS[4]?.points ?? 3600 }));
    expect(ramo.map((c) => c.id)).toEqual(["bau-nivel-4"]);
    const arvore = rewardChests(base({ points: LEVELS[6]?.points ?? 8100 }));
    expect(arvore.map((c) => c.id)).toEqual(["bau-nivel-4", "bau-nivel-5", "bau-nivel-6"]);
  });

  test("corrente de 12 semanas fechadas rende baú; quebra zera a sequência", () => {
    const habit = (chain: SimState["habits"][number]["chain"]) => ({
      ...DEFAULT_STATE.habits[0]!,
      chain,
    });
    const doze = base({ habits: [habit(Array(12).fill("done"))] });
    expect(longestChainRun(doze)).toBe(12);
    expect(rewardChests(doze).map((c) => c.id)).toContain("bau-corrente-12");

    const quebrada = base({
      habits: [habit([...Array(11).fill("done"), "broken", ...Array(11).fill("done")])],
    });
    expect(longestChainRun(quebrada)).toBe(11);
    expect(rewardChests(quebrada).map((c) => c.id)).not.toContain("bau-corrente-12");
  });

  test("baú aberto sai da lista de não abertos", () => {
    const s = base({ points: LEVELS[4]?.points ?? 3600, openedChests: ["bau-nivel-4"] });
    expect(unopenedChests(s)).toEqual([]);
  });
});

describe("combinado do dia e estado antigo", () => {
  test("combinado: padrão dois, mínimo um, máximo quantos quiser", () => {
    expect(DEFAULT_GOAL_TARGET).toBe(2);
    expect(MIN_GOAL_TARGET).toBe(1);
    expect(GOAL_TARGET_MANY_FROM).toBe(3);
    expect(DEFAULT_STATE.goalTarget).toBe(2);
    /* 1 hábito só é escolha válida da pessoa */
    expect(sanitizeGoalTarget(1)).toBe(1);
    expect(sanitizeGoalTarget(0)).toBe(1);
    expect(sanitizeGoalTarget(101)).toBe(101);
    expect(sanitizeGoalTarget(3)).toBe(3);
    expect(sanitizeGoalTarget("quebrado")).toBe(2);
    expect(sanitizeGoalTarget(undefined)).toBe(2);
  });

  test("mudar para três ou mais avisa que começa a ficar muito hábito", () => {
    const seletor = readFileSync(
      join(import.meta.dir, "../../src/seu-ritmo/areas/eu-personalizacao.tsx"),
      "utf8",
    );
    expect(seletor).toContain("n >= GOAL_TARGET_MANY_FROM");
    expect(seletor).toContain("começa a ficar muito hábito");
    expect(seletor).toContain("{[1, 2, 3, 4, 5, 6, 7].map");
    expect(seletor).toContain("máximo quantos você quiser");
  });

  test("estado vazio ou corrompido abre no exemplo, sem travar", () => {
    expect(parseState(null)).toBe(ESTADO_VAZIO);
    expect(parseState("{não é json")).toBe(ESTADO_VAZIO);
    expect(parseState("{}")).toBe(ESTADO_VAZIO);
  });

  test("estado antigo sem campos novos abre com padrão seguro", () => {
    const antigo = JSON.stringify({
      habits: DEFAULT_STATE.habits,
      friends: DEFAULT_STATE.friends,
      simDate: "2026-12-20",
      goalTarget: 1,
      streakFreezesBonus: -9,
    });
    const s = parseState(antigo);
    /* 1 salvo é o mínimo válido: continua 1, não sobe sozinho */
    expect(s.goalTarget).toBe(1);
    expect(s.streakFreezesBonus).toBe(0);
    expect(isSimpleMode(s)).toBe(true);
  });
});

describe("cenários de teste da simulação (só protótipo)", () => {
  const cenario = (id: string) => {
    const found = CENARIOS_SIMULACAO.find((c) => c.id === id);
    if (!found) throw new Error(`cenário ${id} não existe`);
    return found;
  };

  test("domingo do baú surpresa deixa o baú disponível de verdade", () => {
    /* parte de uma segunda-feira qualquer */
    const s = cenario("domingo-bau-surpresa").aplicar(base({ simDate: "2026-12-21" }));
    expect(surpriseChestAvailable(s)).toBe(true);
  });

  test("primeiro baú esperando deixa o baú do gratuito esperando", () => {
    const s = cenario("primeiro-bau-esperando").aplicar(base());
    expect(freeChestWaiting(s)?.remaining.map((u) => u.id)).toEqual([
      "baus", "foco", "atividades", "revisao", "vida",
    ]);
  });

  test("perto de subir deixa faltando 10 pontos para o próximo nível", () => {
    const s = cenario("perto-de-subir").aplicar(base());
    const proximo = LEVELS[levelIndexFor(s.points) + 1];
    expect(proximo && proximo.points - s.points).toBe(10);
  });

  test("ontem escapou arma a pergunta com 1 congelamento disponível", () => {
    const s = cenario("ontem-escapou").aplicar(base());
    expect(s.streakFreezePending?.missedDate).toBe("2026-12-19");
    expect(streakFreezesLeft(s)).toBe(1);
  });
});

describe("painéis do Painel interativo (migrações até a v15)", () => {
  const salvoV7 = (settings: Partial<SimState["settings"]>) =>
    JSON.stringify({
      ...DEFAULT_STATE,
      homeLayoutVersion: 7,
      settings: { ...DEFAULT_STATE.settings, ...settings },
    });

  test("quem estava no padrão ganha o Cumprimento de hábitos na frente, expandido, sem perder os oito", () => {
    const s = parseState(
      salvoV7({
        homeCards: [
          "foco", "corrida", "tarefas", "saldo",
          "habitos", "metas", "planta", "vitorias",
        ],
        homeCardLayout: "padrao",
        homeCardsExpanded: ["saldo"],
      }),
    );
    expect(s.homeLayoutVersion).toBe(15);
    /* "habitos", "planta", "foco" e "vitorias" saíram do
       catálogo de Painéis (20/12/2026) */
    expect(s.settings.homeCards.slice(0, 5)).toEqual([
      "cumprimento-habitos",
      "corrida", "tarefas", "saldo", "metas",
    ]);
    /* v15: o Cumprimento é o painel fixado no início,
       integrado à explicação e aberto; os outros minimizados */
    expect(s.settings.homePinnedPanel).toBe("cumprimento-habitos");
    expect(s.settings.homeCardsExpanded).toEqual(["cumprimento-habitos"]);
  });

  test("quem tinha seis painéis ganha um espaço a mais, sem sumir nenhum", () => {
    const s = parseState(
      salvoV7({
        homeCards: ["saldo", "tarefas", "foco", "metas", "habitos", "planta"],
        homeCardLayout: "seis",
        homeCardsExpanded: [],
      }),
    );
    expect(s.settings.homeCardLayout).toBe("personalizado");
    expect(s.settings.homeCardSizes).toHaveLength(7);
    expect(s.settings.homeCards.slice(0, 5)).toEqual([
      "cumprimento-habitos",
      "saldo", "tarefas", "metas", "corrida",
    ]);
  });

  test("v15: Cumprimento fora da frente volta para primeiro, fixado e aberto, outros minimizados", () => {
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 13,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: ["saldo", "tarefas", "cumprimento-habitos"],
          homeCardLayout: "personalizado",
          homeCardSizes: ["metade", "metade", "metade"],
          homeCardsExpanded: ["saldo", "tarefas"],
        },
      }),
    );
    expect(s.homeLayoutVersion).toBe(15);
    expect(s.settings.homeCards.slice(0, 3)).toEqual([
      "cumprimento-habitos",
      "saldo",
      "tarefas",
    ]);
    expect(s.settings.homeCardsExpanded).toEqual(["cumprimento-habitos"]);
  });

  test("migração v15: fixado aberto integrado à explicação e os outros minimizados uma vez", () => {
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 14,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: ["cumprimento-habitos", "tarefas", "saldo"],
          homeCardLayout: "personalizado",
          homeCardSizes: ["metade", "metade", "metade"],
          homeCardsExpanded: ["tarefas", "saldo"],
        },
      }),
    );
    expect(s.homeLayoutVersion).toBe(15);
    expect(s.settings.homePinnedPanel).toBe("cumprimento-habitos");
    expect(s.settings.homeCards.slice(0, 3)).toEqual([
      "cumprimento-habitos",
      "tarefas",
      "saldo",
    ]);
    expect(s.settings.homeCardsExpanded).toEqual(["cumprimento-habitos"]);
  });

  test("depois da v15, a troca do fixado fica: outro painel fixado na frente e aberto, anterior minimizado, expandidos escolhidos preservados", () => {
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 15,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: ["saldo", "cumprimento-habitos", "tarefas"],
          homeCardLayout: "personalizado",
          homeCardSizes: ["metade", "metade", "metade"],
          homePinnedPanel: "saldo",
          homeCardsExpanded: ["saldo", "tarefas"],
        },
      }),
    );
    expect(s.settings.homePinnedPanel).toBe("saldo");
    expect(s.settings.homeCards.slice(0, 3)).toEqual([
      "saldo",
      "cumprimento-habitos",
      "tarefas",
    ]);
    /* Cumprimento voltou para os minimizados; Tarefas expandida
       por escolha da pessoa continua expandida */
    expect(s.settings.homeCardsExpanded).toEqual(["saldo", "tarefas"]);
  });

  test("fixado salvo desligado ou inválido cai para o Cumprimento ativo, ou para o primeiro ativo", () => {
    const comCumprimento = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 15,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: ["tarefas", "cumprimento-habitos", "saldo"],
          homeCardLayout: "personalizado",
          homeCardSizes: ["metade", "metade", "metade"],
          homePinnedPanel: "metas",
          homeCardsExpanded: [],
        },
      }),
    );
    expect(comCumprimento.settings.homePinnedPanel).toBe(
      "cumprimento-habitos",
    );
    expect(comCumprimento.settings.homeCards[0]).toBe(
      "cumprimento-habitos",
    );
    expect(comCumprimento.settings.homeCardsExpanded).toContain(
      "cumprimento-habitos",
    );
  });

  test("Cumprimento desligado na Personalização continua desligado na leitura", () => {
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 13,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: [
            "tarefas", "saldo", "corrida",
            "metas", "revisao", "vida-semanas",
            "cumprimento-habitos",
          ],
          homeCardLayout: "personalizado",
          homeCardSizes: Array(6).fill("metade"),
          homeCardsExpanded: ["tarefas"],
        },
      }),
    );
    const visiveis = s.settings.homeCards.slice(
      0,
      s.settings.homeCardSizes.length,
    );
    expect(visiveis).not.toContain("cumprimento-habitos");
    /* sem o Cumprimento, o início passa para o primeiro ativo,
       aberto e integrado à explicação */
    expect(s.settings.homePinnedPanel).toBe("tarefas");
    expect(s.settings.homeCardsExpanded).toEqual(["tarefas"]);
  });
});

/* Auditoria completa de 20/12/2026: ordem das Ferramentas
   (Assistente movível), categoria que mais pesou no painel
   Financeiro e cobertura do mapa de exportação. */
import {
  mergeToolOrder,
  orderSimpleTools,
  orderToolsBySavedOrder,
} from "../../src/seu-ritmo/areas/ferramentas-ordem";
import { monthCategorySpending } from "../../src/seu-ritmo/areas/financas-regras";
import { CAMPOS_MAPEADOS } from "../../src/seu-ritmo/areas/modelo-dados";
import {
  DEFAULT_HOME_FOOTER_SHORTCUTS,
  DEFAULT_HOME_SHORTCUTS,
  HOME_CARD_OPTIONS,
  HOME_SHORTCUT_ACCESS,
  HOME_SHORTCUT_OPTIONS,
  sanitizeHomeCards,
  sanitizeHomeFooterShortcuts,
} from "../../src/seu-ritmo/areas/hoje-catalogo";

describe("ordem das Ferramentas (Assistente movível)", () => {
  const tools = [
    { key: "assistente" },
    { key: "financas" },
    { key: "tarefas" },
    { key: "habitos" },
  ];

  test("sem ordem salva, o Assistente nasce primeiro e nada some", () => {
    expect(orderToolsBySavedOrder(tools, []).map((t) => t.key)).toEqual([
      "assistente",
      "financas",
      "tarefas",
      "habitos",
    ]);
  });

  test("ordem salva manda, sem repetir nem inventar ferramenta", () => {
    expect(
      orderToolsBySavedOrder(tools, ["tarefas", "assistente", "tarefas", "sumiu"]).map(
        (t) => t.key,
      ),
    ).toEqual(["tarefas", "assistente", "financas", "habitos"]);
  });

  test("Simples mostra só o liberado, na ordem salva", () => {
    expect(
      orderSimpleTools(tools, ["habitos", "tarefas", "financas"], ["financas", "habitos"]).map(
        (t) => t.key,
      ),
    ).toEqual(["financas", "habitos", "tarefas"]);
  });

  test("salvar as visíveis guarda o lugar das escondidas", () => {
    expect(
      mergeToolOrder(
        ["assistente", "financas", "tarefas", "habitos"],
        ["assistente", "financas", "tarefas", "habitos"],
        ["habitos", "financas"],
      ),
    ).toEqual(["assistente", "habitos", "tarefas", "financas"]);
  });
});

describe("painel Financeiro: categoria que mais pesou", () => {
  test("primeira categoria é a de maior gasto do mês, com a fatia dos gastos", () => {
    const categorias = monthCategorySpending(DEFAULT_STATE.finances, "2026-12-20");
    expect(categorias[0]?.category).toBe("Moradia");
    expect(categorias[0]?.total).toBe(1500);
    expect(categorias[0]?.share).toBeGreaterThan(50);
  });

  test("mês sem gasto não inventa categoria", () => {
    expect(monthCategorySpending([], "2026-12-20")).toEqual([]);
  });
});

describe("mapa de exportação para o banco externo", () => {
  test("todo campo do estado tem dono no modelo de dados", () => {
    const campos = Object.keys(DEFAULT_STATE);
    const semDono = campos.filter((campo) => !CAMPOS_MAPEADOS.includes(campo));
    expect(semDono).toEqual([]);
  });
});

describe("desafios: campos personalizáveis ao criar", () => {
  test("regularidade tem nome simples, sem máximo escondido", () => {
    expect(regularityLabel(0)).toBe("no seu ritmo");
    expect(regularityLabel(undefined)).toBe("no seu ritmo");
    expect(regularityLabel(1)).toBe("1x na semana");
    expect(regularityLabel(3)).toBe("3x na semana");
    expect(regularityLabel(7)).toBe("todo dia");
  });

  test("ocorrências da regularidade dentro do período", () => {
    expect(occurrencesInPeriod(3, 7)).toBe(3);
    expect(occurrencesInPeriod(3, 21)).toBe(9);
    expect(occurrencesInPeriod(7, 10)).toBe(10);
    expect(occurrencesInPeriod(1, 2)).toBe(1);
    expect(occurrencesInPeriod(0, 7)).toBeNull();
  });

  test("plano calcula a meta: distância de cada corrida × regularidade", () => {
    expect(planTarget(5, 3, 7, "km")).toBe(15);
    expect(planTarget(5, 3, 21, "km")).toBe(45);
    expect(planTarget(2.5, 2, 7, "km")).toBe(5);
    expect(planTarget(30, 7, 7, "min")).toBe(210);
    expect(planTarget(5, 0, 7, "km")).toBeNull();
    expect(planTarget(0, 3, 7, "km")).toBeNull();
  });

  test("frase do plano para o cartão do desafio", () => {
    const base = {
      id: "d1",
      title: "Semana de corrida",
      weekKey: "2026-12-14",
      bonus: 30,
      kind: "tempo-atividade" as const,
      metric: "corrida" as const,
      participants: [{ id: "me", goalLabel: "15 km", done: 0, target: 15 }],
    };
    expect(challengePlanLabel({ ...base, perTime: 5, timesPerWeek: 3 })).toBe(
      "5 km por vez · 3x na semana",
    );
    expect(challengePlanLabel(base)).toBe("");
  });
});

describe("jogo Verdadeiro ou Mito", () => {
  test("baralho da categoria só tem cartas dela, sem repetir", () => {
    const deck = buildTruthMythDeck("treino", "partida-teste");
    expect(deck.length).toBe(8);
    expect(deck.every((c) => c.category === "treino")).toBe(true);
    expect(new Set(deck.map((c) => c.id)).size).toBe(deck.length);
  });

  test("misturado monta 10 cartas e a mesma semente repete o baralho", () => {
    const a = buildTruthMythDeck("misturado", "partida-1");
    const b = buildTruthMythDeck("misturado", "partida-1");
    expect(a.length).toBe(10);
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
  });

  test("toda carta tem explicação para aprender depois da resposta", () => {
    expect(TRUTH_MYTH_CARDS.length).toBe(24);
    for (const card of TRUTH_MYTH_CARDS) {
      expect(card.statement.length).toBeGreaterThan(10);
      expect(card.explanation.length).toBeGreaterThan(40);
    }
    /* equilíbrio: nem tudo verdade, nem tudo mito */
    const truths = TRUTH_MYTH_CARDS.filter((c) => c.isTrue).length;
    expect(truths).toBeGreaterThanOrEqual(10);
    expect(truths).toBeLessThanOrEqual(14);
  });

  test("pontos: sozinho por acerto; com amigo, régua do duelo", () => {
    expect(truthMythPoints(7, null)).toBe(14);
    expect(truthMythPoints(8, 6)).toBe(36);
    expect(truthMythPoints(6, 6)).toBe(10);
    expect(truthMythPoints(4, 6)).toBe(0);
  });
});

describe("painel Sua vida em semanas", () => {
  test("entra no padrão como sétimo painel, sem tirar os seis", () => {
    const ids = sanitizeHomeCards(undefined, 7);
    expect(ids).toHaveLength(7);
    expect(ids).toContain("vida-semanas");
    expect(ids[0]).toBe("cumprimento-habitos");
    /* quem tinha os seis salvos ganha o novo na leitura */
    const salvos = sanitizeHomeCards(
      ["cumprimento-habitos", "tarefas", "revisao", "metas", "corrida", "saldo"],
      7,
    );
    expect(salvos[6]).toBe("vida-semanas");
    expect(HOME_CARD_OPTIONS.map((o) => o.id)).toContain("vida-semanas");
  });

  /* regressão de 20/12/2026: quem já tinha os painéis salvos
     numa disposição cheia (seis espaços) não via o painel no
     Painel interativo — ele existia no catálogo, mas fora dos
     espaços visíveis. A migração v13 abre um espaço a mais no
     fim, sem tirar nem reordenar nenhum painel da pessoa */
  test("quem tinha seis painéis salvos ganha o Sua vida em semanas no fim do Painel", () => {
    const seis = [
      "cumprimento-habitos", "tarefas", "saldo",
      "corrida", "metas", "revisao",
    ] as const;
    for (const layout of ["seis", "personalizado"] as const) {
      const s = parseState(
        JSON.stringify({
          ...DEFAULT_STATE,
          homeLayoutVersion: 12,
          settings: {
            ...DEFAULT_STATE.settings,
            homeCards: [...seis, "vida-semanas"],
            homeCardLayout: layout,
            homeCardSizes: Array(6).fill("metade"),
            homeCardsExpanded: [],
          },
        }),
      );
      expect(s.homeLayoutVersion).toBe(15);
      const visiveis = s.settings.homeCards.slice(
        0,
        s.settings.homeCardSizes.length,
      );
      expect(visiveis).toEqual([...seis, "vida-semanas"]);
    }
  });

  test("depois da migração, desligar o painel na Personalização fica desligado", () => {
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        homeLayoutVersion: 14,
        settings: {
          ...DEFAULT_STATE.settings,
          homeCards: [
            "cumprimento-habitos", "tarefas", "saldo",
            "corrida", "metas", "revisao", "vida-semanas",
          ],
          homeCardLayout: "personalizado",
          homeCardSizes: Array(6).fill("metade"),
          homeCardsExpanded: [],
        },
      }),
    );
    const visiveis = s.settings.homeCards.slice(
      0,
      s.settings.homeCardSizes.length,
    );
    expect(visiveis).not.toContain("vida-semanas");
    expect(visiveis).toHaveLength(6);
  });
});

describe("desafio: escolher só a atividade", () => {
  test("criação oferece só atividades, sem foco/tarefas/pontos", () => {
    const keys = CHALLENGE_ACTIVITY_METRICS.map((m) => m.key);
    expect(keys).toEqual([
      "corrida", "ciclismo", "caminhada", "natacao", "treino", "movimento",
    ]);
    expect(CHALLENGE_ACTIVITY_METRICS.every((m) => m.activity)).toBe(true);
  });

  test("ciclismo e caminhada medem distância; natação e treino, tempo", () => {
    const state = base({
      activities: [
        { id: "a1", type: "Bicicleta", title: "Pedal", date: "2026-12-20", distanceKm: 22, durationSec: 3600 },
        { id: "a2", type: "Caminhada", title: "Volta", date: "2026-12-20", distanceKm: 4.5, durationSec: 2700 },
        { id: "a3", type: "Natação", title: "Piscina", date: "2026-12-20", durationSec: 1800 },
        { id: "a4", type: "Musculação", title: "Treino", date: "2026-12-20", durationSec: 3000 },
        { id: "a5", type: "Corrida", title: "Corrida", date: "2026-12-20", distanceKm: 5, durationSec: 1500 },
      ],
    });
    expect(questMetricValue(state, "ciclismo")).toBe(22);
    expect(questMetricValue(state, "caminhada")).toBe(4.5);
    expect(questMetricValue(state, "natacao")).toBe(30);
    expect(questMetricValue(state, "treino")).toBe(50);
  });
});

describe("verdadeiro ou mito: número real de cartas", () => {
  test("misturado joga 10; categoria sozinha joga o banco dela", () => {
    expect(truthMythRoundSize("misturado")).toBe(10);
    expect(truthMythRoundSize("saude")).toBe(8);
    expect(buildTruthMythDeck("saude", "semente")).toHaveLength(8);
  });
});

describe("tarefas concluídas: filtro por mês, etiqueta, classificação e área", () => {
  const semana = { id: "b1", name: "Minha semana", cards: [] };
  const casa = { id: "b2", name: "Casa", cards: [] };
  const done: DoneTask[] = [
    { board: semana, card: { id: "c1", title: "Pagar a conta de luz", col: "done", quadrant: "fazer", labels: ["Casa"], doneDate: "2026-12-20" } },
    { board: semana, card: { id: "c2", title: "Separar roupa de corrida", col: "done", quadrant: "agendar", labels: ["Saúde"], doneDate: "2026-12-18" } },
    { board: casa, card: { id: "c3", title: "Lavar o carro", col: "done", quadrant: "delegar", labels: ["Casa"], doneDate: "2026-11-15" } },
    { board: casa, card: { id: "c4", title: "Trocar a lâmpada", col: "done", quadrant: "delegar" } },
  ];

  test("mês filtra pela data de conclusão e sem data não inventa mês", () => {
    expect(filterDoneTasks(done, { ...DONE_TASK_FILTERS_ALL, month: "2026-12" }).map((t) => t.card.id)).toEqual(["c1", "c2"]);
    expect(filterDoneTasks(done, { ...DONE_TASK_FILTERS_ALL, month: "sem-data" }).map((t) => t.card.id)).toEqual(["c4"]);
  });

  test("etiqueta, classificação e área combinam entre si", () => {
    expect(filterDoneTasks(done, { ...DONE_TASK_FILTERS_ALL, label: "Casa" }).map((t) => t.card.id)).toEqual(["c1", "c3"]);
    expect(filterDoneTasks(done, { ...DONE_TASK_FILTERS_ALL, label: "sem-etiqueta" }).map((t) => t.card.id)).toEqual(["c4"]);
    expect(filterDoneTasks(done, { ...DONE_TASK_FILTERS_ALL, quadrant: "delegar", area: "b2" }).map((t) => t.card.id)).toEqual(["c3", "c4"]);
    expect(filterDoneTasks(done, { month: "2026-12", label: "Casa", quadrant: "fazer", area: "b1" }).map((t) => t.card.id)).toEqual(["c1"]);
  });

  test("opções só do que existe, com contagem e sem data por último", () => {
    const options = doneTaskFilterOptions(done);
    expect(options.months.map((m) => m.key)).toEqual(["2026-12", "2026-11", "sem-data"]);
    expect(options.months[0]).toEqual({ key: "2026-12", label: "Dezembro de 2026", count: 2 });
    expect(options.labels.map((l) => l.key)).toEqual(["Casa", "Saúde", "sem-etiqueta"]);
    expect(options.quadrants.map((q) => q.key)).toEqual(["fazer", "agendar", "delegar"]);
    expect(options.areas.map((a) => a.label)).toEqual(["Casa", "Minha semana"]);
  });
});

describe("afiliados: opção de atalho, nunca padrão (20/12/2026)", () => {
  test("está no catálogo da Personalização, só no Completo", () => {
    expect(HOME_SHORTCUT_OPTIONS.map((o) => o.id)).toContain("afiliados");
    expect(HOME_SHORTCUT_ACCESS.afiliados).toBe("completo");
  });

  test("não entra em nenhum padrão de atalhos", () => {
    expect(DEFAULT_HOME_FOOTER_SHORTCUTS).not.toContain("afiliados");
    expect(DEFAULT_HOME_SHORTCUTS).not.toContain("afiliados");
    expect(sanitizeHomeFooterShortcuts(undefined)).not.toContain("afiliados");
  });

  test("quem escolher na Personalização fica com ele salvo", () => {
    const escolhidos = sanitizeHomeFooterShortcuts([
      "metas", "quadros", "atividades", "afiliados",
    ]);
    expect(escolhidos).toContain("afiliados");
  });
});

/* Assistente em blocos (20/12/2026): interativo, cores, urgente
   primeiro, sem textão; link para a área certa; notificação que
   percebe o acúmulo e o fim do dia sem correr; lançamento por
   voz de entrada e saída. */
import { assistantTextBlocks } from "../../src/seu-ritmo/areas/assistente";
import {
  assistantAnswer,
  assistantOpener,
  buildAssistantHeadsUp,
} from "../../src/seu-ritmo/areas/assistente-logica";
import { financeDescription } from "../../src/seu-ritmo/areas/navegacao-e-voz";

describe("assistente em blocos, sem textão", () => {
  test("texto corrido vira blocos com urgente primeiro e cor por assunto", () => {
    const blocks = assistantTextBlocks(
      "Hábitos: falta 1 pra fechar hoje.\nUrgente: pagar a conta de luz, prazo fatal hoje.\nFinanças: saldo positivo.",
    );
    expect(blocks[0]?.tone).toBe("urgente");
    expect(blocks.map((b) => b.tone)).toContain("financas");
    expect(assistantTextBlocks("Pronto, marquei.")).toEqual([]);
  });

  test("abertura cobra em bloco, com ação tocável e área certa", () => {
    const opener = assistantOpener(DEFAULT_STATE);
    expect(opener.text.length).toBeLessThan(80);
    expect(opener.blocks.length).toBeGreaterThan(0);
    const actions = opener.blocks.flatMap((b) => b.actions ?? []);
    expect(actions.length).toBeGreaterThan(0);
  });

  test("tarefas, resumo e performar respondem estruturados em blocos", () => {
    for (const ask of [
      "Quais são minhas tarefas de hoje?",
      "Resumo do meu dia",
      "Como performar melhor hoje?",
      "Como estão minhas finanças?",
    ]) {
      const answer = assistantAnswer(DEFAULT_STATE, ask);
      expect(answer?.structured).toBe(true);
      expect(answer?.blocks?.length).toBeGreaterThan(0);
      expect(answer!.text.length).toBeLessThan(90);
    }
    const tasks = assistantAnswer(DEFAULT_STATE, "Quais são minhas tarefas de hoje?");
    expect(tasks?.blocks?.[0]?.tone).toBe("urgente");
    expect(tasks?.targetTool).toBe("tarefas");
  });
});

describe("assistente percebe e ajuda", () => {
  test("fim do dia sem correr, com hábito em risco, pergunta e ajuda", () => {
    const notice = buildAssistantHeadsUp(DEFAULT_STATE, 1, false, 19);
    expect(notice).not.toBeNull();
    const texts = [notice!.text, ...(notice!.blocks ?? []).map((b) => b.title)];
    expect(texts.join(" ")).toMatch(/corrida|pra trás|Urgente|fatal/i);
  });

  test("acúmulo de coisas pra trás vira aviso próprio, sem culpa", () => {
    const state: SimState = {
      ...DEFAULT_STATE,
      todayClosed: false,
      noticeDismissedKeys: [
        `${DEFAULT_STATE.simDate}:fatal`,
        `${DEFAULT_STATE.simDate}:agenda`,
      ],
      boards: DEFAULT_STATE.boards.map((board, i) =>
        i === 0
          ? {
              ...board,
              cards: [
                ...board.cards,
                {
                  id: "vencida-1",
                  title: "Ligar para o banco",
                  col: "todo" as const,
                  quadrant: "agendar" as const,
                  scheduledDate: "2020-01-01",
                },
                {
                  id: "vencida-2",
                  title: "Responder o e-mail",
                  col: "todo" as const,
                  quadrant: "agendar" as const,
                  scheduledDate: "2020-01-02",
                },
              ],
            }
          : board,
      ),
    };
    const notice = buildAssistantHeadsUp(state, 0, false, 16);
    expect(notice?.text).toMatch(/ficando coisa pra trás|prazo fatal|Urgente/i);
    expect(notice?.blocks?.length ?? 0).toBeGreaterThan(0);
  });

  test("entrada e saída por voz nomeiam o lançamento certo", () => {
    expect(financeDescription("Entrada 500 de um cliente", "in", "Trabalho")).toBe("Cliente");
    expect(financeDescription("Saída 50 no mercado", "out", "Alimentação")).toBe("Mercado");
    expect(financeDescription("gastei 50 no mercado", "out", "Alimentação")).toBe("Mercado");
  });
});

import {
  startFreshAssistantConversation,
  type AssistantMessage,
} from "../../src/seu-ritmo/areas/assistente-tipos";

describe("assistente: entrar é sempre conversa nova", () => {
  const opening = (id: string): AssistantMessage => ({
    id,
    from: "jarvis",
    text: "O que falta hoje?",
    date: DEFAULT_STATE.simDate,
    read: true,
  });

  test("anterior com fala da pessoa fica salva na lista e a tela abre nova", () => {
    const mine: AssistantMessage = {
      id: "m1",
      from: "me",
      text: "Gastei 50 no mercado",
      date: DEFAULT_STATE.simDate,
      read: true,
    };
    const state: SimState = {
      ...DEFAULT_STATE,
      assistantMessages: [opening("a1"), mine],
      assistantConversations: [
        {
          id: "conversa-antiga",
          title: "Gastei 50 no mercado",
          updatedAt: 1,
          messages: [opening("a1"), mine],
        },
      ],
      assistantActiveConversationId: "conversa-antiga",
    };
    const next = startFreshAssistantConversation(state, opening("a2"));
    expect(next.assistantMessages.map((m) => m.id)).toEqual(["a2"]);
    expect(next.assistantActiveConversationId).not.toBe("conversa-antiga");
    const saved = (next.assistantConversations ?? []).find(
      (c) => c.id === "conversa-antiga",
    );
    expect(saved?.messages.map((m) => m.id)).toEqual(["a1", "m1"]);
    expect(next.assistantConversations?.[0]?.messages.map((m) => m.id)).toEqual([
      "a2",
    ]);
  });

  test("casca vazia não empilha: entrar e sair sem falar não enche a lista", () => {
    let state: SimState = {
      ...DEFAULT_STATE,
      assistantMessages: [],
      assistantConversations: [],
      assistantActiveConversationId: null,
    };
    state = startFreshAssistantConversation(state, opening("a1"));
    state = startFreshAssistantConversation(state, opening("a2"));
    state = startFreshAssistantConversation(state, opening("a3"));
    expect(state.assistantMessages.map((m) => m.id)).toEqual(["a3"]);
    expect(state.assistantConversations).toHaveLength(1);
  });
});

import { focusCompleted, focusStarted } from "../../src/seu-ritmo/areas/foco";

describe("foco do dia × foco rápido (Pomodoro)", () => {
  test("ciclo ligado termina sem marcar o foco e devolve a ligação para perguntar", () => {
    const link = {
      date: DEFAULT_STATE.simDate,
      kind: "tarefa" as const,
      targetId: "tarefa-1",
      title: "Trocar a lâmpada da cozinha",
    };
    const started = focusStarted(DEFAULT_STATE, 25, link);
    expect(started.focusTimer?.dailyFocus).toEqual(link);
    /* tempo ainda não acabou: não conclui */
    expect(focusCompleted(started)).toBeNull();
    const elapsed: SimState = {
      ...started,
      dailyFocuses: [
        {
          date: DEFAULT_STATE.simDate,
          kind: "tarefa",
          targetId: "tarefa-1",
          title: link.title,
          done: false,
          chargeTime: "18:00",
        },
      ],
      focusTimer: { ...started.focusTimer!, endsAt: Date.now() - 1000 },
    };
    const done = focusCompleted(elapsed);
    expect(done).not.toBeNull();
    expect(done!.dailyFocus).toEqual(link);
    expect(done!.session.dailyFocusTitle).toBe(link.title);
    /* nada marcado sozinho: quem decide é a pessoa, na pergunta */
    expect(done!.next.dailyFocuses?.[0]?.done).toBe(false);
    expect(done!.next.focusTimer).toBeNull();
  });

  test("sessão atribuída a outra tarefa guarda o vínculo sem virar Foco do dia", () => {
    const link = {
      date: DEFAULT_STATE.simDate,
      kind: "habito" as const,
      targetId: "habito-1",
      title: "Ler 10 páginas",
      isDailyFocus: false,
    };
    const started = focusStarted(DEFAULT_STATE, 10, link);
    const elapsed: SimState = {
      ...started,
      focusTimer: { ...started.focusTimer!, endsAt: Date.now() - 1000 },
    };
    const done = focusCompleted(elapsed);
    expect(done).not.toBeNull();
    expect(done!.dailyFocus).toEqual(link);
    expect(done!.session.dailyFocusTitle).toBe(link.title);
    expect(done!.session.dailyFocusKind).toBe("habito");
    expect(done!.session.linkedToDailyFocus).toBe(false);
    /* vincular a sessão não cria Foco do dia */
    expect(done!.next.dailyFocuses ?? []).toHaveLength(0);
  });
});


/* Blocos internos ordenáveis das Ferramentas (20/12/2026,
   depois): ordem salva por ferramenta, explicação fixa fora
   dos blocos; bloco que falta entra no fim, inválido sai. */
import {
  blocosOrdenaveisProps,
  sanitizeToolBlockOrder,
  sanitizeToolBlockOrders,
} from "../../src/seu-ritmo/areas/blocos-ordenaveis";

describe("blocos ordenáveis das Ferramentas", () => {
  test("calendário em cima em Tarefas fica salvo do jeito que a pessoa deixou", () => {
    expect(
      sanitizeToolBlockOrder(
        { tarefas: ["calendario", "matriz"] },
        "tarefas",
        ["matriz", "calendario"],
      ),
    ).toEqual(["calendario", "matriz"]);
  });

  test("gráfico no início e frase embaixo na Revisão", () => {
    expect(
      sanitizeToolBlockOrder(
        { revisao: ["historico", "registrar", "frase"] },
        "revisao",
        ["frase", "registrar", "historico"],
      ),
    ).toEqual(["historico", "registrar", "frase"]);
  });

  test("sem ordem salva vale a de partida; inválido e repetido saem, bloco novo entra no fim", () => {
    expect(sanitizeToolBlockOrder(undefined, "financas", ["resumo", "grafico"])).toEqual([
      "resumo",
      "grafico",
    ]);
    expect(
      sanitizeToolBlockOrder(
        { financas: ["grafico", "grafico", "nada"] },
        "financas",
        ["resumo", "grafico", "lancamentos"],
      ),
    ).toEqual(["grafico", "resumo", "lancamentos"]);
  });

  test("Foco rápido e Foco do dia: cards trocam de lugar e a ordem fica salva", () => {
    expect(
      sanitizeToolBlockOrder(
        { "foco-rapido": ["sessoes", "resumo", "relogio"] },
        "foco-rapido",
        ["relogio", "resumo", "sessoes"],
      ),
    ).toEqual(["sessoes", "resumo", "relogio"]);
    expect(
      sanitizeToolBlockOrder(
        { "foco-do-dia": ["escolher", "historico", "hoje"] },
        "foco-do-dia",
        ["hoje", "escolher", "historico"],
      ),
    ).toEqual(["escolher", "historico", "hoje"]);
  });

  test("Minha evolução, Sua Vida em Semanas e Eu também guardam a ordem", () => {
    expect(
      sanitizeToolBlockOrder(
        { evolucao: ["missoes", "baus", "planta", "trilha", "pontos"] },
        "evolucao",
        ["planta", "trilha", "pontos", "missoes", "baus"],
      ),
    ).toEqual(["missoes", "baus", "planta", "trilha", "pontos"]);
    expect(
      sanitizeToolBlockOrder(
        { vida: ["quadro", "contadores", "fases", "reflexao"] },
        "vida",
        ["contadores", "fases", "quadro", "reflexao"],
      ),
    ).toEqual(["quadro", "contadores", "fases", "reflexao"]);
    expect(
      sanitizeToolBlockOrder(
        { "eu-conquistas": ["selos", "chama", "planta-baus", "liga"] },
        "eu-conquistas",
        ["chama", "planta-baus", "liga", "selos"],
      ),
    ).toEqual(["selos", "chama", "planta-baus", "liga"]);
  });

  test("salvar a ordem de uma área não apaga a das outras", () => {
    const state = {
      settings: { toolBlockOrder: { tarefas: ["calendario", "matriz"] } },
    };
    let saved = state;
    const props = blocosOrdenaveisProps(state, (next) => { saved = next; }, "foco-rapido", [
      "relogio",
      "resumo",
      "sessoes",
    ]);
    expect(props.order).toEqual(["relogio", "resumo", "sessoes"]);
    props.onOrderChange(["resumo", "relogio", "sessoes"]);
    expect(saved.settings.toolBlockOrder).toEqual({
      tarefas: ["calendario", "matriz"],
      "foco-rapido": ["resumo", "relogio", "sessoes"],
    });
  });

  test("leitura do estado limpa o mapa e preserva a ordem salva", () => {
    expect(
      sanitizeToolBlockOrders({
        tarefas: ["calendario", "matriz", "calendario"],
        revisao: "frase",
        atividades: [1, "lista"],
      }),
    ).toEqual({ tarefas: ["calendario", "matriz"], atividades: ["lista"] });
    const s = parseState(
      JSON.stringify({
        ...DEFAULT_STATE,
        settings: {
          ...DEFAULT_STATE.settings,
          toolBlockOrder: { tarefas: ["calendario", "matriz"] },
        },
      }),
    );
    expect(s.settings.toolBlockOrder).toEqual({
      tarefas: ["calendario", "matriz"],
    });
  });
});
