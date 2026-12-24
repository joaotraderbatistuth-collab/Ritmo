/* Área: pessoas e vitrine social — tipos de pessoa, postagem, mensagem privada e depoimento. As sementes SEED_* são SIMULAÇÃO: no aplicativo real somem e entram usuários, `posts`, `messages` e `testimonials` de verdade. O ritmo e as respostas das pessoas fictícias moram em areas/simulacao-interacao.ts. */
import postAnaCorrida from "../assets/post-ana-corrida.jpg";
import postCarlosLeitura from "../assets/post-carlos-leitura.jpg";
import postJuliaTreino from "../assets/post-julia-treino.jpg";
import postMarianaCaminhada from "../assets/post-mariana-caminhada.jpg";
import postPedroMeditacao from "../assets/post-pedro-meditacao.jpg";
import postRafaelLeitura from "../assets/post-rafael-leitura.jpg";
import postSofiaDiario from "../assets/post-sofia-diario.jpg";
import {
type IconKey
} from "./habitos-tipos";
import {
Bike,
BookOpen,
Clapperboard,
Dumbbell,
Footprints,
Music,
Sparkles,
Zap,
type LucideIcon
} from "lucide-react";
import {
normalizeVoice
} from "./navegacao-e-voz";

export interface ReceivedCheer {
  from: string;
  message: string;
}

export interface Friend {
  id: string;
  name: string;
  initials: string;
  color: string;
  action: string;
  detail: string;
  icon: IconKey;
  streak: number;
  since: string;
  phrase: string;
  points: number;
  /* pontos só desta semana (amigos nesta semana; recomeça segunda) */
  weekPoints?: number;
  /* pontos da temporada do mês: é por eles que a liga ranqueia */
  monthPoints?: number;
  cheered: boolean;
  cheerMessage?: string | null;
  /* comentários que eu escrevi depois de já ter dado parabéns:
     dar parabéns não fecha a conversa, comentar continua aberto */
  myComments?: string[];
  /* respostas pequenas dela ao meu parabéns/comentário, que
     chegam segundos depois, como numa conversa de verdade */
  repliesToMe?: string[];
  /* aba Juntos: amigo próximo, se já fez hoje, quando fez, incentivos
     que já recebeu e o perfil simples (metas e conquistas recentes) */
  close?: boolean;
  doneToday?: boolean;
  whenLabel?: string;
  minutesAgo?: number;
  received?: ReceivedCheer[];
  goals?: string[];
  recentWins?: string[];
  /* foto da conquista, quando houver — o cartão do feed mostra grande */
  photoDataUrl?: string | null;
  /* elogios de um toque recebidos, contados por tipo no perfil;
     myCompliments são os tipos que eu já dei para esta pessoa */
  compliments?: Record<string, number>;
  myCompliments?: string[];
  /* depoimentos escritos para esta pessoa, aparecendo no perfil público */
  testimonials?: Testimonial[];
  /* pedido de conexão enviado pelo perfil, aguardando aceite:
     ao aceitar, vira conexão de amizade (a estrelinha vem depois) */
  connectionRequested?: boolean;
  /* conexão de amizade aceita; a estrelinha de amigo próximo
     (close) é a marcação que vem depois da conexão */
  connected?: boolean;
  /* interesses de hábitos saudáveis que aparecem no perfil e
     alimentam o filtro de pessoas do Juntos: esportes (corrida,
     musculação, HIIT, pedal), leitura/literatura, música, filmes
     e séries educativas — e o que a pessoa escrever em "outro" */
  interests?: string[];
}

/* interesses amplos de conexão por hábitos saudáveis */
export const PERSON_INTERESTS: { label: string; icon: LucideIcon }[] = [
  { label: "Corrida", icon: Footprints },
  { label: "Musculação", icon: Dumbbell },
  { label: "HIIT", icon: Zap },
  { label: "Pedal / ciclismo", icon: Bike },
  { label: "Leitura e literatura", icon: BookOpen },
  { label: "Música", icon: Music },
  { label: "Filmes e séries educativas", icon: Clapperboard },
];

export const SEED_INTERESTS: Record<string, string[]> = {
  ana: ["Corrida", "Pedal / ciclismo", "Música"],
  carlos: ["Leitura e literatura", "Filmes e séries educativas"],
  julia: ["Musculação", "HIIT", "Música"],
  pedro: ["Caminhada", "Meditação", "Leitura e literatura"],
  mariana: ["HIIT", "Pedal / ciclismo", "Música"],
  rafael: ["Leitura e literatura", "Filmes e séries educativas"],
  sofia: ["Escrita", "Corrida", "Filmes e séries educativas"],
  lucas: ["Caminhada", "Pedal / ciclismo"],
};

export function friendInterests(friend: Friend): string[] {
  return friend.interests && friend.interests.length > 0
    ? friend.interests
    : [...(SEED_INTERESTS[friend.id] ?? [])];
}

export function interestIcon(label: string): LucideIcon {
  return (
    PERSON_INTERESTS.find(
      (interest) => normalizeVoice(interest.label) === normalizeVoice(label),
    )?.icon ?? Sparkles
  );
}

