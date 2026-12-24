/* Ranking — grupo, amigos e passe do mês; e a página unificada da chama (como funciona + sequência, nomes e evolução). Ranking é só competição: planta e baús moram em Conquistas. No aplicativo real: agregados de pontos no servidor, por temporada. */
import {
Avatar,
BackPill,
AreaTutorialButton,
PersonalizarButton,
PersonalizavelLink,
TabHero,
myInitials
} from "./compartilhado";
import {
freezesBreakdownLabel,
streakFreezesLeft
} from "./congelamentos";
import {
CabecalhoBonito,
ExemploSemana,
PassoDidatico
} from "./chama-explicacao";
import {
TUTORIAL_CHAMA,
TUTORIAL_RANKING
} from "./tutoriais";
import {
DEFAULT_GOAL_TARGET,
GOAL_TARGET_MANY_FROM,
MIN_GOAL_TARGET,
isSimpleMode,
type SimState
} from "./estado";
import {
simulationReferenceDate
} from "./financas-regras";
import {
FLAME_DESCRIPTIONS,
LEVELS,
RhythmFlame,
flameName,
levelInfo
} from "./gamificacao";
import {
ArrowDown,
CalendarX2,
ArrowLeft,
ArrowUp,
Check,
ChevronDown,
ChevronRight,
Crown,
EyeOff, Footprints,
Gem,
Gift,
Lock,
Medal,
Megaphone,
PenLine,
RotateCcw,
ShieldCheck,
Snowflake,
Sparkles,
Star,
Target,
Timer,
Trophy,
Users,
type LucideIcon
} from "lucide-react";
import {
toggleKeepingButtonInPlace
} from "./lista-minimalista";
import {
DIVISIONS,
PASS_STEPS,
PointsTable,
divisionIndexFor
} from "./moedas";
import {
useState
} from "react";

/* ---------- liga: ranking, divisão e passe ---------- */

/* Tocar na chama abre a liga, no estilo do app original mas na linha
   de menos é mais: pouca informação por tela, em três seções —
   Grupo (divisão da temporada, ranking com linha de subida e
   zona de descida e, no final, a explicação do que pontua e os pesos), Amigos nesta
   semana e Passe do mês. Sem chama, sem selo, sem planta e sem
   baú aqui: planta e baús moram em Conquistas, no Eu, separados
   do Ranking (decisão do Maurício), e selo é tudo na área única
   de selos. Quem não quer competir
   sai com um toque e a planta continua crescendo no próprio ritmo. */

export interface RankRow {
  id: string;
  name: string;
  initials: string;
  color: string;
  points: number;
  weekPoints: number;
  level: number;
  isMe: boolean;
}

export function RankAvatar({ row, size = 44 }: { row: RankRow; size?: number }) {
  return (
    <span className="relative shrink-0">
      <Avatar initials={row.initials} color={row.color} size={size} />
      <span
        aria-hidden
        className="absolute -bottom-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--surface-2)] px-0.5 text-2xs font-extrabold text-[var(--accent)] ring-1 ring-[var(--border)]"
      >
        {row.level}
      </span>
    </span>
  );
}

