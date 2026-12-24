/* Assistente pessoal — as três funções dele, e só elas
   (decisão do Maurício em 18/12/2026, no lugar de um assistente
   que só conversa sobre o aplicativo, coisa que a pessoa já faz
   tocando na tela):

   1. COBRAR com contexto — "você fez 2 de 3, falta a leitura:
      quer fazer agora ou remarcar?" — e executar a resposta.
   2. LANÇAR sem navegar — "gastei 50 no mercado", "cria tarefa
      pra amanhã", "já corri" — sem abrir formulário.
   3. RESUMIR a semana em uma frase — o que avançou, o que
      travou e qual o próximo passo.

   Este arquivo guarda só a régua dessas três funções (textos,
   leitura do pedido e respostas de um toque), sem tela e sem
   estado: quem orquestra é o App, que lê o estado real e age.
   No aplicativo de verdade, cada função vira uma intenção
   tipada do serviço de assistente — cobrar lê hábitos/tarefas,
   lançar emite o comando para a área dona, resumir lê os
   agregados da semana. Nenhuma escreve na tabela da outra. */

import { formatKm } from "./formatacao";
import type {
AssistantBlock,
AssistantBlockTone,
} from "./assistente-tipos";

export type AssistantJob = "cobrar" | "lancar" | "resumir";

/* atalhos pré-programados do topo da conversa: botõezinhos
   pequenos, numa linha só, para a pessoa não precisar adivinhar
   comando. O resto da conversa é a tela — nada de cartão grande
   ocupando o espaço das mensagens (pedido do Maurício em
   18/12/2026). Lançar falando não mora aqui: é o botão verdinho
   de falar, embaixo, no meio da caixa de escrever. */
export const ASSISTANT_TOP_CHIPS: {
  label: string;
  command: string;
  aria: string;
}[] = [
  {
    label: "O que falta?",
    command: "O que falta hoje?",
    aria: "O que falta hoje: ele cobra com contexto e você responde clicando",
  },
  {
    label: "Tarefas",
    command: "Quais são minhas tarefas de hoje?",
    aria: "Quais são minhas tarefas de hoje",
  },
  {
    label: "Revisão",
    command: "Como está minha revisão?",
    aria: "Como está minha revisão de hoje",
  },
  {
    label: "Resumo",
    command: "Resumo da semana",
    aria: "Resumo da semana em uma frase",
  },
  {
    label: "Performar melhor",
    command: "Como performar melhor hoje?",
    aria: "Como performar melhor hoje: urgente primeiro, hábito mais fraco da semana e um próximo passo leve",
  },
];

/* modelos de lançamento: tocar preenche o campo para a pessoa
   ajustar o valor/nome e enviar — modelo nunca lança sozinho,
   senão vira gasto ou tarefa inventada no estado dela */
export const ASSISTANT_LAUNCH_MODELS: string[] = [
  "Gastei 50 no mercado",
  "Entrada 500 de um cliente",
  "Saída 50 no mercado",
  "Cria tarefa ligar pro banco amanhã",
  "Já corri",
];

/* o pedido é o resumo da semana? (texto já normalizado, sem
   acento — quem normaliza é o App, dono do motor de voz) */
export function isAssistantWeekSummaryAsk(normalized: string): boolean {
  return /\b(resumo da semana|como foi (a )?minha semana|semana em uma frase|resumir a semana|resume a semana)\b/.test(
    normalized,
  );
}

/* o pedido é a cobrança com contexto? */
export function isAssistantCobrarAsk(normalized: string): boolean {
  return /\b(o que falta hoje|me cobra|me cobrar|cobra de mim)\b/.test(normalized);
}

/* legenda viva do botão de cobrar: o contexto de agora, sem a
   pessoa precisar abrir nada para saber onde está */
export function assistantCobrarSub(input: {
  doneToday: number;
  goalTarget: number;
  todayClosed: boolean;
  pendingNames: string[];
  urgentTaskTitle: string | null;
}): string {
  if (input.urgentTaskTitle) return `Urgente: ${input.urgentTaskTitle}`;
  if (input.todayClosed) return "Dia fechado · o resto é bônus";
  const missing = Math.max(0, input.goalTarget - input.doneToday);
  const first = input.pendingNames[0];
  if (missing === 0) return "Combinado feito · o resto é bônus";
  return `${Math.min(input.doneToday, input.goalTarget)} de ${input.goalTarget} feitos · falta${missing === 1 ? "" : "m"} ${missing}${first ? ` · ${first}` : ""}`;
}

