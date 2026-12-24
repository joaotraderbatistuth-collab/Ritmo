/* Assistente pessoal → abertura da conversa, contexto dos dados da pessoa e resumos em blocos tocáveis (sem textão): semana, performar e sugestão do momento. Submódulo extraído de assistente-logica.ts em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { assistantWeekOneLiner } from "./assistente";
import type { AssistantBlock, AssistantQuestion } from "./assistente-tipos";
import { activitySummaries, mondayKeyOf } from "./atividades-regras";
import { myFirstName } from "./compartilhado";
import { upcomingConnectorEvents } from "./conectores";
import { freezesBreakdownLabel, streakFreezesLeft } from "./congelamentos";
import { doublePointsActive, freeChestWaiting, freeUnlockOpened, isSimpleMode, nextFreeChest, type SimState } from "./estado";
import { financeTotals, recurringDueText, upcomingRecurring } from "./financas-regras";
import { focusDayStats } from "./foco";
import { dailyFocusChargeDue, dailyFocusForDate, resolveDailyFocus } from "./foco-do-dia-regras";
import { formatBrazilianReal, formatKm, sessionCountLabel, simulationDateLabel } from "./formatacao";
import { LEVELS, levelInfo } from "./gamificacao";
import { horizonOf } from "./metas-habitos";
import { POINTS, WEEKLY_MISSIONS } from "./moedas";
import type { ComunidadesPart, JuntosPart, Tab, ToolView } from "./navegacao-e-voz";
import { compareByFatal, fatalDays, fatalLabel, shortDateLabel, taskFitsFocus } from "./quadros-regras";


/* ---------- aba Hoje ---------- */

/* Assistente pessoal: conversa de verdade sobre o aplicativo.
   Ao abrir, o assistente pessoal puxa o assunto pelo que está pendente hoje
   ("Maurício, hoje você tinha uma meta, você vai fazer?"), sem
   card, sem resumo despejado e sem sugestão aparecendo de cara —
   as sugestões moram num botãozinho que a pessoa abre se quiser.
   A resposta vem em texto e ele age: marca hábito, conclui ou
   remarca tarefa, incentiva, abre a revisão. Resumo e números só
   quando a pessoa pede; comando de ação ("gastei 50...") executa
   pelo mesmo motor de voz e a confirmação volta para a conversa. */
