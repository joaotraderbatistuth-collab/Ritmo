/* Ferramentas → Foco rápido (Pomodoro): timer, durações,
   hoje/mês e sessões recentes. Separado de ferramentas.tsx
   na auditoria de 20/12/2026; o timer mora no estado e
   continua contando ao trocar de aba (regras em
   areas/foco.ts). Ao abrir/iniciar uma sessão, a primeira
   pergunta é o vínculo dela (Maurício, 20/12/2026): havendo
   Foco do dia pendente, pergunta primeiro se quer atribuir a
   sessão a ele, com a opção embaixo de atribuir a outra
   tarefa ou hábito; sem foco, pergunta genericamente se quer
   vincular alguma tarefa ou hábito. Vínculo nunca é
   obrigatório: "só focar" sempre está lá, e iniciar sem
   responder também vai solto. Começar ciclo novo passa antes
   pelo aviso do foco total (areas/foco-total.ts): desligar
   tudo que tire o foco, com a lista do celular; no automático
   os avisos internos ficam silenciados durante o ciclo. */
import { useEffect, useState } from "react";
import { sessionCountLabel, focusDateLabel, formatClock } from "./formatacao";
import {
preserveScrollDuring
} from "./rolagem";
import {
AreaTutorialButton,
BackPill,
TabHero
} from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import {
TUTORIAL_FOCO,
TUTORIAL_POMODORO
} from "./tutoriais";
import {
type SimState
} from "./estado";
import {
simulationReferenceDate
} from "./financas-regras";
import {
FOCUS_DURATIONS,
focusDayStats,
focusMonthStats,
type FocusDailyLink
} from "./foco";
import {
dailyFocusForDate,
resolveDailyFocus
} from "./foco-do-dia-regras";
import {
BlocosOrdenaveis,
blocosOrdenaveisProps
} from "./blocos-ordenaveis";
import {
focusTotalMode,
focusTotalSilences
} from "./foco-total";
import {
BellOff,
Check,
Crosshair,
Flag,
Link2,
Pause,
Play,
Repeat,
Target,
Timer,
Trash2
} from "lucide-react";


