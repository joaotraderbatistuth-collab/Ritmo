/* Desafios entre amigos — tela dentro do Juntos. Regras em areas/desafios-regras.ts. */
import { TUTORIAL_DESAFIOS } from "./tutoriais";
import { challengeDeadlineLabel, CHALLENGE_BONUS, CHALLENGE_TITLE_IDEAS, activeChallenges, challengeBonusForDays, challengeMetricDef, challengeMetricUnit, challengePeriodDef, challengePeriodEnd, challengeProgress, claimableChallenges, customMetricTarget, daysBetweenKeys, formatChallengeValue, isChallengeActive, myChallengeWins, occurrencesInPeriod, planTarget, questMetricValue, questTargetFor, regularityLabel, type ChallengeMetric, type ChallengeParticipant, type ChallengePeriod, type FriendChallenge } from "./desafios-regras";
import {
revealCreateForm
} from "./atalhos-criacao";

import {
mondayKeyOf
} from "./atividades-regras";
import { Avatar, BotaoAdicionarTopo, AreaTutorialButton, myInitials, myPhoto } from "./compartilhado";
import {
type SimState
} from "./estado";

import { Check, Heart, Trophy, X } from "lucide-react";
import {
type Friend
} from "./pessoas";
import {
useEffect,
useState
} from "react";
import {
applyGain,
bumpMission
} from "./recompensas";
import { DesafiosFormulario } from "./desafios-formulario";
import { DesafiosLista } from "./desafios-lista";

/* ---------- desafios entre amigos (dentro do Juntos) ----------
   Cada um cumpre a própria meta da semana e quem cumpre ganha o
   bônus — sem competição direta, todo mundo pode ganhar. Meu
   progresso vem do hábito ligado, ao vivo; o dos amigos avança na
   virada do dia. Incentivar continua valendo aqui dentro. */
