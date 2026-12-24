/* Área: metas maiores — formulário de criar/editar meta e a linha do hábito ligado, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, lê/escreve na API de metas. */
import {
api
} from "./../api";
import {
DeleteConfirm,
HabitIcon,
HabitTicks,
ticksCaption
} from "./compartilhado";
import {
DEFAULT_LABELS,
LabelEditor
} from "./etiquetas";
import {
addDaysKey
} from "./formatacao";
import {
FIELDS
} from "./formularios";
import {
type Habit,
habitChainRule,
habitMetaLabel
} from "./habitos-tipos";
import {
type BigGoalInput,
HORIZONS,
horizonOf
} from "./metas-regras";
import {
type BigGoal,
GOAL_PLAN_LABELS,
type GoalPlanKind
} from "./metas-tipos";
import {
Check,
Plus,
Sparkles,
Trash2,
X
} from "lucide-react";
import {
useState
} from "react";

/* Criar meta maior, em passos simples:
   1) escolher curto, médio ou longo prazo;
   2) descrever a meta (nome, por quê, hábitos ligados);
   3) a IA do app ajuda criando um plano para o prazo escolhido —
      a pessoa ajusta os passos e depois dá check neles na área. */
export function BigGoalForm({
  initial,
  simDate,
  allLabels: initialAllLabels,
  habits,
  initialHabitIds,
  onSave,
  onCancel,
  onDelete,
  hideLabels = false,
}: {
  /* Modo Simples: sem editor de etiquetas no formulário */
  hideLabels?: boolean;
  initial?: BigGoal;
  simDate: string;
  allLabels?: string[];
  habits: Habit[];
  initialHabitIds: string[];
  onSave: (input: BigGoalInput) => void;
  onCancel: () => void;
  /* editando uma meta que já existe: excluir também aqui dentro,
     não só na lista e na página da meta */
  onDelete?: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initial?.name ?? "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? addDaysKey(simDate, 21));
  const [why, setWhy] = useState(initial?.why ?? "");
  const [habitIds, setHabitIds] = useState<string[]>(initialHabitIds);
  const [planTitles, setPlanTitles] = useState<string[]>(
    initial?.plan.map((p) => p.title) ?? [],
  );
  const [planKind, setPlanKind] = useState<GoalPlanKind | undefined>(
    initial?.planKind,
  );
  const [planIntro, setPlanIntro] = useState(initial?.planIntro ?? "");
  const [newStep, setNewStep] = useState("");
  /* hábito criado na hora, sem sair da tela de criar a meta */
  const [pendingHabits, setPendingHabits] = useState<{ name: string; weekTarget: number }[]>([]);
  const [creatingHabit, setCreatingHabit] = useState(false);
  /* meta nova sem nenhum hábito ligado: criar o hábito de mesmo
     nome ao salvar, para ter onde marcar o check do dia
     (decisão de 20/12/2026); dá para desligar aqui */
  const [createHabitIfUnlinked, setCreateHabitIfUnlinked] = useState(true);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitTarget, setNewHabitTarget] = useState(3);
  const [goalLabels, setGoalLabels] = useState<string[]>(initial?.labels ?? []);
  const [allLabels, setAllLabels] = useState<string[]>(
    initialAllLabels ?? [...DEFAULT_LABELS],
  );
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const horizon = horizonOf({ id: "", name: "", deadline, why: "", plan: [] }, simDate) ?? "curto";
  const horizonInfo = HORIZONS.find((h) => h.key === horizon);
  const inputClass =
    "mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]";

  async function generatePlan() {
    if (!name.trim()) {
      setError("Volte um passo e dê um nome à meta para a IA montar o plano.");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      const result = await api.generateGoalPlan({
        name: name.trim(),
        horizon,
        why: why.trim() || undefined,
        /* hábitos ligados vão junto: é o que ajuda a IA a
           reconhecer meta repetida e montar ritual do dia em
           vez de quebrar em faixas de dias */
        habits: [
          ...habits
            .filter((h) => habitIds.includes(h.id))
            .map((h) => `${h.name} (${h.weekTarget}x por semana)`),
          ...pendingHabits.map((h) => `${h.name} (${h.weekTarget}x por semana)`),
        ].slice(0, 6),
      });
      setPlanTitles(result.steps);
      setPlanKind(result.kind);
      setPlanIntro(result.intro);
    } catch {
      setError(
        "Não consegui montar o plano agora. Você pode escrever os passos aqui embaixo, um por vez, ou tentar de novo.",
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <form
      className="anim-rise mt-3 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-4"
      aria-label={initial ? `Editar meta ${initial.name}` : "Adicionar uma nova meta"}
      onSubmit={(e) => {
        e.preventDefault();
        /* Enter num campo avança o passo, não pula o plano da IA */
        if (step < 3) {
          if (step === 2 && !name.trim()) {
            setError("Dê um nome à meta, ex.: Treinar para os primeiros 10 km.");
            return;
          }
          setError("");
          setStep(step + 1);
          return;
        }
        if (!name.trim()) {
          setError("Dê um nome à meta, ex.: Treinar para os primeiros 10 km.");
          setStep(2);
          return;
        }
        onSave({
          id: initial?.id,
          name: name.trim(),
          deadline: deadline || undefined,
          why: why.trim(),
          habitIds,
          newHabits:
            !initial &&
            createHabitIfUnlinked &&
            habitIds.length === 0 &&
            pendingHabits.length === 0
              ? [{ name: name.trim().slice(0, 40), weekTarget: 7 }]
              : pendingHabits,
          planTitles,
          planKind,
          planIntro: planIntro || undefined,
          labels: goalLabels,
          allLabels,
        });
      }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>
          {step === 1
            ? "Em quanto tempo?"
            : step === 2
              ? "Descreva sua meta"
              : "Plano para chegar lá"}
        </p>
        <span className="text-sm text-[var(--dim)]">Passo {step} de 3</span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-2 flex-1 rounded-full ${n <= step ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="mt-4 grid gap-2.5" role="group" aria-label="Escolher o prazo da meta">
          {HORIZONS.map((h) => (
            <button
              key={h.key}
              type="button"
              aria-pressed={horizon === h.key}
              aria-label={`${h.label}, ${h.hint}. ${h.example}`}
              onClick={() => setDeadline(addDaysKey(simDate, h.days))}
              className="rounded-3xl border px-4 py-4 text-left transition-colors"
              style={
                horizon === h.key
                  ? { borderColor: h.color, background: h.soft }
                  : { borderColor: "var(--border)", background: "rgba(255,255,255,0.02)" }
              }
            >
              <span className="flex items-center gap-2 text-base font-bold">
                <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: h.color }} />
                {h.label}
                <span className="text-sm font-bold" style={{ color: h.color }}>{h.hint}</span>
              </span>
              <span className="mt-1 block text-sm leading-snug text-[var(--dim)]">
                {h.example}
              </span>
            </button>
          ))}
          <label htmlFor="meta-prazo" className="mt-1 block text-sm font-medium text-[var(--dim)]">
            Prazo {horizonInfo ? `— ela cai em ${horizonInfo.label.toLowerCase()}` : ""}
          </label>
          <input
            id="meta-prazo"
            type="date"
            aria-label="Prazo da meta"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={inputClass}
          />
        </div>
      )}

      {step === 2 && (
        <div className="mt-4">
          <label htmlFor="meta-nome" className="text-base font-semibold">Nome da meta</label>
          <input
            id="meta-nome"
            {...FIELDS.generateGoalPlan.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Treinar para os primeiros 10 km"
            autoComplete="off"
            className={inputClass}
          />
          <label htmlFor="meta-porque" className="mt-4 block text-base font-semibold leading-snug">
            Por quê? <span className="font-normal text-[var(--dim)]">(opcional)</span>
          </label>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
            O motivo que faz essa meta valer a pena — para reler nos dias difíceis.
          </p>
          <input
            id="meta-porque"
            {...FIELDS.generateGoalPlan.why}
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            placeholder="Ex.: provar para mim que consigo ir longe"
            autoComplete="off"
            className={inputClass}
          />
          {!hideLabels && (
            <>
          <p className="mt-4 text-base font-semibold">
            Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
          </p>
          <div className="mt-2">
            <LabelEditor
              defaultOpen
              allLabels={allLabels}
              selected={goalLabels}
              itemLabel={initial ? `a meta ${initial.name}` : "a nova meta"}
              onChange={(selected, nextAll) => {
                setGoalLabels(selected);
                setAllLabels(nextAll);
              }}
            />
          </div>
            </>
          )}
          <>
              <p className="mt-4 text-base font-semibold" id="meta-habitos-label">
                Hábitos ligados a ela
              </p>
              <div className="mt-1.5 rounded-2xl bg-[rgba(127,184,232,0.14)] px-3.5 py-3 text-sm leading-snug text-[var(--blue)]">
                <p>
                  <strong>Meta é onde você quer chegar; hábito é o gesto
                  que você marca com check no dia.</strong> A meta anda
                  pela constância do hábito ligado — sem hábito, não há
                  onde marcar.
                </p>
                <p className="mt-1.5">
                  Pode ter o mesmo nome: meta “Parar de fumar” e hábito
                  “Parar de fumar”, marcado todo dia que não fumou. E dá
                  para ligar também hábitos secundários dos gatilhos,
                  ex.: “Café sem cigarro” e “Evitar álcool”, ajudando a
                  meta principal.
                </p>
              </div>
              <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
                Escolha um hábito que você já tem ou crie um novo aqui
                mesmo, sem sair da tela.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-labelledby="meta-habitos-label">
                {habits.map((h) => {
                  const linked = habitIds.includes(h.id);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      aria-pressed={linked}
                      aria-label={`${linked ? "Desligar" : "Ligar"} hábito ${h.name} desta meta`}
                      onClick={() =>
                        setHabitIds(linked ? habitIds.filter((id) => id !== h.id) : [...habitIds, h.id])
                      }
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-medium ${linked ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
                    >
                      <HabitIcon icon={h.icon} size={16} /> {h.name}
                      {linked && <Check size={16} strokeWidth={3} aria-hidden />}
                    </button>
                  );
                })}
                {pendingHabits.map((nh, i) => (
                  <button
                    key={`${nh.name}-${i}`}
                    type="button"
                    aria-label={`Tirar o hábito novo ${nh.name} desta meta`}
                    onClick={() => setPendingHabits(pendingHabits.filter((_, j) => j !== i))}
                    className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2.5 text-sm font-medium text-[var(--on-accent)]"
                  >
                    <Plus size={16} aria-hidden /> {nh.name} · {nh.weekTarget}x/semana
                    <X size={16} aria-hidden />
                  </button>
                ))}
                <button
                  type="button"
                  aria-expanded={creatingHabit}
                  aria-label="Adicionar um novo hábito ligado a esta meta, sem sair da tela"
                  onClick={() => setCreatingHabit((v) => !v)}
                  className="flex items-center gap-1.5 rounded-full border border-dashed border-[var(--border)] px-3.5 py-2.5 text-sm font-medium text-[var(--dim)]"
                >
                  <Plus size={16} aria-hidden /> Adicionar um novo
                </button>
              </div>
              {creatingHabit && (
                <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5">
                  <label htmlFor="meta-novo-habito" className="text-sm font-semibold">
                    Nome do hábito novo
                  </label>
                  <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                    Ele nasce ligado a esta meta e entra nos seus hábitos do
                    dia a dia.
                  </p>
                  <input
                    id="meta-novo-habito"
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    maxLength={40}
                    placeholder="Ex.: Correr 5 km"
                    autoComplete="off"
                    className="mt-2.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                  <p className="mt-3 text-sm font-semibold" id="meta-novo-habito-vezes">
                    Quantas vezes por semana?
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="meta-novo-habito-vezes">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={newHabitTarget === n}
                        aria-label={`${n} ${n === 1 ? "vez" : "vezes"} por semana`}
                        onClick={() => setNewHabitTarget(n)}
                        className={`h-11 w-11 rounded-full text-base font-bold ${newHabitTarget === n ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Adicionar este hábito novo ligado à meta"
                    onClick={() => {
                      if (!newHabitName.trim()) {
                        setError("Dê um nome ao hábito novo, ex.: Correr 5 km.");
                        return;
                      }
                      setError("");
                      setPendingHabits([
                        ...pendingHabits,
                        { name: newHabitName.trim().slice(0, 40), weekTarget: newHabitTarget },
                      ]);
                      setNewHabitName("");
                      setCreatingHabit(false);
                    }}
                    className="btn-primary mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3 text-base font-bold"
                  >
                    <Plus size={16} aria-hidden /> Adicionar hábito ligado
                  </button>
                </div>
              )}
              {!initial && habitIds.length === 0 && pendingHabits.length === 0 && (
                <button
                  type="button"
                  aria-pressed={createHabitIfUnlinked}
                  aria-label={
                    createHabitIfUnlinked
                      ? `Ao criar a meta, criar também o hábito ${name.trim() || "com o nome da meta"}, 7 vezes por semana, ligado a ela. Toque para não criar.`
                      : "Não criar hábito ao criar a meta. Toque para criar o hábito com o nome da meta, 7 vezes por semana."
                  }
                  onClick={() => setCreateHabitIfUnlinked((v) => !v)}
                  className={`mt-3 flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-3.5 py-3 text-left text-sm leading-snug ${
                    createHabitIfUnlinked
                      ? "bg-[rgba(127,184,232,0.14)] text-[var(--blue)]"
                      : "bg-[var(--surface-2)] text-[var(--dim)]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      createHabitIfUnlinked
                        ? "border-[#7fb8e8] bg-[#7fb8e8] text-[#0a1a2a]"
                        : "border-[var(--dim)]/50 text-transparent"
                    }`}
                  >
                    <Check size={14} strokeWidth={3.2} />
                  </span>
                  <span>
                    Se não ligar nenhum, criar o hábito{" "}
                    <strong>“{name.trim() || "nome da meta"}”</strong> (7x por
                    semana) ao criar a meta — é nele que você marca o check
                    do dia.
                  </span>
                </button>
              )}
          </>
        </div>
      )}

      {step === 3 && (
        <div className="mt-4">
          <p className="text-sm leading-snug text-[var(--dim)]">
            A IA do app monta um plano prático para “{name.trim() || "sua meta"}”,
            conforme o tipo dela: se é coisa de todo dia, vira um ritual
            simples para cumprir naquele dia; se é meta curta, um plano
            direto, sem encher de etapas; se é progresso, marcos em ordem.
            Você ajusta os passos antes de salvar.
          </p>
          <button
            type="button"
            onClick={generatePlan}
            disabled={generating}
            aria-label="Criar plano com a IA do app"
            className="btn-primary mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold disabled:opacity-60"
          >
            <Sparkles size={18} aria-hidden />
            {generating
              ? "Montando seu plano…"
              : planTitles.length > 0
                ? "Montar outro plano com a IA"
                : "Criar plano com a IA"}
          </button>

          {planTitles.length > 0 && planKind && (
            <div
              className="mt-3 rounded-2xl px-3.5 py-3"
              style={
                planKind === "ritual-diario"
                  ? { background: "rgba(127,184,232,0.14)" }
                  : { background: "var(--surface-2)" }
              }
            >
              <p
                className="text-sm font-extrabold"
                style={{
                  color:
                    planKind === "ritual-diario" ? "#7fb8e8" : "var(--accent)",
                }}
              >
                {GOAL_PLAN_LABELS[planKind]}
              </p>
              {planKind === "ritual-diario" ? (
                <p className="mt-0.5 text-sm leading-snug text-[var(--blue)]">
                  <strong>Aqui não marca check.</strong> O ritual é o
                  roteiro para repetir a cada dia; o check é do hábito
                  ligado, marcado na Hoje ou em Hábitos.
                </p>
              ) : (
                planIntro && (
                  <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                    {planIntro}
                  </p>
                )
              )}
            </div>
          )}

          {planTitles.length > 0 && (
            <ul className="mt-3 space-y-2" aria-label="Passos do plano">
              {planTitles.map((title, i) => (
                <li
                  key={`${title}-${i}`}
                  className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
                >
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[var(--border)] text-xs font-bold text-[var(--dim)]">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-base leading-snug">{title}</span>
                  <button
                    type="button"
                    onClick={() => setPlanTitles(planTitles.filter((_, j) => j !== i))}
                    aria-label={`Tirar o passo: ${title}`}
                    className="shrink-0 rounded-full p-2 text-[var(--dim)]"
                  >
                    <Trash2 size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex gap-2">
            <input
              aria-label="Adicionar um passo ao plano"
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              maxLength={160}
              placeholder="Adicionar um passo seu…"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <button
              type="button"
              aria-label="Adicionar passo ao plano"
              onClick={() => {
                const title = newStep.trim();
                if (!title) return;
                setPlanTitles([...planTitles, title]);
                setNewStep("");
              }}
              className="shrink-0 rounded-full bg-[var(--surface-2)] px-4 py-3 text-sm font-bold"
            >
              Adicionar
            </button>
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Pode salvar sem plano também — e criar depois, dentro da meta.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{error}</p>
      )}

      <div className="mt-5 flex gap-2.5">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="rounded-full bg-[var(--surface-2)] px-5 py-3.5 text-base font-semibold"
          >
            Voltar
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full bg-[var(--surface-2)] px-5 py-3.5 text-base font-semibold"
          >
            Cancelar
          </button>
        )}
        {step < 3 ? (
          <button
            key="continuar"
            type="button"
            onClick={() => {
              if (step === 2 && !name.trim()) {
                setError("Dê um nome à meta, ex.: Treinar para os primeiros 10 km.");
                return;
              }
              setError("");
              setStep(step + 1);
            }}
            className="btn-primary flex-1 rounded-full py-3.5 text-base font-bold"
          >
            Continuar
          </button>
        ) : (
          <button key="criar-meta" type="submit" className="btn-primary flex-1 rounded-full py-3.5 text-base font-bold">
            {initial ? "Salvar meta" : "Criar meta"}
          </button>
        )}
      </div>
      {initial && onDelete && !confirmDelete && (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          aria-label={`Excluir a meta ${initial.name}`}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] text-sm font-bold text-[var(--danger)]"
        >
          <Trash2 size={16} aria-hidden /> Excluir esta meta
        </button>
      )}
      {initial && onDelete && confirmDelete && (
        <DeleteConfirm
          question={`Excluir a meta “${initial.name}”? Os hábitos e tarefas continuam existindo, só ficam sem essa ligação.`}
          confirmLabel="Excluir meta"
          onConfirm={onDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </form>
  );
}

export function GoalHabitRow({
  habit,
  onToggle,
}: {
  habit: Habit;
  onToggle: (id: string) => void;
  simpleMode?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={habit.doneToday}
      aria-label={`${habit.doneToday ? "Desmarcar" : "Marcar"} ${habit.name}. ${habitMetaLabel(habit)}. ${habitChainRule(habit)} ${habit.weekDone} de ${habit.weekTarget} nesta semana. Tracinhos da sequência: ${ticksCaption(habit).toLowerCase()}.`}
      onClick={() => onToggle(habit.id)}
      className={`flex w-full items-center gap-3 rounded-3xl border px-3.5 py-2.5 text-left transition-colors ${habit.doneToday ? "border-[var(--green-fill)]/50 bg-[var(--green-soft)]" : "border-[var(--border)] bg-[var(--surface-2)]/50"}`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${habit.doneToday ? "bg-[var(--green-fill)] text-[#10240f]" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}>
        <HabitIcon icon={habit.icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-base font-semibold leading-snug leading-snug ${habit.doneToday ? "line-through opacity-80" : ""}`}>
          {habit.name}
          {habit.iconLabel && (
            <span className="ml-2 text-xs font-medium text-[var(--dim)]">ícone {habit.iconLabel}</span>
          )}
        </span>
        <span className="block truncate text-sm leading-snug text-[var(--dim)]">{habitMetaLabel(habit)}</span>
        {/* a regra da corrente deste hábito, escrita nele:
            fecha a semana cumprindo o combinado dele */}
        <span className="block text-sm leading-snug text-[var(--dim)]">{habitChainRule(habit)}</span>
        <HabitTicks habit={habit} />
      </span>
      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${habit.doneToday ? "border-[var(--green-fill)] bg-[var(--green-fill)] text-[#10240f] shadow-[0_6px_18px_rgba(47,224,140,0.30)]" : "border-[var(--dim)]/50 text-transparent"}`}>
        <Check size={16} strokeWidth={3.2} />
      </span>
    </button>
  );
}

