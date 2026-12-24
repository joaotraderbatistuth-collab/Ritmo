/* Área: pessoas — preferências de ordenação, elogios e selos de perfil. SEED_COMPLIMENTS é SIMULAÇÃO. No aplicativo real: `compliments`, `friendships` e `user_badges`. */
import {
levelInfo
} from "./gamificacao";
import {
type IconKey
} from "./habitos-tipos";
import {
Award,
Crown,
Flame,
Gem,
Heart,
MessageCircle,
ShieldCheck,
Smile,
Sparkles,
Target,
Trophy,
Users,
type LucideIcon
} from "lucide-react";
import {
SEED_INTERESTS,
SEED_TESTIMONIALS,
type Friend
} from "./pessoas";
import {
BADGE_TIERS
} from "./selos";

export type PeopleFirst = "proximos" | "pendentes" | "recentes";

export interface PeoplePrefs {
  first: PeopleFirst;
  onlyToday: boolean;
  interestTypes: IconKey[];
}

export const DEFAULT_PEOPLE_PREFS: PeoplePrefs = {
  first: "proximos",
  onlyToday: false,
  interestTypes: [],
};

export const WIN_TYPE_LABELS: Record<IconKey, string> = {
  run: "Corrida",
  book: "Leitura",
  dumbbell: "Treino",
  meditate: "Meditação",
  walk: "Caminhada",
  water: "Água",
  music: "Música",
  write: "Escrita",
  bike: "Bicicleta",
  moon: "Noite",
  coffee: "Café",
  sun: "Sol",
  custom: "Personalizado",
};

/* Frases prontas de incentivo, além do Parabéns de um toque e do texto livre */
export const CHEER_PHRASES = [
  "É isso aí! Segue firme!",
  "Que constância bonita!",
  "Parabéns! Um dia de cada vez.",
  "Boa! Amanhã tem mais.",
];

/* Elogios de um toque no perfil, no espírito dos ícones de afirmação
   do Orkut — mas com gamificação por trás: elogiar rende pontos para
   quem elogia e para quem recebe (uma vez por elogio, sem clique por
   clicar), conta na missão semanal e os elogios acumulados destravam
   selos de reconhecimento no perfil. */
export const COMPLIMENT_TYPES: { key: string; label: string; icon: LucideIcon; color: string }[] = [
  { key: "confiavel", label: "Confiável", icon: ShieldCheck, color: "#00c9a7" },
  { key: "constante", label: "Constante", icon: Flame, color: "#ff8a1e" },
  { key: "incentiva", label: "Incentiva sempre", icon: Heart, color: "#ff7ab6" },
  { key: "energia", label: "Boa energia", icon: Smile, color: "#ffc21c" },
  { key: "foco", label: "Foco total", icon: Target, color: "#7fb8e8" },
  { key: "atleta", label: "Atleta de verdade", icon: Trophy, color: "#2fe08c" },
  { key: "parceiro-treino", label: "Parceiro de treino", icon: Users, color: "#5ec8d8" },
  { key: "acolhe", label: "Escuta e acolhe", icon: MessageCircle, color: "#b388ff" },
];

export const SEED_COMPLIMENTS: Record<
  string,
  { compliments: Record<string, number>; myCompliments: string[] }
> = {
  ana: { compliments: { confiavel: 5, constante: 6, incentiva: 4, energia: 2, foco: 3, atleta: 6, "parceiro-treino": 4, acolhe: 3 }, myCompliments: ["constante"] },
  carlos: { compliments: { confiavel: 3, constante: 2, energia: 1, foco: 2, acolhe: 2 }, myCompliments: [] },
  julia: { compliments: { constante: 5, incentiva: 3, energia: 4, foco: 2, atleta: 5, "parceiro-treino": 3 }, myCompliments: ["energia"] },
  pedro: { compliments: { confiavel: 7, constante: 8, incentiva: 3, energia: 2, foco: 6, atleta: 4, acolhe: 5 }, myCompliments: ["confiavel", "constante"] },
  mariana: { compliments: { energia: 3, incentiva: 1, constante: 1, "parceiro-treino": 2 }, myCompliments: [] },
  rafael: { compliments: { confiavel: 2, constante: 3, foco: 2, atleta: 2 }, myCompliments: [] },
  sofia: { compliments: { incentiva: 4, energia: 3, constante: 3, confiavel: 2, acolhe: 4 }, myCompliments: ["incentiva"] },
  lucas: { compliments: { energia: 1 }, myCompliments: [] },
};

export function withSeedCompliments(friends: Friend[]): Friend[] {
  return friends.map((friend) => {
    const seed = SEED_COMPLIMENTS[friend.id];
    const testimonials = SEED_TESTIMONIALS[friend.id] ?? [];
    const interests =
      friend.interests && friend.interests.length > 0
        ? friend.interests
        : [...(SEED_INTERESTS[friend.id] ?? [])];
    if (!seed || friend.compliments) {
      return {
        ...friend,
        interests,
        testimonials: friend.testimonials ?? [...testimonials],
      };
    }
    return {
      ...friend,
      interests,
      compliments: { ...seed.compliments },
      myCompliments: [...seed.myCompliments],
      testimonials: [...testimonials],
    };
  });
}

export function complimentTotal(friend: Friend): number {
  return COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (friend.compliments?.[type.key] ?? 0),
    0,
  );
}

/* selos que os elogios acumulados destravam no perfil */
export const COMPLIMENT_BADGES: {
  threshold: number;
  label: string;
  icon: LucideIcon;
  tier: 1 | 2 | 3;
}[] = [
  { threshold: 5, label: "Primeiros elogios", icon: Smile, tier: 1 },
  { threshold: 15, label: "Destaque da turma", icon: Award, tier: 2 },
  { threshold: 30, label: "Ícone da comunidade", icon: Gem, tier: 3 },
  { threshold: 50, label: "Lenda dos elogios", icon: Crown, tier: 3 },
];

export interface ProfileBadge {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  soft: string;
}

/* selos de reconhecimento do perfil: elogios acumulados, corrente,
   planta e presença — tudo derivado dos dados reais da pessoa */
export function profileBadges(friend: Friend): {
  badges: ProfileBadge[];
  nextComplimentBadge: { label: string; threshold: number; missing: number } | null;
} {
  const badges: ProfileBadge[] = [];
  const total = complimentTotal(friend);
  for (const badge of COMPLIMENT_BADGES) {
    if (total >= badge.threshold) {
      const tierMeta = BADGE_TIERS[badge.tier];
      badges.push({
        id: `elogios-${badge.threshold}`,
        label: `${badge.label} · ${tierMeta.label} · ${badge.threshold} elogios`,
        icon: badge.icon,
        color: tierMeta.color,
        soft: tierMeta.soft,
      });
    }
  }
  for (const type of COMPLIMENT_TYPES) {
    const count = friend.compliments?.[type.key] ?? 0;
    if (count >= 10) {
      badges.push({
        id: `elogio-${type.key}`,
        label: `10× ${type.label}`,
        icon: type.icon,
        color: type.color,
        soft: "var(--surface-2)",
      });
    }
  }
  const level = levelInfo(friend.points);
  if (level.index >= 5) {
    badges.push({
      id: "planta",
      label: `Planta crescida · ${level.level.name}`,
      icon: Sparkles,
      color: "var(--green)",
      soft: "var(--green-soft)",
    });
  }
  const next = COMPLIMENT_BADGES.find((badge) => total < badge.threshold);
  return {
    badges,
    nextComplimentBadge: next
      ? { label: next.label, threshold: next.threshold, missing: next.threshold - total }
      : null,
  };
}