export function assistantOpener(
  state: SimState,
  nowHour: number = new Date().getHours(),
  nowMinute: number = new Date().getMinutes(),
): {
  text: string;
  question: AssistantQuestion;
  blocks: AssistantBlock[];
} {
  const name = myFirstName(state);
  const cards = state.boards.flatMap((b) => b.cards).filter((c) => c.col !== "done");
  const fatal = cards
    .filter((c) => (fatalDays(c, state.simDate) ?? 99) <= 0)
    .sort(compareByFatal)[0];
  if (fatal) {
    return {
      text: `${name}, prazo fatal pedindo atenção.`,
      question: { kind: "tarefa", taskId: fatal.id },
      blocks: [
        {
          tone: "urgente",
          title: "Prazo fatal",
          items: [
            fatal.title,
            fatalLabel(fatal, state.simDate) ?? "prazo fatal perto",
          ],
          actions: [
            { label: "Já fiz", command: "Já fiz" },
            { label: "Remarca pra amanhã", command: "Remarca pra amanhã" },
            {
              label: "Abrir as tarefas",
              target: { tab: "ferramentas", tool: "tarefas" },
            },
          ],
        },
      ],
    };
  }
  /* Foco do dia no fim do dia (20/12/2026): a uma coisa
     importante escolhida ainda não feita cobra antes do resto,
     no horário que a pessoa combinou na ferramenta */
  const dailyFocusDue = dailyFocusChargeDue(
    state,
    state.dailyFocuses,
    state.simDate,
    nowHour,
    nowMinute,
  );
  if (dailyFocusDue) {
    return {
      text: `${name}, fim do dia: e o foco de hoje?`,
      question: { kind: "foco-dia" },
      blocks: [
        {
          tone: "atencao",
          title: "Foco do dia",
          items: [
            dailyFocusDue.title,
            `${dailyFocusDue.kindLabel} ligada · cobrança combinada às ${dailyFocusDue.focus.chargeTime}`,
          ],
          actions: [
            { label: "Já fiz", command: "Já fiz" },
            { label: "Vou fazer ainda hoje", command: "Vou fazer ainda hoje" },
            {
              label: "Abrir o Foco do dia",
              target: { tab: "ferramentas", tool: "foco-do-dia" },
            },
          ],
        },
      ],
    };
  }
  const urgent = cards
    .filter(
      (c) =>
        c.quadrant === "fazer" && (!c.scheduledDate || c.scheduledDate <= state.simDate),
    )
    .sort(compareByFatal)[0];
  if (urgent) {
    const pendingHabits = state.habits.filter((h) => !h.doneToday);
    return {
      text: `${name}, tem tarefa urgente pra hoje.`,
      question: { kind: "tarefa", taskId: urgent.id },
      blocks: [
        {
          tone: "urgente",
          title: "Urgente e importante",
          items: [
            urgent.title,
            ...(fatalLabel(urgent, state.simDate)
              ? [fatalLabel(urgent, state.simDate)!]
              : []),
          ],
          actions: [
            { label: "Já fiz", command: "Já fiz" },
            { label: "Remarca pra amanhã", command: "Remarca pra amanhã" },
            {
              label: "Abrir as tarefas",
              target: { tab: "ferramentas", tool: "tarefas" },
            },
          ],
        },
        ...(!state.todayClosed && pendingHabits.length > 0
          ? [
              {
                tone: "habitos" as const,
                title: "Pra fechar o dia",
                items: pendingHabits.map((h) => h.name),
              },
            ]
          : []),
      ],
    };
  }
  if (!state.todayClosed) {
    const done = state.habits.filter((h) => h.doneToday).length;
    const pending = state.habits.filter((h) => !h.doneToday);
    const missing = Math.max(1, state.goalTarget - done);
    return {
      text:
        missing === 1
          ? `${name}, falta 1 pra fechar hoje.`
          : `${name}, faltam ${missing} pra fechar hoje.`,
      question: { kind: "meta-dia", habitIds: pending.map((h) => h.id) },
      blocks: [
        {
          tone: "habitos",
          title: `Meta do dia · ${Math.min(done, state.goalTarget)} de ${state.goalTarget}`,
          items: pending.map(
            (h) => `${h.name} · semana ${h.weekDone} de ${h.weekTarget}`,
          ),
          actions: pending.slice(0, 2).map((h) => ({
            label: `Já fiz: ${h.name}`,
            command: `Já fiz: ${h.name}`,
          })),
        },
        {
          tone: "meta",
          title: "Corrente",
          text: `${state.streak} dias seguidos — fechar hoje mantém.`,
        },
      ],
    };
  }
  const goal = state.bigGoals.find((g) => g.plan.some((step) => !step.done));
  const nextStep = goal?.plan.find((step) => !step.done);
  if (goal && nextStep) {
    return {
      text: `${name}, meta de hoje batida. Bora adiantar a maior?`,
      question: { kind: "meta-grande", goalId: goal.id },
      blocks: [
        {
          tone: "meta",
          title: goal.name,
          text: `Próximo passo: ${nextStep.title}`,
          actions: [
            { label: "Sim, vira tarefa", command: "Sim, vira tarefa" },
            { label: "Deixa pra depois", command: "Deixa pra depois" },
          ],
        },
      ],
    };
  }
  if ((!isSimpleMode(state) || freeUnlockOpened(state, "revisao")) && !state.reviews.some((r) => r.date === state.simDate)) {
    return {
      text: `${name}, dia fechado. Só falta a revisão.`,
      question: { kind: "revisao" },
      blocks: [
        {
          tone: "info",
          title: "Revisão do dia",
          text: `Dois minutinhos fecham o ciclo · corrente em ${state.streak} dias.`,
          actions: [
            { label: "Sim, abre a revisão", command: "Sim, abre a revisão" },
            { label: "Deixa pra depois", command: "Deixa pra depois" },
          ],
        },
      ],
    };
  }
  const friend = state.friends.find((f) => f.doneToday !== false && !f.cheered);
  if (friend) {
    return {
      text: `Oi, ${name}. Tudo em dia por aqui.`,
      question: { kind: "incentivar" },
      blocks: [
        {
          tone: "ok",
          title: "Meta batida",
          text: `Corrente em ${state.streak} dias.`,
        },
        {
          tone: "info",
          title: "Incentivar",
          text: `${friend.name} já fez hoje (${friend.action.toLowerCase()}) e ainda não recebeu seu incentivo.`,
          actions: [
            {
              label: `Incentiva ${friend.name.split(" ")[0]}`,
              command: `Incentiva ${friend.name.split(" ")[0]}`,
            },
            { label: "Deixa pra depois", command: "Deixa pra depois" },
          ],
        },
      ],
    };
  }
  return {
    text: `Oi, ${name}. Hoje está tudo em dia. Como você está?`,
    question: { kind: "conversa" },
    blocks: [
      {
        tone: "ok",
        title: "Tudo em dia",
        items: [
          "Meta de hoje batida",
          `${state.streak} dias seguidos`,
          ...(isSimpleMode(state) ? [] : ["Revisão feita"]),
        ],
        actions: [
          { label: "Resumo do meu dia", command: "Resumo do meu dia" },
          { label: "Resumo da semana", command: "Resumo da semana" },
        ],
      },
    ],
  };
}

/* Contexto mínimo para a IA do chat (auditoria de
   20/12/2026): só o necessário para responder sobre o dia —
   listas com teto, títulos cortados e sem quebra de linha,
   sem motivo da meta, sem nome de planilha e sem texto da
   revisão. Número que não está aqui, ela não inventa. */
