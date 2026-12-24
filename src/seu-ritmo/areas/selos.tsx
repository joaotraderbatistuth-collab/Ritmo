/* Sistema de selos — regras, três níveis e medalhão. Tudo que reconhece um feito se chama selo e mora numa área única. No aplicativo real: `badges` e `user_badges`. */
import {
myChallengeWins
} from "./desafios-regras";
import {
type SimState
} from "./estado";
import {
levelIndexFor
} from "./gamificacao";
import {
Activity,
Award,
BookOpen,
Crown,
Flag,
Flame,
Footprints,
Heart,
Lock,
Megaphone,
MessageCircle,
PenLine,
Send,
Smile,
Sparkles,
Star,
Store,
Sunrise,
Target,
Timer,
Trophy,
UserPlus,
Users,
Waves,
Zap,
type LucideIcon
} from "lucide-react";
import {
COMPLIMENT_TYPES
} from "./pessoas-reconhecimento";

/* ---------- área Eu ---------- */


/* ---------- sistema de selos: regras e três níveis ----------
   Cada selo tem regra clara e três degraus — bronze, prata e ouro —
   contados do que a pessoa realmente faz: comentar, abrir tópico,
   colaborar nas comunidades, elogiar, receber elogio, trazer amigos,
   incentivar e manter a corrente. Na área Eu fica só a área pequena
   com as imagenzinhas; o detalhe mora na área de selos. */
export const BADGE_TIERS = [
  { label: "a conquistar", color: "#93a89d", soft: "#112019" },
  { label: "bronze", color: "#e0a458", soft: "#33200a" },
  { label: "prata", color: "#c9d1d9", soft: "#232a30" },
  { label: "ouro", color: "#ffc21c", soft: "#33270a" },
] as const;

/* famílias dos selos: incentivar o outro, fazer e comunidade */
export type BadgeCategory = "incentivar" | "fazer" | "comunidade";

export const BADGE_CATEGORIES: { key: BadgeCategory; label: string }[] = [
  { key: "incentivar", label: "Incentivar o outro" },
  { key: "fazer", label: "Fazer" },
  { key: "comunidade", label: "Comunidade" },
];

export interface MyBadge {
  id: string;
  label: string;
  rule: string;
  icon: LucideIcon;
  value: number;
  unit: string;
  thresholds: [number, number, number];
  tier: 0 | 1 | 2 | 3;
  nextThreshold: number | null;
  missing: number;
  category: BadgeCategory;
  /* nível da planta que desbloqueia o selo (0 = Semente, já aberto) */
  unlockLevel: number;
  /* planta ainda não chegou no nível: selo visível, mas travado */
  locked: boolean;
}