export function ChallengesSection({
  state,
  setState,
  onCheer,
  onOpenProfile,
  createNonce = 0,
  onCreateConsumed,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onCheer: (id: string, message?: string) => void;
  onOpenProfile: (id: string) => void;
  /* "+" → Desafio: abre direto o formulário de criar desafio */
  createNonce?: number;
  onCreateConsumed?: () => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  useEffect(() => {
    if (!createNonce) return;
    setFormOpen(true);
    revealCreateForm("criar-desafio");
    onCreateConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createNonce]);
  const [titleIdea, setTitleIdea] = useState<string>(CHALLENGE_TITLE_IDEAS[0] ?? "Desafio da semana");
  const [addingTitle, setAddingTitle] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [habitId, setHabitId] = useState<string | null>(null);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState<string | null>(null);
  const [justClaimed, setJustClaimed] = useState<string | null>(null);
  /* criador por tempo × atividade */
  const [createMode, setCreateMode] = useState<"tempo" | "habito">("tempo");
  const [questPeriod, setQuestPeriod] = useState<ChallengePeriod>("semana");
  const [questMetric, setQuestMetric] = useState<ChallengeMetric>("corrida");
  const [questFriendIds, setQuestFriendIds] = useState<string[]>([]);
  /* "criar uma nova": duração e atividade fora da lista */
  const [questDays, setQuestDays] = useState(10);
  const [customMetricName, setCustomMetricName] = useState("");
  /* nome do desafio é da pessoa (opcional): sem nome fixo tipo
     "corrida 20 km" — vazio, vira "tempo de atividade" */
  const [questName, setQuestName] = useState("");
  const [customMetricUnit, setCustomMetricUnit] = useState("vezes");
  /* campos personalizáveis ao criar: meta total escolhida (null =
     a sugerida pela tabela), regularidade em vezes por semana
     (0 = no seu ritmo) e quanto de cada vez (texto, opcional) */
  const [questTargetCustom, setQuestTargetCustom] = useState<number | null>(null);
  const [questTimesPerWeek, setQuestTimesPerWeek] = useState(0);
  const [questPerTime, setQuestPerTime] = useState("");
  /* combinado de cada um: quantas vezes na semana eu me comprometo
     (null = a meta do hábito escolhido) */
  const [habitTimesPerWeek, setHabitTimesPerWeek] = useState<number | null>(null);
  /* atividades que a pessoa já criou voltam para a lista */
  const myCustomMetrics = [
    ...new Map(
      state.challenges
        .filter((c) => c.metric === "personalizada" && c.metricLabel)
        .map((c) => [
          c.metricLabel?.toLowerCase() ?? "",
          { label: c.metricLabel ?? "", unit: c.metricUnit ?? "vezes" },
        ]),
    ).values(),
  ];

  const currentWeek = mondayKeyOf(state.simDate);
  const active = activeChallenges(state);
  const past = state.challenges
    .filter((c) => !isChallengeActive(state, c))
    .slice(-4)
    .reverse();
  const claimable = claimableChallenges(state);
  const claimableBonus = claimable.reduce((sum, c) => sum + c.bonus, 0);
  const wins = myChallengeWins(state);
  const habitsInChallenge = new Set(
    active.flatMap((c) =>
      c.participants.filter((p) => p.id === "me" && p.habitId).map((p) => p.habitId as string),
    ),
  );
  const daysLeftInWeek = 7 - ((new Date(`${state.simDate}T12:00:00`).getDay() + 6) % 7);

  function friendGoal(friend: Friend): { label: string; target: number } {
    const label = friend.goals?.[0] ?? "Cumprir a própria meta da semana";
    const times = label.match(/(\d+)\s*x/i);
    const wanted = times ? Number(times[1]) : /todo dia/i.test(label) ? 7 : 3;
    const target = Math.max(1, Math.min(wanted, daysLeftInWeek));
    return {
      label: target < wanted ? `${label} · ${target}x no resto da semana` : label,
      target,
    };
  }

  function createChallenge() {
    const title = addingTitle ? customTitle.trim() : titleIdea;
    const habit = state.habits.find((h) => h.id === habitId);
    if (!title) {
      setFormError("Dê um nome ao desafio, ou escolha uma das ideias.");
      return;
    }
    if (!habit) {
      setFormError("Escolha qual é a sua meta neste desafio.");
      return;
    }
    if (friendIds.length === 0) {
      setFormError("Chame pelo menos um amigo para o desafio.");
      return;
    }
    /* regularidade escolhida na criação; nunca abaixo do que já
       foi feito na semana, para o desafio não nascer cumprido */
    const myTimes = Math.min(
      7,
      Math.max(habit.weekDone + 1, habitTimesPerWeek ?? habit.weekTarget),
    );
    const challenge: FriendChallenge = {
      id: `desafio-${Date.now()}`,
      title,
      weekKey: currentWeek,
      bonus: CHALLENGE_BONUS,
      timesPerWeek: myTimes,
      participants: [
        {
          id: "me",
          goalLabel: `${habit.name} ${myTimes}x na semana`,
          habitId: habit.id,
          done: habit.weekDone,
          target: myTimes,
        },
        ...state.friends
          .filter((f) => friendIds.includes(f.id))
          .map((friend) => {
            const goal = friendGoal(friend);
            return {
              id: friend.id,
              goalLabel: goal.label,
              done: friend.doneToday ? 1 : 0,
              target: goal.target,
            };
          }),
      ],
    };
    setState({ ...state, challenges: [...state.challenges, challenge] });
    setFormOpen(false);
    setHabitId(null);
    setHabitTimesPerWeek(null);
    setFriendIds([]);
    setCustomTitle("");
    setAddingTitle(false);
    setFormError(null);
    setJustCreated(`Desafio “${title}” criado! A turma recebe o convite no aparelho dela. Vale até domingo.`);
  }

  /* desafio por tempo × atividade: duração e atividade escolhidas,
     meta e bônus vêm da tabela; meu progresso anda sozinho a partir
     dos dados reais (corrida, foco, tarefas...), amigos no ritmo
     deles na virada do dia. Sozinho ou com a turma — mesma meta
     para todos, cada um no seu ritmo, todo mundo pode ganhar. */
  function createQuest() {
    const isCustomPeriod = questPeriod === "personalizado";
    const isCustomMetric = questMetric === "personalizada";
    const periodDef = challengePeriodDef(questPeriod);
    const metricDef = challengeMetricDef(questMetric);
    const days = Math.min(365, Math.max(2, Math.floor(questDays) || 0));
    if (isCustomPeriod && (!questDays || questDays < 2 || questDays > 365)) {
      setFormError("Escolha uma duração de 2 dias até um ano — três meses são 90 dias, seis meses são 180.");
      return;
    }
    const metricLabel = isCustomMetric ? customMetricName.trim() : metricDef?.label;
    const metricUnit = isCustomMetric
      ? customMetricUnit.trim() || "vezes"
      : metricDef?.unit;
    if (!metricLabel || !metricUnit) {
      setFormError("Dê um nome à atividade nova, ex.: tocar violão, nadar no rio, escrever no caderno.");
      return;
    }
    const bonus = isCustomPeriod
      ? challengeBonusForDays(days)
      : (periodDef?.bonus ?? CHALLENGE_BONUS);
    /* meta personalizável: vale a escolhida; sem escolha, a
       sugerida pela tabela para o tempo e a atividade */
    const suggestedTarget = isCustomMetric
      ? customMetricTarget(questPeriod, days)
      : metricDef
        ? questTargetFor(metricDef, questPeriod, days)
        : 1;
    const target = questTargetCustom ?? suggestedTarget;
    if (!Number.isFinite(target) || target <= 0) {
      setFormError("A meta precisa ser maior que zero. Ajuste o número ou volte para a meta sugerida.");
      return;
    }
    const perTimeNumber = Number(questPerTime.replace(",", "."));
    const perTime =
      questPerTime.trim() && Number.isFinite(perTimeNumber) && perTimeNumber > 0
        ? perTimeNumber
        : undefined;
    if (questPerTime.trim() && perTime === undefined) {
      setFormError("O quanto de cada vez precisa ser um número maior que zero — ou deixe o campo vazio.");
      return;
    }
    const timesPerWeek = questPeriod === "hoje" ? 0 : questTimesPerWeek;
    if (
      active.some(
        (c) =>
          c.kind === "tempo-atividade" &&
          c.metric === questMetric &&
          c.period === questPeriod &&
          (!isCustomMetric ||
            c.metricLabel?.toLowerCase() === metricLabel.toLowerCase()) &&
          (!isCustomPeriod || c.periodDays === days) &&
          /* mesmo tempo e atividade com meta ou regularidade
             diferentes é outro desafio, e pode */
          (c.participants.find((part) => part.id === "me")?.target ?? 0) === target &&
          (c.timesPerWeek ?? 0) === timesPerWeek,
      )
    ) {
      setFormError("Já tem um desafio assim rolando, com essa meta e essa regularidade. Cumpre esse primeiro — ou muda a meta, a regularidade, o tempo ou a atividade.");
      return;
    }
    const periodLabel = isCustomPeriod ? `${days} dias` : (periodDef?.label ?? "Semana inteira");
    const title =
      questName.trim() || `${periodLabel} de ${metricLabel.toLowerCase()}`;
    const planParts: string[] = [];
    if (perTime) {
      planParts.push(`${formatChallengeValue(perTime, metricUnit)} ${metricUnit} por vez`);
    }
    if (timesPerWeek > 0) planParts.push(regularityLabel(timesPerWeek));
    const goalLabel = `${formatChallengeValue(target, metricUnit)} ${metricUnit} de ${metricLabel.toLowerCase()}${planParts.length > 0 ? ` · ${planParts.join(", ")}` : ""}`;
    const challenge: FriendChallenge = {
      id: `desafio-${Date.now()}`,
      title,
      weekKey: currentWeek,
      bonus,
      kind: "tempo-atividade",
      metric: questMetric,
      period: questPeriod,
      periodDays: isCustomPeriod ? days : undefined,
      metricLabel: isCustomMetric ? metricLabel : undefined,
      metricUnit: isCustomMetric ? metricUnit : undefined,
      timesPerWeek: timesPerWeek > 0 ? timesPerWeek : undefined,
      perTime,
      startDate: state.simDate,
      endDate: challengePeriodEnd(questPeriod, state.simDate, days),
      baseline: isCustomMetric ? 0 : questMetricValue(state, questMetric),
      participants: [
        { id: "me", goalLabel, done: 0, target },
        ...state.friends
          .filter((f) => questFriendIds.includes(f.id))
          .map((friend) => ({ id: friend.id, goalLabel, done: 0, target })),
      ],
    };
    setState({ ...state, challenges: [...state.challenges, challenge] });
    setFormOpen(false);
    setQuestFriendIds([]);
    setQuestTargetCustom(null);
    setQuestTimesPerWeek(0);
    setQuestPerTime("");
    setQuestName("");
    setFormError(null);
    setJustCreated(
      `Desafio “${title}” criado: ${goalLabel}, ${challengeDeadlineLabel(state, challenge)}.${
        isCustomMetric
          ? " Registre no cartão do desafio, uma vez por dia."
          : " Seu progresso anda sozinho conforme você faz."
      }`,
    );
  }

  /* atividade personalizada: registro manual, uma vez por dia */
  function registerCustomDay(challenge: FriendChallenge) {
    setState({
      ...state,
      challenges: state.challenges.map((c) =>
        c.id === challenge.id
          ? {
              ...c,
              participants: c.participants.map((p) =>
                p.id === "me" && p.lastDoneDate !== state.simDate
                  ? {
                      ...p,
                      done: Math.min(p.target, p.done + 1),
                      lastDoneDate: state.simDate,
                    }
                  : p,
              ),
            }
          : c,
      ),
    });
  }

  function claimBonus(challenge: FriendChallenge) {
    setState(
      applyGain(
        {
          ...state,
          /* cumprir desafio também alimenta a missão da semana */
          missions: bumpMission(state, "challenge"),
          challenges: state.challenges.map((c) =>
            c.id === challenge.id
              ? {
                  ...c,
                  participants: c.participants.map((p) =>
                    p.id === "me" ? { ...p, rewarded: true } : p,
                  ),
                }
              : c,
          ),
        },
        challenge.bonus,
        "bonus",
      ),
    );
    setJustClaimed(challenge.id);
  }

  /* vitória do desafio vira conquista nas Vitórias, uma vez só e
     sem ponto extra — o bônus já foi o prêmio */
  function shareChallengeWin(challenge: FriendChallenge) {
    const mine = challenge.participants.find((p) => p.id === "me");
    if (!mine || mine.sharedWin) return;
    const closeFriends = state.friends.filter((f) => f.close);
    const cheerers = (closeFriends.length > 0 ? closeFriends : state.friends).slice(0, 2);
    setState({
      ...state,
      myPosts: [
        {
          id: `post-${Date.now()}`,
          title: `Cumpri o desafio ${challenge.title}`,
          phrase: `${mine.goalLabel} · +${challenge.bonus} pontos`,
          icon: "meditate",
          photoDataUrl: null,
          source: `challenge:${challenge.id}`,
          received: cheerers.map((f, i) => ({
            from: f.name.split(" ")[0] ?? f.name,
            message: i === 0 ? "Desafio cumprido! Parabéns!" : "Que constância bonita!",
          })),
        },
        ...state.myPosts,
      ],
      challenges: state.challenges.map((c) =>
        c.id === challenge.id
          ? {
              ...c,
              participants: c.participants.map((p) =>
                p.id === "me" ? { ...p, sharedWin: true } : p,
              ),
            }
          : c,
      ),
    });
    setJustCreated(`Sua vitória no desafio “${challenge.title}” entrou nas Vitórias. A turma já está incentivando!`);
  }

  function participantRow(challenge: FriendChallenge, participant: ChallengeParticipant) {
    const progress = challengeProgress(state, participant, challenge);
    const friend =
      participant.id === "me" ? undefined : state.friends.find((f) => f.id === participant.id);
    const name = participant.id === "me" ? "Você" : (friend?.name ?? state.pessoasPublicas?.[participant.id]?.name ?? "Amigo");
    const missing = Math.max(0, progress.target - progress.done);
    return (
      <li key={participant.id} className="flex items-center gap-3 py-2.5">
        {friend ? (
          <button
            type="button"
            onClick={() => onOpenProfile(friend.id)}
            aria-label={`Ver perfil de ${friend.name}`}
            className="shrink-0 rounded-full"
          >
            <Avatar initials={friend.initials} color={friend.color} size={42} />
          </button>
        ) : (
          <span className="shrink-0 rounded-full ring-2 ring-[var(--gold)]" role="img" aria-label="Você neste desafio">
            <Avatar initials={myInitials(state)} color="#0b6e4f" size={42} photoUrl={myPhoto(state)} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-base font-semibold leading-snug">
            {friend ? (
              <button
                type="button"
                onClick={() => onOpenProfile(friend.id)}
                aria-label={`Ver perfil de ${friend.name}`}
                className="min-h-0 font-semibold underline decoration-dotted underline-offset-2"
              >
                {name}
              </button>
            ) : (
              name
            )}
            <span className="text-sm font-medium text-[var(--dim)]">{participant.goalLabel}</span>
          </p>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuenow={Math.round(Math.min(progress.done, progress.target))}
            aria-valuemin={0}
            aria-valuemax={progress.target}
            aria-label={`Progresso de ${name} no desafio ${challenge.title}: ${formatChallengeValue(Math.min(progress.done, progress.target), challengeMetricUnit(challenge))} de ${formatChallengeValue(progress.target, challengeMetricUnit(challenge))}${challengeMetricUnit(challenge) ? ` ${challengeMetricUnit(challenge)}` : ""}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${progress.completed ? "bg-[var(--gold-fill)]" : "bg-[var(--accent)]"}`}
              style={{ width: `${Math.min(100, (progress.done / progress.target) * 100)}%` }}
            />
          </div>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {progress.completed ? (
              <span className="font-bold text-[var(--gold)]">
                Meta cumprida · +{challenge.bonus} pontos
                {participant.id === "me" && participant.rewarded ? " · bônus resgatado" : ""}
              </span>
            ) : (
              `${formatChallengeValue(Math.min(progress.done, progress.target), challengeMetricUnit(challenge))} de ${formatChallengeValue(progress.target, challengeMetricUnit(challenge))}${challengeMetricUnit(challenge) ? ` ${challengeMetricUnit(challenge)}` : ""} · faltam ${formatChallengeValue(missing, challengeMetricUnit(challenge))}${challengeMetricUnit(challenge) ? ` ${challengeMetricUnit(challenge)}` : ""}`
            )}
          </p>
        </div>
        {participant.id === "me" && progress.completed && !participant.rewarded ? (
          <button
            type="button"
            onClick={() => claimBonus(challenge)}
            aria-label={`Resgatar bônus de ${challenge.bonus} pontos do desafio ${challenge.title}: você cumpriu sua meta`}
            className="anim-pop shrink-0 rounded-full bg-[var(--gold-fill)] px-3.5 py-2.5 text-sm font-extrabold text-[#2b1f02]"
          >
            Receber +{challenge.bonus} agora
          </button>
        ) : friend && !friend.cheered ? (
          <button
            type="button"
            onClick={() => onCheer(friend.id)}
            aria-label={`Incentivar ${friend.name} no desafio ${challenge.title}`}
            className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-2)] px-3 py-2.5 text-sm font-bold text-[var(--accent)]"
          >
            <Heart size={16} aria-hidden /> Incentivar
          </button>
        ) : friend ? (
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-[var(--green)]">
            <Check size={16} strokeWidth={3} aria-hidden /> Incentivado
          </span>
        ) : null}
      </li>
    );
  }

  const questPeriodDef = challengePeriodDef(questPeriod);
  const questMetricDef = challengeMetricDef(questMetric);
  const questPeriodLabel =
    questPeriod === "personalizado"
      ? questDays >= 60
        ? `${questDays} dias (${Math.round(questDays / 30)} meses)`
        : `${questDays || 0} dias`
      : (questPeriodDef?.label ?? "");
  const questMetricLabel =
    questMetric === "personalizada"
      ? customMetricName.trim() || "atividade nova"
      : (questMetricDef?.label ?? "");
  const questBonus =
    questPeriod === "personalizado"
      ? challengeBonusForDays(Math.min(365, Math.max(2, questDays || 2)))
      : (questPeriodDef?.bonus ?? 0);
  const questSuggestedTarget =
    questMetric === "personalizada"
      ? customMetricTarget(questPeriod, questDays)
      : questMetricDef
        ? questTargetFor(questMetricDef, questPeriod, questDays)
        : 0;
  const questTarget = questTargetCustom ?? questSuggestedTarget;
  const questUnit =
    questMetric === "personalizada"
      ? customMetricUnit.trim() || "vezes"
      : (questMetricDef?.unit ?? "");
  /* dias que o período cobre, para o plano (de cada vez ×
     regularidade) calcular a meta total */
  const questDaysCount =
    daysBetweenKeys(
      state.simDate,
      challengePeriodEnd(
        questPeriod,
        state.simDate,
        Math.min(365, Math.max(2, questDays || 2)),
      ),
    ) + 1;
  const questPerTimeNumber = Number(questPerTime.replace(",", "."));
  const questPlanTarget =
    questPerTime.trim() && Number.isFinite(questPerTimeNumber)
      ? planTarget(questPerTimeNumber, questTimesPerWeek, questDaysCount, questUnit)
      : null;
  const questOccurrences = occurrencesInPeriod(questTimesPerWeek, questDaysCount);
  const questTargetStep = questUnit === "km" ? 0.5 : questUnit === "min" ? 5 : 1;
  const questTargetLabel =
    questUnit === "km"
      ? "Distância total no período"
      : questUnit === "min"
        ? "Tempo total no período"
        : "Meta total no período";
  const questPerTimeLabel =
    questMetric === "personalizada"
      ? "Quanto de cada vez"
      : (questMetricDef?.perTimeLabel ?? "Quanto de cada vez");

  return (
    <section aria-label="Desafios" className="mt-4">
      {/* placar dos desafios: rolando, cumpridos e bônus esperando */}
      <div className="rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              <Trophy size={20} className="text-[var(--gold)]" aria-hidden /> Desafios
            </h2>
            <div className="mt-2 rounded-2xl border border-[var(--gold)]/45 bg-[var(--gold-soft)]/35 px-4 py-3">
              <p className="text-sm leading-snug text-[var(--dim)]">
                Por tempo e por atividade, sozinho ou com a turma. Quem cumpre o
                próprio combinado ganha o bônus — sem competir com ninguém: todo
                mundo pode ganhar. Duelo de quiz fica em Jogos.
              </p>
            </div>
            <AreaTutorialButton
              variant="chip"
              icon={Trophy}
              label="Saiba mais: Desafios"
              ariaLabel="Saiba mais: Desafios — explicação detalhada e como usar, passo a passo. Abrir."
              tutorial={TUTORIAL_DESAFIOS}
            />
          </div>
        </div>
      </div>
      {/* criar logo abaixo da explicação simples, antes do
          placar e dos desafios (padrão de todas as áreas) */}
      {!formOpen && (
        <BotaoAdicionarTopo
          label="Criar desafio"
          ariaLabel="Criar desafio: vai direto ao formulário de novo desafio"
          onClick={() => {
            setFormOpen(true);
            revealCreateForm("criar-desafio");
          }}
        />
      )}
      <div className="mt-4 rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] px-4 py-4">
        <div className="grid grid-cols-3 gap-2.5" aria-label="Seu placar nos desafios">
          <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
            <p className="text-xl font-extrabold leading-none">{active.length}</p>
            <p className="mt-1 text-xs font-medium text-[var(--dim)]">rolando agora</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-center">
            <p className="text-xl font-extrabold leading-none text-[var(--gold)]">{wins}</p>
            <p className="mt-1 text-xs font-medium text-[var(--dim)]">
              {wins === 1 ? "desafio cumprido" : "desafios cumpridos"}
            </p>
          </div>
          <div className={`rounded-2xl px-3 py-2.5 text-center ${claimableBonus > 0 ? "bg-[var(--gold-soft)]" : "bg-[var(--surface-2)]"}`}>
            <p className={`text-xl font-extrabold leading-none ${claimableBonus > 0 ? "text-[var(--gold)]" : ""}`}>
              {claimableBonus > 0 ? `+${claimableBonus}` : "0"}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--dim)]">bônus esperando</p>
          </div>
        </div>
        {claimableBonus > 0 && (
          <p role="status" className="anim-pop mt-3 rounded-2xl bg-[var(--gold-soft)] px-3.5 py-2.5 text-sm font-bold text-[var(--gold)]">
            Você cumpriu {claimable.length === 1 ? "um desafio" : `${claimable.length} desafios`}!
            Resgate +{claimableBonus} pontos no cartão {claimable.length === 1 ? "dele" : "deles"} aqui embaixo.
          </p>
        )}
      </div>

      {justCreated && !formOpen && (
        <div role="status" className="anim-pop mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[var(--green-soft)] px-3.5 py-3">
          <p className="text-sm font-medium text-[var(--green)]">
            {justCreated}
          </p>
          <button
            type="button"
            aria-label="Fechar aviso de desafio criado"
            onClick={() => setJustCreated(null)}
            className="shrink-0 rounded-full p-1.5 text-[var(--green)]"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      )}

      <DesafiosFormulario formOpen={formOpen} createMode={createMode} setCreateMode={setCreateMode} setFormError={setFormError} questPeriod={questPeriod} setQuestPeriod={setQuestPeriod} setQuestTargetCustom={setQuestTargetCustom} questDays={questDays} setQuestDays={setQuestDays} questMetric={questMetric} setQuestMetric={setQuestMetric} myCustomMetrics={myCustomMetrics} customMetricName={customMetricName} setCustomMetricName={setCustomMetricName} setCustomMetricUnit={setCustomMetricUnit} customMetricUnit={customMetricUnit} questUnit={questUnit} questName={questName} setQuestName={setQuestName} questPeriodLabel={questPeriodLabel} questMetricLabel={questMetricLabel} questTargetLabel={questTargetLabel} questTargetStep={questTargetStep} questTarget={questTarget} questSuggestedTarget={questSuggestedTarget} questTargetCustom={questTargetCustom} questTimesPerWeek={questTimesPerWeek} setQuestTimesPerWeek={setQuestTimesPerWeek} questPerTimeLabel={questPerTimeLabel} questPerTime={questPerTime} setQuestPerTime={setQuestPerTime} questPlanTarget={questPlanTarget} questOccurrences={questOccurrences} questPerTimeNumber={questPerTimeNumber} state={state} questFriendIds={questFriendIds} setQuestFriendIds={setQuestFriendIds} questPeriodDef={questPeriodDef} questBonus={questBonus} formError={formError} setFormOpen={setFormOpen} createQuest={createQuest} addingTitle={addingTitle} titleIdea={titleIdea} setAddingTitle={setAddingTitle} setTitleIdea={setTitleIdea} customTitle={customTitle} setCustomTitle={setCustomTitle} habitsInChallenge={habitsInChallenge} habitId={habitId} setHabitId={setHabitId} setHabitTimesPerWeek={setHabitTimesPerWeek} habitTimesPerWeek={habitTimesPerWeek} friendIds={friendIds} setFriendIds={setFriendIds} createChallenge={createChallenge} />

      <DesafiosLista active={active} formOpen={formOpen} setFormOpen={setFormOpen} state={state} justClaimed={justClaimed} participantRow={participantRow} registerCustomDay={registerCustomDay} shareChallengeWin={shareChallengeWin} setState={setState} past={past} claimBonus={claimBonus} />
    </section>
  );
}

