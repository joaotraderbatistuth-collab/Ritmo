/* Eu — resumo da semana, retrospectiva do mês e programa de afiliados. Afiliados só no Completo; no real, comissão e saque são do servidor/pagamento. */
import { COMMISSION_DIRECT_PERCENT, COMMISSION_LEVEL_PERCENTS, PLAN_PRICE_CENTS, brl as brlPlano, commissionCentsFor } from "../../lib/commission-plan";
import { contaReal } from "./conta-real";
import {
activitySummaries,
mondayKeyOf
} from "./atividades-regras";
import { POR_QUE_FAZER, PorQueFazer } from "./por-que-fazer";
import {
myChallengeWins
} from "./desafios-regras";
import {
type SimState
} from "./estado";
import {
simulationReferenceDate
} from "./financas-regras";
import {
focusMonthStats
} from "./foco";
import {
formatBrazilianReal,
formatKm
} from "./formatacao";
import {
PlantIcon,
levelInfo
} from "./gamificacao";
import {
type IconKey
} from "./habitos-tipos";
import {
ArrowLeft,
Check,
Copy,
Share2,
Sparkles,
UserPlus,
X
} from "lucide-react";
import {
type MyPost
} from "./pessoas";
import {
COMPLIMENT_TYPES
} from "./pessoas-reconhecimento";
import {
useState
} from "react";
import {
currentChainRun
} from "./recompensas";
import {
myBadges
} from "./selos";

/* ---------- resumo da semana (área Eu) ----------
   Montado sozinho com os dados reais da semana, sem a pessoa fazer
   nada: compartilhar no Juntos uma vez por semana ou copiar o texto. */
export function ResumoSemana({
  state,
  setState,
  onGoJuntos,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onGoJuntos: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showText, setShowText] = useState(false);
  const monday = mondayKeyOf(state.simDate);
  const alreadyShared = (state.weeklySummariesShared ?? []).includes(monday);
  const habitsDone = state.habits.reduce((sum, h) => sum + h.weekDone, 0);
  const habitsTarget = state.habits.reduce((sum, h) => sum + h.weekTarget, 0);
  const activities = activitySummaries(state.activities, state.simDate).week;
  const focusWeek = state.focusSessions.filter((f) => f.completedAt.slice(0, 10) >= monday);
  const plant = levelInfo(state.points);
  const shareText = [
    `Minha semana no Seu Ritmo: ${state.weekPoints ?? 0} pontos, ${state.streak} dias seguidos de corrente.`,
    `Hábitos: ${habitsDone} de ${habitsTarget} na semana.`,
    activities.count > 0
      ? `Atividades: ${activities.count}${activities.distanceKm > 0 ? ` (${formatKm(activities.distanceKm)})` : ""}.`
      : null,
    focusWeek.length > 0 ? `Foco rápido: ${focusWeek.length} ${focusWeek.length === 1 ? "sessão" : "sessões"}.` : null,
    `Minha planta é ${plant.level.name}. Um dia de cada vez, no meu ritmo.`,
  ]
    .filter(Boolean)
    .join("\n");

  function shareInJuntos() {
    if (alreadyShared) {
      onGoJuntos();
      return;
    }
    setState({
      ...state,
      weeklySummariesShared: [...(state.weeklySummariesShared ?? []), monday],
      publishedHabit: "Resumo da semana",
      myPosts: [
        {
          id: `post-semana-${monday}`,
          title: "Resumo da minha semana",
          phrase: `${state.weekPoints ?? 0} pontos · ${state.streak} dias seguidos · hábitos ${habitsDone}/${habitsTarget}`,
          icon: "meditate" as IconKey,
          photoDataUrl: null,
          source: `semana:${monday}`,
          received: state.friends
            .filter((f) => f.close)
            .slice(0, 2)
            .map((f, i) => ({
              from: f.name.split(" ")[0] ?? f.name,
              message: i === 0 ? "Que semana bonita! Parabéns!" : "Constância que inspira!",
            })),
        },
        ...state.myPosts,
      ],
    });
    onGoJuntos();
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setShowText(false);
    } catch {
      setCopied(false);
      setShowText(true);
    }
  }

  return (
    <section aria-label="Resumo da semana" className="mt-6 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-[var(--accent)]">
        <Sparkles size={16} aria-hidden /> Resumo da semana
      </p>
      <h2 className="mt-1 text-xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
        {state.weekPoints ?? 0} pontos · {state.streak} dias seguidos
      </h2>
      <p className="mt-1 text-base leading-snug text-[var(--dim)]">
        Hábitos {habitsDone} de {habitsTarget} na semana
        {activities.count > 0
          ? ` · ${activities.count} ${activities.count === 1 ? "atividade" : "atividades"}${activities.distanceKm > 0 ? ` (${formatKm(activities.distanceKm)})` : ""}`
          : ""}
        {focusWeek.length > 0
          ? ` · ${focusWeek.length} ${focusWeek.length === 1 ? "sessão" : "sessões"} de foco`
          : ""}
        . Montado sozinho, pronto para compartilhar.
      </p>
      <div className="mt-3 flex gap-2.5">
        <button
          type="button"
          onClick={shareInJuntos}
          aria-label={
            alreadyShared
              ? "Resumo desta semana já compartilhado: ver no Juntos"
              : "Compartilhar o resumo da minha semana no Juntos"
          }
          className="btn-primary flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full py-3 text-base font-extrabold"
        >
          {alreadyShared ? (
            <>
              Compartilhado · ver no Juntos
            </>
          ) : (
            <>
              <Share2 size={18} aria-hidden /> Compartilhar no Juntos
            </>
          )}
        </button>
        <button
          type="button"
          onClick={copySummary}
          aria-label="Copiar o texto do resumo da semana"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] px-4 py-3 text-base font-bold text-[var(--accent)]"
        >
          <Copy size={16} aria-hidden /> {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
      {showText && (
        <div className="anim-rise mt-3">
          <label htmlFor="texto-resumo-semana" className="text-base font-semibold">
            Texto do resumo da semana
          </label>
          <textarea
            id="texto-resumo-semana"
            readOnly
            value={shareText}
            rows={5}
            className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none"
          />
        </div>
      )}
    </section>
  );
}

