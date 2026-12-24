/* Respiração guiada — módulo próprio (20/12/2026), usado
   depois do quadro da Sua Vida em Semanas: 1 minuto de
   inspira 4, segura 4, expira devagar 6, com o gráfico da
   onda da respiração, o orbe expandindo e encolhendo no
   ritmo e uma afirmação positiva trocando a cada ciclo.
   Sem dado gravado: é pausa, não registro. Quem prefere
   menos movimento no aparelho vê o orbe parado e só o texto
   e o gráfico andando. */
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

const TOTAL_SECONDS = 60;
/* um ciclo: inspira 4s, segura 4s, expira 6s */
const CYCLE_SECONDS = 14;

const AFFIRMATIONS = [
  "Eu estou aqui, nesta semana, e isso já é muito.",
  "Meu tempo é a minha vida — eu escolho onde ele vai.",
  "Respiro fundo: o que passou me trouxe até aqui.",
  "Ainda há muitas semanas boas pela frente.",
  "Eu não preciso fazer tudo hoje. Preciso estar presente hoje.",
  "Cada semana é uma chance nova de viver bem.",
  "Sou grato pelo caminho e curioso pelo que vem.",
  "Minha próxima semana merece o melhor de mim.",
] as const;

type BreathPhase = "inspire" | "segure" | "expire";

function phaseAt(cycleSecond: number): { phase: BreathPhase; progress: number } {
  if (cycleSecond < 4) return { phase: "inspire", progress: cycleSecond / 4 };
  if (cycleSecond < 8) return { phase: "segure", progress: (cycleSecond - 4) / 4 };
  return { phase: "expire", progress: (cycleSecond - 8) / 6 };
}

const PHASE_LABEL: Record<BreathPhase, string> = {
  inspire: "Inspire…",
  segure: "Segure…",
  expire: "Expire devagar…",
};

/* altura da onda (0 = pulmão vazio, 1 = cheio) num segundo do
   ciclo, com entrada e saída suaves */
function waveHeight(cycleSecond: number): number {
  const { phase, progress } = phaseAt(cycleSecond);
  const ease = (t: number) => t * t * (3 - 2 * t);
  if (phase === "inspire") return ease(progress);
  if (phase === "segure") return 1;
  return 1 - ease(progress);
}

