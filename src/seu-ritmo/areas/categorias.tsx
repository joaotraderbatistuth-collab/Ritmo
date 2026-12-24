/* Área: categorias coloridas do fórum e do Marketplace.
   Separado do App.tsx na reorganização por áreas (bastidores
   para o sócio): cor e ícone de cada assunto/categoria, sem
   depender do estado da simulação. */
import {
Activity,
Apple,
BookOpen,
Footprints,
Moon,
Shapes,
Smartphone,
Tag,
Zap,
type LucideIcon,
} from "lucide-react";

/* ---------- categorias coloridas: fórum e Marketplace ----------
   Cada assunto/categoria tem cor e ícone próprios para bater o
   olho e saber do que se trata sem ler tudo. "Outros" é sempre
   o genérico cinza, com ícone de formas; categoria criada pela
   pessoa ganha uma cor fixa da paleta (sempre a mesma para o
   mesmo nome) e ícone de etiqueta. */
export interface CategoryTagStyle {
  color: string;
  soft: string;
  icon: LucideIcon;
}

export const GENERIC_TAG_STYLE: CategoryTagStyle = {
  color: "var(--dim)",
  soft: "var(--surface-2)",
  icon: Shapes,
};

export const CUSTOM_TAG_STYLES: CategoryTagStyle[] = [
  { color: "var(--pink)", soft: "var(--pink-soft)", icon: Tag },
  { color: "var(--cyan)", soft: "var(--cyan-soft)", icon: Tag },
  { color: "var(--purple)", soft: "var(--purple-soft)", icon: Tag },
  { color: "var(--gold)", soft: "var(--gold-soft)", icon: Tag },
  { color: "var(--green)", soft: "var(--green-soft)", icon: Tag },
  { color: "var(--orange)", soft: "var(--orange-soft)", icon: Tag },
];

export function customTagStyle(label: string): CategoryTagStyle {
  let hash = 0;
  for (const ch of label.trim().toLowerCase()) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return CUSTOM_TAG_STYLES[hash % CUSTOM_TAG_STYLES.length] ?? GENERIC_TAG_STYLE;
}

export const FORUM_SUBJECT_STYLES: Record<string, CategoryTagStyle> = {
  "Atividade física": { color: "var(--green)", soft: "var(--green-soft)", icon: Activity },
  Corrida: { color: "var(--orange)", soft: "var(--orange-soft)", icon: Footprints },
  "Alimentação": { color: "var(--pink)", soft: "var(--pink-soft)", icon: Apple },
  Sono: { color: "var(--purple)", soft: "var(--purple-soft)", icon: Moon },
  Produtividade: { color: "var(--blue)", soft: "var(--blue-soft)", icon: Zap },
  Aplicativo: { color: "var(--cyan)", soft: "var(--cyan-soft)", icon: Smartphone },
  Leitura: { color: "var(--gold)", soft: "var(--gold-soft)", icon: BookOpen },
  Outros: GENERIC_TAG_STYLE,
};

export const DEFAULT_FORUM_SUBJECTS = [
  "Atividade física",
  "Corrida",
  "Alimentação",
  "Sono",
  "Produtividade",
  "Aplicativo",
  "Leitura",
  "Outros",
];

export function forumSubjectStyle(label: string): CategoryTagStyle {
  return FORUM_SUBJECT_STYLES[label] ?? customTagStyle(label);
}

/* assuntos dos tópicos de exemplo que já estavam salvos sem tag:
   ganham a deles na leitura, uma vez, sem mexer no texto */
export const SEED_TOPIC_SUBJECTS: Record<string, string[]> = {
  "top-soneca-1": ["Sono"],
  "top-soneca-2": ["Sono"],
  "top-sol-1": ["Corrida", "Atividade física"],
  "top-sol-2": ["Corrida"],
  "top-leitura-1": ["Leitura"],
  "top-leitura-2": ["Leitura", "Sono"],
  "top-treino-1": ["Atividade física"],
  "top-cafe-1": ["Alimentação"],
  "top-celular-1": ["Aplicativo", "Produtividade"],
};

export function CategoryTag({
  label,
  tagStyle,
}: {
  label: string;
  tagStyle: CategoryTagStyle;
}) {
  const Icon = tagStyle.icon;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
      style={{ background: tagStyle.soft, color: tagStyle.color }}
    >
      <Icon size={12} aria-hidden />
      {label}
    </span>
  );
}

export function SubjectTags({ subjects }: { subjects: string[] }) {
  if (subjects.length === 0) return null;
  return (
    <span
      className="flex flex-wrap gap-1.5"
      aria-label={`Assuntos: ${subjects.join(", ")}`}
    >
      {subjects.map((subject) => (
        <CategoryTag
          key={subject}
          label={subject}
          tagStyle={forumSubjectStyle(subject)}
        />
      ))}
    </span>
  );
}
