/* Assistente pessoal → cobrança com contexto ao longo do dia: o que está pendente, atrasado ou perto de fechar, um aviso por vez sem spam. Submódulo extraído de assistente-logica.ts em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { activeChallenges, challengeMetricUnit, challengeProgress, claimableChallenges, formatChallengeValue } from "./desafios-regras";
import { isSimpleMode, type SimState } from "./estado";
import { recurringDueText, upcomingRecurring } from "./financas-regras";
import { dailyFocusChargeDue } from "./foco-do-dia-regras";
import { simulationDateLabel } from "./formatacao";
import { QUADRANTS, compareByFatal, fatalDays, fatalLabel, formatTimeLabel, scheduledLabel, taskFitsFocus, type BoardCard } from "./quadros-regras";
import type { AssistantHeadsUp } from "./assistente-respostas";

export function buildAssistantHeadsUp(
  state: SimState,
  doneCount: number,
  focusBusy: boolean,
  nowHour: number = new Date().getHours(),
): AssistantHeadsUp | null {
  const notice = buildAssistantHeadsUpInner(state, doneCount, focusBusy, nowHour);
  if (!notice) return null;
  return { ...notice, key: notice.actionDismissKeys[0] ?? notice.text };
}

export function buildAssistantHeadsUpInner(
  state: SimState,
  doneCount: number,
  focusBusy: boolean,
  nowHour: number = new Date().getHours(),
): AssistantHeadsUp | null {
  if (!state.settings.reminder) return null;
  if (state.settings.reminderDays === "dias-uteis") {
    const weekday = new Date(`${state.simDate}T12:00:00`).getDay();
    if (weekday === 0 || weekday === 6) return null;
  }
  const dismissed = new Set(state.noticeDismissedKeys);
  const legacyDismissed = state.noticeDismissedDate === state.simDate;
  const typeKey = (type: string) => `${state.simDate}:${type}`;
  const typeDismissed = (type: string) =>
    legacyDismissed || dismissed.has(typeKey(type));
  const allCards = state.boards.flatMap((b) => b.cards);
  const simpleMode = isSimpleMode(state);
  const focusLabel = focusBusy ? "Ver foco" : "Foco rápido";

  /* prazo fatal perto (vencido ou até 3 dias), qualquer tarefa:
     é o alerta que guia o dia, antes de todos os outros. Nas
     importantes (Fazer imediatamente/Agendar) vem primeiro no empate. */
  if (!typeDismissed("fatal")) {
    const rank = (c: BoardCard) =>
      c.quadrant === "fazer" ? 0 : c.quadrant === "agendar" ? 1 : c.quadrant === "delegar" ? 2 : 3;
    const fatalTask = allCards
      .filter(
        (c) =>
          c.col !== "done" &&
          (fatalDays(c, state.simDate) ?? 99) <= 3 &&
          !dismissed.has(typeKey(`fatal:${c.id}`)),
      )
      .sort((a, b) => compareByFatal(a, b) || rank(a) - rank(b))[0];
    if (fatalTask) {
      const fitsFocus = !simpleMode && taskFitsFocus(fatalTask);
      const days = fatalDays(fatalTask, state.simDate) ?? 0;
      return {
        key: "",
        text: `${days < 0 ? "Prazo fatal vencido" : days === 0 ? "Prazo fatal é hoje" : "Prazo fatal perto"}: “${fatalTask.title}” — ${fatalLabel(fatalTask, state.simDate)}${scheduledLabel(fatalTask, state.simDate) ? `, ${scheduledLabel(fatalTask, state.simDate)}` : ""}.${fitsFocus ? " Trabalho concentrado: foco rápido resolve." : " Faz agora ou remarca o prazo para realizar."}`,
        actionLabel: fitsFocus ? focusLabel : null,
        actionKind: fitsFocus ? "focus" : null,
        task: fatalTask,
        dismissKeys: [typeKey("fatal")],
        actionDismissKeys: [typeKey(`fatal:${fatalTask.id}`)],
      };
    }
  }

  /* lembrete da agenda no dia: tarefa inserida na agenda para hoje
     (ou que ficou de ontem) ainda aberta */
  if (!typeDismissed("agenda")) {
    const agendaTask = allCards
      .filter(
        (c) =>
          c.inAgenda &&
          c.scheduledDate &&
          c.scheduledDate <= state.simDate &&
          c.col !== "done" &&
          !dismissed.has(typeKey(`agenda:${c.id}`)),
      )
      .sort((a, b) =>
        `${a.scheduledDate ?? ""} ${a.scheduledTime ?? "99:99"}`.localeCompare(
          `${b.scheduledDate ?? ""} ${b.scheduledTime ?? "99:99"}`,
        ),
      )[0];
    if (agendaTask) {
      const time = formatTimeLabel(agendaTask.scheduledTime);
      const overdue = (agendaTask.scheduledDate ?? "") < state.simDate;
      const fitsFocus = !simpleMode && taskFitsFocus(agendaTask);
      return {
        key: "",
        text: overdue
          ? `Agenda: “${agendaTask.title}” ficou de ${agendaTask.scheduledDate ? simulationDateLabel(agendaTask.scheduledDate) : "ontem"}${time ? `, às ${time}` : ""}, ainda aberta.`
          : `Agenda de hoje${time ? `, às ${time}` : ""}: “${agendaTask.title}”.`,
        actionLabel: fitsFocus ? focusLabel : null,
        actionKind: fitsFocus ? "focus" : null,
        task: agendaTask,
        dismissKeys: [typeKey("agenda")],
        actionDismissKeys: [typeKey(`agenda:${agendaTask.id}`)],
      };
    }
  }

  /* Foco do dia no fim do dia (20/12/2026): cobrança uma vez
     por dia, no horário combinado, só se ainda não estiver
     feito — a pergunta cai na conversa para responder clicando */
  if (!typeDismissed("foco-dia")) {
    const dailyFocusDue = dailyFocusChargeDue(
      state,
      state.dailyFocuses,
      state.simDate,
      nowHour,
      new Date().getMinutes(),
    );
    if (dailyFocusDue) {
      return {
        key: "",
        text: `Fim do dia: e o foco de hoje, “${dailyFocusDue.title}”? Era a uma coisa importante que você escolheu.`,
        actionLabel: "Abrir o Foco do dia",
        actionKind: null,
        task: null,
        dismissKeys: [typeKey("foco-dia")],
        actionDismissKeys: [typeKey("foco-dia")],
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
  }

  /* perceber que está deixando de fazer (20/12/2026): não é um
     item só, é o acúmulo — tarefa vencida, urgente aberta,
     tarefa de hoje aberta e hábito pendente no fim da tarde.
     Com três sinais ou mais, ele nomeia o acúmulo sem culpa e
     oferece escolher UM passo leve, em vez de cobrar item a
     item. Uma vez por dia. */
  if (!typeDismissed("deixando") && nowHour >= 15) {
    const overdue = allCards.filter(
      (c) =>
        c.col !== "done" &&
        ((c.scheduledDate && c.scheduledDate < state.simDate) ||
          (fatalDays(c, state.simDate) ?? 99) < 0),
    );
    const urgentOpen = allCards.filter(
      (c) => c.quadrant === "fazer" && c.col !== "done",
    );
    const todayOpen = allCards.filter(
      (c) => c.quadrant && c.dueToday && c.col !== "done",
    );
    const pendingHabits = state.habits.filter((h) => !h.doneToday);
    const signals =
      overdue.length +
      urgentOpen.length +
      todayOpen.length +
      (state.todayClosed ? 0 : pendingHabits.length);
    if (signals >= 3 && (overdue.length > 0 || urgentOpen.length > 0)) {
      const first =
        [...overdue, ...urgentOpen].sort(compareByFatal)[0] ?? null;
      const parts = [
        ...(overdue.length > 0
          ? [`${overdue.length} ${overdue.length === 1 ? "tarefa vencida" : "tarefas vencidas"}`]
          : []),
        ...(urgentOpen.length > 0
          ? [`${urgentOpen.length} ${urgentOpen.length === 1 ? "urgente aberta" : "urgentes abertas"}`]
          : []),
        ...(!state.todayClosed && pendingHabits.length > 0
          ? [`${pendingHabits.length} ${pendingHabits.length === 1 ? "hábito pendente" : "hábitos pendentes"} hoje`]
          : []),
      ];
      return {
        key: "",
        text: `Percebi que está ficando coisa pra trás: ${parts.join(", ")}. Sem culpa — quer ajuda pra escolher um passo leve agora?`,
        actionLabel: "Ver tarefas",
        actionKind: "tarefas",
        task: first,
        dismissKeys: [typeKey("deixando")],
        actionDismissKeys: [typeKey("deixando")],
        question: first
          ? { kind: "tarefa", taskId: first.id }
          : { kind: "meta-dia", habitIds: pendingHabits.map((h) => h.id) },
        blocks: [
          {
            tone: "atencao",
            title: "Ficando pra trás",
            items: parts,
            actions: [
              { label: "O que faço agora?", command: "O que faço agora?" },
              {
                label: "Abrir as tarefas",
                target: { tab: "ferramentas", tool: "tarefas" },
              },
            ],
          },
        ],
      };
    }
  }


  const urgentTasks = allCards
    .filter(
      (c) =>
        c.quadrant === "fazer" &&
        c.col !== "done" &&
        (!c.scheduledDate || c.scheduledDate <= state.simDate),
    )
    .sort(compareByFatal);
  const urgentTask = urgentTasks.find(
    (c) => !dismissed.has(typeKey(`urgent:${c.id}`)),
  );
  if (urgentTask) {
    const time = formatTimeLabel(urgentTask.scheduledTime);
    const fitsFocus = !simpleMode && taskFitsFocus(urgentTask);
    return {
      key: "",
      text: `Urgente e importante: “${urgentTask.title}”${urgentTask.inAgenda && urgentTask.scheduledDate === state.simDate ? `, na agenda de hoje${time ? ` às ${time}` : ""}` : ""}${fatalLabel(urgentTask, state.simDate) ? `, ${fatalLabel(urgentTask, state.simDate)}` : ""}.${fitsFocus ? " Trabalho concentrado: foco rápido resolve." : " Tarefa rápida: faz agora ou remarca."}`,
      actionLabel: fitsFocus ? focusLabel : null,
      actionKind: fitsFocus ? "focus" : null,
      task: urgentTask,
      dismissKeys: urgentTasks.map((c) => typeKey(`urgent:${c.id}`)),
      actionDismissKeys: [typeKey(`urgent:${urgentTask.id}`)],
    };
  }

  /* vencimento próximo de recorrência: hoje ou amanhã sai/entra */
  if (!typeDismissed("recurring")) {
    const due = upcomingRecurring(state.finances, state.simDate, 1)[0];
    if (due) {
      return {
        key: "",
        text: recurringDueText(due),
        actionLabel: "Ver Finanças",
        actionKind: "financas",
        task: null,
        dismissKeys: [typeKey("recurring")],
        actionDismissKeys: [typeKey("recurring")],
      };
    }
  }

  /* lembrete das tarefas a concluir: qualquer tarefa de hoje ainda
     aberta (fora as urgentes e as da agenda, que têm aviso próprio),
     com ação direta no próprio aviso */
  if (!typeDismissed("today-task")) {
    const todayTask = allCards
      .filter(
        (c) =>
          c.quadrant &&
          c.quadrant !== "fazer" &&
          c.col !== "done" &&
          !c.inAgenda &&
          (c.dueToday || (c.scheduledDate && c.scheduledDate <= state.simDate)) &&
          !dismissed.has(typeKey(`today-task:${c.id}`)),
      )
      .sort((a, b) => {
        const rank = (c: BoardCard) =>
          c.quadrant === "agendar" ? 0 : c.quadrant === "delegar" ? 1 : 2;
        return rank(a) - rank(b) || compareByFatal(a, b);
      })[0];
    if (todayTask) {
      const q = QUADRANTS.find((item) => item.key === todayTask.quadrant);
      const fitsFocus = !simpleMode && taskFitsFocus(todayTask);
      return {
        key: "",
        text: `Tarefa de hoje aberta: “${todayTask.title}”${q ? ` (${q.label.toLowerCase()})` : ""}${fatalLabel(todayTask, state.simDate) ? `, ${fatalLabel(todayTask, state.simDate)}` : ""}.${fitsFocus ? "" : " Rápida: faz agora ou remarca."}`,
        actionLabel: fitsFocus ? focusLabel : null,
        actionKind: fitsFocus ? "focus" : null,
        task: todayTask,
        dismissKeys: [typeKey("today-task")],
        actionDismissKeys: [typeKey(`today-task:${todayTask.id}`)],
      };
    }
  }

  /* fim do dia sem correr, com o hábito em risco (20/12/2026):
     ele percebe, pergunta e ajuda — corrida leve conta, e se
     já correu é só responder "já corri" que marca aqui. Risco
     de verdade: falta na semana e os dias que restam (hoje
     incluído) mal cobrem o que falta, ou o dia ainda não
     fechou e correr é um dos que faltam. */
  if (!typeDismissed("fim-dia-corrida") && nowHour >= 18) {
    const runHabit = state.habits.find(
      (h) => h.icon === "run" && !h.doneToday && h.weekTarget > 0,
    );
    if (runHabit) {
      const missingWeek = Math.max(0, runHabit.weekTarget - runHabit.weekDone);
      const weekday = new Date(`${state.simDate}T12:00:00`).getDay();
      const daysLeftInWeek = weekday === 0 ? 1 : 8 - weekday;
      const atRisk =
        missingWeek > 0 &&
        (missingWeek >= daysLeftInWeek || !state.todayClosed);
      if (atRisk) {
        return {
          key: "",
          text: `Fim do dia e você ainda não correu. ${runHabit.name} está ${runHabit.weekDone} de ${runHabit.weekTarget} na semana — se não for hoje, ${missingWeek >= daysLeftInWeek ? "a semana não fecha" : "a semana aperta"}. Quer ajuda? Uma corrida leve conta.`,
          actionLabel: "Ver hábitos",
          actionKind: "habitos",
          task: null,
          dismissKeys: [typeKey("fim-dia-corrida")],
          actionDismissKeys: [typeKey("fim-dia-corrida")],
          question: { kind: "meta-dia", habitIds: [runHabit.id] },
          blocks: [
            {
              tone: "atencao",
              title: "Fim do dia · corrida",
              items: [
                `${runHabit.name} · semana ${runHabit.weekDone} de ${runHabit.weekTarget}`,
                missingWeek >= daysLeftInWeek
                  ? "Se não for hoje, a semana não fecha"
                  : "Se não for hoje, a semana aperta",
              ],
              actions: [
                { label: "Já corri", command: "Já corri" },
                { label: "Hoje não dá", command: "Hoje não dá" },
              ],
            },
          ],
        };
      }
    }
  }

  /* desafio cumprido com bônus esperando: dopamina com endereço
     (só no Completo) */
  if (!simpleMode && !typeDismissed("challenge-claim")) {
    const claimable = claimableChallenges(state);
    if (claimable.length > 0) {
      const total = claimable.reduce((sum, c) => sum + c.bonus, 0);
      return {
        key: "",
        text: `Você cumpriu ${claimable.length === 1 ? `o desafio “${claimable[0]?.title}”` : `${claimable.length} desafios`}! Tem +${total} pontos esperando resgate em Juntos → Desafios.`,
        actionLabel: "Ver desafios",
        actionKind: "desafios",
        task: null,
        dismissKeys: [typeKey("challenge-claim")],
        actionDismissKeys: [typeKey("challenge-claim")],
      };
    }
  }
  /* desafio terminando hoje e perto da meta: empurrão final */
  if (!simpleMode && !typeDismissed("challenge-ending")) {
    const ending = activeChallenges(state)
      .filter((c) => c.kind === "tempo-atividade" && c.endDate === state.simDate)
      .map((challenge) => {
        const mine = challenge.participants.find((p) => p.id === "me");
        const progress = mine ? challengeProgress(state, mine, challenge) : null;
        return { challenge, progress };
      })
      .filter(
        (item) =>
          item.progress &&
          !item.progress.completed &&
          item.progress.done / item.progress.target >= 0.5,
      )[0];
    if (ending?.progress) {
      const unit = challengeMetricUnit(ending.challenge);
      const missing = ending.progress.target - ending.progress.done;
      return {
        key: "",
        text: `Desafio “${ending.challenge.title}” termina hoje: faltam ${formatChallengeValue(missing, unit)} ${unit} para +${ending.challenge.bonus} pontos. Dá tempo!`,
        actionLabel: "Ver desafio",
        actionKind: "desafios",
        task: null,
        dismissKeys: [typeKey("challenge-ending")],
        actionDismissKeys: [typeKey("challenge-ending")],
      };
    }
  }
  /* revisão pendente não é mais aviso da conversa: virou o
     lembrete programável da Personalização (padrão 19:30),
     notificação lá em cima que abre direto a Revisão, sem
     alerta na tela e sem abrir o assistente (20/12/2026) */
  if (!typeDismissed("goal") && !state.todayClosed) {
    const missing = Math.max(1, state.goalTarget - doneCount);
    return {
      key: "",
      text: `Meta do dia aberta: ${missing === 1 ? "falta 1 hábito" : `faltam ${missing} hábitos`} para manter a corrente.`,
      actionLabel: null,
      actionKind: null,
      task: null,
      dismissKeys: [typeKey("goal")],
      actionDismissKeys: [typeKey("goal")],
    };
  }
  if (!typeDismissed("friend")) {
    const friend = state.friends.find((f) => f.doneToday !== false && !f.cheered);
    if (friend) {
      return {
        key: "",
        text: `${friend.name} já fez hoje: ${friend.action.toLowerCase()}. Incentiva?`,
        actionLabel: "Incentivar",
        actionKind: "juntos",
        task: null,
        dismissKeys: [typeKey("friend")],
        actionDismissKeys: [typeKey("friend")],
      };
    }
  }
  return null;
}


/* selo "Em breve" do que ainda é prévia: Marketplace (em
   Comunidades) e programa de afiliados (no Eu) */