function cleanContextText(value: string, maxLength = 60): string {
  const clean = value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
  return clean.length > maxLength ? `${clean.slice(0, maxLength - 1)}…` : clean;
}
function limitedContextList(items: string[], limit: number): string {
  if (items.length === 0) return "";
  const shown = items.slice(0, limit).join(", ");
  const rest = items.length - limit;
  return rest > 0 ? `${shown} e mais ${rest}` : shown;
}

/* retrato dos dados do aplicativo para a IA do chat responder
   como inteligência artificial normal, mas só com o que existe:
   hábitos, tarefas, missões, metas, finanças, atividades,
   revisão e corrente — número que não está aqui, ela não inventa */
export function assistantDataContext(state: SimState): string {
  const done = state.habits.filter((h) => h.doneToday);
  const pending = state.habits.filter((h) => !h.doneToday);
  const cards = state.boards.flatMap((b) => b.cards).filter((c) => c.col !== "done");
  const urgent = cards.filter((c) => c.quadrant === "fazer");
  const todayTasks = cards.filter((c) => c.dueToday);
  const totals = financeTotals(state.finances, state.simDate);
  const summary = activitySummaries(state.activities, state.simDate);
  const plant = levelInfo(state.points);
  const review = state.reviews.find((r) => r.date === state.simDate);
  const missions = WEEKLY_MISSIONS.map((m) => {
    const progress = Math.min(m.target, state.missions.progress[m.id] ?? 0);
    const claimed = state.missions.claimed.includes(m.id);
    return `${m.title}: ${progress} de ${m.target}${claimed ? " (bônus já creditado)" : ""}`;
  });
  const goals = state.bigGoals.slice(0, 5).map((g) => {
    const next = g.plan.find((step) => !step.done);
    const doneSteps = g.plan.filter((step) => step.done).length;
    return `“${cleanContextText(g.name)}” (${doneSteps} de ${g.plan.length} passos${next ? `, próximo passo: “${cleanContextText(next.title)}”` : ", plano concluído"})`;
  });
  const friendsPending = state.friends.filter(
    (f) => f.doneToday !== false && !f.cheered,
  );
  const simpleMode = isSimpleMode(state);
  const lines = [
    `Pessoa: ${cleanContextText(state.settings.displayName || "Você", 40)}. Dia no aplicativo: ${simulationDateLabel(state.simDate)}.`,
    ...(simpleMode
      ? [
          `Modo atual: Simples (gratuito). A Hoje no Simples mostra o alternador igual ao do Completo: Dia de hoje um pouco maior e selecionado, e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar em qualquer área bloqueada abre uma prévia interativa dela (ato prático simulado + abinha de explicação, fechar volta ao mesmo lugar), sem entrar nem liberar no Simples — os painéis só abrem de verdade no Completo. É chama com o card inicial o mais próximo possível do Completo (ranking bloqueado com cadeado no mesmo lugar e formato, broto de verdade no estágio real com o nome dele, Sua Vida em Semanas bloqueada no mesmo formato até o baú dela abrir — iconezinho dela na frente do nome completo, cadeado no fim do nome, pertinho, escrito Bloqueado logo depois do cadeado, tracinhos nas cores de cada época da vida apagados com transparência e sem preenchimento — e foco do dia por último no card, bloqueado com cadeado até ser escolhido num baú), hábitos, tarefas, 8 atalhos (4 liberados mais úteis e 4 bloqueados escritos Bloqueado com cadeado: Marketplace, Afiliados, Ranking e Desafios) e, abaixo dos atalhos, o cartão dos baús para abrir; Juntos só com Vitórias; Comunidades só com Fórum; Ferramentas com Hábitos, Tarefas, Metas e Finanças${freeUnlockOpened(state, "foco") ? " e o Foco do dia, desbloqueado pelo baú do gratuito" : ""}${freeUnlockOpened(state, "atividades") ? " e Atividades, também do baú" : ""}${freeUnlockOpened(state, "revisao") ? " e Revisão do dia, também desbloqueada pelo baú" : ""}${freeUnlockOpened(state, "vida") ? " e Sua Vida em Semanas, também do baú" : ""}; Eu com Perfil, Geral e Personalização (aparência e ajustes grátis; etiquetas, painéis e opções do + bloqueados), e Conquistas bloqueada. Baús do gratuito: subir de estágio rende um baú embaixo na Hoje, abaixo dos atalhos, e ao abrir a pessoa ESCOLHE entre os módulos que ainda faltam — área de baús, Foco do dia, Atividades, Revisão do dia e Sua Vida em Semanas — o que faz mais sentido para ela; o que sobrar fica para os próximos baús, sem ordem fixa. Ranking, Marketplace e afiliados não entram nessa escolha: só no Completo. ${freeChestWaiting(state) ? `Agora há um baú esperando embaixo na Hoje: a pessoa pode escolher entre ${freeChestWaiting(state)?.remaining.map((u) => u.title).join(", ")}.` : nextFreeChest(state) ? `Próximo baú ao virar ${LEVELS[nextFreeChest(state)?.levelIndex ?? 0]?.name}, para escolher entre ${nextFreeChest(state)?.remaining.map((u) => u.title).join(", ")}.` : "Todos os baús do gratuito já foram abertos e todos os módulos escolhidos."} No domingo em que a pessoa estiver em Galhinho, ainda havendo módulo para escolher, aparece uma vez só o baú surpresa de domingo: abrir liga pontos de ação em dobro por 7 dias, para o próximo baú chegar logo.${doublePointsActive(state) ? ` Semana em dobro ativa até ${state.doublePointsUntil}: pontos de ação valem 2x.` : ""} Ranking, Marketplace, afiliados, desafios, jogos, selos, Quadros, Foco rápido, bônus e descontos ficam no Modo Completo (plano pago no aplicativo de verdade; nesta simulação, prévia sem cobrança pelo botão Simples/Completo no topo de tudo). Se a pessoa pedir algo do Completo, explique isso e aponte o botão do topo; nunca finja que abriu ou fez.`,
          `Dias seguidos: ${state.streak}. Congelamentos: a pessoa tem ${streakFreezesLeft(state)} (${freezesBreakdownLabel(state)}). Regra: 2 por mês, renovados na virada (os do mês não acumulam), e cada baú aberto guarda +1 extra, que não vence; ao usar, gasta primeiro o do mês. O detalhe mora na página da chama (ponto discreto e clicável, junto da regra da chama). Em breve um amigo poderá mandar um congelamento para o outro, mas as regras ainda serão definidas: por enquanto não dá para enviar nem receber, nunca finja que enviou. Nada é gasto sozinho: se um dia escapar, no dia seguinte o aplicativo pergunta se a pessoa quer usar um.${state.streakFreezePending ? ` Ontem o combinado não fechou e a decisão sobre usar um congelamento para manter os ${state.streakFreezePending.streakAtRisk} dias está pendente na tela.` : ""}`,
        ]
      : [
          `Corrente: ${state.streak} dias seguidos. Congelamentos: a pessoa tem ${streakFreezesLeft(state)} (${freezesBreakdownLabel(state)}). Regra: 2 por mês, renovados na virada (os do mês não acumulam), e cada baú de recompensa aberto guarda +1 extra, que não vence; ao usar, gasta primeiro o do mês. O detalhe mora na página da chama (ponto discreto e clicável, junto da regra da chama). Em breve um amigo poderá mandar um congelamento para o outro, mas as regras ainda serão definidas: por enquanto não dá para enviar nem receber, nunca finja que enviou. Nada é gasto sozinho: se um dia escapar, no dia seguinte o aplicativo pergunta se a pessoa quer usar um.${state.streakFreezePending ? ` Ontem o combinado não fechou e a decisão sobre usar um congelamento para manter os ${state.streakFreezePending.streakAtRisk} dias está pendente na tela.` : ""} Planta: ${plant.level.name}, ${state.points} pontos no total, ${state.weekPoints} na semana, ${state.monthPoints} no mês.`,
        ]),
    (() => {
      const dailyFocus = dailyFocusForDate(state.dailyFocuses, state.simDate);
      if (!dailyFocus)
        return "Foco do dia: nenhum foco escolhido hoje. Não é obrigatório ter um todo dia e a pessoa não deve ser cobrada por isso: o foco é só para o dia em que ela precisa mesmo fazer uma coisa e quer ela logo de primeira no card inicial da Hoje, ligada a uma tarefa ou hábito existente; no Simples, só depois que ele for escolhido num baú — antes disso não sugira escolher foco.";
      const resolved = resolveDailyFocus(state, dailyFocus);
      return `Foco do dia: “${cleanContextText(resolved.title)}” (${resolved.kindLabel.toLowerCase()} ligada), ${resolved.done ? "já feito" : `ainda não feito; o assistente cobra às ${dailyFocus.chargeTime} se continuar pendente`}.`;
    })(),
    `Meta do dia (combinado da pessoa): ${Math.min(done.length, state.goalTarget)} de ${state.goalTarget} hábitos${state.todayClosed ? " — dia fechado, o resto é bônus" : " — dia ainda aberto"}.`,
    `Corrente (para explicar se perguntarem, simples assim): para fazer o check-in, a pessoa cumpre a quantidade de hábitos que se programou, e esse combinado é personalizável. Exemplos: terça e quinta, tem que fazer terça e quinta; 3 vezes na semana, não importa o dia; 7 vezes na semana, todo dia. Cada elo da corrente equivale a uma semana cumprida com a meta estabelecida. A explicação mora no topo de Hábitos, em cards com a semana desenhada, e no Saiba mais de Hábitos; para mudar o número, a palavra personalizável ali é link direto para a Personalização, no cartão Hábitos para fechar o dia.`,
    `Hábitos feitos hoje: ${done.length > 0 ? limitedContextList(done.map((h) => cleanContextText(h.name)), 8) : "nenhum ainda"}.`,
    `Hábitos pendentes hoje: ${pending.length > 0 ? limitedContextList(pending.map((h) => `${cleanContextText(h.name)} (semana: ${h.weekDone} de ${h.weekTarget})`), 8) : "nenhum"}.`,
    `Tarefas urgentes e importantes abertas: ${urgent.length > 0 ? limitedContextList(urgent.map((c) => `“${cleanContextText(c.title)}”${fatalLabel(c, state.simDate) ? ` (${fatalLabel(c, state.simDate)})` : ""}`), 6) : "nenhuma"}.`,
    `Tarefas de hoje abertas: ${todayTasks.length > 0 ? limitedContextList(todayTasks.map((c) => `“${cleanContextText(c.title)}”`), 6) : "nenhuma"}. Total de tarefas abertas: ${cards.length}.`,
    ...(simpleMode ? [] : [`Missões da semana: ${missions.join("; ")}.`]),
    `Metas maiores: ${goals.length > 0 ? `${goals.join("; ")}${state.bigGoals.length > goals.length ? `; e mais ${state.bigGoals.length - goals.length}` : ""}` : "nenhuma cadastrada"}.`,
    `Finanças: saldo total ${formatBrazilianReal(totals.saldoAtual)}, gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}, no mês entrou ${formatBrazilianReal(totals.entradasMes)} e saiu ${formatBrazilianReal(totals.saidasMes)}.`,
    ...(simpleMode && !freeUnlockOpened(state, "atividades")
      ? []
      : [
          `Atividades: ${summary.week.count} esta semana${summary.week.distanceKm > 0 ? ` (${formatKm(summary.week.distanceKm)})` : ""}, ${summary.month.count} no mês. Strava ${state.stravaConnected ? "conectado" : "desconectado"}.`,
        ]),
    (() => {
      const upcoming = upcomingConnectorEvents(state.calendarEvents, state.simDate);
      const next = upcoming[0];
      return simpleMode
        ? `Conectores (Eu, aba Geral, em Minha conta): Google Agenda ${state.connections?.calendar ? "conectado" : "não conectado"}, Google Sheets ${state.connections?.sheets ? "conectado" : "não conectado"}. Compromissos do Google Agenda pela frente: ${upcoming.length}${next ? `, próximo “${cleanContextText(next.title)}” em ${shortDateLabel(next.date)}${next.time ? ` às ${next.time}` : " (dia todo)"}` : ""}.`
        : `Conectores (Eu, aba Geral, em Minha conta): Google Agenda ${state.connections?.calendar ? "conectado" : "não conectado"}, Google Sheets ${state.connections?.sheets ? "conectado" : "não conectado"}, Strava ${state.stravaConnected ? "conectado" : "não conectado"}. Compromissos do Google Agenda pela frente: ${upcoming.length}${next ? `, próximo “${cleanContextText(next.title)}” em ${shortDateLabel(next.date)}${next.time ? ` às ${next.time}` : " (dia todo)"}` : ""}.`;
    })(),
    ...(simpleMode && !freeUnlockOpened(state, "revisao")
      ? []
      : [
          `Revisão de hoje: ${review ? `feita (energia ${review.energy}, humor ${review.mood}, consegui fazer o que planejei ${review.planned} de 5)` : "ainda não feita"}.`,
        ]),
    `Quem já fez hoje e ainda não recebeu incentivo: ${friendsPending.length > 0 ? limitedContextList(friendsPending.map((f) => cleanContextText(f.name, 40)), 6) : "ninguém"}.`,
  ];
  return lines.join("\n").slice(0, 7800);
}

