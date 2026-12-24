/* Minha evolução — planta/broto com o topo padronizado igual ao das outras áreas (TabHero com explicação rápida e tutorial no canto, pedido do Maurício em 19/12/2026, à noite: o topo do broto não estava legal), cartão da planta no mesmo desenho do cartão da chama e explicação detalhada em cartão próprio ("Como a evolução funciona", passos numerados com exemplos, igual à chama), depois trilha, como cresce, missões da semana, baús e recompensas, nesta ordem. Réguas em areas/moedas.tsx e areas/gamificacao.tsx; peças visuais em areas/chama-explicacao.tsx. */
import {
type SimState
} from "./estado";
import {
LEVELS,
PlantIcon,
RhythmFlame,
flameName,
levelInfo
} from "./gamificacao";
import {
BlocosOrdenaveis,
blocosOrdenaveisProps
} from "./blocos-ordenaveis";
import {
BackPill,
TabHero
} from "./compartilhado";
import {
TUTORIAL_EVOLUCAO
} from "./tutoriais";
import {
CabecalhoBonito
} from "./chama-explicacao";
import {
freezesBreakdownLabel,
streakFreezesLeft
} from "./congelamentos";
import {
Check,
ChevronRight,
Gift,
Leaf,
Snowflake,
Sparkles,
Sprout,
Target,
Ticket
} from "lucide-react";
import {
CHEST_CHAIN_WEEKS,
CHEST_MIN_LEVEL_INDEX,
ChestIcon,
PointsTable,
WEEKLY_MISSIONS,
type MissionId,
type RewardChest
} from "./moedas";
import {
type Tab,
type ToolView
} from "./navegacao-e-voz";
import {
type Friend
} from "./pessoas";
import {
type PeoplePrefs
} from "./pessoas-reconhecimento";
import {
useEffect,
useState
} from "react";
import {
nextChestInfo,
rewardChests
} from "./recompensas";

/* ---------- evolução e missões (olhinho no topo da Hoje) ---------- */

/* A trilha da planta e as missões que fazem ela crescer: é a pessoa
   vendo a própria evolução e o próximo passo (a liga fica na chama). */