/* resumo da semana em UMA frase: o que avançou, o que travou e
   o próximo passo, só com número real do estado — sem dado,
   diz que não há, nunca inventa zero bonito */
export function assistantWeekOneLiner(input: {
  habits: { name: string; weekDone: number; weekTarget: number }[];
  weekPoints: number;
  streak: number;
  activitiesWeekCount: number;
  activitiesWeekDistanceKm: number;
  focusWeekCount: number;
  pendingTodayNames: string[];
  todayClosed: boolean;
  /* Modo Simples: sem pontos, atividades nem foco no resumo */
  simpleMode?: boolean;
}): string {
  const habitsDone = input.habits.reduce((sum, h) => sum + h.weekDone, 0);
  const habitsTarget = input.habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const withTarget = input.habits.filter((h) => h.weekTarget > 0);
  const advanced = withTarget
    .filter((h) => h.weekDone >= h.weekTarget)
    .map((h) => h.name);
  const stuck = [...withTarget]
    .filter((h) => h.weekDone < h.weekTarget)
    .sort((a, b) => a.weekDone / a.weekTarget - b.weekDone / b.weekTarget)[0];

  const base = input.simpleMode
    ? habitsTarget > 0
      ? `${habitsDone} de ${habitsTarget} hábitos na semana e ${input.streak} ${input.streak === 1 ? "dia seguido" : "dias seguidos"}`
      : `${input.streak} ${input.streak === 1 ? "dia seguido" : "dias seguidos"}, ainda sem hábito com combinado semanal`
    : habitsTarget > 0
      ? `${habitsDone} de ${habitsTarget} hábitos na semana, ${input.weekPoints} pontos e corrente de ${input.streak} ${input.streak === 1 ? "dia" : "dias"}`
      : `${input.weekPoints} pontos na semana e corrente de ${input.streak} ${input.streak === 1 ? "dia" : "dias"}, ainda sem hábito com combinado semanal`;
  const extras = input.simpleMode ? [] : [
    input.activitiesWeekCount > 0
      ? `${input.activitiesWeekCount} ${input.activitiesWeekCount === 1 ? "atividade" : "atividades"}${input.activitiesWeekDistanceKm > 0 ? ` (${formatKm(input.activitiesWeekDistanceKm)})` : ""}`
      : null,
    input.focusWeekCount > 0
      ? `${input.focusWeekCount} ${input.focusWeekCount === 1 ? "sessão" : "sessões"} de foco`
      : null,
  ].filter(Boolean);
  const reading =
    advanced.length > 0 && stuck
      ? `avançou em ${advanced.join(", ")} e o que travou foi ${stuck.name} (${stuck.weekDone} de ${stuck.weekTarget})`
      : advanced.length > 0
        ? `avançou em ${advanced.join(", ")}, sem nada travado`
        : stuck
          ? `o que travou foi ${stuck.name} (${stuck.weekDone} de ${stuck.weekTarget})`
          : "nada travado por aqui";
  const firstPending = input.pendingTodayNames[0];
  const nextStep =
    !input.todayClosed && firstPending
      ? `fechar hoje com ${firstPending}`
      : stuck
        ? `um passo bem leve de ${stuck.name}`
        : "manter o ritmo amanhã, um dia de cada vez";
  return `Sua semana em uma frase: ${base}${extras.length > 0 ? `, com ${extras.join(" e ")}` : ""}; ${reading} — próximo passo: ${nextStep}.`;
}

/* respostas de um toque, DINÂMICAS: nascem da pergunta que ele
   acabou de fazer (ou do assunto da última resposta), em frases
   curtas — no máximo três, embaixo da conversa, sem ocupar a
   tela. Nada de botão genérico tipo "Não, obrigado": cada opção
   fala do assunto da vez ("Incentiva a Ana", "Abre a revisão",
   "Remarca pra amanhã") e é a frase exata que o motor já entende
   e executa ao tocar. */