/* ---------- retrospectiva do mês (área Eu) ----------
   Resumo bonito do que a pessoa fez no mês, montado só com dados
   reais do estado — e só com o que pode ir para o feed: finanças,
   metas e hábitos detalhados ficam de fora, como no perfil público.
   Compartilhar manda para o Juntos uma vez por mês; copiar leva o
   texto para onde a pessoa quiser. */
export function RetrospectivaMes({
  state,
  setState,
  onGoJuntos,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onGoJuntos: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showText, setShowText] = useState(false);
  const [justShared, setJustShared] = useState(false);

  const monthKey = state.simDate.slice(0, 7);
  const simRef = simulationReferenceDate(state.simDate);
  const monthNameRaw = simRef.toLocaleDateString("pt-BR", { month: "long" });
  const monthName = monthNameRaw.charAt(0).toUpperCase() + monthNameRaw.slice(1);
  const daysInMonth = new Date(simRef.getFullYear(), simRef.getMonth() + 1, 0).getDate();
  const monthRunning = simRef.getDate() < daysInMonth;
  const plant = levelInfo(state.points);
  const chain = currentChainRun(state);
  const activities = activitySummaries(state.activities, state.simDate).month;
  const focus = focusMonthStats(state.focusSessions, simRef);
  const monthReviews = state.reviews.filter((r) => r.date.startsWith(monthKey));
  const avg = (values: number[]) =>
    values.length > 0
      ? (values.reduce((sum, v) => sum + v, 0) / values.length).toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
      : null;
  const moodAvg = avg(monthReviews.map((r) => r.mood));
  const complimentsReceived = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  const challengeWins = myChallengeWins(state);
  const earnedBadges = myBadges(state).filter((b) => b.tier > 0).length;
  const alreadyShared = state.retrospectivesShared.includes(monthKey);

  const tiles: { label: string; value: string; hint: string }[] = [
    { label: "Pontos no mês", value: `${state.monthPoints}`, hint: "somando o que você fez" },
    {
      label: "Dias seguidos",
      value: `${state.streak}`,
      hint: chain.run > 0 ? `corrente de ${chain.run} ${chain.run === 1 ? "semana" : "semanas"}` : "corrente recomeçando",
    },
    {
      label: "Atividades",
      value: `${activities.count}`,
      hint: activities.distanceKm > 0 ? formatKm(activities.distanceKm) : "no mês",
    },
    {
      label: "Foco rápido",
      value: `${focus.count}`,
      hint: focus.count > 0 ? `${focus.minutes} min de concentração` : "sessões no mês",
    },
    {
      label: "Revisões do dia",
      value: `${monthReviews.length}`,
      hint: moodAvg ? `humor médio ${moodAvg} de 5` : "no mês",
    },
    {
      label: "Desafios cumpridos",
      value: `${challengeWins}`,
      hint: challengeWins > 0 ? "meta própria, sem competir" : "entre amigos, no Juntos",
    },
  ];

  const shareText = [
    `Minha retrospectiva de ${monthNameRaw}${monthRunning ? " (até aqui)" : ""} no Seu Ritmo`,
    `Sou ${plant.level.name}, com ${state.points} pontos (${state.monthPoints} só neste mês) e ${state.streak} dias seguidos de corrente.`,
    activities.count > 0
      ? `Foram ${activities.count} ${activities.count === 1 ? "atividade" : "atividades"}${activities.distanceKm > 0 ? ` e ${formatKm(activities.distanceKm)}` : ""} no mês.`
      : null,
    focus.count > 0 ? `${focus.count} ${focus.count === 1 ? "sessão" : "sessões"} de foco, ${focus.minutes} minutos de concentração.` : null,
    monthReviews.length > 0
      ? `${monthReviews.length} ${monthReviews.length === 1 ? "revisão do dia" : "revisões do dia"}${moodAvg ? `, humor médio ${moodAvg} de 5` : ""}.`
      : null,
    challengeWins > 0
      ? `${challengeWins} ${challengeWins === 1 ? "desafio cumprido" : "desafios cumpridos"} entre amigos, cada um na própria meta.`
      : null,
    `Incentivei a turma ${state.cheersGivenTotal} ${state.cheersGivenTotal === 1 ? "vez" : "vezes"} e recebi ${complimentsReceived} elogios. No meu ritmo, um dia de cada vez.`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  function shareInJuntos() {
    if (alreadyShared) {
      onGoJuntos();
      return;
    }
    const closeFriends = state.friends.filter((f) => f.close);
    const cheerers = (closeFriends.length > 0 ? closeFriends : state.friends).slice(0, 2);
    const cheerTexts = ["Que mês bonito! Parabéns!", "Constância que inspira a turma!"];
    const post: MyPost = {
      id: `post-retrospectiva-${monthKey}`,
      title: `Minha retrospectiva de ${monthNameRaw}`,
      phrase: `${plant.level.name} · ${state.monthPoints} pontos no mês · ${state.streak} dias seguidos${activities.distanceKm > 0 ? ` · ${formatKm(activities.distanceKm)}` : ""}`,
      icon: "sun",
      photoDataUrl: null,
      source: `retrospectiva:${monthKey}`,
      received: cheerers.map((f, i) => ({
        from: f.name.split(" ")[0] ?? f.name,
        message: cheerTexts[i] ?? cheerTexts[0] ?? "Parabéns!",
      })),
    };
    setState({
      ...state,
      myPosts: [post, ...state.myPosts.filter((p) => p.source !== post.source)],
      retrospectivesShared: [...state.retrospectivesShared, monthKey],
    });
    setJustShared(true);
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setShowText(false);
    } catch {
      setCopied(false);
      setShowText(true);
    }
  }

  return (
    <section aria-label={`Retrospectiva de ${monthNameRaw}`} className="mt-6">
      <div
        className="overflow-hidden rounded-[28px] border border-[var(--gold)]/35 px-5 py-5"
        style={{
          background:
            "linear-gradient(150deg, var(--green-soft) 0%, var(--surface) 52%, var(--gold-soft) 115%)",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="anim-pop flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[var(--green-soft)] ring-2 ring-[var(--gold)]/50">
            <PlantIcon level={plant.index} size={76} />
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-[var(--gold)]">
              <Sparkles size={16} aria-hidden /> Retrospectiva
            </p>
            <h2 className="text-2xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
              {monthName}
              {monthRunning ? <span className="text-base font-bold text-[var(--dim)]"> até aqui</span> : null}
            </h2>
            <p className="mt-0.5 text-base text-[var(--dim)]">
              Seu mês em um cartão só, pronto para compartilhar.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="rounded-2xl px-2.5 py-3 text-center"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <p className="text-2xl font-extrabold leading-none text-[var(--text)]">{tile.value}</p>
              <p className="mt-1.5 text-xs font-bold leading-tight text-[var(--accent)]">{tile.label}</p>
              <p className="mt-0.5 text-xs leading-tight text-[var(--dim)]">{tile.hint}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
          Você incentivou a turma {state.cheersGivenTotal}{" "}
          {state.cheersGivenTotal === 1 ? "vez" : "vezes"}, recebeu {complimentsReceived} elogios
          {earnedBadges > 0
            ? ` e já tem ${earnedBadges} ${earnedBadges === 1 ? "selo conquistado" : "selos conquistados"}`
            : ""}
          . No seu ritmo, um dia de cada vez.
        </p>
      </div>

      {justShared && (
        <p role="status" className="anim-pop mt-3 rounded-2xl bg-[var(--green-soft)] px-4 py-3 text-base font-medium text-[var(--green)]">
          Retrospectiva compartilhada no Juntos. A turma já está incentivando!
        </p>
      )}

      <div className="mt-3 flex gap-2.5">
        <button
          type="button"
          onClick={shareInJuntos}
          aria-label={
            alreadyShared
              ? `Retrospectiva de ${monthNameRaw} já compartilhada: ver no Juntos`
              : `Compartilhar minha retrospectiva de ${monthNameRaw} no Juntos`
          }
          className="btn-primary flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-base font-extrabold"
        >
          {alreadyShared ? (
            <>
              <Check size={18} strokeWidth={3} aria-hidden /> Compartilhada · ver no Juntos
            </>
          ) : (
            <>
              <Share2 size={18} aria-hidden /> Compartilhar no Juntos
            </>
          )}
        </button>
        <button
          type="button"
          onClick={copySummary}
          aria-label="Copiar o texto da retrospectiva para compartilhar onde quiser"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--surface)] px-4 py-3.5 text-base font-bold text-[var(--accent)]"
        >
          <Copy size={16} aria-hidden /> {copied ? "Copiado!" : "Copiar resumo"}
        </button>
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">
        Só vai o resumo bonito: finanças, metas e hábitos detalhados nunca entram na
        retrospectiva compartilhada.
      </p>
      {showText && (
        <div className="anim-rise mt-3">
          <label htmlFor="texto-retrospectiva" className="text-base font-semibold">
            Texto da retrospectiva
          </label>
          <textarea
            id="texto-retrospectiva"
            readOnly
            value={shareText}
            rows={7}
            className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none"
          />
          <p className="mt-1.5 text-sm text-[var(--dim)]">
            Toque e segure para selecionar e copiar.
          </p>
        </div>
      )}
    </section>
  );
}