export function Evolution(props: {
  state: SimState;
  /* salvar a ordem dos blocos (Reordenar blocos) */
  setState: (s: SimState) => void;
  initialSection?: string | null;
  onClose: () => void;
  onClaimMission: (id: MissionId) => void;
  onOpenChest: (chest: RewardChest) => void;
  onGo: (tab: Tab, tool?: ToolView) => void;
}) {
  const { state } = props;
  const info = levelInfo(state.points);
  const [justClaimed, setJustClaimed] = useState<MissionId | null>(null);
  const [justOpenedId, setJustOpenedId] = useState<string | null>(null);
  const allChests = rewardChests(state);
  const waitingChests = allChests.filter((chest) => !state.openedChests.includes(chest.id));
  /* recompensas abertas: retrato guardado + baús abertos de versões
     anteriores; o cupom não some se um tracinho da semana desfizer depois */
  const openedRewardChests = [
    ...state.openedRewards,
    ...allChests.filter(
      (chest) =>
        state.openedChests.includes(chest.id) &&
        !state.openedRewards.some((r) => r.id === chest.id),
    ),
  ];
  const justOpenedChest = openedRewardChests.find((chest) => chest.id === justOpenedId) ?? null;
  const nextChest = nextChestInfo(state);
  /* vindo da linha Baús/Missões de Conquistas: abre já na seção */
  useEffect(() => {
    if (props.initialSection) {
      document.getElementById(props.initialSection)?.scrollIntoView({ block: "start" });
    }
    // só na abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
      role="dialog"
      aria-modal="true"
      aria-label="Minha evolução: sua planta, trilha de estágios, pontos, missões e baús"
    >
      <div className="anim-rise mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36 pt-4">
        <BackPill onBack={props.onClose} />

        {/* topo padronizado, igual ao das outras áreas
            (TabHero): título centralizado, explicação rápida
            de como usa e botãozinho Saiba mais detalhado no
            canto — o broto era a única área fora do padrão */}
        <div className="mt-3">
          <TabHero
            tutorial={TUTORIAL_EVOLUCAO}
            icon={Sprout}
            leftIcon={Leaf}
            title="Minha evolução"
            subtitle={
              <>
                Sua <span className="font-bold text-[var(--text)]">planta</span> é o
                caminho todo: da Semente à Floresta Amazônica. Tudo que você faz
                vira ponto e ela cresce de estágio,{" "}
                <span className="font-bold text-[var(--text)]">sem nunca voltar atrás</span>{" "}
                — nem se a chama apagar. Subir rende selos e, do Ramo em diante,
                baú; as missões da semana aceleram o crescimento.
              </>
            }
          >
          </TabHero>
        </div>

        {/* blocos ordenáveis da Minha evolução (20/12/2026,
            depois): planta, trilha, como cresce, missões e
            baús trocam de lugar com a ordem salva — missões
            ou baús em cima para quem vem resgatar. A
            explicação fica fixa acima, e vir de Conquistas
            continua caindo direto na seção pedida */}
      <BlocosOrdenaveis
        toolLabel="Minha evolução"
        {...blocosOrdenaveisProps(state, props.setState, "evolucao", ["planta", "trilha", "pontos", "missoes", "baus"])}
        blocks={[
          {
            id: "planta",
            label: "Sua planta agora",
            node: (
              <>
        {/* cartão da planta, no mesmo desenho do cartão da
            chama: planta grande com o nome, os três números e
            a próxima planta. A explicação detalhada vem logo
            abaixo, em cartão próprio, como na chama */}
        <section
          aria-label="Sua planta agora"
          className="relative mt-4 rounded-[28px] border border-[var(--green-fill)]/35 px-4 pb-5 pt-5 text-center shadow-[0_14px_40px_rgba(47,224,140,0.14)]"
          style={{
            background:
              "radial-gradient(320px 190px at 50% 0%, rgba(47,224,140,0.20), transparent 72%), var(--surface)",
          }}
        >
          <div className="flex justify-center">
            <span className="relative flex h-[116px] w-[116px] items-center justify-center rounded-full bg-[var(--green-soft)]/70 ring-1 ring-[var(--green)]/40">
              <PlantIcon level={info.index} size={92} />
              <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--green-fill)] px-3 py-0.5 text-xs font-extrabold leading-tight text-[#032117] shadow-[0_6px_16px_rgba(47,224,140,0.35)]">
                {info.level.name}
              </span>
            </span>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 text-center" aria-label="Seus números da evolução">
            <div className="rounded-2xl bg-[var(--surface-2)]/60 px-1 py-2.5">
              <p className="text-xl font-extrabold leading-tight">{state.points.toLocaleString("pt-BR")}</p>
              <p className="text-2xs font-semibold text-[var(--dim)]">pontos</p>
            </div>
            <div className="rounded-2xl bg-[var(--surface-2)]/60 px-1 py-2.5">
              <p className="text-xl font-extrabold leading-tight">{state.streak}</p>
              <p className="text-2xs font-semibold text-[var(--dim)]">
                {state.streak === 1 ? "dia seguido" : "dias seguidos"}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--surface-2)]/60 px-1 py-2.5">
              <p className="text-xl font-extrabold leading-tight">{streakFreezesLeft(state)}</p>
              <p className="text-2xs font-semibold text-[var(--dim)]">congelamentos</p>
            </div>
          </div>
          <p className="mt-2 text-center text-xs font-semibold text-[var(--dim)]">
            {freezesBreakdownLabel(state)} · estágio {info.index + 1} de {LEVELS.length}
          </p>

          {info.next ? (
            <div className="mt-4 text-left">
              <p className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-[var(--dim)]">Próxima planta</span>
                <span className="font-bold text-[var(--green)]">{info.next.name}</span>
              </p>
              <div
                className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]"
                role="progressbar"
                aria-valuenow={Math.round(info.progressPct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progresso de ${info.level.name} para ${info.next.name}: faltam ${info.missing} pontos`}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${info.progressPct}%`, background: "linear-gradient(90deg, #00e676, #00c9a7)" }}
                />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]" role="status">
                Faltam {info.missing.toLocaleString("pt-BR")} pontos · {info.next.marco}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-center text-sm font-bold text-[var(--green)]" role="status">
              Topo da jornada 🌳 Sua planta virou a Floresta Amazônica.
            </p>
          )}

        </section>
              </>
            ),
          },
          {
            id: "trilha",
            label: "Trilha da planta",
            node: (
              <>
        {/* trilha de níveis e marcos, da semente à Floresta Amazônica */}
        <section id="evolucao-trilha" aria-label="Trilha da planta: todos os estágios, da Semente à Floresta Amazônica" className="mt-4 scroll-mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-4">
          <CabecalhoBonito cor="verde" icone={<Sprout size={16} aria-hidden />}>Trilha da planta</CabecalhoBonito>
          <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
            Cada estágio com a chama do mesmo nível:{" "}
            <strong className="text-[var(--text)]">planta = crescimento</strong>,{" "}
            <strong className="text-[var(--text)]">chama = constância</strong>.
            Do Ramo em diante, rende baú.
          </p>
          <ol className="mt-3 space-y-2" aria-label="Trilha de níveis da planta, da semente à Floresta Amazônica">
            {LEVELS.map((level, i) => {
              const reached = i < info.index;
              const current = i === info.index;
              return (
                <li
                  key={level.name}
                  aria-current={current ? "step" : undefined}
                  className={`flex items-center gap-3.5 rounded-2xl px-3.5 py-3 ${
                    current
                      ? "bg-[var(--green-soft)] ring-2 ring-[var(--green)]"
                      : "bg-[var(--surface)]"
                  }`}
                >
                  <span className="flex h-14 shrink-0 items-center gap-0.5 rounded-full bg-[var(--surface-2)] px-2">
                    <PlantIcon level={i} size={40} dim={!reached && !current} />
                    <RhythmFlame level={i} size={30} dim={!reached && !current} pulse={current} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`flex flex-wrap items-center gap-2 text-base font-bold ${reached || current ? "" : "text-[var(--dim)]"}`}>
                      {level.name}
                      {i >= CHEST_MIN_LEVEL_INDEX && (
                        <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-extrabold text-[var(--gold)]">
                          rende baú
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-[var(--dim)]">
                      chama: {flameName(i)} · {level.marco} · {level.points === 0 ? "início" : `${level.points.toLocaleString("pt-BR")} pontos`}
                    </span>
                  </span>
                  {current ? (
                    <span className="shrink-0 rounded-full bg-[var(--green-fill)] px-3 py-1 text-sm font-bold text-[#10240f]">
                      você está aqui
                    </span>
                  ) : reached ? (
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--green)]">
                      <Check size={16} strokeWidth={3} aria-hidden /> conquistado
                    </span>
                  ) : (
                    <span className="shrink-0 text-sm font-medium text-[var(--dim)]">
                      faltam {(level.points - state.points).toLocaleString("pt-BR")}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
              </>
            ),
          },
          {
            id: "pontos",
            label: "Como a planta cresce",
            node: (
              <>
        {/* como a planta cresce: a tabela de pontos, com nome e lugar */}
        <section id="evolucao-pontos" aria-label="Como a planta cresce: quantos pontos cada ação vale" className="mt-4 scroll-mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-4">
          <CabecalhoBonito cor="verde" icone={<Sparkles size={16} aria-hidden />}>Como a planta cresce</CabecalhoBonito>
          <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
            É ponto que faz o Broto virar Mudinha, o Galhinho virar Ramo…
            Quanto vale cada ação:
          </p>
          <PointsTable />
        </section>
              </>
            ),
          },
          {
            id: "missoes",
            label: "Missões da semana",
            node: (
              <>
        {/* missões da semana: progresso, bônus e resgate único */}
        <section id="evolucao-missoes" aria-label="Missões da semana" className="mt-4 scroll-mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 pb-4 pt-4">
          <CabecalhoBonito cor="verde" icone={<Target size={16} aria-hidden />}>Missões da semana</CabecalhoBonito>
          <p className="mt-3 text-sm text-[var(--dim)]">
            O atalho da semana: complete, resgate o bônus em pontos e a planta cresce mais rápido.
          </p>
          <ul className="mt-3 space-y-2">
            {WEEKLY_MISSIONS.map((mission) => {
              const progress = Math.min(mission.target, state.missions.progress[mission.id] ?? 0);
              const complete = progress >= mission.target;
              const claimed = state.missions.claimed.includes(mission.id);
              return (
                <li
                  key={mission.id}
                  className={`rounded-3xl border px-4 py-4 ${
                    claimed
                      ? "border-[var(--green-fill)]/50 bg-[var(--green-soft)]"
                      : complete
                        ? "border-[var(--gold)]/60 bg-[var(--gold-soft)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                        claimed
                          ? "border-[var(--green-fill)] bg-[var(--green-fill)] text-[#10240f]"
                          : complete
                            ? "border-[var(--gold)] bg-[var(--gold-fill)] text-[#2b1f02]"
                            : "border-[var(--border)] text-transparent"
                      }`}
                    >
                      <Check size={16} strokeWidth={3.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-base font-semibold ${claimed ? "line-through opacity-80" : ""}`}>
                        {mission.title}
                      </p>
                      <div className="mt-2 flex items-center gap-2.5">
                        <div
                          className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]"
                          role="progressbar"
                          aria-valuenow={progress}
                          aria-valuemin={0}
                          aria-valuemax={mission.target}
                          aria-label={`Progresso da missão ${mission.title}: ${progress} de ${mission.target}`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              claimed ? "bg-[var(--green-fill)]" : complete ? "bg-[var(--gold-fill)]" : "bg-[var(--accent)]"
                            }`}
                            style={{ width: `${(progress / mission.target) * 100}%` }}
                          />
                        </div>
                        <span className="shrink-0 text-sm font-bold">
                          {progress} de {mission.target}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-sm font-bold text-[var(--gold)]">
                      +{mission.bonus} pts
                    </span>
                  </div>
                  {claimed ? (
                    <p
                      role="status"
                      className={`mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--green)] ${
                        justClaimed === mission.id ? "anim-pop" : ""
                      }`}
                    >
                      <Sparkles size={16} aria-hidden />
                      {justClaimed === mission.id
                        ? `Bônus resgatado! +${mission.bonus} pontos para sua planta.`
                        : `Bônus de ${mission.bonus} pontos já resgatado.`}
                    </p>
                  ) : complete ? (
                    <button
                      type="button"
                      onClick={() => {
                        props.onClaimMission(mission.id);
                        setJustClaimed(mission.id);
                      }}
                      aria-label={`Resgatar bônus de ${mission.bonus} pontos da missão ${mission.title}`}
                      className="anim-pop mt-3 w-full rounded-full bg-[var(--gold-fill)] py-3 text-base font-extrabold text-[#2b1f02]"
                    >
                      Receber +{mission.bonus} pontos agora
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => props.onGo(mission.tab, mission.tool)}
                      aria-label={`${mission.title}: ${progress} de ${mission.target}. Toque para ir fazer.`}
                      className="mt-3 flex w-full items-center justify-center gap-1 rounded-full bg-[var(--surface-2)] py-2.5 text-base font-semibold text-[var(--accent)]"
                    >
                      Ir fazer <ChevronRight size={16} aria-hidden />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
              </>
            ),
          },
          {
            id: "baus",
            label: "Baús e recompensas",
            node: (
              <>
        {/* baú de recompensa: constância vira cupom, sem sorteio */}
        <section id="evolucao-baus" aria-label="Baús e recompensas" className="mt-4 scroll-mt-4 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] px-4 pb-4 pt-4">
          <CabecalhoBonito cor="dourado" icone={<Gift size={16} aria-hidden />}>Baús e recompensas</CabecalhoBonito>
          <div className="mt-3 flex items-center gap-4">
            <ChestIcon open={justOpenedChest !== null} size={76} />
            <p className="min-w-0 flex-1 text-sm leading-snug text-[var(--dim)]">
              Recompensa rara, de marco grande, sem sorteio. Vem por dois caminhos:
            </p>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            <div className="rounded-[24px] bg-[var(--surface-2)]/60 px-3.5 py-3 text-center">
              <Leaf size={22} className="mx-auto text-[var(--green)]" aria-hidden />
              <p className="mt-1.5 text-sm font-extrabold">1 · Pela planta</p>
              <p className="mt-0.5 text-xs leading-snug text-[var(--dim)]">
                Virar <strong className="text-[var(--text)]">Ramo ou além</strong>:
                cada estágio novo rende um baú.
              </p>
            </div>
            <div className="rounded-[24px] bg-[var(--surface-2)]/60 px-3.5 py-3 text-center">
              <span aria-hidden className="flex h-[22px] items-center justify-center gap-1">
                <span className="h-1.5 w-4 rounded-full bg-[var(--green-fill)]" />
                <span className="h-1.5 w-4 rounded-full bg-[var(--green-fill)]" />
                <span className="h-1.5 w-4 rounded-full bg-[#ffd23e]" />
              </span>
              <p className="mt-1.5 text-sm font-extrabold">2 · Pela corrente</p>
              <p className="mt-0.5 text-xs leading-snug text-[var(--dim)]">
                Fechar <strong className="text-[var(--text)]">{CHEST_CHAIN_WEEKS} semanas
                seguidas</strong> sem quebrar a corrente de um hábito.
              </p>
            </div>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cyan-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--cyan)]">
              <Snowflake size={14} aria-hidden />
              +1 congelamento guardado a cada baú aberto
            </span>
            <span className="text-xs font-semibold text-[var(--dim)]">
              não vence no fim do mês · cupom fica em Minhas recompensas
            </span>
          </p>

          {justOpenedChest && (
            <div role="status" className="anim-pop mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4 text-center ring-2 ring-[var(--gold)]">
              <p className="flex items-center justify-center gap-2 text-lg font-extrabold text-[var(--gold)]" style={{ fontFamily: "var(--font-display)" }}>
                <Sparkles size={20} aria-hidden /> Baú aberto!
              </p>
              <p className="mt-1 text-base font-semibold">{justOpenedChest.reward.title}</p>
              <p className="text-sm text-[var(--dim)]">{justOpenedChest.reward.detail}</p>
              <p className="mx-auto mt-3 w-fit rounded-full border border-dashed border-[var(--gold)] px-4 py-2 text-lg font-extrabold tracking-widest text-[var(--gold)]">
                {justOpenedChest.reward.code}
              </p>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-sm font-bold text-[var(--cyan)]">
                <Snowflake size={16} aria-hidden /> +1 congelamento guardado para proteger sua chama
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">Cupom guardado em Minhas recompensas, aqui embaixo. Seus congelamentos ficam na página da chama.</p>
            </div>
          )}

          {waitingChests.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {waitingChests.map((chest) => (
                <li key={chest.id} className="flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3.5">
                  <ChestIcon size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold leading-snug">{chest.milestone}</p>
                    <p className="text-sm text-[var(--dim)]">{chest.detail} · baú desbloqueado</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      props.onOpenChest(chest);
                      setJustOpenedId(chest.id);
                    }}
                    aria-label={`Abrir baú de recompensa: ${chest.milestone}. Dentro, a recompensa e +1 congelamento guardado.`}
                    className="anim-pop shrink-0 rounded-full bg-[var(--gold-fill)] px-4 py-3 text-base font-extrabold text-[#2b1f02]"
                  >
                    Abrir baú
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-3.5 text-base" role="status">
              Nenhum baú esperando agora.{" "}
              <span className="text-[var(--dim)]">
                Próximo baú:{" "}
                {nextChest.level
                  ? `ao virar ${nextChest.level.name} (faltam ${nextChest.missingPoints.toLocaleString("pt-BR")} pontos)`
                  : "sua planta já está no topo"}
                {" "}ou ao fechar {nextChest.chainTarget} semanas seguidas sem quebrar a corrente
                de um hábito (você está em {nextChest.chainRun}
                {nextChest.chainHabitName ? `, em ${nextChest.chainHabitName}` : ""}).
              </span>
            </p>
          )}

          <h4 className="mt-5 flex items-center gap-2 text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>
            <Ticket size={18} className="text-[var(--gold)]" aria-hidden /> Minhas recompensas
          </h4>
          {openedRewardChests.length > 0 ? (
            <ul className="mt-2.5 space-y-2.5">
              {openedRewardChests.map((chest) => (
                <li
                  key={chest.id}
                  className={`rounded-3xl bg-[var(--surface)] px-4 py-3.5 ${
                    justOpenedId === chest.id ? "ring-2 ring-[var(--gold)]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-base font-semibold leading-snug">{chest.reward.title}</p>
                      <p className="text-sm text-[var(--dim)]">
                        {chest.reward.detail} · {chest.milestone.toLowerCase()}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-dashed border-[var(--gold)] px-3 py-1.5 text-sm font-extrabold tracking-wider text-[var(--gold)]">
                      {chest.reward.code}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[var(--dim)]">
              Abra seu primeiro baú e o cupom fica guardado aqui.
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
            Nesta simulação, cupons e descontos são exemplos ilustrativos de como parceiros
            poderiam recompensar sua constância.
          </p>
        </section>
              </>
            ),
          }
        ]}
      />
      </div>
    </div>
  );
}

/* ordem do feed conforme a personalização salva em Juntos; vale
   também para o "Quem já fez hoje" da tela inicial */
export function sortFriendsByPreferences(friends: Friend[], prefs: PeoplePrefs): Friend[] {
  return [...friends].sort((a, b) => {
    const interestA = prefs.interestTypes.includes(a.icon) ? 0 : 1;
    const interestB = prefs.interestTypes.includes(b.icon) ? 0 : 1;
    if (interestA !== interestB) return interestA - interestB;
    if (prefs.first === "proximos") {
      const closeA = a.close ? 0 : 1;
      const closeB = b.close ? 0 : 1;
      if (closeA !== closeB) return closeA - closeB;
    } else if (prefs.first === "pendentes") {
      const rank = (f: Friend) => (!f.cheered && f.doneToday !== false ? 0 : f.cheered ? 2 : 1);
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
    }
    return (a.minutesAgo ?? 999) - (b.minutesAgo ?? 999);
  });
}


