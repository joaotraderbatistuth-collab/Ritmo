/* Área: hábitos — ícones, tipo do hábito e tracinhos da sequência. No aplicativo real vira tabelas `habits` e `check_ins`; quem grava é o serviço de hábitos, e recompensas escutam o evento "hábito feito". */
import {
Bike,
BookOpen,
Coffee,
Dumbbell,
Footprints,
Moon,
Music,
PenLine,
Sparkles,
Star,
Sunrise,
Waves,
type LucideIcon
} from "lucide-react";

/* ---------- tipos e dados de exemplo (simulação) ---------- */

/* "custom" é o ícone genérico (estrela) dos ícones que a própria
   pessoa cria com o nome que quiser no formulário de hábito; o nome
   dela fica guardado em customHabitIcons e no iconLabel do hábito */
export type IconKey = "run" | "book" | "dumbbell" | "meditate" | "walk" | "water" | "music" | "write" | "bike" | "moon" | "coffee" | "sun" | "custom";

export const ICONS: Record<IconKey, LucideIcon> = {
  run: Footprints,
  book: BookOpen,
  dumbbell: Dumbbell,
  meditate: Sparkles,
  walk: Footprints,
  water: Waves,
  music: Music,
  write: PenLine,
  bike: Bike,
  moon: Moon,
  coffee: Coffee,
  sun: Sunrise,
  custom: Star,
};

export const ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: "run", label: "Correr" },
  { key: "book", label: "Ler" },
  { key: "dumbbell", label: "Treinar" },
  { key: "meditate", label: "Meditar" },
  { key: "walk", label: "Caminhar" },
  { key: "water", label: "Água" },
  { key: "music", label: "Música" },
  { key: "write", label: "Escrever" },
];

/* Sequência do hábito em tracinhos (decisão do Maurício em
   18/12/2026: tracinhos nos dois modos, Simples e Completo, no
   lugar das argolas da corrente — visual mais limpo). Cada
   tracinho é uma semana já encerrada: "done" = semana completa
   (tracinho verde); "broken" = semana que falhou (tracinho
   vermelho — a sequência recomeça depois dele, sem apagar o
   histórico). A semana atual não fica gravada: o tracinho dela
   fica laranja, em curso, e só fica verde quando a programação
   da semana é completada (weekDone >= weekTarget). */
export type WeekTickState = "done" | "broken";

export interface Habit {
  id: string;
  name: string;
  icon: IconKey;
  /* nome do ícone criado pela pessoa, quando icon é "custom" */
  iconLabel?: string;
  /* meta maior à qual o hábito está ligado (área de metas maiores) */
  bigGoalId?: string;
  meta: string;
  weekDone: number;
  weekTarget: number;
  doneToday: boolean;
  chain: WeekTickState[];
  /* etiquetas universais opcionais, mesma lista de tudo */
  labels?: string[];
}

/* "Meta" sozinha tinha dois sentidos e confundia: o combinado do
   hábito (quantas vezes por semana) vira "Combinado:"; a meta
   maior ligada (21/90/365 dias) aparece como "Meta maior:". O
   texto salvo antigo, com "Meta:", é traduzido na exibição. */
export function habitMetaText(meta: string): string {
  return meta.replace(/^(Meta maior|Meta|Combinado):\s*/i, "").trim();
}
export function habitMetaLabel(habit: Pick<Habit, "meta" | "bigGoalId">): string {
  const text = habitMetaText(habit.meta);
  if (!text) return "";
  return habit.bigGoalId ? `Meta maior: ${text}` : `Combinado: ${text}`;
}

/* A corrente é de cada hábito: um tracinho por semana, e a
   semana só fecha (tracinho verde) cumprindo o combinado
   daquele hábito — decisão do Maurício em 19/12/2026, com a
   explicação no topo de Hábitos, no Saiba mais e nesta linha
   dentro de cada hábito. Combinado em vezes por semana: os
   dias a pessoa escolhe (3x pode ser segunda, quarta e sexta,
   ou quaisquer outros três dias); combinado em dias certos —
   terça e quinta, por exemplo — é nesses dias. Hoje o
   formulário guarda só as vezes por semana, então a linha
   fala das vezes e dos dias livres; no aplicativo real, com
   dias escolhidos, a mesma linha nomeia os dias. */
export function habitChainRule(habit: Pick<Habit, "weekTarget">): string {
  if (habit.weekTarget >= 7) {
    return "Corrente: fecha a semana fazendo todo dia.";
  }
  if (habit.weekTarget === 1) {
    return "Corrente: fecha a semana cumprindo 1 vez, no dia que você escolher.";
  }
  return `Corrente: fecha a semana cumprindo ${habit.weekTarget} vezes, nos dias que você escolher.`;
}

/* atividade física registrada: manual ou vinda do Strava conectado.
   Distância e tempo só quando fazem sentido (musculação pode ter só
   tempo; corrida tem os dois). Compartilhar em Juntos marca shared
   para não pontuar de novo em outro dia. */
