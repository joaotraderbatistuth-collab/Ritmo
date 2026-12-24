/* Área: hábitos — formulário de criar/editar hábito e a meta criada na hora, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, lê/escreve na API de hábitos. */
import {
DeleteConfirm,
HabitIcon
} from "./compartilhado";
import {
DEFAULT_LABELS,
LabelEditor,
habitLabels
} from "./etiquetas";
import {
addDaysKey
} from "./formatacao";
import {
type Habit,
ICON_OPTIONS,
type IconKey,
habitMetaText
} from "./habitos-tipos";
import {
type GoalHorizon,
HORIZONS,
horizonOf
} from "./metas-regras";
import {
type BigGoal
} from "./metas-tipos";
import {
Plus,
Star,
Target,
Trash2
} from "lucide-react";
import {
useState
} from "react";

export interface NewHabitInput {
  name: string;
  meta: string;
  icon: IconKey;
  /* nome do ícone criado pela pessoa, quando icon é "custom" */
  iconLabel?: string;
  /* meta maior ligada, quando a pessoa escolhe uma da lista */
  bigGoalId?: string;
  /* meta maior criada na hora, sem sair da tela de criar o hábito */
  newGoal?: { name: string; horizon: GoalHorizon };
  weekTarget: number;
  /* etiquetas escolhidas já na criação (opcional) */
  labels?: string[];
  allLabels?: string[];
}

/* resolve a meta criada na hora no formulário de hábito: entra na
   lista de metas com o prazo da faixa escolhida e já volta ligada */
export function resolveNewGoal(
  bigGoals: BigGoal[],
  input: NewHabitInput,
  simDate: string,
): { bigGoals: BigGoal[]; goalId?: string; goalName?: string } {
  if (!input.newGoal?.name.trim()) return { bigGoals, goalId: input.bigGoalId };
  const days = HORIZONS.find((h) => h.key === input.newGoal?.horizon)?.days ?? 21;
  const goal: BigGoal = {
    id: `meta-maior-${Date.now()}`,
    name: input.newGoal.name.trim().slice(0, 60),
    deadline: addDaysKey(simDate, days),
    why: "",
    plan: [],
  };
  return { bigGoals: [...bigGoals, goal], goalId: goal.id, goalName: goal.name };
}

