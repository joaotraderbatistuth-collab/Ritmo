/* Área: etiquetas universais — lista, estilos, leitura segura e editor. SEED_*_LABELS é SIMULAÇÃO. No aplicativo real: `labels` e `label_assignments` (polimórfico por tipo de item). */
import {
CategoryTag,
customTagStyle,
type CategoryTagStyle
} from "./categorias";
import {
PersonalizarButton
} from "./compartilhado";
import {
type SimState
} from "./estado";
import {
type Habit
} from "./habitos-tipos";
import {
BookOpen,
Check,
Flag,
Heart,
Home,
ListChecks,
Plus,
Smile,
Star,
Tag,
Target,
Users,
Wallet,
Zap,
type LucideIcon
} from "lucide-react";
import {
type BoardCard
} from "./quadros-regras";
import {
createContext,
useContext,
useId,
useState
} from "react";

/* ---------- etiquetas universais (opcionais) ----------
   Uma lista só para tudo: hábito, tarefa, cartão, meta,
   atividade, quadro, finanças, diário, desafio, comunidade,
   anúncio e vitória. Cinco básicas para
   começar e a pessoa cria quantas quiser; etiqueta nunca é
   obrigatória e clicar nela abre para trocar, tirar ou criar
   outra. Buscar pelo nome da etiqueta acha tudo que tem ela.
   Na Personalização, em Etiquetas, a pessoa manda na
   lista inteira: cria, renomeia, troca cor e ícone, muda a ordem
   e exclui — renomear e excluir alcançam tudo que já está
   etiquetado, para nada ficar com etiqueta fantasma. */
export const DEFAULT_LABELS = ["Importante", "Trabalho", "Casa", "Saúde", "Pessoal"];

export const LABEL_STYLES: Record<string, CategoryTagStyle> = {
  Importante: { color: "#ff8a8a", soft: "#3a1712", icon: Flag },
  Trabalho: { color: "#7fb8e8", soft: "#16293d", icon: ListChecks },
  Casa: { color: "#ff8a1e", soft: "#33200a", icon: Home },
  "Saúde": { color: "#ff7ab6", soft: "#331a27", icon: Heart },
  Pessoal: { color: "#b388ff", soft: "#2a1e42", icon: Smile },
};

/* cor e ícone que a pessoa escolheu para uma etiqueta, guardados
   pelo nome dela em state.labelStyles; sem escolha guardada, vale
   o estilo de sempre (básicas) ou a cor fixa do nome (criadas) */
export type LabelColorKey =
  | "vermelho"
  | "laranja"
  | "dourado"
  | "verde"
  | "teal"
  | "azul"
  | "roxo"
  | "rosa"
  | "cinza";
export type LabelIconKey =
  | "etiqueta"
  | "bandeira"
  | "coracao"
  | "casa"
  | "sorriso"
  | "lista"
  | "estrela"
  | "raio"
  | "alvo"
  | "livro"
  | "carteira"
  | "pessoas";

export interface LabelStyleChoice {
  color: LabelColorKey;
  icon: LabelIconKey;
}

export const LABEL_COLORS: {
  key: LabelColorKey;
  label: string;
  color: string;
  soft: string;
}[] = [
  { key: "vermelho", label: "Vermelho", color: "#ff8a8a", soft: "#3a1712" },
  { key: "laranja", label: "Laranja", color: "#ff8a1e", soft: "#33200a" },
  { key: "dourado", label: "Dourado", color: "#ffc21c", soft: "#33270a" },
  { key: "verde", label: "Verde", color: "#2fe08c", soft: "#06301f" },
  { key: "teal", label: "Teal", color: "#5ec8d8", soft: "#12303a" },
  { key: "azul", label: "Azul", color: "#7fb8e8", soft: "#16293d" },
  { key: "roxo", label: "Roxo", color: "#b388ff", soft: "#2a1e42" },
  { key: "rosa", label: "Rosa", color: "#ff7ab6", soft: "#331a27" },
  { key: "cinza", label: "Cinza", color: "#a8b8ae", soft: "#1e2a23" },
];

export const LABEL_ICONS: { key: LabelIconKey; label: string; icon: LucideIcon }[] = [
  { key: "etiqueta", label: "Etiqueta", icon: Tag },
  { key: "bandeira", label: "Bandeira", icon: Flag },
  { key: "coracao", label: "Coração", icon: Heart },
  { key: "casa", label: "Casa", icon: Home },
  { key: "sorriso", label: "Sorriso", icon: Smile },
  { key: "lista", label: "Lista", icon: ListChecks },
  { key: "estrela", label: "Estrela", icon: Star },
  { key: "raio", label: "Raio", icon: Zap },
  { key: "alvo", label: "Alvo", icon: Target },
  { key: "livro", label: "Livro", icon: BookOpen },
  { key: "carteira", label: "Carteira", icon: Wallet },
  { key: "pessoas", label: "Pessoas", icon: Users },
];

