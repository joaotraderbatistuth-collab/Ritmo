/* Ferramentas → Revisão do dia — no topo, a frase de
   reflexão ligada ao dia anterior (saiu do card inicial da
   Hoje em 20/12/2026; regras em areas/frase-revisao.ts, autor
   sempre citado) e a tela única (três níveis +
   quatro campos de texto opcionais: vale repetir, não
   repetir, o que devo fazer para amanhã e anotações gerais,
   sem entrevista) e, embaixo,
   o histórico por dia em dois modos: curtinho (só os números,
   com setinha para detalhar) e detalhado (comentários à
   mostra). Regras em areas/revisao-regras.ts.
   Foco do dia ligado aqui (20/12/2026, sugestão aprovada pelo
   Maurício): logo abaixo do dia do registro, a Revisão mostra
   se o foco daquele dia foi cumprido; cumprido hoje, oferece
   compartilhar a vitória no Juntos pelo fluxo existente
   (editar antes de publicar, nunca direto); não cumprido
   hoje, pergunta se mantém como foco de amanhã. Dia passado
   só mostra o resultado, sem ação. Nada muda na Hoje. */
import {
challengeNote
} from "./desafios-regras";
import {
type SimState
} from "./estado";
import {
LabelChips,
LabelEditor
} from "./etiquetas";
import {
BackPill,
TabHero
} from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import {
TUTORIAL_REVISAO
} from "./tutoriais";
import {
dailyFocusReview,
keepDailyFocusForNextDay
} from "./foco-do-dia-regras";
import {
preserveScrollDuring
} from "./rolagem";
import {
reviewReflection
} from "./frase-revisao";
import {
ArrowLeft,
Check,
ChevronDown,
ChevronRight,
Crosshair,
Heart,
ListChecks,
Moon, Quote, Smile,
Trash2,
Zap,
type LucideIcon
} from "lucide-react";
import {
POINTS
} from "./moedas";
import {
useEffect,
useState
} from "react";
import {
revealCreateForm
} from "./atalhos-criacao";
import {
BlocosOrdenaveis,
sanitizeToolBlockOrder
} from "./blocos-ordenaveis";
import {
CartesianGrid,
Line,
LineChart,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis
} from "recharts";
import {
applyGain,
bumpMission
} from "./recompensas";
import {
blankReview,
REVIEW_PLANNED_LABEL,
REVIEW_PLANNED_SHORT,
reviewDateLabel,
type ReviewDraft,
type ReviewEntry
} from "./revisao-regras";

/* ---------- aba Ferramentas ---------- */

export function BackHeader({ title, hint, onBack }: { title: string; hint?: string; onBack: () => void }) {
  return (
    <div>
      <button type="button" onClick={onBack} aria-label="Voltar" className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]">
        <ArrowLeft size={18} aria-hidden /> Voltar
      </button>
      <h1 className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>{title}</h1>
      {hint && <p className="mt-1 text-base text-[var(--dim)]">{hint}</p>}
    </div>
  );
}

/* ---------- Ferramentas → Revisão do dia ---------- */

