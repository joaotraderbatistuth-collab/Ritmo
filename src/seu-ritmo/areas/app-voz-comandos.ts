/* Comandos de voz: entende e executa qualquer coisa do app falando — lançar, marcar, criar, mover, resumir, cobrar — com confirmação para dinheiro e apagar. O entendimento mora em areas/navegacao-e-voz.ts; aqui só executa chamando as ações das áreas. No real, o mesmo executor roda sobre a API de cada módulo. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { isAssistantWeekSummaryAsk } from "./assistente";
import { assistantOpener, assistantWeekSummary } from "./assistente-logica";
import { mondayKeyOf } from "./atividades-regras";
import type { NewActivityInput } from "./atividades-tipos";
import type { PersonalizacaoSection } from "./compartilhado";
import { COMMUNITY_COLORS } from "./comunidades-exemplos";
import type { Community } from "./comunidades-tipos";
import { activeChallenges, challengeDeadlineLabel, challengeMetricDef, challengeNote, challengePeriodDef, challengePeriodEnd, formatChallengeValue, questMetricValue, type ChallengeMetric, type ChallengePeriod, type FriendChallenge } from "./desafios-regras";
import { freeUnlockOpened, isSimpleMode, type SimState } from "./estado";
import { financeTotals, recurringDueText, recurringFirstDate, simulationReferenceDate, upcomingRecurring } from "./financas-regras";
import type { FinEntry } from "./financas-tipos";
import { focusCompleted, focusDayStats, focusMonthStats, focusPaused, focusResumed, type FocusDailyLink } from "./foco";
import { FOCUS_TOTAL_VOICE_NOTICE } from "./foco-total";
import { addDaysKey, formatBrazilianReal, formatClock, formatSignedBrazilianReal, sessionCountLabel, simulationDateLabel } from "./formatacao";
import { flameName, levelInfo, leveledUpName } from "./gamificacao";
import type { Habit, IconKey } from "./habitos-tipos";
import type { BigGoal } from "./metas-tipos";
import { DAILY_POINT_CAPS, POINTS } from "./moedas";
import { HABIT_VOICE, NUM_WORDS, capitalize, financeDescription, findVoiceTask, inferCategory, matchHabit, normalizeVoice, parseQuadrantVoice, parseVoiceAmount, parseVoiceDate, parseVoiceTime, type Tab, type ToolView, type VoiceResult, type VoiceTarget } from "./navegacao-e-voz";
import { DEFAULT_QUADRANT, QUADRANTS, boardStages, ensureAvulsaBoard, firstOpenStageId, flagsLabel, formatTimeLabel, quadrantFlags, stageLabel, type BoardCard, type ColKey, type QuadrantKey } from "./quadros-regras";
import type { RankingTab } from "./ranking";
import { applyGain, awardTaskCompletion, awardedTodayCount, bumpMission, taskAwardedToday } from "./recompensas";
import { blankReview, reviewDateLabel, type ReviewEntry } from "./revisao-regras";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface CriarExecutorDeVozEntrada {
  stateRef: RefObject<SimState>;
  closeDay: (next: SimState, prevPoints?: number) => SimState;
  pendingVoiceConfirmRef: RefObject<string | null>;
  commit: (nextInput: SimState) => void;
  openChamas: () => void;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  tab: Tab;
  openCalendar: () => void;
  openRanking: (tab?: RankingTab) => void;
  openGoals: (goalId?: string | undefined) => void;
  openHabits: () => void;
  setBadgesOpen: Dispatch<SetStateAction<boolean>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  setEvolutionOpen: Dispatch<SetStateAction<boolean>>;
  goEuPerfil: () => void;
  setPublicProfileOpen: Dispatch<SetStateAction<boolean>>;
  openAjuda: () => void;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  openPrivateMessages: (personId?: string | null | undefined) => void;
  openAssistant: () => void;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  goEuGeral: () => void;
  openSettings: (section?: PersonalizacaoSection | undefined) => void;
  goVoiceTarget: (target: VoiceTarget) => void;
  setNowMs: Dispatch<SetStateAction<number>>;
  setFocusNotice: Dispatch<SetStateAction<{ kind: "done" | "info"; text: string; } | null>>;
  setFocusTotalPrompt: Dispatch<SetStateAction<{ minutes: number; link: FocusDailyLink | null; goToClock: boolean; notice?: string | undefined; } | null>>;
  registerActivity: (input: NewActivityInput) => string;
  syncDayWithHabits: (next: SimState, prevPoints: number) => SimState;
  markHabitDone: (base: SimState, habitId: string) => SimState;
}

export function criarExecutorDeVoz({ stateRef, closeDay, pendingVoiceConfirmRef, commit, openChamas, openTool, tab, openCalendar, openRanking, openGoals, openHabits, setBadgesOpen, setTab, setEvolutionOpen, goEuPerfil, setPublicProfileOpen, openAjuda, setInboxOpen, openPrivateMessages, openAssistant, setSearchOpen, goEuGeral, openSettings, goVoiceTarget, setNowMs, setFocusNotice, setFocusTotalPrompt, registerActivity, syncDayWithHabits, markHabitDone }: CriarExecutorDeVozEntrada) {
  function executeVoiceCommand(rawInput: string, confirmed = false): VoiceResult {
    const raw = rawInput.trim();
    const text = normalizeVoice(raw);
    const s = stateRef.current;
    const notUnderstood = (message: string): VoiceResult => ({ ok: false, message });

    function closeWith(next: SimState, base: string): VoiceResult {
      const closed = closeDay(next, s.points);
      if (isSimpleMode(s)) {
        return {
          ok: true,
          message: `${base} Dia fechado: ${closed.streak} dias seguidos e a chama acesa.`,
          target: { tab: "hoje" },
        };
      }
      const info = levelInfo(closed.points);
      const grown = leveledUpName(s.points, closed.points);
      return {
        ok: true,
        message: grown
          ? `${base} Dia fechado: ${closed.streak} dias de corrente e +${closed.points - s.points} pontos. Você virou ${grown}!`
          : `${base} Dia fechado: ${closed.streak} dias de corrente e +${closed.points - s.points} pontos${
              info.next ? ` — faltam ${info.missing} para virar ${info.next.name}` : ""
            }.`,
        target: { tab: "hoje" },
      };
    }

    if (!text) return notUnderstood("Não ouvi nenhum comando. Tenta um dos exemplos abaixo.");

    /* confirmação de dinheiro/apagar: "confirmo" executa o que
       estava guardado, "cancela" desiste sem tocar em nada */
    if (pendingVoiceConfirmRef.current && !confirmed) {
      if (/^(confirmo|confirma|sim|pode|isso|ok)\b/.test(text)) {
        const pending = pendingVoiceConfirmRef.current;
        pendingVoiceConfirmRef.current = null;
        return executeVoiceCommand(pending, true);
      }
      if (/^(cancela|cancelar|nao|desiste|deixa)\b/.test(text)) {
        pendingVoiceConfirmRef.current = null;
        return { ok: true, message: "Cancelado — não fiz nada. Quando quiser, é só falar de novo." };
      }
      pendingVoiceConfirmRef.current = null;
    }
    /* Modo Simples: pedir área do Completo não abre em silêncio
       nem executa escondido — explica e aponta o botão do topo */
    if (isSimpleMode(s)) {
      const completeOnly: { pattern: RegExp; what: string }[] = [
        { pattern: /\b(ranking|liga|divisao|passe do mes|competicao)\b/, what: "O Ranking" },
        { pattern: /\b(selos?|medalhas?)\b/, what: "Os selos" },
        ...(freeUnlockOpened(s, "baus")
          ? [{ pattern: /\b(evolucao|missoes|missao|planta|arvore)\b/, what: "A planta e as missões" }]
          : [{ pattern: /\b(evolucao|missoes|missao|bau|bauzinho|planta|arvore)\b/, what: "A planta, as missões e os baús" }]),
        { pattern: /\b(quantos pontos|meu nivel|que nivel|qual (e )?meu nivel)\b/, what: "Os pontos e o nível da planta" },
        { pattern: /\bdesafios?\b/, what: "Os Desafios" },
        { pattern: /\b(jogos?|quiz|duelo)\b/, what: "Os Jogos" },
        { pattern: /\b(marketplace|anuncios?)\b/, what: "O Marketplace" },
        { pattern: /\b(afiliados?|comissao)\b/, what: "O programa de afiliados" },
        ...(freeUnlockOpened(s, "foco")
          ? []
          : [{ pattern: /\bfoco do dia\b/, what: "O Foco do dia" }]),
        ...(freeUnlockOpened(s, "revisao")
          ? []
          : [{ pattern: /\b(revisao|diario)\b/, what: "A revisão do dia" }]),
        { pattern: /\b(quadros?|cartao|cartoes|kanban)\b/, what: "Os Quadros" },
        ...(freeUnlockOpened(s, "atividades")
          ? []
          : [{ pattern: /\b(atividades?|strava)\b/, what: "As Atividades" }]),
        { pattern: /\betiquetas?\b/, what: "A área de etiquetas" },
        { pattern: /\b(retrospectiva|resumo do mes)\b/, what: "A retrospectiva do mês" },
        ...(freeUnlockOpened(s, "vida")
          ? []
          : [{ pattern: /\b(vida em semanas|vida em quadrinhos|dias vividos|dias restantes)\b/, what: "Sua Vida em Semanas" }]),
        { pattern: /\b(historico das chamas|chamas|pagina da chama)\b/, what: "A página da chama" },
        { pattern: /\bconquistas\b/, what: "A aba Conquistas" },
      ];
      const hit = completeOnly.find((item) => item.pattern.test(text));
      const focoIntent =
        /\bfoco\b/.test(text) &&
        !/\bfoco do dia\b/.test(text) &&
        !/\b(cria|criar|adiciona|adicionar)\b[^.]*\b(habito|meta|tarefa|comunidade)\b/.test(text);
      const constanciaHabitos =
        (/\bcalendario\b/.test(text) && !/\b(tarefas?|prazos?|matriz)\b/.test(text)) ||
        /\bconstancia\b/.test(text);
      const what = hit?.what ?? (focoIntent ? "O Foco rápido" : constanciaHabitos ? "Minha constância" : null);
      if (what) {
        /* módulo de baú: sem ordem fixa — em cada baú a pessoa
           escolhe entre os que faltam (20/12/2026, à noite) */
        const trailNote = [
          "O Foco do dia",
          "As Atividades",
          "A revisão do dia",
          "Sua Vida em Semanas",
        ].includes(what)
          ? " No gratuito, libera num baú embaixo na Hoje: em cada baú você escolhe entre os módulos que ainda faltam o que faz mais sentido para você, e o que sobrar fica para os próximos."
          : what.includes("baús")
            ? " No gratuito, os baús ficam embaixo na Hoje: subir de estágio rende um baú e você escolhe entre os módulos que faltam."
            : "";
        return {
          ok: true,
          message: `${what} fica no Modo Completo, junto de bônus e descontos.${trailNote} Toque em Completo no botão no topo de tudo para conhecer o plano — seu progresso continua guardado.`,
          target: { tab: "hoje" },
          showTarget: false,
        };
      }
    }
    const isMoneyCommand =
      /\b(gastei|paguei|comprei|recebi|ganhei|entrou|saiu|entrada|saida|despesa|receita)\b/.test(text) && /\d/.test(text);
    const isDeleteCommand = /\b(apaga|apagar|exclui|excluir|deleta|deletar|remove|remover)\b/.test(text);
    if (!confirmed && (isMoneyCommand || isDeleteCommand)) {
      pendingVoiceConfirmRef.current = raw;
      return {
        ok: true,
        message: `Antes de ${isDeleteCommand ? "apagar" : "lançar dinheiro"}, confirma para mim: “${raw}”. Diga “confirmo” para fazer ou “cancela” para desistir. Depois de feito, aparece o botão Desfazer.`,
      };
    }
    if (confirmed && isDeleteCommand) {
      const found = findVoiceTask(s, text);
      if (!found) {
        return notUnderstood(
          "Não achei essa tarefa para apagar. Fala o nome dela do jeito que está na lista, ex.: “apaga a tarefa marcar dentista”.",
        );
      }
      commit({
        ...s,
        boards: s.boards.map((b) =>
          b.id === found.board.id
            ? { ...b, cards: b.cards.filter((c) => c.id !== found.card.id) }
            : b,
        ),
      });
      return {
        ok: true,
        message: `Tarefa “${found.card.title}” excluída. Se foi engano, toca em Desfazer aí embaixo.`,
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }

    // navegar: "abre juntos", "vai pra ferramentas", "abre finanças"…
    const navVerb = /^(abre|abrir|vai|ir|volta|voltar|mostra|mostrar|leva|me leva|quero ver|entra|entrar|navega)\b/.test(text);
    if (navVerb && /\b(chamas?|historico das chamas)\b/.test(text)) {
      openChamas();
      return {
        ok: true,
        message: "Abrindo a página da chama: como ela funciona e a sequência das chamas, da Faísca ao Deus da Constância, com nomes e evolução.",
        target: { tab: "hoje" },
        showTarget: false,
      };
    }
    if (navVerb && /\bcalendario\b/.test(text) && /\b(tarefas?|prazos?|matriz)\b/.test(text)) {
      openTool("tarefas", tab);
      return {
        ok: true,
        message: "Abrindo Tarefas: o calendário de tarefas e prazos fica logo abaixo da matriz, com as bolinhas numeradas e a legenda.",
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }
    if (navVerb && (/\bcalendario\b/.test(text) || /\bconstancia\b/.test(text))) {
      openCalendar();
      return {
        ok: true,
        message: "Abrindo Minha constância: o mês de cada hábito logo abaixo dele, com os dias cumpridos e os que escaparam — dá para minimizar o que você não quiser ver.",
        target: { tab: "hoje" },
        showTarget: false,
      };
    }
    if (navVerb && /\b(ranking|liga|divisao|passe|conquistas|competicao)\b/.test(text)) {
      openRanking();
      return {
        ok: true,
        message: "Abrindo o Ranking: grupo, sua divisão e passe do mês, com a explicação do que pontua e os pesos no final. Selo é na área de selos.",
        target: { tab: "hoje" },
        showTarget: false,
      };
    }
    if (navVerb && /\b(metas?|planos? criados?|meus planos)\b/.test(text)) {
      openGoals();
      return {
        ok: true,
        message: "Abrindo Meus planos: entre e vá dando check nos passos.",
        target: { tab: "hoje" },
        showTarget: false,
      };
    }
    /* áreas sobrepostas: a voz conhece todas, não só as abas */
    const overlayNav: {
      pattern: RegExp;
      message: string;
      open: () => void;
    }[] = [
      { pattern: /\bhabitos?\b|\belos?\b/, message: "Abrindo Hábitos: o dia a dia para marcar e acompanhar os tracinhos da semana.", open: () => openHabits() },
      { pattern: /\bselos?\b|\bmedalhas?\b/, message: "Abrindo a área única de selos: incentivar, fazer, comunidade, marcos e reconhecimento, com regras e progresso.", open: () => setBadgesOpen(true) },
      { pattern: /\bevolucao\b|\bmissoes\b|\bmissao\b|\bbau\b|\bbauzinho\b/, message: isSimpleMode(s) ? "Seus baús ficam na Hoje, abaixo dos atalhos: lá está a trilha e o próximo baú." : "Abrindo evolução e missões: sua planta, as missões da semana e os baús.", open: () => { if (isSimpleMode(s)) setTab("hoje"); else setEvolutionOpen(true); } },
      { pattern: /\bfoto de perfil\b|\bnome do perfil\b|\btrocar (a )?foto\b|\bmudar (o )?nome\b/, message: "Abrindo o Eu na aba Perfil: suas informações, foto e nome, e seus hábitos para mexer.", open: () => goEuPerfil() },
      { pattern: /\bdepoimentos?\b|\bperfil publico\b|\bmeu perfil\b|\bperfil\b/, message: isSimpleMode(s) ? "Abrindo seu perfil público, como as pessoas veem você: chama, elogios e depoimentos." : "Abrindo seu perfil público, como as pessoas veem você: ranking, planta, selos, elogios e depoimentos.", open: () => setPublicProfileOpen(true) },
      { pattern: /\bglossario\b|\bmapa do aplicativo\b|\bmapa de navegacao\b|\bseguranca\b|\bbloqueios?\b|\bdenuncias?\b/, message: "Abrindo Ajuda e segurança: glossário curto, mapa do aplicativo e os avisos de segurança, tudo junto.", open: () => openAjuda() },
      { pattern: /\bcaixa de mensagens\b|\bnotificacoes\b|\bnotificacao\b|\bcorreio\b|\bavisos\b/, message: "Abrindo suas notificações: avisos de mensagens privadas, elogios, incentivos e comentários. Tocar num aviso de mensagem abre a área de mensagens privadas.", open: () => setInboxOpen(true) },
      { pattern: /\bmensagens privadas\b|\bmensagem privada\b|\bmensagens\b|\bmensagem\b|\bconversas\b|\bconversa\b/, message: "Abrindo suas mensagens privadas: as pessoas à esquerda e a conversa ao lado, para ler e responder por lá.", open: () => openPrivateMessages() },
      { pattern: /\bassistente\b/, message: "Abrindo o Assistente pessoal: ele conversa, cobra com contexto, lança sem navegar e resume a semana em uma frase.", open: () => openAssistant() },
      { pattern: /\bbusca\b|\bbuscar\b|\bpesquisa\b|\blupa\b/, message: "Abrindo a busca rápida: escreve o que procura e cai direto no lugar.", open: () => setSearchOpen(true) },
      { pattern: /\bconectores?\b|\bgoogle agenda\b|\bgoogle sheets\b|\bplanilha de gastos\b/, message: isSimpleMode(s) ? "Abrindo os Conectores, no Eu, aba Geral, em Minha conta: Google Agenda e Google Sheets, com conectar, sincronizar e importar arquivo." : "Abrindo os Conectores, no Eu, aba Geral, em Minha conta: Google Agenda, Google Sheets e Strava, com conectar, sincronizar e importar arquivo.", open: () => goEuGeral() },
      { pattern: /\bconfiguracoes\b|\bpersonalizacao\b|\bajustes\b|\bpersonalizar\b/, message: isSimpleMode(s) ? "Abrindo a Personalização: quantos hábitos fecham o dia e os atalhos da tela inicial, do seu jeito. Suas informações e hábitos ficam no Eu, aba Perfil; conectores, backup e Ajuda e segurança, na aba Geral." : "Abrindo a Personalização: quantos hábitos fecham o dia, etiquetas, cartões, atalhos e opções do botão +, com atalho para os Conectores. Suas informações e hábitos ficam no Eu, aba Perfil; conectores, backup e Ajuda e segurança, na aba Geral.", open: () => openSettings() },
    ];
    if (navVerb) {
      const overlay = overlayNav.find((o) => o.pattern.test(text));
      if (overlay) {
        overlay.open();
        return {
          ok: true,
          message: overlay.message,
          target: { tab: "hoje" },
          showTarget: false,
        };
      }
    }
    if (navVerb) {
      const destinations: { pattern: RegExp; label: string; target: VoiceTarget }[] = [
        { pattern: /\bvida em quadrinhos\b|\bvida em semanas\b|\bquadrinhos\b|\bdias vividos\b|\bdias restantes\b/, label: "Sua Vida em Semanas", target: { tab: "ferramentas", toolView: "vida" } },
        { pattern: /\brevisao\b|\bdiario\b/, label: "Revisão do dia", target: { tab: "ferramentas", toolView: "revisao" } },
        { pattern: /\bfoco do dia\b|\buma coisa importante\b/, label: "Foco do dia", target: { tab: "ferramentas", toolView: "foco-do-dia" } },
        { pattern: /\bfoco\b/, label: "Sessão de foco rápido", target: { tab: "ferramentas", toolView: "foco" } },
        { pattern: /\bfinancas?\b|\bdinheiro\b/, label: "Finanças", target: { tab: "ferramentas", toolView: "financas" } },
        { pattern: /\btarefas?\b|\bmatriz\b|\beisenhower\b/, label: "Tarefas", target: { tab: "ferramentas", toolView: "tarefas" } },
        { pattern: /\bquadros?\b/, label: "Quadros", target: { tab: "ferramentas", toolView: "quadros" } },
        { pattern: /\batividades?\b|\bstrava\b|\bcorrida\b/, label: "Atividades", target: { tab: "ferramentas", toolView: "atividades" } },
        { pattern: /\bferramentas?\b/, label: "Ferramentas", target: { tab: "ferramentas", toolView: "menu" } },
        { pattern: /\bmarketplace\b|\banuncios?\b|\bcomprar\b|\bvender\b/, label: "Marketplace, na Praça", target: { tab: "comunidades", comunidadesPart: "marketplace" } },
        { pattern: /\bafiliados?\b|\bindicacoes\b|\bcomissao\b/, label: "Programa de afiliados, no Eu", target: { tab: "eu", afiliados: true } },
        { pattern: /\bcomunidades?\b|\bforum\b|\btopicos?\b/, label: "Comunidades, no fórum", target: { tab: "comunidades", comunidadesPart: "forum" } },
        { pattern: /\bdesafios?\b/, label: "Desafios, no Juntos", target: { tab: "juntos", juntosPart: "desafios" } },
        { pattern: /\bvitorias?\b|\bfeed\b/, label: "Vitórias, no Juntos", target: { tab: "juntos", juntosPart: "vitorias" } },
        { pattern: /\bretrospectiva\b|\bresumo do mes\b/, label: "Retrospectiva do mês, na área Eu", target: { tab: "eu" } },
        { pattern: /\bjuntos\b|\bpessoas\b|\bamigos\b/, label: "Juntos, nas Vitórias", target: { tab: "juntos", juntosPart: "vitorias" } },
        { pattern: /\bhoje\b|\binicio\b/, label: "Hoje", target: { tab: "hoje" } },
        { pattern: /\barvore\b|\bplanta\b|\bnivel\b|\bpontos\b|\beu\b/, label: "Eu", target: { tab: "eu" } },
      ];
      const dest = destinations.find((d) => d.pattern.test(text));
      if (dest) {
        goVoiceTarget(dest.target);
        return { ok: true, message: `Abrindo ${dest.label}.`, target: dest.target, showTarget: false };
      }
      return notUnderstood(isSimpleMode(s) ? "Abrir o quê? Dá para dizer: “abre juntos”, “abre comunidades”, “abre finanças”, “abre hábitos”, “abre meu perfil”, “abre mensagens privadas”, “abre notificações” ou “vai pra hoje”." : "Abrir o quê? Dá para dizer: “abre juntos”, “abre comunidades”, “abre finanças”, “abre hábitos”, “abre selos”, “abre meu perfil”, “abre mensagens privadas”, “abre notificações” ou “vai pra hoje”.");
    }

    // diário e revisão do dia: "quero fazer minha revisão", "anota no diário que..."
    if (/\b(revisao|diario)\b/.test(text)) {
      const revisaoTarget: VoiceTarget = { tab: "ferramentas", toolView: "revisao" };
      if (/\bquantas\b|\bquantos\b/.test(text)) {
        const count = s.reviews.length;
        return {
          ok: true,
          message:
            count === 0
              ? "Nenhuma revisão registrada ainda. Quer fazer a de hoje? É só dizer “quero fazer minha revisão”."
              : `Você tem ${count} ${count === 1 ? "revisão registrada" : "revisões registradas"} no diário. A mais recente é de ${reviewDateLabel(s.reviews[0]?.date ?? s.simDate, s.simDate).toLowerCase()}.`,
          target: revisaoTarget,
        };
      }
      if (/\b(anota|anotar|escreve|escrever|registra|registrar)\b/.test(text)) {
        const noteMatch = raw.match(/(?:que|:)\s+(.+)$/i);
        const note = (noteMatch?.[1] ?? "").replace(/[.!?]+$/, "").trim();
        if (note) {
          const today = s.simDate;
          const existing = s.reviews.find((r) => r.date === today);
          const entry: ReviewEntry = existing
            ? {
                ...existing,
                notes: existing.notes ? `${existing.notes}\n${capitalize(note)}` : capitalize(note),
                updatedAt: new Date().toISOString(),
              }
            : {
                ...blankReview(today),
                id: `rev-${today}`,
                notes: capitalize(note),
                updatedAt: new Date().toISOString(),
              };
          commit({
            ...s,
            reviews: [entry, ...s.reviews.filter((r) => r.date !== today)].sort((a, b) =>
              b.date.localeCompare(a.date),
            ),
          });
          return {
            ok: true,
            message: `Anotei no diário de hoje: “${capitalize(note)}”. Dá para revisar e completar quando quiser.`,
            target: revisaoTarget,
          };
        }
      }
      goVoiceTarget(revisaoTarget);
      return {
        ok: true,
        message: "Abrindo o diário e revisão do dia. Começa pelas escalas de energia, humor e consegui fazer o que planejei hoje — o resto é opcional.",
        target: revisaoTarget,
        showTarget: false,
      };
    }

    // desafio por tempo e atividade: "cria desafio de corrida de 21 dias",
    // "desafio relâmpago de foco", "cria desafio de tarefas da semana"
    if (/\bdesafios?\b/.test(text) && /\b(cria|criar|comeca|comecar|quero|monta|montar|novo)\b/.test(text)) {
      const metric: ChallengeMetric = /\b(corrida|correr|km)\b/.test(text)
        ? "corrida"
        : /\bfoco\b/.test(text)
          ? "foco"
          : /\btarefas?\b/.test(text)
            ? "tarefas"
            : /\b(incentiv|parabens)\b/.test(text)
              ? "incentivos"
              : /\b(revisao|diario)\b/.test(text)
                ? "revisoes"
                : /\belogios?\b/.test(text)
                  ? "elogios"
                  : /\bpontos?\b/.test(text)
                    ? "pontos"
                    : /\b(movimento|treino|atividade|exercicio)\b/.test(text)
                      ? "movimento"
                      : "corrida";
      const period: ChallengePeriod = /\b(21 dias|vinte e um dias)\b/.test(text)
        ? "21-dias"
        : /\b(relampago|hoje)\b/.test(text)
          ? "hoje"
          : /\bfim de semana\b/.test(text)
            ? "fim-de-semana"
            : "semana";
      const metricDef = challengeMetricDef(metric);
      const periodDef = challengePeriodDef(period);
      if (!metricDef || !periodDef) return notUnderstood("Não consegui montar esse desafio. Tenta: “cria desafio de corrida de 21 dias”.");
      if (
        activeChallenges(s).some(
          (c) => c.kind === "tempo-atividade" && c.metric === metric && c.period === period,
        )
      ) {
        return {
          ok: true,
          message: `Já tem um desafio de ${metricDef.label.toLowerCase()} (${periodDef.label.toLowerCase()}) rolando. Cumpre esse primeiro!`,
          target: { tab: "juntos", juntosPart: "desafios" },
        };
      }
      const target = metricDef.targets[period];
      const title = `${periodDef.label} de ${metricDef.label.toLowerCase()}`;
      const goalLabel = `${formatChallengeValue(target, metricDef.unit)} ${metricDef.unit} de ${metricDef.label.toLowerCase()}`;
      const closeFriends = s.friends.filter((f) => f.close);
      const challenge: FriendChallenge = {
        id: `desafio-${Date.now()}`,
        title,
        weekKey: mondayKeyOf(s.simDate),
        bonus: periodDef.bonus,
        kind: "tempo-atividade",
        metric,
        period,
        startDate: s.simDate,
        endDate: challengePeriodEnd(period, s.simDate),
        baseline: questMetricValue(s, metric),
        participants: [
          { id: "me", goalLabel, done: 0, target },
          ...closeFriends.map((friend) => ({ id: friend.id, goalLabel, done: 0, target })),
        ],
      };
      commit({ ...s, challenges: [...s.challenges, challenge] });
      return {
        ok: true,
        message: `Desafio criado: ${title} — ${goalLabel}, ${challengeDeadlineLabel(s, challenge)}, com ${closeFriends.length} amigos próximos. Cumprindo, +${periodDef.bonus} pontos. Seu progresso anda sozinho conforme você faz.`,
        target: { tab: "juntos", juntosPart: "desafios" },
      };
    }

    // incentivar: "dá parabéns pra Ana"
    if (/\b(parabens|parabeniza|parabenizar|incentiva|incentivar|incentivo)\b/.test(text)) {
      const friend = s.friends.find((f) => {
        const full = normalizeVoice(f.name);
        const first = full.split(" ")[0] ?? full;
        return text.includes(full) || new RegExp(`\\b${first}\\b`).test(text);
      });
      if (!friend) {
        const names = s.friends.map((f) => f.name.split(" ")[0]).join(", ");
        return notUnderstood(`Não achei essa pessoa. Hoje dá para incentivar: ${names}. Ex.: “dá parabéns pra ${s.friends[0]?.name.split(" ")[0] ?? "Ana"}”.`);
      }
      if (friend.cheered) {
        return {
          ok: true,
          message: `Você já incentivou ${friend.name} hoje: “${friend.cheerMessage ?? friend.phrase}”`,
          target: { tab: "juntos", juntosPart: "vitorias" },
        };
      }
      const customMatch = raw.match(/(?:dizendo|falando)\s+(.+)$/i);
      const message = customMatch?.[1]?.trim().replace(/[.!?]+$/, "") || friend.phrase;
      const withinCap = awardedTodayCount(s, "cheer:") < DAILY_POINT_CAPS.cheer;
      commit(
        applyGain(
          {
            ...s,
            friends: s.friends.map((f) => (f.id === friend.id ? { ...f, cheered: true, cheerMessage: message } : f)),
            missions: bumpMission(s, "cheer"),
            cheersGivenTotal: s.cheersGivenTotal + 1,
            habitAwarded: withinCap ? [...s.habitAwarded, `cheer:${friend.id}`] : s.habitAwarded,
          },
          withinCap ? POINTS.cheer : 0,
        ),
      );
      return {
        ok: true,
        message: isSimpleMode(s)
          ? `Parabéns enviado para ${friend.name}: “${message}”`
          : `Parabéns enviado para ${friend.name}: “${message}”${withinCap ? ` (+${POINTS.cheer} pontos para a sua planta)` : " — incentivo dado; os pontos de incentivo de hoje já bateram o teto"}`,
        target: { tab: "juntos", juntosPart: "vitorias" },
      };
    }

    // foco rápido: "inicia foco de 25 minutos", "pausa o foco", "conclui a sessão"
    if (
      /\bfoco\b/.test(text) ||
      (/\bsessao\b/.test(text) &&
        /\b(pausa|pausar|continua|continuar|conclui|concluir|termina|terminar|cancela|cancelar|inicia|iniciar|comeca|comecar|quantas)\b/.test(text))
    ) {
      const focoTarget: VoiceTarget = { tab: "ferramentas", toolView: "foco" };
      const timer = s.focusTimer;
      const remainingNow = timer
        ? timer.running && timer.endsAt
          ? Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000))
          : timer.remainingSec
        : 0;

      if (/\bquantas\b|\bquantos\b/.test(text)) {
        const stats = focusMonthStats(s.focusSessions, simulationReferenceDate(s.simDate));
        const todayStats = focusDayStats(s.focusSessions, s.simDate);
        return {
          ok: true,
          message:
            stats.count === 0
              ? "Nenhuma sessão de foco rápido neste mês ainda. Quer começar uma de 25 minutos?"
              : `Hoje: ${sessionCountLabel(todayStats.count)}, ${todayStats.minutes} minutos. No mês: ${sessionCountLabel(stats.count)}, ${stats.minutes} minutos no total.`,
          target: focoTarget,
        };
      }
      if (/\b(pausa|pausar)\b/.test(text) || /\bpara (o|a) (foco|sessao)\b/.test(text)) {
        const next = focusPaused(s);
        if (!next) {
          return {
            ok: true,
            message: timer ? "A sessão já está pausada." : "Não há sessão de foco em andamento para pausar.",
            target: focoTarget,
          };
        }
        commit(next);
        return {
          ok: true,
          message: `Foco pausado com ${formatClock(next.focusTimer?.remainingSec ?? 0)} restantes. É só dizer “continua o foco”.`,
          target: focoTarget,
        };
      }
      if (/\b(continua|continuar|retoma|retomar|volta)\b/.test(text)) {
        const next = focusResumed(s);
        if (!next) {
          return {
            ok: true,
            message: timer ? "A sessão já está rodando." : "Não há sessão pausada. Dá para dizer “inicia foco de 25 minutos”.",
            target: focoTarget,
          };
        }
        setNowMs(Date.now());
        commit(next);
        return {
          ok: true,
          message: `Foco retomado: ${formatClock(remainingNow)} restantes. Bom foco!`,
          target: focoTarget,
        };
      }
      if (/\b(conclui|concluir|termina|terminar|finaliza|finalizar|encerra|encerrar)\b/.test(text)) {
        /* não conclui antes do tempo: focusCompleted só fecha
           com o timer zerado. Pedir antes só informa quanto
           falta — nada é registrado. */
        const done = focusCompleted(s, simulationReferenceDate(s.simDate).getTime());
        if (!done) {
          return {
            ok: true,
            message: !timer
              ? "Não há sessão de foco em andamento para concluir."
              : timer.running
                ? `Ainda faltam ${formatClock(remainingNow)} para fechar o ciclo de ${timer.minutes} minutos — não dá para concluir antes do tempo. Quando o tempo acabar, registro sozinho. Se quiser parar agora, diz “cancela a sessão”, sem registro.`
                : `A sessão de ${timer.minutes} minutos está pausada, com ${formatClock(remainingNow)} restantes — não dá para concluir antes do tempo. Diz “continua o foco” para fechar o ciclo, ou “cancela a sessão” para parar sem registro.`,
            target: focoTarget,
          };
        }
        commit(done.next);
        const stats = focusMonthStats(done.next.focusSessions, simulationReferenceDate(done.next.simDate));
        setFocusNotice({
          kind: "done",
          text: `Sessão de ${done.session.minutes} min concluída e registrada${done.points > 0 ? ` (+${done.points} pontos)` : ""}. São ${sessionCountLabel(stats.count)} neste mês.${challengeNote(done.next, ["foco"])}`,
        });
        return {
          ok: true,
          message: `Sessão de ${done.session.minutes} minutos concluída e registrada${done.points > 0 ? ` (+${done.points} pontos)` : ""}. São ${sessionCountLabel(stats.count)} neste mês.${challengeNote(done.next, ["foco"])}`,
          target: focoTarget,
        };
      }
      if (/\b(cancela|cancelar|desiste|desistir)\b/.test(text)) {
        if (!timer) {
          return { ok: true, message: "Não há sessão de foco em andamento para cancelar.", target: focoTarget };
        }
        commit({ ...s, focusTimer: null });
        setFocusNotice({ kind: "info", text: "Sessão cancelada, sem registro. Quando quiser, começa outra." });
        return { ok: true, message: "Sessão de foco cancelada, sem registro.", target: focoTarget };
      }
      if (
        /\b(inicia|iniciar|comeca|comecar|quero|faz|fazer|focar)\b/.test(text) ||
        /\bfoco (rapido )?(de )?\d/.test(text)
      ) {
        if (timer) {
          return {
            ok: true,
            message: `Já há uma sessão de ${timer.minutes} minutos ${timer.running ? "em andamento" : "pausada"}, com ${formatClock(remainingNow)} restantes.`,
            target: focoTarget,
          };
        }
        const spoken = parseVoiceAmount(text);
        const minutes = spoken === null ? 25 : Math.round(spoken);
        if (minutes < 1 || minutes > 180) {
          return notUnderstood("Qual duração? As rápidas são 10, 25 ou 50 minutos. Ex.: “inicia foco de 25 minutos”.");
        }
        /* por voz também é antes de começar: abre o aviso do
           foco total com a lista e só começa quando a pessoa
           confirmar que desligou o que tira o foco */
        setFocusTotalPrompt({ minutes, link: null, goToClock: true });
        return {
          ok: true,
          message: `Antes de começar os ${minutes} minutos, abri a lista do foco total. ${FOCUS_TOTAL_VOICE_NOTICE} Quando desligar, toque em começar na tela — aí o ciclo roda e só conta quando o tempo acabar.`,
          target: focoTarget,
        };
      }
      // só "foco": abre a ferramenta
      goVoiceTarget(focoTarget);
      return { ok: true, message: "Abrindo a sessão de foco rápido.", target: focoTarget, showTarget: false };
    }

    // prazo fatal de tarefa existente: "prazo fatal da tarefa X é sexta"
    // ou "coloca prazo fatal sexta na tarefa X" (criar fica mais abaixo)
    if (
      /\bprazo fatal\b/.test(text) &&
      !/\b(cria|criar|adiciona|adicionar|nova|novo)\b/.test(text)
    ) {
      const found = findVoiceTask(s, text);
      const fatalIdx = text.indexOf("prazo fatal");
      const fatalDate = parseVoiceDate(text.slice(fatalIdx), s.simDate);
      if (found && fatalDate) {
        if (found.card.scheduledDate && fatalDate < found.card.scheduledDate) {
          return notUnderstood(
            `O prazo fatal não pode ser antes do prazo para realizar de “${found.card.title}” (${simulationDateLabel(found.card.scheduledDate)}). Diga outra data.`,
          );
        }
        commit({
          ...s,
          boards: s.boards.map((b) =>
            b.id === found.board.id
              ? {
                  ...b,
                  cards: b.cards.map((c) =>
                    c.id === found.card.id
                      ? {
                          ...c,
                          fatalDeadline: fatalDate,
                          dueToday: fatalDate <= s.simDate ? true : c.dueToday,
                        }
                      : c,
                  ),
                }
              : b,
          ),
        });
        return {
          ok: true,
          message: `“${found.card.title}” agora tem prazo fatal ${simulationDateLabel(fatalDate)}. Ela passa a ser ordenada e destacada por ele, e te alerto quando estiver perto.`,
          target: { tab: "ferramentas", toolView: "tarefas" },
        };
      }
      if (found && !fatalDate) {
        return notUnderstood(
          `Qual é o prazo fatal de “${found.card.title}”? Ex.: “prazo fatal da tarefa ${found.card.title} é sexta”.`,
        );
      }
    }

    // remarcar / inserir na agenda: "remarca a tarefa ligar pro banco
    // para amanhã às 9h e insere na agenda"
    const isQuadrantMove =
      /\b(move|mover|muda|mudar|passa|passar|troca|trocar)\b/.test(text) &&
      parseQuadrantVoice(text) !== null &&
      parseVoiceDate(text, s.simDate) === null;
    if (
      !isQuadrantMove &&
      (/\b(remarca|remarcar|reagenda|reagendar|insere|inserir)\b/.test(text) ||
        (/\b(agenda|agendar)\b/.test(text) && /\btarefas?\b/.test(text)))
    ) {
      const found = findVoiceTask(s, text);
      if (!found) {
        const open = s.boards
          .flatMap((b) => b.cards)
          .filter((c) => c.quadrant && c.col !== "done");
        return notUnderstood(
          open.length > 0
            ? `Não achei essa tarefa. Abertas na matriz: ${open.map((c) => c.title).join(", ")}. Ex.: “remarca a tarefa ${open[0]?.title ?? ""} para amanhã às 9h e insere na agenda”.`
            : "Não há tarefas abertas para remarcar. Cria uma primeiro: “cria tarefa ligar pro banco urgente e importante”.",
        );
      }
      const date = parseVoiceDate(text, s.simDate) ?? found.card.scheduledDate ?? null;
      if (!date) {
        return notUnderstood(
          `Para quando remarco “${found.card.title}”? Ex.: “remarca a tarefa ${found.card.title} para amanhã às 9h e insere na agenda”.`,
        );
      }
      const time = parseVoiceTime(text) ?? found.card.scheduledTime;
      const wantsAgenda = /\b(agenda|agendar|insere|inserir)\b/.test(text);
      const refusesAgenda = /\bsem agenda\b|\bnao insere\b|\bnao inserir\b/.test(text);
      const inAgenda = refusesAgenda
        ? false
        : wantsAgenda
          ? true
          : (found.card.inAgenda ?? false);
      commit({
        ...s,
        boards: s.boards.map((b) =>
          b.id === found.board.id
            ? {
                ...b,
                cards: b.cards.map((c) =>
                  c.id === found.card.id
                    ? {
                        ...c,
                        scheduledDate: date,
                        scheduledTime: time,
                        inAgenda,
                        dueToday: date <= s.simDate,
                      }
                    : c,
                ),
              }
            : b,
        ),
      });
      const timeLabel = formatTimeLabel(time);
      return {
        ok: true,
        message: `“${found.card.title}” remarcada para ${simulationDateLabel(date)}${timeLabel ? `, às ${timeLabel}` : ""}${inAgenda ? " e inserida na agenda — te lembro no dia" : ", sem inserir na agenda"}. Ela volta para as Tarefas de hoje quando o dia chegar${inAgenda ? "" : ". Se quiser na agenda, diga “insere a tarefa ${found.card.title} na agenda”"}.`,
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }

    // mover de quadrante: "move a tarefa ligar pro banco para agendar"
    // ou "passa a tarefa X para não urgente e importante"
    if (
      /\b(move|mover|muda|mudar|passa|passar|troca|trocar)\b/.test(text) &&
      parseQuadrantVoice(text)
    ) {
      const target = parseQuadrantVoice(text) as QuadrantKey;
      const found = findVoiceTask(s, text);
      if (!found) {
        const open = s.boards
          .flatMap((b) => b.cards)
          .filter((c) => c.quadrant && c.col !== "done");
        return notUnderstood(
          open.length > 0
            ? `Não achei essa tarefa. Na matriz: ${open.map((c) => c.title).join(", ")}. Ex.: “move a tarefa ${open[0]?.title ?? ""} para agendar”.`
            : "Não há tarefas na matriz para mover. Cria uma primeiro: “cria tarefa ligar pro banco urgente e importante”.",
        );
      }
      const q = QUADRANTS.find((item) => item.key === target);
      if (found.card.quadrant === target) {
        return {
          ok: true,
          message: `“${found.card.title}” já está em ${q?.label ?? target} (${flagsLabel(target)}).`,
          target: { tab: "ferramentas", toolView: "tarefas" },
        };
      }
      commit({
        ...s,
        boards: s.boards.map((b) =>
          b.id === found.board.id
            ? {
                ...b,
                cards: b.cards.map((c) =>
                  c.id === found.card.id
                    ? { ...c, quadrant: target, ...quadrantFlags(target) }
                    : c,
                ),
              }
            : b,
        ),
      });
      return {
        ok: true,
        message: isSimpleMode(s)
          ? `“${found.card.title}” agora está em ${q?.label ?? target} (${flagsLabel(target)}).`
          : `“${found.card.title}” agora está em ${q?.label ?? target} (${flagsLabel(target)}). Já refletiu nos Quadros (${found.board.name}).`,
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }

    // finanças: "gastei 50 no mercado", "recebi 1000",
    // "gastei 1500 de aluguel recorrente todo mês dia 10"
    const addVerb = /\b(adiciona|adicionar|cria|criar|coloca|colocar|inclui|incluir|poe)\b/.test(text);
    const financeVerb = /\b(gastei|paguei|comprei|gasto|despesa|saiu|saida|recebi|ganhei|entrou|entrada|receita)\b/.test(text);
    const launchVerb = /\b(lanca|lancar|registra|registrar)\b/.test(text);
    const recurringVoice =
      /\b(recorrente|mensal|todo mes|todos os meses|todo dia \d{1,2})\b/.test(text);
    /* o dia da recorrência não é o valor: tira "dia 10" antes de ler o valor */
    const amountText = recurringVoice
      ? text.replace(/\b(?:todo\s+)?dia\s+\d{1,2}\b/g, " ")
      : text;
    const amount = parseVoiceAmount(amountText);
    if (
      financeVerb ||
      (launchVerb && amount !== null) ||
      (addVerb && amount !== null && (/\breais\b/.test(text) || recurringVoice))
    ) {
      if (amount === null) {
        return notUnderstood("Ouvi um lançamento, mas faltou o valor. Ex.: “gastei 50 no mercado”, “recebi 1000” ou “gastei 1500 de aluguel recorrente todo mês dia 10”.");
      }
      const type: "in" | "out" = /\b(recebi|ganhei|entrou|entrada|receita)\b/.test(text) ? "in" : "out";
      const category = inferCategory(text, s.categories);
      const desc = financeDescription(raw, type, category)
        .replace(/\b(recorrente|mensal|todo mês|todos os meses|todo dia \d{1,2}|dia \d{1,2})\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
      const recurDayMatch = text.match(/\bdia (\d{1,2})\b/);
      const recurDay = recurringVoice
        ? Math.min(31, Math.max(1, Number(recurDayMatch?.[1] ?? s.simDate.slice(8, 10))))
        : undefined;
      const entryId = `f-${Date.now()}`;
      /* dia futuro neste mês: registra a série sem lançar hoje — a
         primeira ocorrência fica datada no dia certo e só entra no
         saldo quando o dia chegar */
      const first =
        recurringVoice && recurDay !== undefined
          ? recurringFirstDate(s.simDate, recurDay)
          : { date: s.simDate, future: false };
      const entry: FinEntry = {
        id: entryId,
        desc: desc || category,
        amount,
        type,
        category,
        when: first.future ? first.date : "hoje",
        date: first.date,
        recurring: recurringVoice ? true : undefined,
        recurDay,
        recurId: recurringVoice ? entryId : undefined,
      };
      const categories = s.categories.includes(category) ? s.categories : [...s.categories, category];
      const finances = [entry, ...s.finances];
      commit({ ...s, finances, categories });
      const totals = financeTotals(finances, s.simDate);
      return {
        ok: true,
        message: recurringVoice
          ? first.future
            ? `Registrei a recorrência de ${formatBrazilianReal(amount)} — ${entry.desc} (${category}), todo mês no dia ${recurDay}, sem lançar hoje: a primeira ${type === "in" ? "entrada" : "saída"} é em ${simulationDateLabel(first.date)} e eu aviso na véspera. Saldo atual segue ${formatBrazilianReal(totals.saldoAtual)}.`
            : `Lancei ${type === "in" ? "entrada" : "saída"} recorrente de ${formatBrazilianReal(amount)} — ${entry.desc} (${category}), todo mês no dia ${recurDay}. Nos próximos meses ${type === "in" ? "entra" : "sai"} sozinho, e eu aviso na véspera. Saldo atual: ${formatBrazilianReal(totals.saldoAtual)}; resultado de ${totals.monthLabel}: ${formatSignedBrazilianReal(totals.resultadoMes)}.`
          : `Lancei ${type === "in" ? "entrada" : "saída"} de ${formatBrazilianReal(amount)} — ${entry.desc} (${category}). Saldo atual: ${formatBrazilianReal(totals.saldoAtual)}; resultado de ${totals.monthLabel}: ${formatSignedBrazilianReal(totals.resultadoMes)}.`,
        target: { tab: "ferramentas", toolView: "financas" },
      };
    }

    // criar meta maior: "cria meta correr uma maratona longo prazo"
    if (/\b(cria|criar|adiciona|adicionar|nova|novo)\b/.test(text) && /\bmeta\b/.test(text) && !/\btarefa\b/.test(text)) {
      const horizon = /\blongo\b|\b1 ano\b|\bum ano\b/.test(text)
        ? { label: "longo prazo, 1 ano", days: 365 }
        : /\bmedio\b|\b90 dias\b|\btres meses\b/.test(text)
          ? { label: "médio prazo, 90 dias", days: 90 }
          : { label: "curto prazo, 21 dias", days: 21 };
      const nameMatch = raw.match(/meta\s+(?:de\s+|para\s+)?(.+)$/i);
      const name = capitalize(
        (nameMatch?.[1] ?? "")
          .replace(/\s*,?\s*(de\s+)?(curto|médio|medio|longo)\s+prazo\s*$/i, "")
          .replace(/[.!?]+$/, "")
          .trim(),
      );
      if (!name) {
        return notUnderstood("Qual meta? Ex.: “cria meta treinar para os primeiros 10 km médio prazo”.");
      }
      if (s.bigGoals.some((g) => normalizeVoice(g.name) === normalizeVoice(name))) {
        return { ok: true, message: `A meta “${name}” já está nas suas metas.`, target: { tab: "eu" } };
      }
      const goal: BigGoal = {
        id: `meta-${Date.now()}`,
        name: name.slice(0, 60),
        deadline: addDaysKey(s.simDate, horizon.days),
        why: "",
        plan: [],
      };
      commit({ ...s, bigGoals: [...s.bigGoals, goal] });
      return {
        ok: true,
        message: `Meta “${goal.name}” criada, ${horizon.label}. Em Ferramentas → Metas você gera o plano com a IA e dá check nos passos.`,
        target: { tab: "eu" },
      };
    }

    // criar comunidade: "cria comunidade eu odeio acordar cedo"
    if (/\b(cria|criar|adiciona|adicionar|nova|novo)\b/.test(text) && /\bcomunidade\b/.test(text)) {
      const nameMatch = raw.match(/comunidade\s+(?:chamada\s+)?(.+)$/i);
      const name = capitalize((nameMatch?.[1] ?? "").replace(/[.!?]+$/, "").trim());
      if (!name) {
        return notUnderstood("Qual o nome da comunidade? Ex.: “cria comunidade eu odeio acordar cedo”.");
      }
      if (s.communities.some((c) => normalizeVoice(c.name) === normalizeVoice(name))) {
        return {
          ok: true,
          message: `A comunidade “${name}” já existe — é só entrar nela na Praça, em Comunidades.`,
          target: { tab: "comunidades" },
        };
      }
      const community: Community = {
        id: `com-${Date.now()}`,
        name: name.slice(0, 60),
        description: "",
        category: s.communityCategories[0] ?? "Interesses",
        icon: "moon",
        color: COMMUNITY_COLORS[s.communities.length % COMMUNITY_COLORS.length] ?? "#00c9a7",
        ownerId: "me",
        memberIds: ["me"],
        topics: [],
        poll: null,
      };
      commit({ ...s, communities: [community, ...s.communities] });
      return {
        ok: true,
        message: `Comunidade “${community.name}” criada! Abre a Praça, em Comunidades, e puxa o primeiro tópico.`,
        target: { tab: "comunidades" },
      };
    }

    // registrar atividade: "registra atividade corrida 5 km em 30 minutos"
    if (/\b(registra|registrar|lanca|lancar|adiciona|adicionar)\b/.test(text) && /\batividade\b/.test(text)) {
      const type = /bicicleta|pedal/.test(text)
        ? "Bicicleta"
        : /musculacao|treino|academia/.test(text)
          ? "Musculação"
          : /caminhada|caminhar/.test(text)
            ? "Caminhada"
            : /natacao|nadar/.test(text)
              ? "Natação"
              : "Corrida";
      const kmMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(km|quilometros?)/);
      const distanceKm = kmMatch?.[1]
        ? Number(kmMatch[1].replace(",", "."))
        : undefined;
      const minMatch = text.match(/(\d+)\s*(min|minutos?)/);
      const hourMatch = text.match(/(\d+)\s*h(?:\s*(\d+))?/);
      const durationSec = minMatch?.[1]
        ? Number(minMatch[1]) * 60
        : hourMatch?.[1]
          ? Number(hourMatch[1]) * 3600 + Number(hourMatch[2] ?? 0) * 60
          : undefined;
      const message = registerActivity({
        type,
        title: type,
        date: s.simDate,
        distanceKm: distanceKm && distanceKm > 0 ? distanceKm : undefined,
        durationSec: durationSec && durationSec > 0 ? durationSec : undefined,
      });
      return {
        ok: true,
        message,
        target: { tab: "ferramentas", toolView: "atividades" },
      };
    }

    // adicionar hábito: "adiciona hábito caminhar 20 min"
    if (addVerb && /\bhabito\b/.test(text)) {
      const nameMatch = raw.match(/h[áa]bito\s+(?:de\s+)?(.+)$/i);
      const name = capitalize((nameMatch?.[1] ?? "").replace(/[.!?]+$/, "").trim());
      if (!name) return notUnderstood("Qual hábito? Ex.: “adiciona hábito caminhar 20 minutos”.");
      if (s.habits.some((h) => normalizeVoice(h.name) === normalizeVoice(name))) {
        return { ok: true, message: `O hábito “${name}” já está na sua lista.`, target: { tab: "eu" } };
      }
      const iconGuess = (Object.keys(HABIT_VOICE) as IconKey[]).find((key) =>
        HABIT_VOICE[key].some((kw) => normalizeVoice(name).includes(kw)),
      );
      const normalizedName = normalizeVoice(name);
      const freqMatch = normalizedName.match(
        /\b(\d+|uma|duas|tres|quatro|cinco|seis|sete)\s*(x|vezes)\b/,
      );
      const weekTarget = /\btodo dia\b|\bdiariamente\b|\btodos os dias\b/.test(normalizedName)
        ? 7
        : freqMatch?.[1]
          ? Math.min(7, Math.max(1, NUM_WORDS[freqMatch[1]] ?? Number(freqMatch[1]) ?? 3))
          : 3;
      const cleanName =
        name
          .replace(/\s*,?\s*(\d+|uma|duas|três|tres|quatro|cinco|seis|sete)\s*(x|vezes)(\s+por\s+semana)?\s*$/i, "")
          .replace(/\s*,?\s*(todo dia|todos os dias|diariamente)\s*$/i, "")
          .trim() || name;
      const habit: Habit = {
        id: `h-${Date.now()}`,
        name: cleanName.slice(0, 40),
        icon: iconGuess ?? "walk",
        meta: weekTarget === 7 ? "Combinado: todo dia" : `Combinado: ${weekTarget}x por semana`,
        weekDone: 0,
        weekTarget,
        doneToday: false,
        chain: [],
      };
      commit({ ...s, habits: [...s.habits, habit] });
      return {
        ok: true,
        message: `Hábito “${habit.name}” adicionado, ${weekTarget === 7 ? "todo dia" : `combinado de ${weekTarget}x por semana`}. Ele já aparece na aba Hoje.`,
        target: { tab: "hoje" },
      };
    }

    // tarefas (matriz de Eisenhower): "cria tarefa ligar pro banco urgente e importante"
    if (/\btarefas?\b/.test(text) && /\b(cria|criar|adiciona|adicionar|nova|novo|coloca|colocar)\b/.test(text)) {
      const urgent = /\burgente\b/.test(text) && !/\bnao urgente\b/.test(text);
      const important = /\bimportante\b/.test(text) && !/\bnao importante\b/.test(text);
      const quadrant: QuadrantKey = urgent && important ? "fazer" : important ? "agendar" : urgent ? "delegar" : "eliminar";
      /* data/horário ditos na criação: "cria tarefa ligar pro banco
         para amanhã às 9h urgente" já nasce na agenda */
      /* duas datas por voz: "... para amanhã, prazo fatal sexta" */
      const fatalIdx = text.indexOf("prazo fatal");
      const mainText = fatalIdx >= 0 ? text.slice(0, fatalIdx) : text;
      const voiceFatal =
        fatalIdx >= 0 ? parseVoiceDate(text.slice(fatalIdx), s.simDate) : null;
      const voiceDate =
        /\b(para|pra)\s+(hoje|amanha|depois|segunda|terca|quarta|quinta|sexta|sabado|domingo|dia)\b|\bamanha\b|\bdia \d{1,2}\b|\bsemana que vem\b|\bdaqui a\b/.test(
          mainText,
        )
          ? parseVoiceDate(mainText, s.simDate)
          : null;
      const voiceTime = voiceDate ? parseVoiceTime(mainText) : null;
      if (voiceFatal && voiceDate && voiceFatal < voiceDate) {
        return notUnderstood(
          "O prazo fatal não pode ser antes do prazo para realizar. Diga de novo com o fatal depois, ex.: “para amanhã, prazo fatal sexta”.",
        );
      }
      let title = raw
        .replace(/^(assistente[, ]*)?(cria|criar|adiciona|adicionar|coloca|colocar)\s+/i, "")
        .replace(/^(uma|um|a|o)\s+/i, "")
        .replace(/^tarefa\s+(de\s+|para\s+|pra\s+)?/i, "")
        .replace(/\s*,?\s*prazo fatal.*$/i, "")
        .replace(/\s*,?\s*(urgente|importante)(\s+e\s+(urgente|importante))?\s*$/i, "")
        .replace(
          voiceDate
            ? /\s+(para|pra)\s+(hoje|amanhã|amanha|depois de amanhã|depois de amanha|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|dia \d{1,2}|semana que vem)(\s+(às|as)\s+\d{1,2}(:\d{2}|h\d{0,2})?)?\s*$/i
            : /\s+(para|pra)\s+(hoje|amanha)\s*$/i,
          "",
        )
        .replace(/[.!?]+$/, "")
        .trim();
      title = capitalize(title);
      if (!title) {
        return notUnderstood("Qual tarefa? Ex.: “cria tarefa ligar pro banco urgente e importante”.");
      }
      const dueToday = voiceDate
        ? voiceDate <= s.simDate
        : voiceFatal && voiceFatal <= s.simDate
          ? true
          : !/\bamanha\b/.test(mainText);
      const namedBoard = s.boards.find((b) =>
        text.includes(normalizeVoice(b.name)),
      );
      const { boards, board: targetBoard } = namedBoard
        ? { boards: s.boards, board: namedBoard }
        : ensureAvulsaBoard(s.boards);
      const card: BoardCard = {
        id: `c-${Date.now()}`,
        title: title.slice(0, 80),
        col: firstOpenStageId(targetBoard),
        quadrant,
        ...quadrantFlags(quadrant),
        dueToday,
        scheduledDate: voiceDate ?? undefined,
        scheduledTime: voiceTime ?? undefined,
        inAgenda: voiceDate ? true : undefined,
        fatalDeadline: voiceFatal ?? undefined,
      };
      const first = targetBoard;
      commit({
        ...s,
        boards: boards.map((b) =>
          b.id === targetBoard.id ? { ...b, cards: [...b.cards, card] } : b,
        ),
      });
      const qLabel = QUADRANTS.find((q) => q.key === quadrant)?.label ?? quadrant;
      return {
        ok: true,
        message: isSimpleMode(s)
          ? `Tarefa “${card.title}” criada em ${qLabel}${dueToday ? ", no bloco Tarefas de hoje da tela inicial" : ""}${voiceDate ? `, prazo para realizar ${simulationDateLabel(voiceDate)}${voiceTime ? ` às ${formatTimeLabel(voiceTime)}` : ""}, na agenda` : ""}${voiceFatal ? `, prazo fatal ${simulationDateLabel(voiceFatal)} — ordeno e destaco por ele e te alerto quando estiver perto` : ""}.`
          : `Tarefa “${card.title}” criada em ${qLabel} e já entrou nos Quadros (${first.name}, ${stageLabel(first, card.col)})${dueToday ? ", no bloco Tarefas de hoje da tela inicial" : ""}${voiceDate ? `, prazo para realizar ${simulationDateLabel(voiceDate)}${voiceTime ? ` às ${formatTimeLabel(voiceTime)}` : ""}, na agenda` : ""}${voiceFatal ? `, prazo fatal ${simulationDateLabel(voiceFatal)} — ordeno e destaco por ele e te alerto quando estiver perto` : ""}.`,
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }
    if (/\btarefas?\b/.test(text) && /\b(conclui|concluir|termina|terminar|finaliza|finalizar|marca|marcar|feita|feito)\b/.test(text)) {
      const found = findVoiceTask(s, text);
      if (!found) {
        const open = s.boards
          .flatMap((b) => b.cards)
          .filter((c) => c.quadrant && c.col !== "done");
        return notUnderstood(
          open.length > 0
            ? `Não achei essa tarefa. Abertas na matriz: ${open.map((c) => c.title).join(", ")}.`
            : "Não há tarefas abertas na matriz para concluir.",
        );
      }
      if (found.card.col === "done") {
        return { ok: true, message: `“${found.card.title}” já estava concluída.`, target: { tab: "ferramentas", toolView: "tarefas" } };
      }
      const alreadyAwarded = taskAwardedToday(s, found.card);
      commit(
        awardTaskCompletion(
          {
            ...s,
            boards: s.boards.map((b) =>
              b.id === found.board.id
                ? { ...b, cards: b.cards.map((c) => (c.id === found.card.id ? { ...c, col: "done" as ColKey, doneDate: s.simDate } : c)) }
                : b,
            ),
          },
          found.card,
        ),
      );
      return {
        ok: true,
        message: isSimpleMode(s)
          ? `Tarefa “${found.card.title}” concluída.`
          : `Tarefa “${found.card.title}” concluída — já refletiu nos Quadros (${found.board.name}, ${stageLabel(found.board, "done")})${found.card.quadrant && !alreadyAwarded ? `, +${POINTS.task} pontos e progresso na missão de tarefas da semana` : ""}.`,
        target: { tab: "ferramentas", toolView: "tarefas" },
      };
    }

    // adicionar cartão: "adiciona cartão pagar a conta de luz"
    if (addVerb) {
      const board =
        s.boards.find((b) => text.includes(normalizeVoice(b.name))) ?? s.boards[0] ?? null;
      if (!board) return notUnderstood("Você ainda não tem nenhum quadro. Cria um em Ferramentas → Quadros.");
      const stages = boardStages(board);
      const namedStage = [...stages]
        .sort((a, b) => b.name.length - a.name.length)
        .find((stage) => text.includes(normalizeVoice(stage.name)));
      const col: ColKey =
        namedStage?.id ??
        (stages.find((stage) => stage.id !== "done")?.id ?? "todo");
      let title = raw
        .replace(new RegExp(`\\b(no|em|para o)\\s+quadro\\s+${board.name}\\b`, "i"), " ")
        .replace(new RegExp(`\\bquadro\\s+${board.name}\\b`, "i"), " ")
        .replace(/^(assistente[, ]*)?(adiciona|adicionar|cria|criar|coloca|colocar|inclui|incluir|põe|poe)\s+/i, "")
        .replace(/^(um|uma|o|a)\s+/i, "")
        .replace(/^(cartão|cartao|tarefa)\s+/i, "")
        .replace(/^(de|para|pra)\s+/i, "")
        .replace(/\s+em\s+(a fazer|fazendo|feito)$/i, "")
        .replace(/[.!?]+$/, "")
        .trim();
      if (namedStage) {
        const stageWords = normalizeVoice(namedStage.name).split(" ").length;
        const titleWords = title.split(/\s+/);
        if (
          normalizeVoice(title).endsWith(normalizeVoice(namedStage.name)) &&
          titleWords.length > stageWords
        ) {
          title = titleWords
            .slice(0, titleWords.length - stageWords)
            .join(" ")
            .replace(/\s+(em|na|no)$/i, "")
            .trim();
        }
      }
      title = capitalize(title);
      if (!title) {
        return notUnderstood("Qual cartão? Ex.: “adiciona cartão pagar a conta de luz”.");
      }
      /* Quadros e matriz interligados: cartão por voz também nasce
         tarefa na matriz (Agendar, até a pessoa mover de quadrante);
         direto em Feito, já nasce concluído lá */
      const card: BoardCard = {
        id: `c-${Date.now()}`,
        title: title.slice(0, 80),
        col,
        quadrant: DEFAULT_QUADRANT,
        ...quadrantFlags(DEFAULT_QUADRANT),
        doneDate: col === "done" ? s.simDate : undefined,
      };
      const next: SimState = {
        ...s,
        boards: s.boards.map((b) => (b.id === board.id ? { ...b, cards: [...b.cards, card] } : b)),
      };
      commit(col === "done" ? awardTaskCompletion(next, card) : next);
      const colLabel = stageLabel(board, col);
      const qLabel = QUADRANTS.find((q) => q.key === DEFAULT_QUADRANT)?.label;
      return {
        ok: true,
        message:
          col === "done"
            ? `Cartão “${card.title}” adicionado no quadro ${board.name}, em ${colLabel} — já concluído na matriz (${qLabel}).`
            : `Cartão “${card.title}” adicionado no quadro ${board.name}, em ${colLabel} — e já entrou na matriz como ${qLabel}. Mover para Feito conclui a tarefa lá também.`,
        target: { tab: "ferramentas", toolView: "quadro", boardId: board.id },
      };
    }

    // perguntas rápidas
    /* RESUMIR por voz: a semana em uma frase, falada de volta */
    if (isAssistantWeekSummaryAsk(text)) {
      return { ok: true, message: assistantWeekSummary(s), target: { tab: "eu" } };
    }
    if (/\b(quantos pontos|meu nivel|minha planta|minha arvore|que nivel|qual (e )?meu nivel)\b/.test(text)) {
      const info = levelInfo(s.points);
      return {
        ok: true,
        message: info.next
          ? `Sua planta é ${info.level.name} e sua chama é ${flameName(info.index)}, com ${s.points} pontos. Faltam ${info.missing} para a planta virar ${info.next.name} e a chama virar ${flameName(info.index + 1)}.`
          : `Sua planta é ${info.level.name} e sua chama é ${flameName(info.index)}, com ${s.points} pontos. Topo da jornada: Floresta Amazônica e Deus da Constância.`,
        target: { tab: "eu" },
      };
    }
    if (/\b(saldo|quanto (eu )?tenho|quanto sobrou)\b/.test(text)) {
      const totals = financeTotals(s.finances, s.simDate);
      const nextRecurring = upcomingRecurring(s.finances, s.simDate, 1)[0];
      return {
        ok: true,
        message: `Saldo atual: ${formatBrazilianReal(totals.saldoAtual)}. Em ${totals.monthLabel} entrou ${formatBrazilianReal(totals.entradasMes)}, saiu ${formatBrazilianReal(totals.saidasMes)} — resultado do mês: ${formatSignedBrazilianReal(totals.resultadoMes)}.${nextRecurring ? ` ${recurringDueText(nextRecurring)}` : ""}`,
        target: { tab: "ferramentas", toolView: "financas" },
      };
    }
    if (/\b(quantos dias|corrente|sequencia)\b/.test(text) && /\b(quantos|como|qual)\b/.test(text)) {
      return {
        ok: true,
        message: s.todayClosed
          ? `Sua chama ${flameName(levelInfo(s.points).index)} está com ${s.streak} dias seguidos e o check-in de hoje já está feito.`
          : `Sua chama ${flameName(levelInfo(s.points).index)} está com ${s.streak} dias seguidos. O check-in de hoje ainda está pendente: só abrir o app não conta, é marcar o combinado de ${s.goalTarget} ${s.goalTarget === 1 ? "hábito" : "hábitos"}.`,
        target: { tab: "hoje" },
      };
    }
    if (/\b(o que falta|falta (pra|para) (hoje|a meta)|quem falta)\b/.test(text)) {
      if (/\bquem\b/.test(text)) {
        const pending = s.friends.filter((f) => !f.cheered);
        return {
          ok: true,
          message:
            pending.length === 0
              ? "Você já incentivou todo mundo hoje."
              : `Falta incentivar: ${pending.map((f) => f.name.split(" ")[0]).join(", ")}.`,
          target: { tab: "juntos" },
        };
      }
      /* COBRAR com contexto por voz: quanto do combinado já foi,
         o que falta pelo nome e a escolha na mão da pessoa */
      return {
        ok: true,
        message: assistantOpener(s).text,
        target: { tab: "hoje" },
      };
    }

    // o dia fecha sozinho pelas metas marcadas (marcador no topo):
    // nem a voz marca ou desmarca ele direto.
    if (/\b(desfaz|desfazer|desmarca o dia|reabre o dia)\b/.test(text)) {
      return {
        ok: true,
        message: s.todayClosed
          ? "O dia fechou sozinho pelas metas marcadas, como mostra o marcador no topo. Se desmarcar um hábito e cair abaixo da meta, ele reabre sozinho também."
          : "O dia ainda está aberto. Ele fecha sozinho quando você cumprir a meta do dia, e o marcador no topo mostra.",
        target: { tab: "hoje" },
      };
    }

    // fechar o dia: "fiz hoje" — só confirma o marcador do topo, não marca nada
    if (/\b(fiz hoje|fecha o dia|fechar o dia|dia feito|mantem a corrente|manter a corrente|faz o check|fazer o check|check de hoje)\b/.test(text) || text === "fiz") {
      if (s.todayClosed) {
        return { ok: true, message: `Check-in de hoje feito e chama mantida: ${s.streak} dias seguidos, como mostra o cartão da chama no topo da Hoje.`, target: { tab: "hoje" } };
      }
      const done = s.habits.filter((h) => h.doneToday).length;
      const pending = s.habits.filter((h) => !h.doneToday).map((h) => h.name);
      return {
        ok: true,
        message: `O check-in não é só abrir o app nem um botão separado: ele confirma sozinho quando você marca o combinado. Você fez ${Math.min(done, s.goalTarget)} de ${s.goalTarget}${done > s.goalTarget ? (isSimpleMode(s) ? `, mais ${done - s.goalTarget} além do combinado` : `, mais ${done - s.goalTarget} de bônus`) : ""}. Ainda dá: ${pending.join(", ")}. Me diz qual você fez que eu marco.`,
        target: { tab: "hoje" },
      };
    }

    // marcar/desmarcar hábito: "já corri", "li hoje", "meditei"
    const habit = matchHabit(s.habits, text);
    if (habit) {
      const unmark = /\b(desmarca|desmarcar|tira|tirar|remove|remover)\b/.test(text);
      if (unmark) {
        if (!habit.doneToday) {
          return { ok: true, message: `“${habit.name}” não estava marcado hoje.`, target: { tab: "hoje" } };
        }
        const reopened = syncDayWithHabits(
          {
            ...s,
            habits: s.habits.map((h) =>
              h.id === habit.id ? { ...h, doneToday: false, weekDone: Math.max(0, h.weekDone - 1) } : h,
            ),
          },
          s.points,
        );
        return {
          ok: true,
          message:
            s.todayClosed && !reopened.todayClosed
              ? `Desmarquei “${habit.name}” de hoje. Como caiu abaixo da meta do dia, a corrente de hoje apagou sozinha.`
              : `Desmarquei “${habit.name}” de hoje.`,
          target: { tab: "hoje" },
        };
      }
      if (habit.doneToday) {
        return {
          ok: true,
          message: `“${habit.name}” já estava marcado hoje. Corrente em ${s.streak} dias.`,
          target: { tab: "hoje" },
        };
      }
      const next = markHabitDone(s, habit.id);
      const count = next.habits.filter((h) => h.doneToday).length;
      const gained = next.points - s.points;
      if (!s.todayClosed && count >= s.goalTarget) {
        return closeWith(next, `Marquei “${habit.name}” — meta do dia batida!`);
      }
      commit(next);
      const remaining = s.goalTarget - count;
      return {
        ok: true,
        message: s.todayClosed
          ? `Marquei “${habit.name}” feito hoje${gained > 0 ? ` (+${gained} pontos)` : ""}. Corrente segue mantida.`
          : remaining > 0
            ? `Marquei “${habit.name}” feito hoje${gained > 0 ? ` (+${gained} pontos)` : ""}. Falta${remaining === 1 ? "" : "m"} ${remaining} para a meta do dia.`
            : `Marquei “${habit.name}” feito hoje${gained > 0 ? ` (+${gained} pontos)` : ""}. Meta do dia batida.`,
        target: { tab: "hoje" },
      };
    }

    return notUnderstood(
      `Não entendi “${raw}”. Dá para fazer qualquer coisa do app por voz — tenta um dos exemplos abaixo.`,
    );
  }
  return { executeVoiceCommand };
}