export function labelChoiceStyle(choice: LabelStyleChoice): CategoryTagStyle {
  const color =
    LABEL_COLORS.find((c) => c.key === choice.color) ?? LABEL_COLORS[3]!;
  const icon =
    LABEL_ICONS.find((i) => i.key === choice.icon) ?? LABEL_ICONS[0]!;
  return { color: color.color, soft: color.soft, icon: icon.icon };
}

export function labelStyle(
  label: string,
  choices?: Record<string, LabelStyleChoice>,
): CategoryTagStyle {
  const choice = choices?.[label];
  if (choice) return labelChoiceStyle(choice);
  return LABEL_STYLES[label] ?? customTagStyle(label);
}

/* a escolha que está valendo para a etiqueta, mesmo quando ela
   nunca foi personalizada: a cor e o ícone de sempre viram a
   seleção inicial dos seletores, para a pessoa partir do que vê */
export function effectiveLabelChoice(
  label: string,
  choices?: Record<string, LabelStyleChoice>,
): LabelStyleChoice {
  const saved = choices?.[label];
  if (saved) return saved;
  const style = labelStyle(label);
  return {
    color:
      LABEL_COLORS.find((c) => c.color === style.color)?.key ?? "verde",
    icon: LABEL_ICONS.find((i) => i.icon === style.icon)?.key ?? "etiqueta",
  };
}

export function sanitizeLabelStyles(
  value: unknown,
): Record<string, LabelStyleChoice> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const clean: Record<string, LabelStyleChoice> = {};
  for (const [rawName, rawChoice] of Object.entries(
    value as Record<string, unknown>,
  )) {
    const name = rawName.trim().slice(0, 30);
    if (!name || !rawChoice || typeof rawChoice !== "object") continue;
    const choice = rawChoice as { color?: unknown; icon?: unknown };
    const color = LABEL_COLORS.find((c) => c.key === choice.color)?.key;
    const icon = LABEL_ICONS.find((i) => i.key === choice.icon)?.key;
    if (color && icon) clean[name] = { color, icon };
  }
  return clean;
}

/* os estilos escolhidos descem para todo selinho e editor de
   etiqueta do aplicativo, sem cada tela precisar repassar */
export const LabelStylesContext = createContext<Record<string, LabelStyleChoice>>(
  {},
);

export function sanitizeLabels(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return [
    ...new Set(
      value
        .filter(
          (item): item is string =>
            typeof item === "string" && item.trim() !== "",
        )
        .map((item) => item.trim().slice(0, 30)),
    ),
  ].slice(0, 4);
}

/* etiquetas das tarefas de exemplo que já estavam salvas sem
   nenhuma: aparecem uma vez para a pessoa ver e trocar; se ela
   tirar todas, fica sem (lista vazia é escolha dela) */
export const SEED_CARD_LABELS: Record<string, string[]> = {
  c1: ["Saúde"],
  c2: ["Importante", "Pessoal"],
  c6: ["Casa"],
  c7: ["Casa"],
};

/* hábitos de exemplo já salvos sem etiqueta ganham uma vez;
   tirar todas fica sem (lista vazia é escolha da pessoa) */
export const SEED_HABIT_LABELS: Record<string, string[]> = {
  correr: ["Saúde"],
  ler: ["Pessoal"],
  treinar: ["Saúde"],
  meditar: ["Saúde", "Pessoal"],
};

export function habitLabels(habit: Habit): string[] {
  if (habit.labels) return habit.labels;
  return SEED_HABIT_LABELS[habit.id] ?? [];
}

export function cardLabels(card: BoardCard): string[] {
  if (card.labels) return card.labels;
  return SEED_CARD_LABELS[card.id] ?? [];
}

/* tudo que pode carregar etiqueta, num lugar só: renomear ou
   excluir uma etiqueta em Personalizar passa por aqui e alcança
   hábito, tarefa, quadro, meta, atividade, finanças, diário,
   desafio, comunidade, anúncio e vitória de uma vez. Hábito e
   cartão de exemplo entram pelo que a tela mostra (habitLabels /
   cardLabels), para a etiqueta de exemplo também acompanhar. */