/* foto da postagem de cada pessoa da simulação: a conquista vem
   com foto, e o ícone do que ela fez aparece menor, como selo
   sobre a foto. Quem ainda não fez hoje não tem foto de
   conquista — aparece só o ícone pequeno */
export const POST_PHOTOS: Record<string, { src: string; position: string }> = {
  ana: { src: postAnaCorrida, position: "50% 42%" },
  carlos: { src: postCarlosLeitura, position: "50% 38%" },
  julia: { src: postJuliaTreino, position: "50% 40%" },
  pedro: { src: postPedroMeditacao, position: "50% 55%" },
  mariana: { src: postMarianaCaminhada, position: "50% 62%" },
  rafael: { src: postRafaelLeitura, position: "50% 42%" },
  sofia: { src: postSofiaDiario, position: "50% 40%" },
};

export function friendPostPhoto(friend: Friend): { src: string; position: string } | null {
  if (friend.doneToday === false) return null;
  if (friend.photoDataUrl) return { src: friend.photoDataUrl, position: "50% 50%" };
  return POST_PHOTOS[friend.id] ?? null;
}

/* mensagem privada simples entre perfis: não é chat — a pessoa
   escreve no perfil, quem recebe vê só a notificação (com a
   mensagem) e, ao tocar, cai na área de mensagens privadas:
   nomes à esquerda, conversa ao lado, para ler e responder lá
   (ex.: trocar WhatsApp). Na notificação não se responde. */
export interface PrivateMessage {
  id: string;
  personId: string;
  from: "me" | "them";
  text: string;
  whenLabel: string;
  read: boolean;
}

export const SEED_PRIVATE_MESSAGES: PrivateMessage[] = [
  {
    id: "pm-ana-1",
    personId: "ana",
    from: "them",
    text: "Oi! Vi que você também corre de manhã. Quer trocar WhatsApp para combinarmos um treino no fim de semana?",
    whenLabel: "hoje de manhã",
    read: false,
  },
];

export interface Testimonial {
  id: string;
  authorId: string;
  text: string;
  whenLabel: string;
}

export const SEED_TESTIMONIALS: Record<string, Testimonial[]> = {
  ana: [
    { id: "dep-ana-1", authorId: "julia", text: "A Ana é daquelas pessoas que puxam a turma junto. Se ela diz que vai correr, pode confiar: ela vai, e ainda te chama.", whenLabel: "há 3 dias" },
    { id: "dep-ana-2", authorId: "pedro", text: "Constância rara. Aprendi mais sobre disciplina vendo a Ana manter a rotina do que em qualquer livro.", whenLabel: "semana passada" },
  ],
  carlos: [
    { id: "dep-carlos-1", authorId: "rafael", text: "Parceiro de leitura dos bons. Sempre indica um capítulo que muda o dia da gente.", whenLabel: "há 5 dias" },
  ],
  julia: [
    { id: "dep-julia-1", authorId: "ana", text: "Treina em casa, sem desculpa e com um humor que contagia. Minha inspiração nos dias preguiçosos.", whenLabel: "há 2 dias" },
  ],
  pedro: [
    { id: "dep-pedro-1", authorId: "sofia", text: "Calma que abraça. Conversar com o Pedro é sair da conversa respirando melhor.", whenLabel: "há 4 dias" },
    { id: "dep-pedro-2", authorId: "ana", text: "O Pedro medita, caminha, incentiva todo mundo e nunca falta. Um exemplo silencioso.", whenLabel: "semana passada" },
  ],
  mariana: [
    { id: "dep-mariana-1", authorId: "julia", text: "Começou agora e já está inspirando a turma. Energia boa demais!", whenLabel: "ontem" },
  ],
  rafael: [
    { id: "dep-rafael-1", authorId: "carlos", text: "Sobreviveu ao café sem açúcar e ainda ajuda quem está no caminho. Respeito máximo.", whenLabel: "há 6 dias" },
  ],
  sofia: [
    { id: "dep-sofia-1", authorId: "pedro", text: "Fecha o dia escrevendo e abre o dia incentivando os outros. Que pessoa.", whenLabel: "há 3 dias" },
  ],
  lucas: [],
};

/* Conquista que a própria pessoa compartilha na aba Juntos: pode vir de
   uma meta já criada, de uma conquista criada antes ou de um texto livre
   novo ("adicionar uma nova") — e entra no feed de hoje na hora. */
export interface MyPost {
  id: string;
  title: string;
  phrase: string;
  icon: IconKey;
  photoDataUrl: string | null;
  /* de onde veio: "habit:<id>", "card:<id>" ou "win" (conquista livre) */
  source?: string;
  /* meta maior ligada ao hábito/tarefa compartilhado, quando houver:
     a postagem mostra para onde aquele passo conta, sem complicar */
  goalName?: string;
  /* incentivos que os amigos já mandaram para esta conquista */
  received?: ReceivedCheer[];
  labels?: string[];
}

export interface CustomWinType {
  title: string;
  icon: IconKey;
}