/* RESUMIR: a semana em uma frase, montada dos dados reais
   (régua em areas/assistente.ts) */
export function assistantWeekSummary(state: SimState): string {
  const monday = mondayKeyOf(state.simDate);
  const activities = activitySummaries(state.activities, state.simDate).week;
  return assistantWeekOneLiner({
    habits: state.habits,
    weekPoints: state.weekPoints ?? 0,
    streak: state.streak,
    activitiesWeekCount: activities.count,
    activitiesWeekDistanceKm: activities.distanceKm,
    focusWeekCount: state.focusSessions.filter(
      (f) => f.completedAt.slice(0, 10) >= monday,
    ).length,
    pendingTodayNames: state.habits.filter((h) => !h.doneToday).map((h) => h.name),
    todayClosed: state.todayClosed,
    simpleMode: isSimpleMode(state),
  });
}

export function assistantSummary(state: SimState): string {
  const simpleMode = isSimpleMode(state);
  const done = state.habits.filter((h) => h.doneToday).length;
  const totals = financeTotals(state.finances, state.simDate);
  const nextRecurring = upcomingRecurring(state.finances, state.simDate, 7)[0];
  const summary = activitySummaries(state.activities, state.simDate);
  const plant = levelInfo(state.points);
  const urgent = state.boards
    .flatMap((b) => b.cards)
    .filter((c) => c.quadrant === "fazer" && c.col !== "done");
  const todayTasks = state.boards
    .flatMap((b) => b.cards)
    .filter((c) => c.quadrant && c.dueToday && c.col !== "done");
  const review = state.reviews.find((r) => r.date === state.simDate);
  const focusToday = focusDayStats(state.focusSessions, state.simDate);
  const lines = [
    simpleMode
      ? `Oi, ${myFirstName(state)}! Olhei tudo por aqui. Você está com ${state.streak} dias seguidos.`
      : `Oi, ${myFirstName(state)}! Olhei tudo por aqui. Corrente em ${state.streak} dias, planta ${plant.level.name} (${state.points} pontos${plant.next ? `, faltam ${plant.missing} para ${plant.next.name}` : ""}).`,
    state.todayClosed
      ? `• Meta do dia batida: ${Math.min(done, state.goalTarget)} de ${state.goalTarget} hábitos${done > state.goalTarget ? `, mais ${done - state.goalTarget} de bônus` : ""}. O resto é bônus.`
      : `• Meta do dia: ${done} de ${state.goalTarget} hábitos. Falta${state.goalTarget - done === 1 ? "" : "m"} ${state.goalTarget - done} — um de cada vez.`,
    urgent.length > 0
      ? `• Tarefas urgentes e importantes abertas: ${urgent.map((c) => `“${c.title}”`).join(", ")}.`
      : todayTasks.length > 0
        ? `• Tarefas de hoje abertas: ${todayTasks.map((c) => `“${c.title}”`).join(", ")}.`
        : "• Nenhuma tarefa aberta para hoje. Respira.",
    `• Finanças: saldo total ${formatBrazilianReal(totals.saldoAtual)}, gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}.${nextRecurring ? ` ${recurringDueText(nextRecurring)}` : ""}`,
    ...(simpleMode && !freeUnlockOpened(state, "atividades")
      ? []
      : [
          `• Atividades: ${summary.week.count} esta semana${summary.week.distanceKm > 0 ? ` (${formatKm(summary.week.distanceKm)})` : ""}, ${summary.month.count} no mês${state.stravaConnected ? ", Strava conectado" : ", Strava desconectado"}.`,
        ]),
    ...(state.bigGoals.length > 0
      ? [
          `• Metas maiores: ${state.bigGoals
            .map((g) => {
              const horizon = horizonOf(g, state.simDate);
              const label =
                horizon === "curto"
                  ? "curto prazo"
                  : horizon === "medio"
                    ? "médio prazo"
                    : horizon === "longo"
                      ? "longo prazo"
                      : "sem prazo";
              return `“${g.name}” (${label})`;
            })
            .join(", ")}. Os passos do dia a dia ligados a elas mostram o progresso.`,
        ]
      : []),
    ...(simpleMode
      ? freeUnlockOpened(state, "revisao")
        ? [
            review
              ? `• Revisão de hoje feita: energia ${review.energy}, humor ${review.mood}, consegui fazer o que planejei ${review.planned} de 5.`
              : "• Revisão de hoje ainda não feita — quando fechar o dia, dois minutinhos bastam.",
          ]
        : []
      : [
          `• Foco hoje: ${sessionCountLabel(focusToday.count)}, ${focusToday.minutes} min.`,
          review
            ? `• Revisão de hoje feita: energia ${review.energy}, humor ${review.mood}, consegui fazer o que planejei ${review.planned} de 5.`
            : "• Revisão de hoje ainda não feita — quando fechar o dia, dois minutinhos bastam.",
        ]),
  ];
  return lines.join("\n");
}