export function mapStateLabels(
  state: SimState,
  change: (labels: string[]) => string[],
): SimState {
  const remap = (
    current: string[] | undefined,
  ): string[] | undefined => {
    const next = change(current ?? []);
    return current === undefined && next.length === 0 ? undefined : next;
  };
  return {
    ...state,
    habits: state.habits.map((h) => ({ ...h, labels: remap(habitLabels(h)) })),
    boards: state.boards.map((b) => ({
      ...b,
      labels: remap(b.labels),
      cards: b.cards.map((c) => ({ ...c, labels: remap(cardLabels(c)) })),
    })),
    bigGoals: state.bigGoals.map((g) => ({ ...g, labels: remap(g.labels) })),
    activities: state.activities.map((a) => ({
      ...a,
      labels: remap(a.labels),
    })),
    finances: state.finances.map((f) => ({ ...f, labels: remap(f.labels) })),
    reviews: state.reviews.map((r) => ({ ...r, labels: remap(r.labels) })),
    challenges: state.challenges.map((c) => ({
      ...c,
      labels: remap(c.labels),
    })),
    communities: state.communities.map((c) => ({
      ...c,
      labels: remap(c.labels),
    })),
    marketplaceListings: state.marketplaceListings.map((item) => ({
      ...item,
      labels: remap(item.labels),
    })),
    myPosts: state.myPosts.map((p) => ({ ...p, labels: remap(p.labels) })),
  };
}

/* quantos itens carregam cada etiqueta, para a pessoa saber o
   tamanho do estrago antes de renomear ou excluir */
export function labelUsageCounts(state: SimState): Record<string, number> {
  const counts: Record<string, number> = {};
  const count = (labels: string[] | undefined) => {
    for (const label of labels ?? []) {
      counts[label] = (counts[label] ?? 0) + 1;
    }
  };
  for (const h of state.habits) count(habitLabels(h));
  for (const b of state.boards) {
    count(b.labels);
    for (const c of b.cards) count(cardLabels(c));
  }
  for (const g of state.bigGoals) count(g.labels);
  for (const a of state.activities) count(a.labels);
  for (const f of state.finances) count(f.labels);
  for (const r of state.reviews) count(r.labels);
  for (const c of state.challenges) count(c.labels);
  for (const c of state.communities) count(c.labels);
  for (const item of state.marketplaceListings) count(item.labels);
  for (const p of state.myPosts) count(p.labels);
  return counts;
}

/* quantos itens têm pelo menos uma etiqueta (item com duas
   etiquetas conta uma vez só, diferente da soma dos usos) */
export function taggedItemCount(state: SimState): number {
  let total = 0;
  const count = (labels: string[] | undefined) => {
    if ((labels?.length ?? 0) > 0) total += 1;
  };
  for (const h of state.habits) count(habitLabels(h));
  for (const b of state.boards) {
    count(b.labels);
    for (const c of b.cards) count(cardLabels(c));
  }
  for (const g of state.bigGoals) count(g.labels);
  for (const a of state.activities) count(a.labels);
  for (const f of state.finances) count(f.labels);
  for (const r of state.reviews) count(r.labels);
  for (const c of state.challenges) count(c.labels);
  for (const c of state.communities) count(c.labels);
  for (const item of state.marketplaceListings) count(item.labels);
  for (const p of state.myPosts) count(p.labels);
  return total;
}

/* selinho de uma etiqueta só, com a cor e o ícone que a pessoa
   escolheu em Personalizar */
export function LabelTag({ label }: { label: string }) {
  const choices = useContext(LabelStylesContext);
  return <CategoryTag label={label} tagStyle={labelStyle(label, choices)} />;
}

/* selinhos de etiqueta só para mostrar (Hoje, listas): a troca
   acontece no LabelEditor, onde a pessoa está mexendo no item */
export function LabelChips({ labels }: { labels?: string[] }) {
  const choices = useContext(LabelStylesContext);
  if (!labels || labels.length === 0) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1">
      {labels.map((label) => {
        const style = labelStyle(label, choices);
        const Icon = style.icon;
        return (
          <span
            key={label}
            className="flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs font-bold"
            style={{ background: style.soft, color: style.color }}
          >
            <Icon size={12} aria-hidden /> {label}
          </span>
        );
      })}
    </span>
  );
}

