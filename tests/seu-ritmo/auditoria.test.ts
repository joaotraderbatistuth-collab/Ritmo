/* Testes da auditoria completa aprovada em 20/12/2026:
   rolagem única, acesso grátis/baú/pago, tema claro/escuro e
   contraste, escala de ícones, Revisão com quatro campos,
   Foco do dia, backup válido/inválido, nomes longos, listas
   vazias e contexto mínimo do assistente. Estrutural quando a
   regra é "toda tela usa a peça única": lê o código-fonte e
   falha se uma área voltar a inventar o próprio mecanismo. */
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  FREE_PERSONALIZATION_SECTIONS,
  FREE_UNLOCKS,
  PAID_PERSONALIZATION_SECTIONS,
  freeModuleOpen,
  homeAccessAllowed,
  isSimpleMode,
  personalizationSectionIsPaid,
} from "../../src/seu-ritmo/areas/acesso";
import {
  dailyFocusChargeDue,
  dailyFocusForDate,
  dailyFocusReview,
  keepDailyFocusForNextDay,
  removeDailyFocus,
  resolveDailyFocus,
  sanitizeDailyFocuses,
  selectDailyFocusTarget,
  upsertDailyFocus,
  type DailyFocus,
} from "../../src/seu-ritmo/areas/foco-do-dia-regras";
import { SCROLL_RESTORE_DELAYS_MS } from "../../src/seu-ritmo/areas/rolagem";
import { DEFAULT_STATE as ESTADO_VAZIO, parseState } from "../../src/seu-ritmo/areas/simulacao-estado";
import { DEFAULT_STATE } from "./estado-exemplo";
import {
  APPROVED_ICON_SIZES,
  THEME_PALETTES,
  appearanceClassName,
  contrastRatio,
  sanitizeAppearance,
} from "../../src/seu-ritmo/areas/tema";
import { assistantDataContext } from "../../src/seu-ritmo/areas/assistente-logica";
import {
  HOME_SHORTCUT_ACCESS,
  SIMPLE_HOME_BLOCKED_SHORTCUTS,
  sanitizeHomeFooterShortcuts,
} from "../../src/seu-ritmo/areas/hoje-catalogo";
import { reviewReflection } from "../../src/seu-ritmo/areas/frase-revisao";
import {
  FOCUS_TOTAL_CHECKLIST,
  focusTotalMode,
  focusTotalSilences,
} from "../../src/seu-ritmo/areas/foco-total";
import {
  DEFAULT_REVIEW_REMINDER_TIME,
  reviewReminderDue,
  type ReviewEntry,
} from "../../src/seu-ritmo/areas/revisao-regras";

const areasDir = join(import.meta.dir, "..", "..", "src", "seu-ritmo", "areas");
const readArea = (name: string) => readFileSync(join(areasDir, name), "utf8");