export function assistantQuickReplies(input: {
  questionKind: string | null;
  pendingHabitNames: string[];
  awaitingConfirm: boolean;
  /* contexto vivo da pergunta/assunto da vez */
  taskTitle?: string | null;
  goalName?: string | null;
  stepTitle?: string | null;
  friendName?: string | null;
  targetLabel?: string | null;
  lastText?: string;
  /* Modo Simples: respostas rápidas sem revisão, foco,
     atividades, selos nem ranking */
  simpleMode?: boolean;
}): string[] {
  if (input.awaitingConfirm) return ["Confirmo", "Cancela"];
  if (input.simpleMode && input.questionKind === "revisao") {
    return ["Resumo do meu dia", "O que falta hoje?", "Resumo da semana"];
  }
  const last = (input.lastText ?? "").toLowerCase();
  switch (input.questionKind) {
    case "meta-dia": {
      const named = input.pendingHabitNames
        .slice(0, 2)
        .map((name) => `Já fiz: ${name}`);
      if (named.length >= 2) return [...named, "Hoje não dá"];
      if (named.length === 1) return [...named, "Vou fazer agora", "Hoje não dá"];
      return ["Já fiz", "Vou fazer agora", "Hoje não dá"];
    }
    case "tarefa": {
      /* ele perguntou do foco rápido: as opções são do foco */
      if (!input.simpleMode && (last.includes("foco rápido") || last.includes("foco rapido"))) {
        return ["Inicia o foco", "Vou direto", "Remarca pra amanhã"];
      }
      /* ele perguntou remarcar ou deixar: só essas duas, do assunto */
      if (last.includes("remarca") && last.includes("deixar como está")) {
        return ["Remarca pra amanhã", "Deixa como está"];
      }
      return ["Já fiz", "Remarca pra amanhã", "Deixa como está"];
    }
    case "meta-grande":
      return ["Sim, vira tarefa", "Deixa pra depois", "Como está a meta?"];
    case "revisao":
      return ["Sim, abre a revisão", "Deixa pra depois", "Resumo do meu dia"];
    case "incentivar": {
      const first = input.friendName?.split(" ")[0];
      return [
        first ? `Incentiva ${first}` : "Sim, incentiva por mim",
        "Deixa pra depois",
        "Quem falta incentivar?",
      ];
    }
    case "aviso-acao":
    case "abrir":
      return [
        input.targetLabel ? `Abre ${input.targetLabel}` : "Sim, abre pra mim",
        "Deixa pra depois",
      ];
    case "conversa": {
      if (last.includes("passo mais leve") || last.includes("descansar")) {
        return ["Mostra o passo leve", "Prefiro descansar", "Resumo do meu dia"];
      }
      if (last.includes("como você está") || last.includes("como voce esta")) {
        return ["Tô bem", "Tô cansado", "O que falta hoje?"];
      }
      if (last.includes("planejar amanhã") || last.includes("planejar amanha")) {
        return ["Quais são minhas tarefas de hoje?", "Resumo da semana", "O que falta hoje?"];
      }
      return ["O que falta hoje?", "Resumo do meu dia", "Resumo da semana"];
    }
    default: {
      /* sem pergunta aberta: as opções seguem o assunto da última
         resposta dele, para a conversa continuar clicando */
      if (/saldo|gasto|finanç|financ|recorrên|recorren/.test(last)) {
        return ["Como estão minhas finanças?", "Resumo do meu dia", "O que falta hoje?"];
      }
      if (/tarefa|urgente|prazo|compromisso/.test(last)) {
        return ["O que faço agora?", "Quais são minhas tarefas de hoje?", "Resumo do meu dia"];
      }
      if (!input.simpleMode && /corrida|atividade|strava|treino|km/.test(last)) {
        return ["Como estão minhas atividades?", "Resumo da semana", "O que falta hoje?"];
      }
      if (!input.simpleMode && /revisão|revisao|energia|humor/.test(last)) {
        return ["Como está minha revisão?", "Resumo do meu dia", "O que falta hoje?"];
      }
      if (/meta|corrente|hábito|habito|planta|ponto/.test(last)) {
        return ["O que falta hoje?", "Como está minha meta?", "Resumo da semana"];
      }
      if (!input.simpleMode && /foco|concentra/.test(last)) {
        return ["Como está meu foco?", "O que faço agora?", "Resumo do meu dia"];
      }
      if (!input.simpleMode && /selo|medalha/.test(last)) {
        return ["Quais selos eu tenho?", "Resumo da semana", "O que falta hoje?"];
      }
      if (/comunidade|tópico|topico|fórum|forum/.test(last)) {
        return ["Como estão as comunidades?", "Quem falta incentivar?", "Resumo do meu dia"];
      }
      if (!input.simpleMode && /liga|ranking|divisão|divisao|passe/.test(last)) {
        return ["Como estou na liga?", "Resumo da semana", "O que falta hoje?"];
      }
      if (/incentiv|amigo/.test(last)) {
        return ["Quem falta incentivar?", "Resumo do meu dia", "O que falta hoje?"];
      }
      return ["O que falta hoje?", "Resumo do meu dia", "Resumo da semana"];
    }
  }
}

