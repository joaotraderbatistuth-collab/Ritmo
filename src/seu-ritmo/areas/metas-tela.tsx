/* Área de Metas: planos maiores de curto, médio e longo prazo, cada prazo com sua cor, plano com passos, página detalhada da meta e celebração ao concluir. Submódulo extraído de metas-habitos.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { DeleteConfirm, HabitIcon, HabitTicks, TabHero, ticksCaption } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import { areaListMode, isSimpleMode, type ListViewArea, type SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { habitChainRule, habitMetaLabel } from "./habitos-tipos";
import { MinimalRow, ViewModeToggle } from "./lista-minimalista";
import { BigGoalForm, GoalHabitRow } from "./metas-formulario";
import { HORIZONS, NO_HORIZON_STYLE, daysUntil, deadlineLabel, goalColor, goalConstancy, horizonOf, horizonStyle, linkedHabits, linkedTasks, type BigGoalInput } from "./metas-regras";
import { GOAL_PLAN_LABELS, type BigGoal } from "./metas-tipos";
import { POINTS } from "./moedas";
import { captureScroll, restoreScroll, type ScrollPositions } from "./rolagem";
import { TUTORIAL_METAS } from "./tutoriais";
import { ArrowLeft, CalendarDays, Check, ChevronRight, Flag, Heart, ListChecks, Pencil, Plus, Sparkles, Target, Trash2, Trophy } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* Área de Metas, aba separada de verdade (ícone em Ferramentas): só planos maiores de curto, médio e longo
   prazo — Hábitos são outra coisa, o dia a dia, e aparecem aqui só
   ligados a uma meta, como passos dela. Criar: escolher o prazo,
   descrever, plano com a IA e check nos passos dentro da área.
   Cada prazo tem a sua cor (curto verde, médio dourado, longo
   roxo) e a lista é separada por prazo; tocar numa meta abre a
   página detalhada dela, só dela — nada de tudo junto na lista. */
