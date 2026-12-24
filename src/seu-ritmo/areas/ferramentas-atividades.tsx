/* Ferramentas → Atividades: registrar corrida/treino, resumos da semana e do mês, evolução e ligação com hábito, meta e quadro (o crédito quem faz é o App, ao receber o registro). Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; formulário e estado local continuam em Ferramentas e chegam por props. No aplicativo real, lê e grava em activities (areas/atividades-tipos.ts) e emite o evento que recompensas escutam. */
import { revealCreateForm } from "./atalhos-criacao";
import { ActivityEvolutionChart, activityDateShort, activityDetail, activityIconKey, activityTypesByUse, mondayKeyOf, physicalActivityTypeForHabit } from "./atividades";
import { LIFE_ACTIVITY_TYPES, type ActivityRecord } from "./atividades-tipos";
import { BlocosOrdenaveis } from "./blocos-ordenaveis";
import { BackPill, BotaoAdicionarTopo, DeleteConfirm, HabitIcon, TabHero, Toggle } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import type { SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { formatDurationShort, formatKm } from "./formatacao";
import { ICONS, type Habit } from "./habitos-tipos";
import { POINTS } from "./moedas";
import { normalizeVoice, type ToolView } from "./navegacao-e-voz";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_ATIVIDADES } from "./tutoriais";
import { Activity, Check, Heart, ListChecks, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface FerramentasAtividadesProps {
  state: SimState;
  activitySummary: { week: { count: number; distanceKm: number; durationSec: number; }; month: { count: number; distanceKm: number; durationSec: number; }; };
  setView: (v: ToolView) => void;
  activityOpen: boolean;
  setActivityDate: Dispatch<SetStateAction<string>>;
  setActivityError: Dispatch<SetStateAction<string>>;
  setActivityOpen: Dispatch<SetStateAction<boolean>>;
  activityNotice: string | null;
  setActivityNotice: Dispatch<SetStateAction<string | null>>;
  toolBlockOrder: (tool: string, defaults: readonly string[]) => string[];
  setToolBlockOrder: (tool: string, next: string[]) => void;
  setActivityType: Dispatch<SetStateAction<string>>;
  setActivityTitle: Dispatch<SetStateAction<string>>;
  activityType: string;
  newActivityType: string;
  setNewActivityType: Dispatch<SetStateAction<string>>;
  activityTitle: string;
  activityDate: string;
  activityDistance: string;
  setActivityDistance: Dispatch<SetStateAction<string>>;
  activityDuration: string;
  setActivityDuration: Dispatch<SetStateAction<string>>;
  activityAllLabels: string[];
  activityLabels: string[];
  setActivityLabelsDraft: Dispatch<SetStateAction<string[]>>;
  setActivityAllLabels: Dispatch<SetStateAction<string[]>>;
  activityShareAsWin: boolean;
  setActivityShareAsWin: Dispatch<SetStateAction<boolean>>;
  activityError: string;
  submitActivity: () => void;
  activityFilter: "todas" | "hoje" | "strava" | "manual";
  setActivityFilter: Dispatch<SetStateAction<"todas" | "hoje" | "strava" | "manual">>;
  setActivityLabels: (activityId: string, selected: string[], allLabels: string[]) => void;
  onShareActivity: (activity: ActivityRecord) => string;
  confirmDeleteActivityId: string | null;
  setConfirmDeleteActivityId: Dispatch<SetStateAction<string | null>>;
  setState: (s: SimState) => void;
  onSyncStrava: () => string;
  onToggleStrava: () => string;
}

export function FerramentasAtividades({ state, activitySummary, setView, activityOpen, setActivityDate, setActivityError, setActivityOpen, activityNotice, setActivityNotice, toolBlockOrder, setToolBlockOrder, setActivityType, setActivityTitle, activityType, newActivityType, setNewActivityType, activityTitle, activityDate, activityDistance, setActivityDistance, activityDuration, setActivityDuration, activityAllLabels, activityLabels, setActivityLabelsDraft, setActivityAllLabels, activityShareAsWin, setActivityShareAsWin, activityError, submitActivity, activityFilter, setActivityFilter, setActivityLabels, onShareActivity, confirmDeleteActivityId, setConfirmDeleteActivityId, setState, onSyncStrava, onToggleStrava }: FerramentasAtividadesProps) {
    const sortedActivities = [...state.activities].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    const summaryCards = [
      { label: "Esta semana", hint: "segunda a domingo", data: activitySummary.week },
      { label: "Neste mês", hint: "mês do dia de hoje", data: activitySummary.month },
    ];
    return (
      <main className="anim-rise pt-3">
        <BackPill onBack={() => setView("menu")} />
        <div className="mt-3">
          <TabHero
            why={POR_QUE_FAZER.atividades}
            tutorial={TUTORIAL_ATIVIDADES}
            icon={Activity}
            leftIcon={Heart}
            title="Atividades"
            subtitle="Registre o que você fez — corrida, treino, leitura — manual ou vindo do Strava: o registro já marca o hábito do dia, avança a meta ligada e fecha o cartão do quadro. Um registro só, tudo anda junto."
          >
          </TabHero>
        </div>
        {!activityOpen && (
          <BotaoAdicionarTopo
            label="Registrar atividade"
            ariaLabel="Registrar atividade: vai direto ao formulário de nova atividade"
            onClick={() => {
              setActivityDate(state.simDate);
              setActivityError("");
              setActivityOpen(true);
              revealCreateForm("criar-atividade");
            }}
          />
        )}

        {activityNotice && (
          <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
            <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            <p className="min-w-0 flex-1 text-base leading-snug">{activityNotice}</p>
            <button
              type="button"
              aria-label="Fechar aviso de atividades"
              onClick={() => setActivityNotice(null)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}


        {/* blocos ordenáveis de Atividades (20/12/2026, depois):
            resumo, registrar, ligado ao ritmo e gráfico/lista
            trocam de lugar com a ordem salva; explicação e o
            botão Registrar atividade de cima ficam fixos, e o
            Strava continua compacto no fim */}
        <BlocosOrdenaveis
          toolLabel="Atividades"
          order={toolBlockOrder("atividades", ["resumo", "registrar", "ligado", "lista"])}
          onOrderChange={(next) => setToolBlockOrder("atividades", next)}
          blocks={[
            {
              id: "resumo",
              label: "Resumo da semana e do mês",
              node: (
                <>
          {/* resumo da semana e do mês */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {summaryCards.map((card) => (
              <section
                key={card.label}
                aria-label={`${card.label}: ${card.data.count} ${card.data.count === 1 ? "atividade" : "atividades"}${card.data.distanceKm > 0 ? `, ${formatKm(card.data.distanceKm)}` : ""}${card.data.durationSec > 0 ? `, ${formatDurationShort(card.data.durationSec)} de atividade` : ""}`}
                className="rounded-3xl bg-[var(--surface)] px-4 py-4"
              >
                <p className="text-sm font-semibold text-[var(--dim)]">{card.label}</p>
                <p className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  {card.data.count}{" "}
                  <span className="text-sm font-semibold text-[var(--dim)]">
                    {card.data.count === 1 ? "atividade" : "atividades"}
                  </span>
                </p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">
                  {card.data.distanceKm > 0 ? formatKm(card.data.distanceKm) : "sem distância"}
                  {card.data.durationSec > 0 ? ` · ${formatDurationShort(card.data.durationSec)}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-[var(--dim)]">{card.hint}</p>
              </section>
            ))}
          </div>
                </>
              ),
            },
            {
              id: "registrar",
              label: "Registrar atividade",
              node: (
                <>
          {/* registrar rápido: um toque num tipo já abre o formulário
              preenchido — corpo e além do corpo no mesmo lugar */}
          {!activityOpen && (
            <>
            <p className="mt-4 text-sm font-bold text-[var(--dim)]">Registrar rápido, um toque:</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Registrar rápido por tipo de atividade">
              {(activityTypesByUse(state.activities).length > 0 ? activityTypesByUse(state.activities) : state.activityTypes).slice(0, 4).map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-label={`Registrar ${type} de hoje`}
                  onClick={() => {
                    setActivityType(type);
                    setActivityTitle("");
                    setActivityDate(state.simDate);
                    setActivityError("");
                    setActivityOpen(true);
                    revealCreateForm("criar-atividade");
                  }}
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
                >
                  <Plus size={16} strokeWidth={3} aria-hidden /> {type}
                </button>
              ))}
              {LIFE_ACTIVITY_TYPES.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  aria-label={`Registrar atividade: ${item.label}`}
                  onClick={() => {
                    setActivityType(item.type);
                    setActivityTitle(item.titleHint);
                    setActivityDate(state.simDate);
                    setActivityError("");
                    setActivityOpen(true);
                    revealCreateForm("criar-atividade");
                  }}
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 text-sm font-bold text-[var(--gold)] ring-1 ring-[var(--border)]"
                >
                  <Plus size={16} strokeWidth={3} aria-hidden /> {item.label}
                </button>
              ))}
            </div>
            </>
          )}

          {/* adicionar atividade manual */}
          {!activityOpen ? (
            <button
              type="button"
              onClick={() => {
                setActivityDate(state.simDate);
                setActivityError("");
                setActivityOpen(true);
                revealCreateForm("criar-atividade");
              }}
              className="btn-primary mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 text-lg font-extrabold"
            >
              <Plus size={22} strokeWidth={3} aria-hidden /> Registrar atividade
            </button>
          ) : (
            <section
              id="criar-atividade"
              className="anim-rise mt-4 scroll-mt-32 rounded-3xl bg-[var(--surface)] px-4 py-4"
              role="group"
              aria-label="Adicionar atividade manual"
            >
              <h2 className="mb-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                Nova atividade
              </h2>
              <label htmlFor="tipo-atividade" className="text-base font-semibold">
                Tipo de atividade
              </label>
              <select
                id="tipo-atividade"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-base font-semibold outline-none focus:border-[var(--accent)]"
              >
                {[
                  ...state.activityTypes,
                  ...LIFE_ACTIVITY_TYPES.map((item) => item.type).filter(
                    (type) =>
                      !state.activityTypes.some(
                        (saved) => saved.toLowerCase() === type.toLowerCase(),
                      ),
                  ),
                  ...state.habits
                    .map((h) => physicalActivityTypeForHabit(h))
                    .filter(
                      (type): type is string =>
                        type !== null &&
                        !state.activityTypes.some(
                          (saved) => saved.toLowerCase() === type.toLowerCase(),
                        ),
                    ),
                ]
                  .filter(
                    (type, i, all) =>
                      all.findIndex(
                        (other) => other.toLowerCase() === type.toLowerCase(),
                      ) === i,
                  )
                  .map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                <option value="__new__">Adicionar uma nova…</option>
              </select>
              {activityType === "__new__" && (
                <>
                  <label htmlFor="novo-tipo-atividade" className="mt-4 block text-base font-semibold">
                    Nome do novo tipo
                  </label>
                  <input
                    id="novo-tipo-atividade"
                    value={newActivityType}
                    onChange={(e) => setNewActivityType(e.target.value)}
                    maxLength={30}
                    placeholder="Ex.: Yoga, remo, futebol…"
                    className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                  <p className="mt-1.5 text-sm text-[var(--dim)]">
                    O tipo novo entra na lista para você usar de novo depois.
                  </p>
                </>
              )}
              <label htmlFor="titulo-atividade" className="mt-4 block text-base font-semibold">
                Título <span className="font-normal text-[var(--dim)]">(opcional)</span>
              </label>
              <input
                id="titulo-atividade"
                value={activityTitle}
                onChange={(e) => setActivityTitle(e.target.value)}
                maxLength={60}
                placeholder="Ex.: Corrida na hora do almoço"
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
              />
              <label htmlFor="data-atividade" className="mt-4 block text-base font-semibold">
                Dia
              </label>
              <input
                id="data-atividade"
                type="date"
                value={activityDate}
                max={state.simDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="mt-2 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 text-base outline-none focus:border-[var(--accent)]"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="distancia-atividade" className="text-base font-semibold">
                    Distância (km)
                  </label>
                  <input
                    id="distancia-atividade"
                    value={activityDistance}
                    onChange={(e) => setActivityDistance(e.target.value)}
                    inputMode="decimal"
                    placeholder="Ex.: 5,81"
                    className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="tempo-atividade" className="text-base font-semibold">
                    Tempo
                  </label>
                  <input
                    id="tempo-atividade"
                    value={activityDuration}
                    onChange={(e) => setActivityDuration(e.target.value)}
                    inputMode="numeric"
                    placeholder="Ex.: 40:54 ou 45"
                    className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Distância e tempo só quando fizerem sentido. Atividade de hoje conta para a meta ligada e soma pontos.
              </p>
              <p className="mt-4 text-base font-semibold">
                Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
              </p>
              <div className="mt-2">
                <LabelEditor
                  defaultOpen
                  allLabels={activityAllLabels}
                  selected={activityLabels}
                  itemLabel="a nova atividade"
                  onChange={(selected, nextAll) => { setActivityLabelsDraft(selected); setActivityAllLabels(nextAll); }}
                />
              </div>
              <div className="mt-1 border-t border-[var(--border)]">
                <Toggle
                  label="Compartilhar como conquista no Juntos"
                  hint="Vem desligado sempre: só vai para o feed de Vitórias se você ligar aqui, de propósito."
                  value={activityShareAsWin}
                  onChange={setActivityShareAsWin}
                />
              </div>
              {activityError && (
                <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{activityError}</p>
              )}
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={submitActivity}
                  className="btn-primary h-11 flex-1 basis-0 rounded-full text-base font-bold"
                >
                  Registrar atividade
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivityOpen(false);
                    setActivityError("");
                  }}
                  className="h-11 flex-1 basis-0 rounded-full bg-[var(--surface-2)] text-base font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </section>
          )}
                </>
              ),
            },
            {
              id: "ligado",
              label: "Ligado ao seu ritmo hoje",
              node: (
                <>
          {/* metas físicas ligadas: a mesma fonte das metas da Hoje/Eu.
              Meta física criada já aparece aqui, sem criar de novo;
              registrar a atividade de hoje conta para a meta. */}
          {(() => {
            const linkedGoals = state.habits
              .map((habit) => ({ habit, type: physicalActivityTypeForHabit(habit) }))
              .filter(
                (item): item is { habit: Habit; type: string } => item.type !== null,
              );
            if (linkedGoals.length === 0) return null;
            return (
              <section aria-label="Suas metas de atividade" className="mt-4">
                <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  Ligado ao seu ritmo hoje
                </h2>
                <p className="mt-0.5 text-sm text-[var(--dim)]">
                  Atividade de hoje marca o hábito do dia e avança um check
                  da meta maior ligada. Marcar o hábito lá também aparece aqui.
                </p>
                <ul className="mt-3 space-y-2.5">
                  {linkedGoals.map(({ habit, type }) => (
                    <li
                      key={habit.id}
                      className={`flex items-center gap-3 rounded-3xl border px-4 py-3.5 ${
                        habit.doneToday
                          ? "border-[var(--green-fill)]/50 bg-[var(--green-soft)]"
                          : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                          habit.doneToday
                            ? "bg-[var(--green-fill)] text-[#10240f]"
                            : "bg-[var(--accent-soft)] text-[var(--accent)]"
                        }`}
                      >
                        <HabitIcon icon={habit.icon} size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-semibold">
                          {habit.name}
                        </span>
                        <span className="block text-sm text-[var(--dim)]">
                          {type} · {habit.weekDone} de {habit.weekTarget} nesta semana
                          {habit.doneToday ? " · feito hoje" : ""}
                        </span>
                        {habit.bigGoalId &&
                          (() => {
                            const goal = state.bigGoals.find(
                              (g) => g.id === habit.bigGoalId,
                            );
                            if (!goal) return null;
                            const done = goal.plan.filter((step) => step.done).length;
                            return (
                              <span className="block text-sm font-semibold text-[var(--accent)]">
                                Meta ligada: {goal.name}
                                {goal.plan.length > 0
                                  ? ` · ${done} de ${goal.plan.length} checks`
                                  : ""}
                              </span>
                            );
                          })()}
                      </span>
                      {habit.doneToday ? (
                        <span
                          role="status"
                          className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] px-3.5 text-sm font-bold text-[var(--green)]"
                        >
                          <Check size={16} strokeWidth={3} aria-hidden /> Feito hoje
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActivityType(type);
                            setActivityTitle(habit.name);
                            setActivityDate(state.simDate);
                            setActivityError("");
                            setActivityOpen(true);
                            /* clicou em registrar: cai direto na
                               parte de registrar, sem ir para cima */
                            revealCreateForm("criar-atividade");
                          }}
                          aria-label={`Registrar ${type} de hoje para a meta ${habit.name}`}
                          className="btn-primary flex h-11 shrink-0 items-center gap-1 rounded-full px-3.5 text-sm font-extrabold"
                        >
                          <Plus size={16} strokeWidth={3} aria-hidden /> Registrar
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })()}

          {/* ligada aos quadros: cartão de atividade para hoje fecha
              sozinho quando a atividade entra */}
          {(() => {
            const activityCards = state.boards.flatMap((b) =>
              b.cards
                .filter(
                  (card) =>
                    card.col !== "done" &&
                    (card.dueToday ||
                      (card.scheduledDate !== undefined &&
                        card.scheduledDate <= state.simDate)) &&
                    /correr|corrida|treinar|treino|pedalar|bicicleta|caminhar|musculacao|academia|nadar|ler|leitura|livro|curso|certificacao|carreira|saude|desenvolvimento/.test(
                      normalizeVoice(card.title),
                    ),
                )
                .map((card) => ({ board: b, card })),
            );
            if (activityCards.length === 0) return null;
            return (
              <section aria-label="Ligada aos seus quadros" className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
                <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  Ligada aos seus quadros
                </h2>
                {activityCards.length === 0 ? (
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                    Nenhum cartão de atividade aberto para hoje. Quando houver
                    um (ex.: “Correr 5 km”) e a atividade entrar — pelo Strava
                    ou manual — ele fecha sozinho no quadro.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                      Estes cartões fecham sozinhos quando a atividade de hoje entrar:
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {activityCards.map(({ board, card }) => (
                        <li
                          key={card.id}
                          className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-base"
                        >
                          <ListChecks size={18} className="shrink-0 text-[var(--gold)]" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-semibold">{card.title}</span>
                            <span className="block text-sm text-[var(--dim)]">
                              quadro {board.name} · para hoje
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            );
          })()}
                </>
              ),
            },
            {
              id: "lista",
              label: "Gráfico e lista de atividades",
              node: (
                <>
          {/* gráfico da evolução da atividade principal da pessoa
              (corrida dele): distância por semana ou por mês, Strava
              e manual na mesma fonte */}
          <ActivityEvolutionChart activities={state.activities} simDate={state.simDate} />

          {/* lista de atividades */}
          <h2 className="mt-6 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Suas atividades
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Filtrar atividades">
            {(
              [
                { key: "todas", label: "Todas" },
                { key: "hoje", label: "Hoje" },
                { key: "strava", label: "Strava" },
                { key: "manual", label: "Manual" },
              ] as const
            ).map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={activityFilter === option.key}
                aria-label={`Mostrar atividades: ${option.label}`}
                onClick={(event) => preserveScrollDuring(() => setActivityFilter(option.key), event.currentTarget)}
                className={`min-h-11 rounded-full px-4 text-sm font-bold ${
                  activityFilter === option.key
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {(() => {
            const filtered = sortedActivities.filter((a) =>
              activityFilter === "todas"
                ? true
                : activityFilter === "hoje"
                  ? a.date === state.simDate
                  : a.source === activityFilter,
            );
            if (filtered.length === 0) {
              return (
                <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-5 text-center text-base text-[var(--dim)]">
                  {sortedActivities.length === 0
                    ? "Nenhuma atividade ainda. Registre a primeira aqui em cima ou conecte o Strava."
                    : "Nada neste filtro. Toque em Todas para ver tudo."}
                </p>
              );
            }
            const monday = mondayKeyOf(state.simDate);
            const groups = [
              { label: "Hoje", items: filtered.filter((a) => a.date === state.simDate) },
              { label: "Esta semana", items: filtered.filter((a) => a.date >= monday && a.date < state.simDate) },
              { label: "Anteriores", items: filtered.filter((a) => a.date < monday) },
            ].filter((group) => group.items.length > 0);
            return groups.map((group) => (
              <div key={group.label} className="mt-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
                  {group.label} · {group.items.length}
                </h3>
                <ul className="mt-2 space-y-2.5">
              {group.items.map((activity) => {
                const Icon = ICONS[activityIconKey(activity.type)];
                const detail = activityDetail(activity);
                return (
                  <li
                    key={activity.id}
                    className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon size={22} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-semibold">{activity.title}</span>
                        <span className="block text-sm text-[var(--dim)]">
                          {activityDateShort(activity.date)} · {activity.type}
                          {detail ? ` · ${detail}` : ""}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                          activity.source === "strava"
                            ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                            : "bg-[var(--surface-2)] text-[var(--dim)]"
                        }`}
                      >
                        {activity.source === "strava" ? "Strava" : "Manual"}
                      </span>
                    </div>
                    <div className="mt-2">
                      <LabelEditor
                        allLabels={state.labels}
                        selected={activity.labels ?? []}
                        itemLabel={`a atividade ${activity.title}`}
                        onChange={(selected, allLabels) =>
                          setActivityLabels(activity.id, selected, allLabels)
                        }
                      />
                    </div>
                    <div className="mt-3 flex gap-2.5">
                      {activity.shared ? (
                        <p
                          role="status"
                          className="flex h-11 min-w-0 flex-1 basis-0 items-center justify-center gap-1.5 rounded-full bg-[var(--green-soft)] px-3 text-sm font-semibold text-[var(--green)]"
                        >
                          <Check size={16} strokeWidth={3} aria-hidden />
                          Compartilhada em Juntos
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActivityNotice(onShareActivity(activity))}
                          aria-label={`Compartilhar "${activity.title}" nas Vitórias${activity.date === state.simDate ? `, com prêmio de prova de +${activity.source === "strava" ? POINTS.activityProofStrava : POINTS.activityProofManual} pontos, uma vez por dia` : ", sem pontuar por ser atividade antiga"}`}
                          className="flex h-11 min-w-0 flex-1 basis-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-3 text-sm font-bold text-[var(--accent)]"
                        >
                          <Heart size={16} aria-hidden />
                          Compartilhar como conquista
                          {activity.date === state.simDate
                            ? ` (+${activity.source === "strava" ? POINTS.activityProofStrava : POINTS.activityProofManual} de prova)`
                            : ""}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-expanded={confirmDeleteActivityId === activity.id}
                        aria-label={`Excluir atividade "${activity.title}"`}
                        onClick={(event) => preserveScrollDuring(() => setConfirmDeleteActivityId(confirmDeleteActivityId === activity.id ? null : activity.id), event.currentTarget)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--danger)]"
                      >
                        <Trash2 size={18} aria-hidden />
                      </button>
                    </div>
                    {confirmDeleteActivityId === activity.id && (
                      <DeleteConfirm
                        question={`Excluir a atividade “${activity.title}”?`}
                        confirmLabel="Excluir atividade"
                        onConfirm={() => {
                          setState({
                            ...state,
                            activities: state.activities.filter((a) => a.id !== activity.id),
                          });
                          setConfirmDeleteActivityId(null);
                          setActivityNotice(`Atividade “${activity.title}” excluída.`);
                        }}
                        onCancel={() => setConfirmDeleteActivityId(null)}
                      />
                    )}
                  </li>
                );
              })}
                </ul>
              </div>
            ));
          })()}
                </>
              ),
            },
          ]}
        />

        {/* Strava no fim, compacto: estado e ações numa linha só,
            sem empurrar o registrar e a lista para baixo */}
        <section
          aria-label={state.stravaConnected ? "Strava conectado" : "Strava não conectado"}
          className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="flex w-full items-center gap-2 text-base font-bold">
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: state.stravaConnected ? "var(--green)" : "var(--dim)" }}
              />
              {state.stravaConnected ? "Strava conectado" : "Strava não conectado"}
            </p>
            {state.stravaConnected && (
              <button
                type="button"
                onClick={() => setActivityNotice(onSyncStrava())}
                aria-label="Sincronizar com o Strava agora: reler as atividades de hoje e marcar hábito, meta e quadro"
                className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
              >
                <RotateCcw size={16} aria-hidden /> Sincronizar agora
              </button>
            )}
            <button
              type="button"
              onClick={() => setActivityNotice(onToggleStrava())}
              aria-label={state.stravaConnected ? "Desconectar o Strava nesta simulação" : "Conectar Strava"}
              className={
                state.stravaConnected
                  ? "min-h-11 rounded-full bg-[var(--surface-2)] px-4 text-sm font-semibold text-[var(--dim)]"
                  : "btn-primary min-h-11 rounded-full px-4 text-sm font-extrabold"
              }
            >
              {state.stravaConnected ? "Desconectar" : "Conectar Strava"}
            </button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
            {state.stravaConnected
              ? "Detectou atividade de hoje, já marca o hábito do dia, avança um check da meta ligada e fecha o cartão do quadro."
              : "Conecte para o Strava detectar e marcar hábito, meta e quadro sozinho — ou lance manual, que liga do mesmo jeito."}
          </p>
        </section>
      </main>
    );
}