describe("rolagem: mecanismo único, clicar não sobe ao topo", () => {
  test("tempos de reposição são os do módulo único", () => {
    expect([...SCROLL_RESTORE_DELAYS_MS]).toEqual([150, 420]);
  });

  test("Hoje, Ferramentas, Eu e lista simples usam preserveScrollDuring", () => {
    for (const file of ["hoje-tela.tsx", "ferramentas-menu.tsx", "eu.tsx", "foco-do-dia.tsx"]) {
      expect(readArea(file)).toContain("preserveScrollDuring");
    }
    expect(readArea("lista-minimalista.tsx")).toContain("toggleKeepingElementInPlace");
  });

  test("nenhuma área inventa scrollTo próprio fora do módulo de rolagem", () => {
    const offenders = readdirSync(areasDir)
      .filter((name) => name.endsWith(".tsx") || name.endsWith(".ts"))
      .filter((name) => name !== "rolagem.ts")
      .filter((name) => /\.scrollTo\(|window\.scrollTo/.test(readArea(name)));
    expect(offenders).toEqual([]);
  });
});

describe("acesso: Simples grátis, baús na ordem, pago bloqueado", () => {
  const simple = { settings: { appMode: "simples" as const }, points: 0, simDate: "2026-12-20" };
  const complete = { settings: { appMode: "completo" as const }, points: 0, simDate: "2026-12-20" };

  test("estado antigo sem modo abre no Simples", () => {
    expect(isSimpleMode({ settings: {}, points: 0, simDate: "2026-12-20" })).toBe(true);
    expect(isSimpleMode(complete)).toBe(false);
  });

  test("baús entregam por escolha entre: baús, Foco do dia, Atividades, Revisão, Vida", () => {
    expect(FREE_UNLOCKS.map((u) => u.id)).toEqual(["baus", "foco", "atividades", "revisao", "vida"]);
    expect(freeModuleOpen(simple, "foco")).toBe(false);
    expect(freeModuleOpen({ ...simple, freeUnlocksOpened: ["baus", "foco"] }, "foco")).toBe(true);
  });

  test("módulo de baú só abre no Simples depois de aberto; no Completo sempre", () => {
    expect(freeModuleOpen(simple, "atividades")).toBe(false);
    expect(
      freeModuleOpen({ ...simple, freeUnlocksOpened: ["atividades"] }, "atividades"),
    ).toBe(true);
    expect(freeModuleOpen(complete, "vida")).toBe(true);
  });

  test("cartão da Hoje: grátis sempre, baú conforme aberto, completo nunca no Simples", () => {
    expect(homeAccessAllowed("gratis", { foco: false, atividades: false, revisao: false })).toBe(true);
    expect(homeAccessAllowed("foco", { foco: false, atividades: false, revisao: false })).toBe(false);
    expect(homeAccessAllowed("foco", { foco: true, atividades: false, revisao: false })).toBe(true);
    expect(homeAccessAllowed("atividades", { foco: true, atividades: false, revisao: false })).toBe(false);
    expect(homeAccessAllowed("completo", { foco: true, atividades: true, revisao: true })).toBe(false);
  });

  test("aparência grátis × personalização paga, sem seção nos dois lados", () => {
    for (const section of FREE_PERSONALIZATION_SECTIONS) {
      expect(personalizationSectionIsPaid(section)).toBe(false);
    }
    for (const section of PAID_PERSONALIZATION_SECTIONS) {
      expect(personalizationSectionIsPaid(section)).toBe(true);
    }
    expect(PAID_PERSONALIZATION_SECTIONS).toEqual(["etiquetas", "cartoes", "opcoes-mais"]);
  });
});

describe("tema: modo claro grátis, contraste e escala de ícones", () => {
  test("aparência antiga ou inválida abre no escuro", () => {
    expect(sanitizeAppearance(undefined)).toBe("escuro");
    expect(sanitizeAppearance("claro")).toBe("claro");
    expect(appearanceClassName("claro")).toBe("theme-light");
  });

  test("texto e apoio passam no contraste WCAG nos dois modos", () => {
    for (const palette of Object.values(THEME_PALETTES)) {
      expect(contrastRatio(palette.text, palette.background)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(palette.text, palette.surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(palette.dim, palette.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(palette.onAccent, palette.accent)).toBeGreaterThanOrEqual(3);
    }
  });

  test("nenhum ícone fora da escala aprovada", () => {
    const approved = new Set<number>(APPROVED_ICON_SIZES);
    const offenders: string[] = [];
    for (const name of readdirSync(areasDir)) {
      if (!name.endsWith(".tsx")) continue;
      for (const match of readArea(name).matchAll(/size=\{(\d+)\}/g)) {
        const size = Number(match[1]);
        if (!approved.has(size)) offenders.push(`${name}:${size}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("Revisão do dia: quatro campos opcionais na ordem", () => {
  test("formulário e histórico mostram repetir, não repetir, amanhã, anotações", () => {
    const whole = readArea("diario-revisao.tsx");
    /* a explicação simples do topo cita os campos opcionais
       antes do formulário; a ordem cobrada é a do formulário */
    const source = whole.slice(whole.indexOf('id="registrar-revisao"'));
    const labels = [
      "O que fiz hoje que vale a pena repetir",
      "O que fiz hoje que não devo repetir",
      "O que devo fazer para amanhã",
      "Anotações gerais",
    ];
    const positions = labels.map((label) => source.indexOf(label));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(source).not.toContain("Descrição geral do dia");
  });
});

describe("Foco do dia: uma coisa importante ligada ao que existe", () => {
  const focus: DailyFocus = {
    date: "2026-12-20",
    kind: "tarefa",
    targetId: "c2",
    title: "Comprar presente",
    done: false,
    chargeTime: "18:00",
  };
  const source = {
    boards: [{ cards: [{ id: "c2", title: "Comprar presente da Helena", col: "todo" }] }],
    bigGoals: [{ id: "g1", name: "Maratona", plan: [{ done: false }] }],
    habits: [{ id: "correr", name: "Correr", doneToday: true }],
  };

  test("um por dia: trocar substitui sem apagar o histórico", () => {
    const first = upsertDailyFocus([], focus);
    const swapped = upsertDailyFocus(first, { ...focus, kind: "habito", targetId: "correr", title: "Correr" });
    expect(swapped).toHaveLength(1);
    expect(dailyFocusForDate(swapped, "2026-12-20")?.kind).toBe("habito");
    expect(removeDailyFocus(swapped, "2026-12-20")).toEqual([]);
  });

  test("resolve pelo item dono: título atual e feito do hábito/tarefa", () => {
    expect(resolveDailyFocus(source, focus).title).toBe("Comprar presente da Helena");
    expect(
      resolveDailyFocus(source, { ...focus, kind: "habito", targetId: "correr", title: "Correr" }).done,
    ).toBe(true);
    expect(
      resolveDailyFocus(source, { ...focus, kind: "meta", targetId: "g1", title: "Maratona" }).done,
    ).toBe(false);
  });

  test("assistente só cobra no horário combinado e se não estiver feito", () => {
    expect(dailyFocusChargeDue(source, [focus], "2026-12-20", 17, 59)).toBeNull();
    expect(dailyFocusChargeDue(source, [focus], "2026-12-20", 18, 0)?.title).toContain("presente");
    expect(dailyFocusChargeDue(source, [{ ...focus, done: true }], "2026-12-20", 19, 0)).toBeNull();
    expect(dailyFocusChargeDue(source, [], "2026-12-20", 19, 0)).toBeNull();
    /* Simples antes do baú do Foco do dia abrir: não cobra,
       nem foco escolhido antes no Completo */
    const bloqueado = { ...source, settings: { appMode: "simples" as const }, freeUnlocksOpened: ["baus" as const] };
    expect(dailyFocusChargeDue(bloqueado, [focus], "2026-12-20", 19, 0)).toBeNull();
    const liberado = { ...source, settings: { appMode: "simples" as const }, freeUnlocksOpened: ["baus" as const, "foco" as const] };
    expect(dailyFocusChargeDue(liberado, [focus], "2026-12-20", 19, 0)?.title).toContain("presente");
  });

  test("Revisão: cumprido, pendente e sem foco são distinguidos", () => {
    expect(dailyFocusReview(source, [], "2026-12-20").status).toBe("sem-foco");
    expect(dailyFocusReview(source, [focus], "2026-12-20").status).toBe("pendente");
    expect(
      dailyFocusReview(source, [{ ...focus, done: true }], "2026-12-20").status,
    ).toBe("cumprido");
    // hábito feito hoje cumpre o foco mesmo sem o check da linha
    expect(
      dailyFocusReview(
        source,
        [{ ...focus, kind: "habito", targetId: "correr", title: "Correr" }],
        "2026-12-20",
      ).status,
    ).toBe("cumprido");
  });

  test("Revisão: manter pendente como foco de amanhã, sem duplicar", () => {
    const kept = keepDailyFocusForNextDay(source, [focus], "2026-12-20");
    expect(dailyFocusForDate(kept, "2026-12-20")?.targetId).toBe("c2");
    expect(dailyFocusForDate(kept, "2026-12-21")).toMatchObject({
      kind: "tarefa",
      targetId: "c2",
      done: false,
      chargeTime: "18:00",
    });
    // já mantido: não oferece de novo e manter de novo não muda
    expect(dailyFocusReview(source, kept, "2026-12-20").tomorrowIsSame).toBe(true);
    expect(dailyFocusReview(source, kept, "2026-12-20").canKeepTomorrow).toBe(false);
    // cumprido não se mantém; meta legada e item excluído também não
    expect(
      keepDailyFocusForNextDay(source, [{ ...focus, done: true }], "2026-12-20"),
    ).toHaveLength(1);
    expect(
      dailyFocusReview(
        source,
        [{ ...focus, kind: "meta", targetId: "g1", title: "Maratona" }],
        "2026-12-20",
      ).canKeepTomorrow,
    ).toBe(false);
    expect(
      dailyFocusReview(source, [{ ...focus, targetId: "sumiu" }], "2026-12-20")
        .canKeepTomorrow,
    ).toBe(false);
    // amanhã com outro foco: manter substitui, um por dia
    const other: DailyFocus = {
      date: "2026-12-21",
      kind: "habito",
      targetId: "correr",
      title: "Correr",
      done: false,
      chargeTime: "19:00",
    };
    const replaced = keepDailyFocusForNextDay(source, [focus, other], "2026-12-20");
    expect(replaced.filter((f) => f.date === "2026-12-21")).toHaveLength(1);
    expect(dailyFocusForDate(replaced, "2026-12-21")?.targetId).toBe("c2");
  });

  test("card seleciona, lista simples não tem o botão, tocar de novo tira", () => {
    const picked = selectDailyFocusTarget(source, [], "2026-12-20", "tarefa", "c2");
    expect(picked.selected).toBe(true);
    expect(dailyFocusForDate(picked.focuses, "2026-12-20")?.title).toContain("presente");
    const removed = selectDailyFocusTarget(
      source,
      picked.focuses,
      "2026-12-20",
      "tarefa",
      "c2",
    );
    expect(removed.selected).toBe(false);
    expect(removed.focuses).toEqual([]);
    // item já feito não entra como foco novo
    expect(
      selectDailyFocusTarget(source, [], "2026-12-20", "habito", "correr").selected,
    ).toBe(false);
    // estrutural: botão só nos cards, nunca na lista minimalista
    expect(readArea("lista-minimalista.tsx")).not.toContain("DailyFocusSelectButton");
    for (const file of ["hoje.tsx", "habitos-tela.tsx", "ferramentas-tarefas.tsx"]) {
      expect(readArea(file)).toContain("DailyFocusSelectButton");
    }
  });

  test("mais um foco depois de cumprir: linha mostra só o novo", () => {
    const doneFocus = { ...focus, done: true };
    const next = selectDailyFocusTarget(
      {
        ...source,
        habits: [{ id: "ler", name: "Ler", doneToday: false }],
      },
      [doneFocus],
      "2026-12-20",
      "habito",
      "ler",
    );
    expect(next.selected).toBe(true);
    expect(next.focuses).toHaveLength(1);
    expect(dailyFocusForDate(next.focuses, "2026-12-20")).toMatchObject({
      kind: "habito",
      targetId: "ler",
      done: false,
    });
    // convite opcional embaixo da linha cumprida, sem trocar sozinho
    const line = readArea("foco-do-dia.tsx");
    expect(line).toContain("Quer escolher mais um foco para hoje?");
    expect(line).toContain("resolved.done &&");
  });

  test("check do foco no tamanho exato do check dos hábitos", () => {
    const foco = readArea("foco-do-dia.tsx");
    expect(foco).toContain("h-7 w-7");
    expect(foco).toContain("<Check size={16} strokeWidth={3.2} />");
    expect(foco).not.toContain("h-11 w-11 shrink-0 items-center justify-center rounded-full");
  });

  test("cores padrão e lugar: hábito verde, tarefa laranja, dentro do card inicial", () => {
    const foco = readArea("foco-do-dia.tsx");
    // padrão de cores por tipo, usado nas abas, na lista, no
    // botão do card e no iconezinho da linha da Hoje
    expect(foco).toContain('lineText: "text-[var(--green-fill)]"');
    expect(foco).toContain('lineText: "text-[var(--orange-fill)]"');
    expect(foco).toContain("KIND_STYLE[k].fill");
    expect(foco).toContain("KIND_STYLE[option.kind].soft");
    expect(foco).toContain("KIND_STYLE[kind].soft");
    // frase de escolher mais um na cor do texto do tema, só depois
    // de cumprir: branco fixo sumiria no modo claro (auditoria de
    // 21/12/2026 resolveu a contradição com o teste do minimalista)
    expect(foco).toContain("text-[var(--text)] underline");
    expect(foco).not.toContain("text-white underline");
    // refino: no card inicial só nome e check na cor do tipo;
    // descrição ("Foco do dia:" e tipo) em branco
    expect(foco).toContain('truncate text-sm font-bold text-[var(--text)]');
    expect(foco).toContain('text-2xs font-bold text-[var(--text)]');
    expect(foco).toContain("kindStyle.lineText} ${resolved.done");
    // integrado ao card inicial da Hoje, sem card separado
    // depois do bloco da chama; a frase motivacional saiu do
    // card e mora na Revisão do dia (20/12/2026)
    const hoje = readArea("hoje.tsx");
    expect(hoje).not.toContain("dailyPhrase");
    expect(readArea("hoje-componentes.tsx")).not.toContain("DAILY_QUOTES");
    const corrente = readArea("hoje-bloco-corrente.tsx");
    const linha = corrente.indexOf("<DailyFocusLine");
    expect(linha).toBeGreaterThan(-1);
    expect(corrente.match(/<DailyFocusLine/g)).toHaveLength(1);
    expect(hoje).not.toContain("{blocks.corrente}\n          {/* Foco do dia");
  });

  test("Revisão compartilha pelo editar do Juntos, nunca direto", () => {
    const revisao = readArea("diario-revisao.tsx");
    expect(revisao).toContain("Compartilhar a vitória no Juntos");
    expect(revisao).toContain("Manter como foco de amanhã");
    expect(revisao).toContain("onShareDailyFocus");
    const rotina = readArea("app-acoes-rotina.ts");
    expect(rotina).toContain("function shareDailyFocusWin()");
    expect(rotina).toContain("openShareDraft(resolved.title");
  });

  test("frase da Revisão nasce do dia anterior, com autor citado", () => {
    const base = {
      boards: [{ cards: [{ id: "t1", title: "Trocar a lâmpada", col: "open" }] }],
      bigGoals: [],
      habits: [{ id: "h1", name: "Correr", doneToday: true }],
      dailyFocuses: [] as DailyFocus[],
    };
    const review = (patch: Partial<ReviewEntry>): ReviewEntry => ({
      id: "rev-2026-12-19",
      date: "2026-12-19",
      energy: 4,
      mood: 4,
      planned: 4,
      worthRepeating: "",
      dontRepeat: "",
      nextStep: "",
      notes: "",
      madeEasier: "",
      workedWell: "",
      updatedAt: "2026-12-19T21:30:00.000Z",
      ...patch,
    });
    // humor baixo ontem: acolhimento, ponte cita o dado
    const acolhe = reviewReflection(
      { ...base, reviews: [review({ mood: 1 })] },
      "2026-12-20",
      "2026-12-20",
    );
    expect(acolhe.theme).toBe("acolhimento");
    expect(acolhe.heading).toContain("ontem");
    expect(acolhe.bridge).toContain("humor 1/5");
    expect(acolhe.author.length).toBeGreaterThan(0);
    // foco pendente ontem: recomeço, nomeando o foco
    const recomeca = reviewReflection(
      {
        ...base,
        reviews: [review({})],
        dailyFocuses: [
          {
            date: "2026-12-19",
            kind: "tarefa",
            targetId: "t1",
            title: "Trocar a lâmpada",
            done: false,
            chargeTime: "18:00",
          },
        ],
      },
      "2026-12-20",
      "2026-12-20",
    );
    expect(recomeca.theme).toBe("recomeco");
    expect(recomeca.bridge).toContain("Trocar a lâmpada");
    // sem registro anterior: propósito, avisando a ligação futura
    const primeira = reviewReflection(
      {
        ...base,
        reviews: [],
        habits: [{ id: "h1", name: "Correr", doneToday: false }],
      },
      "2026-12-20",
      "2026-12-20",
    );
    expect(primeira.theme).toBe("proposito");
    expect(primeira.bridge).toContain("dia anterior");
    expect(primeira.author.length).toBeGreaterThan(0);
    // a frase mora na Revisão, não na Hoje
    expect(readArea("diario-revisao.tsx")).toContain("reviewReflection(state, selectedDate, today)");
  });

  test("lembrete da Revisão: horário programável, uma vez, sem revisão feita", () => {
    expect(DEFAULT_REVIEW_REMINDER_TIME).toBe("19:30");
    const due = (patch: Partial<Parameters<typeof reviewReminderDue>[0]>) =>
      reviewReminderDue({
        enabled: true,
        time: "19:30",
        hasReviewToday: false,
        alreadyShownToday: false,
        nowMinutes: 19 * 60 + 30,
        ...patch,
      });
    expect(due({})).toBe(true);
    expect(due({ nowMinutes: 19 * 60 + 29 })).toBe(false);
    expect(due({ time: "19:00", nowMinutes: 19 * 60 })).toBe(true);
    expect(due({ enabled: false })).toBe(false);
    expect(due({ hasReviewToday: true })).toBe(false);
    expect(due({ alreadyShownToday: true })).toBe(false);
    expect(due({ time: "lixo", nowMinutes: 20 * 60 })).toBe(true);
    // programável na Personalização e notificação que abre a
    // Revisão direto, sem abrir o assistente
    expect(readArea("eu-personalizacao.tsx")).toContain("Lembrete da Revisão do dia");
    expect(readArea("eu-personalizacao.tsx")).toContain("reviewReminderTime");
    expect(readArea("app-acoes-foco.ts")).toContain('openTool("revisao", tab)');
    expect(readArea("app-assistente-avisos.ts")).toContain("revisao-lembrete");
  });

  test("Focar agora discreto e direto no relógio do ciclo", () => {
    const foco = readArea("foco-do-dia.tsx");
    // link pequeno sublinhado na linha de apoio, sem pílula cheia
    expect(foco).toContain("underline decoration-current/40");
    expect(foco).not.toContain('className="mt-1.5 flex justify-start pl-6"');
    // explicação: pílula baixa em cor suave, não botão largo
    expect(foco).toContain("h-8 min-h-0");
    expect(foco).not.toContain("min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-base font-extrabold");
    // abre direto no relógio, sem parar na explicação
    expect(readArea("app-acoes-foco.ts")).toContain("setFocusClockSignal(Date.now())");
    expect(readArea("ferramentas-foco.tsx")).toContain("foco-rapido-relogio");
    expect(readArea("ferramentas-foco.tsx")).toContain("scrollIntoView");
  });

  test("leitura segura descarta item inválido e dia repetido", () => {
    const clean = sanitizeDailyFocuses([
      focus,
      { ...focus, title: "repetido" },
      { date: "ontem", kind: "tarefa", targetId: "x", title: "x" },
      null,
    ]);
    expect(clean).toHaveLength(1);
    expect(sanitizeDailyFocuses("lixo")).toEqual([]);
  });
});

describe("backup e estado: válido restaura, inválido não quebra", () => {
  test("estado salvo volta igual nos campos centrais", () => {
    const restored = parseState(JSON.stringify(DEFAULT_STATE));
    expect(restored.simDate).toBe(DEFAULT_STATE.simDate);
    expect(restored.habits.map((h) => h.id)).toEqual(DEFAULT_STATE.habits.map((h) => h.id));
    expect(restored.dailyFocuses).toEqual([]);
  });

  test("backup inválido ou vazio abre no padrão, sem exceção", () => {
    /* aplicativo real: conta nova nasce vazia (O-QUE-NAO-PODE-MUDAR, item 11) */
    expect(parseState(null)).toBe(ESTADO_VAZIO);
    expect(parseState(null).habits.length).toBe(0);
    expect(parseState("{quebrado").habits.length).toBe(0);
    expect(parseState("{}").habits.length).toBe(0);
  });

  test("nome muito longo é cortado e listas vazias continuam vazias", () => {
    const longName = "Nome ".repeat(40);
    const raw = JSON.stringify({
      ...DEFAULT_STATE,
      settings: { ...DEFAULT_STATE.settings, displayName: longName },
      habits: [],
      friends: [],
    });
    const restored = parseState(raw);
    expect((restored.settings.displayName ?? "").length).toBeLessThanOrEqual(40);
  });
});

describe("contexto do assistente: mínimo, sem vazamento", () => {
  test("sem motivo da meta, sem nome de planilha, com teto e sem quebra injetada", () => {
    const state = structuredClone(DEFAULT_STATE);
    state.bigGoals = [
      {
        id: "g1",
        name: "Meta\ncom quebra",
        why: "MOTIVO-SECRETO-DA-META",
        horizon: "longo",
        plan: [{ id: "s1", title: "Passo um", done: false }],
      } as (typeof state.bigGoals)[number],
    ];
    state.connections = { ...state.connections, sheets: true, sheetsName: "PLANILHA-SECRETA" } as typeof state.connections;
    state.dailyFocuses = [
      {
        date: state.simDate,
        kind: "meta",
        targetId: "g1",
        title: "Meta com quebra",
        done: false,
        chargeTime: "18:00",
      },
    ];
    const context = assistantDataContext(state);
    expect(context).not.toContain("MOTIVO-SECRETO-DA-META");
    expect(context).not.toContain("PLANILHA-SECRETA");
    expect(context).toContain("Foco do dia:");
    expect(context.length).toBeLessThanOrEqual(7800);
  });
});

describe("foco total no Pomodoro: automático silencia, manual não", () => {
  const running = { minutes: 25, running: true, endsAt: Date.now() + 60000, remainingSec: 60 };
  const paused = { ...running, running: false, endsAt: null };

  test("sem escolha salva nasce no automático; manual só com escolha", () => {
    const state = structuredClone(DEFAULT_STATE);
    expect(focusTotalMode(state)).toBe("automatico");
    state.settings.focusTotalMode = "manual";
    expect(focusTotalMode(state)).toBe("manual");
  });

  test("automático silencia só com ciclo rodando; pausado e manual não silenciam", () => {
    const state = structuredClone(DEFAULT_STATE);
    state.focusTimer = running;
    expect(focusTotalSilences(state)).toBe(true);
    state.focusTimer = paused;
    expect(focusTotalSilences(state)).toBe(false);
    state.focusTimer = null;
    expect(focusTotalSilences(state)).toBe(false);
    state.settings.focusTotalMode = "manual";
    state.focusTimer = running;
    expect(focusTotalSilences(state)).toBe(false);
  });

  test("a lista manual cobre Não Perturbe, notificações e internet", () => {
    const text = FOCUS_TOTAL_CHECKLIST.map((step) => `${step.title} ${step.detail}`).join(" ");
    expect(text).toContain("Não Perturbe");
    expect(text).toContain("notificações");
    expect(text).toContain("internet");
    expect(FOCUS_TOTAL_CHECKLIST.length).toBeGreaterThanOrEqual(4);
  });

  test("aviso antes de começar, opção na Personalização e texto honesto", () => {
    const app = readFileSync(join(import.meta.dir, "..", "..", "src", "seu-ritmo", "App.tsx"), "utf8");
    expect(readArea("app-sobreposicoes.tsx")).toContain("FocusTotalPrompt");
    expect(app).toContain("focusTotalSilencingNow");
    expect(readArea("eu-personalizacao.tsx")).toContain("Foco total no Pomodoro");
    expect(readArea("eu-personalizacao.tsx")).toContain("focusTotalMode");
    expect(readArea("foco-total-aviso.tsx")).toContain(
      "não controla o Não Perturbe, as",
    );
  });
});

describe("consolidação de 20/12/2026: blocos, Juntos, matriz e menu", () => {
  test("blocos ordenáveis nas áreas combinadas, explicação fixa", () => {
    for (const file of [
      "ferramentas-tarefas.tsx",
      "diario-revisao.tsx",
      "ferramentas-foco.tsx",
      "foco-do-dia.tsx",
      "evolucao.tsx",
      "vida-em-quadrinhos.tsx",
      "eu.tsx",
    ]) {
      expect(readArea(file)).toContain("BlocosOrdenaveis");
    }
    const blocos = readArea("blocos-ordenaveis.tsx");
    expect(blocos).toContain("sanitizeToolBlockOrder");
    expect(blocos).toContain("preserveScrollDuring");
    expect(blocos).toContain("headerRight");
  });

  test("Juntos começa com explicação genérica, detalhe depois", () => {
    const juntos = readArea("juntos.tsx");
    const generica = juntos.indexOf("O Juntos é a parte social do Seu Ritmo");
    const vitorias = juntos.indexOf(">Vitórias</span> é");
    expect(generica).toBeGreaterThan(-1);
    expect(vitorias).toBeGreaterThan(generica);
  });

  test("cores finais da matriz na definição única", () => {
    const regras = readArea("quadros-regras.tsx");
    expect(regras).toContain('color: "#ff0000"');
    expect(regras).toContain('color: "#ff8c00"');
    expect(regras).toContain('color: "#ffe873"');
    expect(regras).not.toContain("#ff6a00");
    expect(regras).not.toContain("#ffe600");
  });

  test("menu inferior: ícones iguais das abas e + mantido", () => {
    const menu = readArea("app-menu-inferior.tsx");
    expect(menu).toContain("h-[46px] w-[46px]");
    expect(menu).toContain("<Icon size={22}");
    expect(menu).toContain("bottom-menu-plus flex h-16 w-16");
  });

  test("mapa de módulos cobre todos os arquivos de áreas", () => {
    const readme = readArea("README.md");
    for (const file of readdirSync(areasDir)) {
      if (file.endsWith(".ts") || file.endsWith(".tsx")) {
        expect(readme).toContain(file);
      }
    }
  });
});

describe("sugestões da auditoria aplicadas (20/12/2026, noite)", () => {
  const app = readFileSync(
    join(import.meta.dir, "..", "..", "src", "seu-ritmo", "App.tsx"),
    "utf8",
  );

  test("desempenho: Hoje imediata, outras abas sob demanda com pré-carga", () => {
    expect(readArea("app-abas.tsx")).toContain('from "./hoje"');
    /* carregadores moram no módulo próprio de carregamento
       (separados do App na auditoria de 20/12/2026, noite) */
    const carregamento = readArea("carregamento-sob-demanda.tsx");
    for (const area of ["juntos", "comunidades", "ferramentas", "eu"]) {
      expect(carregamento).toContain(`import("./${area}")`);
      expect(app).not.toContain(`} from "./areas/${area}";`);
    }
    expect(readArea("app-menu-inferior.tsx")).toContain("precarregar(carregarFerramentas)");
    expect(readArea("app-abas.tsx")).toContain('alturaMinima="60vh"');
  });

  test("desempenho: régua de atividades não puxa o gráfico na abertura", () => {
    const regras = readArea("atividades-regras.ts");
    expect(regras).not.toContain('from "recharts"');
    expect(readArea("hoje-paineis-nos.tsx")).toContain('from "./atividades-regras"');
    expect(readArea("hoje-paineis-nos.tsx")).not.toContain('from "./atividades"');
    expect(app).not.toContain('from "./areas/atividades"');
  });

  test("leitor de tela: anúncio de aba, pular ao conteúdo e foco do diálogo", () => {
    expect(app).toContain("AnuncioDeTela");
    expect(app).toContain("Pular para o conteúdo");
    expect(app).toContain('href="#conteudo-principal"');
    // o alvo do atalho mora no conteúdo das abas (app-abas.tsx),
    // que é onde a tela aberta realmente começa
    expect(readArea("app-abas.tsx")).toContain('id="conteudo-principal"');
    const acessibilidade = readArea("acessibilidade.tsx");
    expect(acessibilidade).toContain("preventScroll: true");
    expect(acessibilidade).toContain('"Escape"');
    expect(readArea("eu-personalizacao.tsx")).toContain("useFocoDeDialogo");
    expect(readArea("compartilhado.tsx")).toContain('role="switch"');
    expect(readArea("compartilhado.tsx")).toContain("aria-checked={value}");
    expect(readArea("hoje-tela.tsx")).toContain('aria-label="Hoje"');
    expect(readArea("foco-do-dia.tsx")).toContain('aria-label="Foco do dia"');
  });

  test("conexões do aparelho documentadas sem fingir na simulação", () => {
    const conexoes = readArea("conexoes.ts");
    expect(conexoes).toContain('id: "notificacoes-push"');
    expect(conexoes).toContain("aplicativo fechado");
    expect(conexoes).toContain("charge_time");
    expect(conexoes).toContain('id: "foco-total-nao-perturbe"');
    expect(conexoes).toContain("restaura exatamente o estado anterior");
  });

  test("pacote por script único versionado, com trava de proibidos", () => {
    const script = readFileSync(
      join(import.meta.dir, "..", "..", "docs", "seu-ritmo-v217", "scripts", "gerar-pacote.ts"),
      "utf8",
    );
    expect(script).toContain("MANIFESTO-SHA256.txt");
    expect(script).toContain("app\\.db");
    expect(script).toContain("Seu-Ritmo-pacote-completo.zip");
    /* três pacotes separados + completo com pastas separadas
       (pedido do Maurício, noite de 20/12/2026) */
    expect(script).toContain("Seu-Ritmo-pacote-SQL.zip");
    expect(script).toContain("Seu-Ritmo-pacote-TypeScript.zip");
    expect(script).toContain("Seu-Ritmo-pacote-documentos-visual.zip");
    expect(script).toContain("01-SQL-banco-de-dados");
    expect(script).toContain("02-TypeScript-codigo");
    expect(script).toContain("03-documentos-visual");
    /* contagem de testes do INSTALACAO é a última do relatório,
       nunca uma contagem antiga da primeira menção */
    expect(script).toContain("matchAll");
  });

  test("card inicial do Simples próximo do Completo: ranking bloqueado e broto de verdade", () => {
    const hoje = readArea("hoje-bloco-corrente.tsx");
    /* sem texto substituto no lugar do estágio da planta */
    expect(hoje).not.toContain("Cultivando bons hábitos");
    /* broto desenhado no estágio real, com o nome dele */
    expect(hoje).toContain("<PlantIcon level={plant.index} size={28} />");
    expect(hoje).toContain("Sua planta é ${plant.level.name}");
    /* ranking bloqueado com cadeado, na mesma pílula do Completo */
    expect(hoje).toContain("Ranking bloqueado: somente na versão paga");
    /* tempo vivido bloqueado no mesmo formato até o baú abrir */
    expect(hoje).toContain("Sua Vida em Semanas bloqueada no Modo Simples, escrito Bloqueado depois do cadeado");
  });

  test("Hoje do Simples: Dia de hoje maior e selecionado, Painel menor bloqueado; iconezinho e cadeado no fim do nome da Vida", () => {
    const hoje = readArea("hoje-tela.tsx");
    const corrente = readArea("hoje-bloco-corrente.tsx");
    /* alternador igual ao do Completo, Dia um pouco maior */
    expect(hoje).toContain(
      "Painéis da Hoje: Dia de hoje selecionado e Painel interativo bloqueado no Modo Simples",
    );
    expect(hoje).toContain("h-[36px] min-h-0 items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(92deg,rgba(0,220,130,0.30)");
    /* Painel menor, bloqueado com cadeado e escrito, sem clique */
    expect(hoje).toContain("min-h-[32px] select-none flex-col");
    expect(hoje).toContain(
      "Painel interativo bloqueado: os painéis da tela inicial são somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área.",
    );
    /* Sua Vida em Semanas bloqueada: iconezinho dela na
       frente do nome completo, cadeado depois que termina
       de escrever tudo, no fim do nome, pertinho, e escrito
       Bloqueado logo depois do cadeado (padrão da Hoje, sem
       "somente versão paga": libera no baú); tracinhos nas cores das
       épocas da vida, apagados com transparência e sem
       preenchimento */
    const vidaInicio = corrente.indexOf("Sua Vida em Semanas bloqueada no Modo Simples");
    const vida = corrente.slice(
      vidaInicio,
      corrente.indexOf("onGoVidaQuadrinhos", vidaInicio),
    );
    expect(vida).toContain('<span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">');
    expect(vida.indexOf("<Grid2x2")).toBeLessThan(
      vida.indexOf("Sua Vida em Semanas\n            </span>"),
    );
    expect(
      vida.indexOf("Sua Vida em Semanas\n            </span>"),
    ).toBeLessThan(vida.indexOf("<Lock"));
    /* escrito Bloqueado logo depois do cadeado, em dourado */
    expect(vida.indexOf("<Lock")).toBeLessThan(
      vida.indexOf("Bloqueado\n              </span>"),
    );
    expect(vida).toContain(
      '<span className="text-xs font-extrabold leading-tight text-[var(--gold)]">',
    );
    expect(vida).not.toContain("somente versão paga");
    expect(vida).toContain("opacity-50");
    expect(vida).toContain("lifePhaseColorForAge(state.lifeSquares ?? null, year)} 20%, transparent");
    expect(vida).not.toContain("lived ?");
  });

  test("atalhos do Simples: só 8, 4 liberados e 4 bloqueados escritos Bloqueado", () => {
    /* bloqueados certos, na ordem consolidada do catálogo */
    expect([...SIMPLE_HOME_BLOCKED_SHORTCUTS]).toEqual([
      "ranking",
      "marketplace",
      "desafios",
      "afiliados",
    ]);
    for (const id of SIMPLE_HOME_BLOCKED_SHORTCUTS) {
      expect(HOME_SHORTCUT_ACCESS[id]).toBe("completo");
    }
    /* liberados de partida do Simples: os 4 mais úteis,
       completando o padrão filtrado pelo acesso */
    const allowed = new Set(
      (Object.keys(HOME_SHORTCUT_ACCESS) as (keyof typeof HOME_SHORTCUT_ACCESS)[]).filter(
        (id) => HOME_SHORTCUT_ACCESS[id] === "gratis",
      ),
    );
    expect(
      sanitizeHomeFooterShortcuts(
        ["metas", "quadros", "atividades", "revisao"],
        allowed,
      ).slice(0, 4),
    ).toEqual(["metas", "habitos", "tarefas", "financas"]);
    expect(readArea("hoje.tsx")).toContain("footerShortcutsAll.slice(0, 4)");
    const tela = readArea("hoje-tela.tsx");
    expect(tela).toContain("SIMPLE_HOME_BLOCKED_SHORTCUTS.filter(");
    /* escrito Bloqueado de verdade, visível, com cadeado */
    expect(tela).toContain("Toque para ver a prévia interativa, sem entrar na área");
    const personalizacao = readArea("eu-personalizacao.tsx");
    expect(personalizacao).toContain("No Simples são só 8 atalhos");
  });

  test("prévia interativa de área bloqueada: ato prático, explicação e voltar sem rolar", () => {
    const previa = readArea("previa-bloqueada.tsx");
    /* todas as áreas bloqueadas têm prévia própria */
    for (const id of [
      "painel", "ranking", "marketplace", "afiliados", "desafios",
      "vida", "jogos", "quadros", "foco-rapido", "assistente",
      "conquistas", "etiquetas", "paineis-inicial", "opcoes-mais",
      "constancia", "retrospectiva", "evolucao", "selos",
    ]) {
      expect(previa).toContain(`| "${id}"`);
    }
    /* ato prático no próprio lugar, exemplos simulados e
       abinha de explicação (base, fazer, possibilidades) */
    const demos = readArea("previa-demos.tsx");
    expect(demos).toContain("Criar uma tarefa aqui na prévia");
    expect(demos).toContain("exemplo simulado");
    expect(previa).toContain("Experimentar");
    expect(previa).toContain("Explicação");
    expect(previa).toContain("A base dela");
    expect(previa).toContain("O que dá para fazer");
    expect(previa).toContain("Possibilidades");
    expect(previa).toContain("Conhecer o Completo");
    expect(previa).toContain("nada fica salvo e a área continua");
    /* fechar volta ao mesmo lugar, pela rolagem única */
    expect(previa).toContain("captureScroll(document.activeElement)");
    expect(previa).toContain("restoreScroll(rolagemRef.current)");
    /* todo bloqueado abre a prévia, nenhum entra na área */
    for (const arquivo of [
      "hoje-tela.tsx", "comunidades-pecas.tsx", "juntos.tsx", "eu.tsx",
      "busca.tsx", "compartilhado.tsx",
    ]) {
      expect(readArea(arquivo)).toContain("abrirPreviaBloqueada");
    }
    const app = readFileSync(join(process.cwd(), "src/seu-ritmo/App.tsx"), "utf8");
    expect(app).toContain("<PreviaBloqueadaHost onConhecerCompleto={conhecerCompletoDaPrevia} />");
    expect(readArea("app-acoes-modo-menu.ts")).toContain('setAppMode("completo")');
  });

  test("Participar sobre a capa é dourado, não verde", () => {
    const comunidades = readArea("comunidades-lista.tsx");
    expect(comunidades).toContain(
      "absolute right-2.5 top-2.5 z-10 h-11 rounded-full bg-[var(--gold-fill)]",
    );
    expect(comunidades).not.toContain(
      "btn-primary absolute right-2.5 top-2.5",
    );
  });
});

/* pulado no repositório: confere documentos que só existiam no ambiente do Muse
   (PROMPT-para-enviar-junto.md e a mensagem de envio), fora do pacote v217 */
describe.skip("modo Simulação: só do protótipo, fora da exportação", () => {
  /* Esclarecimento do Maurício (20/12/2026): a pílula
     "Simulação" no cartão da chama, na Hoje, que ao clicar
     liga/desliga as respostas das pessoas fictícias, só
     existe rodando neste protótipo, aqui no Muse. Não vai
     existir no aplicativo real e não deve ser refletida nem
     recriada a partir do arquivo de exportação. */
  const raiz = join(import.meta.dir, "..", "..", "docs", "seu-ritmo-v217");
  const ler = (nome: string) =>
    readFileSync(join(raiz, nome), "utf8").replace(/\s+/g, " ");
  const aviso =
    "não deve ser refletida nem recriada a partir do arquivo de exportação";

  test("aviso presente em todos os documentos de exportação", () => {
    for (const nome of [
      "ENTREGA-AO-SOCIO.md",
      "FLUXOS.md",
      "README-LEITURA.md",
      "PROMPT-para-enviar-junto.md",
      "MENSAGEM-para-enviar.md",
      "client/src/areas/simulacao.ts",
      "client/src/areas/README.md",
      "scripts/gerar-pacote.ts",
    ]) {
      expect(ler(nome)).toContain(aviso);
    }
  });

  test("prompt e mensagem de envio não mandam manter a simulação", () => {
    const prompt = ler("PROMPT-para-enviar-junto.md");
    const mensagem = ler("MENSAGEM-para-enviar.md");
    expect(prompt).not.toContain("simulação está ligada como padrão");
    expect(mensagem).not.toContain("Mantenha a simulação ligada");
    expect(prompt).toContain("não foi recriado");
  });

  test("gerador de pacote para se o aviso sumir", () => {
    const gerador = ler("scripts/gerar-pacote.ts");
    expect(gerador).toContain("DOCUMENTOS_COM_AVISO");
    expect(gerador).toContain("Pacote não gerado");
  });
});

describe("banco Lakebase/Postgres: transacional, sem Delta, sem lote nem camadas", () => {
  const raiz = join(import.meta.dir, "..", "..", "docs", "seu-ritmo-v217");
  const lerBanco = (nome: string) =>
    readFileSync(join(raiz, "banco-de-dados", nome), "utf8");
  const sqlUnico = lerBanco("seu-ritmo-banco-de-dados.sql");
  const modulos = readdirSync(join(raiz, "banco-de-dados"))
    .filter((nome) => /^\d\d-.*\.sql$/.test(nome))
    .sort();

  test("SQL é Postgres do Lakebase, sem sintaxe Delta", () => {
    expect(sqlUnico).toContain("PostgreSQL no Lakebase");
    expect(sqlUnico).not.toContain("USING DELTA");
    expect(sqlUnico).not.toContain("CLUSTER BY");
    expect(sqlUnico).not.toContain("ARRAY<");
    expect(sqlUnico).not.toContain("RLIKE");
    expect(sqlUnico).not.toMatch(/\bSTRING\b/);
    expect(sqlUnico).toContain("UUID");
    expect(sqlUnico).toContain("TIMESTAMPTZ");
    expect(sqlUnico).toContain("JSONB");
  });

  test("65 tabelas, 2 views, índices nos filtros principais e nas relações", () => {
    expect(sqlUnico.match(/CREATE TABLE IF NOT EXISTS/g)).toHaveLength(65);
    expect(sqlUnico.match(/CREATE OR REPLACE VIEW/g)).toHaveLength(2);
    const indices = sqlUnico.match(/CREATE (UNIQUE )?INDEX IF NOT EXISTS/g) ?? [];
    expect(indices.length).toBeGreaterThanOrEqual(90);
    expect(sqlUnico).toContain("idx_check_ins_user_id_day");
    expect(sqlUnico).toContain("idx_point_entries_user_kind_day");
    expect(sqlUnico).toContain("uq_subscriptions_one_active_per_user");
  });

  test("escrita atômica linha por linha com ON CONFLICT, sem duplicar", () => {
    for (const funcao of [
      "registrar_check_in",
      "lancar_pontos",
      "definir_foco_do_dia",
      "criar_notificacao",
      "registrar_bau",
      "salvar_preferencias_de_tela",
    ]) {
      expect(sqlUnico).toContain(`seu_ritmo.${funcao}`);
    }
    expect(sqlUnico.match(/ON CONFLICT/g)?.length ?? 0).toBeGreaterThanOrEqual(6);
    expect(lerBanco("13-padroes-transacionais.sql")).toContain("ON CONFLICT");
  });

  test("preferências de tela têm coluna própria em user_settings", () => {
    expect(sqlUnico).toContain("minimalist_layout");
    expect(sqlUnico).toContain("large_text");
    expect(sqlUnico).toContain("ranking_enabled");
  });

  test("arquivo único e módulos têm o mesmo conteúdo executável", () => {
    const comandos = (texto: string) =>
      texto
        .split("\n")
        .filter((linha) => !linha.trim().startsWith("--"))
        .join("\n")
        .split(";")
        .map((parte) => parte.replace(/\s+/g, " ").trim())
        .filter((parte) => parte && parte !== "SET search_path TO seu_ritmo, public")
        .sort();
    const dosModulos = modulos.flatMap((nome) => comandos(lerBanco(nome))).sort();
    expect(dosModulos).toEqual(comandos(sqlUnico));
  });

  test("backend só aceita Lakebase, nunca Delta como banco do aplicativo", () => {
    const conexao = readFileSync(
      join(raiz, "server/src/areas/conexao-futura.ts"),
      "utf8",
    );
    expect(conexao).toContain('export type DatabricksVariant = "lakebase-postgres"');
    expect(conexao).not.toContain("DATABRICKS_SQL_VARIABLE_NAMES");
    const exemplo = readFileSync(join(raiz, ".env.example"), "utf8");
    expect(exemplo).toContain("DATABRICKS_VARIANT=lakebase-postgres");
    expect(exemplo).not.toContain("DATABRICKS_TOKEN");
  });
});

describe("pacote de exportação: README, pendências do dev e trava contra segredo", () => {
  /* Correções pedidas pelo Maurício em 21/12/2026, depois da
     revisão final somente leitura: o ZIP saía sem o README.md
     do projeto e sem trava contra segredo, e faltava a lista
     de pendências para o desenvolvedor ir junto do pacote. */
  const raiz = join(import.meta.dir, "..", "..", "docs", "seu-ritmo-v217");
  const ler = (nome: string) => readFileSync(join(raiz, nome), "utf8");
  const gerador = ler("scripts/gerar-pacote.ts");

  test("README do projeto entra no pacote de código", () => {
    expect(gerador).toContain('const CODIGO: string[] = [\n  "README.md",');
  });

  test("pendências do dev vão no completo, nos documentos e soltas", () => {
    expect(gerador).toContain('"PENDENCIAS-PARA-O-DEV.md",');
    expect(gerador).toContain('join(arvore, "PENDENCIAS-PARA-O-DEV.md")');
    expect(gerador).toContain('join(saida, "PENDENCIAS-PARA-O-DEV.md")');
    const pendencias = ler("PENDENCIAS-PARA-O-DEV.md");
    for (const item of [
      "Provedor de login",
      "Provedor de pagamento",
      "Comissão de afiliado na renovação",
      "UNIQUE (subscription_id, level)",
      "LGPD",
      "Administração e moderação",
      "@hatch/space-sdk",
      "Lakebase",
    ]) {
      expect(pendencias).toContain(item);
    }
  });

  test("trava contra segredo pelo nome e pelo conteúdo", () => {
    expect(gerador).toContain("PERMITIDO_MESMO_PROIBIDO");
    expect(gerador).toContain("SEGREDO_NO_CONTEUDO");
    expect(gerador).toContain("Conteúdo com cara de segredo no pacote");
    expect(gerador).toContain("\\.(pem|key|p12|pfx)$");
  });

  test("aviso do modo Simulação também no README e nas pendências", () => {
    const aviso =
      "não deve ser refletida nem recriada a partir do arquivo de exportação";
    for (const nome of ["README.md", "PENDENCIAS-PARA-O-DEV.md"]) {
      expect(ler(nome).replace(/\s+/g, " ")).toContain(aviso);
      expect(gerador).toContain(`"${nome}",`);
    }
  });
});
