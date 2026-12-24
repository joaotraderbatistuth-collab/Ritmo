/* Desafios → formulário de novo desafio: jeito de criar (missão por tempo/atividade ou desafio com amigos), duração, atividade, meta, regularidade e chamar amigos, com campos personalizáveis terminando em adicionar um novo. Submódulo extraído de desafios.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam em desafios.tsx e chegam por props. */
import { Avatar, HabitIcon } from "./compartilhado";
import { CHALLENGE_ACTIVITY_METRICS, CHALLENGE_PERIODS, CHALLENGE_TITLE_IDEAS, challengeBonusForDays, customMetricTarget, formatChallengeValue, regularityLabel, type ChallengeMetric, type ChallengePeriod } from "./desafios-regras";
import type { SimState } from "./estado";
import { PeopleChip } from "./juntos-pessoas";
import { Minus, Plus, Star } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface DesafiosFormularioProps {
  formOpen: boolean;
  createMode: "tempo" | "habito";
  setCreateMode: Dispatch<SetStateAction<"tempo" | "habito">>;
  setFormError: Dispatch<SetStateAction<string | null>>;
  questPeriod: ChallengePeriod;
  setQuestPeriod: Dispatch<SetStateAction<ChallengePeriod>>;
  setQuestTargetCustom: Dispatch<SetStateAction<number | null>>;
  questDays: number;
  setQuestDays: Dispatch<SetStateAction<number>>;
  questMetric: ChallengeMetric;
  setQuestMetric: Dispatch<SetStateAction<ChallengeMetric>>;
  myCustomMetrics: { label: string; unit: string; }[];
  customMetricName: string;
  setCustomMetricName: Dispatch<SetStateAction<string>>;
  setCustomMetricUnit: Dispatch<SetStateAction<string>>;
  customMetricUnit: string;
  questUnit: string;
  questName: string;
  setQuestName: Dispatch<SetStateAction<string>>;
  questPeriodLabel: string;
  questMetricLabel: string;
  questTargetLabel: "Distância total no período" | "Tempo total no período" | "Meta total no período";
  questTargetStep: 0.5 | 5 | 1;
  questTarget: number;
  questSuggestedTarget: number;
  questTargetCustom: number | null;
  questTimesPerWeek: number;
  setQuestTimesPerWeek: Dispatch<SetStateAction<number>>;
  questPerTimeLabel: string;
  questPerTime: string;
  setQuestPerTime: Dispatch<SetStateAction<string>>;
  questPlanTarget: number | null;
  questOccurrences: number | null;
  questPerTimeNumber: number;
  state: SimState;
  questFriendIds: string[];
  setQuestFriendIds: Dispatch<SetStateAction<string[]>>;
  questPeriodDef: { key: ChallengePeriod; label: string; hint: string; bonus: number; } | undefined;
  questBonus: number;
  formError: string | null;
  setFormOpen: Dispatch<SetStateAction<boolean>>;
  createQuest: () => void;
  addingTitle: boolean;
  titleIdea: string;
  setAddingTitle: Dispatch<SetStateAction<boolean>>;
  setTitleIdea: Dispatch<SetStateAction<string>>;
  customTitle: string;
  setCustomTitle: Dispatch<SetStateAction<string>>;
  habitsInChallenge: Set<string>;
  habitId: string | null;
  setHabitId: Dispatch<SetStateAction<string | null>>;
  setHabitTimesPerWeek: Dispatch<SetStateAction<number | null>>;
  habitTimesPerWeek: number | null;
  friendIds: string[];
  setFriendIds: Dispatch<SetStateAction<string[]>>;
  createChallenge: () => void;
}