/* ---------- resposta em blocos, sem textão ---------- */

/* tom de uma frase pelo assunto: urgente e prazo fatal sempre
   em vermelho e primeiro; falta/pendente em âmbar; o resto na
   cor da área. É a régua que pinta tanto a resposta da IA
   quanto a resposta antiga salva em texto corrido. */
export function assistantBlockTone(text: string): AssistantBlockTone {
  const t = text.toLowerCase();
  if (/urgente|prazo fatal|vencid|vence hoje/.test(t)) return "urgente";
  if (/falta|pendente|ainda não|atrasad|perto do limite|passou da meta|ficou pra trás|deixando/.test(t))
    return "atencao";
  if (/saldo|gasto|gastei|finanç|financ|recorrên|recorren|entrada|saída|saida|entrou|saiu|lançei|lancei/.test(t))
    return "financas";
  if (/hábito|habito|corrente|check-in|correr|corrida/.test(t)) return "habitos";
  if (/batida|fechado|feita|em dia|concluíd|concluid|pronto/.test(t)) return "ok";
  if (/meta|planta|missão|missao|ponto/.test(t)) return "meta";
  return "info";
}

export const ASSISTANT_BLOCK_TITLES: Record<AssistantBlockTone, string> = {
  urgente: "Urgente",
  atencao: "Atenção",
  habitos: "Hábitos",
  financas: "Finanças",
  meta: "Meta",
  info: "Resumo",
  ok: "Tudo certo",
};

/* texto corrido vira blocos curtos: uma ideia por bloco, no
   máximo cinco, urgente primeiro. Linha que já vem com assunto
   ("Urgente: ...", "Finanças: ...") usa o assunto como título.
   Frase curta continua frase curta: devolve vazio e a tela
   mostra o balão normal. */
export function assistantTextBlocks(text: string): AssistantBlock[] {
  const clean = text.trim();
  if (!clean) return [];
  const lines = clean
    .split(/\n+/)
    .map((line) => line.replace(/^\s*[•\-–]\s*/, "").trim())
    .filter(Boolean);
  const parts =
    lines.length > 1
      ? lines
      : clean.length > 140
        ? clean
            .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú“"])/)
            .map((part) => part.trim())
            .filter(Boolean)
        : [];
  if (parts.length < 2) return [];
  const blocks = parts.map((part) => {
    const labelled = part.match(/^([^:]{2,24}):\s*(.+)$/);
    const label = labelled?.[1]?.trim() ?? "";
    const knownLabel =
      /^(urgente|atenção|atencao|hábitos|habitos|finanças|financas|meta|resumo|tudo certo|saldo|gasto de hoje|tarefas|hoje|próximo passo|proximo passo)$/i.test(
        label,
      );
    const body = knownLabel && labelled ? labelled[2]!.trim() : part;
    const tone = assistantBlockTone(`${label} ${body}`);
    return {
      tone,
      title: knownLabel ? label : ASSISTANT_BLOCK_TITLES[tone],
      text: body,
    } satisfies AssistantBlock;
  });
  const ordered = [
    ...blocks.filter((b) => b.tone === "urgente"),
    ...blocks.filter((b) => b.tone !== "urgente"),
  ];
  if (ordered.length <= 5) return ordered;
  const head = ordered.slice(0, 4);
  const rest = ordered.slice(4);
  return [
    ...head,
    {
      tone: rest[0]?.tone ?? "info",
      title: "E também",
      items: rest.map((b) => b.text ?? b.title),
    },
  ];
}
