/* Área: atividades — resumos, evolução e gráfico. No aplicativo real: `activities` + integração Strava no servidor (OAuth e webhook), com a atividade manual continuando valendo menos que a com prova. */
import {
formatDurationSec,
formatDurationShort
} from "./formatacao";
import {
type ActivityRecord
} from "./atividades-tipos";
import {
activityEvolution,
activityIconKey,
activityTypesByUse,
type EvolutionGranularity,
type EvolutionMetric,
type EvolutionPoint
} from "./atividades-regras";
export {
activityDateShort,
activityDetail,
activityEvolution,
activityIconKey,
activitySummaries,
activityTypesByUse,
mondayKeyOf,
physicalActivityTypeForHabit,
type EvolutionGranularity,
type EvolutionMetric,
type EvolutionPoint
} from "./atividades-regras";
import {
ICONS
} from "./habitos-tipos";
import {
TrendingUp
} from "lucide-react";
import {
useState
} from "react";
import {
Bar,
BarChart,
CartesianGrid,
Cell,
LabelList,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis
} from "recharts";

/* ---------- diário e revisão do dia ---------- */


export function formatEvolutionValue(value: number, metric: EvolutionMetric): string {
  if (metric === "km")
    return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
  if (metric === "min") return `${value.toLocaleString("pt-BR")} min`;
  return `${value} ${value === 1 ? "sessão" : "sessões"}`;
}

/* Gráfico da evolução na área de Atividades: barras por semana ou por
   mês da atividade principal da pessoa (Strava + manual), com troca de
   tipo quando ela registra mais de um e detalhe ao tocar na barra. */