export function PositionBadge({ position }: { position: number }) {
  if (position <= 3) {
    const colors = ["#ffc21c", "#c7d0d8", "#d08a4e"];
    return (
      <span className="flex w-8 shrink-0 flex-col items-center" aria-hidden>
        <Medal size={22} style={{ color: colors[position - 1] }} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="w-8 shrink-0 text-center text-base font-extrabold text-[var(--gold)]"
      style={{ fontFamily: "var(--font-display)" }}
    >
      {position}
    </span>
  );
}

/* Selos de marco (Divisão Prata, Rede de apoio, Safira no
   mês...): vivem na área única de selos, junto dos de
   incentivar/fazer/comunidade e dos de reconhecimento.
   Raridade é só o tamanho do marco: comum, rara, épica. */
export interface MarcoSelo {
  id: string;
  name: string;
  icon: LucideIcon;
  rarity: string;
  rarityColor: string;
  progress: number;
  target: number;
}

export function marcoSelos(state: SimState): MarcoSelo[] {
  const seasonPoints = state.monthPoints ?? 0;
  const cheeredCount = state.friends.filter((f) => f.cheered).length;
  const plant = levelInfo(state.points);
  return [
    { id: "divisao", name: "Divisão Prata", icon: Medal, rarity: "COMUM", rarityColor: "var(--green)", progress: Math.min(seasonPoints, 120), target: 120 },
    { id: "rede", name: "Rede de apoio", icon: Users, rarity: "COMUM", rarityColor: "var(--green)", progress: Math.min(cheeredCount, 3), target: 3 },
    { id: "publicacao", name: "Primeira publicação", icon: Megaphone, rarity: "COMUM", rarityColor: "var(--green)", progress: state.myPosts.length > 0 || state.publishedHabit ? 1 : 0, target: 1 },
    { id: "meta", name: "Meta traçada", icon: Target, rarity: "COMUM", rarityColor: "var(--green)", progress: state.habits.length > 0 ? 1 : 0, target: 1 },
    { id: "treino", name: "Primeiro treino", icon: Footprints, rarity: "COMUM", rarityColor: "var(--green)", progress: state.activities.length > 0 ? 1 : 0, target: 1 },
    { id: "semana", name: "Uma semana de Ritmo", icon: Sparkles, rarity: "COMUM", rarityColor: "var(--green)", progress: Math.min(state.streak, 7), target: 7 },
    { id: "foco", name: "Foco que rende", icon: Timer, rarity: "RARA", rarityColor: "#7fb8e8", progress: Math.min(state.focusSessions.length, 4), target: 4 },
    { id: "revisao", name: "Revisão em dia", icon: PenLine, rarity: "RARA", rarityColor: "#7fb8e8", progress: Math.min(state.reviews.length, 5), target: 5 },
    { id: "nivel5", name: "Nível 5", icon: Star, rarity: "RARA", rarityColor: "#7fb8e8", progress: Math.min(plant.index + 1, 5), target: 5 },
    { id: "safira", name: "Safira no mês", icon: Gem, rarity: "ÉPICA", rarityColor: "#b388ff", progress: Math.min(seasonPoints, 420), target: 420 },
  ];
}

export type RankingTab = "grupo" | "amigos" | "passe";

export function Ranking(props: {
  state: SimState;
  initialTab?: RankingTab;
  onOpenProfile: (id: string) => void;
  onClose: () => void;
  onClaimPass: (step: number, bonus: number) => void;
  onSetCompetition: (value: boolean) => void;
}) {
  const { state } = props;
  const [tab, setTab] = useState<RankingTab>(props.initialTab ?? "grupo");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [justClaimed, setJustClaimed] = useState<number | null>(null);
  const plant = levelInfo(state.points);
  const competing = state.settings.competition !== false;

  /* temporada do mês: ranking e divisão pelos pontos do mês;
     o nível da planta continua sendo a jornada da vida toda */
  const seasonPoints = state.monthPoints ?? 0;
  const rows: RankRow[] = [
    {
      id: "me",
      name: "Você",
      initials: myInitials(state),
      color: "#0b6e4f",
      points: seasonPoints,
      weekPoints: state.weekPoints ?? 0,
      level: plant.index + 1,
      isMe: true,
    },
    ...state.friends.map((f) => ({
      id: f.id,
      name: f.name,
      initials: f.initials,
      color: f.color,
      points: f.monthPoints ?? 0,
      weekPoints: f.weekPoints ?? 0,
      level: levelInfo(f.points).index + 1,
      isMe: false,
    })),
  ];
  const group = [...rows].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  const myPosition = group.findIndex((r) => r.isMe) + 1;
  const leader = group[0];
  const ahead = myPosition > 1 ? group[myPosition - 2] : undefined;
  const promoteCount = Math.max(1, Math.round(group.length * 0.6));
  const demoteFrom = group.length; /* o último desce */
  const divisionIndex = divisionIndexFor(seasonPoints);
  const division = DIVISIONS[divisionIndex] ?? { name: "Bronze", points: 0, color: "#d08a4e", icon: Medal };
  const nextDivision = DIVISIONS[divisionIndex + 1];
  const prevDivision = DIVISIONS[divisionIndex - 1];
  const DivisionIcon = division.icon;

  const ref = simulationReferenceDate(state.simDate);
  const monthName = ref.toLocaleDateString("pt-BR", { month: "long" });
  const lastDay = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(0, lastDay - ref.getDate());

  const week = [...rows].sort(
    (a, b) => b.weekPoints - a.weekPoints || b.points - a.points,
  );
  const myWeekPosition = week.findIndex((r) => r.isMe) + 1;
  const weekAhead = myWeekPosition > 1 ? week[myWeekPosition - 2] : undefined;

  const monthPoints = state.passPoints ?? state.monthPoints ?? 0;
  const claimed = state.passClaimed ?? [];
  const claimedCount = PASS_STEPS.filter((s) => claimed.includes(s.points)).length;
  const nextStep = PASS_STEPS.find((s) => monthPoints < s.points);
  const nextStepIndex = nextStep ? PASS_STEPS.indexOf(nextStep) : PASS_STEPS.length;


  const tabs: { key: RankingTab; label: string; icon: LucideIcon }[] = [
    { key: "grupo", label: "Grupo", icon: Trophy },
    { key: "amigos", label: "Amigos", icon: Users },
    { key: "passe", label: "Passe", icon: Gift },
  ];

  const optOutCard = (
    <section
      aria-label="Você não está participando da competição"
      className="mt-5 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-6 text-center"
    >
      <EyeOff size={34} className="mx-auto text-[var(--dim)]" aria-hidden />
      <p className="mt-3 text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
        Você não está na competição
      </p>
      <p className="mx-auto mt-1 max-w-[300px] text-sm leading-relaxed text-[var(--dim)]">
        Sem ranking e sem comparação: sua planta, seu passe e seus selos
        continuam crescendo no seu ritmo. Para voltar, é só tocar em
        Participar no cartão do topo.
      </p>
    </section>
  );

  return (
    <div
      className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Ranking: o que pontua, divisão e passe do mês"
    >
      <div className="anim-rise mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Voltar"
            className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
          >
            <ArrowLeft size={18} aria-hidden /> Voltar
          </button>
          {/* quem apresenta a área é o topo padrão (TabHero) logo
              abaixo; aqui fica só o voltar */}
        </div>

        {/* topo padrão das áreas (TabHero): explicação rápida e
            botãozinho Saiba mais detalhado no canto. Ranking sem
            chama: aqui é ponto e temporada — a chama mora na
            Hoje, em Conquistas e no histórico próprio */}
        <div className="mt-3">
          <TabHero
            gold
            tutorial={TUTORIAL_RANKING}
            icon={Trophy}
            leftIcon={Users}
            title="Ranking"
            subtitle={
              <>
                {/* explicação curta (20/12/2026): só o essencial no
                    início — o detalhe (tabela de pontos, divisão e
                    passe) mora no Saiba mais e no fim da aba Grupo */}
                Competição de <strong className="text-[var(--text)]">pontos do mês</strong>:
                hábitos, tarefas e o check-in pontuam e fazem você subir de
                posição. Todo mês recomeça.
              </>
            }
          >
          </TabHero>
        </div>

        {/* desativar a competição logo ao entrar, em cima, antes
            das seções (20/12/2026): quem não quer competir não
            precisa rolar até o fim para sair — e desligada, a
            posição some do card da tela inicial, ficando só o
            broto. O mesmo ajuste mora em Eu → Configurações. */}
        <section
          aria-label={
            competing
              ? "Competição ligada: você aparece no ranking do grupo e dos amigos"
              : "Competição desligada: você não aparece no ranking"
          }
          className="mt-3 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3"
        >
          {/* cartão enxuto (20/12/2026): explicação de uma linha e
              botãozinho menor — quem não quer competir entende e
              sai num toque, sem bloco grande no topo */}
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                competing
                  ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "bg-[var(--surface-2)] text-[var(--dim)]"
              }`}
            >
              {competing ? <Trophy size={18} /> : <EyeOff size={18} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-tight">
                {competing ? "Competição ligada" : "Competição desligada"}
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                {competing
                  ? "Não quer competir? Desative e siga no seu ritmo."
                  : "Sem ranking — só o seu broto e a sua chama."}
              </span>
            </span>
            {competing ? (
              <button
                type="button"
                onClick={() => setConfirmLeave(true)}
                aria-expanded={confirmLeave}
                aria-label="Desativar a competição: sair do ranking do grupo e dos amigos"
                className="shrink-0 rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm font-bold text-[var(--text)] ring-1 ring-[var(--border)]"
              >
                Desativar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => props.onSetCompetition(true)}
                aria-label="Voltar a participar da competição do ranking"
                className="btn-primary shrink-0 rounded-full px-3 py-1 text-sm font-extrabold"
              >
                Participar
              </button>
            )}
          </div>
          {competing && confirmLeave && (
            <div
              className="mt-3 rounded-3xl bg-[var(--surface-2)]/60 px-3.5 py-3"
              role="group"
              aria-label="Confirmar desativar a competição"
            >
              <p className="text-sm leading-snug">
                Desativar? Você sai do ranking e a posição some da tela
                inicial. Pode voltar aqui quando quiser.
              </p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    props.onSetCompetition(false);
                    setConfirmLeave(false);
                  }}
                  className="flex-1 rounded-full bg-[var(--surface)] py-2 text-sm font-bold ring-1 ring-[var(--border)]"
                >
                  Desativar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLeave(false)}
                  className="btn-primary flex-1 rounded-full py-2 text-sm font-extrabold"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}
        </section>

        {/* seções claras, pouca informação por tela */}
        <div className="mt-4 grid grid-cols-3 gap-1.5" role="tablist" aria-label="Seções do ranking">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              aria-label={`Seção ${label}`}
              onClick={() => setTab(key)}
              className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 py-2 text-xs font-semibold ${
                tab === key
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              <Icon size={18} aria-hidden />
              {label}
            </button>
          ))}
        </div>

        {tab === "grupo" &&
          (!competing ? (
            optOutCard
          ) : (
            <>

              {/* divisão da temporada e sua posição */}
              <section
                aria-label={`Temporada de ${monthName}, divisão ${division.name}. Você está em ${myPosition}º de ${group.length}, com ${seasonPoints} pontos no mês. Faltam ${daysLeft} dias.`}
                className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
              >
                <div className="flex items-start gap-4">
                  <span
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[var(--surface-2)]"
                    aria-hidden
                  >
                    <DivisionIcon size={36} style={{ color: division.color }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-widest text-[var(--dim)]">
                      Liga · temporada de {monthName}
                    </p>
                    <p className="text-3xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
                      Divisão {division.name}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-[var(--dim)]">
                      <span className="flex items-center gap-1">
                        <Timer size={14} aria-hidden /> Faltam {daysLeft} {daysLeft === 1 ? "dia" : "dias"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={14} aria-hidden /> {group.length} no grupo
                      </span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-4xl font-extrabold leading-none" style={{ fontFamily: "var(--font-display)" }}>
                      {myPosition}º
                    </p>
                    <p className="mt-1 text-sm text-[var(--dim)]">{seasonPoints} pts no mês</p>
                  </div>
                </div>

                <p
                  role="status"
                  className={`mt-4 flex items-start gap-2 rounded-3xl px-4 py-3.5 text-base font-semibold leading-snug ${
                    myPosition >= demoteFrom
                      ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                      : "bg-[var(--green-soft)] text-[var(--green)]"
                  }`}
                >
                  {myPosition === 1 ? (
                    <>
                      <Crown size={20} className="mt-0.5 shrink-0" aria-hidden />
                      Você lidera o grupo{nextDivision ? ` — rumo à divisão ${nextDivision.name}!` : "!"}
                    </>
                  ) : myPosition <= promoteCount ? (
                    <>
                      <ArrowUp size={20} strokeWidth={2.6} className="mt-0.5 shrink-0" aria-hidden />
                      Na zona de subida! Com mais {(ahead?.points ?? 0) - seasonPoints + 1} pontos,
                      você passa à frente de {ahead?.name}.
                    </>
                  ) : myPosition >= demoteFrom ? (
                    <>
                      <ArrowDown size={20} strokeWidth={2.6} className="mt-0.5 shrink-0" aria-hidden />
                      Na zona de descida. Um hábito feito hoje já ajuda a sair dela.
                    </>
                  ) : (
                    <>
                      <ArrowUp size={20} strokeWidth={2.6} className="mt-0.5 shrink-0" aria-hidden />
                      Com mais {(ahead?.points ?? 0) - seasonPoints + 1} pontos, você passa à
                      frente de {ahead?.name} e entra na zona de subida.
                    </>
                  )}
                </p>

                <div className="mt-4 flex items-center justify-between text-sm text-[var(--dim)]">
                  <span>Você: {seasonPoints} pts no mês</span>
                  <span>Líder: {leader?.points ?? 0} pts no mês</span>
                </div>
                <div
                  className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
                  role="progressbar"
                  aria-valuenow={seasonPoints}
                  aria-valuemin={0}
                  aria-valuemax={leader?.points ?? 0}
                  aria-label={`Seus pontos do mês em relação ao líder: ${seasonPoints} de ${leader?.points ?? 0}`}
                >
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{
                      width: `${leader && leader.points > 0 ? Math.min(100, (seasonPoints / leader.points) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-[var(--dim)]">
                  {nextDivision
                    ? `Faltam ${nextDivision.points - seasonPoints} pontos no mês para a divisão ${nextDivision.name}. Sobem os ${promoteCount} primeiros`
                    : "Você está na divisão mais alta"}
                  {prevDivision ? ` · desce o último para ${prevDivision.name}.` : "."}{" "}
                  Todo mês a temporada recomeça e todo mundo parte junto.
                </p>
              </section>

              {/* ranking do grupo */}
              <section aria-label="Ranking do seu grupo na temporada do mês" className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-3 py-4">
                <h3 className="flex items-center gap-2 px-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  <Trophy size={20} className="text-[var(--dim)]" aria-hidden /> Ranking da temporada
                </h3>
                <p className="px-2 pt-1 text-sm text-[var(--dim)]">
                  Os números são pontos só deste mês — a temporada recomeça
                  todo mês. O total da planta fica no Eu.
                </p>
                <ol className="mt-2">
                  {group.map((row, i) => {
                    const position = i + 1;
                    return (
                      <li key={row.id}>
                        {position === promoteCount + 1 && (
                          <p aria-hidden className="flex items-center gap-3 px-2 py-1.5">
                            <span className="h-px flex-1 border-t border-dashed border-[var(--green-fill)]/60" />
                            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--green)]">
                              Linha de subida
                            </span>
                            <span className="h-px flex-1 border-t border-dashed border-[var(--green-fill)]/60" />
                          </p>
                        )}
                        {position === demoteFrom && group.length > promoteCount + 1 && (
                          <p aria-hidden className="flex items-center gap-3 px-2 py-1.5">
                            <span className="h-px flex-1 border-t border-dashed border-[var(--gold)]/70" />
                            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--gold)]">
                              Zona de descida
                            </span>
                            <span className="h-px flex-1 border-t border-dashed border-[var(--gold)]/70" />
                          </p>
                        )}
                        <div
                          aria-label={`${position}º lugar: ${row.name}, nível ${row.level}, ${row.points} pontos no mês${position <= promoteCount ? ", na zona de subida" : position >= demoteFrom ? ", na zona de descida" : ""}`}
                          className={`flex items-center gap-3 rounded-3xl px-2 py-2.5 ${
                            row.isMe ? "bg-[var(--green-soft)] ring-1 ring-[var(--green)]/50" : ""
                          }`}
                        >
                          {/* tocar na pessoa abre o perfil dela (abaixo, avatar+nome) */}
                          <PositionBadge position={position} />
                          {row.isMe ? (
                            <>
                              <RankAvatar row={row} />
                              <span className="min-w-0 flex-1 truncate text-base">
                                <span className="font-extrabold">{row.name}</span>{" "}
                                <span className="text-sm text-[var(--dim)]">Nv {row.level}</span>
                              </span>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => props.onOpenProfile(row.id)}
                              aria-label={`Ver perfil de ${row.name}, ${position}º lugar no ranking`}
                              className="flex min-w-0 flex-1 items-center gap-3 text-left"
                            >
                              <RankAvatar row={row} />
                              <span className="min-w-0 flex-1 truncate text-base">
                                <span className="font-semibold">{row.name}</span>{" "}
                                <span className="text-sm text-[var(--dim)]">Nv {row.level}</span>
                              </span>
                              <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                            </button>
                          )}
                          {position <= promoteCount ? (
                            <ArrowUp size={18} strokeWidth={2.6} className="shrink-0 text-[var(--green)]" aria-hidden />
                          ) : position >= demoteFrom ? (
                            <ArrowDown size={18} strokeWidth={2.6} className="shrink-0 text-[var(--gold)]" aria-hidden />
                          ) : (
                            <span className="w-[18px] shrink-0" aria-hidden />
                          )}
                          <span className="w-14 shrink-0 text-right text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                            {row.points.toLocaleString("pt-BR")}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {/* trilha das divisões */}
                <div className="mt-3 border-t border-[var(--border)] px-1 pt-4" aria-label={`Divisões: você está em ${division.name}`}>
                  <div className="grid grid-cols-8">
                    {DIVISIONS.map((d, i) => {
                      const Icon = d.icon;
                      const current = i === divisionIndex;
                      return (
                        <div
                          key={d.name}
                          className={`flex flex-col items-center gap-1 rounded-2xl px-0.5 py-2 ${
                            current ? "bg-[var(--surface-2)] ring-1 ring-[var(--border)]" : ""
                          }`}
                        >
                          <Icon size={22} style={{ color: d.color }} aria-hidden />
                          <span
                            className="text-center text-2xs font-semibold leading-tight"
                            style={{ color: current ? "var(--text)" : d.color }}
                          >
                            {d.name}
                          </span>
                          {current && <span className="text-2xs leading-none text-[var(--dim)]">você</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* explicação no final: o que pontua e os pesos, depois
                  da divisão e da lista — quem abre o Ranking vê a
                  posição primeiro e a régua fica no fim, para consultar */}
              <section
                aria-label="O que pontua no ranking e os pesos de cada ação"
                className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
              >
                <h3
                  className="flex items-center gap-2 text-lg font-extrabold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  <Sparkles size={20} className="text-[var(--accent)]" aria-hidden />
                  O que pontua — e como sobe
                </h3>
                <ol className="mt-2 space-y-1.5 text-sm leading-relaxed text-[var(--dim)]">
                  <li>
                    <strong className="text-[var(--text)]">1. Faça e pontue.</strong>{" "}
                    Cada ação vale os pontos da tabela abaixo e soma nos seus
                    pontos do mês — é só isso que decide a posição, sem sorteio.
                  </li>
                  <li>
                    <strong className="text-[var(--text)]">2. Passe quem está acima.</strong>{" "}
                    A lista ordena todo mundo pelos pontos do mês: somou mais que
                    a pessoa logo acima, você toma o lugar dela. O cartão da
                    divisão mostra quantos pontos faltam para isso.
                  </li>
                  <li>
                    <strong className="text-[var(--text)]">3. Suba de divisão.</strong>{" "}
                    A divisão sobe quando seus pontos do mês batem a marca da
                    próxima (Bronze, Prata, Ouro, Safira, Esmeralda, Rubi,
                    Diamante e Lenda). No fim do mês, os primeiros do grupo —
                    acima da linha de subida — sobem de divisão, o último desce,
                    e a temporada recomeça para todo mundo junto.
                  </li>
                </ol>
                <PointsTable />
              </section>
            </>
          ))}

        {tab === "amigos" &&
          (!competing ? (
            optOutCard
          ) : (
            <section aria-label="Amigos nesta semana" className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-3 py-4">
              <div className="flex items-baseline justify-between px-2">
                <h3 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  <Users size={20} className="text-[var(--accent)]" aria-hidden /> Amigos nesta semana
                </h3>
                <span className="text-base font-extrabold text-[var(--accent)]">
                  {myWeekPosition}º de {week.length}
                </span>
              </div>
              <p className="mt-1 px-2 text-sm font-semibold text-[var(--gold)]" role="status">
                {myWeekPosition === 1
                  ? "Você lidera a semana entre os amigos!"
                  : (() => {
                      const missing =
                        (weekAhead?.weekPoints ?? 0) - (state.weekPoints ?? 0) + 1;
                      return missing === 1
                        ? `Falta 1 ponto para passar ${weekAhead?.name}.`
                        : `Faltam ${missing} pontos para passar ${weekAhead?.name}.`;
                    })()}
              </p>
              <ol className="mt-2">
                {week.map((row, i) => (
                  <li
                    key={row.id}
                    aria-label={`${i + 1}º lugar na semana: ${row.name}, ${row.weekPoints} pontos`}
                    className={`flex items-center gap-3 rounded-3xl px-2 py-2.5 ${
                      row.isMe ? "bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]/50" : ""
                    }`}
                  >
                    <PositionBadge position={i + 1} />
                    {row.isMe ? (
                      <>
                        <RankAvatar row={row} />
                        <span className="min-w-0 flex-1 truncate text-base font-extrabold">
                          {row.name}
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => props.onOpenProfile(row.id)}
                        aria-label={`Ver perfil de ${row.name}, ${i + 1}º lugar entre os amigos nesta semana`}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <RankAvatar row={row} />
                        <span className="min-w-0 flex-1 truncate text-base font-semibold">
                          {row.name}
                        </span>
                        <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
                      </button>
                    )}
                    <span className="w-14 shrink-0 text-right text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                      {row.weekPoints.toLocaleString("pt-BR")}
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 px-2 text-sm text-[var(--dim)]">
                Pontos de segunda a domingo. Recomeça toda segunda.
              </p>
            </section>
          ))}

        {tab === "passe" && (
          <>
            <section
              aria-label={`Passe de ${monthName}: ${claimedCount} de ${PASS_STEPS.length} degraus resgatados, ${monthPoints} pontos de ação no mês`}
              className="mt-4 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] px-5 py-5"
            >
              <div className="flex items-baseline justify-between">
                <h3 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  <Trophy size={20} className="text-[var(--gold)]" aria-hidden /> Passe de {monthName}
                </h3>
                <span className="text-base font-extrabold text-[var(--gold)]">
                  {claimedCount}/{PASS_STEPS.length}
                </span>
              </div>
              <p className="mt-1.5 text-base text-[var(--dim)]" role="status">
                {justClaimed !== null ? (
                  <span className="font-bold text-[var(--gold)]">
                    Degrau resgatado: +{justClaimed} pontos na sua planta!
                  </span>
                ) : nextStep ? (
                  <>
                    Faltam{" "}
                    <span className="font-extrabold text-[var(--gold)]">
                      {nextStep.points - monthPoints} pontos
                    </span>{" "}
                    para o degrau {nextStepIndex + 1}: +{nextStep.bonus} pontos.
                  </>
                ) : (
                  "Passe completo neste mês. Que constância!"
                )}
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {PASS_STEPS.map((step, i) => {
                  const isClaimed = claimed.includes(step.points);
                  const ready = !isClaimed && monthPoints >= step.points;
                  const StepIcon = i === PASS_STEPS.length - 1 ? Crown : Gift;
                  const cell = (
                    <>
                      <span
                        className={`relative flex h-12 w-12 items-center justify-center rounded-2xl ${
                          isClaimed
                            ? "bg-[var(--gold-soft)] ring-2 ring-[var(--gold)]"
                            : ready
                              ? "bg-[var(--gold-fill)]"
                              : "bg-[var(--surface-2)]"
                        }`}
                      >
                        <StepIcon
                          size={24}
                          className={ready ? "text-[#2b1f02]" : isClaimed ? "text-[var(--gold)]" : "text-[var(--dim)]"}
                          aria-hidden
                        />
                        {isClaimed && (
                          <span aria-hidden className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] text-[#2b1f02]">
                            <Check size={14} strokeWidth={3.4} />
                          </span>
                        )}
                        {!isClaimed && !ready && (
                          <span aria-hidden className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] ring-1 ring-[var(--border)]">
                            <Lock size={12} />
                          </span>
                        )}
                      </span>
                      <span className={`mt-1.5 text-sm font-extrabold leading-none ${ready || isClaimed ? "" : "text-[var(--dim)]"}`}>
                        {step.points.toLocaleString("pt-BR")}
                      </span>
                      <span className="text-xs font-semibold leading-tight text-[var(--gold)]">
                        +{step.bonus}
                      </span>
                      {ready && <span className="text-xs font-extrabold leading-tight text-[var(--gold)]">receber</span>}
                    </>
                  );
                  return ready ? (
                    <button
                      key={step.points}
                      type="button"
                      aria-label={`Resgatar degrau ${i + 1} do passe: ${step.points} pontos do mês, bônus de ${step.bonus} pontos`}
                      onClick={() => {
                        props.onClaimPass(step.points, step.bonus);
                        setJustClaimed(step.bonus);
                      }}
                      className="anim-pop flex flex-col items-center rounded-2xl py-1"
                    >
                      {cell}
                    </button>
                  ) : (
                    <div
                      key={step.points}
                      aria-label={`Degrau ${i + 1} do passe: ${step.points} pontos do mês, bônus de ${step.bonus} pontos${isClaimed ? ", já resgatado" : ", ainda bloqueado"}`}
                      className="flex flex-col items-center py-1"
                    >
                      {cell}
                    </div>
                  );
                })}
              </div>

              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
                role="progressbar"
                aria-valuenow={monthPoints}
                aria-valuemin={0}
                aria-valuemax={nextStep?.points ?? 1000}
                aria-label={`Pontos do mês no passe: ${monthPoints}${nextStep ? ` de ${nextStep.points} para o próximo degrau` : ""}`}
              >
                <div
                  className="h-full rounded-full bg-[var(--gold-fill)] transition-all duration-500"
                  style={{
                    width: `${nextStep ? Math.min(100, (monthPoints / nextStep.points) * 100) : 100}%`,
                  }}
                />
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
                O passe conta só pontos de ação do mês — bônus não desbloqueia o próximo degrau. Todo mês recomeça.
              </p>
            </section>

          </>
        )}


      </div>
    </div>
  );
}

/* Página da chama: como funciona (check-in, dias seguidos,
   congelamento) e a sequência das chamas, nomes e evolução.
   Sem link "Ver explicação detalhada" nem detalhada retraída:
   o detalhe mora no Saiba mais da chama, com as duas abinhas
   Explicação detalhada e Como usar (20/12/2026). */
export function HistoricoChamas(props: {
  state: SimState;
  onClose: () => void;
  onGoEvolution: () => void;
}) {
  const { state } = props;
  const simpleMode = isSimpleMode(state);
  const plant = levelInfo(state.points);
  const freezes = streakFreezesLeft(state);
  const [freezeDetailsOpen, setFreezeDetailsOpen] = useState(false);

  return (
    <div
      className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Sua chama: como funciona, congelamento e sequência das chamas"
    >
      <div className="anim-rise mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36 pt-4">
        <BackPill onBack={props.onClose} />

        <section
          aria-label="Sua chama: como funciona"
          className="mt-3 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 pb-5 pt-4"
        >
          <CabecalhoBonito cor="dourado" icone={<Sparkles size={16} aria-hidden />}>
            Sua chama
          </CabecalhoBonito>
          <div className="mt-4 flex flex-col items-center text-center">
            <RhythmFlame level={plant.index} size={72} pulse />
            <p className="mt-2 text-xl font-extrabold">{flameName(plant.index)}</p>
            <p className="mt-1 max-w-[320px] text-sm leading-relaxed text-[var(--dim)]">
              A chama é a sua constância: ela acende quando você fecha o dia
              cumprindo o combinado de{" "}
              <strong className="text-[var(--text)]">
                {state.goalTarget} {state.goalTarget === 1 ? "hábito" : "hábitos"}
              </strong>{" "}
              no check-in. Esse número é{" "}
              <PersonalizavelLink
                section="chama"
                ariaLabel="Personalizável: abrir a Personalização no cartão da chama, para trocar quantos hábitos fecham o dia"
              >
                personalizável
              </PersonalizavelLink>{" "}
              — o padrão é {DEFAULT_GOAL_TARGET} (dois), o mínimo é {MIN_GOAL_TARGET} (1 hábito só, se você quiser) e o máximo é quantos você quiser; a partir de {GOAL_TARGET_MANY_FROM}, começa a ficar muito hábito.
              Cada dia fechado soma um dia seguido e a chama cresce, da
              Faísca ao Deus da Constância.
            </p>
          </div>
          <ol className="mt-4 space-y-3" aria-label="Como a chama funciona, passo a passo">
            <PassoDidatico cor="verde" numero={1} icone={<Check size={20} aria-hidden />} titulo="Marque os hábitos do dia">
              Na Hoje ou em Hábitos, um toque em cada hábito feito. Juntou o
              combinado do dia, a meta do dia fica verde com check.
            </PassoDidatico>
            <PassoDidatico cor="dourado" numero={2} icone={<Sparkles size={20} aria-hidden />} titulo="O dia fecha e a chama acende">
              Fechar o dia vale +20 pontos e soma um dia seguido. Celebração
              e bônus só na primeira vez do dia.
            </PassoDidatico>
            <PassoDidatico cor="verde" numero={3} icone={<Snowflake size={20} aria-hidden />} titulo="Dia que escapou tem proteção">
              Congelamentos protegem a sequência: 2 por mês, mais +1 guardado
              a cada baú aberto. No dia seguinte você escolhe usar um ou
              recomeçar — nada é gasto sozinho.
            </PassoDidatico>
          </ol>
          <div className="mt-4">
            <ExemploSemana
              titulo="Uma semana no ritmo"
              apoio="fechou o dia de segunda a sexta"
              feitos={["seg", "ter", "qua", "qui", "sex"]}
            />
          </div>
          <AreaTutorialButton
            variant="chip"
            label="Saiba mais: sua chama"
            ariaLabel="Saiba mais: sua chama — explicação detalhada e como usar, passo a passo. Abrir."
            tutorial={TUTORIAL_CHAMA}
          />
          <div className="mt-2 flex justify-center">
            <PersonalizarButton
              section="chama"
              ariaLabel="Personalizar a chama: abrir a Personalização no cartão da chama"
              label="Personalizar esse número"
            />
          </div>
        </section>

        {/* congelamento: resumo curto visível e detalhes
            recolhidos por padrão — "Saber mais" expande */}
        <section
          aria-label="Congelamento: como funciona"
          className="mt-4 rounded-[28px] border border-[#5ec8d8]/35 bg-[var(--surface)] px-4 pb-4 pt-4"
        >
          <CabecalhoBonito cor="dourado" icone={<Snowflake size={16} aria-hidden />}>
            Congelamento
          </CabecalhoBonito>

          <p className="mt-3 rounded-2xl border border-[#5ec8d8]/40 bg-[#5ec8d8]/10 px-4 py-3 text-sm leading-snug text-[var(--dim)]">
            Proteção dos seus dias seguidos:{" "}
            <strong className="text-[var(--text)]">2 por mês</strong>, renovam na
            virada e não acumulam — e{" "}
            <strong className="text-[var(--text)]">+1 guardado a cada baú aberto</strong>,
            que não vence no fim do mês.{" "}
            <strong className="text-[var(--text)]">Nada é gasto sozinho</strong> —
            se um dia escapar, no dia seguinte você escolhe usar um ou recomeçar.
            Você tem {freezes} {freezes === 1 ? "congelamento" : "congelamentos"} (
            {freezesBreakdownLabel(state)}).
          </p>

          <button
            type="button"
            onClick={(event) =>
              toggleKeepingButtonInPlace(event.currentTarget, () =>
                setFreezeDetailsOpen((open) => !open),
              )
            }
            aria-expanded={freezeDetailsOpen}
            aria-controls="congelamento-detalhes"
            aria-label={
              freezeDetailsOpen
                ? "Saber menos: recolher o detalhe do congelamento"
                : "Saber mais: como o congelamento funciona, com exemplo"
            }
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-base font-bold text-[var(--cyan)]"
          >
            {freezeDetailsOpen ? "Saber menos" : "Saber mais"}
            <ChevronDown
              size={18}
              aria-hidden
              className={freezeDetailsOpen ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </button>

          {freezeDetailsOpen && (
            <div id="congelamento-detalhes" className="mt-4">
              <p className="text-sm font-bold">Um exemplo, dia a dia</p>
              <ol className="mt-2 space-y-2" aria-label="Exemplo de como o congelamento funciona">
                <li className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)]/50 p-3">
                  <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)]">
                    <Check size={18} strokeWidth={3} />
                  </span>
                  <span className="text-sm">
                    <strong>Segunda e terça:</strong> cumpriu o mínimo nos dois
                    dias. São 2 dias seguidos.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)]/50 p-3">
                  <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]">
                    <CalendarX2 size={18} />
                  </span>
                  <span className="text-sm">
                    <strong>Quarta:</strong> fez só 1 de {state.goalTarget} hábitos.
                    O dia escapou e a chama não acendeu. Nada é gasto ainda.
                  </span>
                </li>
                <li className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)]/50 p-3">
                  <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5ec8d8]/15 text-[var(--cyan)]">
                    <Snowflake size={18} />
                  </span>
                  <span className="text-sm">
                    <strong>Quinta, ao abrir o aplicativo:</strong> aparece a
                    pergunta — “Você falhou ontem. Quer usar um congelamento?” —
                    mostrando quantos dias seguidos estão em jogo e quantos
                    congelamentos restam. Aí você escolhe:
                  </span>
                </li>
              </ol>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-[var(--surface-2)]/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-base font-extrabold text-[var(--cyan)]">
                    <ShieldCheck size={18} aria-hidden /> Usar 1
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--dim)]">
                    <li>Gasta primeiro o do mês, guardando o de baú.</li>
                    <li>Os 2 dias seguidos ficam mantidos.</li>
                    <li>Cumprir hoje soma o próximo dia: vira 3.</li>
                    <li>Os hábitos de quarta não viram “feitos” e aquele dia não dá pontos.</li>
                  </ul>
                </div>
                <div className="rounded-2xl bg-[var(--surface-2)]/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-base font-extrabold">
                    <RotateCcw size={18} aria-hidden /> Não usar
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[var(--dim)]">
                    <li>Você guarda os congelamentos para outro dia ruim.</li>
                    <li>A sequência recomeça: cumprir hoje vira o dia 1.</li>
                    <li>
                      {simpleMode
                        ? "Seu progresso continua guardado — nada disso se perde."
                        : "Pontos, planta e selos ficam — nada disso se perde."}
                    </li>
                  </ul>
                </div>
              </div>

              <p className="mt-4 text-sm font-bold">As regrinhas</p>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-sm text-[var(--dim)]">
                <li>São 2 congelamentos por mês. Na virada do mês, voltam a ser 2 — os que sobraram do mês não acumulam.</li>
                <li>Abrir um baú guarda +1 congelamento extra, que não vence no fim do mês. Ao usar, gasta primeiro o do mês.</li>
                <li>A pergunta só aparece se havia dias seguidos para proteger e ainda resta congelamento.</li>
                <li>Se você não abrir o aplicativo no dia seguinte, a decisão fica esperando para quando abrir.</li>
                <li>Se escapar outro dia também, cada dia escapado pede a sua decisão — um congelamento por dia, até acabar.</li>
                <li>
                  Sem congelamento restante, a sequência recomeça sem culpa.{" "}
                  {simpleMode ? "O progresso continua guardado." : "Pontos, planta e selos continuam."}
                </li>
                <li>A escolha vale só para aquele dia. No próximo dia que escapar, o aplicativo pergunta de novo, se ainda tiver congelamento.</li>
                <li>Em breve, um amigo vai poder mandar um congelamento para você.</li>
              </ul>
            </div>
          )}
        </section>

        {/* sequência das chamas, como no Meu Ritmo; a última
            chama, no fim, é maior e em destaque — é a chama
            final, o topo da jornada (pedido do Maurício em
            19/12/2026, à noite) */}
        <section
          aria-label="A sequência das chamas"
          className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-4"
        >
          <CabecalhoBonito cor="dourado" icone={<Sparkles size={16} aria-hidden />}>
            A sequência das chamas
          </CabecalhoBonito>
          <p className="mb-3 mt-3 text-sm text-[var(--dim)]">
            Da Faísca ao Deus da Constância, na ordem em que elas aparecem. A
            última, maior no fim, é a{" "}
            <strong className="text-[var(--gold)]">chama final</strong>.
          </p>
          <ol className="space-y-2" aria-label="Sequência das chamas, nomes e evolução">
            {LEVELS.map((level, i) => {
              const atual = i === plant.index;
              const passou = i < plant.index;
              /* a última chama é a chama final: maior, centrada
                 e em destaque no fim da sequência */
              const ultima = i === LEVELS.length - 1;
              return (
                <li
                  key={level.name}
                  aria-current={atual ? "true" : undefined}
                  aria-label={`Chama ${i + 1}, ${flameName(i)}${ultima ? ", a chama final, o topo da jornada" : ""}: ${FLAME_DESCRIPTIONS[i]} ${atual ? "Você está aqui." : passou ? "Conquistada." : `Faltam ${(level.points - state.points).toLocaleString("pt-BR")} pontos.`}`}
                  className={
                    ultima
                      ? "mt-3 flex flex-col items-center gap-3 rounded-[24px] border border-[var(--gold)]/50 px-4 py-5 text-center shadow-[0_14px_40px_rgba(255,170,40,0.20)]"
                      : "flex items-center gap-3.5 rounded-2xl bg-[var(--surface-2)]/50 p-3.5"
                  }
                  style={
                    ultima
                      ? {
                          background:
                            "radial-gradient(300px 200px at 50% 0%, rgba(255,170,40,0.24), transparent 72%), var(--surface-2)",
                          boxShadow: atual
                            ? "0 0 0 2px var(--gold), 0 14px 40px rgba(255,170,40,0.20)"
                            : undefined,
                        }
                      : atual
                        ? { boxShadow: "0 0 0 2px var(--gold)" }
                        : undefined
                  }
                >
                  <span
                    aria-hidden
                    className={
                      ultima
                        ? "relative flex h-[116px] w-[116px] shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)]/70 ring-2 ring-[var(--gold)]/60"
                        : "flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)]/50"
                    }
                  >
                    <RhythmFlame level={i} size={ultima ? 88 : 48} pulse={atual || ultima} />
                    {ultima && (
                      <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--gold-fill)] px-3 py-0.5 text-xs font-extrabold leading-tight text-[#2b1f02] shadow-[0_6px_16px_rgba(255,170,40,0.35)]">
                        chama final
                      </span>
                    )}
                  </span>
                  <span className={ultima ? "min-w-0 pt-1.5" : "min-w-0 flex-1"}>
                    <span
                      className={`flex flex-wrap items-center gap-2 ${ultima ? "justify-center" : ""}`}
                    >
                      <span className={ultima ? "text-xl font-extrabold text-[var(--gold)]" : "text-base font-bold"}>
                        {i + 1}. {flameName(i)}
                      </span>
                      {ultima && (
                        <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-2xs font-extrabold leading-tight text-[var(--gold)] ring-1 ring-[var(--gold)]/50">
                          topo da jornada
                        </span>
                      )}
                      {atual && (
                        <span className="rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-2xs font-extrabold leading-tight text-[#2b1f02]">
                          você está aqui
                        </span>
                      )}
                      {passou && (
                        <span className="flex items-center gap-0.5 text-xs font-bold text-[var(--accent)]">
                          <Check size={14} strokeWidth={3} aria-hidden /> conquistada
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-sm text-[var(--dim)]">
                      {FLAME_DESCRIPTIONS[i]}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-[var(--dim)]">
                      {level.points === 0
                        ? simpleMode
                          ? "desde o começo"
                          : `desde o começo · planta ${level.name}`
                        : simpleMode
                          ? `a partir de ${level.points.toLocaleString("pt-BR")} pontos (${level.marco})`
                          : `a partir de ${level.points.toLocaleString("pt-BR")} pontos · planta ${level.name} (${level.marco})`}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          {!simpleMode && (
            <button
              type="button"
              onClick={props.onGoEvolution}
              aria-label="Ver minha evolução: trilha da planta, pontos, missões e baús"
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-1 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-base font-bold text-[var(--accent)]"
            >
              Ver minha evolução <ChevronRight size={16} aria-hidden />
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