export function myBadges(state: SimState): MyBadge[] {
  const myComments = state.communities.reduce(
    (sum, c) =>
      sum +
      c.topics.reduce(
        (topicSum, t) =>
          topicSum + t.comments.filter((comment) => comment.authorId === "me").length,
        0,
      ),
    0,
  );
  const myTopics = state.communities.reduce(
    (sum, c) => sum + c.topics.filter((t) => t.authorId === "me").length,
    0,
  );
  const communitiesCreated = state.communities.filter((c) => c.ownerId === "me").length;
  const pollVotes = state.communities.filter((c) => c.poll?.myVote).length;
  const likesGiven = state.communities.reduce(
    (sum, c) =>
      sum +
      c.topics.reduce(
        (topicSum, t) =>
          topicSum +
          (t.likedByMe ? 1 : 0) +
          t.comments.filter((comment) => comment.likedByMe).length,
        0,
      ),
    0,
  );
  const collaboration =
    myComments + myTopics * 3 + communitiesCreated * 5 + pollVotes + likesGiven;
  const complimentsGiven = state.friends.reduce(
    (sum, f) => sum + (f.myCompliments?.length ?? 0),
    0,
  );
  const complimentsReceived = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  /* contadores dos selos que desbloqueiam com a planta */
  const complimentTypesGiven = new Set(
    state.friends.flatMap((f) => f.myCompliments ?? []),
  ).size;
  const friendComments = state.friends.reduce(
    (sum, f) => sum + (f.myComments?.length ?? 0),
    0,
  );
  const closeFriends = state.friends.filter((f) => f.close).length;
  const privateSent = state.privateMessages.filter((m) => m.from === "me").length;
  const cheeredTodayCount = state.friends.filter((f) => f.cheered).length;
  const activitiesCount = state.activities.length;
  const distanceKm = Math.round(
    state.activities.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0),
  );
  const tasksDone = state.boards.reduce(
    (sum, board) => sum + board.cards.filter((card) => card.col === "done").length,
    0,
  );
  const goalStepsDone = state.bigGoals.reduce(
    (sum, goal) => sum + goal.plan.filter((step) => step.done).length,
    0,
  );
  const weekHabitsDone = state.habits.reduce((sum, h) => sum + h.weekDone, 0);
  const myListings = state.marketplaceListings.filter(
    (item) => item.sellerId === "me",
  ).length;

  const defs: {
    id: string;
    label: string;
    rule: string;
    icon: LucideIcon;
    value: number;
    unit: string;
    thresholds: [number, number, number];
    category?: BadgeCategory;
    unlockLevel?: number;
  }[] = [
    {
      id: "comentador",
      label: "Comentador",
      rule: "Comentários seus nos tópicos das comunidades.",
      icon: MessageCircle,
      value: myComments,
      unit: "comentários",
      thresholds: [3, 15, 40],
    },
    {
      id: "colaborador",
      label: "Maior colaborador",
      rule: "Pontos de colaboração nas comunidades: comentário vale 1, tópico criado vale 3, comunidade criada vale 5, voto em enquete e curtida valem 1.",
      icon: Users,
      value: collaboration,
      unit: "pontos de colaboração",
      thresholds: [10, 35, 80],
    },
    {
      id: "puxa-conversa",
      label: "Puxa conversa",
      rule: "Tópicos que você abriu nas comunidades.",
      icon: Megaphone,
      value: myTopics,
      unit: "tópicos criados",
      thresholds: [1, 5, 15],
    },
    {
      id: "quem-mais-elogia",
      label: "Quem mais elogia",
      rule: "Elogios de um toque que você deu nos perfis das pessoas.",
      icon: Heart,
      value: complimentsGiven,
      unit: "elogios dados",
      thresholds: [5, 15, 30],
    },
    {
      id: "quem-mais-recebe",
      label: "Quem mais recebe elogio",
      rule: "Elogios que as pessoas deram para você.",
      icon: Award,
      value: complimentsReceived,
      unit: "elogios recebidos",
      thresholds: [10, 25, 50],
    },
    {
      id: "chama-a-turma",
      label: "Chama a turma",
      rule: "Amigos que você trouxe, adicionando pessoas na aba Juntos.",
      icon: UserPlus,
      value: state.invitedFriends,
      unit: "amigos trazidos",
      thresholds: [1, 3, 5],
    },
    {
      id: "comunidades-criadas",
      label: "Comunidades criadas",
      rule: "Comunidades que você criou para reunir a turma.",
      icon: Crown,
      value: communitiesCreated,
      unit: "comunidades criadas",
      thresholds: [1, 3, 5],
    },
    {
      id: "incentiva",
      label: "Incentiva a turma",
      rule: "Incentivos que você deu nas conquistas das pessoas.",
      icon: Zap,
      value: state.cheersGivenTotal,
      unit: "incentivos dados",
      thresholds: [10, 30, 60],
    },
    {
      id: "desafios",
      label: "Desafios cumpridos",
      rule: "Desafios entre amigos em que você cumpriu a própria meta da semana, sem competir com ninguém.",
      icon: Trophy,
      value: myChallengeWins(state),
      unit: "desafios cumpridos",
      thresholds: [1, 3, 6],
    },
    {
      id: "corrente",
      label: "Corrente forte",
      rule: "Dias seguidos mantendo a corrente do ritmo.",
      icon: Flame,
      value: state.streak,
      unit: "dias seguidos",
      thresholds: [7, 21, 60],
    },
    /* --- selos que desbloqueiam conforme a planta cresce ---
       Incentivar o outro e fazer, em variações criativas: cada
       nível da planta (Broto, Mudinha, Galhinho...) abre selos
       novos para caçar. Bloqueado mostra a regra e o nível que
       abre; o que a pessoa já fez conta quando desbloquear. */
    {
      id: "elogio-sob-medida",
      label: "Elogio sob medida",
      rule: "Tipos diferentes de elogio que você já usou nas pessoas — cada pessoa merece o elogio certo.",
      icon: Sparkles,
      value: complimentTypesGiven,
      unit: "tipos de elogio usados",
      thresholds: [3, 5, 8],
      category: "incentivar",
      unlockLevel: 1,
    },
    {
      id: "palavra-que-fica",
      label: "Palavra que fica",
      rule: "Comentários que você escreveu nas conquistas das pessoas, além do Parabéns de um toque.",
      icon: PenLine,
      value: friendComments,
      unit: "comentários nas conquistas",
      thresholds: [3, 10, 25],
      category: "incentivar",
      unlockLevel: 1,
    },
    {
      id: "primeiros-passos",
      label: "Primeiros passos",
      rule: "Atividades físicas registradas, manuais ou do Strava conectado.",
      icon: Footprints,
      value: activitiesCount,
      unit: "atividades registradas",
      thresholds: [3, 10, 25],
      category: "fazer",
      unlockLevel: 1,
    },
    {
      id: "circulo-de-confianca",
      label: "Círculo de confiança",
      rule: "Amigos próximos marcados com a estrelinha: gente para incentivar de perto, todo dia.",
      icon: Star,
      value: closeFriends,
      unit: "amigos próximos",
      thresholds: [2, 4, 6],
      category: "incentivar",
      unlockLevel: 2,
    },
    {
      id: "corpo-em-movimento",
      label: "Corpo em movimento",
      rule: "Quilômetros somados nas suas atividades registradas.",
      icon: Activity,
      value: distanceKm,
      unit: "km registrados",
      thresholds: [25, 100, 300],
      category: "fazer",
      unlockLevel: 2,
    },
    {
      id: "participa-da-roda",
      label: "Participa da roda",
      rule: "Votos em enquetes e curtidas suas nos tópicos e comentários das comunidades.",
      icon: Smile,
      value: pollVotes + likesGiven,
      unit: "votos e curtidas",
      thresholds: [3, 10, 25],
      category: "comunidade",
      unlockLevel: 2,
    },
    {
      id: "conversa-que-acolhe",
      label: "Conversa que acolhe",
      rule: "Mensagens privadas que você enviou para as pessoas — incentivo também mora na conversa.",
      icon: Send,
      value: privateSent,
      unit: "mensagens enviadas",
      thresholds: [3, 10, 25],
      category: "incentivar",
      unlockLevel: 3,
    },
    {
      id: "mente-no-lugar",
      label: "Mente no lugar",
      rule: "Sessões de foco rápido concluídas, um respiro de concentração por vez.",
      icon: Timer,
      value: state.focusSessions.length,
      unit: "sessões de foco",
      thresholds: [5, 20, 50],
      category: "fazer",
      unlockLevel: 3,
    },
    {
      id: "vitrine-do-bem",
      label: "Vitrine do bem",
      rule: "Anúncios seus no Marketplace: serviço, produto ou outra oferta para a comunidade.",
      icon: Store,
      value: myListings,
      unit: "anúncios no Marketplace",
      thresholds: [1, 3, 5],
      category: "comunidade",
      unlockLevel: 3,
    },
    {
      id: "torcedor-fiel",
      label: "Torcedor fiel",
      rule: "Pessoas que você incentivou hoje — fechar o dia com todo mundo incentivado é o ouro.",
      icon: Sunrise,
      value: cheeredTodayCount,
      unit: "pessoas incentivadas hoje",
      thresholds: [3, 6, 8],
      category: "incentivar",
      unlockLevel: 4,
    },
    {
      id: "dia-fechado",
      label: "Dia fechado, mente leve",
      rule: "Revisões do dia feitas: energia, humor, planejado × feito e os campos do dia escritos.",
      icon: BookOpen,
      value: state.reviews.length,
      unit: "revisões feitas",
      thresholds: [5, 20, 50],
      category: "fazer",
      unlockLevel: 4,
    },
    {
      id: "tarefa-cumprida",
      label: "Tarefa cumprida",
      rule: "Cartões seus na etapa Feito dos quadros — tirar do papel e concluir.",
      icon: Flag,
      value: tasksDone,
      unit: "tarefas concluídas",
      thresholds: [5, 15, 40],
      category: "fazer",
      unlockLevel: 5,
    },
    {
      id: "plano-em-andamento",
      label: "Plano em andamento",
      rule: "Passos concluídos nos planos das suas metas maiores, check a check.",
      icon: Target,
      value: goalStepsDone,
      unit: "passos de metas concluídos",
      thresholds: [3, 10, 25],
      category: "fazer",
      unlockLevel: 6,
    },
    {
      id: "semana-cheia",
      label: "Semana cheia",
      rule: "Hábitos marcados somados nesta semana, em todos os seus hábitos.",
      icon: Waves,
      value: weekHabitsDone,
      unit: "hábitos marcados na semana",
      thresholds: [10, 20, 28],
      category: "fazer",
      unlockLevel: 7,
    },
  ];

  const plantLevel = levelIndexFor(state.points);
  const legacyCategory: Record<string, BadgeCategory> = {
    comentador: "comunidade",
    colaborador: "comunidade",
    "puxa-conversa": "comunidade",
    "quem-mais-elogia": "incentivar",
    "quem-mais-recebe": "incentivar",
    "chama-a-turma": "incentivar",
    "comunidades-criadas": "comunidade",
    incentiva: "incentivar",
    desafios: "fazer",
    corrente: "fazer",
  };
  return defs.map((def) => {
    const unlockLevel = def.unlockLevel ?? 0;
    const locked = plantLevel < unlockLevel;
    /* travado não conquista nível ainda: o que já foi feito conta
       assim que a planta chegar no nível que desbloqueia */
    const tier = (locked
      ? 0
      : def.value >= def.thresholds[2]
        ? 3
        : def.value >= def.thresholds[1]
          ? 2
          : def.value >= def.thresholds[0]
            ? 1
            : 0) as 0 | 1 | 2 | 3;
    const nextThreshold = tier < 3 ? (def.thresholds[tier as 0 | 1 | 2] ?? null) : null;
    return {
      ...def,
      category: def.category ?? legacyCategory[def.id] ?? "comunidade",
      unlockLevel,
      locked,
      tier,
      nextThreshold,
      missing: nextThreshold !== null ? Math.max(0, nextThreshold - def.value) : 0,
    };
  });
}

