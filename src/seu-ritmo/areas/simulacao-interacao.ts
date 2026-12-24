/* SIMULAÇÃO de interação — o ritmo e as respostas das pessoas
   fictícias. Regra do Maurício (19/12/2026): nada de enxurrada
   nem mensagem nada a ver chegando do nada. A pessoa interage
   primeiro — manda mensagem, dá parabéns, comenta, compartilha
   uma vitória, participa de um tópico — e a simulação responde
   uma vez, com coisa lógica e ligada ao contexto daquela
   interação (o hábito, a vitória, o comentário dela). Sem
   interação da pessoa, ninguém manda mensagem espontânea: não
   existe mais a "turma viva" pingando de tempos em tempos.
   Na virada do dia, o movimento social também só acontece com
   contexto: elogio só se o dia anterior fechou, e comentário
   em comunidade só em tópico onde a pessoa participou.

   No aplicativo real este arquivo some inteiro: quem responde
   é gente de verdade, pelo servidor (messages, posts, cheers,
   comments). Nenhuma regra do produto mora aqui — só o
   comportamento das pessoas de exemplo. */
import { normalizeVoice } from "./navegacao-e-voz";
import type { Friend } from "./pessoas";

/* ritmos calmos, um de cada vez: a resposta chega como a de uma
   pessoa que viu, pensou e respondeu — não como robô instantâneo
   nem como enxurrada de avisos */
export const PRIVATE_REPLY_TYPING_MS = 1400;
export const POST_REPLY_DELAY_MS = 8000;
export const WIN_CHEER_DELAY_MS = 10000;
export const CONNECTION_ACCEPT_DELAY_MS = 9000;

/* contexto da pessoa no momento da interação, para a resposta
   falar do dia dela de verdade — e só quando o assunto pede */
export interface InteractionContext {
  streak: number;
  todayClosed: boolean;
  doneCount: number;
  goalTarget: number;
  pendingHabitName: string | null;
}

function pick(options: string[], turn: number): string {
  return options[Math.abs(turn) % options.length] ?? options[0] ?? "";
}

function lowerFirst(text: string): string {
  return text ? `${text.charAt(0).toLowerCase()}${text.slice(1)}` : text;
}

/* o que a pessoa fictícia fez hoje, em frase curta e natural,
   para a resposta se apoiar no dia dela em vez de frase solta */
function friendToday(friend: Friend): string {
  return friend.doneToday === false
    ? "por aqui ainda vou fazer o meu hoje"
    : `por aqui hoje já foi: ${lowerFirst(friend.action)}`;
}

/* resposta na mensagem privada: reage ao que a pessoa escreveu,
   com o contexto dela (o que a amiga fez, a corrente, o dia de
   quem escreveu) e uma pergunta de volta quando faz sentido —
   conversa, não frase automática. turn é quantas mensagens a
   pessoa já mandou para ela, para variar sem repetir */
