/* Assistente pessoal → resposta direta sobre os dados da pessoa (tarefas, finanças, hábitos, metas) sem precisar de IA, com ponte para a área certa. Submódulo extraído de assistente-logica.ts em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { isAssistantCobrarAsk, isAssistantWeekSummaryAsk } from "./assistente";
import type { AssistantActionKind, AssistantBlock, AssistantQuestion } from "./assistente-tipos";
import { activityDateShort, activityDetail, activitySummaries, physicalActivityTypeForHabit } from "./atividades-regras";
import { activeChallenges, challengeProgress, myChallengeWins } from "./desafios-regras";
import { freeUnlockOpened, isSimpleMode, type SimState } from "./estado";
import { budgetStatuses, financeTotals, monthSummary, recurringDueText, simulationReferenceDate, upcomingRecurring } from "./financas-regras";
import { focusDayStats, focusMonthStats } from "./foco";
import { formatBrazilianReal, formatKm, formatSignedBrazilianReal, sessionCountLabel, simulationDateLabel } from "./formatacao";
import { LEVELS, levelInfo } from "./gamificacao";
import { DIVISIONS, POINTS, WEEKLY_MISSIONS, divisionIndexFor } from "./moedas";
import { normalizeVoice } from "./navegacao-e-voz";
import { COMPLIMENT_TYPES } from "./pessoas-reconhecimento";
import { compareByFatal, fatalLabel, formatTimeLabel, type BoardCard } from "./quadros-regras";
import { marcoSelos } from "./ranking";
import { reviewDateLabel } from "./revisao-regras";
import { BADGE_TIERS, myBadges } from "./selos";
import { assistantOpener, assistantPerformBlocks, assistantSummaryBlocks, assistantWeekBlocks, type AssistantReply } from "./assistente-abertura-resumo";

export function assistantAnswer(state: SimState, raw: string): AssistantReply | null {
  const text = normalizeVoice(raw);
  const isQuestion =
    raw.includes("?") ||
    /^(como|quanto|quantos|quantas|qual|quais|quando|onde|o que|me mostra|me conta|resumo)/.test(
      text.trim(),
    ) ||
    /\b(resumo|como estou|como ta|como esta meu dia|o que faco|sugestao|proximo passo)\b/.test(text);
  if (!isQuestion) return null;

  if (isAssistantWeekSummaryAsk(text)) {
    const week = assistantWeekBlocks(state);
    return { text: week.text, structured: true, blocks: week.blocks };
  }
  if (isAssistantCobrarAsk(text)) {
    const opener = assistantOpener(state);
    return { text: opener.text, structured: true, blocks: opener.blocks };
  }
  if (/\b(performar|performance|desempenho|render mais|melhorar meu dia)\b/.test(text)) {
    const perform = assistantPerformBlocks(state);
    return { text: perform.text, structured: true, blocks: perform.blocks };
  }
  /* Modo Simples: pergunta sobre área do Completo explica onde
     ela mora, sem fingir que está aberta aqui */
  if (isSimpleMode(state)) {
    const completeOnly: { pattern: RegExp; what: string }[] = [
      { pattern: /\bdesafios?\b/, what: "Os Desafios" },
      { pattern: /\b(jogos?|quiz|duelo)\b/, what: "Os Jogos" },
      { pattern: /\bretrospectiva\b/, what: "A retrospectiva do mês" },
      ...(freeUnlockOpened(state, "atividades")
        ? []
        : [{ pattern: /\b(corrida|atividade|atividades|strava|treino|bicicleta|musculacao|km)\b/, what: "As Atividades" }]),
      ...(freeUnlockOpened(state, "foco")
        ? []
        : [{ pattern: /\bfoco do dia\b/, what: "O Foco do dia" }]),
      { pattern: /\b(foco|concentra)\b/, what: "O Foco rápido" },
      ...(freeUnlockOpened(state, "revisao")
        ? []
        : [{ pattern: /\b(revisao|energia|humor|diario)\b/, what: "A revisão do dia" }]),
      { pattern: /\b(selos?|medalhas?)\b/, what: "Os selos" },
      { pattern: /\b(marketplace|anuncios?)\b/, what: "O Marketplace" },
      { pattern: /\b(afiliados?|indicacoes|comissao)\b/, what: "O programa de afiliados" },
      { pattern: /\b(liga|ranking|divisao|passe|competicao)\b/, what: "O Ranking" },
      ...(freeUnlockOpened(state, "baus")
        ? [{ pattern: /\b(planta|missao|missoes)\b/, what: "A planta e as missões" }]
        : [{ pattern: /\b(planta|missao|missoes|bau|baus|pontos|nivel)\b/, what: "A planta, as missões, os baús e os pontos" }]),
      { pattern: /\b(quadros?|kanban)\b/, what: "Os Quadros" },
      { pattern: /\betiquetas?\b/, what: "A área de etiquetas" },
      ...(freeUnlockOpened(state, "vida")
        ? []
        : [{ pattern: /\b(vida em semanas|vida em quadrinhos)\b/, what: "Sua Vida em Semanas" }]),
    ];
    const hit = completeOnly.find((item) => item.pattern.test(text));
    if (hit) {
      return {
        text: `${hit.what} fica no Modo Completo, junto de bônus e descontos.${["O Foco do dia", "As Atividades", "A revisão do dia", "Sua Vida em Semanas"].includes(hit.what) ? " No gratuito, libera num baú embaixo na Hoje: em cada baú você escolhe entre os módulos que ainda faltam o que faz mais sentido para você, e o que sobrar fica para os próximos." : hit.what.includes("baús") ? " No gratuito, os baús ficam embaixo na Hoje: subir de estágio rende um baú e você escolhe entre os módulos que faltam." : ""} No Simples, que é gratuito, fica a Hoje com Dia de hoje maior e selecionado e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado, tocar abre a prévia interativa (card inicial igual ao do Completo no compatível — ranking bloqueado com cadeado, broto de verdade no estágio real e Sua Vida em Semanas bloqueada até o baú abrir, iconezinho dela na frente do nome completo, cadeado no fim do nome, escrito Bloqueado logo depois do cadeado e tracinhos nas cores das épocas da vida apagados com transparência, sem preenchimento —, hábitos, tarefas, atalhos e os baús abaixo deles), Vitórias, Fórum, Hábitos, Tarefas, Metas e Finanças${freeUnlockOpened(state, "foco") ? ", mais o Foco do dia do baú" : ""}${freeUnlockOpened(state, "atividades") ? ", Atividades do baú" : ""}${freeUnlockOpened(state, "revisao") ? ", a Revisão do dia do baú" : ""}${freeUnlockOpened(state, "vida") ? " e Sua Vida em Semanas, também do baú" : ""}. Para ver o Completo, toque em Completo no botão no topo de tudo — nesta simulação é prévia, sem cobrança, e seu progresso continua guardado.`,
      };
    }
  }
  if (/\b(resumo|como estou|como ta|como esta meu dia|meu dia)\b/.test(text)) {
    const summary = assistantSummaryBlocks(state);
    return { text: summary.text, structured: true, blocks: summary.blocks };
  }
  if (/\b(o que faco|sugestao|proximo passo|por onde comeco|o que fazer|passo (mais )?leve)\b/.test(text)) {
    const perform = assistantPerformBlocks(state);
    return { text: perform.text, structured: true, blocks: perform.blocks };
  }
  if (/\bdesafios?\b/.test(text)) {
    const active = activeChallenges(state);
    if (active.length === 0) {
      return {
        text: "Nenhum desafio rolando agora. Em Juntos → Desafios dá para criar por tempo e atividade — relâmpago de hoje, fim de semana, semana inteira ou 21 dias de corrida, foco, tarefas e mais — ou o combinado de cada um com a turma. Quem cumpre a sua ganha o bônus, sem competir com ninguém.",
        targetTab: "juntos",
        targetJuntosPart: "desafios",
      };
    }
    const parts = active.map((challenge) => {
      const mine = challenge.participants.find((p) => p.id === "me");
      const progress = mine ? challengeProgress(state, mine, challenge) : null;
      const doneNames = challenge.participants
        .filter((p) => challengeProgress(state, p, challenge).completed)
        .map((p) =>
          p.id === "me"
            ? "você"
            : (state.friends.find((f) => f.id === p.id)?.name.split(" ")[0] ?? "um amigo"),
        );
      return `“${challenge.title}”: ${
        progress
          ? progress.completed
            ? mine?.rewarded
              ? "você já cumpriu sua meta e resgatou o bônus"
              : `você cumpriu sua meta — resgate os +${challenge.bonus} pontos em Juntos → Desafios`
            : `você está em ${Math.min(progress.done, progress.target)} de ${progress.target} na sua meta`
          : "rolando com a turma"
      }${doneNames.length > 0 ? `; já cumpriram: ${doneNames.join(", ")}` : ""}.`;
    });
    return { text: parts.join(" "), targetTab: "juntos", targetJuntosPart: "desafios" };
  }
  if (/\bretrospectiva\b/.test(text)) {
    const plant = levelInfo(state.points);
    const summary = activitySummaries(state.activities, state.simDate);
    const monthName = simulationReferenceDate(state.simDate).toLocaleDateString("pt-BR", { month: "long" });
    return {
      text: `Sua retrospectiva de ${monthName} está na área Eu: planta ${plant.level.name}, ${state.monthPoints} pontos no mês, ${state.streak} dias seguidos, ${summary.month.count} ${summary.month.count === 1 ? "atividade" : "atividades"}${summary.month.distanceKm > 0 ? ` (${formatKm(summary.month.distanceKm)})` : ""} e ${myChallengeWins(state)} ${myChallengeWins(state) === 1 ? "desafio cumprido" : "desafios cumpridos"}. Dá para compartilhar no Juntos ou copiar o texto — finanças nunca entram nela.`,
      structured: true,
      targetTab: "eu",
    };
  }
  if (/\b(saldo|gastos?|gastei|financas?|dinheiro|recorrentes?|aluguel|contas?|meta de gasto|limite)\b/.test(text)) {
    const totals = financeTotals(state.finances, state.simDate);
    const nextRecurring = upcomingRecurring(state.finances, state.simDate, 7)[0];
    const summary = monthSummary(state.finances, state.simDate);
    const budgets = budgetStatuses(state.financeBudgets, state.finances, state.simDate);
    const over = budgets.filter((b) => b.state === "passou");
    const near = budgets.filter((b) => b.state === "perto");
    const budgetText =
      over.length > 0
        ? ` Atenção: passou da meta de gasto em ${over.map((b) => `${b.category} (${formatBrazilianReal(-b.remaining)} acima)`).join(", ")}.`
        : near.length > 0
          ? ` Perto do limite em ${near.map((b) => `${b.category} (faltam ${formatBrazilianReal(b.remaining)})`).join(", ")}.`
          : budgets.length > 0
            ? " Suas metas de gasto estão dentro do limite."
            : "";
    return {
      text: "Suas finanças em blocos:",
      structured: true,
      blocks: [
        {
          tone: "financas",
          title: "Saldo e hoje",
          items: [
            `Saldo total ${formatBrazilianReal(totals.saldoAtual)}`,
            `Gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}`,
          ],
          actions: [
            { label: "Abrir Finanças", target: { tab: "ferramentas", tool: "financas" } },
          ],
        },
        {
          tone: "info",
          title: totals.monthLabel,
          items: [
            `Entrou ${formatBrazilianReal(totals.entradasMes)} · saiu ${formatBrazilianReal(totals.saidasMes)}`,
            `Resultado ${formatSignedBrazilianReal(totals.resultadoMes)}`,
            ...(summary.topCategory
              ? [`Maior gasto: ${summary.topCategory.category} (${formatBrazilianReal(summary.topCategory.total)})`]
              : []),
          ],
        },
        ...(budgetText.trim() || nextRecurring
          ? [
              {
                tone: over.length > 0 ? ("urgente" as const) : ("atencao" as const),
                title: "Atenção",
                text: [budgetText.trim(), nextRecurring ? recurringDueText(nextRecurring) : ""]
                  .filter(Boolean)
                  .join(" "),
              },
            ]
          : []),
      ],
      targetTab: "ferramentas",
      targetTool: "financas",
    };
  }
  if (/\b(tarefas?|urgentes?|agenda|compromissos?|prazos?|fatal)\b/.test(text)) {
    const cards = state.boards.flatMap((b) =>
      b.cards.map((c) => ({ board: b, card: c })),
    );
    const urgent = cards
      .filter(({ card }) => card.quadrant === "fazer" && card.col !== "done")
      .sort((a, b) => compareByFatal(a.card, b.card));
    const today = cards.filter(
      ({ card }) => card.quadrant && card.dueToday && card.col !== "done",
    );
    const nextAppointment = cards
      .map(({ card }) => card)
      .filter(
        (c) => c.scheduledDate && c.scheduledDate >= state.simDate && c.col !== "done",
      )
      .sort((a, b) =>
        `${a.scheduledDate ?? ""} ${a.scheduledTime ?? "99:99"}`.localeCompare(
          `${b.scheduledDate ?? ""} ${b.scheduledTime ?? "99:99"}`,
        ),
      )[0];
    const nearestFatal = cards
      .map(({ card }) => card)
      .filter((c) => c.fatalDeadline && c.col !== "done")
      .sort(compareByFatal)[0];
    const taskBlocks: AssistantBlock[] = [];
    if (urgent.length > 0) {
      taskBlocks.push({
        tone: "urgente",
        title: `Urgente e importante · ${urgent.length}`,
        items: urgent.map(
          ({ card }) =>
            `${card.title}${fatalLabel(card, state.simDate) ? ` · ${fatalLabel(card, state.simDate)}` : ""}`,
        ),
        actions: [
          { label: "O que faço agora?", command: "O que faço agora?" },
          { label: "Abrir as tarefas", target: { tab: "ferramentas", tool: "tarefas" } },
        ],
      });
    }
    if (today.length > 0) {
      taskBlocks.push({
        tone: "atencao",
        title: `Para hoje · ${today.length}`,
        items: today.map(({ card }) => card.title),
      });
    }
    if (nearestFatal && nearestFatal.quadrant !== "fazer") {
      taskBlocks.push({
        tone: "urgente",
        title: "Prazo fatal mais perto",
        text: `${nearestFatal.title} · ${fatalLabel(nearestFatal, state.simDate)}`,
      });
    }
    if (nextAppointment) {
      const time = formatTimeLabel(nextAppointment.scheduledTime);
      taskBlocks.push({
        tone: "info",
        title: "Próximo compromisso",
        text: `${nextAppointment.title} · ${nextAppointment.scheduledDate === state.simDate ? "hoje" : nextAppointment.scheduledDate ? simulationDateLabel(nextAppointment.scheduledDate) : ""}${time ? ` às ${time}` : ""}`,
      });
    }
    if (taskBlocks.length === 0) {
      taskBlocks.push({
        tone: "ok",
        title: "Tarefas",
        text: "Nenhuma urgente aberta e nada para hoje. Respira.",
      });
    }
    return {
      text:
        urgent.length > 0
          ? `Tem ${urgent.length} ${urgent.length === 1 ? "tarefa urgente" : "tarefas urgentes"} aberta${urgent.length === 1 ? "" : "s"}:`
          : "Suas tarefas em blocos:",
      structured: true,
      blocks: taskBlocks,
      targetTab: "ferramentas",
      targetTool: "tarefas",
    };
  }
  if (/\b(corridas?|atividades?|strava|treinos?|bicicleta|musculacao|km)\b/.test(text)) {
    const summary = activitySummaries(state.activities, state.simDate);
    const latest = [...state.activities].sort((a, b) =>
      b.date.localeCompare(a.date),
    )[0];
    const linked = state.habits
      .map((h) => ({ habit: h, type: physicalActivityTypeForHabit(h) }))
      .filter((item) => item.type !== null);
    return {
      text: `Esta semana: ${summary.week.count} ${summary.week.count === 1 ? "atividade" : "atividades"}${summary.week.distanceKm > 0 ? `, ${formatKm(summary.week.distanceKm)}` : ""}. No mês: ${summary.month.count}${summary.month.distanceKm > 0 ? `, ${formatKm(summary.month.distanceKm)}` : ""}. ${state.stravaConnected ? "Strava conectado." : "Strava desconectado — dá para lançar manual."}${latest ? ` Última: “${latest.title}” (${activityDateShort(latest.date)}${activityDetail(latest) ? `, ${activityDetail(latest)}` : ""}).` : ""}${linked.length > 0 ? ` Metas ligadas: ${linked.map(({ habit }) => `${habit.name} ${habit.weekDone}/${habit.weekTarget}`).join(", ")}.` : ""}`,
      structured: true,
      targetTab: "ferramentas",
      targetTool: "atividades",
    };
  }
  if (/\b(metas?|corrente|habitos?|planta|pontos?|nivel|missoes|missao)\b/.test(text)) {
    const done = state.habits.filter((h) => h.doneToday).length;
    const plant = levelInfo(state.points);
    const closest = WEEKLY_MISSIONS.filter(
      (m) => !state.missions.claimed.includes(m.id),
    )
      .map((m) => ({
        mission: m,
        progress: Math.min(m.target, state.missions.progress[m.id] ?? 0),
      }))
      .sort(
        (a, b) => b.progress / b.mission.target - a.progress / a.mission.target,
      )[0];
    return {
      text: isSimpleMode(state)
        ? `Você está com ${state.streak} dias seguidos. Meta do dia: ${Math.min(done, state.goalTarget)} de ${state.goalTarget} hábitos${done > state.goalTarget ? `, mais ${done - state.goalTarget} além do combinado` : ""}${state.todayClosed ? " — batida, hoje garantido" : ""}.`
        : `Corrente em ${state.streak} dias. Meta do dia: ${Math.min(done, state.goalTarget)} de ${state.goalTarget} hábitos${done > state.goalTarget ? `, mais ${done - state.goalTarget} de bônus` : ""}${state.todayClosed ? " — batida, hoje garantido" : ""}. Planta ${plant.level.name}, ${state.points} pontos${plant.next ? `, faltam ${plant.missing} para ${plant.next.name}` : ""}.${closest ? ` Missão mais perto: “${closest.mission.title}” (${closest.progress} de ${closest.mission.target}).` : " Missões da semana fechadas."}`,
      structured: true,
      targetTab: "hoje",
    };
  }
  if (/\b(foco|concentra)\b/.test(text)) {
    const today = focusDayStats(state.focusSessions, state.simDate);
    const month = focusMonthStats(state.focusSessions, simulationReferenceDate(state.simDate));
    return {
      text: `Foco hoje: ${sessionCountLabel(today.count)}, ${today.minutes} min. Neste mês: ${sessionCountLabel(month.count)}, ${month.minutes} min. Quer começar uma sessão? Diz “inicia foco de 25 minutos”.`,
      structured: true,
      targetTab: "ferramentas",
      targetTool: "foco",
    };
  }
  if (/\b(revisao|energia|humor|diario)\b/.test(text)) {
    const review = state.reviews.find((r) => r.date === state.simDate);
    const last = state.reviews.find((r) => r.date < state.simDate);
    return {
      text: review
        ? `Revisão de hoje feita: energia ${review.energy}, humor ${review.mood}, consegui fazer o que planejei ${review.planned} de 5.${review.nextStep.trim() ? ` Próximo passo que você escreveu: “${review.nextStep.trim()}”.` : ""}`
        : `Revisão de hoje ainda não feita.${last ? ` A última (${reviewDateLabel(last.date, state.simDate).toLowerCase()}): energia ${last.energy}, humor ${last.mood}, consegui fazer o que planejei ${last.planned}.` : ""} Quando fechar o dia, dois minutinhos bastam.`,
      structured: true,
      targetTab: "ferramentas",
      targetTool: "revisao",
    };
  }
  if (/\b(selos?|medalhas?)\b/.test(text)) {
    const badges = myBadges(state);
    const earned = badges.filter((b) => b.tier > 0);
    const locked = badges.filter((b) => b.locked);
    const nextUnlock =
      locked.length > 0
        ? LEVELS[Math.min(...locked.map((b) => b.unlockLevel))]
        : null;
    const closest = badges
      .filter((b) => !b.locked && b.nextThreshold !== null)
      .sort((a, b) => a.missing - b.missing)[0];
    return {
      text: `Você tem ${earned.length} de ${badges.length} selos de incentivar, fazer e comunidade${earned.length > 0 ? `: ${earned.map((b) => `${b.label} ${BADGE_TIERS[b.tier].label}`).join(", ")}` : ""}, mais ${marcoSelos(state).filter((m) => m.progress >= m.target).length} de ${marcoSelos(state).length} selos de marco — tudo na área única de selos. ${locked.length} ainda estão bloqueados pela planta${nextUnlock ? ` — os próximos abrem ao virar ${nextUnlock.name}` : ""}.${closest ? ` O mais perto agora: “${closest.label}” — falta${closest.missing === 1 ? "" : "m"} ${closest.missing} ${closest.missing === 1 ? closest.unit.replace(/s\b/g, "") : closest.unit} para ${BADGE_TIERS[closest.tier + 1]?.label ?? "o próximo nível"}.` : ""}`,
      structured: true,
      targetArea: "badges",
    };
  }
  if (/\b(elogios?|depoimentos?|perfil)\b/.test(text)) {
    const total = COMPLIMENT_TYPES.reduce(
      (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
      0,
    );
    return {
      text: `No seu perfil público: ${total} ${total === 1 ? "elogio recebido" : "elogios recebidos"} (${COMPLIMENT_TYPES.map((type) => `${type.label} ${state.myComplimentsReceived[type.key] ?? 0}`).join(", ")}) e ${state.myTestimonials.length} ${state.myTestimonials.length === 1 ? "depoimento" : "depoimentos"}. Finanças, metas e hábitos nunca aparecem lá — só ${isSimpleMode(state) ? "chama, elogios e depoimentos" : "ranking, planta, selos e elogios"}.`,
      structured: true,
      targetProfile: true,
    };
  }
  if (/\b(marketplace|anuncios?|comprar|vender)\b/.test(text)) {
    const mine = state.marketplaceListings.filter((item) => item.sellerId === "me");
    return {
      text: `O Marketplace mora na Praça, ao lado das Comunidades — conversa é no fórum, venda é lá. São ${state.marketplaceListings.length} anúncios na prévia: serviços, produtos e outros entre as pessoas e ofertas de empresas parceiras${mine.length > 0 ? `, incluindo ${mine.length} ${mine.length === 1 ? "anúncio seu" : "anúncios seus"}` : ""}. Dá para anunciar um serviço, um produto ou outra oferta por lá mesmo — cada tipo com sua cor no cartão.`,
      structured: true,
      targetTab: "comunidades",
      targetComunidadesPart: "marketplace",
    };
  }
  if (/\b(afiliados?|indicacoes|comissao)\b/.test(text)) {
    return {
      text: state.affiliateJoined
        ? "Você já entrou no programa de afiliados — ele mora no Eu, na aba Geral (e também em Ferramentas), e abre daqui mesmo: 40% na sua indicação direta, 10% no segundo nível e 5% no terceiro — Exemplo: 10 pessoas pagando R$ 30/mês rendem R$ 120/mês só no 1º nível, e os outros níveis somam conforme a rede cresce. Seu código de convite fica lá, pronto para copiar."
        : "O programa de afiliados mora no Eu, na aba Geral (e também em Ferramentas), e abre daqui mesmo: você indica pessoas e ganha 40% na indicação direta, 10% no segundo nível e 5% no terceiro — Exemplo: 10 pessoas pagando R$ 30/mês rendem R$ 120/mês só no 1º nível. Os percentuais ainda são uma sugestão, até o lançamento.",
      structured: true,
      targetTab: "eu",
      targetAfiliados: true,
    };
  }
  if (/\b(comunidades?|topicos?|forum)\b/.test(text)) {
    const mine = state.communities.filter((c) => c.memberIds.includes("me"));
    const topics = mine.reduce((n, c) => n + c.topics.length, 0);
    return {
      text: `Você participa de ${mine.length} ${mine.length === 1 ? "comunidade" : "comunidades"}${mine.length > 0 ? ` (${mine.map((c) => c.name).join(", ")})` : ""}, com ${topics} tópicos para acompanhar. No total são ${state.communities.length} comunidades para descobrir.`,
      structured: true,
      targetTab: "comunidades",
      targetComunidadesPart: "forum",
    };
  }
  if (/\b(liga|ranking|divisao|passe|competicao)\b/.test(text)) {
    const division = DIVISIONS[divisionIndexFor(state.monthPoints ?? 0)];
    const nextDivision = DIVISIONS[divisionIndexFor(state.monthPoints ?? 0) + 1];
    return {
      text: state.settings.competition
        ? `Na temporada do mês você está na divisão ${division?.name ?? "Bronze"}, com ${state.monthPoints} pontos no mês${nextDivision ? ` — faltam ${nextDivision.points - (state.monthPoints ?? 0)} para ${nextDivision.name}` : ""}. Nesta semana: ${state.weekPoints} pontos. O passe conta só pontos de ação: ${state.passPoints ?? state.monthPoints} no mês.`
        : `Você saiu da competição do ranking — sua planta continua crescendo no seu ritmo, com ${state.points} pontos. Dá para voltar quando quiser, no Ranking ou nos ajustes da área Eu.`,
      structured: true,
      targetArea: "ranking",
    };
  }
  if (/\b(amigo|incentiv|pessoa)\b/.test(text)) {
    const pending = state.friends.filter(
      (f) => f.doneToday !== false && !f.cheered,
    );
    return {
      text:
        pending.length > 0
          ? isSimpleMode(state)
            ? `Quem já fez hoje e ainda não recebeu seu incentivo: ${pending.map((f) => f.name).join(", ")}. Um toque cada, direto nas Vitórias.`
            : `Quem já fez hoje e ainda não recebeu seu incentivo: ${pending.map((f) => f.name).join(", ")}. Um toque cada, +${POINTS.cheer} pontos por incentivo.`
          : "Você já incentivou todo mundo que fez hoje. Corrente de todo mundo mantida.",
      structured: true,
      targetTab: "juntos",
    };
  }
  return {
    text: isSimpleMode(state)
      ? "Eu faço três coisas por você, sem você navegar: cobro com contexto (toca em “O que falta hoje?”), lanço falando ou escrevendo aqui (“gastei 50 no mercado”, “cria tarefa pra amanhã”) e resumo sua semana em uma frase. Também respondo sobre hábitos, metas, tarefas e finanças. Por onde começamos?"
      : "Eu faço três coisas por você, sem você navegar: cobro com contexto (toca em “O que falta hoje?”), lanço falando ou escrevendo aqui (“gastei 50 no mercado”, “cria tarefa pra amanhã”, “já corri”) e resumo sua semana em uma frase. Também respondo sobre metas, tarefas, finanças, atividades, foco e revisão. Por onde começamos?",
  };
}

/* Aviso ocasional do assistente pessoal: mora na central do assistente pessoal.
   No máximo um por vez e um por tipo — dispensou um tipo, ele não
   volta hoje, mas outro tipo pode aparecer. Tarefa urgente e
   importante nova avisa mesmo se outro aviso foi dispensado: a
   dispensa dela é por tarefa, e dispensar marca todas as urgentes
   que já existiam, para só a nova gerar aviso, sem spam.
   Prioridade: prazo fatal perto, agenda de hoje, urgente,
   recorrência vencendo, tarefa de hoje, fim do dia sem correr
   (hábito em risco), coisa ficando pra trás (perceber que a
   pessoa está deixando de fazer, 20/12/2026), revisão, meta,
   amigo. */
export interface AssistantHeadsUp {
  key: string;
  text: string;
  actionLabel: string | null;
  actionKind: AssistantActionKind | null;
  task: BoardCard | null;
  dismissKeys: string[];
  actionDismissKeys: string[];
  /* pergunta viva e blocos do aviso, quando ele já nasce
     sabendo como a pessoa responde clicando */
  question?: AssistantQuestion;
  blocks?: AssistantBlock[];
}