/* ---------- programa de afiliados (dentro do Eu, com destaque) ----------
   Aplicativo real: as regras são as do programa que já está no ar
   (src/lib/commission-plan.ts, o mesmo arquivo que calcula a
   comissão no servidor), para a tela nunca prometer outro número.
   Indicações, comissões e saque ficam no painel de afiliados que já
   existe (/app-antigo?tab=afiliados), sem mudança. */
const NOMES_NIVEL = ["sua indicação", "indicação da sua indicação", "mais um passo da corrente", "o último nível da corrente"];
export const AFFILIATE_LEVELS = COMMISSION_LEVEL_PERCENTS.map((pct, i) => ({
  pct,
  title: `${i + 1}º nível — ${NOMES_NIVEL[i] ?? "rede"}`,
  text:
    i === 0
      ? `Você ganha ${pct}% de cada pagamento de quem assina pelo seu link, enquanto a pessoa seguir assinando.`
      : `Quando a corrente avança mais uma indicação, você ganha ${pct}% sobre o valor pago pela pessoa desse nível.`,
}));
const PRECO_PLANO = brlPlano(PLAN_PRICE_CENTS);
const EXEMPLO_10 = brlPlano(commissionCentsFor(PLAN_PRICE_CENTS, COMMISSION_DIRECT_PERCENT) * 10);
/* "25% no 1º nível, 5% no 2º, 3% no 3º e 2% no 4º" */
export const AFILIADOS_REGRA = COMMISSION_LEVEL_PERCENTS.map((pct, i) => (i === 0 ? `${pct}% no 1º nível` : `${pct}% no ${i + 1}º`))
  .join(", ")
  .replace(/, ([^,]*)$/, " e $1");