export function ActivityEvolutionChart({
  activities,
  simDate,
}: {
  activities: ActivityRecord[];
  simDate: string;
}) {
  const [granularity, setGranularity] = useState<EvolutionGranularity>("semanas");
  const [pickedType, setPickedType] = useState<string | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);

  const types = activityTypesByUse(activities.filter((a) => a.date <= simDate));
  const mainType = types[0] ?? null;
  const type =
    pickedType && types.some((t) => t.toLowerCase() === pickedType.toLowerCase())
      ? pickedType
      : mainType;

  if (!type) {
    return (
      <section
        aria-label="Evolução da sua atividade"
        className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      >
        <h2
          className="flex items-center gap-2 text-lg font-extrabold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <TrendingUp size={20} className="text-[var(--accent)]" aria-hidden />
          Sua evolução
        </h2>
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
          Registre sua primeira atividade — manual ou pelo Strava — e aqui aparece o gráfico da
          evolução dela, semana a semana.
        </p>
      </section>
    );
  }

  const { metric, points } = activityEvolution(activities, simDate, type, granularity);
  const picked =
    points.find((p) => p.key === pickedKey) ?? points[points.length - 1] ?? null;
  const totalValue = points.reduce((sum, p) => sum + p.value, 0);
  const totalSessions = points.reduce((sum, p) => sum + p.count, 0);
  const best = points.reduce<EvolutionPoint | null>(
    (acc, p) => (acc === null || p.value > acc.value ? p : acc),
    null,
  );
  const metricLabel =
    metric === "km" ? "Distância (km)" : metric === "min" ? "Tempo (min)" : "Sessões";
  const periodWord = granularity === "semanas" ? "semana" : "mês";
  const Icon = ICONS[activityIconKey(type)];
  const compactValue = (value: number) =>
    metric === "km"
      ? value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : value.toLocaleString("pt-BR");

  return (
    <section
      aria-label={`Evolução de ${type}`}
      className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
    >
      <div>
        <div className="min-w-0">
          <h2
            className="flex items-center gap-2 text-lg font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Icon size={20} className="shrink-0 text-[var(--accent)]" aria-hidden />
            Evolução de {type}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {metricLabel} por {periodWord}
            {type === mainType ? " · sua atividade principal" : ""}
          </p>
        </div>
        <div
          role="group"
          aria-label="Ver evolução por semanas ou por meses"
          className="mt-3 grid grid-cols-2 rounded-full bg-[var(--surface-2)] p-1"
        >
          {(
            [
              { key: "semanas", label: "Semanas" },
              { key: "meses", label: "Meses" },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={granularity === option.key}
              aria-label={`Ver evolução por ${option.label.toLowerCase()}`}
              onClick={() => {
                setGranularity(option.key);
                setPickedKey(null);
              }}
              className={`h-10 min-h-10 rounded-full px-3.5 text-sm font-bold ${
                granularity === option.key
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "text-[var(--dim)]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* troca de atividade só quando a pessoa registra mais de uma */}
      {types.length > 1 && (
        <div
          role="group"
          aria-label="Escolher atividade do gráfico"
          className="mt-3 flex flex-wrap gap-2"
        >
          {types.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === type}
              aria-label={`Ver evolução de ${t}${t === mainType ? ", sua atividade principal" : ""}`}
              onClick={() => {
                setPickedType(t);
                setPickedKey(null);
              }}
              className={`h-9 min-h-9 rounded-full px-3.5 text-sm font-semibold ${
                t === type
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--surface-2)] text-[var(--dim)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div
        className="mt-2 cursor-pointer"
        role="img"
        aria-label={`Gráfico de barras com ${metricLabel.toLowerCase()} de ${type} por ${periodWord}: ${points
          .map(
            (p) =>
              `${p.fullLabel}${p.current ? " (em andamento)" : ""}, ${formatEvolutionValue(p.value, metric)}`,
          )
          .join("; ")}. Toque numa barra para ver o detalhe.`}
      >
        <ResponsiveContainer width="100%" height={205}>
          <BarChart
            data={points}
            margin={{ top: 24, right: 8, bottom: 0, left: 0 }}
            onClick={(chart) => {
              const payload = (
                chart as { activePayload?: { payload?: { key?: string } }[] } | null
              )?.activePayload;
              const key = payload?.[0]?.payload?.key;
              if (key) setPickedKey(key);
            }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--dim)", fontSize: "var(--text-xs)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              domain={[0, (dataMax: number) => Math.max(1, Math.ceil(dataMax * 1.2))]}
              width={38}
              tick={{ fill: "var(--dim)", fontSize: "var(--text-xs)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => compactValue(value)}
            />
            <Tooltip
              cursor={{ fill: "var(--surface-2)", opacity: 0.55 }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const point = payload[0]?.payload as EvolutionPoint | undefined;
                if (!point) return null;
                return (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 shadow-lg">
                    <p className="text-sm font-bold">
                      {point.fullLabel}
                      {point.current ? " (em andamento)" : ""}
                    </p>
                    <p className="mt-0.5 text-sm">
                      {formatEvolutionValue(point.value, metric)}
                      {point.count > 0
                        ? ` · ${point.count} ${point.count === 1 ? "atividade" : "atividades"}`
                        : " · nenhuma atividade"}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="value" name={metricLabel} radius={[8, 8, 0, 0]} maxBarSize={46} isAnimationActive={false}>
              {points.map((point) => (
                <Cell
                  key={point.key}
                  fill={point.current ? "#ffc21c" : "#00dc82"}
                  fillOpacity={picked === null || picked.key === point.key ? 1 : 0.55}
                />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                formatter={(value: number) => compactValue(value)}
                style={{ fill: "var(--text)", fontSize: "var(--text-xs)", fontWeight: 700 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[var(--dim)]">
        <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-[var(--gold-fill)]" />
        {granularity === "semanas" ? "Semana atual" : "Mês atual"}, ainda em andamento · toque
        numa barra para ver o detalhe
      </p>

      {picked && (
        <p role="status" className="mt-2 text-sm leading-relaxed">
          <strong>
            {picked.fullLabel}
            {picked.current ? " (em andamento)" : ""}:
          </strong>{" "}
          {formatEvolutionValue(picked.value, metric)}
          {picked.count > 0
            ? ` em ${picked.count} ${picked.count === 1 ? "atividade" : "atividades"}`
            : ", nenhuma atividade registrada"}
          {metric === "km" && picked.durationSec > 0
            ? ` · ${formatDurationShort(picked.durationSec)}`
            : ""}
          {picked.distanceKm > 0 && picked.durationSec > 0
            ? ` · ritmo médio ${formatDurationSec(picked.durationSec / picked.distanceKm)} /km`
            : ""}
        </p>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2.5" aria-label="Resumo do gráfico">
        <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
          <p className="text-xs font-medium text-[var(--dim)]">
            Total · {points.length} {points.length === 1 ? periodWord : `${periodWord === "semana" ? "semanas" : "meses"}`}
          </p>
          <p className="mt-0.5 text-lg font-bold leading-tight text-[var(--accent)]">
            {formatEvolutionValue(Math.round(totalValue * 100) / 100, metric)}
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
          <p className="text-xs font-medium text-[var(--dim)]">
            Melhor {periodWord}
            {best ? ` · ${best.label}` : ""}
          </p>
          <p className="mt-0.5 text-lg font-bold leading-tight text-[var(--accent)]">
            {best ? formatEvolutionValue(best.value, metric) : "—"}
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
          <p className="text-xs font-medium text-[var(--dim)]">Atividades</p>
          <p className="mt-0.5 text-lg font-bold leading-tight text-[var(--accent)]">
            {totalSessions}
          </p>
        </div>
      </div>
    </section>
  );
}

/* recorrências mensais das Finanças: ao virar o dia/mês na simulação,
   gera as ocorrências vencidas no caminho — uma por mês, sem duplicar
   lançamento manual do mesmo mês nem ocorrência já gerada */