/* resumo do dia em blocos coloridos (20/12/2026): manchete
   curta e um bloco por área, urgente primeiro, cada um com o
   caminho tocável para a área certa */
export function assistantSummaryBlocks(state: SimState): {
  text: string;
  blocks: AssistantBlock[];
} {
  const simpleMode = isSimpleMode(state);
  const done = state.habits.filter((h) => h.doneToday).length;
  const pending = state.habits.filter((h) => !h.doneToday);
  const totals = financeTotals(state.finances, state.simDate);
  const urgent = state.boards
    .flatMap((b) => b.cards)
    .filter((c) => c.quadrant === "fazer" && c.col !== "done")
    .sort(compareByFatal);
  const todayTasks = state.boards
    .flatMap((b) => b.cards)
    .filter((c) => c.quadrant && c.dueToday && c.col !== "done");
  const review = state.reviews.find((r) => r.date === state.simDate);
  const blocks: AssistantBlock[] = [];
  if (urgent.length > 0) {
    blocks.push({
      tone: "urgente",
      title: `Urgente · ${urgent.length}`,
      items: urgent.map(
        (c) =>
          `${c.title}${fatalLabel(c, state.simDate) ? ` · ${fatalLabel(c, state.simDate)}` : ""}`,
      ),
      actions: [
        { label: "O que faço agora?", command: "O que faço agora?" },
        { label: "Abrir as tarefas", target: { tab: "ferramentas", tool: "tarefas" } },
      ],
    });
  } else if (todayTasks.length > 0) {
    blocks.push({
      tone: "atencao",
      title: `Tarefas de hoje · ${todayTasks.length}`,
      items: todayTasks.map((c) => c.title),
      actions: [
        { label: "Abrir as tarefas", target: { tab: "ferramentas", tool: "tarefas" } },
      ],
    });
  }
  blocks.push({
    tone: state.todayClosed ? "ok" : "habitos",
    title: `Meta do dia · ${Math.min(done, state.goalTarget)} de ${state.goalTarget}`,
    text: state.todayClosed
      ? `Batida · corrente em ${state.streak} dias. O resto é bônus.`
      : `Falta${state.goalTarget - done === 1 ? "" : "m"} ${Math.max(0, state.goalTarget - done)} · corrente em ${state.streak} dias.`,
    items: state.todayClosed ? undefined : pending.map((h) => h.name),
    actions: state.todayClosed
      ? undefined
      : pending.slice(0, 2).map((h) => ({
          label: `Já fiz: ${h.name}`,
          command: `Já fiz: ${h.name}`,
        })),
  });
  blocks.push({
    tone: "financas",
    title: "Finanças",
    items: [
      `Saldo ${formatBrazilianReal(totals.saldoAtual)}`,
      `Gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}`,
    ],
    actions: [
      { label: "Abrir Finanças", target: { tab: "ferramentas", tool: "financas" } },
    ],
  });
  if (!simpleMode || freeUnlockOpened(state, "revisao")) {
    blocks.push({
      tone: review ? "ok" : "info",
      title: "Revisão do dia",
      text: review
        ? `Feita · energia ${review.energy}, humor ${review.mood}.`
        : "Ainda não feita — dois minutinhos quando fechar o dia.",
      actions: review
        ? undefined
        : [{ label: "Abrir a revisão", target: { tab: "ferramentas", tool: "revisao" } }],
    });
  }
  return {
    text: `${myFirstName(state)}, seu dia em blocos:`,
    blocks,
  };
}