export function DesafiosFormulario({ formOpen, createMode, setCreateMode, setFormError, questPeriod, setQuestPeriod, setQuestTargetCustom, questDays, setQuestDays, questMetric, setQuestMetric, myCustomMetrics, customMetricName, setCustomMetricName, setCustomMetricUnit, customMetricUnit, questUnit, questName, setQuestName, questPeriodLabel, questMetricLabel, questTargetLabel, questTargetStep, questTarget, questSuggestedTarget, questTargetCustom, questTimesPerWeek, setQuestTimesPerWeek, questPerTimeLabel, questPerTime, setQuestPerTime, questPlanTarget, questOccurrences, questPerTimeNumber, state, questFriendIds, setQuestFriendIds, questPeriodDef, questBonus, formError, setFormOpen, createQuest, addingTitle, titleIdea, setAddingTitle, setTitleIdea, customTitle, setCustomTitle, habitsInChallenge, habitId, setHabitId, setHabitTimesPerWeek, habitTimesPerWeek, friendIds, setFriendIds, createChallenge }: DesafiosFormularioProps) {
  return (
    <>
  {formOpen && (
    <div id="criar-desafio" className="anim-rise mt-4 scroll-mt-32 rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] px-4 py-4">
      <h3 className="mb-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        Novo desafio
      </h3>
      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[var(--surface-2)] p-1.5" role="group" aria-label="Jeito de criar o desafio">
        {(
          [
            { key: "tempo", label: "Tempo + atividade" },
            { key: "habito", label: "Combinado de cada um" },
          ] as { key: "tempo" | "habito"; label: string }[]
        ).map((mode) => (
          <button
            key={mode.key}
            type="button"
            aria-pressed={createMode === mode.key}
            aria-label={`Criar desafio: ${mode.label}`}
            onClick={() => {
              setCreateMode(mode.key);
              setFormError(null);
            }}
            className={`min-h-11 rounded-full px-3 text-sm font-extrabold transition-colors ${
              createMode === mode.key
                ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                : "text-[var(--dim)]"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {createMode === "tempo" ? (
        <div className="mt-4">
          <p className="text-base font-semibold">1 · Quanto tempo?</p>
          <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Duração do desafio">
            {CHALLENGE_PERIODS.map((period) => (
              <button
                key={period.key}
                type="button"
                aria-pressed={questPeriod === period.key}
                aria-label={`Duração: ${period.label}, ${period.hint}, bônus de ${period.bonus} pontos`}
                onClick={() => {
                  setQuestPeriod(period.key);
                  setQuestTargetCustom(null);
                  setFormError(null);
                }}
                className={`rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                  questPeriod === period.key
                    ? "border-[var(--gold)] bg-[var(--gold-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-2)]"
                }`}
              >
                <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-base font-extrabold">
                  <span className="min-w-0 break-words">{period.label}</span>
                  <span className="shrink-0 rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
                    +{period.bonus}
                  </span>
                </span>
                <span className="mt-0.5 block text-sm text-[var(--dim)]">{period.hint}</span>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={questPeriod === "personalizado"}
              aria-label="Criar uma nova duração, escolhendo quantos dias"
              onClick={() => {
                setQuestPeriod("personalizado");
                setQuestTargetCustom(null);
                setFormError(null);
              }}
              className={`rounded-2xl border border-dashed px-3.5 py-3 text-left transition-colors ${
                questPeriod === "personalizado"
                  ? "border-[var(--gold)] bg-[var(--gold-soft)]"
                  : "border-[var(--border)] bg-[var(--surface-2)]"
              }`}
            >
              <span className="flex items-center gap-1.5 text-base font-extrabold">
                <Plus size={16} strokeWidth={3} aria-hidden /> Criar uma nova
              </span>
              <span className="mt-0.5 block text-sm text-[var(--dim)]">
                você escolhe quantos dias
              </span>
            </button>
          </div>
          {questPeriod === "personalizado" && (
            <div className="anim-rise mt-3 flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3">
              <label htmlFor="desafio-dias" className="text-base font-semibold">
                Quantos dias?
              </label>
              <input
                id="desafio-dias"
                type="number"
                min={2}
                max={365}
                value={questDays || ""}
                onChange={(e) => { setQuestDays(Number(e.target.value)); setQuestTargetCustom(null); }}
                aria-label="Duração personalizada do desafio, em dias, de 2 dias até um ano"
                className="w-20 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-center text-base font-extrabold outline-none focus:border-[var(--gold)]"
              />
              <span className="text-sm text-[var(--dim)]">
                dias · bônus de +{challengeBonusForDays(Math.min(365, Math.max(2, questDays || 2)))} pontos
              </span>
            </div>
          )}
          {questPeriod === "personalizado" && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {[
                { label: "1 mês", days: 30 },
                { label: "3 meses", days: 90 },
                { label: "6 meses", days: 180 },
                { label: "1 ano", days: 365 },
              ].map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => { setQuestDays(opt.days); setQuestTargetCustom(null); }}
                  aria-pressed={questDays === opt.days}
                  aria-label={`Desafio personalizado de ${opt.label}`}
                  className={`rounded-full px-3 py-2 text-sm font-bold ${
                    questDays === opt.days
                      ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                      : "bg-[var(--surface-2)] text-[var(--dim)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <span className="text-xs leading-relaxed text-[var(--dim)]">
                ou digite o tempo que quiser
              </span>
            </div>
          )}

          <p className="mt-4 text-base font-semibold">2 · Qual atividade?</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Escolha só a atividade — correr, ciclismo, caminhada… ou crie uma nova.
            A distância, o tempo e a regularidade você ajusta na etapa seguinte, do
            seu jeito. O progresso anda sozinho conforme você faz.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Atividade do desafio">
            {CHALLENGE_ACTIVITY_METRICS.map((metric) => {
              const MetricIcon = metric.icon;
              const selected = questMetric === metric.key;
              return (
                <button
                  key={metric.key}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Atividade: ${metric.label} — ${metric.hint}`}
                  onClick={() => {
                    setQuestMetric(metric.key);
                    setQuestTargetCustom(null);
                    setFormError(null);
                  }}
                  className={`rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                    selected
                      ? "bg-[var(--surface-2)]"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  }`}
                  style={selected ? { borderColor: metric.color } : undefined}
                >
                  <span className="flex items-center gap-1.5 text-base font-extrabold">
                    <MetricIcon size={16} style={{ color: metric.color }} aria-hidden />
                    {metric.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-[var(--dim)]">{metric.hint}</span>
                </button>
              );
            })}
            {myCustomMetrics.map((custom) => {
              const selected =
                questMetric === "personalizada" &&
                customMetricName.trim().toLowerCase() === custom.label.toLowerCase();
              return (
                <button
                  key={custom.label}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Atividade que você criou: ${custom.label}, meta de ${customMetricTarget(questPeriod, questDays)} ${custom.unit}, registro manual uma vez por dia`}
                  onClick={() => {
                    setQuestMetric("personalizada");
                    setQuestTargetCustom(null);
                    setCustomMetricName(custom.label);
                    setCustomMetricUnit(custom.unit);
                    setFormError(null);
                  }}
                  className={`rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                    selected
                      ? "border-[var(--gold)] bg-[var(--surface-2)]"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-base font-extrabold">
                    <Star size={16} className="text-[var(--gold)]" aria-hidden />
                    {custom.label}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-[var(--gold)]">
                    {customMetricTarget(questPeriod, questDays)} {custom.unit}
                  </span>
                  <span className="block text-xs leading-snug text-[var(--dim)]">
                    criada por você · registro manual
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={questMetric === "personalizada"}
              aria-label="Criar uma nova atividade para o desafio"
              onClick={() => {
                setQuestMetric("personalizada");
                setQuestTargetCustom(null);
                setCustomMetricName("");
                setCustomMetricUnit("vezes");
                setFormError(null);
              }}
              className={`rounded-2xl border border-dashed px-3.5 py-3 text-left transition-colors ${
                questMetric === "personalizada" && !customMetricName.trim()
                  ? "border-[var(--gold)] bg-[var(--gold-soft)]"
                  : "border-[var(--border)] bg-[var(--surface-2)]"
              }`}
            >
              <span className="flex items-center gap-1.5 text-base font-extrabold">
                <Star size={16} className="text-[var(--gold)]" aria-hidden /> Criar uma nova
              </span>
              <span className="mt-0.5 block text-sm text-[var(--dim)]">
                não está na lista? inventa a sua
              </span>
            </button>
          </div>
          {questMetric === "personalizada" && (
            <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3.5">
              <label htmlFor="desafio-atividade-nova" className="text-base font-semibold">
                Nome da atividade
              </label>
              <input
                id="desafio-atividade-nova"
                value={customMetricName}
                onChange={(e) => setCustomMetricName(e.target.value)}
                maxLength={40}
                placeholder="Ex.: tocar violão, nadar no rio, escrever no caderno"
                autoComplete="off"
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--gold)]"
              />
              <div className="mt-3 flex items-center gap-3">
                <label htmlFor="desafio-unidade-nova" className="text-base font-semibold">
                  Contar em
                </label>
                <input
                  id="desafio-unidade-nova"
                  value={customMetricUnit}
                  onChange={(e) => setCustomMetricUnit(e.target.value)}
                  maxLength={16}
                  placeholder="vezes"
                  autoComplete="off"
                  className="w-32 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--gold)]"
                />
                <span className="text-sm text-[var(--dim)]">
                  meta: {customMetricTarget(questPeriod, questDays)}{" "}
                  {customMetricUnit.trim() || "vezes"} · registro manual, 1x por dia
                </span>
              </div>
            </div>
          )}

          <p className="mt-4 text-base font-semibold">
            3 · Do seu jeito <span className="font-normal text-[var(--dim)]">(personalizável)</span>
          </p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {questUnit === "km"
              ? "Escolha a distância total, a distância de cada vez e a regularidade — ou deixe a meta sugerida."
              : "Escolha a meta total, quanto de cada vez e a regularidade — ou deixe a meta sugerida."}
          </p>
          <label className="mt-3 block text-sm font-semibold" htmlFor="desafio-nome">
            Nome do desafio <span className="font-normal text-[var(--dim)]">(opcional)</span>
          </label>
          <input
            id="desafio-nome"
            value={questName}
            onChange={(event) => setQuestName(event.target.value)}
            placeholder={`${questPeriodLabel} de ${questMetricLabel.toLowerCase()}`}
            className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-base outline-none focus:border-[var(--gold)]"
          />
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
            Sem nome, ele se chama pelo tempo e pela atividade — nada de nome fixo
            com distância.
          </p>
          <div className="mt-2 rounded-2xl bg-[var(--surface-2)] px-4 py-3.5">
            <label htmlFor="desafio-meta-total" className="text-base font-semibold">
              {questTargetLabel} ({questUnit})
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label={`Diminuir a meta do desafio em ${formatChallengeValue(questTargetStep, questUnit)} ${questUnit}`}
                onClick={() => {
                  setQuestTargetCustom(
                    Math.max(questTargetStep, Math.round((questTarget - questTargetStep) * 10) / 10),
                  );
                  setFormError(null);
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--gold)]"
              >
                <Minus size={18} strokeWidth={3} aria-hidden />
              </button>
              <input
                id="desafio-meta-total"
                type="number"
                inputMode="decimal"
                min={questTargetStep}
                step={questTargetStep}
                value={questTarget || ""}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setQuestTargetCustom(
                    e.target.value.trim() === "" || !Number.isFinite(value) ? 0 : value,
                  );
                  setFormError(null);
                }}
                aria-label={`${questTargetLabel} do desafio, em ${questUnit}. Meta sugerida: ${formatChallengeValue(questSuggestedTarget, questUnit)} ${questUnit}`}
                className="w-24 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-center text-base font-extrabold outline-none focus:border-[var(--gold)]"
              />
              <button
                type="button"
                aria-label={`Aumentar a meta do desafio em ${formatChallengeValue(questTargetStep, questUnit)} ${questUnit}`}
                onClick={() => {
                  setQuestTargetCustom(Math.round((questTarget + questTargetStep) * 10) / 10);
                  setFormError(null);
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--gold)]"
              >
                <Plus size={18} strokeWidth={3} aria-hidden />
              </button>
              <span className="text-sm text-[var(--dim)]">
                {questTargetCustom === null
                  ? `meta sugerida: ${formatChallengeValue(questSuggestedTarget, questUnit)} ${questUnit}`
                  : questTarget === questSuggestedTarget
                    ? "igual à sugerida"
                    : `sugerida era ${formatChallengeValue(questSuggestedTarget, questUnit)} ${questUnit}`}
              </span>
            </div>
            {questTargetCustom !== null && questTarget !== questSuggestedTarget && (
              <button
                type="button"
                onClick={() => setQuestTargetCustom(null)}
                aria-label="Voltar para a meta sugerida do desafio"
                className="mt-1 rounded-full px-2 py-2 text-sm font-bold text-[var(--gold)]"
              >
                Voltar para a meta sugerida
              </button>
            )}

            {questPeriod !== "hoje" && questMetric !== "pontos" && (
              <>
                <p className="mt-3 text-base font-semibold">Regularidade</p>
                <div
                  className="mt-2 flex flex-wrap gap-1.5"
                  role="group"
                  aria-label="Regularidade do desafio: quantas vezes por semana"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((times) => (
                    <button
                      key={times}
                      type="button"
                      aria-pressed={questTimesPerWeek === times}
                      aria-label={
                        times === 0
                          ? "Regularidade: no seu ritmo, sem vezes fixas por semana"
                          : `Regularidade: ${regularityLabel(times)}`
                      }
                      onClick={() => {
                        setQuestTimesPerWeek(times);
                        setFormError(null);
                      }}
                      className={`rounded-full px-3 py-2 text-sm font-bold ${
                        questTimesPerWeek === times
                          ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                          : "bg-[var(--surface)] text-[var(--dim)]"
                      }`}
                    >
                      {times === 0 ? "No seu ritmo" : regularityLabel(times)}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label htmlFor="desafio-de-cada-vez" className="text-base font-semibold">
                    {questPerTimeLabel} ({questUnit})
                  </label>
                  <input
                    id="desafio-de-cada-vez"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={questTargetStep}
                    value={questPerTime}
                    onChange={(e) => {
                      setQuestPerTime(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="opcional"
                    aria-label={`${questPerTimeLabel}, em ${questUnit}. Opcional: com a regularidade, calcula a meta total`}
                    className="w-24 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-center text-base font-extrabold outline-none placeholder:text-sm placeholder:font-medium placeholder:text-[var(--dim)] focus:border-[var(--gold)]"
                  />
                </div>
                {questPlanTarget !== null && questOccurrences !== null && (
                  <p role="status" className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                    {formatChallengeValue(questPerTimeNumber, questUnit)} {questUnit} por vez,{" "}
                    {regularityLabel(questTimesPerWeek)}: são {questOccurrences}{" "}
                    {questOccurrences === 1 ? "vez" : "vezes"} no período,{" "}
                    <strong className="text-[var(--text)]">
                      {formatChallengeValue(questPlanTarget, questUnit)} {questUnit} no total
                    </strong>
                    .
                    {questPlanTarget !== questTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuestTargetCustom(questPlanTarget);
                          setFormError(null);
                        }}
                        aria-label={`Usar ${formatChallengeValue(questPlanTarget, questUnit)} ${questUnit} como meta total do desafio`}
                        className="ml-2 rounded-full bg-[var(--gold-fill)] px-3 py-2 text-sm font-extrabold text-[#2b1f02]"
                      >
                        Usar como meta
                      </button>
                    )}
                  </p>
                )}
                {questPerTime.trim() !== "" && questTimesPerWeek === 0 && (
                  <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                    Escolha também a regularidade para eu calcular a meta total do plano.
                  </p>
                )}
              </>
            )}
            {questPeriod === "hoje" && (
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Relâmpago é só hoje: vale a meta total aí em cima, sem regularidade.
              </p>
            )}
          </div>

          <p className="mt-4 text-base font-semibold">
            4 · Quem vai junto? <span className="font-normal text-[var(--dim)]">(opcional)</span>
          </p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Mesma meta para todos, cada um no seu ritmo. Sem chamar ninguém, é um desafio
            seu com você mesmo.
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Chamar amigos para o desafio">
            {state.friends.map((friend) => (
              <PeopleChip
                key={friend.id}
                active={questFriendIds.includes(friend.id)}
                ariaLabel={`${questFriendIds.includes(friend.id) ? "Tirar" : "Chamar"} ${friend.name} para o desafio`}
                onClick={() => {
                  setQuestFriendIds((ids) =>
                    ids.includes(friend.id)
                      ? ids.filter((id) => id !== friend.id)
                      : [...ids, friend.id],
                  );
                  setFormError(null);
                }}
              >
                <Avatar initials={friend.initials} color={friend.color} size={22} />
                {friend.name.split(" ")[0]}
                {friend.close ? <Star size={14} className="text-[var(--gold)]" aria-hidden /> : null}
              </PeopleChip>
            ))}
          </div>

          <p role="status" className="mt-4 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-sm leading-relaxed">
            <strong>
              {questPeriodLabel} de {questMetricLabel.toLowerCase()}:
            </strong>{" "}
            {formatChallengeValue(questTarget, questUnit)} {questUnit}
            {questPerTime.trim() !== "" && Number.isFinite(questPerTimeNumber) && questPerTimeNumber > 0
              ? ` (${formatChallengeValue(questPerTimeNumber, questUnit)} ${questUnit} por vez${questTimesPerWeek > 0 && questPeriod !== "hoje" ? `, ${regularityLabel(questTimesPerWeek)}` : ""})`
              : questTimesPerWeek > 0 && questPeriod !== "hoje"
                ? ` (${regularityLabel(questTimesPerWeek)})`
                : ""}
            {questPeriodDef ? `, ${questPeriodDef.hint}` : ""}
            {questFriendIds.length > 0
              ? `, com ${questFriendIds.length} ${questFriendIds.length === 1 ? "amigo" : "amigos"}`
              : ", sozinho"}
            . Cumprindo, +{questBonus} pontos na planta.
          </p>

          {formError && (
            <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{formError}</p>
          )}
          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full bg-[var(--surface-2)] px-5 py-3.5 text-base font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={createQuest}
              aria-label={`Começar desafio ${questPeriodLabel} de ${questMetricLabel}`}
              className="flex-1 rounded-full bg-[var(--gold-fill)] py-3.5 text-base font-extrabold text-[#2b1f02]"
            >
              Começar desafio
            </button>
          </div>
        </div>
      ) : (
      <div className="mt-4">
      <p className="text-base font-semibold">Nome do desafio</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Escolher o nome do desafio">
        {CHALLENGE_TITLE_IDEAS.map((idea) => (
          <PeopleChip
            key={idea}
            active={!addingTitle && titleIdea === idea}
            ariaLabel={`Nome do desafio: ${idea}`}
            onClick={() => {
              setAddingTitle(false);
              setTitleIdea(idea);
              setFormError(null);
            }}
          >
            {idea}
          </PeopleChip>
        ))}
        <PeopleChip
          active={addingTitle}
          ariaLabel="Adicionar um novo nome para o desafio"
          onClick={() => {
            setAddingTitle(true);
            setFormError(null);
          }}
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> Adicionar um novo
        </PeopleChip>
      </div>
      {addingTitle && (
        <>
          <label htmlFor="nome-desafio" className="mt-3 block text-base font-semibold">
            Seu nome para o desafio
          </label>
          <input
            id="nome-desafio"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            maxLength={50}
            placeholder="Ex.: Fevereiro sem faltar"
            autoComplete="off"
            className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
        </>
      )}

      <p className="mt-4 text-base font-semibold">Sua meta neste desafio</p>
      <p className="mt-0.5 text-sm text-[var(--dim)]">
        Vem de um hábito seu e anda junto com ele, ao vivo.
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Escolher sua meta no desafio">
        {state.habits.map((habit) => {
          const alreadyDone = habit.weekDone >= habit.weekTarget;
          const alreadyIn = habitsInChallenge.has(habit.id);
          const disabled = alreadyDone || alreadyIn;
          return (
            <PeopleChip
              key={habit.id}
              active={habitId === habit.id}
              ariaLabel={`Minha meta no desafio: ${habit.name}, ${habit.weekTarget}x na semana${alreadyDone ? ", já cumprida esta semana" : alreadyIn ? ", já está num desafio ativo" : `, ${habit.weekDone} de ${habit.weekTarget} feitos`}`}
              onClick={() => {
                if (disabled) return;
                setHabitId(habit.id);
                setHabitTimesPerWeek(null);
                setFormError(null);
              }}
            >
              <HabitIcon icon={habit.icon} size={16} /> {habit.name} · {habit.weekDone}/{habit.weekTarget}
              {alreadyDone ? " · cumprida" : alreadyIn ? " · já em desafio" : ""}
            </PeopleChip>
          );
        })}
      </div>

      {habitId !== null &&
        (() => {
          const habit = state.habits.find((h) => h.id === habitId);
          if (!habit) return null;
          const myTimes = Math.min(
            7,
            Math.max(habit.weekDone + 1, habitTimesPerWeek ?? habit.weekTarget),
          );
          return (
            <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3.5">
              <p className="text-base font-semibold">
                Sua regularidade neste desafio{" "}
                <span className="font-normal text-[var(--dim)]">(personalizável)</span>
              </p>
              <p className="mt-0.5 text-sm text-[var(--dim)]">
                Quantas vezes nesta semana você se compromete com {habit.name.toLowerCase()}?
                A meta do hábito é {habit.weekTarget}x — aqui pode ser outra, sem mudar o
                hábito. Já fez {habit.weekDone}.
              </p>
              <div
                className="mt-2 flex flex-wrap gap-1.5"
                role="group"
                aria-label={`Regularidade do desafio: quantas vezes nesta semana fazer ${habit.name}`}
              >
                {[1, 2, 3, 4, 5, 6, 7].map((times) => {
                  const tooLow = times <= habit.weekDone;
                  return (
                    <button
                      key={times}
                      type="button"
                      disabled={tooLow}
                      aria-pressed={myTimes === times}
                      aria-label={
                        tooLow
                          ? `${times}x na semana já foi alcançado: você já fez ${habit.weekDone}`
                          : `Regularidade: ${regularityLabel(times)}${times === habit.weekTarget ? ", a meta do hábito" : ""}`
                      }
                      onClick={() => {
                        setHabitTimesPerWeek(times);
                        setFormError(null);
                      }}
                      className={`rounded-full px-3 py-2 text-sm font-bold ${
                        myTimes === times
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : tooLow
                            ? "bg-[var(--surface)] text-[var(--dim)] opacity-45"
                            : "bg-[var(--surface)] text-[var(--dim)]"
                      }`}
                    >
                      {regularityLabel(times)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

      <p className="mt-4 text-base font-semibold">Quem vai junto?</p>
      <p className="mt-0.5 text-sm text-[var(--dim)]">
        Cada amigo entra com a meta dele. Se a semana já começou, a meta deles se ajusta aos
        dias que restam.
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Escolher amigos para o desafio">
        {state.friends.map((friend) => (
          <PeopleChip
            key={friend.id}
            active={friendIds.includes(friend.id)}
            ariaLabel={`${friendIds.includes(friend.id) ? "Tirar" : "Chamar"} ${friend.name} para o desafio`}
            onClick={() => {
              setFriendIds((ids) =>
                ids.includes(friend.id) ? ids.filter((id) => id !== friend.id) : [...ids, friend.id],
              );
              setFormError(null);
            }}
          >
            <Avatar initials={friend.initials} color={friend.color} size={22} />
            {friend.name.split(" ")[0]}
            {friend.close ? <Star size={14} className="text-[var(--gold)]" aria-hidden /> : null}
          </PeopleChip>
        ))}
      </div>

      {formError && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{formError}</p>
      )}
      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          onClick={() => setFormOpen(false)}
          className="rounded-full bg-[var(--surface-2)] px-5 py-3.5 text-base font-semibold"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={createChallenge}
          aria-label="Criar desafio com a meta e os amigos escolhidos"
          className="btn-primary flex-1 rounded-full py-3.5 text-base font-extrabold"
        >
          Criar desafio da semana
        </button>
      </div>
      </div>
      )}
    </div>
  )}
    </>
  );
}