export function Goals(props: {
  state: SimState;
  doneCount: number;
  onClose: () => void;
  onToggleHabit: (id: string) => void;
  onSetAreaView: (area: ListViewArea, view: "cartao" | "lista") => void;
  onSaveBigGoal: (input: BigGoalInput) => void;
  onDeleteBigGoal: (goalId: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onDeleteTask: (cardId: string) => void;
  onDeletePlanStep: (goalId: string, stepId: string) => void;
  onSetGoalLabels: (goalId: string, selected: string[], allLabels: string[]) => void;
  onLinkHabit: (habitId: string, goalId: string | null) => void;
  onToggleTask: (cardId: string) => void;
  onLinkTask: (cardId: string, goalId: string | null) => void;
  onTogglePlanStep: (goalId: string, stepId: string) => void;
  onAddStepToRoutine: (goal: BigGoal, stepTitle: string, kind: "habito" | "tarefa", weekTarget?: number) => void;
  onOpenHabits: () => void;
  autoAdd?: boolean;
  /* tocou numa meta fora daqui (ex.: bloco da Hoje): já abre na
     página detalhada dela */
  initialDetailId?: string | null;
}) {
  const { state } = props;
  const simpleMode = isSimpleMode(state);
  /* lista minimalista de Metas (nos dois modos, também no
     grátis): na lista, só o iconezinho e o nome da meta; na
     página dela, passos, hábitos e tarefas ligados em caixa +
     iconezinho + nome (tracinhos nos hábitos), sem os outros
     detalhes */
  const listMode = areaListMode(state, "metas");
  /* botãozinho de trocar a exibição sempre logo acima da
     lista que muda — em Meus planos, acima dos prazos; na
     página da meta, ao lado do título da primeira lista dela
     (plano, hábitos ou tarefas ligados). No topo ele ficava
     longe do conteúdo e a troca não se via (decisão de
     19/12/2026, mesma régua de Hábitos) */
  const metasToggle = (
    <ViewModeToggle
      listMode={listMode}
      label="Metas"
      detail="só o iconezinho e o nome de cada meta; na página da meta, caixa de marcar, iconezinho, nome e tracinhos nos hábitos"
      onToggle={() =>
        props.onSetAreaView("metas", listMode ? "cartao" : "lista")
      }
    />
  );
  /* sem quadrinho "Como funciona" (decisão de 19/12/2026, à
     noite): explicação simples no topo, Adicionar meta logo
     depois, as metas e a explicação detalhada reduzida
     embaixo */
  /* página detalhada da meta aberta; null = lista separada por prazo */
  const [detailId, setDetailId] = useState<string | null>(props.initialDetailId ?? null);
  const [addingGoal, setAddingGoal] = useState(props.autoAdd ?? false);
  /* veio do "+": só o formulário de criar meta na tela, sem
     resumo, abas e lista de planos antes dele */
  const [addingGoalAtTop, setAddingGoalAtTop] = useState(props.autoAdd ?? false);
  const [editingGoal, setEditingGoal] = useState<BigGoal | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteStepId, setConfirmDeleteStepId] = useState<string | null>(null);
  const [confirmDeleteLinkedId, setConfirmDeleteLinkedId] = useState<string | null>(null);
  /* celebração curta ao dar check num passo do plano */
  const [celebration, setCelebration] = useState<{
    goalId: string;
    message: string;
    allDone: boolean;
  } | null>(null);
  const openCards = state.boards.flatMap((board) =>
    board.cards.filter((card) => card.col !== "done").map((card) => ({ board, card })),
  );
  const detailGoal = state.bigGoals.find((g) => g.id === detailId) ?? null;

  /* escolher uma meta não sobe ao topo: a tela fica onde a
     pessoa clicou na lista, e voltar da página dela cai no
     mesmo lugar da lista (regra geral de 20/12/2026,
     areas/rolagem.ts). A posição guardada é a do toque na
     meta; abrir, voltar e até excluir a meta repõem ela. */
  const scrollAtGoalChoiceRef = useRef<ScrollPositions | null>(null);
  function chooseGoal(id: string, anchor?: Element) {
    scrollAtGoalChoiceRef.current = captureScroll(anchor);
    setDetailId(id);
  }
  useLayoutEffect(() => {
    if (scrollAtGoalChoiceRef.current) {
      restoreScroll(scrollAtGoalChoiceRef.current);
    }
  }, [detailId]);

  /* criar nova meta não sobe ao topo: fica no início do
     formulário (decisão de 19/12/2026, à noite) — vale para
     o Adicionar meta e para o Adicionar uma nova */
  useEffect(() => {
    if (!addingGoal || addingGoalAtTop) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById("metas-nova-meta-form")
        ?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [addingGoal, addingGoalAtTop]);

  function goalFacts(goal: BigGoal) {
    const habits = linkedHabits(state, goal);
    const tasks = linkedTasks(state, goal);
    const tasksDone = tasks.filter(({ card }) => card.col === "done").length;
    const constancy = goalConstancy(habits);
    const deadline = deadlineLabel(goal, state.simDate);
    const daysLeft = goal.deadline ? daysUntil(goal.deadline, state.simDate) : null;
    const horizon = horizonStyle(goal, state.simDate);
    const style = goalColor(goal, state.simDate);
    const horizonDays = horizon?.days;
    const timePct =
      daysLeft !== null && horizonDays
        ? Math.min(100, Math.max(0, ((horizonDays - daysLeft) / horizonDays) * 100))
        : null;
    const stepsDone = goal.plan.filter((st) => st.done).length;
    const planPct = goal.plan.length > 0 ? Math.round((stepsDone / goal.plan.length) * 100) : 0;
    const nextStep = goal.plan.find((st) => !st.done);
    return { habits, tasks, tasksDone, constancy, deadline, daysLeft, horizon, style, timePct, stepsDone, planPct, nextStep };
  }

  function horizonChip(goal: BigGoal) {
    const { horizon, style } = goalFacts(goal);
    return (
      <span
        className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold"
        style={{ background: style.soft, color: style.color }}
      >
        <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: style.color }} />
        {horizon ? `${horizon.label} · ${horizon.hint}` : "Sem prazo"}
      </span>
    );
  }

  /* cartão da meta na lista: resumo curto na cor do prazo; tocar
     abre a página detalhada dela. Excluir fica sempre visível. */
  function renderGoalCard(goal: BigGoal) {
    const f = goalFacts(goal);
    return (
      <li
        key={goal.id}
        className="rounded-[28px] border bg-[var(--surface)] px-4 py-4"
        style={{ borderColor: `color-mix(in srgb, ${f.style.color} 33%, transparent)`, borderLeft: `5px solid ${f.style.color}` }}
      >
        <button
          type="button"
          aria-label={`Abrir a página da meta ${goal.name}, ${f.horizon ? `${f.horizon.label.toLowerCase()}, ${f.horizon.hint}` : "sem prazo definido"}${f.deadline ? `. ${f.deadline}` : ""}. ${f.habits.length} ${f.habits.length === 1 ? "hábito ligado" : "hábitos ligados"}, ${f.tasks.length} ${f.tasks.length === 1 ? "tarefa ligada" : "tarefas ligadas"}${goal.planKind === "ritual-diario" ? ". Ritual diário: aqui não marca check, o check é do hábito ligado" : goal.plan.length > 0 ? `. Plano: ${f.stepsDone} de ${goal.plan.length} passos, ${f.planPct} por cento` : ""}.`}
          onClick={(event) => chooseGoal(goal.id, event.currentTarget)}
          className="flex w-full items-start gap-3 text-left"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: f.style.soft, color: f.style.color }}
          >
            <Target size={22} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">{goal.name}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              {horizonChip(goal)}
              {f.deadline && f.daysLeft !== null && (
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                    f.daysLeft < 0
                      ? "bg-[var(--danger-fill)]/20 text-[var(--danger)]"
                      : f.daysLeft <= 3
                        ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "bg-[var(--surface-2)] text-[var(--dim)]"
                  }`}
                >
                  {f.daysLeft > 1
                    ? `Faltam ${f.daysLeft} dias`
                    : f.daysLeft === 1
                      ? "Falta 1 dia"
                      : f.daysLeft === 0
                        ? "O prazo é hoje"
                        : "Prazo passou"}
                </span>
              )}
            </span>
            <span className="mt-1.5 block text-sm text-[var(--dim)]">
              {f.habits.length === 0 && f.tasks.length === 0
                ? "Nenhum hábito ou tarefa ligado ainda"
                : [
                    f.habits.length > 0
                      ? simpleMode
                        ? `${f.habits.length} ${f.habits.length === 1 ? "hábito ligado" : "hábitos ligados"}`
                        : `${f.habits.length} ${f.habits.length === 1 ? "hábito ligado" : "hábitos ligados"} · ${f.constancy.semanas} ${f.constancy.semanas === 1 ? "semana completa" : "semanas completas"}`
                      : null,
                    f.tasks.length > 0 ? `tarefas ${f.tasksDone}/${f.tasks.length}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
            </span>
            {goal.planKind === "ritual-diario" && goal.plan.length > 0 ? (
              <span className="mt-2.5 block rounded-2xl bg-[rgba(127,184,232,0.14)] px-3 py-2 text-sm font-semibold text-[var(--blue)]">
                Ritual diário · o check é do hábito ligado
              </span>
            ) : goal.plan.length > 0 && (
              <span className="mt-2.5 block">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">
                    Plano · {f.stepsDone} de {goal.plan.length} passos
                    {goal.plan.every((st) => st.done) ? " · meta concluída!" : ""}
                  </span>
                  <span className="text-lg font-extrabold" style={{ color: f.style.color, fontFamily: "var(--font-display)" }}>
                    {f.planPct}%
                  </span>
                </span>
                <span
                  className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
                  role="progressbar"
                  aria-valuenow={f.stepsDone}
                  aria-valuemin={0}
                  aria-valuemax={goal.plan.length}
                  aria-label={`Progresso do plano de ${goal.name}: ${f.stepsDone} de ${goal.plan.length} passos feitos`}
                >
                  <span
                    className="block h-full rounded-full transition-all duration-500"
                    style={{ width: `${f.planPct}%`, background: f.style.color }}
                  />
                </span>
                {f.nextStep && (
                  <span className="mt-1.5 block truncate text-sm leading-snug text-[var(--dim)]">
                    Próximo passo:{" "}
                    <span className="font-semibold text-[var(--text)]">{f.nextStep.title}</span>
                  </span>
                )}
              </span>
            )}
          </span>
          <ChevronRight size={20} aria-hidden className="mt-1 shrink-0" style={{ color: f.style.color }} />
        </button>

        {!simpleMode && (
        <div className="mt-2 pl-[52px]">
          <LabelEditor
            allLabels={state.labels}
            selected={goal.labels ?? []}
            itemLabel={`a meta ${goal.name}`}
            onChange={(selected, allLabels) =>
              props.onSetGoalLabels(goal.id, selected, allLabels)
            }
          />
        </div>
        )}

        {confirmDeleteId === goal.id ? (
          <DeleteConfirm
            question={`Excluir “${goal.name}”? Os hábitos e tarefas continuam existindo, só ficam sem essa ligação.`}
            confirmLabel="Excluir meta"
            onConfirm={() => {
              props.onDeleteBigGoal(goal.id);
              setConfirmDeleteId(null);
            }}
            onCancel={() => setConfirmDeleteId(null)}
          />
        ) : (
          <div className="mt-3 flex gap-2.5">
            <button
              type="button"
              onClick={(event) => chooseGoal(goal.id, event.currentTarget)}
              aria-label={`Abrir a página da meta ${goal.name}`}
              className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-extrabold"
              style={{ background: f.style.soft, color: f.style.color }}
            >
              Abrir página da meta <ChevronRight size={16} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(goal.id)}
              aria-label={`Excluir meta ${goal.name}`}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--danger)]"
            >
              <Trash2 size={16} aria-hidden /> Excluir
            </button>
          </div>
        )}
      </li>
    );
  }

  /* linha minimalista da meta: iconezinho na cor do prazo e o
     nome; tocar abre a página dela, igual ao cartão */
  function renderGoalRow(goal: BigGoal) {
    const f = goalFacts(goal);
    return (
      <MinimalRow
        key={goal.id}
        name={goal.name}
        icon={<Target size={16} style={{ color: f.style.color }} />}
        chevron
        ariaLabel={`Abrir a página da meta ${goal.name}, ${f.horizon ? `${f.horizon.label.toLowerCase()}, ${f.horizon.hint}` : "sem prazo definido"}${f.deadline ? `. ${f.deadline}` : ""}. ${f.habits.length} ${f.habits.length === 1 ? "hábito ligado" : "hábitos ligados"}, ${f.tasks.length} ${f.tasks.length === 1 ? "tarefa ligada" : "tarefas ligadas"}${goal.plan.length > 0 ? `. Plano: ${f.stepsDone} de ${goal.plan.length} passos, ${f.planPct} por cento` : ""}.`}
        onClick={(event) => chooseGoal(goal.id, event.currentTarget)}
      />
    );
  }

  /* página detalhada de UMA meta: só ela na tela — por quê, plano
     com check, hábitos e tarefas ligados, editar e excluir */
  function renderGoalDetail(goal: BigGoal) {
    const f = goalFacts(goal);
    /* ritual diário não é plano de dar check: é o roteiro do
       dia, em azul para não confundir com o check verde do
       hábito — quem marca o dia é o hábito ligado
       (decisão de 20/12/2026) */
    const isRitual = goal.planKind === "ritual-diario";
    const ritualColor = "#7fb8e8";
    const ritualSoft = "rgba(127,184,232,0.14)";
    const goalCelebration = celebration?.goalId === goal.id ? celebration : null;
    /* check do passo, igual no cartão e na lista minimalista */
    const toggleStep = (step: BigGoal["plan"][number]) => {
      const markingDone = !step.done;
      props.onTogglePlanStep(goal.id, step.id);
      if (markingDone) {
        const remaining = goal.plan.filter(
          (st) => !st.done && st.id !== step.id,
        ).length;
        const firstAward = !state.goalStepsAwarded.includes(
          `${goal.id}:${step.id}`,
        );
        setCelebration({
          goalId: goal.id,
          allDone: remaining === 0,
          message:
            remaining === 0
              ? `Meta concluída, parabéns!${firstAward && !simpleMode ? ` +${POINTS.goalStep} pontos` : ""}`
              : `Passo feito!${firstAward && !simpleMode ? ` +${POINTS.goalStep} pontos.` : ""} ${remaining === 1 ? "Falta 1 passo" : `Faltam ${remaining} passos`}.`,
        });
        window.setTimeout(() => setCelebration(null), 3200);
      }
    };
    const unlinkedHabits = state.habits.filter((h) => !f.habits.some((lh) => lh.id === h.id));
    const unlinkedTasks = openCards.filter(({ card }) => card.bigGoalId !== goal.id);
    return (
      <section aria-label={`Página da meta ${goal.name}`} className="anim-rise mt-4">
        <div
          className="rounded-[28px] border px-4 py-4"
          style={{ borderColor: `color-mix(in srgb, ${f.style.color} 40%, transparent)`, background: f.style.soft }}
        >
          <div className="flex flex-wrap items-center gap-2">
            {horizonChip(goal)}
            {f.deadline && (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
                <CalendarDays size={14} aria-hidden /> {f.deadline}
              </span>
            )}
          </div>
          <h3 className="mt-2.5 text-2xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            {goal.name}
          </h3>
          {goal.plan.length > 0 && !isRitual && (
            <div className="mt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">
                  Plano · {f.stepsDone} de {goal.plan.length} passos
                  {goal.plan.every((st) => st.done) ? " · meta concluída!" : ""}
                </span>
                <span className="text-2xl font-extrabold" style={{ color: f.style.color, fontFamily: "var(--font-display)" }}>
                  {f.planPct}%
                </span>
              </div>
              <div
                className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]"
                role="progressbar"
                aria-valuenow={f.stepsDone}
                aria-valuemin={0}
                aria-valuemax={goal.plan.length}
                aria-label={`Progresso do plano de ${goal.name}: ${f.stepsDone} de ${goal.plan.length} passos feitos`}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${f.planPct}%`, background: f.style.color }}
                />
              </div>
            </div>
          )}
          {f.habits.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">Constância da semana</span>
                <span className="text-sm font-bold" style={{ color: f.style.color }}>
                  {f.constancy.done} de {f.constancy.target} vezes
                </span>
              </div>
              <div
                className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]"
                role="progressbar"
                aria-valuenow={f.constancy.done}
                aria-valuemin={0}
                aria-valuemax={f.constancy.target}
                aria-label={`Constância da semana em ${goal.name}: ${f.constancy.done} de ${f.constancy.target} vezes`}
              >
                <div
                  className="h-full rounded-full bg-[var(--green-fill)] transition-all duration-500"
                  style={{ width: `${f.constancy.pct}%` }}
                />
              </div>
            </div>
          )}
          {!simpleMode && (
          <div className="mt-3">
            <LabelEditor
              allLabels={state.labels}
              selected={goal.labels ?? []}
              itemLabel={`a meta ${goal.name}`}
              onChange={(selected, allLabels) =>
                props.onSetGoalLabels(goal.id, selected, allLabels)
              }
            />
          </div>
          )}
        </div>

        {goalCelebration && (
          <div
            role="status"
            className="anim-pop relative mt-3 overflow-hidden rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-center"
          >
            <span aria-hidden className="pointer-events-none absolute inset-0 flex items-start justify-around">
              {["#ffc21c", "#00dc82", "#7fb8e8", "#ff8fb2", "#ffc21c", "#00dc82"].map(
                (color, i) => (
                  <span
                    key={i}
                    className="block h-2 w-1.5 rounded-sm"
                    style={{
                      background: color,
                      animation: `confetti-fall ${0.9 + i * 0.12}s ease-in both`,
                    }}
                  />
                ),
              )}
            </span>
            <p className="relative flex items-center justify-center gap-2 text-base font-extrabold text-[var(--green)]">
              {goalCelebration.allDone ? (
                <Trophy size={18} aria-hidden />
              ) : (
                <Check size={18} strokeWidth={3} aria-hidden />
              )}
              {goalCelebration.message}
            </p>
          </div>
        )}

        {goal.why && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl px-3.5 py-3 text-sm leading-snug" style={{ background: f.style.soft }}>
            <Heart size={16} className="mt-0.5 shrink-0" style={{ color: f.style.color }} aria-hidden />
            <span><span className="font-semibold">Por quê:</span> {goal.why}</span>
          </p>
        )}

        {goal.plan.length > 0 ? (
          <>
            <div className="mt-5 flex items-center justify-between gap-2">
              <p
                className="min-w-0 flex-1 text-base font-bold"
                style={{
                  fontFamily: "var(--font-display)",
                  color: isRitual ? ritualColor : undefined,
                }}
              >
                {goal.planKind ? GOAL_PLAN_LABELS[goal.planKind] : "Plano"}
                {isRitual
                  ? ""
                  : ` · ${f.stepsDone} de ${goal.plan.length} passos`}
              </p>
              {!isRitual && metasToggle}
            </div>
            {isRitual ? (
              /* uma vez só, em azul: sem repetir a intro gerada,
                 que dizia a mesma coisa */
              <p
                className="mt-1.5 rounded-2xl px-3.5 py-3 text-sm leading-snug"
                style={{ background: ritualSoft, color: ritualColor }}
              >
                <strong>Aqui não marca check.</strong> O ritual é o
                roteiro para repetir a cada dia; o check é do hábito
                ligado, marcado na Hoje ou em Hábitos.
              </p>
            ) : (
              goal.planIntro && (
                <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
                  {goal.planIntro}
                </p>
              )
            )}
            {isRitual ? (
              <ul
                className="mt-2 space-y-2"
                aria-label="Ritual diário: roteiro do dia, sem caixa de marcar — o check é do hábito ligado"
              >
                {goal.plan.map((step, i) => (
                  <li key={step.id}>
                    <div className="flex items-stretch gap-2">
                    <div
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border px-3.5 py-3"
                      style={{ borderColor: `color-mix(in srgb, ${ritualColor} 33%, transparent)`, background: ritualSoft }}
                    >
                      <span
                        aria-hidden
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                        style={{ background: ritualColor, color: "#0a1a2a" }}
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-base leading-snug">
                        {step.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteStepId(confirmDeleteStepId === step.id ? null : step.id)}
                      aria-expanded={confirmDeleteStepId === step.id}
                      aria-label={`Excluir a parte do ritual: ${step.title}`}
                      className="flex w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--danger)]"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                    </div>
                    {confirmDeleteStepId === step.id && (
                      <DeleteConfirm
                        question={`Excluir “${step.title}” do ritual?`}
                        confirmLabel="Excluir"
                        onConfirm={() => {
                          props.onDeletePlanStep(goal.id, step.id);
                          setConfirmDeleteStepId(null);
                        }}
                        onCancel={() => setConfirmDeleteStepId(null)}
                      />
                    )}
                  </li>
                ))}
              </ul>
            ) : listMode ? (
              <ul className="mt-1.5" aria-label="Passos do plano em lista minimalista: o iconezinho, o nome e a caixa de marcar à direita de cada passo">
                {goal.plan.map((step) => (
                  <MinimalRow
                    key={step.id}
                    name={step.title}
                    icon={<Flag size={16} style={{ color: f.style.color }} />}
                    checked={step.done}
                    ariaLabel={`${step.done ? "Desmarcar" : "Dar check no"} passo: ${step.title}`}
                    onClick={() => toggleStep(step)}
                  />
                ))}
              </ul>
            ) : (
            <ul className="mt-2 space-y-2">
              {goal.plan.map((step) => (
                <li key={step.id}>
                  <div className="flex items-stretch gap-2">
                    <button
                      type="button"
                      aria-pressed={step.done}
                      aria-label={`${step.done ? "Desmarcar" : "Dar check no"} passo: ${step.title}`}
                      onClick={() => toggleStep(step)}
                      className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border px-3.5 py-3 text-left ${step.done ? "border-[var(--green-fill)]/40 bg-[var(--green-soft)]" : "border-[var(--border)] bg-[var(--surface)]"}`}
                    >
                      <span className={`min-w-0 flex-1 text-base leading-snug ${step.done ? "line-through opacity-80" : ""}`}>
                        {step.title}
                      </span>
                      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${step.done ? "border-[var(--green-fill)] bg-[var(--green-fill)] text-[#10240f]" : "border-[var(--dim)]/50 text-transparent"}`}>
                        <Check size={16} strokeWidth={3.2} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteStepId(confirmDeleteStepId === step.id ? null : step.id)}
                      aria-expanded={confirmDeleteStepId === step.id}
                      aria-label={`Excluir o passo: ${step.title}`}
                      className="flex w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--danger)]"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                  {confirmDeleteStepId === step.id && (
                    <DeleteConfirm
                      question={`Excluir o passo “${step.title}” do plano?`}
                      confirmLabel="Excluir passo"
                      onConfirm={() => {
                        props.onDeletePlanStep(goal.id, step.id);
                        setConfirmDeleteStepId(null);
                      }}
                      onCancel={() => setConfirmDeleteStepId(null)}
                    />
                  )}
                  {!step.done && (
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 px-1">
                      <span className="text-xs text-[var(--dim)]">Na rotina, se quiser:</span>
                      <button
                        type="button"
                        onClick={() => props.onAddStepToRoutine(goal, step.title, "habito")}
                        aria-label={`Adicionar o passo ${step.title} como hábito do dia a dia, ligado à meta ${goal.name}`}
                        className="min-h-11 rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
                      >
                        Virar hábito
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onAddStepToRoutine(goal, step.title, "tarefa")}
                        aria-label={`Adicionar o passo ${step.title} como tarefa de hoje, ligada à meta ${goal.name}`}
                        className="min-h-11 rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
                      >
                        Virar tarefa
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={() => setEditingGoal(goal)}
            aria-label={`Criar plano com a IA para a meta ${goal.name}`}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-dashed py-3 text-base font-medium"
            style={{ borderColor: `color-mix(in srgb, ${f.style.color} 53%, transparent)`, color: f.style.color }}
          >
            <Sparkles size={16} aria-hidden /> Criar plano com a IA
          </button>
        )}

        {f.habits.length > 0 && (
          <>
            <div className="mt-5 flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>Hábitos do dia a dia ligados</p>
              {/* sem plano (ou no ritual, que não usa o botãozinho),
                  esta é a primeira lista com troca de exibição */}
              {(goal.plan.length === 0 || isRitual) && metasToggle}
            </div>
            {isRitual && (
              <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
                O check do dia é nestes hábitos, em verde.
              </p>
            )}
            {listMode ? (
              <ul className="mt-1.5" aria-label="Hábitos ligados em lista minimalista: o iconezinho, o nome, os tracinhos e a caixa de marcar à direita">
                {f.habits.map((h) => (
                  <MinimalRow
                    key={h.id}
                    name={h.name}
                    icon={<HabitIcon icon={h.icon} size={16} />}
                    checked={h.doneToday}
                    ariaLabel={`${h.doneToday ? "Desmarcar" : "Marcar"} ${h.name}. ${habitMetaLabel(h)}. ${habitChainRule(h)} ${h.weekDone} de ${h.weekTarget} nesta semana. Tracinhos da sequência: ${ticksCaption(h).toLowerCase()}.`}
                    onClick={() => props.onToggleHabit(h.id)}
                    below={<HabitTicks habit={h} onlyTicks />}
                  />
                ))}
              </ul>
            ) : (
            <ul className="mt-2 space-y-2.5">
              {f.habits.map((h) => (
                <li key={h.id}>
                  <GoalHabitRow habit={h} onToggle={props.onToggleHabit} simpleMode={simpleMode} />
                  <div className="mt-1 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => props.onLinkHabit(h.id, null)}
                      aria-label={`Desligar hábito ${h.name} da meta ${goal.name}`}
                      className="min-h-11 px-2 text-sm font-medium text-[var(--dim)]"
                    >
                      Desligar desta meta
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteLinkedId(confirmDeleteLinkedId === `habit:${h.id}` ? null : `habit:${h.id}`)}
                      aria-expanded={confirmDeleteLinkedId === `habit:${h.id}`}
                      aria-label={`Excluir o hábito ${h.name}`}
                      className="flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-[var(--danger)]"
                    >
                      <Trash2 size={14} aria-hidden /> Excluir hábito
                    </button>
                  </div>
                  {confirmDeleteLinkedId === `habit:${h.id}` && (
                    <DeleteConfirm
                      question={
                      simpleMode
                        ? `Excluir o hábito “${h.name}”? Ele sai da sua lista.`
                        : `Excluir o hábito “${h.name}”? Ele sai da lista e da corrente. Os pontos já ganhos ficam.`
                    }
                      confirmLabel="Excluir hábito"
                      onConfirm={() => {
                        props.onDeleteHabit(h.id);
                        setConfirmDeleteLinkedId(null);
                      }}
                      onCancel={() => setConfirmDeleteLinkedId(null)}
                    />
                  )}
                </li>
              ))}
            </ul>
            )}
          </>
        )}

        {f.tasks.length > 0 && (
          <>
            <div className="mt-5 flex items-center justify-between gap-2">
              <p className="min-w-0 flex-1 text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>
                Tarefas menores ligadas · {f.tasksDone} de {f.tasks.length} feitas
              </p>
              {/* sem plano e sem hábito ligado, esta é a
                  primeira lista da página */}
              {goal.plan.length === 0 && f.habits.length === 0 && metasToggle}
            </div>
            {listMode ? (
              <ul className="mt-1.5" aria-label="Tarefas ligadas em lista minimalista: o iconezinho, o nome e a caixa de marcar à direita">
                {f.tasks.map(({ board, card }) => {
                  const isDone = card.col === "done";
                  return (
                    <MinimalRow
                      key={card.id}
                      name={card.title}
                      icon={<ListChecks size={16} />}
                      checked={isDone}
                      checkTone="orange"
                      muted={isDone}
                      ariaLabel={`${isDone ? "Reabrir" : "Concluir"} tarefa ${card.title}, quadro ${board.name}`}
                      onClick={() => props.onToggleTask(card.id)}
                    />
                  );
                })}
              </ul>
            ) : (
            <ul className="mt-2 space-y-2">
              {f.tasks.map(({ board, card }) => {
                const isDone = card.col === "done";
                return (
                  <li key={card.id}>
                    <button
                      type="button"
                      aria-pressed={isDone}
                      aria-label={
                        simpleMode
                          ? `${isDone ? "Reabrir" : "Concluir"} tarefa ${card.title}`
                          : `${isDone ? "Reabrir" : "Concluir"} tarefa ${card.title}, quadro ${board.name}`
                      }
                      onClick={() => props.onToggleTask(card.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left ${isDone ? "border-[var(--orange-fill)]/45 bg-[var(--orange-fill)]/10" : "border-[var(--border)] bg-[var(--surface)]"}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block text-base font-medium ${isDone ? "line-through opacity-80" : ""}`}>
                          {card.title}
                        </span>
                        {!simpleMode && (
                          <span className="block text-sm text-[var(--dim)]">{board.name}</span>
                        )}
                      </span>
                      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${isDone ? "border-[var(--orange-fill)] bg-[var(--orange-fill)] text-[#2b1602]" : "border-[var(--orange-fill)]/70 text-transparent"}`}>
                        <Check size={16} strokeWidth={3.2} />
                      </span>
                    </button>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => props.onLinkTask(card.id, null)}
                        aria-label={`Desligar tarefa ${card.title} da meta ${goal.name}`}
                        className="min-h-11 px-2 text-sm font-medium text-[var(--dim)]"
                      >
                        Desligar desta meta
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteLinkedId(confirmDeleteLinkedId === `task:${card.id}` ? null : `task:${card.id}`)}
                        aria-expanded={confirmDeleteLinkedId === `task:${card.id}`}
                        aria-label={`Excluir a tarefa ${card.title}`}
                        className="flex min-h-11 items-center gap-1 px-2 text-sm font-bold text-[var(--danger)]"
                      >
                        <Trash2 size={14} aria-hidden /> Excluir tarefa
                      </button>
                    </div>
                    {confirmDeleteLinkedId === `task:${card.id}` && (
                      <DeleteConfirm
                        question={
                          simpleMode
                            ? `Excluir a tarefa “${card.title}”? Ela some da matriz e da Hoje.`
                            : `Excluir a tarefa “${card.title}”? Ela some da matriz, dos Quadros e da Hoje.`
                        }
                        confirmLabel="Excluir tarefa"
                        onConfirm={() => {
                          props.onDeleteTask(card.id);
                          setConfirmDeleteLinkedId(null);
                        }}
                        onCancel={() => setConfirmDeleteLinkedId(null)}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
            )}
          </>
        )}

        {f.habits.length === 0 && f.tasks.length === 0 && (
          <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
            Quebre essa meta em passos do dia a dia: ligue um hábito ou uma
            tarefa abaixo e acompanhe o progresso pela constância.
          </p>
        )}

        {f.habits.length === 0 && (
          <div
            className="mt-4 rounded-2xl px-3.5 py-3.5"
            style={{ background: ritualSoft }}
          >
            <p className="text-sm leading-snug" style={{ color: ritualColor }}>
              <strong>Sem hábito ligado, não há onde marcar o check do dia.</strong>{" "}
              Crie o hábito com o mesmo nome da meta — pode ser igual mesmo,
              ex.: meta e hábito “Parar de fumar”. Depois, se ajudar, ligue
              hábitos secundários dos gatilhos, como café e álcool.
            </p>
            <button
              type="button"
              onClick={() => props.onAddStepToRoutine(goal, goal.name, "habito", 7)}
              aria-label={`Criar o hábito ${goal.name}, 7 vezes por semana, ligado a esta meta`}
              className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-extrabold"
              style={{ background: ritualColor, color: "#0a1a2a" }}
            >
              <Plus size={16} aria-hidden /> Criar hábito “{goal.name}” · 7x/semana
            </button>
          </div>
        )}

        {unlinkedHabits.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">Ligar um hábito que já existe</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {unlinkedHabits.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => props.onLinkHabit(h.id, goal.id)}
                  aria-label={`Ligar hábito ${h.name} à meta ${goal.name}`}
                  className="flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-medium"
                >
                  <Plus size={16} aria-hidden />
                  <HabitIcon icon={h.icon} size={16} /> {h.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {unlinkedTasks.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">Ligar uma tarefa que já existe</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {unlinkedTasks.map(({ card }) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => props.onLinkTask(card.id, goal.id)}
                  aria-label={`Ligar tarefa ${card.title} à meta ${goal.name}`}
                  className="flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-medium"
                >
                  <Plus size={16} aria-hidden /> {card.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {editingGoal?.id === goal.id ? (
          <BigGoalForm
            hideLabels={simpleMode}
            initial={goal}
            simDate={state.simDate}
            allLabels={state.labels}
            habits={state.habits}
            initialHabitIds={f.habits.map((h) => h.id)}
            onSave={(input) => {
              props.onSaveBigGoal(input);
              setEditingGoal(null);
            }}
            onCancel={() => setEditingGoal(null)}
            onDelete={() => {
              props.onDeleteBigGoal(goal.id);
              setEditingGoal(null);
              setDetailId(null);
            }}
          />
        ) : confirmDeleteId === goal.id ? (
          <DeleteConfirm
            question={`Excluir “${goal.name}”? Os hábitos e tarefas continuam existindo, só ficam sem essa ligação.`}
            confirmLabel="Excluir meta"
            onConfirm={() => {
              props.onDeleteBigGoal(goal.id);
              setConfirmDeleteId(null);
              setDetailId(null);
            }}
            onCancel={() => setConfirmDeleteId(null)}
          />
        ) : (
          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={() => setEditingGoal(goal)}
              aria-label={`Editar meta ${goal.name}`}
              className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] text-sm font-semibold"
            >
              <Pencil size={16} aria-hidden /> Editar
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(goal.id)}
              aria-label={`Excluir meta ${goal.name}`}
              className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] text-sm font-bold text-[var(--danger)]"
            >
              <Trash2 size={16} aria-hidden /> Excluir
            </button>
          </div>
        )}
      </section>
    );
  }

  const noDeadlineGoals = state.bigGoals.filter((g) => horizonOf(g, state.simDate) === null);
  const newGoalForm = (
    <BigGoalForm
      hideLabels={simpleMode}
      simDate={state.simDate}
      allLabels={state.labels}
      habits={state.habits}
      initialHabitIds={[]}
      onSave={(input) => {
        props.onSaveBigGoal(input);
        setAddingGoal(false);
        setAddingGoalAtTop(false);
      }}
      onCancel={() => {
        setAddingGoal(false);
        setAddingGoalAtTop(false);
      }}
    />
  );

  return (
    <div
      id="metas-dialogo"
      className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
      style={{ overflowAnchor: "none" }}
      role="dialog"
      aria-modal="true"
      aria-label={detailGoal ? `Página da meta ${detailGoal.name}` : "Metas: planos maiores de curto, médio e longo prazo"}
    >
      <div className="anim-rise mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (detailGoal) {
                setDetailId(null);
                setEditingGoal(null);
                setConfirmDeleteId(null);
              } else {
                props.onClose();
              }
            }}
            aria-label={detailGoal ? "Voltar para a lista de metas" : "Voltar"}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
          >
            <ArrowLeft size={18} aria-hidden /> Voltar
          </button>
          {/* na lista, quem apresenta a área é o topo padrão
              (TabHero) logo abaixo; aqui fica só o título da
              página da meta, para não repetir "Metas" duas vezes */}
          {detailGoal ? (
            <h2 className="min-w-0 flex-1 truncate text-xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Página da meta
            </h2>
          ) : (
            <span className="min-w-0 flex-1" aria-hidden />
          )}
          {/* o botãozinho de trocar a exibição não mora aqui
              no topo: fica logo acima da lista que muda, em
              Meus planos e na página da meta (metasToggle) */}
        </div>

        {addingGoal && addingGoalAtTop ? (
          <section aria-label="Criar uma nova meta" className="mt-4">
            <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Nova meta
            </h3>
            {newGoalForm}
          </section>
        ) : detailGoal ? (
          renderGoalDetail(detailGoal)
        ) : (
          <>
        {/* padrão de todas as áreas: explicação simples no
            topo, sem dado atual (nada de combinado cumprido ou
            não agora), mantendo as cores dos prazos — 21 dias
            verde, 90 dourado, 1 ano roxo —, link para a
            explicação detalhada, Adicionar meta logo abaixo
            da explicação, depois as metas e a explicação detalhada reduzida
            embaixo, sem quadrinho "Como funciona" */}
        <div className="mt-4">
          <TabHero
            why={POR_QUE_FAZER.metas}
            tutorial={TUTORIAL_METAS}
            icon={Target}
            leftIcon={Flag}
            rightIcon={Sparkles}
            title="Metas"
            subtitle={
              <>
                <span className="block">
                  <span className="font-bold text-[var(--text)]">Meta maior</span>{" "}
                  é onde você quer chegar;{" "}
                  <span className="font-bold text-[var(--text)]">hábito</span>{" "}
                  é o passo que você repete no dia a dia para chegar lá.
                </span>
                <span className="mt-1 block">
                  <span className="font-bold" style={{ color: HORIZONS[0]?.color }}>
                    Curto prazo · 21 dias
                  </span>{" "}
                  para começar,{" "}
                  <span className="font-bold" style={{ color: HORIZONS[1]?.color }}>
                    médio prazo · 90 dias
                  </span>{" "}
                  para consolidar e{" "}
                  <span className="font-bold" style={{ color: HORIZONS[2]?.color }}>
                    longo prazo · 1 ano
                  </span>{" "}
                  para transformar o estilo de vida.
                </span>
                <span className="mt-1 block">
                  Ao criar a meta, você liga um hábito a ela — marcar o hábito
                  na Hoje é o que faz a meta andar.
                </span>
              </>
            }
          >
          </TabHero>
        </div>

        {/* Adicionar meta logo abaixo da explicação simples,
            antes das metas */}
        {!addingGoal && (
          <button
            type="button"
            onClick={() => {
              setAddingGoalAtTop(false);
              setAddingGoal(true);
            }}
            aria-label="Adicionar meta: vai direto ao formulário de nova meta"
            className="btn-primary mt-4 flex w-full items-center justify-center gap-1.5 rounded-full py-3.5 text-base font-extrabold"
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Adicionar meta
          </button>
        )}

        <div className="anim-rise">
            {state.bigGoals.length === 0 && (
              <p className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4 text-base leading-snug text-[var(--dim)]">
                Nenhum plano ainda. Crie uma meta maior aqui embaixo e
                escolha o hábito que vai te levar até ela: a IA monta o
                passo a passo e você vai dando check na página dela.
              </p>
            )}
            {/* botãozinho logo acima de onde as metas começam,
                para a troca lista x cartão se ver na hora */}
            <div className="mt-3 flex justify-end">{metasToggle}</div>
            {HORIZONS.map((horizon, horizonIndex) => {
              const goals = state.bigGoals.filter(
                (g) => horizonOf(g, state.simDate) === horizon.key,
              );
              return (
                <section
                  key={horizon.key}
                  aria-label={`Metas de ${horizon.label.toLowerCase()}, ${horizon.hint}: ${goals.length} ${goals.length === 1 ? "meta" : "metas"}`}
                  className={horizonIndex === 0 ? "mt-2" : "mt-6"}
                >
                  <div
                    className="flex items-center gap-2.5 rounded-3xl border px-4 py-3"
                    style={{ background: horizon.soft, borderColor: `color-mix(in srgb, ${horizon.color} 33%, transparent)` }}
                  >
                    <span aria-hidden className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: horizon.color }} />
                    <h3 className="min-w-0 flex-1 text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)", color: horizon.color }}>
                      {horizon.label}
                      <span className="block text-sm font-semibold text-[var(--text)]">{horizon.hint}</span>
                    </h3>
                    <span
                      aria-hidden
                      className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full px-2 text-base font-extrabold"
                      style={{ background: horizon.color, color: horizon.onColor }}
                    >
                      {goals.length}
                    </span>
                  </div>
                  {!listMode && (
                    <p className="mt-2 px-1 text-sm text-[var(--dim)]">{horizon.example}</p>
                  )}
                  {goals.length > 0 ? (
                    listMode ? (
                      <ul className="mt-1.5" aria-label={`Metas de ${horizon.label.toLowerCase()} em lista minimalista: só o iconezinho e o nome`}>
                        {goals.map(renderGoalRow)}
                      </ul>
                    ) : (
                      <ul className="mt-3 space-y-2.5">{goals.map(renderGoalCard)}</ul>
                    )
                  ) : (
                    <p className="mt-2 px-1 text-sm text-[var(--dim)]">
                      Nenhuma meta de {horizon.label.toLowerCase()} ainda.
                    </p>
                  )}
                </section>
              );
            })}

            {noDeadlineGoals.length > 0 && (
              <section aria-label="Metas sem prazo definido" className="mt-6">
                <div
                  className="flex items-center gap-2.5 rounded-3xl border px-4 py-3"
                  style={{ background: NO_HORIZON_STYLE.soft, borderColor: `color-mix(in srgb, ${NO_HORIZON_STYLE.color} 33%, transparent)` }}
                >
                  <span aria-hidden className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: NO_HORIZON_STYLE.color }} />
                  <h3 className="min-w-0 flex-1 text-lg font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)", color: NO_HORIZON_STYLE.color }}>
                    Sem prazo definido
                  </h3>
                  <span
                    aria-hidden
                    className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full px-2 text-base font-extrabold"
                    style={{ background: NO_HORIZON_STYLE.color, color: NO_HORIZON_STYLE.onColor }}
                  >
                    {noDeadlineGoals.length}
                  </span>
                </div>
                {listMode ? (
                  <ul className="mt-1.5" aria-label="Metas sem prazo em lista minimalista: só o iconezinho e o nome">
                    {noDeadlineGoals.map(renderGoalRow)}
                  </ul>
                ) : (
                  <ul className="mt-3 space-y-2.5">{noDeadlineGoals.map(renderGoalCard)}</ul>
                )}
              </section>
            )}

            {!addingGoal ? (
              <button
                type="button"
                onClick={() => {
                  setAddingGoalAtTop(false);
                  setAddingGoal(true);
                }}
                aria-label="Adicionar uma nova meta maior"
                className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-3xl border border-dashed border-[var(--accent)]/50 py-3.5 text-base font-medium text-[var(--accent)]"
              >
                <Plus size={16} aria-hidden /> Adicionar uma nova
              </button>
            ) : addingGoalAtTop ? null : (
              <div id="metas-nova-meta-form" className="scroll-mt-4">
                {newGoalForm}
              </div>
            )}
        </div>

          </>
        )}
        </div>
      </div>
  );
}