export function LabelEditor({
  allLabels,
  selected,
  itemLabel,
  onChange,
  defaultOpen = false,
}: {
  allLabels: string[];
  selected: string[];
  /* o que está etiquetado, para leitura de tela: "a tarefa X" */
  itemLabel: string;
  onChange: (selected: string[], allLabels: string[]) => void;
  /* nos formulários de criar, já abre mostrando as etiquetas e
     o "adicionar uma nova", para a pessoa achar de primeira */
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const labelChoices = useContext(LabelStylesContext);

  function toggle(label: string) {
    if (selected.includes(label)) {
      setError(null);
      onChange(
        selected.filter((item) => item !== label),
        allLabels,
      );
      return;
    }
    if (selected.length >= 4) {
      setError("Até 4 etiquetas por item, para continuar fácil de bater o olho.");
      return;
    }
    setError(null);
    onChange([...selected, label], allLabels);
  }

  function addNew() {
    const clean = newLabel.trim().slice(0, 30);
    if (!clean) {
      setError("Escreva o nome da nova etiqueta ou escolha uma da lista.");
      return;
    }
    const existing = allLabels.find(
      (item) => item.toLowerCase() === clean.toLowerCase(),
    );
    const label = existing ?? clean;
    const nextAll = existing ? allLabels : [...allLabels, label];
    if (selected.includes(label)) {
      setError(null);
      onChange(selected, nextAll);
    } else if (selected.length >= 4) {
      setError(
        "Etiqueta criada e guardada na lista. Este item já tem 4; tira uma para usar a nova.",
      );
      onChange(selected, nextAll);
    } else {
      setError(null);
      onChange([...selected, label], nextAll);
    }
    setNewLabel("");
    setAdding(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {selected.map((label) => {
          const style = labelStyle(label, labelChoices);
          const Icon = style.icon;
          return (
            <button
              key={label}
              type="button"
              aria-expanded={open}
              aria-label={`Etiqueta ${label} em ${itemLabel}. Toque para trocar as etiquetas.`}
              onClick={() => setOpen((v) => !v)}
              className="flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold"
              style={{ background: style.soft, color: style.color }}
            >
              <Icon size={14} aria-hidden /> {label}
            </button>
          );
        })}
        <button
          type="button"
          aria-expanded={open}
          aria-label={
            selected.length > 0
              ? `Trocar as etiquetas: ${itemLabel}`
              : `Adicionar etiqueta opcional em ${itemLabel}`
          }
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-11 items-center gap-1 rounded-full border border-dashed border-[var(--border)] px-3.5 text-xs font-bold text-[var(--dim)]"
        >
          <Tag size={14} aria-hidden />
          {selected.length > 0 ? "Trocar" : "Etiqueta"}
        </button>
      </div>
      {open && (
        <div
          className="anim-rise mt-2 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
          role="group"
          aria-label={`Etiquetas de ${itemLabel}`}
        >
          <p className="text-sm font-semibold" id={`etiquetas-${uid}`}>
            Etiquetas <span className="font-normal text-[var(--dim)]">(opcional)</span>
          </p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Toque para pôr ou tirar. A mesma lista vale para tudo — hábitos,
            tarefas, metas, quadros, finanças, diário e o resto — e buscar
            pelo nome da etiqueta acha tudo que tem ela.
          </p>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-labelledby={`etiquetas-${uid}`}
          >
            {allLabels.map((label) => {
              const style = labelStyle(label, labelChoices);
              const Icon = style.icon;
              const active = selected.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Etiqueta ${label}${active ? ", posta" : ""}`}
                  onClick={() => toggle(label)}
                  className="flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold"
                  style={
                    active
                      ? { background: style.color, color: "#07130d" }
                      : { background: style.soft, color: style.color }
                  }
                >
                  <Icon size={16} aria-hidden /> {label}
                  {active && <Check size={16} strokeWidth={3} aria-hidden />}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={adding}
              aria-label="Adicionar uma nova etiqueta"
              onClick={() => setAdding((v) => !v)}
              className={`flex h-11 items-center gap-1 rounded-full px-4 text-sm font-bold ${
                adding
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface)] text-[var(--accent)]"
              }`}
            >
              <Plus size={16} strokeWidth={3} aria-hidden /> adicionar uma nova
            </button>
          </div>
          {adding && (
            <div className="mt-2">
              <label htmlFor={`nova-etiqueta-${uid}`} className="sr-only">
                Nome da nova etiqueta
              </label>
              <div className="flex gap-2">
                <input
                  id={`nova-etiqueta-${uid}`}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  maxLength={30}
                  placeholder="Nome da nova etiqueta"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  aria-label="Adicionar a nova etiqueta e pôr neste item"
                  onClick={addNew}
                  className="btn-primary h-12 shrink-0 rounded-full px-5 text-base font-extrabold"
                >
                  Adicionar
                </button>
              </div>
              <p className="mt-1.5 text-sm text-[var(--dim)]">
                A etiqueta nova entra na lista, com cor própria, para usar em
                qualquer hábito, tarefa, meta ou o que for. Para trocar nome,
                cor e ícone, mudar a ordem ou excluir, é na
                Personalização, em Etiquetas.
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button
              type="button"
              aria-label={`Fechar as etiquetas de ${itemLabel}`}
              onClick={() => setOpen(false)}
              className="flex h-11 items-center rounded-full px-3 text-sm font-bold text-[var(--accent)]"
            >
              Pronto
            </button>
            <PersonalizarButton
              section="etiquetas"
              label="Personalizar etiquetas"
              ariaLabel="Personalizar as etiquetas na Personalização: criar, renomear, trocar cor e ícone, mudar a ordem ou excluir"
              className="flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-[var(--accent)]"
            />
          </div>
        </div>
      )}
    </div>
  );
}