/* imagenzinha do selo: medalhão na cor do nível conquistado */
export function BadgeMedallion({ badge, size = 52 }: { badge: MyBadge; size?: number }) {
  const tier = BADGE_TIERS[badge.tier];
  const Icon = badge.icon;
  return (
    <span
      aria-hidden
      className="relative flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: tier.soft,
        color: tier.color,
        boxShadow: `inset 0 0 0 2px ${tier.color}`,
        opacity: badge.tier === 0 ? 0.55 : 1,
      }}
    >
      <Icon size={Math.round(size * 0.44)} strokeWidth={2.2} />
      {badge.locked && (
        <span
          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)] ring-1 ring-[var(--border)]"
        >
          <Lock size={12} aria-hidden />
        </span>
      )}
      {badge.tier > 0 && (
        <span
          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-2xs font-extrabold"
          style={{ background: tier.color, color: "#1a1206" }}
        >
          {badge.tier}
        </span>
      )}
    </span>
  );
}



/* Área de mensagens privadas: tela cheia, só conversas privadas.
   À esquerda ficam as pessoas que já trocaram mensagem com você
   (nome de cada uma); ao tocar num nome, a conversa dela aparece
   ao lado, e é ali que se lê e responde. A notificação só avisa
   e traz para cá — dentro dela não se responde. */
