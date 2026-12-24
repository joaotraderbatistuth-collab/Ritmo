/* SIMULAÇÃO: leitura segura do estado salvo (parseState).
   O estado inicial de exemplo (DEFAULT_STATE) mora no submódulo
   simulacao-estado-padrao.ts, separado na auditoria completa de
   21/12/2026, e é reexportado daqui para quem já importava daqui
   continuar funcionando sem mudar uma linha. No aplicativo real
   isto some: a leitura vira consulta às tabelas por área no
   Lakebase/Postgres, linha por linha. Preservar sempre: estado
   antigo abre, campo novo é opcional com padrão seguro. */
import { sanitizeAppearance } from "./tema";
import { sanitizeMinimalistLayout } from "./minimalista-estado";
import { sanitizeDailyFocuses } from "./foco-do-dia-regras";
import {
  type AssistantConversation,
  type AssistantMessage,
} from "./assistente-tipos";
import { sanitizeQuickAddOptions } from "./atalhos-criacao";
import { sanitizeToolBlockOrders } from "./blocos-ordenaveis";
import {
  DEFAULT_ACTIVITY_TYPES,
  type ActivityRecord,
} from "./atividades-tipos";
import { DEFAULT_FORUM_SUBJECTS } from "./categorias";
import {
  DEFAULT_COMMUNITY_CATEGORIES,
} from "./comunidades-exemplos";
import {
  type Community,
  type CommunityComment,
  type CommunityPoll,
  type CommunityTopic,
} from "./comunidades-tipos";
import { sanitizeConnectorEvents } from "./conectores";
import {
  CHALLENGE_BONUS,
  type ChallengeParticipant,
  type FriendChallenge,
} from "./desafios-regras";
import {
  FREE_UNLOCKS,
  SIM_STATE_VERSION,
  sanitizeGoalTarget,
  type SimState,
} from "./estado";
import {
  DEFAULT_LABELS,
  labelUsageCounts,
  sanitizeLabelStyles,
  sanitizeLabels,
} from "./etiquetas";
import {
  addDaysKey,
  dateKey,
} from "./formatacao";
import {
  ICONS,
  type IconKey,
  type WeekTickState,
} from "./habitos-tipos";
import {
  HOME_BLOCK_LABELS,
  sanitizeHomeOrder,
  type HomeBlockId,
} from "./hoje-blocos";
import {
  DEFAULT_HOME_CARDS,
  DEFAULT_HOME_SHORTCUTS,
  HOME_CARD_OPTIONS,
  homeCardSizesFor,
  sanitizeHomeCardLayout,
  sanitizeHomeCardSizes,
  sanitizeHomeCards,
  sanitizeHomeFooterShortcuts,
  sanitizeHomeShortcuts,
  sanitizePinnedHomePanel,
} from "./hoje-catalogo";
import {
  type QuizChallenge,
} from "./jogos";
import {
  type TruthMythGame,
} from "./verdadeiro-ou-mito";
import {
  DEFAULT_MARKETPLACE_CATEGORIES,
  seedMarketplaceListings,
  type MarketplaceKind,
  type MarketplaceListing,
} from "./marketplace-regras";
import {
  type BigGoal,
} from "./metas-tipos";
import {
  type MissionId,
  type RewardChest,
} from "./moedas";
import {
  SEED_INTERESTS,
  SEED_TESTIMONIALS,
  type CustomWinType,
  type MyPost,
  type PrivateMessage,
  type ReceivedCheer,
  type Testimonial,
} from "./pessoas";
import {
  COMPLIMENT_TYPES,
  DEFAULT_PEOPLE_PREFS,
  SEED_COMPLIMENTS,
  type PeopleFirst,
} from "./pessoas-reconhecimento";
import {
  DEFAULT_QUADRANT,
  DEFAULT_STAGES,
  QUADRANTS,
  normalizeStage,
  quadrantFlags,
  type BoardStage,
} from "./quadros-regras";
import {
  blankReview,
  type ReviewEntry,
} from "./revisao-regras";
import { sanitizeLifeSquares } from "./vida-em-quadrinhos";
import { DEFAULT_STATE } from "./simulacao-estado-padrao";

export { DEFAULT_STATE };