export function ReviewScale({
  label,
  icon: Icon,
  color,
  lowLabel,
  highLabel,
  value,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  color: string;
  lowLabel: string;
  highLabel: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="flex items-center gap-2 text-base font-semibold">
        <Icon size={18} style={{ color }} aria-hidden /> {label}
      </p>
      <div className="mt-2.5 grid grid-cols-5 gap-2" role="group" aria-label={`${label}, de 1 a 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            aria-label={`${label}: ${n} de 5`}
            onClick={() => onChange(n)}
            className={`h-12 rounded-2xl text-lg font-bold transition-colors ${
              value === n ? "text-[#06130d]" : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
            style={value === n ? { background: color } : undefined}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="mt-1.5 flex justify-between text-xs text-[var(--dim)]" aria-hidden>
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </p>
    </div>
  );
}

/* Dashboardzinha do diário: um gráfico só, com as três escalas
   sobrepostas ao longo dos dias, cada uma na sua cor do app original. */
export const REVIEW_SERIES = [
  { key: "energy", label: "Energia", short: "Energia", color: "#ff9f1c", icon: Zap },
  { key: "mood", label: "Humor", short: "Humor", color: "#00dc82", icon: Smile },
  { key: "planned", label: REVIEW_PLANNED_LABEL, short: REVIEW_PLANNED_SHORT, color: "#7c6cff", icon: ListChecks },
] as const;

export function ReviewDashboard({ reviews, simDate }: { reviews: ReviewEntry[]; simDate: string }) {
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  // últimos 14 registros, do mais antigo para o mais recente
  const entries = [...reviews].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  const picked = entries.find((r) => r.date === pickedDate) ?? entries[entries.length - 1] ?? null;

  const data = entries.map((r) => {
    const d = new Date(`${r.date}T00:00:00`);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      date: r.date,
      label: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`,
      energy: r.energy,
      mood: r.mood,
      planned: r.planned,
    };
  });

  const average = (key: "energy" | "mood" | "planned") =>
    entries.length === 0
      ? null
      : entries.reduce((sum, r) => sum + r[key], 0) / entries.length;
  const formatAverage = (v: number | null) =>
    v === null ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <section
      aria-label="Variação de energia, humor e consegui fazer o que planejei nos últimos dias"
      className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Variação recente
        </h2>
        {entries.length > 0 && (
          <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm font-medium text-[var(--dim)]">
            {entries.length === 14 ? "últimos 14 registros" : `${entries.length} ${entries.length === 1 ? "registro" : "registros"}`}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="mt-2 text-base text-[var(--dim)]">
          Ainda sem registros para o gráfico. Faça a revisão de hoje aqui embaixo e as linhas de energia, humor e
          planejado começam a aparecer.
        </p>
      ) : (
        <>
          {/* legenda das três cores */}
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Legenda do gráfico">
            {REVIEW_SERIES.map((s) => (
              <span key={s.key} className="flex items-center gap-1.5 text-sm font-medium">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.short}
              </span>
            ))}
          </div>

          <div className="mt-2 cursor-pointer" role="img" aria-label={`Gráfico de linhas com energia, humor e consegui fazer o que planejei de ${entries.length} ${entries.length === 1 ? "dia" : "dias"}, escala de 1 a 5. Toque num ponto para ver o dia e os valores.`}>
            <ResponsiveContainer width="100%" height={190}>
              <LineChart
                data={data}
                margin={{ top: 10, right: 14, bottom: 0, left: 0 }}
                onClick={(chart) => {
                  const payload = (chart as { activePayload?: { payload?: { date?: string } }[] } | null)
                    ?.activePayload;
                  const date = payload?.[0]?.payload?.date;
                  if (date) setPickedDate(date);
                }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--dim)", fontSize: "var(--text-xs)" }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  width={22}
                  tick={{ fill: "var(--dim)", fontSize: "var(--text-xs)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const point = payload[0]?.payload as { date: string } | undefined;
                    if (!point) return null;
                    return (
                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5 shadow-lg">
                        <p className="text-sm font-bold">{reviewDateLabel(point.date, simDate)}</p>
                        <div className="mt-1 space-y-0.5">
                          {REVIEW_SERIES.map((s) => {
                            const item = payload.find((p) => p.dataKey === s.key);
                            return (
                              <p key={s.key} className="flex items-center gap-1.5 text-sm">
                                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
                                {s.label}: <strong>{item?.value ?? "—"}/5</strong>
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }}
                />
                {REVIEW_SERIES.map((s) => (
                  <Line
                    key={s.key}
                    type="linear"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "var(--surface)", stroke: s.color, strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: s.color, stroke: "var(--surface)", strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* dia tocado no gráfico */}
          {picked && (
            <p role="status" className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <strong>{reviewDateLabel(picked.date, simDate)}</strong>
              {REVIEW_SERIES.map((s) => (
                <span key={s.key} className="flex items-center gap-1" style={{ color: s.color }}>
                  <s.icon size={14} aria-hidden /> {picked[s.key]}/5
                </span>
              ))}
              <span className="text-[var(--dim)]">toque num ponto para ver outro dia</span>
            </p>
          )}

          {/* médias do período */}
          <div className="mt-3 grid grid-cols-3 gap-2.5" aria-label="Médias do período">
            {REVIEW_SERIES.map((s) => (
              <div key={s.key} className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
                <p className="flex items-center justify-center gap-1 text-xs font-medium text-[var(--dim)]">
                  <s.icon size={14} style={{ color: s.color }} aria-hidden />
                  {s.short}
                </p>
                <p className="mt-0.5 text-xl font-bold leading-none" style={{ color: s.color }}>
                  {formatAverage(average(s.key))}
                  <span className="text-sm font-medium text-[var(--dim)]">/5</span>
                </p>
                <p className="mt-1 text-xs text-[var(--dim)]">média</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* Campo de texto livre da revisão: todos opcionais, o que
   escrever fica no histórico daquele dia, aqui embaixo. */
function ReviewTextField({
  id,
  label,
  hint,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-semibold leading-snug">
        {label} <span className="font-normal text-[var(--dim)]">(opcional)</span>
      </label>
      <p className="mt-1 text-sm leading-snug text-[var(--dim)]">{hint}</p>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
      />
    </div>
  );
}

/* Registro antigo, da época da entrevista: o campo "vale a pena
   repetir" junta o que estava separado (workedWell/madeEasier),
   sem perder texto ao editar o dia. */
const LEGACY_REPEAT_CHOICES = ["Sim, vale repetir", "Em parte", "Não vale repetir"];

export function reviewWorthRepeating(r: ReviewEntry): string {
  if (r.worthRepeating?.trim()) return r.worthRepeating.trim();
  return [
    LEGACY_REPEAT_CHOICES.includes(r.workedWell.trim()) ? "" : r.workedWell.trim(),
    r.madeEasier.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}

function draftFromEntry(entry: ReviewEntry): ReviewDraft {
  return { ...entry, worthRepeating: reviewWorthRepeating(entry) };
}

/* Revisão do dia em tela só (decisão de 19/12/2026; campo
   para amanhã e anotações gerais em 20/12/2026): marcar os
   três níveis e, se quiser, escrever nos quatro campos — sem
   entrevista de perguntas. Embaixo, o histórico por dia em
   dois modos: curtinho, só com os números marcados e setinha
   para detalhar, e detalhado, já mostrando os comentários. */
/* Foco do dia dentro da Revisão: cumprido ou não, com a
   saída certa para cada caso — compartilhar a vitória no
   Juntos (editando antes, nunca publicando direto) ou manter
   como foco de amanhã. Só hoje tem ação; dia passado é só
   leitura do que aconteceu. */
function DailyFocusReviewSection({
  state,
  setState,
  selectedDate,
  isToday,
  onShareDailyFocus,
  onOpenDailyFocus,
  onNotice,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  selectedDate: string;
  isToday: boolean;
  onShareDailyFocus: () => void;
  onOpenDailyFocus: () => void;
  onNotice: (text: string) => void;
}) {
  const review = dailyFocusReview(state, state.dailyFocuses, selectedDate);
  const dayWord = isToday ? "de hoje" : "desse dia";
  return (
    <section
      aria-label={`Foco do dia ${dayWord} na Revisão`}
      className="mt-4 rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] px-4 py-4"
    >
      <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        <Crosshair size={18} className="text-[var(--gold)]" aria-hidden />
        Foco do dia
      </h2>
      {review.status === "sem-foco" || !review.resolved ? (
        <>
          <p className="mt-1.5 text-base text-[var(--dim)]">
            {isToday
              ? "Nenhum foco escolhido para hoje — e tudo bem: nem todo dia precisa ter um."
              : "Nesse dia não havia foco do dia escolhido."}
          </p>
          {isToday && (
            <button
              type="button"
              onClick={onOpenDailyFocus}
              aria-label="Escolher o foco do dia: abrir a ferramenta Foco do dia para ligar uma tarefa ou hábito pendente"
              className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--gold-soft)] px-4 text-sm font-bold text-[var(--gold)]"
            >
              <Crosshair size={16} aria-hidden /> Escolher o foco de hoje
            </button>
          )}
        </>
      ) : review.status === "cumprido" ? (
        <>
          <p className="mt-1.5 text-base leading-snug">
            <span className="font-bold text-[var(--green)]">Cumprido:</span>{" "}
            “{review.resolved.title}” ({review.resolved.kindLabel.toLowerCase()} ligada).
            {isToday ? " Era a uma coisa importante de hoje — e ela foi feita." : ""}
          </p>
          {isToday && (
            <button
              type="button"
              onClick={onShareDailyFocus}
              aria-label={`Compartilhar a vitória do foco do dia, ${review.resolved.title}, no Juntos: abre o editar da conquista já preenchido, para revisar antes de publicar`}
              className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--green-soft)] px-4 text-sm font-bold text-[var(--green)]"
            >
              <Heart size={16} aria-hidden /> Compartilhar a vitória no Juntos
            </button>
          )}
          {isToday && (
            <p className="mt-2 text-sm text-[var(--dim)]">
              Abre o editar da conquista já preenchido — você revisa, põe foto se
              quiser, e só publica quando confirmar.
            </p>
          )}
        </>
      ) : (
        <>
          <p className="mt-1.5 text-base leading-snug">
            <span className="font-bold text-[var(--gold)]">Não cumprido:</span>{" "}
            “{review.resolved.title}” ({review.resolved.kindLabel.toLowerCase()} ligada)
            {isToday ? " ainda está pendente." : " ficou pendente nesse dia."}
          </p>
          {isToday && review.tomorrowIsSame && (
            <p role="status" className="mt-3 flex items-center gap-1.5 text-base font-semibold text-[var(--green)]">
              <Check size={18} strokeWidth={3} aria-hidden />
              Já está mantido como foco de amanhã.
            </p>
          )}
          {isToday && review.canKeepTomorrow && (
            <>
              <p className="mt-2 text-base text-[var(--dim)]">
                Quer manter como foco de amanhã?
                {review.tomorrow
                  ? ` Amanhã já tem “${review.tomorrow.title}” — manter substitui esse foco.`
                  : ""}
              </p>
              <button
                type="button"
                aria-label={
                  review.tomorrow
                    ? `Manter ${review.resolved.title} como foco de amanhã, substituindo ${review.tomorrow.title}`
                    : `Manter ${review.resolved.title} como foco de amanhã`
                }
                onClick={(event) =>
                  preserveScrollDuring(() => {
                    setState({
                      ...state,
                      dailyFocuses: keepDailyFocusForNextDay(
                        state,
                        state.dailyFocuses,
                        selectedDate,
                      ),
                    });
                    onNotice(
                      `“${review.resolved?.title}” mantido como foco de amanhã. Amanhã ele aparece dentro do card inicial da Hoje.`,
                    );
                  }, event.currentTarget)
                }
                className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--gold-fill)] px-4 text-sm font-bold text-[#2b1f02]"
              >
                <Crosshair size={16} aria-hidden /> Manter como foco de amanhã
              </button>
            </>
          )}
          {isToday && !review.canKeepTomorrow && !review.tomorrowIsSame && (
            <p className="mt-2 text-sm text-[var(--dim)]">
              {review.resolved.exists
                ? "Esse foco antigo era uma meta; amanhã escolha uma tarefa ou hábito pendente como foco."
                : "O item ligado foi excluído depois da escolha, então não dá para manter para amanhã."}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function DiarioRevisao({
  state,
  setState,
  onBack,
  onShareDailyFocus,
  onOpenDailyFocus,
  focusRegisterNonce,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  /* sinal de "registrar" (lembrete, botão +, Fazer revisão):
     cai direto na parte de registrar, sem ir para cima —
     abrir a Revisão pelo menu de Ferramentas abre do topo,
     na explicação e na frase */
  focusRegisterNonce?: number;
  /* cumprido: abre o editar da conquista no Juntos, nunca publica direto */
  onShareDailyFocus: () => void;
  onOpenDailyFocus: () => void;
}) {
  const today = state.simDate;
  const [selectedDate, setSelectedDate] = useState(today);
  const [draft, setDraft] = useState<ReviewDraft>(() => {
    const existing = state.reviews.find((r) => r.date === today);
    return existing ? draftFromEntry(existing) : blankReview(today);
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  /* histórico: curtinho (só números + setinha) ou detalhado
     (comentários à mostra); no curtinho, a setinha abre o dia */
  const [historyMode, setHistoryMode] = useState<"curtinho" | "detalhado">("curtinho");
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (focusRegisterNonce) revealCreateForm("registrar-revisao");
  }, [focusRegisterNonce]);

  const existing = state.reviews.find((r) => r.date === selectedDate) ?? null;
  const isToday = selectedDate === today;
  const history = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date));

  function loadDate(date: string, scrollToForm = false) {
    if (!date) return;
    const entry = state.reviews.find((r) => r.date === date);
    setSelectedDate(date);
    setDraft(entry ? draftFromEntry(entry) : blankReview(date));
    setNotice(null);
    setConfirmDelete(false);
    if (scrollToForm) {
      /* clicou em registrar/editar, cai direto na parte de
         registrar — sem ir para cima (regra geral, 20/12/2026) */
      revealCreateForm("registrar-revisao");
    }
  }

  function save() {
    const entry: ReviewEntry = {
      ...draft,
      date: selectedDate,
      worthRepeating: (draft.worthRepeating ?? "").trim(),
      /* os campos separados da entrevista antiga foram juntados
         no campo novo ao editar; não ficam duplicados */
      madeEasier: "",
      workedWell: "",
      dontRepeat: draft.dontRepeat.trim(),
      notes: draft.notes.trim(),
      nextStep: draft.nextStep.trim(),
      id: existing?.id ?? `rev-${selectedDate}`,
      updatedAt: new Date().toISOString(),
    };
    setDraft(draftFromEntry(entry));
    const reviewKey = `review:${selectedDate}`;
    const earnsPoints =
      isToday && !existing && !state.habitAwarded.includes(reviewKey);
    const base: SimState = {
      ...state,
      reviews: [entry, ...state.reviews.filter((r) => r.date !== selectedDate)].sort((a, b) =>
        b.date.localeCompare(a.date),
      ),
      // só registro novo conta para a missão da semana; editar não conta de novo
      missions: existing ? state.missions : bumpMission(state, "review"),
      habitAwarded: earnsPoints
        ? [...state.habitAwarded, reviewKey]
        : state.habitAwarded,
    };
    setState(earnsPoints ? applyGain(base, POINTS.review) : base);
    setNotice(
      `Registro de ${reviewDateLabel(selectedDate, state.simDate).toLowerCase()} salvo no histórico aqui embaixo${earnsPoints ? ` (+${POINTS.review} pontos)` : ""}. Você pode editar a qualquer momento${challengeNote(base, ["revisoes"])}`,
    );
    setConfirmDelete(false);
  }

  function remove() {
    setState({ ...state, reviews: state.reviews.filter((r) => r.date !== selectedDate) });
    setDraft(blankReview(selectedDate));
    setConfirmDelete(false);
    setNotice(`Registro de ${reviewDateLabel(selectedDate, state.simDate).toLowerCase()} excluído.`);
  }

  function toggleExpanded(date: string) {
    setExpandedDates((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    <main className="anim-rise pt-3">
      <BackPill onBack={onBack} />
      <div className="mt-3">
        {/* explicação simples, sem misturar detalhes
            (20/12/2026, depois): só o que é a Revisão, o que
            marcar em cada item — cada palavra na cor dela, com
            um exemplozinho — e os campos opcionais. Embaixo vem
            a frase/reflexão e depois o restante da tela; o
            resto dos detalhes mora no Saiba mais */}
        <TabHero
          why={POR_QUE_FAZER.revisao}
          tutorial={TUTORIAL_REVISAO}
          icon={Moon}
          leftIcon={Smile}
          title="Revisão do dia"
          subtitle={
            <span className="block text-left">
              <span className="block">
                A Revisão do dia é fechar o dia em poucos toques: você
                marca como foi hoje e, se quiser, anota o que importa
                lembrar.
              </span>
              <span className="mt-2.5 block">
                <strong style={{ color: "#ff9f1c" }}>Energia</strong> —
                quanta energia você teve hoje, de 1 a 5. Ex.: dormiu mal
                e passou o dia cansado → 2.
              </span>
              <span className="mt-1.5 block">
                <strong style={{ color: "#00dc82" }}>Humor</strong> — como
                você se sentiu hoje, de 1 a 5. Ex.: dia leve, rindo em
                família → 5.
              </span>
              <span className="mt-1.5 block">
                <strong style={{ color: "#7c6cff" }}>
                  Consegui fazer o que planejei hoje
                </strong>{" "}
                — quanto do que você planejou saiu do papel, de 1 a 5.
                Ex.: fez o treino, mas a tarefa principal ficou para
                amanhã → 3.
              </span>
              <span className="mt-2.5 block">
                Os campos de texto são todos{" "}
                <strong className="text-[var(--text)]">opcionais</strong>:
                o que vale repetir, o que não repetir e o que devo fazer
                para amanhã. Nas{" "}
                <strong className="text-[var(--text)]">
                  Anotações gerais
                </strong>
                , você descreve o dia do seu jeito, se quiser — também
                opcional. Sem escrever nada, a revisão já vale.
              </span>
            </span>
          }
        >
        </TabHero>
      </div>

      {/* blocos ordenáveis da Revisão (20/12/2026, depois):
          frase, registrar e gráfico/histórico trocam de lugar
          com a ordem salva — gráfico no início ou frase embaixo,
          do jeito da pessoa; a explicação de cima é fixa, e
          registrar cai direto no formulário, onde ele estiver */}
      <BlocosOrdenaveis
        toolLabel="Revisão do dia"
        order={sanitizeToolBlockOrder(state.settings.toolBlockOrder, "revisao", ["frase", "registrar", "historico"])}
        onOrderChange={(next) =>
          setState({
            ...state,
            settings: {
              ...state.settings,
              toolBlockOrder: { ...state.settings.toolBlockOrder, revisao: next },
            },
          })
        }
        blocks={[
          {
            id: "frase",
            label: "Frase de reflexão",
            node: (
              <>
        {/* frase/reflexão ligada ao dia anterior (20/12/2026):
            saiu do card inicial da Hoje e mora aqui, escolhida
            pelo que ficou registrado — revisão anterior, foco
            daquele dia e hábitos —, com autor citado e a ponte
            dizendo por que ela veio */}
        {(() => {
          const reflection = reviewReflection(state, selectedDate, today);
          return (
            <section
              aria-label={`${reflection.heading}: “${reflection.quote}”, de ${reflection.author}. ${reflection.bridge}`}
              className="mt-4 rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] px-4 py-4"
            >
              <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                <Quote size={18} className="shrink-0 text-[var(--gold)]" aria-hidden />
                {reflection.heading}
              </h2>
              <blockquote className="mt-2 text-base italic leading-snug">
                “{reflection.quote}”{" "}
                <span className="whitespace-nowrap font-semibold not-italic text-[var(--dim)]">
                  — {reflection.author}
                </span>
              </blockquote>
              <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
                {reflection.bridge}
              </p>
            </section>
          );
        })()}
              </>
            ),
          },
          {
            id: "registrar",
            label: "Registrar o dia",
            node: (
              <>
        {/* dia do registro */}
        <div className="mt-4 flex items-center gap-3">
          <label htmlFor="revisao-data" className="text-base font-medium">
            Dia do registro
          </label>
          <input
            id="revisao-data"
            type="date"
            aria-label="Dia do registro"
            value={selectedDate}
            max={today}
            onChange={(e) => loadDate(e.target.value)}
            className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none focus:border-[var(--accent)]"
          />
          <span
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
              existing ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
          >
            {existing ? "Já registrado" : "Novo"}
          </span>
        </div>
        {!isToday && (
          <button
            type="button"
            onClick={() => loadDate(today)}
            className="mt-2 min-h-11 px-1 text-sm font-medium text-[var(--accent)] underline underline-offset-4"
          >
            Voltar para a revisão de hoje
          </button>
        )}

        {notice && (
          <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
            <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
            <p className="min-w-0 flex-1 text-base leading-snug">{notice}</p>
          </div>
        )}

        <DailyFocusReviewSection
          state={state}
          setState={setState}
          selectedDate={selectedDate}
          isToday={isToday}
          onShareDailyFocus={onShareDailyFocus}
          onOpenDailyFocus={onOpenDailyFocus}
          onNotice={setNotice}
        />

        <section
          id="registrar-revisao"
          aria-label="Revisão do dia: níveis e campos de texto"
          className="mt-4 scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5"
        >
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Como foi {isToday ? "hoje" : "esse dia"}?
          </h2>
          <div className="mt-4 space-y-6">
            <ReviewScale
              label="Nível de Energia"
              icon={Zap}
              color="#ff9f1c"
              lowLabel="sem energia"
              highLabel="cheio de energia"
              value={draft.energy}
              onChange={(v) => setDraft({ ...draft, energy: v })}
            />
            <ReviewScale
              label="Humor / Ânimo"
              icon={Smile}
              color="#00dc82"
              lowLabel="para baixo"
              highLabel="muito bem"
              value={draft.mood}
              onChange={(v) => setDraft({ ...draft, mood: v })}
            />
            <ReviewScale
              label={REVIEW_PLANNED_LABEL}
              icon={ListChecks}
              color="#7c6cff"
              lowLabel="quase nada do que planejei"
              highLabel="tudo o que planejei"
              value={draft.planned}
              onChange={(v) => setDraft({ ...draft, planned: v })}
            />
          </div>

          <div className="mt-7 space-y-6">
            <ReviewTextField
              id="revisao-vale-repetir"
              label="O que fiz hoje que vale a pena repetir e torna as outras coisas mais fáceis"
              hint="Aquilo que, repetindo, deixa o resto do dia mais leve."
              placeholder="Ex.: treinar cedo e deixar a roupa separada na noite anterior…"
              value={draft.worthRepeating ?? ""}
              onChange={(v) => setDraft({ ...draft, worthRepeating: v })}
            />
            <ReviewTextField
              id="revisao-nao-repetir"
              label="O que fiz hoje que não devo repetir"
              hint="O que atrapalhou e você quer evitar amanhã."
              placeholder="Ex.: abrir o celular logo ao acordar e perder a manhã…"
              value={draft.dontRepeat}
              onChange={(v) => setDraft({ ...draft, dontRepeat: v })}
            />
            <ReviewTextField
              id="revisao-para-amanha"
              label="O que devo fazer para amanhã"
              hint="O próximo passo de amanhã, do seu jeito. Ele aparece no bloco Próximo passo da Hoje e pode virar tarefa num toque."
              placeholder="Ex.: separar a roupa do treino e começar pela tarefa mais importante…"
              value={draft.nextStep}
              onChange={(v) => setDraft({ ...draft, nextStep: v })}
            />
            <ReviewTextField
              id="revisao-anotacoes-gerais"
              label="Anotações gerais"
              hint="Descreva o que você entender importante registrar do dia, do seu jeito — fica no histórico aqui embaixo."
              placeholder="Ex.: dia corrido, mas fechei o essencial e jantei tranquilo em família…"
              value={draft.notes}
              onChange={(v) => setDraft({ ...draft, notes: v })}
            />
          </div>

          <p className="mt-6 text-base font-semibold">
            Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
          </p>
          <div className="mt-2">
            <LabelEditor
              allLabels={state.labels}
              selected={draft.labels ?? []}
              itemLabel={`o registro de ${reviewDateLabel(selectedDate, state.simDate).toLowerCase()}`}
              onChange={(selected, allLabels) => {
                setDraft({ ...draft, labels: selected });
                if (allLabels !== state.labels) setState({ ...state, labels: allLabels });
              }}
            />
          </div>

          <button
            type="button"
            onClick={save}
            aria-label={`${existing ? "Salvar alterações do" : "Salvar"} registro de ${reviewDateLabel(selectedDate, state.simDate).toLowerCase()}`}
            className="btn-primary mt-6 w-full rounded-full py-4 text-lg font-bold"
          >
            {existing ? "Salvar alterações" : "Salvar registro"}
          </button>
        </section>

        {/* excluir o registro aberto */}
        {existing &&
          (confirmDelete ? (
            <div className="mt-4 flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-4" role="alert">
              <p className="min-w-0 flex-1 text-base">
                Excluir o registro de {reviewDateLabel(selectedDate, state.simDate).toLowerCase()}?
              </p>
              <button
                type="button"
                onClick={remove}
                className="shrink-0 rounded-full bg-[var(--danger-fill)] px-4 py-2.5 text-base font-bold text-[#2b0f08]"
              >
                Excluir
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="shrink-0 rounded-full bg-[var(--surface-2)] px-4 py-2.5 text-base font-semibold"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-3 flex items-center gap-1.5 px-1 py-1.5 text-sm font-medium text-[var(--dim)] underline underline-offset-4"
            >
              <Trash2 size={16} aria-hidden /> Excluir este registro
            </button>
          ))}
              </>
            ),
          },
          {
            id: "historico",
            label: "Gráfico e histórico",
            node: (
              <>
        {/* histórico (diário) embaixo, na própria Revisão: gráfico
            dos níveis e lista por dia em dois modos */}
        <section aria-label="Histórico de registros, por dia" className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Histórico
            </h2>
            <div
              role="group"
              aria-label="Forma de ver o histórico: curtinho, só com os números, ou detalhado, com os comentários"
              className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] p-1"
            >
              {(
                [
                  { mode: "curtinho", label: "Curtinho" },
                  { mode: "detalhado", label: "Detalhado" },
                ] as const
              ).map((option) => {
                const active = historyMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    aria-pressed={active}
                    aria-label={
                      option.mode === "curtinho"
                        ? "Ver o histórico curtinho: só os números marcados, com setinha para detalhar cada dia"
                        : "Ver o histórico detalhado: já mostrando os comentários escritos em cada dia"
                    }
                    onClick={() => setHistoryMode(option.mode)}
                    className={`flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                        : "text-[var(--dim)]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {historyMode === "curtinho"
              ? "Só os números marcados em cada dia — toque na setinha para detalhar."
              : "Os comentários escritos já aparecem em cada dia."}
          </p>

          <ReviewDashboard reviews={state.reviews} simDate={state.simDate} />

          {history.length === 0 ? (
            <p className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-5 text-base text-[var(--dim)]">
              Nenhum dia registrado ainda. Faça a revisão de hoje aqui em cima e
              ela aparece neste histórico, salva neste dia.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {history.map((r) => {
                const sections = [
                  {
                    heading: "Vale a pena repetir e torna as outras coisas mais fáceis",
                    text: reviewWorthRepeating(r),
                  },
                  { heading: "Não devo repetir", text: r.dontRepeat.trim() },
                  { heading: "O que devo fazer para amanhã", text: r.nextStep.trim() },
                  { heading: "Anotações gerais", text: r.notes.trim() },
                ].filter((s) => s.text);
                const detailed =
                  historyMode === "detalhado" || expandedDates.has(r.date);
                const dayLabel = reviewDateLabel(r.date, state.simDate);
                return (
                  <li
                    key={r.id}
                    className={`rounded-3xl border px-4 py-3.5 ${
                      r.date === selectedDate
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-expanded={historyMode === "curtinho" ? detailed : undefined}
                        aria-label={
                          historyMode === "curtinho"
                            ? `${detailed ? "Recolher" : "Detalhar"} o registro de ${dayLabel.toLowerCase()}: energia ${r.energy}, humor ${r.mood}, consegui fazer o que planejei ${r.planned} de 5`
                            : `Registro de ${dayLabel.toLowerCase()}: energia ${r.energy}, humor ${r.mood}, consegui fazer o que planejei ${r.planned} de 5`
                        }
                        onClick={() => {
                          if (historyMode === "curtinho") toggleExpanded(r.date);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-bold">{dayLabel}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold" aria-hidden>
                            <span className="flex items-center gap-1" style={{ color: "#ff9f1c" }}>
                              <Zap size={14} /> {r.energy}
                            </span>
                            <span className="flex items-center gap-1 text-[var(--green)]">
                              <Smile size={14} /> {r.mood}
                            </span>
                            <span className="flex items-center gap-1" style={{ color: "#7c6cff" }}>
                              <ListChecks size={14} /> {r.planned}
                            </span>
                            <span className="font-medium text-[var(--dim)]">
                              energia · humor · {REVIEW_PLANNED_SHORT.toLowerCase()}
                            </span>
                          </span>
                        </span>
                        {historyMode === "curtinho" && (
                          <ChevronDown
                            size={20}
                            aria-hidden
                            className={`shrink-0 text-[var(--accent)] transition-transform ${detailed ? "rotate-180" : ""}`}
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => loadDate(r.date, true)}
                        aria-label={`Editar o registro de ${dayLabel.toLowerCase()} na Revisão do dia`}
                        className="flex min-h-11 shrink-0 items-center gap-0.5 rounded-full bg-[var(--surface-2)] px-3.5 text-sm font-bold text-[var(--accent)]"
                      >
                        Editar <ChevronRight size={16} aria-hidden />
                      </button>
                    </div>

                    {detailed && (
                      <div className="anim-rise mt-3">
                        {sections.length === 0 ? (
                          <p className="text-sm text-[var(--dim)]">
                            Só os números, sem comentários escritos.
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {sections.map((s) => (
                              <div key={s.heading}>
                                <p className="text-sm font-semibold text-[var(--dim)]">
                                  {s.heading}
                                </p>
                                <p className="mt-0.5 text-base leading-snug">{s.text}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <LabelChips labels={r.labels} />
                        <div className="mt-2">
                          <LabelEditor
                            allLabels={state.labels}
                            selected={r.labels ?? []}
                            itemLabel={`o registro de ${dayLabel.toLowerCase()}`}
                            onChange={(selected, allLabels) =>
                              setState({
                                ...state,
                                labels: allLabels,
                                reviews: state.reviews.map((item) =>
                                  item.id === r.id ? { ...item, labels: selected } : item,
                                ),
                              })
                            }
                          />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
              </>
            ),
          },
        ]}
      />
    </main>
  );
}