export function privateReplyText(
  friend: Friend,
  text: string,
  turn: number,
  context?: InteractionContext,
): string {
  const t = normalizeVoice(text);
  const firstName = friend.name.split(" ")[0] ?? friend.name;

  if (/tchau|ate mais|ate amanha|boa noite,? vou|vou dormir/.test(t)) {
    return pick(
      [
        "Até! Descansa bem — amanhã a gente segue no ritmo, um pouquinho de cada vez.",
        "Até amanhã! Que o descanso recarregue para o próximo dia da corrente.",
      ],
      turn,
    );
  }
  if (/obrigad|valeu|agradec/.test(t)) {
    return pick(
      [
        "Imagina! É para isso que a turma serve — um puxando o outro nos dias difíceis.",
        "Por nada. Quando precisar de um incentivo, chama aqui.",
      ],
      turn,
    );
  }
  if (/parabens|mandou bem|que legal|impressionante/.test(t)) {
    return `Obrigado! Hoje ${lowerFirst(friend.action)} — ${friend.streak} dias seguidos por aqui. Seu incentivo ajuda a não quebrar a corrente.`;
  }
  if (/nao fiz|falhei|quebrei|perdi a corrente|nao consegui hoje|hoje nao deu/.test(t)) {
    return context && context.streak > 0
      ? `Acontece, sem culpa — um dia ruim não apaga os ${context.streak} dias que você construiu. Se amanhã aparecer a pergunta do congelamento, você decide com calma; seus congelamentos ficam na página da chama.`
      : "Acontece, sem culpa. Amanhã é um dia novo para recomeçar leve — o importante é voltar, não ser perfeito.";
  }
  if (/fechei o dia|fiz tudo|combinado feito|dia fechado|completei hoje/.test(t)) {
    return context && context.streak > 0
      ? `Aí sim! Dia fechado e chama acesa — ${context.streak} dias seguidos não é pouca coisa. Descansa, que amanhã tem mais um pouquinho.`
      : "Aí sim! Dia fechado é o que mantém a chama acesa. Parabéns pela constância de hoje.";
  }
  if (/cansad|desanimad|sem vontade|preguica|desistir|dificil demais/.test(t)) {
    return pick(
      [
        "Te entendo — tem dia que só o mínimo já é vitória. Faz a versão bem leve hoje, só para não zerar, e descansa sem culpa.",
        "Nos dias assim eu diminuo a meta, não abandono: dez minutinhos contam e a corrente agradece. Amanhã a gente vê como acorda.",
      ],
      turn,
    );
  }
  if (/dor|lesao|machuc|joelho|tornozelo| costas/.test(t)) {
    return "Opa, cuida disso primeiro: hoje troca o treino por algo leve, sem forçar. Se a dor continuar, vale procurar um profissional antes de voltar ao ritmo normal.";
  }
  if (/whatsapp|telefone|numero|celular/.test(t)) {
    return /\d{4,}/.test(text)
      ? "Anotado, obrigado! Te chamo por lá quando formos combinar o próximo treino."
      : "Pode passar sim — manda seu número que eu salvo aqui e a gente combina por lá.";
  }
  if (/corrida|correr|treino|treinar|caminhada|caminhar|pedal|bicicleta|academia|musculacao|exercicio/.test(t)) {
    return pick(
      [
        `Boa! ${friendToday(friend).replace(/^por aqui/, "Por aqui")}. Se quiser, a gente combina um treino leve no fim de semana, cada um no seu ritmo.`,
        "Fechado. Prefere cedinho ou no fim da tarde? Eu me adapto — o importante é não deixar a corrente esfriar.",
        "Topo! Um ritmo leve, conversando, só para manter a constância. Você escolhe o dia.",
      ],
      turn,
    );
  }
  if (/leitura|ler|livro|pagina/.test(t)) {
    return pick(
      [
        "Ler um pouquinho por dia mudou meu ritmo também. O que você está lendo agora?",
        "Boa! Eu deixo o livro do lado da cama: dez páginas antes de dormir e o hábito se sustenta sozinho.",
      ],
      turn,
    );
  }
  if (/medita|respira|calma|ansiedade|estresse/.test(t)) {
    return "Respirar fundo uns minutos ajuda demais. Eu faço cedinho, antes do celular — o dia começa outro. Já tentou assim?";
  }
  if (/sono|dormir|acordar|insomnia/.test(t)) {
    return "Sono manda em tudo, né? Quando durmo bem, o hábito do dia seguinte sai quase sozinho. Que horas você costuma deitar?";
  }
  if (/comida|alimentacao|dieta|acucar|cafe/.test(t)) {
    return "Alimentação é o hábito silencioso que sustenta os outros. Eu comecei trocando uma coisinha só, sem radicalizar — funcionou melhor assim.";
  }
  if (/trabalho|estudo|estudar|curso|projeto/.test(t)) {
    return "Trabalho e constância combinam quando a gente protege um tempinho fixo do dia. Você costuma fazer isso de manhã ou à noite?";
  }
  if (/familia|filha|filho|esposa|marido|mae|pai/.test(t)) {
    return "Família junto no ritmo é outra coisa, né? Quando eles veem a gente fazendo, acabam entrando no clima também.";
  }
  if (/foto/.test(t)) {
    return "Manda sim! Conquista com foto inspira a turma de um jeito que texto nenhum consegue.";
  }
  if (/quando|que dia|que horas|amanha|fim de semana|sabado|domingo/.test(t)) {
    return pick(
      [
        "Para mim, sábado de manhã funciona bem — cedinho, antes do calor. Serve para você?",
        "Amanhã cedinho eu consigo. Se preferir o fim de semana, a gente ajusta sem pressa.",
      ],
      turn,
    );
  }
  if (/onde|parque|lugar/.test(t)) {
    return "No parque perto de casa costuma ser bem tranquilo, principalmente cedinho. Quer que a gente se encontre na entrada?";
  }
  if (/como voce consegue|seu segredo|como comecou|como voce faz|dica/.test(t)) {
    return `Comecei bem leve, um pouquinho por dia — hoje ${lowerFirst(friend.action)}, e já são ${friend.streak} dias seguidos. O segredo foi diminuir a meta nos dias ruins em vez de pular o dia.`;
  }
  if (/meta|habito|corrente|constancia|ritmo|chama/.test(t)) {
    if (context?.todayClosed) {
      return `Você já fechou o dia de hoje, então a chama está garantida. Por aqui, ${friendToday(friend)}. Amanhã a gente renova o combinado.`;
    }
    if (context?.pendingHabitName) {
      return `Um dia de cada vez: hoje ainda falta ${lowerFirst(context.pendingHabitName)} para fechar seu combinado de ${context.goalTarget}. Faz a versão leve dele e a chama segue acesa.`;
    }
    return "Um dia de cada vez. Hoje feito já conta muito — a corrente se constrói assim, sem heroísmo.";
  }
  if (/quanto falta|falta muito|quantos/.test(t) && context) {
    return context.todayClosed
      ? "Hoje você já fechou o combinado — o resto é bônus, só se quiser."
      : `Hoje você fez ${context.doneCount} de ${context.goalTarget} do combinado${context.pendingHabitName ? `; falta ${lowerFirst(context.pendingHabitName)} para fechar o dia` : ""}.`;
  }
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/.test(t)) {
    return pick(
      [
        `Oi! Tudo bem por aí? ${friendToday(friend).replace(/^por aqui/, "Por aqui")}. Como está seu ritmo hoje?`,
        `Oi! Que bom te ver por aqui. Já fez o seu hoje ou ainda vai fazer?`,
      ],
      turn,
    );
  }
  if (/\?$/.test(text.trim())) {
    return pick(
      [
        `Boa pergunta. Do meu lado, ${friendToday(friend)} — e para você, como está sendo?`,
        "Acho que sim, do jeito leve: um pouquinho por dia, sem tentar compensar tudo de uma vez. Faz sentido para você?",
      ],
      turn,
    );
  }
  return pick(
    [
      `Recebi sim, obrigado por chamar. ${friendToday(friend).replace(/^por aqui/, "Por aqui")} — me conta, como está seu dia?`,
      "Boa! Gostei da mensagem. A gente vai se falando por aqui, no ritmo da turma.",
      context?.pendingHabitName && !context.todayClosed
        ? `Combinado. E hoje, já fez ${lowerFirst(context.pendingHabitName)} ou fica para mais tarde?`
        : "Combinado. Qualquer coisa, chama aqui que eu respondo — sem pressa.",
    ],
    turn + firstName.length,
  );
}

