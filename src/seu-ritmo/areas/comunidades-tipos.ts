/* Área: comunidades — tipos do fórum (tópico, comentário, enquete, comunidade). No aplicativo real: `communities`, `topics`, `comments`, `polls`. */
import {
SEED_TOPIC_SUBJECTS
} from "./categorias";
import {
type IconKey
} from "./habitos-tipos";

/* ---------- Comunidades: fórum estilo Orkut ----------
   Comunidade tem nome divertido, categoria, membros, tópicos e
   comentários; quem participa abre tópico, comenta, curte e vota
   na enquete. Autor é "me" (a própria pessoa) ou o id de um amigo
   da aba Juntos — nome e foto vêm sempre da mesma fonte. */
export interface CommunityComment {
  id: string;
  authorId: string;
  text: string;
  /* foto enviada junto do comentário (opcional) */
  image?: string | null;
  whenLabel: string;
  likes: number;
  likedByMe?: boolean;
}

export interface CommunityTopic {
  id: string;
  title: string;
  body: string;
  /* assuntos do post (tags coloridas): pode ter vários, ex.:
     Corrida + Atividade física; "Outros" é o genérico cinza e
     assunto criado pela pessoa entra na lista para os próximos */
  subjects?: string[];
  /* foto enviada junto da mensagem que abre o tópico (opcional) */
  image?: string | null;
  authorId: string;
  whenLabel: string;
  likes: number;
  likedByMe?: boolean;
  comments: CommunityComment[];
}

export interface CommunityPoll {
  id: string;
  question: string;
  authorId: string;
  options: { id: string; label: string; votes: number }[];
  /* opção em que a pessoa votou; pode trocar o voto */
  myVote: string | null;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: IconKey;
  color: string;
  /* foto escolhida como ícone da comunidade; sem foto, vale o ícone */
  image?: string | null;
  ownerId: string;
  memberIds: string[];
  labels?: string[];
  topics: CommunityTopic[];
  poll: CommunityPoll | null;
}

export function topicSubjects(topic: CommunityTopic): string[] {
  if (topic.subjects && topic.subjects.length > 0) return topic.subjects;
  return SEED_TOPIC_SUBJECTS[topic.id] ?? [];
}