/* caminho da onda de um ciclo inteiro, para o gráfico */
function wavePath(width: number, height: number): string {
  const points: string[] = [];
  for (let step = 0; step <= 56; step++) {
    const cycleSecond = (step / 56) * CYCLE_SECONDS;
    const x = (step / 56) * width;
    const y = height - waveHeight(cycleSecond) * (height - 10) - 5;
    points.push(`${step === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(" ");
}

export function BreathingPause() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const running = secondsLeft !== null && secondsLeft > 0;
  const done = secondsLeft === 0;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setSecondsLeft((value) => (value === null ? null : Math.max(0, value - 1))),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running]);

  const elapsed = secondsLeft === null ? 0 : TOTAL_SECONDS - secondsLeft;
  const cycleSecond = elapsed % CYCLE_SECONDS;
  const { phase } = phaseAt(cycleSecond);
  /* uma afirmação por ciclo, trocando sozinha; antes de
     começar, a primeira convida */
  const affirmation =
    AFFIRMATIONS[Math.floor(elapsed / CYCLE_SECONDS) % AFFIRMATIONS.length] ??
    AFFIRMATIONS[0];
  const orbScale = reducedMotion || !running ? 1 : 1 + waveHeight(cycleSecond) * 0.38;

  const chartWidth = 320;
  const chartHeight = 92;
  const dotX = (cycleSecond / CYCLE_SECONDS) * chartWidth;
  const dotY = chartHeight - waveHeight(cycleSecond) * (chartHeight - 10) - 5;

  return (
    <div className="mt-4 rounded-3xl bg-[var(--surface-2)]/70 px-4 py-4 text-center">
      {/* orbe da respiração: halos e degradê expandindo no
          inspira, encolhendo no expira */}
      <div className="relative flex h-28 items-center justify-center" aria-hidden>
        <span
          className="absolute h-24 w-24 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0,220,130,0.20) 0%, rgba(0,201,167,0.08) 55%, transparent 72%)",
            transform: `scale(${orbScale})`,
            transition: reducedMotion ? "none" : "transform 1s ease-in-out",
          }}
        />
        <span
          className="absolute h-16 w-16 rounded-full ring-1 ring-[var(--accent)]/50"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(255,194,28,0.55) 0%, rgba(0,220,130,0.55) 45%, rgba(0,201,167,0.35) 100%)",
            boxShadow: "0 0 34px rgba(0,220,130,0.35)",
            transform: `scale(${orbScale})`,
            transition: reducedMotion ? "none" : "transform 1s ease-in-out",
          }}
        />
        <span className="absolute h-7 w-7 rounded-full bg-white/25" aria-hidden />
      </div>

      <p aria-live="polite" className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        {running
          ? `${PHASE_LABEL[phase]} ${secondsLeft}s`
          : done
            ? "Pausa feita. Volte para a sua semana."
            : "Respirar por 1 minuto, olhando para o quadro"}
      </p>

      {/* afirmação positiva, trocando a cada ciclo */}
      <p
        aria-live="polite"
        className="mx-auto mt-1.5 min-h-11 max-w-sm text-base italic leading-snug text-[var(--gold)]"
      >
        “{affirmation}”
      </p>

      {/* gráfico da onda: sobe no inspira, segura no topo,
          desce devagar no expira; o ponto anda com a pessoa */}
      <figure className="mx-auto mt-2 max-w-sm">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full"
          role="img"
          aria-label={
            running
              ? `Gráfico da respiração: agora é hora de ${PHASE_LABEL[phase].replace("…", "").toLowerCase()}, faltam ${secondsLeft} segundos da pausa`
              : "Gráfico da respiração: a onda sobe ao inspirar por 4 segundos, segura no topo por 4 e desce ao expirar por 6"
          }
        >
          <defs>
            <linearGradient id="respiracao-onda" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffc21c" />
              <stop offset="45%" stopColor="#00dc82" />
              <stop offset="100%" stopColor="#00c9a7" />
            </linearGradient>
            <linearGradient id="respiracao-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(0,220,130,0.30)" />
              <stop offset="100%" stopColor="rgba(0,220,130,0)" />
            </linearGradient>
          </defs>
          {/* divisórias das três fases do ciclo */}
          <line x1={(4 / CYCLE_SECONDS) * chartWidth} y1="4" x2={(4 / CYCLE_SECONDS) * chartWidth} y2={chartHeight - 4} stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
          <line x1={(8 / CYCLE_SECONDS) * chartWidth} y1="4" x2={(8 / CYCLE_SECONDS) * chartWidth} y2={chartHeight - 4} stroke="rgba(255,255,255,0.14)" strokeDasharray="3 4" />
          <path
            d={`${wavePath(chartWidth, chartHeight)} L${chartWidth} ${chartHeight} L0 ${chartHeight} Z`}
            fill="url(#respiracao-area)"
          />
          <path
            d={wavePath(chartWidth, chartHeight)}
            fill="none"
            stroke="url(#respiracao-onda)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {running && (
            <>
              <circle cx={dotX} cy={dotY} r="9" fill="rgba(255,194,28,0.25)" />
              <circle cx={dotX} cy={dotY} r="4.5" fill="#ffc21c" stroke="#07130e" strokeWidth="1.5" />
            </>
          )}
        </svg>
        <figcaption className="mt-1 grid grid-cols-[4fr_4fr_6fr] text-xs font-semibold text-[var(--dim)]">
          <span className={running && phase === "inspire" ? "text-[var(--gold)]" : ""}>
            Inspire · 4s
          </span>
          <span className={running && phase === "segure" ? "text-[var(--green)]" : ""}>
            Segure · 4s
          </span>
          <span className={running && phase === "expire" ? "text-[var(--accent)]" : ""}>
            Expire · 6s
          </span>
        </figcaption>
      </figure>

      <div className="mt-3 flex justify-center gap-2">
        {running ? (
          <button
            type="button"
            onClick={() => setSecondsLeft(null)}
            aria-label="Parar a pausa de respiração"
            className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-5 text-base font-bold text-[var(--accent)]"
          >
            <Pause size={16} aria-hidden /> Parar
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSecondsLeft(TOTAL_SECONDS)}
            aria-label={done ? "Respirar de novo por 1 minuto" : "Começar a pausa de respiração de 1 minuto"}
            className="btn-primary flex min-h-11 items-center gap-1.5 rounded-full px-5 text-base font-bold"
          >
            <Play size={16} aria-hidden /> {done ? "Respirar de novo" : "Começar a pausa"}
          </button>
        )}
      </div>
    </div>
  );
}