/* resposta pequena ao parabéns ou comentário na postagem dela:
   agradece citando o que ela fez e, no comentário, reage ao que
   a pessoa escreveu — não é frase solta igual para todo mundo */
export function postReplyText(
  kind: "cheer" | "comment",
  turn: number,
  friend: Friend,
  myText?: string,
): string {
  const t = normalizeVoice(myText ?? "");
  if (kind === "comment") {
    if (/como|dica|segredo/.test(t)) {
      return `Comecei bem leve e fui somando um pouquinho por dia — hoje ${lowerFirst(friend.action)}. Diminuir nos dias ruins, em vez de pular, foi o que segurou minha corrente de ${friend.streak} dias.`;
    }
    if (/tambem|vou fazer|quero|topo|junto/.test(t)) {
      return "Isso! Faz do seu jeito, leve, e depois me conta como foi. A turma junto puxa a gente.";
    }
    if (/parabens|mandou bem|inspira/.test(t)) {
      return `Obrigado! Saber que ${lowerFirst(friend.action)} inspirou alguém dá um gás para amanhã.`;
    }
    if (/\?$/.test((myText ?? "").trim())) {
      return `Boa pergunta! Por aqui foi assim: ${lowerFirst(friend.action)}, sem pressa e sem pular o dia. E você, como está no seu ritmo?`;
    }
    return pick(
      [
        "Boa! Obrigado por comentar — é isso aí, um dia de cada vez.",
        "Valeu pelo comentário! Seguimos no ritmo, cada um no seu passo.",
      ],
      turn,
    );
  }
  return pick(
    [
      `Obrigado pelo incentivo! Hoje ${lowerFirst(friend.action)} — ajuda demais a não quebrar a corrente de ${friend.streak} dias.`,
      "Valeu mesmo! Amanhã tem mais um pouquinho, e a turma junto faz diferença.",
      "Obrigado! Ver o incentivo de vocês dá um gás para manter o combinado.",
    ],
    turn,
  );
}

