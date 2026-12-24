/* Área: Sua Vida em Semanas (Ferramentas).
   Adaptada do espaço "Sua Vida em Semanas" do Maurício para a
   identidade clean do Seu Ritmo, mantendo a ideia do projeto:
   preencher a quantidade de vida da pessoa — cada quadradinho é
   uma semana, cada linha é um ano, as fases da vida têm cor
   própria e os contadores mostram dias vividos e dias pela
   frente. A pessoa coloca a idade (ou a data de nascimento,
   para o número exato) e os quadrinhos aparecem preenchidos até
   onde a vida já foi. O quadradinho só preenche ao completar a
   semana, automático: a semana atual fica pulsando, ainda sem
   preencher, e vira preenchida sozinha quando os 7 dias fecham —
   tudo calculado da data de hoje na leitura, sem nada para a
   pessoa tickar. Quem guarda é o App (`lifeSquares` no estado único);
   no aplicativo real vira a tabela `life_squares` ligada à
   pessoa, e o cartão da chama lê os mesmos contadores (até os
   100 anos) daqui. */
import { useMemo, useState, type FormEvent, type MouseEvent } from "react";
import { Cake, CalendarDays, Check, Grid2x2, Pencil, Trash2 } from "lucide-react";
import { BreathingPause } from "./respiracao";
import { BlocosOrdenaveis } from "./blocos-ordenaveis";

export interface LifeSquaresSettings {
  /* data de nascimento (AAAA-MM-DD). Quando a pessoa informa só
     a idade, a data é derivada de hoje menos a idade e `exact`
     fica falso: os contadores são "cerca de", mas o dia continua
     se marcando sozinho ao entrar, um dia de cada vez. */
  birthDate: string;
  exact: boolean;
  /* expectativa do quadro em anos (o padrão é 100) */
  lifeYears: number;
  /* idades de corte das fases, como no quadro original */
  adolescenciaStart: number;
  faculdadeStart: number;
  juventudeStart: number;
  trabalhoStart: number;
  aposentadoriaStart: number;
}

export const LIFE_SQUARES_CUTS = {
  adolescenciaStart: 12,
  faculdadeStart: 18,
  juventudeStart: 24,
  trabalhoStart: 30,
  aposentadoriaStart: 65,
} as const;

export interface LifeSquaresStats {
  ageYears: number;
  ageMonths: number;
  ageDays: number;
  daysLived: number;
  totalDays: number;
  daysRemaining: number;
  weeksLived: number;
  totalWeeks: number;
  weeksRemaining: number;
  currentWeekIndex: number;
  percentLived: number;
  endDate: string;
}

const DAY_MS = 86_400_000;

function parseISODate(value: string): Date | null {
  const [y = NaN, m = NaN, d = NaN] = value.split("-").map(Number);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function addYears(date: Date, years: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear() + years, date.getUTCMonth(), date.getUTCDate()));
}

function addMonths(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, date.getUTCDate()));
}

/* leitura segura do estado salvo: campo novo opcional, estado
   antigo abre sem ele (null = ainda não colocou a idade) */
export function sanitizeLifeSquares(raw: unknown): LifeSquaresSettings | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const birthDate = typeof r.birthDate === "string" ? r.birthDate : "";
  if (!parseISODate(birthDate)) return null;
  const intIn = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : fallback;
  const lifeYears = intIn(r.lifeYears, 1, 150, 100);
  const cuts = [
    intIn(r.adolescenciaStart, 1, 149, LIFE_SQUARES_CUTS.adolescenciaStart),
    intIn(r.faculdadeStart, 2, 149, LIFE_SQUARES_CUTS.faculdadeStart),
    intIn(r.juventudeStart, 3, 149, LIFE_SQUARES_CUTS.juventudeStart),
    intIn(r.trabalhoStart, 4, 149, LIFE_SQUARES_CUTS.trabalhoStart),
    intIn(r.aposentadoriaStart, 5, 149, LIFE_SQUARES_CUTS.aposentadoriaStart),
  ];
  for (let i = 1; i < cuts.length; i++) {
    if ((cuts[i] ?? 0) <= (cuts[i - 1] ?? 0)) return null;
  }
  if ((cuts[4] ?? 0) >= lifeYears) return null;
  return {
    birthDate,
    exact: r.exact === true,
    lifeYears,
    adolescenciaStart: cuts[0] ?? LIFE_SQUARES_CUTS.adolescenciaStart,
    faculdadeStart: cuts[1] ?? LIFE_SQUARES_CUTS.faculdadeStart,
    juventudeStart: cuts[2] ?? LIFE_SQUARES_CUTS.juventudeStart,
    trabalhoStart: cuts[3] ?? LIFE_SQUARES_CUTS.trabalhoStart,
    aposentadoriaStart: cuts[4] ?? LIFE_SQUARES_CUTS.aposentadoriaStart,
  };
}