export function FerramentasFoco({
  state,
  setState,
  onBack,
  focusDuration,
  setFocusDuration,
  focusRemainingSec,
  focusNotice,
  onStartFocus,
  onPauseFocus,
  onResumeFocus,
  onCancelFocus,
  openAtClockSignal,
  onOpenedAtClock,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  focusDuration: number;
  setFocusDuration: (minutes: number) => void;
  focusRemainingSec: number;
  focusNotice: { kind: "done" | "info"; text: string } | null;
  onStartFocus: (minutes: number, link?: FocusDailyLink | null) => void;
  onPauseFocus: () => void;
  onResumeFocus: () => void;
  onCancelFocus: () => void;
  /* vindo do "Focar agora" da tela inicial: abre direto no
     relógio/ciclo, sem parar na explicação do topo */
  openAtClockSignal?: number | null;
  onOpenedAtClock?: () => void;
}) {
  /* "Focar agora" (20/12/2026): a tela já nasce rolada até o
     relógio/ciclo — a explicação do topo continua acima, para
     quem quiser voltar nela, mas não é onde a pessoa cai */
  useEffect(() => {
    if (!openAtClockSignal) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById("foco-rapido-relogio")
        ?.scrollIntoView({ behavior: "auto", block: "start" });
      onOpenedAtClock?.();
    }, 60);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openAtClockSignal]);
  const focusTimer = state.focusTimer;
  const focusToday = focusDayStats(state.focusSessions, state.simDate);
  const focusMonth = focusMonthStats(
    state.focusSessions,
    simulationReferenceDate(state.simDate),
  );
  const totalSec = (focusTimer?.minutes ?? focusDuration) * 60;
  const progress = totalSec > 0 ? Math.min(1, Math.max(0, 1 - focusRemainingSec / totalSec)) : 0;
  const ringR = 84;
  const ringC = 2 * Math.PI * ringR;
  const monthLabel = simulationReferenceDate(state.simDate).toLocaleDateString("pt-BR", { month: "long" });
  /* vínculo da sessão (pergunta ao abrir/iniciar):
     undefined = ainda não respondeu nesta abertura;
     null = escolheu só focar, sem vínculo; link = atribuída */
  const [linkChoice, setLinkChoice] = useState<FocusDailyLink | null | undefined>(undefined);
  const [choosingOther, setChoosingOther] = useState(false);
  const [otherKind, setOtherKind] = useState<"tarefa" | "habito">("tarefa");
  const dailyFocus = dailyFocusForDate(state.dailyFocuses, state.simDate);
  const dailyResolved = dailyFocus ? resolveDailyFocus(state, dailyFocus) : null;
  const pendingDailyFocus =
    dailyFocus && dailyResolved && !dailyResolved.done
      ? { focus: dailyFocus, resolved: dailyResolved }
      : null;
  const timerLink = focusTimer?.dailyFocus ?? null;
  const timerLinkIsDaily = timerLink ? timerLink.isDailyFocus !== false : false;
  /* pergunta aparece ao abrir sem sessão vinculada: antes de
     iniciar (escolha vale para a sessão que vai começar) ou
     com sessão já rodando solta (atribuir vale para ela) */
  const askLink = !timerLink && linkChoice === undefined;
  const otherOptions =
    otherKind === "tarefa"
      ? state.boards
          .flatMap((b) => b.cards.map((c) => ({ board: b, card: c })))
          .filter(
            ({ card }) =>
              card.col !== "done" &&
              !(pendingDailyFocus?.focus.kind === "tarefa" && pendingDailyFocus.focus.targetId === card.id),
          )
          .map(({ board, card }) => ({ targetId: card.id, title: card.title, detail: board.name }))
      : state.habits
          .filter(
            (h) =>
              !h.doneToday &&
              !(pendingDailyFocus?.focus.kind === "habito" && pendingDailyFocus.focus.targetId === h.id),
          )
          .map((h) => ({ targetId: h.id, title: h.name, detail: h.meta }));
  const chooseLink = (link: FocusDailyLink | null) => {
    setLinkChoice(link);
    setChoosingOther(false);
    /* sessão já rodando solta: atribuir vale para ela, sem
       reiniciar o tempo */
    if (link && focusTimer && !focusTimer.dailyFocus) {
      setState({ ...state, focusTimer: { ...focusTimer, dailyFocus: link } });
    }
  };
  return (
    <main className="anim-rise pt-3">
      <BackPill onBack={onBack} />
      <div className="mt-3">
        <TabHero
          why={POR_QUE_FAZER.foco}
          tutorial={TUTORIAL_FOCO}
          icon={Timer}
          leftIcon={Target}
          title="Foco rápido"
          subtitle="Baseado na técnica Pomodoro: 25 minutos de foco numa coisa só e 5 minutos de descanso — cada ciclo fechado é 1 Pomodoro completo, e você vai completando Pomodoros ao longo do dia. Também dá para escolher 10 minutos para começar leve ou 50 para mergulhar fundo. O ciclo só conta como concluído quando o tempo terminar: não dá para concluir antes, nem por voz, e parar antes é cancelar sem registro. Sessão de 50 minutos concluída vale +15 pontos."
        >
          {/* Entender a técnica Pomodoro acima do Ver explicação
              detalhada, no mesmo estilo visual e de escrita do
              Entender a matriz de Eisenhower: botão chip largo
              abrindo a janela Saiba mais da técnica (decisão
              de 19/12/2026, à noite) */}
          <AreaTutorialButton
            variant="chip"
            icon={Timer}
            label="Entender a técnica Pomodoro"
            ariaLabel="Entender a técnica Pomodoro: explicação detalhada do ciclo de foco e pausa. Abrir."
            tutorial={TUTORIAL_POMODORO}
          />
        </TabHero>
      </div>

      {/* primeira pergunta ao abrir/iniciar a sessão: o vínculo
          dela. Com Foco do dia pendente, ele vem primeiro, com
          "outra tarefa ou hábito" embaixo; sem foco, pergunta
          genericamente. Não vincular é sempre uma opção. */}
      {askLink && (
        <section
          aria-label={
            pendingDailyFocus
              ? `Quer atribuir esta sessão ao seu Foco do dia, ${pendingDailyFocus.resolved.title}?`
              : "Quer vincular alguma tarefa ou hábito a esta sessão?"
          }
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
        >
          <h2 className="flex items-start gap-2 text-lg font-extrabold leading-snug">
            <Link2 size={20} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
            {pendingDailyFocus
              ? "Quer atribuir esta sessão ao seu Foco do dia?"
              : "Quer vincular alguma tarefa ou hábito a esta sessão?"}
          </h2>
          <p className="mt-1.5 text-sm leading-snug text-[var(--dim)]">
            {pendingDailyFocus ? (
              <>
                Seu foco de hoje é{" "}
                <strong
                  className={
                    pendingDailyFocus.focus.kind === "habito"
                      ? "text-[var(--green)]"
                      : "text-[var(--orange)]"
                  }
                >
                  “{pendingDailyFocus.resolved.title}”
                </strong>{" "}
                ({pendingDailyFocus.resolved.kindLabel.toLowerCase()}). Atribuindo, no fim do
                ciclo pergunto se você concluiu o foco ou precisa de mais uma sessão. Não é
                obrigatório vincular.
              </>
            ) : (
              <>
                Vinculando, no fim do ciclo pergunto se você concluiu aquilo ou precisa de
                mais uma sessão. Não é obrigatório: dá para só focar, sem vínculo nenhum.
              </>
            )}
          </p>
          {pendingDailyFocus ? (
            <>
              <button
                type="button"
                onClick={() =>
                  chooseLink({
                    date: pendingDailyFocus.focus.date,
                    kind: pendingDailyFocus.focus.kind,
                    targetId: pendingDailyFocus.focus.targetId,
                    title: pendingDailyFocus.resolved.title,
                    isDailyFocus: true,
                  })
                }
                aria-label={`Sim, atribuir esta sessão ao Foco do dia, ${pendingDailyFocus.resolved.title}`}
                className={`mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-base font-extrabold ${
                  pendingDailyFocus.focus.kind === "habito"
                    ? "bg-[var(--green-fill)] text-[#10240f]"
                    : "bg-[var(--orange-fill)] text-[#2b1502]"
                }`}
              >
                <Crosshair size={18} aria-hidden />
                Sim, atribuir ao Foco do dia
              </button>
              <button
                type="button"
                aria-expanded={choosingOther}
                onClick={() => setChoosingOther((v) => !v)}
                className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-base font-bold ring-1 ring-[var(--border)]"
              >
                <Link2 size={18} aria-hidden />
                Atribuir a outra tarefa ou hábito
              </button>
            </>
          ) : (
            <button
              type="button"
              aria-expanded={choosingOther}
              onClick={() => setChoosingOther((v) => !v)}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-base font-bold ring-1 ring-[var(--border)]"
            >
              <Link2 size={18} aria-hidden />
              Vincular tarefa ou hábito
            </button>
          )}
          {choosingOther && (
            <div className="mt-3">
              <div className="flex gap-2" role="group" aria-label="Tipo do vínculo da sessão">
                {(
                  [
                    { kind: "tarefa" as const, label: "Tarefas", icon: Flag },
                    { kind: "habito" as const, label: "Hábitos", icon: Repeat },
                  ]
                ).map(({ kind, label, icon: Icon }) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={otherKind === kind}
                    aria-label={`Vincular a sessão a ${label.toLowerCase()} pendentes`}
                    onClick={(event) =>
                      preserveScrollDuring(() => setOtherKind(kind), event.currentTarget)
                    }
                    className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${
                      otherKind === kind
                        ? kind === "habito"
                          ? "bg-[var(--green-fill)] text-[#10240f]"
                          : "bg-[var(--orange-fill)] text-[#2b1502]"
                        : kind === "habito"
                          ? "bg-[var(--green-soft)] text-[var(--green)]"
                          : "bg-[var(--orange-soft)] text-[var(--orange)]"
                    }`}
                  >
                    <Icon size={16} aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
              {otherOptions.length === 0 ? (
                <p className="mt-3 text-base text-[var(--dim)]">
                  {otherKind === "tarefa"
                    ? "Nenhuma tarefa pendente para vincular."
                    : "Nenhum hábito pendente hoje para vincular."}
                </p>
              ) : (
                <ul
                  className="mt-2 divide-y divide-[var(--border)]/60"
                  aria-label={`${otherKind === "tarefa" ? "Tarefas" : "Hábitos"} pendentes para vincular a esta sessão`}
                >
                  {otherOptions.map((option) => {
                    const Icon = otherKind === "tarefa" ? Flag : Repeat;
                    return (
                      <li key={option.targetId}>
                        <button
                          type="button"
                          aria-label={`Atribuir esta sessão a ${option.title}`}
                          onClick={() =>
                            chooseLink({
                              date: state.simDate,
                              kind: otherKind,
                              targetId: option.targetId,
                              title: option.title,
                              isDailyFocus: false,
                            })
                          }
                          className="flex min-h-11 w-full items-center gap-3 py-2.5 text-left"
                        >
                          <span
                            aria-hidden
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                              otherKind === "habito"
                                ? "bg-[var(--green-soft)] text-[var(--green)]"
                                : "bg-[var(--orange-soft)] text-[var(--orange)]"
                            }`}
                          >
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-base font-bold">{option.title}</span>
                            <span className="block truncate text-sm text-[var(--dim)]">{option.detail}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => chooseLink(null)}
            className="mt-2 flex min-h-11 w-full items-center justify-center px-4 text-base font-semibold text-[var(--dim)] underline underline-offset-4"
          >
            Não vincular, só focar
          </button>
        </section>
      )}

      {/* respondeu a pergunta: confirmação curta, com troca —
          antes de iniciar vale para a sessão que vai começar */}
      {!timerLink && linkChoice !== undefined && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2.5 rounded-2xl bg-[var(--surface)] px-4 py-3"
        >
          <Link2
            size={18}
            className={`shrink-0 ${linkChoice ? (linkChoice.kind === "habito" ? "text-[var(--green)]" : "text-[var(--orange)]") : "text-[var(--dim)]"}`}
            aria-hidden
          />
          <p className="min-w-0 flex-1 text-sm leading-snug">
            {linkChoice ? (
              <>
                {focusTimer ? "Sessão atribuída a " : "Esta sessão vai ser atribuída a "}
                <strong>“{linkChoice.title}”</strong>
                {linkChoice.isDailyFocus ? " (seu Foco do dia)" : ""}. No fim do ciclo, pergunto
                se você concluiu ou precisa de mais uma sessão.
              </>
            ) : (
              "Sessão sem vínculo: é só focar."
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setLinkChoice(undefined);
              setChoosingOther(false);
            }}
            className="min-h-11 shrink-0 px-2 text-sm font-bold text-[var(--accent)] underline underline-offset-4"
          >
            {linkChoice ? "Trocar" : "Vincular"}
          </button>
        </div>
      )}

      {focusNotice && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2.5 rounded-2xl px-4 py-3.5 ${
            focusNotice.kind === "done" ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--surface)]"
          }`}
        >
          {focusNotice.kind === "done" ? (
            <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
          ) : (
            <Timer size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
          )}
          <p className="min-w-0 flex-1 text-base leading-snug">{focusNotice.text}</p>
        </div>
      )}

      {/* ciclo vinculado (Foco do dia pelo "Focar agora" ou
          pela pergunta acima, ou outra tarefa/hábito): a
          pendência fica nomeada aqui, e no fim o aplicativo
          pergunta se concluiu ou precisa de mais uma sessão */}
      {focusTimer?.dailyFocus && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2.5 rounded-2xl px-4 py-3.5 ${
            focusTimer.dailyFocus.kind === "habito"
              ? "bg-[var(--green-soft)] text-[var(--green)]"
              : "bg-[var(--orange-soft)] text-[var(--orange)]"
          }`}
        >
          <Crosshair size={20} className="mt-0.5 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1 text-base leading-snug">
            <strong>
              {timerLinkIsDaily
                ? `Foco do dia: ${focusTimer.dailyFocus.title}`
                : `Sessão vinculada a: ${focusTimer.dailyFocus.title}`}
            </strong>
            <span className="block text-sm text-[var(--text)]">
              Este ciclo está ligado a esta pendência. Quando o tempo
              terminar, pergunto se você concluiu{" "}
              {timerLinkIsDaily ? "o foco" : "aquilo"} ou precisa de mais
              uma sessão — nada é marcado feito sozinho.
            </span>
          </p>
        </div>
      )}

      {/* blocos ordenáveis do Foco rápido (20/12/2026,
          depois): relógio, hoje/mês e sessões recentes
          trocam de lugar com a ordem salva — resumo ou
          histórico em cima, relógio embaixo, do jeito da
          pessoa. A explicação e a pergunta do vínculo ficam
          fixas acima (a pergunta é a primeira ao abrir);
          "Focar agora" continua caindo direto no relógio,
          onde ele estiver */}
      <BlocosOrdenaveis
        toolLabel="Foco rápido"
        {...blocosOrdenaveisProps(state, setState, "foco-rapido", ["relogio", "resumo", "sessoes"])}
        blocks={[
          {
            id: "relogio",
            label: "Relógio do ciclo",
            node: (
              <>
      {/* timer */}
      <section id="foco-rapido-relogio" aria-label="Timer de foco" className="mt-5 scroll-mt-32 rounded-3xl bg-[var(--surface)] px-5 py-6 text-center">
        <div className="relative mx-auto h-[200px] w-[200px]">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={ringR} fill="none" stroke="var(--border)" strokeWidth="12" />
            <circle
              cx="100"
              cy="100"
              r={ringR}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ringC}
              strokeDashoffset={ringC * (1 - progress)}
              style={{ transition: "stroke-dashoffset 0.5s linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p
              className="text-5xl font-extrabold leading-none tabular-nums"
              style={{ fontFamily: "var(--font-display)" }}
              role="timer"
              aria-label={`${formatClock(focusRemainingSec)} restantes`}
            >
              {formatClock(focusRemainingSec)}
            </p>
            <p className="mt-2 text-sm font-medium text-[var(--dim)]">
              {focusTimer
                ? focusTimer.running
                  ? `focando · sessão de ${focusTimer.minutes} min`
                  : `pausado · sessão de ${focusTimer.minutes} min`
                : "pronto para começar"}
            </p>
          </div>
        </div>

        {/* durações rápidas */}
        <div className="mt-5 flex justify-center gap-2" role="group" aria-label="Duração da sessão">
          {FOCUS_DURATIONS.map((minutes) => {
            const selected = (focusTimer?.minutes ?? focusDuration) === minutes;
            return (
              <button
                key={minutes}
                type="button"
                aria-pressed={selected}
                aria-label={`Sessão de ${minutes} minutos`}
                disabled={Boolean(focusTimer)}
                onClick={(event) => preserveScrollDuring(() => setFocusDuration(minutes), event.currentTarget)}
                className={`rounded-full px-5 py-3 text-base font-bold transition-opacity ${
                  selected
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "bg-[var(--surface-2)] text-[var(--dim)]"
                } ${focusTimer ? "opacity-60" : ""}`}
              >
                {minutes} min
              </button>
            );
          })}
        </div>

        {!focusTimer ? (
          <button
            type="button"
            onClick={() => onStartFocus(focusDuration, linkChoice ?? null)}
            aria-label={`Iniciar sessão de foco de ${focusDuration} minutos${linkChoice ? `, atribuída a ${linkChoice.title}` : ", sem vínculo"}`}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-lg font-extrabold text-[var(--on-accent)] shadow-[0_10px_30px_rgba(0,220,140,0.3)]"
            style={{ fontFamily: "var(--font-display)", paddingTop: 18, paddingBottom: 18 }}
          >
            <Play size={22} strokeWidth={2.6} aria-hidden /> Iniciar foco de {focusDuration} min
          </button>
        ) : (
          <>
            <div className="mt-5 flex gap-3">
              {focusTimer.running ? (
                <button
                  type="button"
                  onClick={onPauseFocus}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] py-4 text-base font-bold"
                >
                  <Pause size={18} aria-hidden /> Pausar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onResumeFocus}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] py-4 text-base font-bold"
                >
                  <Play size={18} aria-hidden /> Continuar
                </button>
              )}
            </div>
            {/* sem botão de concluir: o ciclo só fecha quando o
                tempo acaba; antes disso, pausar ou cancelar */}
            <p className="mt-3 text-sm text-[var(--dim)]">
              Faltam {formatClock(focusRemainingSec)} — o ciclo só é registrado quando o tempo terminar.
            </p>
            <button
              type="button"
              onClick={onCancelFocus}
              className="mt-2 min-h-11 px-3 text-sm text-[var(--dim)] underline underline-offset-4"
            >
              Cancelar sessão sem registrar
            </button>
          </>
        )}
        {/* foco total: antes de começar, o aviso com a lista do
            celular; rodando no automático, o silêncio interno
            fica dito na tela; no manual, idem, sem prometer
            silêncio que não existe */}
        <p className="mt-3 flex items-start justify-center gap-1.5 text-sm leading-snug text-[var(--dim)]">
          <BellOff size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
          <span>
            {!focusTimer
              ? "Antes de começar, mostro a lista do foco total para desligar no celular tudo que tire sua atenção."
              : focusTotalSilences(state)
                ? "Foco total ligado: os avisos internos do Seu Ritmo estão silenciados até o ciclo terminar."
                : focusTotalMode(state) === "manual"
                  ? "Foco total manual: os avisos internos continuam — silenciar tudo é com você, pela lista da Personalização."
                  : "Ciclo pausado: os avisos internos voltaram. Ao continuar, o foco total silencia de novo."}
          </span>
        </p>
        <p className="mt-3 text-sm text-[var(--dim)]">
          O timer continua contando mesmo se você trocar de aba. Também dá para falar: “inicia foco de 25 minutos”.
        </p>
      </section>
              </>
            ),
          },
          {
            id: "resumo",
            label: "Hoje e mês",
            node: (
              <>
      {/* foco de hoje e do mês, lado a lado */}
      <section
        aria-label={`Foco de hoje: ${sessionCountLabel(focusToday.count)}, ${focusToday.minutes} minutos. Foco neste mês: ${sessionCountLabel(focusMonth.count)}, ${focusMonth.minutes} minutos.`}
        className="mt-4 grid grid-cols-2 gap-3"
      >
        <div className="rounded-3xl bg-[var(--surface)] px-4 py-4 text-center">
          <p className="text-sm font-medium text-[var(--dim)]">Hoje</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>
            {focusToday.count}
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {focusToday.count === 1 ? "sessão" : "sessões"} · {focusToday.minutes} min
          </p>
        </div>
        <div className="rounded-3xl bg-[var(--surface)] px-4 py-4 text-center">
          <p className="text-sm font-medium capitalize text-[var(--dim)]">{monthLabel}</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--accent)]" style={{ fontFamily: "var(--font-display)" }}>
            {focusMonth.count}
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {focusMonth.count === 1 ? "sessão" : "sessões"} · {focusMonth.minutes} min
          </p>
        </div>
      </section>
              </>
            ),
          },
          {
            id: "sessoes",
            label: "Sessões recentes",
            node: (
              <>
      {/* histórico recente */}
      <section aria-label="Sessões recentes" className="mt-6">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Sessões recentes</h2>
        {state.focusSessions.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-5 text-center text-base text-[var(--dim)]">
            Nenhuma sessão registrada ainda. A primeira pode ser de 10 minutinhos.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {state.focusSessions.slice(0, 6).map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-4 pr-2"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Timer size={20} aria-hidden />
                </span>
                <span className="min-w-0 flex-1 py-2">
                  <span className="block text-base font-semibold">{s.minutes} min de foco</span>
                  <span className="block text-sm text-[var(--dim)]">concluída {focusDateLabel(s.completedAt, state.simDate)}{s.dailyFocusTitle ? (s.linkedToDailyFocus === false ? ` · ${s.dailyFocusKind === "habito" ? "hábito" : "tarefa"}: ${s.dailyFocusTitle}` : ` · foco do dia: ${s.dailyFocusTitle}`) : ""}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Excluir sessão de foco de ${s.minutes} minutos de ${focusDateLabel(s.completedAt, state.simDate)}`}
                  onClick={() =>
                    setState({ ...state, focusSessions: state.focusSessions.filter((x) => x.id !== s.id) })
                  }
                  className="shrink-0 rounded-full bg-[var(--surface-2)] p-2.5 text-[var(--dim)]"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
              </>
            ),
          }
        ]}
      />
    </main>
  );
}