/* semana em blocos: o que avançou, o que travou e o próximo
   passo — sem a frase única virar textão na conversa */
export function assistantWeekBlocks(state: SimState): {
  text: string;
  blocks: AssistantBlock[];
} {
  const withTarget = state.habits.filter((h) => h.weekTarget > 0);
  const advanced = withTarget.filter((h) => h.weekDone >= h.weekTarget);
  const stuck = [...withTarget]
    .filter((h) => h.weekDone < h.weekTarget)
    .sort((a, b) => a.weekDone / a.weekTarget - b.weekDone / b.weekTarget)[0];
  const habitsDone = state.habits.reduce((sum, h) => sum + h.weekDone, 0);
  const habitsTarget = state.habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const pendingToday = state.habits.filter((h) => !h.doneToday);
  const blocks: AssistantBlock[] = [
    {
      tone: "habitos",
      title: "Semana",
      items: [
        ...(habitsTarget > 0
          ? [`${habitsDone} de ${habitsTarget} hábitos`]
          : ["Sem combinado semanal ainda"]),
        `${state.streak} dias seguidos`,
        ...(isSimpleMode(state) ? [] : [`${state.weekPoints} pontos na semana`]),
      ],
    },
  ];
  if (advanced.length > 0) {
    blocks.push({
      tone: "ok",
      title: "Avançou",
      items: advanced.map((h) => h.name),
    });
  }
  if (stuck) {
    blocks.push({
      tone: "atencao",
      title: "Travou",
      text: `${stuck.name} · ${stuck.weekDone} de ${stuck.weekTarget} na semana.`,
      actions: [
        { label: `Já fiz: ${stuck.name}`, command: `Já fiz: ${stuck.name}` },
      ],
    });
  }
  blocks.push({
    tone: "meta",
    title: "Próximo passo",
    text:
      !state.todayClosed && pendingToday[0]
        ? `Fechar hoje com ${pendingToday[0].name}.`
        : stuck
          ? `Um passo bem leve de ${stuck.name}.`
          : "Manter o ritmo amanhã, um dia de cada vez.",
    actions: [
      { label: "Como performar melhor hoje?", command: "Como performar melhor hoje?" },
    ],
  });
  return { text: `${myFirstName(state)}, sua semana em blocos:`, blocks };
}