/* contadores calculados de hoje na leitura — é isso que marca o
   dia sozinho ao entrar, igual ao quadro original. `forceYears`
   é para o cartão da chama, que conta sempre até os 100 anos. */
export function lifeSquaresStats(
  settings: LifeSquaresSettings,
  todayISO: string,
  forceYears?: number,
): LifeSquaresStats {
  const lifeYears = forceYears ?? settings.lifeYears;
  const birth = parseISODate(settings.birthDate) ?? new Date(Date.UTC(1984, 4, 6));
  const today = parseISODate(todayISO) ?? new Date();
  const end = addYears(birth, lifeYears);

  const daysLived = Math.max(0, Math.round((today.getTime() - birth.getTime()) / DAY_MS));
  const totalDays = Math.max(1, Math.round((end.getTime() - birth.getTime()) / DAY_MS));
  const daysRemaining = Math.max(0, totalDays - daysLived);

  /* semanas reais até o fim do quadro: o ano tem 52 semanas e
     1 ou 2 dias sobrando, então 52 por ano terminaria o quadro
     umas 18 semanas antes dos 100 anos de verdade. O total é
     dias ÷ 7 (arredondando para cima: a última semana, mesmo
     parcial, é um quadradinho) e cada linha do ano ganha 52 ou
     53 quadradinhos, conforme as semanas que começam nela. */
  const totalWeeks = Math.ceil(totalDays / 7);
  /* só semana completa conta como vivida/preenchida: com 6 dias
     da semana atual, nenhum quadradinho novo preenche; ao fechar
     o sétimo dia, ele preenche sozinho na próxima leitura */
  const weeksLived = Math.min(totalWeeks, Math.floor(daysLived / 7));
  const weeksRemaining = Math.max(0, totalWeeks - weeksLived);
  const currentWeekIndex = Math.min(weeksLived, totalWeeks - 1);

  let ageYears = today.getUTCFullYear() - birth.getUTCFullYear();
  let anchor = addYears(birth, ageYears);
  if (anchor.getTime() > today.getTime()) {
    ageYears -= 1;
    anchor = addYears(birth, ageYears);
  }
  ageYears = Math.max(0, ageYears);
  let ageMonths = 0;
  while (addMonths(anchor, ageMonths + 1).getTime() <= today.getTime()) ageMonths += 1;
  const ageDays = Math.max(
    0,
    Math.round((today.getTime() - addMonths(anchor, ageMonths).getTime()) / DAY_MS),
  );

  return {
    ageYears,
    ageMonths,
    ageDays,
    daysLived,
    totalDays,
    daysRemaining,
    weeksLived,
    totalWeeks,
    weeksRemaining,
    currentWeekIndex,
    percentLived: Math.min(100, (daysLived / totalDays) * 100),
    endDate: toISODate(end),
  };
}

/* linhas do quadro: uma por ano de idade, com as semanas que
   começam naquele ano — 52 na maioria, 53 quando os dias que
   sobram do ano juntam uma semana a mais */
function weekRowRanges(
  settings: LifeSquaresSettings,
  totalWeeks: number,
): { age: number; firstWeek: number; count: number }[] {
  const birth = parseISODate(settings.birthDate) ?? new Date(Date.UTC(1984, 4, 6));
  const dayOfAge = (age: number) =>
    Math.round((addYears(birth, age).getTime() - birth.getTime()) / DAY_MS);
  return Array.from({ length: settings.lifeYears }, (_, age) => {
    const firstWeek = Math.ceil(dayOfAge(age) / 7);
    const endWeek = Math.min(Math.ceil(dayOfAge(age + 1) / 7), totalWeeks);
    return { age, firstWeek, count: Math.max(0, endWeek - firstWeek) };
  });
}