export function parseState(raw: string | null): SimState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as SimState;
    if (!parsed.habits || !parsed.friends) return DEFAULT_STATE;
    const simDate =
      typeof parsed.simDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.simDate)
        ? parsed.simDate
        : dateKey();
    /* combinado do dia: padrão dois, mínimo um, máximo
       quantos a pessoa quiser —
       1 salvo continua 1; valor quebrado abre no padrão */
    const goalTarget = sanitizeGoalTarget(parsed.goalTarget);
    /* Painéis do Painel interativo, migrações únicas:
       versão 7 (20/12/2026): quem tinha menos de oito espaços
       recebe painéis de partida até oito, sem mexer nos que já
       tinha escolhido nem na ordem deles.
       versão 8 (20/12/2026, depois): o Cumprimento de hábitos
       sai de cima da explicação e vira painel como os outros —
       entra na frente dos que a pessoa já tinha (expandido,
       como já aparecia), ganhando um espaço a mais para nenhum
       painel dela sumir. Uma vez só: depois disso, mover,
       minimizar ou desligar é escolha dela */
    const panelWidgets = (() => {
      const layout = sanitizeHomeCardLayout(parsed.settings?.homeCardLayout);
      /* no padrão antigo eram oito espaços; o nono é o do
         Cumprimento de hábitos, que entra na frente abaixo */
      const sizesAll = homeCardSizesFor(parsed.settings ?? {});
      const sizes =
        (parsed.homeLayoutVersion ?? 0) < 8 && layout === "padrao"
          ? sizesAll.slice(0, 8)
          : sizesAll;
      const allCards = sanitizeHomeCards(
        parsed.settings?.homeCards,
        HOME_CARD_OPTIONS.length,
      );
      const version = parsed.homeLayoutVersion ?? 0;
      let base: {
        homeCards: typeof allCards;
        homeCardLayout: typeof layout;
        homeCardSizes: ReturnType<typeof sanitizeHomeCardSizes>;
        visibleCount: number;
      };
      if (version >= 7 || sizes.length >= 8) {
        base = {
          homeCards: allCards,
          homeCardLayout: layout,
          homeCardSizes: sanitizeHomeCardSizes(parsed.settings?.homeCardSizes),
          visibleCount: sizes.length,
        };
      } else {
        const visible = sanitizeHomeCards(parsed.settings?.homeCards, sizes.length);
        const extra = [...DEFAULT_HOME_CARDS, ...HOME_CARD_OPTIONS.map((o) => o.id)]
          .filter(
            (id, i, arr) =>
              arr.indexOf(id) === i &&
              id !== "cumprimento-habitos" &&
              !visible.includes(id),
          )
          .slice(0, 8 - sizes.length);
        const rest = allCards.filter(
          (id) => !visible.includes(id) && !extra.includes(id),
        );
        base = {
          homeCards: [...visible, ...extra, ...rest],
          homeCardLayout: "personalizado" as const,
          homeCardSizes: [...sizes, ...extra.map(() => "metade" as const)],
          visibleCount: sizes.length + extra.length,
        };
      }
      const visibleNow = base.homeCards.slice(0, base.visibleCount);
      /* quem já tinha o Cumprimento salvo é quem o tinha na
         lista salva — a leitura completa espaços com o padrão e
         não pode fingir que ele já estava lá */
      const savedCards = Array.isArray(parsed.settings?.homeCards)
        ? parsed.settings.homeCards
        : [];
      if (version >= 8 || savedCards.includes("cumprimento-habitos")) {
        /* v11 (20/12/2026): o painel de percentual que falta de
           cada hábito é o melhor painel e fica em primeiro, sem
           mexer nele — uma vez só; depois, reordenar é escolha
           da pessoa */
        if (
          version < 11 &&
          visibleNow.includes("cumprimento-habitos") &&
          visibleNow[0] !== "cumprimento-habitos"
        ) {
          const rest = base.homeCards.filter(
            (id) => id !== "cumprimento-habitos",
          );
          return {
            ...base,
            homeCards: ["cumprimento-habitos" as const, ...rest],
          };
        }
        return base;
      }
      const rest = base.homeCards.filter((id) => id !== "cumprimento-habitos");
      if (base.homeCardLayout === "padrao") {
        /* o padrão novo já tem os nove espaços */
        return {
          ...base,
          homeCards: ["cumprimento-habitos" as const, ...rest],
          visibleCount: base.visibleCount + 1,
        };
      }
      const currentSizes =
        base.homeCardLayout === "personalizado"
          ? base.homeCardSizes
          : homeCardSizesFor({ homeCardLayout: base.homeCardLayout });
      return {
        homeCards: ["cumprimento-habitos" as const, ...rest],
        homeCardLayout: "personalizado" as const,
        homeCardSizes: ["metade" as const, ...currentSizes],
        visibleCount: base.visibleCount + 1,
      };
    })();
    const panelExpanded = (() => {
      const valid = new Set(HOME_CARD_OPTIONS.map((o) => o.id));
      const saved = Array.isArray(parsed.settings?.homeCardsExpanded)
        ? parsed.settings.homeCardsExpanded.filter(
            (id, i, arr) => valid.has(id) && arr.indexOf(id) === i,
          )
        : [];
      /* a escolha salva de "começa expandido/retraído" de cada
         painel (Personalização; minimizar/expandir no Painel
         atualiza a mesma escolha). O padrão novo — só o
         Cumprimento expandido — entra na migração v14, abaixo */
      return saved;
    })();
    /* v13 (20/12/2026): o painel Sua vida em semanas entra no
       fim do Painel interativo de quem já tinha os painéis
       salvos, uma vez só, com um espaço a mais para nenhum
       painel sumir nem mudar de ordem. Sem isto ele ficava
       fora dos espaços visíveis de quem tinha disposição de
       cinco/seis ou personalizada cheia — existia no catálogo
       e na Personalização, mas não aparecia no Painel.
       Depois da migração, desligar/mover é escolha da pessoa
       e fica como ela deixar. (A v12 era o Semana em números,
       que virou parte de Atividades e semana e não migrou.) */
    const finalPanels = (() => {
      if ((parsed.homeLayoutVersion ?? 0) >= 13) return panelWidgets;
      const visible = panelWidgets.homeCards.slice(0, panelWidgets.visibleCount);
      if (visible.includes("vida-semanas")) return panelWidgets;
      const rest = panelWidgets.homeCards.filter((id) => id !== "vida-semanas");
      const at = visible.length;
      const currentSizes =
        panelWidgets.homeCardLayout === "personalizado"
          ? panelWidgets.homeCardSizes.slice(0, panelWidgets.visibleCount)
          : homeCardSizesFor({ homeCardLayout: panelWidgets.homeCardLayout });
      return {
        ...panelWidgets,
        homeCards: [...rest.slice(0, at), "vida-semanas" as const, ...rest.slice(at)],
        homeCardLayout: "personalizado" as const,
        homeCardSizes: [...currentSizes, "metade" as const],
        visibleCount: panelWidgets.visibleCount + 1,
      };
    })();
    /* v14 (20/12/2026, depois): o Cumprimento de hábitos é
       fixado no início, integrado à explicação, e é o painel que
       começa expandido detalhado no padrão — os outros
       começam retraídos. Na leitura, painel ativo ele volta
       para a frente (sem tirar nem reordenar os outros entre
       si); desligado na Personalização, continua desligado.
       A migração v14 aplica o padrão de expandido uma vez só:
       depois, vale o "começa expandido/retraído" de cada um
       na Personalização (e minimizar/expandir no Painel
       atualiza a mesma escolha). A v15, logo abaixo, troca o
       "fixo" de nome: quem manda é o painel fixado escolhido */
    const pinnedPanels = (() => {
      if ((parsed.homeLayoutVersion ?? 0) >= 15) return finalPanels;
      const visible = finalPanels.homeCards.slice(
        0,
        finalPanels.visibleCount,
      );
      if (
        !visible.includes("cumprimento-habitos") ||
        visible[0] === "cumprimento-habitos"
      ) {
        return finalPanels;
      }
      const rest = finalPanels.homeCards.filter(
        (id) => id !== "cumprimento-habitos",
      );
      return {
        ...finalPanels,
        homeCards: ["cumprimento-habitos" as const, ...rest],
      };
    })();
    /* v15 (20/12/2026, depois): o painel fixado no início mora
       integrado à explicação, como um bloco só e sempre
       aberto, com os outros minimizados embaixo. De partida é
       o Cumprimento de hábitos (desligado, o lugar passa para
       o primeiro ativo); na Personalização a pessoa troca o
       fixado, o escolhido se adapta à explicação e o anterior
       volta para os minimizados. A migração aplica o desenho
       uma vez só — fixado aberto, os outros minimizados —;
       depois, expandir/minimizar os outros é escolha dela e
       fica. O fixado é sempre o primeiro dos ativos: na
       leitura ele volta para a frente sem reordenar os outros
       entre si */
    const pinnedPanel = sanitizePinnedHomePanel(
      parsed.settings?.homePinnedPanel,
      pinnedPanels.homeCards.slice(0, pinnedPanels.visibleCount),
    );
    const orderedPanels = (() => {
      const visible = pinnedPanels.homeCards.slice(
        0,
        pinnedPanels.visibleCount,
      );
      if (visible[0] === pinnedPanel) return pinnedPanels;
      const rest = pinnedPanels.homeCards.filter(
        (id) => id !== pinnedPanel,
      );
      return {
        ...pinnedPanels,
        homeCards: [pinnedPanel, ...rest],
      };
    })();
    const finalExpanded =
      (parsed.homeLayoutVersion ?? 0) < 15
        ? [pinnedPanel]
        : panelExpanded.includes(pinnedPanel)
          ? panelExpanded
          : [pinnedPanel, ...panelExpanded];
    const state: SimState = {
      ...DEFAULT_STATE,
      ...parsed,
      goalTarget,
      /* estado antigo (sem versão) é promovido ao abrir; o
         próximo salvamento já grava no formato atual */
      stateVersion: SIM_STATE_VERSION,
      simDate,
      habitAwarded: Array.isArray(parsed.habitAwarded)
        ? parsed.habitAwarded.filter((k): k is string => typeof k === "string")
        : [],
      closeRewardDate:
        typeof parsed.closeRewardDate === "string" ? parsed.closeRewardDate : null,
      streakFreezeMonth:
        typeof parsed.streakFreezeMonth === "string" &&
        /^\d{4}-\d{2}$/.test(parsed.streakFreezeMonth)
          ? parsed.streakFreezeMonth
          : simDate.slice(0, 7),
      streakFreezesUsed:
        typeof parsed.streakFreezesUsed === "number" &&
        Number.isFinite(parsed.streakFreezesUsed)
          ? Math.min(2, Math.max(0, Math.floor(parsed.streakFreezesUsed)))
          : 0,
      /* guardados de baú: estado antigo abre com nenhum; valor
         fora do juízo (negativo, quebrado, gigante) é aparado */
      streakFreezesBonus:
        typeof parsed.streakFreezesBonus === "number" &&
        Number.isFinite(parsed.streakFreezesBonus)
          ? Math.min(999, Math.max(0, Math.floor(parsed.streakFreezesBonus)))
          : 0,
      streakFrozenDate:
        typeof parsed.streakFrozenDate === "string" ? parsed.streakFrozenDate : null,
      /* pergunta do congelamento só vale com falha registrada,
         corrente em jogo e dia de hoje ainda aberto; qualquer
         outra coisa é descartada em vez de travar a abertura */
      streakFreezePending:
        parsed.streakFreezePending &&
        typeof parsed.streakFreezePending.missedDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(parsed.streakFreezePending.missedDate) &&
        parsed.streakFreezePending.missedDate < simDate &&
        typeof parsed.streakFreezePending.streakAtRisk === "number" &&
        Number.isFinite(parsed.streakFreezePending.streakAtRisk) &&
        parsed.streakFreezePending.streakAtRisk > 0 &&
        !parsed.todayClosed
          ? {
              missedDate: parsed.streakFreezePending.missedDate,
              streakAtRisk: Math.floor(parsed.streakFreezePending.streakAtRisk),
            }
          : null,
      dailyFocuses: sanitizeDailyFocuses(parsed.dailyFocuses),
      checkInTimes: Array.isArray(parsed.checkInTimes)
        ? parsed.checkInTimes
            .filter(
              (v): v is number =>
                typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1440,
            )
            .slice(-30)
        : [],
      weeklySummariesShared: Array.isArray(parsed.weeklySummariesShared)
        ? parsed.weeklySummariesShared.filter(
            (v): v is string => typeof v === "string",
          )
        : [],
      habits: parsed.habits.map((h) => ({
        ...h,
        icon: (Object.keys(ICONS) as IconKey[]).includes(h.icon) ? h.icon : "custom",
        iconLabel: typeof h.iconLabel === "string" && h.iconLabel.trim() ? h.iconLabel : undefined,
        bigGoalId: typeof h.bigGoalId === "string" && h.bigGoalId ? h.bigGoalId : undefined,
        labels: sanitizeLabels(h.labels),
        chain: Array.isArray(h.chain)
          ? h.chain.filter((l): l is WeekTickState => l === "done" || l === "broken")
          : (DEFAULT_STATE.habits.find((d) => d.id === h.id)?.chain ?? []),
      })),
      points:
        typeof parsed.points === "number" && Number.isFinite(parsed.points)
          ? Math.max(0, parsed.points)
          : DEFAULT_STATE.points,
      weekPoints:
        typeof parsed.weekPoints === "number" && Number.isFinite(parsed.weekPoints)
          ? Math.max(0, parsed.weekPoints)
          : DEFAULT_STATE.weekPoints,
      monthPoints:
        typeof parsed.monthPoints === "number" && Number.isFinite(parsed.monthPoints)
          ? Math.max(0, parsed.monthPoints)
          : DEFAULT_STATE.monthPoints,
      actionPoints:
        typeof parsed.actionPoints === "number" && Number.isFinite(parsed.actionPoints)
          ? Math.max(0, parsed.actionPoints)
          : typeof parsed.points === "number"
            ? Math.max(0, parsed.points)
            : DEFAULT_STATE.actionPoints,
      passPoints:
        typeof parsed.passPoints === "number" && Number.isFinite(parsed.passPoints)
          ? Math.max(0, parsed.passPoints)
          : typeof parsed.monthPoints === "number"
            ? Math.max(0, parsed.monthPoints)
            : DEFAULT_STATE.passPoints,
      passClaimed: Array.isArray(parsed.passClaimed)
        ? parsed.passClaimed.filter(
            (v): v is number => typeof v === "number" && Number.isFinite(v),
          )
        : [...DEFAULT_STATE.passClaimed],
      passMonth:
        typeof parsed.passMonth === "string" && /^\d{4}-\d{2}$/.test(parsed.passMonth)
          ? parsed.passMonth
          : simDate.slice(0, 7),
      // "Corrente mantida hoje" é indicador automático: acende quando a
      // meta do dia está cumprida nas tarefas marcadas, e só então.
      todayClosed:
        parsed.habits.filter((h) => h.doneToday).length >= goalTarget,
      friends: (() => {
        const textList = (v: unknown, fallback: string[] | undefined) =>
          Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : (fallback ?? []);
        const mapped = parsed.friends.map((f) => {
          const d = DEFAULT_STATE.friends.find((x) => x.id === f.id);
          return {
            ...d,
            ...f,
            color: f.color === "#eafff3" && d ? d.color : f.color,
            cheerMessage: f.cheerMessage ?? null,
            myComments: textList(f.myComments, []),
            repliesToMe: textList(f.repliesToMe, []),
            connectionRequested: f.connectionRequested === true,
            connected: f.connected === true || f.close === true,
            weekPoints:
              typeof f.weekPoints === "number" && Number.isFinite(f.weekPoints)
                ? Math.max(0, f.weekPoints)
                : (d?.weekPoints ?? 0),
            monthPoints:
              typeof f.monthPoints === "number" && Number.isFinite(f.monthPoints)
                ? Math.max(0, f.monthPoints)
                : (d?.monthPoints ?? 0),
            points: (() => {
              const oldScale: Record<string, number> = {
                ana: 520, carlos: 180, julia: 390, pedro: 760, mariana: 60, rafael: 280,
              };
              if (typeof f.points !== "number" || !Number.isFinite(f.points)) {
                return d?.points ?? f.streak * 20;
              }
              return d && oldScale[f.id] === f.points ? d.points : f.points;
            })(),
            close: typeof f.close === "boolean" ? f.close : (d?.close ?? false),
            doneToday: typeof f.doneToday === "boolean" ? f.doneToday : (d?.doneToday ?? true),
            whenLabel: typeof f.whenLabel === "string" ? f.whenLabel : (d?.whenLabel ?? "hoje"),
            minutesAgo:
              typeof f.minutesAgo === "number" && Number.isFinite(f.minutesAgo)
                ? f.minutesAgo
                : (d?.minutesAgo ?? 999),
            received: Array.isArray(f.received)
              ? f.received.filter(
                  (r): r is ReceivedCheer =>
                    !!r && typeof r.from === "string" && typeof r.message === "string",
                )
              : (d?.received ?? []),
            interests: textList(f.interests, d?.interests ?? SEED_INTERESTS[f.id]),
            goals: textList(f.goals, d?.goals),
            recentWins: textList(f.recentWins, d?.recentWins),
            compliments: (() => {
              const seed = SEED_COMPLIMENTS[f.id]?.compliments;
              if (!f.compliments || typeof f.compliments !== "object") {
                return seed ? { ...seed } : {};
              }
              const clean: Record<string, number> = {};
              for (const type of COMPLIMENT_TYPES) {
                const value = f.compliments[type.key];
                if (typeof value === "number" && Number.isFinite(value) && value > 0) {
                  clean[type.key] = Math.floor(value);
                } else if (!(type.key in f.compliments) && seed?.[type.key]) {
                  /* qualidade nova (atleta, parceiro de treino,
                     escuta e acolhe): quem já estava salvo ganha
                     a contagem da simulação, sem ressuscitar
                     elogio que a pessoa retirou */
                  clean[type.key] = seed[type.key] ?? 0;
                }
              }
              return clean;
            })(),
            myCompliments: Array.isArray(f.myCompliments)
              ? f.myCompliments.filter((key): key is string =>
                  COMPLIMENT_TYPES.some((type) => type.key === key),
                )
              : [...(SEED_COMPLIMENTS[f.id]?.myCompliments ?? [])],
            testimonials: Array.isArray(f.testimonials)
              ? f.testimonials
                  .filter(
                    (t): t is Testimonial =>
                      !!t &&
                      typeof t.id === "string" &&
                      typeof t.authorId === "string" &&
                      typeof t.text === "string" &&
                      t.text.trim() !== "",
                  )
                  .map((t) => ({
                    id: t.id,
                    authorId: t.authorId,
                    text: t.text.trim().slice(0, 400),
                    whenLabel: typeof t.whenLabel === "string" ? t.whenLabel : "antes",
                  }))
              : [...(SEED_TESTIMONIALS[f.id] ?? [])],
          };
        });
        // pessoas novas da simulação entram sem apagar quem já estava salvo
        const ids = new Set(mapped.map((f) => f.id));
        return [...mapped, ...DEFAULT_STATE.friends.filter((d) => !ids.has(d.id))];
      })(),
      myPosts: (() => {
        const iconKeys = Object.keys(ICONS) as IconKey[];
        const list: MyPost[] = Array.isArray(parsed.myPosts)
          ? parsed.myPosts
              .filter((post) => post && typeof post.title === "string" && post.title.trim())
              .map((post) => ({
                id: typeof post.id === "string" ? post.id : `post-${post.title}`,
                title: post.title,
                phrase: typeof post.phrase === "string" ? post.phrase : "",
                icon: iconKeys.includes(post.icon) ? post.icon : "meditate",
                photoDataUrl: typeof post.photoDataUrl === "string" ? post.photoDataUrl : null,
                source: typeof post.source === "string" ? post.source : undefined,
                goalName: typeof post.goalName === "string" ? post.goalName : undefined,
                labels: sanitizeLabels(post.labels),
                received: Array.isArray(post.received)
                  ? post.received.filter(
                      (r): r is ReceivedCheer =>
                        !!r && typeof r.from === "string" && typeof r.message === "string",
                    )
                  : [],
              }))
          : [];
        // a conquista compartilhada da versão anterior vira um post do feed
        if (list.length === 0 && typeof parsed.publishedHabit === "string" && parsed.publishedHabit.trim()) {
          const habit = (parsed.habits ?? []).find((h) => h.name === parsed.publishedHabit);
          list.push({
            id: "post-legado",
            title: parsed.publishedHabit,
            phrase: "",
            icon: habit && iconKeys.includes(habit.icon) ? habit.icon : "meditate",
            photoDataUrl: null,
          });
        }
        return list;
      })(),
      customWinTypes: (() => {
        const iconKeys = Object.keys(ICONS) as IconKey[];
        if (!Array.isArray(parsed.customWinTypes)) return [];
        const seen = new Set<string>();
        const list: CustomWinType[] = [];
        for (const item of parsed.customWinTypes as unknown[]) {
          const title =
            typeof item === "string"
              ? item
              : item && typeof item === "object" && typeof (item as CustomWinType).title === "string"
                ? (item as CustomWinType).title
                : "";
          const icon =
            item && typeof item === "object" && iconKeys.includes((item as CustomWinType).icon)
              ? (item as CustomWinType).icon
              : "meditate";
          const key = title.trim().toLowerCase();
          if (key && !seen.has(key)) {
            seen.add(key);
            list.push({ title: title.trim(), icon });
          }
        }
        return list;
      })(),
      customHabitIcons: (() => {
        if (!Array.isArray(parsed.customHabitIcons)) return [];
        const seen = new Set<string>();
        const list: string[] = [];
        for (const item of parsed.customHabitIcons as unknown[]) {
          if (typeof item !== "string") continue;
          const name = item.trim().slice(0, 24);
          const key = name.toLowerCase();
          if (name && !seen.has(key)) {
            seen.add(key);
            list.push(name);
          }
        }
        return list;
      })(),
      bigGoals: (() => {
        if (!Array.isArray(parsed.bigGoals)) return [];
        const list: BigGoal[] = [];
        for (const item of parsed.bigGoals as unknown[]) {
          if (!item || typeof item !== "object") continue;
          const goal = item as BigGoal;
          if (typeof goal.id !== "string" || !goal.id) continue;
          if (typeof goal.name !== "string" || !goal.name.trim()) continue;
          list.push({
            id: goal.id,
            name: goal.name.trim().slice(0, 60),
            deadline:
              typeof goal.deadline === "string" && /^\d{4}-\d{2}-\d{2}$/.test(goal.deadline)
                ? goal.deadline
                : undefined,
            why: typeof goal.why === "string" ? goal.why.slice(0, 200) : "",
            labels: sanitizeLabels(goal.labels),
            planKind:
              goal.planKind === "ritual-diario" ||
              goal.planKind === "simples" ||
              goal.planKind === "progressivo"
                ? goal.planKind
                : undefined,
            planIntro:
              typeof goal.planIntro === "string" && goal.planIntro.trim()
                ? goal.planIntro.trim().slice(0, 240)
                : undefined,
            plan: Array.isArray(goal.plan)
              ? goal.plan
                  .filter(
                    (
                      step,
                    ): step is {
                      id: string;
                      title: string;
                      done: boolean;
                      viaHabitId?: string;
                      viaHabitDate?: string;
                    } =>
                      !!step &&
                      typeof step === "object" &&
                      typeof step.title === "string" &&
                      step.title.trim() !== "",
                  )
                  .map((step, i) => ({
                    id: typeof step.id === "string" && step.id ? step.id : `passo-${i}`,
                    title: step.title.trim().slice(0, 160),
                    done: step.done === true,
                    viaHabitId:
                      typeof step.viaHabitId === "string" && step.viaHabitId
                        ? step.viaHabitId
                        : undefined,
                    viaHabitDate:
                      typeof step.viaHabitDate === "string" &&
                      /^\d{4}-\d{2}-\d{2}$/.test(step.viaHabitDate)
                        ? step.viaHabitDate
                        : undefined,
                  }))
              : [],
          });
        }
        if (parsed.goalHabitSyncDone !== true) {
          for (const habit of parsed.habits ?? []) {
            if (!habit.bigGoalId) continue;
            if (habit.doneToday !== true) continue;
            const goal = list.find(
              (g) =>
                g.id === habit.bigGoalId &&
                (g.planKind === undefined || g.planKind === "progressivo"),
            );
            if (!goal) continue;
            if (goal.plan.some((step) => step.viaHabitId === habit.id && step.viaHabitDate === simDate)) continue;
            const idx = goal.plan.findIndex((step) => !step.done);
            if (idx >= 0) {
              goal.plan = goal.plan.map((step, i) =>
                i === idx
                  ? { ...step, done: true, viaHabitId: habit.id, viaHabitDate: simDate }
                  : step,
              );
            }
          }
        }
        return list;
      })(),
      goalHabitSyncDone: true,
      peoplePrefs: (() => {
        const raw = parsed.peoplePrefs;
        const iconKeys = Object.keys(ICONS) as IconKey[];
        if (!raw || typeof raw !== "object") return { ...DEFAULT_PEOPLE_PREFS };
        return {
          first: (["proximos", "pendentes", "recentes"] as PeopleFirst[]).includes(raw.first)
            ? raw.first
            : DEFAULT_PEOPLE_PREFS.first,
          onlyToday: raw.onlyToday === true,
          interestTypes: Array.isArray(raw.interestTypes)
            ? raw.interestTypes.filter((t): t is IconKey => iconKeys.includes(t))
            : [],
        };
      })(),
      finances: Array.isArray(parsed.finances)
        ? parsed.finances.map((f) => ({
            ...f,
            /* lançamento antigo sem data: "hoje"/"ontem" viram data de
               verdade, para o gasto do dia e os rótulos acompanharem
               a virada de dia da simulação */
            date:
              typeof f.date === "string"
                ? f.date
                : f.when === "hoje"
                  ? simDate
                  : f.when === "ontem"
                    ? addDaysKey(simDate, -1)
                    : undefined,
            recurring: f.recurring === true ? true : undefined,
            recurDay:
              typeof f.recurDay === "number" && f.recurDay >= 1 && f.recurDay <= 31
                ? Math.round(f.recurDay)
                : undefined,
            recurId: typeof f.recurId === "string" ? f.recurId : undefined,
            auto: f.auto === true ? true : undefined,
            labels: sanitizeLabels(f.labels),
          }))
        : DEFAULT_STATE.finances,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEFAULT_STATE.categories,
      /* metas de gasto por categoria: só limite positivo e finito
         sobrevive; estado antigo sem o campo abre sem meta */
      financeBudgets: (() => {
        const raw = parsed.financeBudgets;
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
        const clean: Record<string, number> = {};
        for (const [category, limit] of Object.entries(raw)) {
          const name = category.trim().slice(0, 30);
          if (name && typeof limit === "number" && Number.isFinite(limit) && limit > 0) {
            clean[name] = Math.round(limit * 100) / 100;
          }
        }
        return clean;
      })(),
      /* a lista de etiquetas é da pessoa: vale como ela deixou em
         Personalizar (ordem, renomeadas e excluídas inclusive —
         básica tirada não volta sozinha). Só estado sem lista
         nenhuma, de antes das etiquetas, ganha as cinco básicas.
         Etiqueta em uso num item mas fora da lista entra no fim,
         para nunca ficar invisível. */
      labels: (() => {
        if (!Array.isArray(parsed.labels)) return [...DEFAULT_LABELS];
        const seen = new Set<string>();
        const list: string[] = [];
        for (const item of parsed.labels) {
          if (typeof item !== "string") continue;
          const clean = item.trim().slice(0, 30);
          if (!clean || seen.has(clean.toLowerCase())) continue;
          seen.add(clean.toLowerCase());
          list.push(clean);
        }
        return list;
      })(),
      labelStyles: sanitizeLabelStyles(parsed.labelStyles),
      boards: Array.isArray(parsed.boards)
        ? parsed.boards.map((b) => {
            /* etapas do quadro: quadro antigo sem etapas ganha as três
               de sempre; etapa salva é validada e "done" sempre existe
               como etapa final que conclui */
            const seenStageIds = new Set<string>();
            const stages: BoardStage[] = (
              Array.isArray(b.stages) ? b.stages : []
            )
              .filter(
                (stage): stage is BoardStage =>
                  !!stage &&
                  typeof stage.id === "string" &&
                  stage.id.trim() !== "" &&
                  typeof stage.name === "string" &&
                  stage.name.trim() !== "" &&
                  typeof stage.color === "string" &&
                  /^#[0-9a-fA-F]{6}$/.test(stage.color),
              )
              .filter((stage) => {
                if (seenStageIds.has(stage.id)) return false;
                seenStageIds.add(stage.id);
                return true;
              })
              .map((stage) => ({
                id: stage.id,
                name: stage.name.trim().slice(0, 30),
                color: stage.color,
                soft:
                  typeof stage.soft === "string" ? stage.soft : undefined,
                onColor:
                  typeof stage.onColor === "string" ? stage.onColor : undefined,
              }));
            const safeStages = (
              stages.length > 0
                ? stages
                : DEFAULT_STAGES.map((stage) => ({ ...stage }))
            ).map(normalizeStage);
            if (!safeStages.some((stage) => stage.id === "done")) {
              const doneStage = DEFAULT_STAGES.find((stage) => stage.id === "done");
              if (doneStage) safeStages.push({ ...doneStage });
            }
            const stageIds = new Set(safeStages.map((stage) => stage.id));
            return {
              ...b,
              labels: sanitizeLabels(b.labels),
              stages: safeStages,
              cards: (Array.isArray(b.cards) ? b.cards : []).map((c) => {
                const seed = DEFAULT_STATE.boards
                  .flatMap((d) => d.cards)
                  .find((d) => d.id === c.id);
                /* Quadros e matriz interligados: cartão salvo sem
                   prioridade (de antes da ligação) entra em
                   Agendar, para aparecer na matriz e concluir
                   junto ao andar para Feito */
                const quadrant = QUADRANTS.some((q) => q.key === c.quadrant)
                  ? c.quadrant
                  : (seed?.quadrant ?? DEFAULT_QUADRANT);
                /* uma vez só: as tarefas de exemplo que já estavam
                   salvas sem datas ganham os dois prazos, relativos
                   ao dia da simulação; depois a pessoa manda */
                const seedFatal = parsed.fatalDatesSeeded !== true;
                const seedOffsets: Record<string, { do?: number; fatal: number }> = {
                  c1: { do: 1, fatal: 5 },
                  c2: { do: 0, fatal: 2 },
                  c7: { fatal: 0 },
                };
                const offsets = seedFatal ? seedOffsets[c.id] : undefined;
                return {
                  ...c,
                  /* cartão nunca fica órfão de etapa */
                  col:
                    typeof c.col === "string" && stageIds.has(c.col)
                      ? c.col
                      : (safeStages[0]?.id ?? "todo"),
                  quadrant,
                  urgent: quadrant ? quadrantFlags(quadrant).urgent : undefined,
                  important: quadrant ? quadrantFlags(quadrant).important : undefined,
                  dueToday:
                    typeof c.dueToday === "boolean" ? c.dueToday : (seed?.dueToday ?? false),
                  scheduledDate:
                    typeof c.scheduledDate === "string"
                      ? c.scheduledDate
                      : offsets?.do !== undefined
                        ? addDaysKey(simDate, offsets.do)
                        : undefined,
                  scheduledTime:
                    typeof c.scheduledTime === "string" &&
                    /^\d{2}:\d{2}$/.test(c.scheduledTime)
                      ? c.scheduledTime
                      : undefined,
                  inAgenda:
                    c.inAgenda === true || offsets?.do !== undefined
                      ? true
                      : undefined,
                  fatalDeadline:
                    typeof c.fatalDeadline === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(c.fatalDeadline)
                      ? c.fatalDeadline
                      : offsets
                        ? addDaysKey(simDate, offsets.fatal)
                        : undefined,
                  bigGoalId:
                    typeof c.bigGoalId === "string" && c.bigGoalId ? c.bigGoalId : undefined,
                  labels: sanitizeLabels(c.labels),
                  doneDate:
                    typeof c.doneDate === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(c.doneDate)
                      ? c.doneDate
                      : undefined,
                };
              }),
            };
          })
        : DEFAULT_STATE.boards,
      focusSessions: Array.isArray(parsed.focusSessions)
        ? parsed.focusSessions.filter(
            (s) => s && typeof s.minutes === "number" && typeof s.completedAt === "string",
          )
        : DEFAULT_STATE.focusSessions,
      focusTimer:
        parsed.focusTimer && typeof parsed.focusTimer.minutes === "number" ? parsed.focusTimer : null,
      reviews: (() => {
        const clamp = (v: unknown) =>
          typeof v === "number" && Number.isFinite(v) ? Math.min(5, Math.max(1, Math.round(v))) : 3;
        const text = (v: unknown) => (typeof v === "string" ? v : "");
        const list: ReviewEntry[] = Array.isArray(parsed.reviews)
          ? parsed.reviews
              .filter((r) => r && typeof r.date === "string")
              .map((r) => ({
                id: typeof r.id === "string" ? r.id : `rev-${r.date}`,
                date: r.date,
                energy: clamp(r.energy),
                mood: clamp(r.mood),
                /* registro antigo guardava a terceira escala em `focus` */
                planned: clamp(r.planned ?? (r as ReviewEntry & { focus?: unknown }).focus),
                worthRepeating: text(r.worthRepeating),
                madeEasier: text(r.madeEasier),
                dontRepeat: text(r.dontRepeat),
                workedWell: text(r.workedWell),
                nextStep: text(r.nextStep),
                notes: text(r.notes),
                labels: sanitizeLabels(r.labels),
                updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
              }))
              .sort((a, b) => b.date.localeCompare(a.date))
          : [...DEFAULT_STATE.reviews];
        // a anotação solta da versão anterior vira as notas da revisão de hoje
        const legacy = typeof parsed.diary === "string" ? parsed.diary.trim() : "";
        if (legacy && !list.some((r) => r.date === simDate)) {
          list.unshift({
            ...blankReview(simDate),
            id: `rev-${simDate}`,
            notes: legacy,
            updatedAt: new Date().toISOString(),
          });
        }
        return list;
      })(),
      reviewOptions: (() => {
        const raw = parsed.reviewOptions;
        const clean = (v: unknown): string[] => {
          if (!Array.isArray(v)) return [];
          const seen = new Set<string>();
          const list: string[] = [];
          for (const item of v as unknown[]) {
            if (typeof item !== "string") continue;
            const label = item.trim().slice(0, 60);
            const key = label.toLowerCase();
            if (label && !seen.has(key)) {
              seen.add(key);
              list.push(label);
            }
          }
          return list;
        };
        if (!raw || typeof raw !== "object") return { helped: [], hindered: [], tomorrow: [] };
        return {
          helped: clean(raw.helped),
          hindered: clean(raw.hindered),
          tomorrow: clean(raw.tomorrow),
        };
      })(),
      openedChests: Array.isArray(parsed.openedChests)
        ? parsed.openedChests.filter((id): id is string => typeof id === "string")
        : [],
      openedRewards: Array.isArray(parsed.openedRewards)
        ? parsed.openedRewards.filter(
            (r): r is RewardChest =>
              !!r &&
              typeof r.id === "string" &&
              typeof r.milestone === "string" &&
              !!r.reward &&
              typeof r.reward.title === "string" &&
              typeof r.reward.code === "string",
          )
        : [],
      challenges: Array.isArray(parsed.challenges)
        ? parsed.challenges
            .filter(
              (c): c is FriendChallenge =>
                !!c &&
                typeof c.id === "string" &&
                typeof c.title === "string" &&
                typeof c.weekKey === "string" &&
                Array.isArray(c.participants),
            )
            .map((c) => ({
              ...c,
              labels: sanitizeLabels(c.labels),
              bonus:
                typeof c.bonus === "number" && Number.isFinite(c.bonus)
                  ? c.bonus
                  : CHALLENGE_BONUS,
              participants: c.participants.filter(
                (p): p is ChallengeParticipant =>
                  !!p &&
                  typeof p.id === "string" &&
                  typeof p.goalLabel === "string" &&
                  typeof p.done === "number" &&
                  typeof p.target === "number" &&
                  p.target > 0,
              ),
            }))
            .filter((c) => c.participants.length > 0)
        : [],
      retrospectivesShared: Array.isArray(parsed.retrospectivesShared)
        ? parsed.retrospectivesShared.filter(
            (m): m is string => typeof m === "string" && /^\d{4}-\d{2}$/.test(m),
          )
        : [],
      truthMythGames: Array.isArray(parsed.truthMythGames)
        ? parsed.truthMythGames.filter(
            (g): g is TruthMythGame =>
              Boolean(g) &&
              typeof g.id === "string" &&
              Array.isArray(g.cardIds) &&
              Array.isArray(g.myAnswers) &&
              typeof g.myScore === "number" &&
              typeof g.createdAt === "number",
          )
        : [],
      quizChallenges: Array.isArray(parsed.quizChallenges)
        ? parsed.quizChallenges.filter(
            (c): c is QuizChallenge =>
              Boolean(c) &&
              typeof c.id === "string" &&
              typeof c.theme === "string" &&
              typeof c.opponentName === "string" &&
              Array.isArray(c.questions) &&
              Array.isArray(c.myAnswers) &&
              typeof c.createdAt === "number",
          )
        : [],
      missions: (() => {
        const raw = parsed.missions;
        if (!raw || typeof raw !== "object") return DEFAULT_STATE.missions;
        const num = (v: unknown, fallback: number) =>
          typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : fallback;
        const ids: MissionId[] = ["cheer", "compliment", "close", "task", "focus", "review", "challenge"];
        return {
          progress: {
            cheer: num(raw.progress?.cheer, DEFAULT_STATE.missions.progress.cheer),
            compliment: num(raw.progress?.compliment, 0),
            close: num(raw.progress?.close, DEFAULT_STATE.missions.progress.close),
            task: num(raw.progress?.task, DEFAULT_STATE.missions.progress.task),
            focus: num(raw.progress?.focus, DEFAULT_STATE.missions.progress.focus),
            review: num(raw.progress?.review, DEFAULT_STATE.missions.progress.review),
            challenge: num(raw.progress?.challenge, 0),
          },
          claimed: Array.isArray(raw.claimed)
            ? raw.claimed.filter((id): id is MissionId => ids.includes(id as MissionId))
            : [],
        };
      })(),
      homeOrder: (() => {
        let order = sanitizeHomeOrder(parsed.homeOrder);
        if ((parsed.homeLayoutVersion ?? 0) < 4) {
          /* foco, corrida e tarefas entraram no bloco da chama:
             o antigo bloco "resumo" some da ordem salva */
          const rest = order.filter(
            (id) => id !== "corrente" && id !== "habitos",
          );
          order = ["corrente", "habitos", ...rest] as HomeBlockId[];
        }
        if ((parsed.homeLayoutVersion ?? 0) < 6) {
          /* versão 6: só o primeiro bloco (chama e cartões) é
             fixo; todos os outros destravados. E o bloco de
             Metas desce para logo antes do cartão de Afiliados,
             como o Maurício pediu — uma vez só: depois disso a
             ordem fica como a pessoa deixar no modo Editar */
          const rest: HomeBlockId[] = order.filter((id) => id !== "metas");
          const at = rest.indexOf("afiliados");
          if (at >= 0) rest.splice(at, 0, "metas");
          else rest.push("metas");
          order = rest;
        }
        return order;
      })(),
      homeLayoutVersion: 15,
      homeCollapsed: (() => {
        const trio = ["conquistas", "comunidades", "marketplace"] as HomeBlockId[];
        const rawCollapsed: unknown = parsed.homeCollapsed;
        if (!Array.isArray(rawCollapsed)) {
          return parsed.movimentoBlocksCollapsedDefaultApplied === true
            ? []
            : [...trio];
        }
        const valid = rawCollapsed.filter(
          (id): id is HomeBlockId =>
            typeof id === "string" && id in HOME_BLOCK_LABELS && id !== "corrente",
        );
        /* estado salvo da versão do bloco único recolhido: os três
           blocos de sempre nascem recolhidos, cada um com seu resumo */
        const base = rawCollapsed.includes("movimento")
          ? [...valid, ...trio.filter((id) => !valid.includes(id))]
          : valid;
        /* padrão do Maurício: Quem já fez hoje, Movimento nas
           comunidades e Movimento no Marketplace recolhidos ao
           abrir, cada um com seu resumo reduzido. Aplica uma vez
           no estado já salvo; depois disso, expandir ou recolher
           cada um é escolha da pessoa e fica como ela deixar.
           Atalhos rápidos continua expandido */
        if (parsed.movimentoBlocksCollapsedDefaultApplied === true) return base;
        return [...base, ...trio.filter((id) => !base.includes(id))];
      })(),
      movimentoBlocksCollapsedDefaultApplied: true,
      connections: {
        notifications: parsed.connections?.notifications === true,
        calendar: parsed.connections?.calendar === true,
        payment: parsed.connections?.payment === true,
        plan:
          parsed.connections?.plan === "mensal" ||
          parsed.connections?.plan === "anual"
            ? parsed.connections.plan
            : null,
        paymentMethod:
          parsed.connections?.paymentMethod === "pix" ||
          parsed.connections?.paymentMethod === "cartao"
            ? parsed.connections.paymentMethod
            : null,
        sheets: parsed.connections?.sheets === true,
        sheetsName:
          typeof parsed.connections?.sheetsName === "string"
            ? parsed.connections.sheetsName.slice(0, 80)
            : null,
        sheetsLastImport:
          typeof parsed.connections?.sheetsLastImport === "string"
            ? parsed.connections.sheetsLastImport
            : null,
        calendarLastSync:
          typeof parsed.connections?.calendarLastSync === "string"
            ? parsed.connections.calendarLastSync
            : null,
        stravaLastSync:
          typeof parsed.connections?.stravaLastSync === "string"
            ? parsed.connections.stravaLastSync
            : null,
      },
      calendarEvents: sanitizeConnectorEvents(parsed.calendarEvents),
      tutorialSeen: parsed.tutorialSeen === true,
  fatalDatesSeeded: true,
      categoryTagsSeeded: true,
      lifeSquares: sanitizeLifeSquares(parsed.lifeSquares),
      toolOrder: Array.isArray(parsed.toolOrder)
        ? [...new Set(parsed.toolOrder.filter((k): k is string => typeof k === "string"))]
        : [],
      noticeDismissedDate:
        typeof parsed.noticeDismissedDate === "string" ? parsed.noticeDismissedDate : null,
      noticeDismissedKeys: Array.isArray(parsed.noticeDismissedKeys)
        ? parsed.noticeDismissedKeys.filter(
            (key): key is string =>
              typeof key === "string" && key.startsWith(`${simDate}:`),
          )
        : [],
      focusDurationMin:
        typeof parsed.focusDurationMin === "number" &&
        parsed.focusDurationMin >= 1 &&
        parsed.focusDurationMin <= 180
          ? Math.round(parsed.focusDurationMin)
          : 25,
      activities: Array.isArray(parsed.activities)
        ? parsed.activities.filter(
            (a): a is ActivityRecord =>
              Boolean(a) &&
              typeof a.id === "string" &&
              typeof a.type === "string" &&
              typeof a.title === "string" &&
              typeof a.date === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(a.date) &&
              (a.source === "manual" || a.source === "strava"),
          )
            .map((a) => ({ ...a, labels: sanitizeLabels(a.labels) }))
        : [],
      activityTypes: (() => {
        const saved = Array.isArray(parsed.activityTypes)
          ? parsed.activityTypes.filter(
              (t): t is string => typeof t === "string" && t.trim().length > 0,
            )
          : [];
        const merged = [...saved];
        for (const t of DEFAULT_ACTIVITY_TYPES) {
          if (!merged.some((item) => item.toLowerCase() === t.toLowerCase())) merged.push(t);
        }
        return merged;
      })(),
      stravaConnected:
        typeof parsed.stravaConnected === "boolean" ? parsed.stravaConnected : true,
      assistantMessages: Array.isArray(parsed.assistantMessages)
        ? parsed.assistantMessages
            .filter(
              (m): m is AssistantMessage =>
                Boolean(m) &&
                typeof m.id === "string" &&
                (m.from === "jarvis" || m.from === "me") &&
                typeof m.text === "string" &&
                typeof m.date === "string",
            )
            .slice(-100)
        : [],
      assistantConversations: Array.isArray(parsed.assistantConversations)
        ? parsed.assistantConversations
            .filter(
              (c): c is AssistantConversation =>
                Boolean(c) &&
                typeof c.id === "string" &&
                Array.isArray(c.messages),
            )
            .map((c) => ({
              id: c.id,
              title: typeof c.title === "string" && c.title ? c.title : "Nova conversa",
              updatedAt: typeof c.updatedAt === "number" ? c.updatedAt : 0,
              messages: c.messages
                .filter(
                  (m): m is AssistantMessage =>
                    Boolean(m) &&
                    typeof m.id === "string" &&
                    (m.from === "jarvis" || m.from === "me") &&
                    typeof m.text === "string" &&
                    typeof m.date === "string",
                )
                .slice(-100),
            }))
            .slice(0, 30)
        : [],
      assistantActiveConversationId:
        typeof parsed.assistantActiveConversationId === "string"
          ? parsed.assistantActiveConversationId
          : null,
      privateMessages: Array.isArray(parsed.privateMessages)
        ? parsed.privateMessages
            .filter(
              (m): m is PrivateMessage =>
                Boolean(m) &&
                typeof m.id === "string" &&
                typeof m.personId === "string" &&
                (m.from === "me" || m.from === "them") &&
                typeof m.text === "string" &&
                typeof m.whenLabel === "string",
            )
            .map((m) => ({ ...m, read: m.read === true }))
            .slice(-200)
        : [],
      assistantDeliveredKeys: Array.isArray(parsed.assistantDeliveredKeys)
        ? parsed.assistantDeliveredKeys
            .filter((key): key is string => typeof key === "string")
            .slice(-80)
        : [],
      communities: (() => {
        /* estado salvo de antes da aba Comunidades ganha as de exemplo;
           lista salva (mesmo vazia) é respeitada, sem ressuscitar excluída */
        if (!Array.isArray(parsed.communities)) return [];
        const iconKeys = Object.keys(ICONS) as IconKey[];
        const text = (v: unknown, max: number) =>
          typeof v === "string" ? v.slice(0, max) : "";
        const likes = (v: unknown) =>
          typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
        const list: Community[] = [];
        for (const item of parsed.communities as unknown[]) {
          if (!item || typeof item !== "object") continue;
          const c = item as Community;
          if (typeof c.id !== "string" || !c.id) continue;
          if (typeof c.name !== "string" || !c.name.trim()) continue;
          const memberIds = Array.isArray(c.memberIds)
            ? [...new Set(c.memberIds.filter((id): id is string => typeof id === "string" && id !== ""))]
            : [];
          const topics: CommunityTopic[] = Array.isArray(c.topics)
            ? c.topics
                .filter(
                  (t): t is CommunityTopic =>
                    !!t &&
                    typeof t.id === "string" &&
                    /* tópicos da biblioteca removida em 19/12/2026
                       não voltam: o fórum é como era antes dela */
                    !t.id.startsWith("top-estudo-") &&
                    typeof t.title === "string" &&
                    t.title.trim() !== "",
                )
                .map((t) => ({
                  id: t.id,
                  title: t.title.trim().slice(0, 90),
                  body: text(t.body, 600),
                  subjects: Array.isArray(t.subjects)
                    ? [
                        ...new Set(
                          t.subjects
                            .filter(
                              (subject): subject is string =>
                                typeof subject === "string" &&
                                subject.trim() !== "",
                            )
                            .map((subject) => subject.trim().slice(0, 30)),
                        ),
                      ].slice(0, 4)
                    : undefined,
                  image:
                    typeof t.image === "string" && t.image.startsWith("data:image/")
                      ? t.image.slice(0, 400000)
                      : null,
                  authorId: typeof t.authorId === "string" ? t.authorId : "me",
                  whenLabel: text(t.whenLabel, 30) || "antes",
                  likes: likes(t.likes),
                  likedByMe: t.likedByMe === true ? true : undefined,
                  comments: Array.isArray(t.comments)
                    ? t.comments
                        .filter(
                          (comment): comment is CommunityComment =>
                            !!comment &&
                            typeof comment.id === "string" &&
                            typeof comment.text === "string" &&
                            (comment.text.trim() !== "" ||
                              (typeof comment.image === "string" &&
                                comment.image.startsWith("data:image/"))),
                        )
                        .map((comment) => ({
                          id: comment.id,
                          authorId:
                            typeof comment.authorId === "string" ? comment.authorId : "me",
                          text: comment.text.trim().slice(0, 600),
                          image:
                            typeof comment.image === "string" &&
                            comment.image.startsWith("data:image/")
                              ? comment.image.slice(0, 400000)
                              : null,
                          whenLabel: text(comment.whenLabel, 30) || "antes",
                          likes: likes(comment.likes),
                          likedByMe: comment.likedByMe === true ? true : undefined,
                        }))
                    : [],
                }))
            : [];
          const poll: CommunityPoll | null =
            c.poll &&
            typeof c.poll === "object" &&
            typeof c.poll.question === "string" &&
            c.poll.question.trim() &&
            Array.isArray(c.poll.options) &&
            c.poll.options.length >= 2
              ? {
                  id: typeof c.poll.id === "string" ? c.poll.id : `enq-${c.id}`,
                  question: c.poll.question.trim().slice(0, 120),
                  authorId: typeof c.poll.authorId === "string" ? c.poll.authorId : "me",
                  options: c.poll.options
                    .filter(
                      (o): o is { id: string; label: string; votes: number } =>
                        !!o && typeof o.id === "string" && typeof o.label === "string" && o.label.trim() !== "",
                    )
                    .slice(0, 4)
                    .map((o) => ({
                      id: o.id,
                      label: o.label.trim().slice(0, 60),
                      votes: likes(o.votes),
                    })),
                  myVote: typeof c.poll.myVote === "string" ? c.poll.myVote : null,
                }
              : null;
          list.push({
            id: c.id,
            name: c.name.trim().slice(0, 60),
            description: text(c.description, 220),
            category: text(c.category, 30) || "Interesses",
            icon: iconKeys.includes(c.icon) ? c.icon : "meditate",
            color:
              typeof c.color === "string" && /^#[0-9a-fA-F]{6}$/.test(c.color)
                ? c.color
                : "#00c9a7",
            image:
              typeof c.image === "string" && c.image.startsWith("data:image/")
                ? c.image.slice(0, 400000)
                : null,
            ownerId: typeof c.ownerId === "string" ? c.ownerId : "me",
            labels: sanitizeLabels(c.labels),
            memberIds,
            topics,
            poll: poll && poll.options.length >= 2 ? poll : null,
          });
        }
        return list;
      })(),
      communityCategories: (() => {
        const saved = Array.isArray(parsed.communityCategories)
          ? parsed.communityCategories.filter(
              (t): t is string => typeof t === "string" && t.trim().length > 0,
            )
          : [];
        const merged = [...saved];
        for (const t of DEFAULT_COMMUNITY_CATEGORIES) {
          if (!merged.some((item) => item.toLowerCase() === t.toLowerCase())) merged.push(t);
        }
        return merged;
      })(),
      forumSubjects: (() => {
        const saved = Array.isArray(parsed.forumSubjects)
          ? parsed.forumSubjects.filter(
              (t): t is string => typeof t === "string" && t.trim().length > 0,
            )
          : [];
        /* ordem fácil de bater o olho: assuntos de sempre, os que
           a pessoa criou e o "Outros" genérico fechando a lista */
        const customs = saved.filter(
          (t) =>
            !DEFAULT_FORUM_SUBJECTS.some(
              (d) => d.toLowerCase() === t.trim().toLowerCase(),
            ),
        );
        return [
          ...DEFAULT_FORUM_SUBJECTS.filter((d) => d !== "Outros"),
          ...[...new Set(customs.map((t) => t.trim().slice(0, 30)))],
          "Outros",
        ];
      })(),
      marketplaceListings: (() => {
        if (!Array.isArray(parsed.marketplaceListings)) return [];
        /* "item" era o nome antigo do produto: vira "produto" na
           leitura, sem perder anúncio já salvo */
        const kinds: string[] = ["servico", "produto", "item", "empresa", "outros"];
        const listings: MarketplaceListing[] = parsed.marketplaceListings
          .filter(
            (item) =>
              !!item &&
              typeof item.id === "string" &&
              kinds.includes(item.kind as string) &&
              typeof item.title === "string" &&
              item.title.trim() !== "" &&
              typeof item.sellerId === "string",
          )
          .map((item) => ({
            id: item.id,
            kind: (item.kind as string) === "item" ? ("produto" as MarketplaceKind) : item.kind,
            title: item.title.trim().slice(0, 80),
            description: typeof item.description === "string" ? item.description.slice(0, 320) : "",
            priceLabel: typeof item.priceLabel === "string" ? item.priceLabel.slice(0, 30) : "",
            category: typeof item.category === "string" && item.category.trim() ? item.category.slice(0, 30) : "Bem-estar",
            sellerId: item.sellerId,
            sellerName: typeof item.sellerName === "string" ? item.sellerName.slice(0, 60) : undefined,
            example: item.example === true,
            labels: sanitizeLabels(item.labels),
          }));
        /* uma vez só: quem já tinha os anúncios de exemplo ganha
           também o de "Outros", para ver a cor genérica no cartão;
           quem apagou os exemplos não recebe nada de volta */
        if (
          parsed.categoryTagsSeeded !== true &&
          listings.some((item) => item.example) &&
          !listings.some((item) => item.id === "mk-outros-exemplo")
        ) {
          const outros = seedMarketplaceListings().find(
            (item) => item.id === "mk-outros-exemplo",
          );
          if (outros) listings.push(outros);
        }
        return listings;
      })(),
      marketplaceCategories: (() => {
        const saved = Array.isArray(parsed.marketplaceCategories)
          ? parsed.marketplaceCategories.filter(
              (t): t is string => typeof t === "string" && t.trim().length > 0,
            )
          : [];
        const merged = [...saved];
        for (const t of DEFAULT_MARKETPLACE_CATEGORIES) {
          if (!merged.some((item) => item.toLowerCase() === t.toLowerCase())) merged.push(t);
        }
        return merged;
      })(),
      marketplaceInterested: Array.isArray(parsed.marketplaceInterested)
        ? parsed.marketplaceInterested.filter((k): k is string => typeof k === "string")
        : [],
      marketplaceCompanyInterest: parsed.marketplaceCompanyInterest === true,
      affiliateJoined: parsed.affiliateJoined === true,
      complimentAwarded: Array.isArray(parsed.complimentAwarded)
        ? parsed.complimentAwarded.filter(
            (key): key is string => typeof key === "string",
          )
        : [...DEFAULT_STATE.complimentAwarded],
      myComplimentsReceived: (() => {
        const raw = parsed.myComplimentsReceived;
        if (!raw || typeof raw !== "object") return { ...DEFAULT_STATE.myComplimentsReceived };
        const clean: Record<string, number> = {};
        for (const type of COMPLIMENT_TYPES) {
          const value = raw[type.key];
          if (typeof value === "number" && Number.isFinite(value) && value > 0) {
            clean[type.key] = Math.floor(value);
          }
        }
        return clean;
      })(),
      invitedFriends:
        typeof parsed.invitedFriends === "number" && Number.isFinite(parsed.invitedFriends)
          ? Math.max(0, Math.floor(parsed.invitedFriends))
          : 0,
      cheersGivenTotal:
        typeof parsed.cheersGivenTotal === "number" && Number.isFinite(parsed.cheersGivenTotal)
          ? Math.max(0, Math.floor(parsed.cheersGivenTotal))
          : DEFAULT_STATE.cheersGivenTotal,
      goalStepsAwarded: Array.isArray(parsed.goalStepsAwarded)
        ? parsed.goalStepsAwarded.filter((k): k is string => typeof k === "string")
        : [],
      myTestimonials: Array.isArray(parsed.myTestimonials)
        ? parsed.myTestimonials
            .filter(
              (t): t is Testimonial =>
                !!t &&
                typeof t.id === "string" &&
                typeof t.authorId === "string" &&
                typeof t.text === "string" &&
                t.text.trim() !== "",
            )
            .map((t) => ({
              id: t.id,
              authorId: t.authorId,
              text: t.text.trim().slice(0, 400),
              whenLabel: typeof t.whenLabel === "string" ? t.whenLabel : "antes",
            }))
        : DEFAULT_STATE.myTestimonials.map((t) => ({ ...t })),
      freeUnlocksOpened: Array.isArray(parsed.freeUnlocksOpened)
        ? FREE_UNLOCKS.map((u) => u.id).filter((id) =>
            (parsed.freeUnlocksOpened as string[]).includes(id),
          )
        : [],
      doublePointsUntil:
        typeof parsed.doublePointsUntil === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(parsed.doublePointsUntil)
          ? parsed.doublePointsUntil
          : null,
      surpriseChestOpened: parsed.surpriseChestOpened === true,
      settings: {
        ...DEFAULT_STATE.settings,
        ...parsed.settings,
        appMode: parsed.settings?.appMode === "completo" ? "completo" : "simples",
        homeCards: orderedPanels.homeCards,
        homeCardLayout: orderedPanels.homeCardLayout,
        homeCardSizes: orderedPanels.homeCardSizes,
        homeCardsExpanded: finalExpanded,
        homePinnedPanel: pinnedPanel,
        /* versão 5: o cartão de Afiliados voltou para a Hoje e os
           atalhos viraram seis em grade de três colunas, sem
           Afiliados repetido — quem vinha da versão anterior
           recebe os seis novos; depois disso, a personalização
           da pessoa fica como ela deixar */
        homeShortcuts:
          (parsed.homeLayoutVersion ?? 0) < 5
            ? [...DEFAULT_HOME_SHORTCUTS]
            : sanitizeHomeShortcuts(parsed.settings?.homeShortcuts),
        homeFooterShortcuts: sanitizeHomeFooterShortcuts(
          parsed.settings?.homeFooterShortcuts,
        ),
        quickAddOptions: sanitizeQuickAddOptions(parsed.settings?.quickAddOptions),
        toolBlockOrder: sanitizeToolBlockOrders(parsed.settings?.toolBlockOrder),
        /* menu inferior anterior não volta mais (20/12/2026,
           à noite): salvamento antigo com "classico" abre no
           menu atual, única opção */
        bottomMenuStyle: "camadas",
        appearance: sanitizeAppearance(parsed.settings?.appearance),
        /* salvamento antigo sem o campo abre no modo normal
           (21/12/2026: ensina no normal, a pessoa escolhe o
           minimalista depois); só o ligado salvo de propósito
           abre no minimalista */
        minimalistLayout: sanitizeMinimalistLayout(
          parsed.settings?.minimalistLayout,
        ),
        displayName:
          typeof parsed.settings?.displayName === "string"
            ? parsed.settings.displayName.slice(0, 40)
            : "",
        /* aplicativo real: sem pessoas simuladas (item 11) */
        liveSimulation: false,
        reviewReminder: parsed.settings?.reviewReminder !== false,
        reviewReminderTime:
          typeof parsed.settings?.reviewReminderTime === "string" &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(parsed.settings.reviewReminderTime)
            ? parsed.settings.reviewReminderTime
            : "19:30",
      },
    };
    /* etiqueta em uso num item mas fora da lista (backup antigo,
       por exemplo) entra no fim da lista: dá para ver, renomear e
       excluir em Personalizar, em vez de ficar fantasma. Excluir
       em Personalizar tira dos itens junto, então não volta. */
    const inList = new Set(state.labels.map((l) => l.toLowerCase()));
    for (const used of Object.keys(labelUsageCounts(state))) {
      if (!inList.has(used.toLowerCase())) {
        inList.add(used.toLowerCase());
        state.labels = [...state.labels, used];
      }
    }
    return state;
  } catch {
    return DEFAULT_STATE;
  }
}