/* performar melhor hoje (20/12/2026): urgente primeiro, o
   hábito mais fraco da semana, energia/foco e UM próximo passo
   leve — ajuda prática, sem textão e sem culpa */
export function assistantPerformBlocks(state: SimState): {
  text: string;
  blocks: AssistantBlock[];
} {
  const simpleMode = isSimpleMode(state);
  const urgent = state.boards
    .flatMap((b) => b.cards)
    .filter(
      (c) =>
        c.quadrant === "fazer" &&
        c.col !== "done" &&
        (!c.scheduledDate || c.scheduledDate <= state.simDate),
    )
    .sort(compareByFatal)[0];
  const weakest = [...state.habits]
    .filter((h) => h.weekTarget > 0 && h.weekDone < h.weekTarget)
    .sort((a, b) => a.weekDone / a.weekTarget - b.weekDone / b.weekTarget)[0];
  const pending = state.habits.filter((h) => !h.doneToday);
  const focusToday = focusDayStats(state.focusSessions, state.simDate);
  const lastReview = state.reviews.find((r) => r.date <= state.simDate);
  const blocks: AssistantBlock[] = [];
  if (urgent) {
    blocks.push({
      tone: "urgente",
      title: "Primeiro o urgente",
      items: [
        urgent.title,
        ...(fatalLabel(urgent, state.simDate)
          ? [fatalLabel(urgent, state.simDate)!]
          : []),
      ],
      actions: [
        ...(!simpleMode && taskFitsFocus(urgent)
          ? [{ label: "Inicia o foco", command: "Inicia o foco" }]
          : []),
        { label: "Abrir as tarefas", target: { tab: "ferramentas", tool: "tarefas" } },
      ],
    });
  }
  if (weakest) {
    blocks.push({
      tone: "atencao",
      title: "Hábito mais fraco da semana",
      text: `${weakest.name} · ${weakest.weekDone} de ${weakest.weekTarget}. Um passo leve hoje já muda a semana.`,
      actions: [
        { label: `Já fiz: ${weakest.name}`, command: `Já fiz: ${weakest.name}` },
      ],
    });
  }
  if (!simpleMode) {
    blocks.push({
      tone: "info",
      title: "Foco e energia",
      items: [
        focusToday.count > 0
          ? `Foco hoje: ${sessionCountLabel(focusToday.count)}, ${focusToday.minutes} min`
          : "Nenhum foco hoje ainda — 25 min numa coisa só rende",
        ...(lastReview
          ? [`Última revisão: energia ${lastReview.energy}, humor ${lastReview.mood}`]
          : []),
      ],
      actions:
        focusToday.count === 0
          ? [{ label: "Inicia foco de 25 minutos", command: "Inicia foco de 25 minutos" }]
          : undefined,
    });
  }
  blocks.push({
    tone: "meta",
    title: "Um próximo passo",
    text: urgent
      ? `Começa por “${urgent.title}” — o resto espera.`
      : !state.todayClosed && pending[0]
        ? `Fecha hoje com ${pending[0].name}, do jeito mais leve que der.`
        : "Dia sob controle: mantém o ritmo e descansa sem culpa.",
  });
  return {
    text: `${myFirstName(state)}, pra performar melhor hoje:`,
    blocks,
  };
}