interface LifePhase {
  key: string;
  name: string;
  color: string;
  start: number;
  end: number;
}

/* as seis fases do quadro original, nas cores do Seu Ritmo:
   dourado, laranja, roxo, teal, verde vivo e azul */
function phasesFor(settings: LifeSquaresSettings): LifePhase[] {
  const last = settings.lifeYears - 1;
  const defs: { key: string; name: string; color: string; start: number }[] = [
    { key: "infancia", name: "Infância", color: "#ffc21c", start: 0 },
    { key: "adolescencia", name: "Adolescência", color: "#ff9f1c", start: settings.adolescenciaStart },
    { key: "faculdade", name: "Faculdade", color: "#b388ff", start: settings.faculdadeStart },
    { key: "juventude", name: "Juventude", color: "#00c9a7", start: settings.juventudeStart },
    { key: "trabalho", name: "Trabalho", color: "#00dc82", start: settings.trabalhoStart },
    { key: "aposentadoria", name: "Aposentadoria", color: "#7fb8e8", start: settings.aposentadoriaStart },
  ];
  return defs.map((def, i) => ({
    ...def,
    end: Math.min((defs[i + 1]?.start ?? settings.lifeYears) - 1, last),
  }));
}

/* cor da fase de uma idade, para o gráfico pequeno do tempo
   vivido no cartão da chama (100 quadradinhos, um por ano) */
export function lifePhaseColorForAge(
  settings: LifeSquaresSettings | null,
  age: number,
): string {
  const base: LifeSquaresSettings = settings ?? {
    birthDate: "2000-01-01",
    exact: false,
    lifeYears: 100,
    ...LIFE_SQUARES_CUTS,
  };
  return phaseForAge(phasesFor({ ...base, lifeYears: 100 }), age).color;
}

function phaseForAge(phases: LifePhase[], age: number): LifePhase {
  let current = phases[0] as LifePhase;
  for (const phase of phases) {
    if (age >= phase.start) current = phase;
  }
  return current;
}

const numberFmt = new Intl.NumberFormat("pt-BR");
export function formatLifeNumber(n: number): string {
  return numberFmt.format(n);
}