export const AFILIADOS_EXEMPLO = `10 pessoas no plano de ${PRECO_PLANO} rendem ${EXEMPLO_10}/mês só no 1º nível`;
export const AFILIADOS_PAINEL_URL = "/app-antigo?tab=afiliados";

export function affiliateCode(_state: SimState): string {
  return contaReal().codigoIndicacao || "—";
}

export function linkDeIndicacao(): string {
  const codigo = contaReal().codigoIndicacao;
  /* mesmo formato do link que o programa de afiliados já usa: a
     atribuição da indicação segue igual (?ref= guardado no aparelho).
     28/12/2026: o link leva à página de vendas do app novo, que
     explica o Simples grátis e o Completo e guarda o código. */
  return `${typeof window !== "undefined" ? window.location.origin : ""}/vendas${codigo ? `?ref=${encodeURIComponent(codigo)}` : ""}`;
}

export function AfiliadosArea({
  state,
  onBack,
  backLabel = "Eu",
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  /* de onde a pessoa veio: o voltar cai nela e diz o nome dela */
  backLabel?: string;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const [monthlyValue, setMonthlyValue] = useState("");
  const code = affiliateCode(state);
  const inviteText = `Vem pro Seu Ritmo comigo: hábitos, incentivo da turma e sua planta crescendo a cada dia. Cadastra pelo meu link: ${linkDeIndicacao()}`;
  const monthly = Number(monthlyValue.replace(/\./g, "").replace(",", "."));
  const hasMonthly = Number.isFinite(monthly) && monthly > 0;

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteText);
      setNotice("Convite copiado! É só colar e mandar para quem você quer indicar.");
    } catch {
      setNotice(`Seu código é ${code}. Toque e segure no texto do convite para selecionar e copiar.`);
    }
  }

  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label={`Voltar para ${backLabel === "Eu" ? "a área Eu" : `a aba ${backLabel}`}`}
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> {backLabel}
      </button>

      <div className="mt-1 flex items-start gap-3">
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]"
        >
          <UserPlus size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            className="flex flex-wrap items-center gap-2 text-2xl font-extrabold leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Programa de afiliados
          </h1>
          <p className="mt-1 text-base leading-snug text-[var(--dim)]">
            Indique pessoas e ganhe comissão recorrente em até {AFFILIATE_LEVELS.length} níveis de indicação: {AFILIADOS_REGRA}.
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-[var(--gold)]/45 bg-[var(--gold-soft)]/35 px-4 py-3">
        <PorQueFazer text={POR_QUE_FAZER.afiliados} gold />
      </div>

      {notice && (
        <div
          role="status"
          className="anim-pop mt-4 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5"
        >
          <p className="text-base font-medium text-[var(--green)]">{notice}</p>
          <button
            type="button"
            aria-label="Fechar aviso dos afiliados"
            onClick={() => setNotice(null)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      <section
        aria-label="Como o programa de afiliados vai funcionar"
        className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Indique e ganhe
        </h2>
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
          Você indica o Seu Ritmo para outras pessoas e ganha comissão sobre
          o que elas pagarem. E não para na sua indicação: quando quem você
          indicou também indica alguém, você ganha uma comissão menor sobre
          essa nova pessoa também — em até {AFFILIATE_LEVELS.length} níveis.
        </p>
        <ul className="mt-3 space-y-2.5">
          {AFFILIATE_LEVELS.map((level) => (
            <li
              key={level.pct}
              className="flex items-start gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
            >
              <span className="shrink-0 text-2xl font-extrabold text-[var(--accent)]">
                {level.pct}%
              </span>
              <span className="min-w-0 text-base leading-snug">
                <span className="font-bold">{level.title}.</span>{" "}
                <span className="text-[var(--dim)]">{level.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-2xl bg-[var(--green-soft)] px-3.5 py-3 text-base leading-snug text-[var(--green)]">
          Exemplo em reais: você indica{" "}
          <span className="font-extrabold">10 pessoas no plano de {PRECO_PLANO}</span>{" "}
          e ganha <span className="font-extrabold">{EXEMPLO_10}/mês</span> só no
          1º nível ({COMMISSION_DIRECT_PERCENT}% de cada uma). Se elas indicarem outras, entram os
          outros níveis — cada percentual sobre o valor pago pela pessoa daquele nível.
        </p>
      </section>

      <section
        aria-label="Simular quanto você ganharia"
        className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Quanto dá para ganhar?
        </h2>
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
          Escreve um valor mensal de exemplo e veja a comissão de cada nível
          sobre uma pessoa pagando esse valor.
        </p>
        <label htmlFor="afiliados-valor" className="mt-3 block text-sm font-semibold">
          Valor mensal pago pela pessoa (R$)
        </label>
        <input
          id="afiliados-valor"
          value={monthlyValue}
          onChange={(e) => setMonthlyValue(e.target.value)}
          inputMode="decimal"
          placeholder="Ex.: 39,90"
          autoComplete="off"
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
        />
        {hasMonthly ? (
          <ul className="mt-3 space-y-2" aria-label="Comissão por nível sobre esse valor">
            {AFFILIATE_LEVELS.map((level) => (
              <li
                key={level.pct}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
              >
                <span className="min-w-0 text-base leading-snug">
                  <span className="font-bold">{level.pct}%</span>{" "}
                  <span className="text-[var(--dim)]">
                    · {level.title.split("—")[0]?.trim()}
                  </span>
                </span>
                <span className="shrink-0 text-lg font-extrabold text-[var(--green)]">
                  {formatBrazilianReal((monthly * level.pct) / 100)}
                  <span className="text-sm font-semibold text-[var(--dim)]">/mês</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2.5 text-sm text-[var(--dim)]">
            Sem valor, sem chute: a conta aparece aqui quando você escrever um.
          </p>
        )}
      </section>

      <section
        aria-label="Seu link de indicação"
        className="mt-3 rounded-3xl border border-[var(--gold)]/60 bg-[var(--gold-soft)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Seu código de indicação
        </h2>
        <p className="mt-2 rounded-2xl bg-[var(--surface)] px-4 py-3 text-center text-xl font-extrabold tracking-wide">
          {code}
        </p>
        <p className="mt-2.5 break-words text-base leading-relaxed text-[var(--dim)]">
          {inviteText}
        </p>
        <button
          type="button"
          onClick={copyInvite}
          aria-label="Copiar meu convite com o link de indicação para mandar para as pessoas"
          className="btn-primary mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full text-base font-extrabold"
        >
          <Copy size={18} aria-hidden /> Copiar convite
        </button>
        <a
          href={AFILIADOS_PAINEL_URL}
          aria-label="Abrir o painel de afiliados: indicações, comissões, chave Pix e saque"
          className="mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface)] text-base font-bold text-[var(--accent)]"
        >
          <UserPlus size={18} aria-hidden /> Minhas indicações, comissões e saque
        </a>
      </section>

      <section
        aria-label="Como a corrente de indicações anda"
        className="mt-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Como a corrente anda
        </h2>
        <ol className="mt-2.5 space-y-2 text-base leading-snug text-[var(--dim)]">
          {AFFILIATE_LEVELS.map((level, i) => (
            <li key={level.pct + "-" + i}>
              {i === 0 ? (
                <>
                  <span className="font-bold text-[var(--text)]">Você</span> indica uma pessoa: ganha {level.pct}% do 1º nível.
                </>
              ) : (
                <>A corrente avança mais um passo: você ganha {level.pct}% no {i + 1}º nível.</>
              )}
            </li>
          ))}
        </ol>
      </section>

      <p className="px-1 pt-4 text-sm leading-relaxed text-[var(--dim)]">
        Comissão recorrente enquanto a pessoa indicada seguir assinando. Saque
        por Pix no painel de afiliados, com as mesmas regras de sempre.
      </p>
    </main>
  );
}