export function assistantSuggestion(state: SimState): string {
  const urgent = state.boards
    .flatMap((b) => b.cards)
    .filter(
      (c) =>
        c.quadrant === "fazer" &&
        c.col !== "done" &&
        (!c.scheduledDate || c.scheduledDate <= state.simDate),
    )[0];
  if (urgent) {
    return !isSimpleMode(state) && taskFitsFocus(urgent)
      ? `Eu começaria por “${urgent.title}”, que é urgente e importante e combina com foco rápido. Quer que eu inicie uma sessão? É só dizer “inicia foco de 25 minutos” aqui mesmo.`
      : `Eu começaria por “${urgent.title}”, urgente e importante — e é tarefa rápida, resolve em poucos minutos. Depois me conta aqui que eu marco como concluída.`;
  }
  const done = state.habits.filter((h) => h.doneToday).length;
  if (!state.todayClosed) {
    const pending = state.habits.filter((h) => !h.doneToday);
    const lightest =
      pending.find((h) => h.id === "meditar") ?? pending[0];
    return `Falta${state.goalTarget - done === 1 ? "" : "m"} ${state.goalTarget - done} hábito${state.goalTarget - done === 1 ? "" : "s"} para a meta do dia. O passo mais leve agora: ${lightest ? `“${lightest.name}”` : "um hábito qualquer"}. Fez? Me conta aqui que eu marco.`;
  }
  const friend = state.friends.find((f) => f.doneToday !== false && !f.cheered);
  if (friend) {
    return isSimpleMode(state)
      ? `Dia fechado por aqui. Que tal incentivar ${friend.name}, que já fez hoje (${friend.action.toLowerCase()})? Um toque em Juntos e pronto.`
      : `Dia fechado por aqui. Que tal incentivar ${friend.name}, que já fez hoje (${friend.action.toLowerCase()})? Um toque em Juntos e pronto, +${POINTS.cheer} pontos.`;
  }
  const review = state.reviews.find((r) => r.date === state.simDate);
  if ((!isSimpleMode(state) || freeUnlockOpened(state, "revisao")) && !review) {
    return "Dia fechado e todo mundo incentivado. Só falta a revisão de dois minutinhos para fechar o ciclo — quando quiser, sem pressa.";
  }
  return isSimpleMode(state)
    ? "Está tudo em dia: meta batida e tarefas sob controle. Amanhã a gente continua, no seu ritmo."
    : "Está tudo em dia: meta batida, tarefas sob controle e revisão feita. Amanhã a gente continua, no seu ritmo.";
}

export interface AssistantReply {
  text: string;
  /* resposta dos dados, em blocos: responde na hora na
     conversa, sem passar pela IA virar textão */
  structured?: boolean;
  blocks?: AssistantBlock[];
  targetTab?: Tab;
  targetTool?: ToolView;
  targetJuntosPart?: JuntosPart;
  targetComunidadesPart?: ComunidadesPart;
  targetAfiliados?: boolean;
  targetProfile?: boolean;
  targetArea?: string;
}

/* perguntas sobre os dados da pessoa; null quando não é pergunta
   (aí quem responde é o motor de comandos de voz) */