function fmtPercent(n: number): string {
  return `${n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

/* "1984-05-06" -> "06/05/1984" */
function fmtDateBR(iso: string): string {
  const [y = "", m = "", d = ""] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function weekStartISO(birthDate: string, weekIndex: number): string {
  const birth = parseISODate(birthDate) ?? new Date();
  return toISODate(new Date(birth.getTime() + weekIndex * 7 * DAY_MS));
}

export function VidaEmQuadrinhos({
  settings,
  todayISO,
  onSave,
  onClear,
  blockOrder,
  onBlockOrderChange,
}: {
  settings: LifeSquaresSettings | null;
  todayISO: string;
  onSave: (settings: LifeSquaresSettings) => void;
  onClear: () => void;
  /* ordem salva dos blocos (Reordenar blocos), vinda de
     Ferramentas, que guarda o estado único */
  blockOrder?: string[];
  onBlockOrderChange?: (nextOrder: string[]) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);

  if (!settings) {
    return (
      <div className="anim-rise">
        <section
          aria-label="Colocar a idade para ver a vida em quadrinhos"
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]" aria-hidden>
            <Grid2x2 size={26} />
          </span>
          <h2 className="mt-3 text-xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Sua vida, um quadradinho por semana
          </h2>
          <p className="mt-1 text-base leading-snug text-[var(--dim)]">
            Coloque sua idade e os quadrinhos aparecem preenchidos até onde
            sua vida já foi. Depois disso, o dia se marca sozinho ao entrar.
          </p>
          <GridExplanation />
          <LifeSquaresForm
            todayISO={todayISO}
            initial={null}
            submitLabel="Ver minha vida em semanas"
            onSubmit={(next) => {
              onSave(next);
              setSelectedWeek(null);
            }}
          />
        </section>
      </div>
    );
  }

  const stats = lifeSquaresStats(settings, todayISO);
  const phases = phasesFor(settings);
  const currentPhase = phaseForAge(phases, stats.ageYears);
  const shownWeek = selectedWeek ?? stats.currentWeekIndex;
  const weekRows = weekRowRanges(settings, stats.totalWeeks);
  const shownAge =
    weekRows.find((row) => shownWeek < row.firstWeek + row.count)?.age ??
    settings.lifeYears - 1;
  const shownPhase = phaseForAge(phases, shownAge);
  const shownState =
    shownWeek === stats.currentWeekIndex
      ? "esta semana · preenche ao completar, sozinho"
      : shownWeek < stats.currentWeekIndex
        ? "já vivida"
        : "ainda vem";

  return (
    <div className="anim-rise">
      <p className="mt-2 text-base text-[var(--dim)]">
        {settings.exact
          ? `Nascido em ${fmtDateBR(settings.birthDate)} · quadro até os ${settings.lifeYears} anos (${fmtDateBR(stats.endDate)})`
          : `Pela idade informada · quadro até os ${settings.lifeYears} anos`}
      </p>

      {/* blocos ordenáveis da Sua Vida em Semanas
          (20/12/2026, depois): contadores, fases, quadro e
          reflexão trocam de lugar com a ordem salva — o
          quadro em cima para quem vem olhar os quadrinhos.
          A explicação fica fixa acima e os Ajustes, no fim;
          sem idade colocada, é só o formulário, sem blocos */}
      <BlocosOrdenaveis
        toolLabel="Sua Vida em Semanas"
        {...{ order: blockOrder ?? ["contadores", "fases", "quadro", "reflexao"], onOrderChange: onBlockOrderChange ?? (() => {}) }}
        blocks={[
          {
            id: "contadores",
            label: "Contadores",
            node: (
              <>
      {/* contadores: dias vividos e dias pela frente */}
      <section
        aria-label="Contadores da vida em quadrinhos"
        className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5"
      >
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-4xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
              {settings.exact ? "" : "≈ "}
              {formatLifeNumber(stats.daysLived)}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
              dias já vividos
            </p>
          </div>
          <div>
            <p className="text-4xl font-extrabold leading-none text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>
              {settings.exact ? "" : "≈ "}
              {formatLifeNumber(stats.daysRemaining)}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
              dias pela frente
            </p>
          </div>
        </div>

        {/* barra das fases, com o marcador de onde a pessoa está */}
        <div className="relative mt-6" aria-hidden>
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {phases.map((phase) => (
              <div
                key={phase.key}
                style={{
                  backgroundColor: phase.color,
                  width: `${((phase.end - phase.start + 1) / settings.lifeYears) * 100}%`,
                  opacity: phase.start > stats.ageYears ? 0.28 : 1,
                }}
              />
            ))}
          </div>
          <div
            className="absolute -top-1 h-4 w-0.5 rounded bg-[var(--text)]"
            style={{ left: `calc(${Math.min(100, stats.percentLived)}% - 1px)` }}
          />
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div>
            <dt className="text-xs text-[var(--dim)]">Idade</dt>
            <dd className="mt-0.5 text-base font-bold">
              {stats.ageYears} anos
              <span className="block text-xs font-normal text-[var(--dim)]">
                {settings.exact
                  ? `${stats.ageMonths} ${stats.ageMonths === 1 ? "mês" : "meses"} e ${stats.ageDays} ${stats.ageDays === 1 ? "dia" : "dias"}`
                  : "pela idade informada"}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--dim)]">Da vida</dt>
            <dd className="mt-0.5 text-base font-bold">
              {fmtPercent(stats.percentLived)}
              <span className="block text-xs font-normal text-[var(--dim)]">
                de {formatLifeNumber(stats.totalDays)} dias
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--dim)]">Semanas</dt>
            <dd className="mt-0.5 text-base font-bold">
              {formatLifeNumber(stats.weeksLived)} vividas
              <span className="block text-xs font-normal text-[var(--dim)]">
                {formatLifeNumber(stats.weeksRemaining)} pela frente
              </span>
            </dd>
          </div>
        </dl>
      </section>
              </>
            ),
          },
          {
            id: "fases",
            label: "Fases da vida",
            node: (
              <>
      {/* legenda das fases */}
      <section aria-label="Fases da vida" className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {phases.map((phase) => (
            <li key={phase.key} className="flex items-center gap-2 text-sm">
              <span
                aria-hidden
                className="h-3.5 w-3.5 shrink-0 rounded"
                style={{
                  backgroundColor:
                    phase.end < stats.ageYears || phase.key === currentPhase.key
                      ? phase.color
                      : "transparent",
                  border: `1.5px solid ${phase.color}`,
                }}
              />
              <span className={phase.key === currentPhase.key ? "font-bold" : ""}>{phase.name}</span>
              <span className="text-xs text-[var(--dim)]">
                {phase.start}–{phase.end}
                {phase.key === currentPhase.key ? " · você está aqui" : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>
              </>
            ),
          },
          {
            id: "quadro",
            label: "Quadro das semanas",
            node: (
              <>
      <GridExplanation />

      <p aria-live="polite" className="mt-5 text-center text-sm text-[var(--dim)]">
        Semana <strong className="text-[var(--text)]">{formatLifeNumber(shownWeek + 1)}</strong> de{" "}
        {formatLifeNumber(stats.totalWeeks)} · aos {shownAge} anos ({shownPhase.name})
        {settings.exact ? ` · começa em ${fmtDateBR(weekStartISO(settings.birthDate, shownWeek))}` : ""} ·{" "}
        {shownState}
      </p>

      <WeekGrid
        weekRows={weekRows}
        phases={phases}
        stats={stats}
        selectedWeek={shownWeek}
        onSelect={setSelectedWeek}
      />
              </>
            ),
          },
          {
            id: "reflexao",
            label: "Um momento para refletir",
            node: (
              <>
      {/* depois do quadro: reflexão curta e respiração guiada
          com afirmações positivas (areas/respiracao.tsx) */}
      <section
        id="respiracao-guiada"
        aria-label="Um momento para refletir"
        className="mt-6 scroll-mt-32 rounded-3xl border border-[var(--gold)]/35 px-4 py-5"
        style={{
          background:
            "radial-gradient(300px 170px at 50% 0%, rgba(255,170,40,0.16), transparent 72%), var(--surface)",
        }}
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Um momento para refletir
        </h2>
        <p className="mt-1.5 text-base leading-snug text-[var(--dim)]">
          Um dia, os quadradinhos acabam. Não é para assustar — é para
          lembrar que o tempo é a própria vida. Você já viveu{" "}
          <strong className="text-[var(--text)]">{formatLifeNumber(stats.weeksLived)} semanas</strong>;
          restam{" "}
          <strong className="text-[var(--text)]">
            {formatLifeNumber(stats.weeksRemaining)} até os {settings.lifeYears} anos
          </strong>
          . O que merece entrar na próxima semana?
        </p>
        <BreathingPause />
      </section>
              </>
            ),
          }
        ]}
      />
      {/* Ajustes abrem aqui mesmo, no lugar do botão, no fim
          da página onde a pessoa tocou (correção de
          19/12/2026: antes o formulário abria lá em cima e a
          tela subia para o topo, sem a pessoa achar o ajuste) */}
      {editing ? (
        <section
          aria-label="Ajustes da Sua Vida em Semanas"
          className="mt-6 scroll-mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5"
        >
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Ajustes do quadro
          </h2>
          <LifeSquaresForm
            todayISO={todayISO}
            initial={settings}
            submitLabel="Salvar ajustes"
            onSubmit={(next) => {
              onSave(next);
              setEditing(false);
              setSelectedWeek(null);
            }}
            onCancel={() => setEditing(false)}
          />
          {confirmClear ? (
            <div className="mt-4 flex items-center gap-3 rounded-3xl bg-[var(--surface-2)] px-4 py-3.5" role="alert">
              <p className="min-w-0 flex-1 text-base">Apagar idade e ajustes do quadro?</p>
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setEditing(false);
                  setConfirmClear(false);
                  setSelectedWeek(null);
                }}
                className="shrink-0 rounded-full bg-[var(--danger-fill)] px-4 py-2.5 text-base font-bold text-[#2b0f08]"
              >
                Apagar
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="shrink-0 rounded-full bg-[var(--surface)] px-4 py-2.5 text-base font-semibold"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="mt-3 flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium text-[var(--dim)] underline underline-offset-4"
            >
              <Trash2 size={16} aria-hidden /> Apagar e começar de novo
            </button>
          )}
        </section>
      ) : (
        <div className="mt-6 text-center">
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing(true)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-base font-semibold text-[var(--accent)]"
          >
            <Pencil size={16} aria-hidden /> Ajustes
          </button>
        </div>
      )}
      <footer className="mt-10 text-center">
        <blockquote className="text-base italic leading-snug text-[var(--dim)]">
          “Não é a morte que um homem deve temer, mas nunca ter começado a viver.”
        </blockquote>
        <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-[var(--dim)]">
          Marco Aurélio
        </p>
      </footer>
    </div>
  );
}

function WeekGrid({
  weekRows,
  phases,
  stats,
  selectedWeek,
  onSelect,
}: {
  weekRows: { age: number; firstWeek: number; count: number }[];
  phases: LifePhase[];
  stats: LifeSquaresStats;
  selectedWeek: number;
  onSelect: (week: number) => void;
}) {
  const rows = useMemo(
    () =>
      weekRows.map((row) => {
        const phase = phaseForAge(phases, row.age);
        return {
          age: row.age,
          cells: Array.from({ length: row.count }, (_, week) => ({
            index: row.firstWeek + week,
            phase,
          })),
        };
      }),
    [weekRows, phases],
  );

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-week]");
    const value = target?.dataset.week;
    if (value !== undefined) onSelect(Number(value));
  };

  return (
    <div
      role="img"
      aria-label={`Grade de ${weekRows.length} anos, uma linha por ano com 52 ou 53 semanas: ${formatLifeNumber(stats.weeksLived)} semanas vividas de ${formatLifeNumber(stats.totalWeeks)}.`}
      className="mt-3 flex cursor-pointer select-none flex-col gap-[1.5px] pl-[34px]"
      onClick={handleClick}
    >
      {/* grade uniforme, como no quadro original: cada ano a mesma
          distância do próximo, sem respiro extra em década ou fase;
          a fase se distingue pela cor e pela legenda. O rótulo da
          idade é absoluto para nunca esticar a linha. */}
      {rows.map((row) => (
        <div key={row.age} aria-hidden className="relative flex">
          {row.age % 5 === 0 && (
            <span className="absolute right-full top-1/2 mr-1.5 w-7 -translate-y-1/2 text-right text-2xs leading-none text-[var(--dim)] tabular-nums">
              {row.age}
            </span>
          )}
          {/* 53 colunas fixas: quadradinho do mesmo tamanho em
              toda linha, tenha ela 52 ou 53 semanas */}
          <div
            className="grid flex-1 gap-[1.5px]"
            style={{ gridTemplateColumns: "repeat(53, minmax(0, 1fr))" }}
          >
            {row.cells.map(({ index, phase }) => {
              const lived = index < stats.weeksLived;
              const isCurrent = index === stats.currentWeekIndex;
              const isSelected = index === selectedWeek;
              return (
                <div
                  key={index}
                  data-week={index}
                  className={`aspect-[5/4] flex-1 rounded-[1.5px] sm:aspect-square ${isCurrent ? "week-current" : ""}`}
                  style={{
                    /* semana atual ainda NÃO preenche: fica vazia,
                       só pulsando — o preenchimento vem sozinho
                       ao completar os 7 dias dela */
                    backgroundColor: lived
                      ? phase.color
                      : isCurrent
                        ? "transparent"
                        : `color-mix(in srgb, ${phase.color} 18%, transparent)`,
                    boxShadow: isSelected
                      ? "0 0 0 1.5px var(--text)"
                      : lived
                        ? undefined
                        : `inset 0 0 0 1px color-mix(in srgb, ${phase.color} ${isCurrent ? 80 : 45}%, transparent)`,
                  }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function LifeSquaresForm({
  todayISO,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  todayISO: string;
  initial: LifeSquaresSettings | null;
  submitLabel: string;
  onSubmit: (settings: LifeSquaresSettings) => void;
  onCancel?: () => void;
}) {
  const initialAge = initial ? lifeSquaresStats(initial, todayISO).ageYears : null;
  const [mode, setMode] = useState<"idade" | "nascimento">(
    initial?.exact ? "nascimento" : "idade",
  );
  const [age, setAge] = useState(initialAge !== null ? String(initialAge) : "");
  const [birthDate, setBirthDate] = useState(initial?.exact ? initial.birthDate : "");
  const [lifeYears, setLifeYears] = useState(String(initial?.lifeYears ?? 100));
  const [cuts, setCuts] = useState({
    adolescenciaStart: String(initial?.adolescenciaStart ?? LIFE_SQUARES_CUTS.adolescenciaStart),
    faculdadeStart: String(initial?.faculdadeStart ?? LIFE_SQUARES_CUTS.faculdadeStart),
    juventudeStart: String(initial?.juventudeStart ?? LIFE_SQUARES_CUTS.juventudeStart),
    trabalhoStart: String(initial?.trabalhoStart ?? LIFE_SQUARES_CUTS.trabalhoStart),
    aposentadoriaStart: String(initial?.aposentadoriaStart ?? LIFE_SQUARES_CUTS.aposentadoriaStart),
  });
  const [error, setError] = useState("");
  const showCuts = initial !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const years = Number(lifeYears);
    if (!Number.isInteger(years) || years < 1 || years > 150) {
      setError("A expectativa do quadro precisa ser um número de anos entre 1 e 150, ex.: 100.");
      return;
    }
    const cutNumbers = {
      adolescenciaStart: Number(cuts.adolescenciaStart),
      faculdadeStart: Number(cuts.faculdadeStart),
      juventudeStart: Number(cuts.juventudeStart),
      trabalhoStart: Number(cuts.trabalhoStart),
      aposentadoriaStart: Number(cuts.aposentadoriaStart),
    };
    const cutList = [
      cutNumbers.adolescenciaStart,
      cutNumbers.faculdadeStart,
      cutNumbers.juventudeStart,
      cutNumbers.trabalhoStart,
      cutNumbers.aposentadoriaStart,
    ];
    if (cutList.some((n) => !Number.isInteger(n) || n <= 0)) {
      setError("As idades de corte das fases precisam ser números inteiros positivos.");
      return;
    }
    for (let i = 1; i < cutList.length; i++) {
      if ((cutList[i] ?? 0) <= (cutList[i - 1] ?? 0)) {
        setError("As idades de corte das fases precisam estar em ordem crescente.");
        return;
      }
    }
    if ((cutList[4] ?? 0) >= years) {
      setError("A aposentadoria precisa começar antes da expectativa do quadro.");
      return;
    }

    let nextBirthDate: string;
    let exact: boolean;
    if (mode === "idade") {
      const ageYears = Number(age);
      if (age.trim() === "" || !Number.isInteger(ageYears) || ageYears < 0 || ageYears > 120) {
        setError("Coloque sua idade em anos, ex.: 42.");
        return;
      }
      if (ageYears >= years) {
        setError("Sua idade já passou da expectativa do quadro — aumente a expectativa para ver os quadrinhos.");
        return;
      }
      const today = parseISODate(todayISO) ?? new Date();
      nextBirthDate = toISODate(addYears(today, -ageYears));
      exact = false;
    } else {
      const birth = parseISODate(birthDate);
      if (!birth) {
        setError("Informe a data de nascimento.");
        return;
      }
      const today = parseISODate(todayISO) ?? new Date();
      if (birth.getTime() > today.getTime()) {
        setError("A data de nascimento não pode estar no futuro.");
        return;
      }
      nextBirthDate = birthDate;
      exact = true;
    }

    const next: LifeSquaresSettings = {
      birthDate: nextBirthDate,
      exact,
      lifeYears: years,
      ...cutNumbers,
    };
    if (lifeSquaresStats(next, todayISO).ageYears >= years) {
      setError("Sua idade já passou da expectativa do quadro — aumente a expectativa para ver os quadrinhos.");
      return;
    }
    onSubmit(next);
  }

  const inputClass =
    "mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]";
  const cutFields: { key: keyof typeof cuts; label: string }[] = [
    { key: "adolescenciaStart", label: "Adolescência começa aos" },
    { key: "faculdadeStart", label: "Faculdade começa aos" },
    { key: "juventudeStart", label: "Juventude começa aos" },
    { key: "trabalhoStart", label: "Trabalho começa aos" },
    { key: "aposentadoriaStart", label: "Aposentadoria começa aos" },
  ];

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      {/* idade é o caminho principal, como o Maurício pediu;
          data de nascimento é o caminho exato */}
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Como informar: pela idade ou pela data de nascimento">
        <button
          type="button"
          aria-pressed={mode === "idade"}
          onClick={() => setMode("idade")}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${
            mode === "idade" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"
          }`}
        >
          <Cake size={16} aria-hidden /> Minha idade
        </button>
        <button
          type="button"
          aria-pressed={mode === "nascimento"}
          onClick={() => setMode("nascimento")}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${
            mode === "nascimento" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"
          }`}
        >
          <CalendarDays size={16} aria-hidden /> Data de nascimento
        </button>
      </div>

      {mode === "idade" ? (
        <label className="mt-4 block text-base font-semibold">
          Sua idade (anos)
          <input
            aria-label="Sua idade em anos"
            inputMode="numeric"
            autoComplete="off"
            value={age}
            onChange={(e) => setAge(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
            placeholder="Ex.: 42"
            className={inputClass}
          />
          <span className="mt-1.5 block text-sm font-normal leading-snug text-[var(--dim)]">
            Pela idade, os contadores são aproximados (cerca de). Com a data
            de nascimento, ficam exatos.
          </span>
        </label>
      ) : (
        <label className="mt-4 block text-base font-semibold">
          Data de nascimento
          <input
            type="date"
            aria-label="Data de nascimento"
            value={birthDate}
            max={todayISO}
            onChange={(e) => setBirthDate(e.target.value)}
            className={inputClass}
          />
          <span className="mt-1.5 block text-sm font-normal leading-snug text-[var(--dim)]">
            Com a data, dias e semanas ficam exatos e o dia se marca sozinho
            ao entrar.
          </span>
        </label>
      )}

      <p className="mt-4 text-base font-semibold">Quadro até quantos anos?</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Expectativa do quadro em anos">
        {[80, 90, 100].map((years) => (
          <button
            key={years}
            type="button"
            aria-pressed={lifeYears === String(years)}
            aria-label={`Quadro até os ${years} anos`}
            onClick={() => setLifeYears(String(years))}
            className={`min-h-11 rounded-full px-5 text-base font-bold ${
              lifeYears === String(years)
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
          >
            {years} anos
          </button>
        ))}
        {showCuts && (
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--dim)]">
            outro:
            <input
              aria-label="Expectativa do quadro em anos, outro valor"
              inputMode="numeric"
              value={lifeYears}
              onChange={(e) => setLifeYears(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
              className="w-20 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-base text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        )}
      </div>

      {showCuts && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {cutFields.map(({ key, label }) => (
            <label key={key} className="text-sm font-medium">
              {label}
              <input
                aria-label={label}
                inputMode="numeric"
                value={cuts[key]}
                onChange={(e) =>
                  setCuts((prev) => ({ ...prev, [key]: e.target.value.replace(/[^\d]/g, "").slice(0, 3) }))
                }
                className={inputClass}
              />
            </label>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="mt-5 flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full bg-[var(--surface-2)] px-6 py-4 text-base font-semibold"
          >
            Cancelar
          </button>
        )}
        <button type="submit" className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-full py-4 text-lg font-bold">
          <Check size={20} strokeWidth={3} aria-hidden /> {submitLabel}
        </button>
      </div>
    </form>
  );
}

/* a explicação do quadro, em destaque: quadradinho = semana,
   linha = ano */
function GridExplanation() {
  return (
    <div
      className="mt-4 flex flex-wrap gap-2"
      role="group"
      aria-label="Como ler o quadro: um quadradinho é uma semana; uma linha é um ano, com 52 ou 53 quadradinhos; o quadradinho preenche sozinho ao completar a semana"
    >
      <span className="flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3.5 py-2 text-sm font-semibold">
        <span aria-hidden className="h-3.5 w-3.5 rounded bg-[var(--accent)]" />
        1 quadradinho = 1 semana
      </span>
      <span className="flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3.5 py-2 text-sm font-semibold">
        <span aria-hidden className="flex gap-[2px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="h-3.5 w-2 rounded-[2px] bg-[var(--gold-fill)]" />
          ))}
        </span>
        1 linha = 1 ano (52 ou 53 quadradinhos)
      </span>
      <span className="flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3.5 py-2 text-sm font-semibold">
        <span
          aria-hidden
          className="week-current h-3.5 w-3.5 rounded bg-transparent ring-1 ring-[var(--text)]"
        />
        preenche ao completar a semana, sozinho
      </span>
    </div>
  );
}