/* incentivo único de um amigo próximo à vitória que a pessoa
   acabou de compartilhar: cita a vitória (e a meta, quando há),
   em vez de parabéns genérico de várias pessoas ao mesmo tempo */
export function winCheerText(input: {
  title: string;
  phrase?: string;
  goalName?: string;
  streak: number;
}): string {
  const title = input.title.trim();
  if (input.goalName) {
    return `Vi sua conquista: ${lowerFirst(title)}. Mais um passo rumo a ${lowerFirst(input.goalName)} — constância bonita de ver!`;
  }
  if (input.phrase?.trim()) {
    return `Vi sua conquista: ${lowerFirst(title)}. “${input.phrase.trim()}” — é exatamente esse espírito. Parabéns!`;
  }
  return input.streak > 1
    ? `Vi sua conquista: ${lowerFirst(title)}. ${input.streak} dias seguidos mantendo o ritmo — parabéns pela constância!`
    : `Vi sua conquista: ${lowerFirst(title)}. Parabéns por compartilhar — a turma comemora junto!`;
}

/* comentário de continuação num tópico onde a pessoa participou,
   na virada do dia: responde ao assunto do tópico e ao que ela
   escreveu, uma vez só — não é movimento genérico em qualquer
   comunidade */
export function communityFollowUpText(input: {
  topicTitle: string;
  myLastComment?: string;
  turn: number;
}): string {
  const topic = input.topicTitle.trim();
  if (input.myLastComment?.trim()) {
    return pick(
      [
        `Voltei neste tópico (${lowerFirst(topic)}) para contar: testei o que você comentou e funcionou por aqui também. Obrigado por compartilhar!`,
        `Sobre ${lowerFirst(topic)}: seu comentário me fez ajustar meu ritmo esta semana e já senti diferença. Quem mais testou?`,
      ],
      input.turn,
    );
  }
  return pick(
    [
      `Passando neste tópico (${lowerFirst(topic)}) para dizer que consegui manter a semana inteira. Bora, turma!`,
      `Isso aqui (${lowerFirst(topic)}) virou meu ritual. Quem mais está junto nessa?`,
    ],
    input.turn,
  );
}