export function HabitForm({
  idPrefix,
  allLabels: initialAllLabels,
  customIcons,
  onCreateCustomIcon,
  bigGoals,
  initialBigGoalId,
  initial,
  simDate,
  onAdd,
  onCancel,
  onDelete,
  hideLabels = false,
}: {
  idPrefix: string;
  /* Modo Simples: sem editor de etiquetas no formulário */
  hideLabels?: boolean;
  allLabels?: string[];
  customIcons: string[];
  onCreateCustomIcon: (name: string) => void;
  bigGoals: BigGoal[];
  initialBigGoalId?: string;
  /* hábito existente, quando é edição em vez de criação */
  initial?: Habit;
  /* data da simulação, para rotular a meta ligada pelo prazo */
  simDate?: string;
  onAdd: (input: NewHabitInput) => void;
  onCancel: () => void;
  /* editando um hábito que já existe: excluir também aqui dentro,
     não só na lista de hábitos */
  onDelete?: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const initialGoal =
    bigGoals.find((g) => g.id === (initial?.bigGoalId ?? initialBigGoalId));
  const [name, setName] = useState(initial?.name ?? "");
  const [meta, setMeta] = useState(
    initialGoal?.name ??
      (initial && !/^(Meta|Combinado): \d+x por semana$/.test(initial.meta)
        ? habitMetaText(initial.meta)
        : ""),
  );
  const [bigGoalId, setBigGoalId] = useState<string | undefined>(initialGoal?.id);
  /* seleção de ícone: chave pronta ou "custom:<nome criado>" */
  const [iconSel, setIconSel] = useState(
    initial
      ? initial.icon === "custom" && initial.iconLabel
        ? `custom:${initial.iconLabel}`
        : initial.icon
      : "walk",
  );
  /* meta maior criada na hora, sem sair da tela de criar o hábito */
  const [creatingGoal, setCreatingGoal] = useState(false);
  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalHorizon, setNewGoalHorizon] = useState<GoalHorizon>("curto");
  const [creatingIcon, setCreatingIcon] = useState(false);
  const [newIconName, setNewIconName] = useState("");
  const [iconError, setIconError] = useState("");
  const [weekTarget, setWeekTarget] = useState(initial?.weekTarget ?? 3);
  const [selectedLabels, setHabitLabels] = useState<string[]>(initial ? habitLabels(initial) : []);
  const [allLabels, setAllLabels] = useState<string[]>(
    initialAllLabels ?? [...DEFAULT_LABELS],
  );
  const [error, setError] = useState("");

  function createIcon() {
    const label = newIconName.trim().slice(0, 24);
    if (!label) {
      setIconError("Dê um nome ao ícone, ex.: Violão.");
      return;
    }
    const exists =
      ICON_OPTIONS.some((o) => o.label.toLowerCase() === label.toLowerCase()) ||
      customIcons.some((c) => c.toLowerCase() === label.toLowerCase());
    if (exists) {
      setIconError("Esse ícone já está na lista — é só tocar nele.");
      return;
    }
    onCreateCustomIcon(label);
    setIconSel(`custom:${label}`);
    setNewIconName("");
    setCreatingIcon(false);
    setIconError("");
  }

  return (
    <form
      className="anim-rise mt-2.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      aria-label={initial ? `Editar hábito ${initial.name}` : "Adicionar um novo hábito"}
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) {
          setError("Dê um nome curto ao hábito, ex.: Caminhar 20 min.");
          return;
        }
        if (creatingGoal && !newGoalName.trim()) {
          setError("Dê um nome à meta nova ou feche “adicionar uma nova” para ligar a uma existente.");
          return;
        }
        const customLabel = iconSel.startsWith("custom:") ? iconSel.slice(7) : undefined;
        onAdd({
          name: name.trim().slice(0, 40),
          meta: meta.trim(),
          icon: customLabel ? "custom" : (iconSel as IconKey),
          iconLabel: customLabel,
          bigGoalId: creatingGoal ? undefined : bigGoalId,
          newGoal:
            creatingGoal && newGoalName.trim()
              ? { name: newGoalName.trim().slice(0, 60), horizon: newGoalHorizon }
              : undefined,
          weekTarget,
          labels: selectedLabels,
          allLabels,
        });
      }}
    >
      <label htmlFor={`${idPrefix}-novo-habito`} className="text-base font-semibold">Nome do hábito</label>
      <input
        id={`${idPrefix}-novo-habito`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ex.: Caminhar 20 min"
        autoComplete="off"
        className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
      />
      <label htmlFor={`${idPrefix}-nova-meta`} className="mt-4 block text-base font-semibold leading-snug">
        Meta maior ligada <span className="font-normal text-[var(--dim)]">(opcional)</span>
      </label>
      <p id={`${idPrefix}-meta-ajuda`} className="mt-1 text-sm leading-snug text-[var(--dim)]">
        É a meta maior à qual este hábito pertence. Ex.: correr ligado à
        maratona, ler 10 páginas ligado a ler 12 livros no ano. Ao marcar o
        hábito, ele conta para essa meta. Pode deixar sem ligação.
      </p>
      <input
        id={`${idPrefix}-nova-meta`}
        aria-describedby={`${idPrefix}-meta-ajuda`}
        value={meta}
        onChange={(e) => {
          setMeta(e.target.value);
          const goal = bigGoals.find((g) => g.id === bigGoalId);
          if (goal && e.target.value.trim().toLowerCase() !== goal.name.toLowerCase()) {
            setBigGoalId(undefined);
          }
        }}
        maxLength={60}
        placeholder="Ex.: Maratona de São Paulo"
        autoComplete="off"
        className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
      />
      <div className="mt-2.5 flex flex-wrap items-center gap-2" role="group" aria-label="Ligar este hábito a uma meta de curto, médio ou longo prazo, ou a nenhuma">
          <span className="text-sm text-[var(--dim)]">Ligar a uma meta:</span>
          <button
            type="button"
            aria-pressed={!bigGoalId && !creatingGoal}
            aria-label="Não ligar a nenhuma meta"
            onClick={() => {
              setBigGoalId(undefined);
              setMeta("");
              setCreatingGoal(false);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium ${!bigGoalId ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
          >
            Nenhuma
          </button>
          {bigGoals.map((goal) => (
            <button
              key={goal.id}
              type="button"
              aria-pressed={bigGoalId === goal.id}
              aria-label={`${bigGoalId === goal.id ? "Desligar da" : "Ligar à"} meta maior ${goal.name}`}
              onClick={() => {
                setCreatingGoal(false);
                if (bigGoalId === goal.id) {
                  setBigGoalId(undefined);
                  setMeta("");
                } else {
                  setBigGoalId(goal.id);
                  setMeta(goal.name);
                }
              }}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium ${bigGoalId === goal.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
            >
              <Target size={16} aria-hidden /> {goal.name}
              {simDate && horizonOf(goal, simDate) && (
                <span className="text-xs font-bold opacity-75">
                  {horizonOf(goal, simDate) === "curto"
                    ? "curto prazo"
                    : horizonOf(goal, simDate) === "medio"
                      ? "médio prazo"
                      : "longo prazo"}
                </span>
              )}
            </button>
          ))}
          <button
            type="button"
            aria-expanded={creatingGoal}
            aria-label="Adicionar uma nova meta ligada a este hábito, sem sair da tela"
            onClick={() => setCreatingGoal((v) => !v)}
            className={`flex items-center gap-1.5 rounded-full border border-dashed px-3.5 py-2.5 text-sm font-medium ${creatingGoal ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--dim)]"}`}
          >
            <Plus size={16} aria-hidden /> Adicionar uma nova
          </button>
      </div>
      {creatingGoal && (
        <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5">
          <label htmlFor={`${idPrefix}-nova-meta-maior`} className="text-sm font-semibold">
            Nome da meta nova
          </label>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            Ela entra na área de Metas já ligada a este hábito. Depois você
            monta o plano dela por lá, com a IA.
          </p>
          <input
            id={`${idPrefix}-nova-meta-maior`}
            value={newGoalName}
            onChange={(e) => setNewGoalName(e.target.value)}
            maxLength={60}
            placeholder="Ex.: Maratona de São Paulo"
            autoComplete="off"
            className="mt-2.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          <p className="mt-3 text-sm font-semibold" id={`${idPrefix}-nova-meta-prazo`}>
            Em quanto tempo?
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`${idPrefix}-nova-meta-prazo`}>
            {HORIZONS.map((h) => (
              <button
                key={h.key}
                type="button"
                aria-pressed={newGoalHorizon === h.key}
                aria-label={`Meta de ${h.label.toLowerCase()}, ${h.hint}`}
                onClick={() => setNewGoalHorizon(h.key)}
                className="flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-bold"
                style={
                  newGoalHorizon === h.key
                    ? { background: h.color, color: h.onColor }
                    : { background: h.soft, color: h.color }
                }
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: newGoalHorizon === h.key ? h.onColor : h.color }} />
                {h.label} · {h.hint}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="mt-4 text-base font-semibold" id={`${idPrefix}-icone-label`}>Ícone</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`${idPrefix}-icone-label`}>
        {ICON_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            aria-pressed={iconSel === opt.key}
            aria-label={`Ícone ${opt.label}`}
            onClick={() => setIconSel(opt.key)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium ${iconSel === opt.key ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
          >
            <HabitIcon icon={opt.key} size={16} /> {opt.label}
          </button>
        ))}
        {customIcons.map((label) => (
          <button
            key={`custom:${label}`}
            type="button"
            aria-pressed={iconSel === `custom:${label}`}
            aria-label={`Ícone ${label}, criado por você`}
            onClick={() => setIconSel(`custom:${label}`)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium ${iconSel === `custom:${label}` ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
          >
            <HabitIcon icon="custom" size={16} /> {label}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={creatingIcon}
          aria-label="Adicionar um novo ícone com o nome que você quiser"
          onClick={() => setCreatingIcon((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-dashed border-[var(--border)] px-3.5 py-2.5 text-sm font-medium text-[var(--dim)]"
        >
          <Plus size={16} aria-hidden /> Adicionar um novo
        </button>
      </div>
      {creatingIcon && (
        <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5">
          <label htmlFor={`${idPrefix}-novo-icone`} className="text-sm font-semibold">
            Nome do seu ícone
          </label>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            Escreva o nome que quiser — ele ganha uma estrelinha e fica salvo
            na lista para usar de novo.
          </p>
          <div className="mt-2.5 flex gap-2">
            <input
              id={`${idPrefix}-novo-icone`}
              value={newIconName}
              onChange={(e) => setNewIconName(e.target.value)}
              maxLength={24}
              placeholder="Ex.: Violão"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={createIcon}
              aria-label="Criar ícone e usar neste hábito"
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--on-accent)]"
            >
              <Star size={16} aria-hidden /> Criar ícone
            </button>
          </div>
          {iconError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">{iconError}</p>
          )}
        </div>
      )}
      {!hideLabels && (
        <>
      <p className="mt-4 text-base font-semibold">
        Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
      </p>
      <div className="mt-2">
        <LabelEditor
          defaultOpen
          allLabels={allLabels}
          selected={selectedLabels}
          itemLabel={initial ? `o hábito ${initial.name}` : "o novo hábito"}
          onChange={(selected, nextAll) => {
            setHabitLabels(selected);
            setAllLabels(nextAll);
          }}
        />
      </div>
        </>
      )}
      <p className="mt-4 text-base font-semibold" id={`${idPrefix}-vezes-label`}>Vezes por semana</p>
      <div className="mt-2 flex gap-2" role="group" aria-labelledby={`${idPrefix}-vezes-label`}>
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={weekTarget === n}
            aria-label={`${n} ${n === 1 ? "vez" : "vezes"} por semana`}
            onClick={() => setWeekTarget(n)}
            className={`h-11 flex-1 rounded-full text-base font-bold ${weekTarget === n ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
          >
            {n}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{error}</p>
      )}
      <div className="mt-4 flex gap-2.5">
        <button type="submit" className="flex-1 rounded-full bg-[var(--accent)] py-3.5 text-base font-bold text-[var(--on-accent)]">
          {initial ? "Salvar hábito" : "Adicionar hábito"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-full bg-[var(--surface-2)] py-3.5 text-base font-semibold"
        >
          Cancelar
        </button>
      </div>
      {initial && onDelete && !confirmDelete && (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          aria-label={`Excluir o hábito ${initial.name}`}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] text-sm font-bold text-[var(--danger)]"
        >
          <Trash2 size={16} aria-hidden /> Excluir este hábito
        </button>
      )}
      {initial && onDelete && confirmDelete && (
        <DeleteConfirm
          question={
            hideLabels
              ? `Excluir o hábito “${initial.name}”? Ele sai da sua lista.`
              : `Excluir o hábito “${initial.name}”? Ele sai da lista e da corrente. Os pontos já ganhos ficam.`
          }
          confirmLabel="Excluir hábito"
          onConfirm={onDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </form>
  );
}

