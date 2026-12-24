/* Aba Eu — Perfil, Geral, Conquistas e Personalização em linha única, abrindo em Perfil. No Simples, Conquistas aparece bloqueada e a Personalização abre para aparência e ajustes grátis, com as seções pagas bloqueadas dentro dela. */
import { sessionCountLabel, formatBrazilianReal, formatKm, simulationDateLabel } from "./formatacao";
import { BADGE_TIERS, BadgeMedallion, myBadges } from "./selos";
import {
activitySummaries
} from "./atividades-regras";
import {
AreaPagaBloqueada,
Avatar,
TabHero,
TextoBloqueado,
Toggle,
myInitials,
myName,
myPhoto
} from "./compartilhado";
import { abrirPreviaBloqueada } from "./previa-bloqueada";
import {
TUTORIAL_EU
} from "./tutoriais";
import { preserveScrollDuring } from "./rolagem";
import {
BlocosOrdenaveis,
blocosOrdenaveisProps
} from "./blocos-ordenaveis";
import {
freeUnlockOpened,
isSimpleMode,
type AppMode,
type SimState
} from "./estado";
import {
ContaConexoesBackup,
PerfilEHabitos,
Personalizacao
} from "./eu-configuracoes";
import {
SelosArea
} from "./eu-perfil";
import {
AfiliadosArea,
ResumoSemana,
affiliateCode,
AFILIADOS_REGRA,
RetrospectivaMes
} from "./eu-resumos";
import {
financeTotals,
simulationReferenceDate
} from "./financas-regras";
import {
focusDayStats,
focusMonthStats
} from "./foco";
import {
LEVELS,
PlantIcon,
RhythmFlame,
flameName,
levelInfo
} from "./gamificacao";
import {
Activity,
Award,
BookOpen,
ChevronDown,
ChevronRight,
Eye,
Flag,
Flame,
Gift,
Heart,
Home,
Lock,
MessagesSquare,
ShieldCheck,
SlidersHorizontal,
Ticket,
Timer,
Trophy,
User,
UserPlus,
Wallet
} from "lucide-react";
import {
DIVISIONS,
PASS_STEPS,
WEEKLY_MISSIONS,
divisionIndexFor
} from "./moedas";
import {
COMPLIMENT_TYPES
} from "./pessoas-reconhecimento";
import {
type RankingTab
} from "./ranking";
import {
useEffect,
useState
} from "react";
import {
nextChestInfo,
unopenedChests
} from "./recompensas";
import { ContaRealSecao } from "./conta-real-secao";
import { contaReal } from "./conta-real";

export function Eu({
  state,
  setState,
  onGoEvolution,
  onGoAtividades,
  onGoFinancas,
  onGoFoco,
  onGoJuntos,
  onGoComunidades,
  onOpenPublicProfile,
  onGoRanking,
  onOpenAjuda,
  onReplayTutorial,
  afiliadosNonce,
  onAfiliadosConsumed,
  euPerfilNonce,
  onEuPerfilConsumed,
  euGeralNonce,
  onEuGeralConsumed,
  onAfiliadosClose,
  afiliadosBackLabel,
  onToggleStrava,
  onSyncStrava,
  onSetAppMode,
}: {
  /* trocar Simples/Completo (assinar/cancelar em Minha conta) */
  onSetAppMode: (mode: AppMode) => void;
  state: SimState;
  setState: (s: SimState) => void;
  onGoEvolution: (section?: string) => void;
  onCreateCustomIcon: (name: string) => void;
  onGoAtividades: () => void;
  onGoFinancas: () => void;
  onGoFoco: () => void;
  onGoJuntos: () => void;
  onGoComunidades: () => void;
  onOpenPublicProfile: () => void;
  onGoRanking: (tab?: RankingTab) => void;
  /* abre Ajuda e segurança (glossário, mapa e avisos), do Geral */
  onOpenAjuda: () => void;
  onReplayTutorial?: () => void;
  /* sinal da busca/assistente: abrir os afiliados direto */
  afiliadosNonce?: number;
  onAfiliadosConsumed?: () => void;
  /* sinais da busca/voz: abrir o Eu direto na aba Perfil (onde
     moram identidade, informações e hábitos) ou na aba Geral
     (ritmo, resumo, conta, simulação e ajuda) */
  euPerfilNonce?: number;
  onEuPerfilConsumed?: () => void;
  euGeralNonce?: number;
  onEuGeralConsumed?: () => void;
  /* afiliados abertos de fora do Eu: voltar cai na aba de origem */
  onAfiliadosClose?: () => void;
  afiliadosBackLabel?: string;
  /* conectores, em Minha conta: o Strava liga/desliga e
     sincroniza pelo mesmo caminho das Atividades */
  onToggleStrava: () => string;
  onSyncStrava: () => string;
}) {
  const simpleMode = isSimpleMode(state);
  const [selosOpen, setSelosOpen] = useState(false);
  /* Eu em quatro abas (18/12/2026, o Geral tinha ficado grande e
     confuso): Perfil só com o que é de perfil (identidade,
     elogios, informações e hábitos), Geral só com o que é geral
     (ritmo, resumo, conta, simulação e ajuda), Conquistas só
     conquistas e Personalização só personalização. Abre sempre
     em Perfil (decisão do Maurício em 18/12/2026, no lugar de
     Conquistas): foto, nome e hábitos de cara, sem segundo
     toque; busca e voz continuam caindo direto na aba pedida */
  const [euTabRaw, setEuTabRaw] = useState<"perfil" | "geral" | "conquistas" | "personalizacao">("perfil");
  /* Modo Simples: Conquistas concentra planta, baús, selos e
     Ranking e fica bloqueada; a Personalização abre nos dois
     modos porque aparência é grátis — etiquetas, painéis e
     opções do + aparecem bloqueados dentro dela */
  const euTab =
    simpleMode && euTabRaw === "conquistas" ? "perfil" : euTabRaw;
  const setEuTab = setEuTabRaw;
  const [persOrigin, setPersOrigin] = useState<"perfil" | "geral" | "conquistas">("perfil");
  const goEuTab = (next: "perfil" | "geral" | "conquistas" | "personalizacao") => {
    if (next === "personalizacao" && euTab !== "personalizacao") {
      setPersOrigin(euTab);
    }
    setEuTab(next);
  };
  const [afiliadosOpen, setAfiliadosOpen] = useState(false);
  const [afiliadosFromOutside, setAfiliadosFromOutside] = useState(false);

  useEffect(() => {
    if (!afiliadosNonce) return;
    setAfiliadosFromOutside(true);
    setAfiliadosOpen(true);
    onAfiliadosConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [afiliadosNonce]);
  useEffect(() => {
    if (!euPerfilNonce) return;
    setEuTab("perfil");
    onEuPerfilConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [euPerfilNonce]);
  /* Conhecer o Completo na prévia de Conquistas pousa direto
     na aba dela (20/12/2026) */
  useEffect(() => {
    const abrir = () => setEuTab("conquistas");
    window.addEventListener("seu-ritmo:abrir-conquistas", abrir);
    return () => window.removeEventListener("seu-ritmo:abrir-conquistas", abrir);
  }, []);
  useEffect(() => {
    if (!euGeralNonce) return;
    setEuTab("geral");
    onEuGeralConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [euGeralNonce]);
  /* elogios numa linha só, tocável para abrir os tipos */
  const [complimentsOpen, setComplimentsOpen] = useState(false);

  const simRef = simulationReferenceDate(state.simDate);
  const totals = financeTotals(state.finances, state.simDate);
  const focusMonth = focusMonthStats(state.focusSessions, simRef);
  const focusToday = focusDayStats(state.focusSessions, state.simDate);
  const cheeredToday = state.friends.filter(
    (f) => f.cheered && f.doneToday !== false,
  ).length;
  const doneFriendsToday = state.friends.filter(
    (f) => f.doneToday !== false,
  ).length;

  if (selosOpen && !simpleMode) {
    return <SelosArea state={state} onBack={() => setSelosOpen(false)} />;
  }
  if (afiliadosOpen && !simpleMode) {
    return (
      <AfiliadosArea
        state={state}
        setState={setState}
        backLabel={afiliadosFromOutside ? (afiliadosBackLabel ?? "Hoje") : "Eu"}
        onBack={() => {
          setAfiliadosOpen(false);
          if (afiliadosFromOutside) onAfiliadosClose?.();
        }}
      />
    );
  }

  const badges = myBadges(state);
  const earnedBadges = badges
    .filter((b) => b.tier > 0)
    .sort((a, b) => b.tier - a.tier);
  const shownBadges = (
    earnedBadges.length > 0 ? earnedBadges : badges.filter((b) => !b.locked)
  ).slice(0, 5);
  const lockedBadges = badges.filter((b) => b.locked);
  const nextBadgeUnlock =
    lockedBadges.length > 0
      ? LEVELS[Math.min(...lockedBadges.map((b) => b.unlockLevel))]
      : null;
  const goldBadges = badges.filter((b) => b.tier === 3).length;
  /* números de verdade para os cartões do Geral e das
     Conquistas: ranking, divisão e planta */
  const plantInfo = levelInfo(state.points);
  const monthPts = state.monthPoints ?? 0;
  const division = DIVISIONS[divisionIndexFor(monthPts)] ?? DIVISIONS[0]!;
  const nextDivision = DIVISIONS[divisionIndexFor(monthPts) + 1];
  const DivisionIcon = division.icon;
  const competing = state.settings.competition !== false;
  const chestsWaiting = unopenedChests(state).length;
  /* moedas secundárias, todas dentro de Conquistas: liga/divisão
     e passe (Ranking), missões e baús (Evolução), selos abaixo */
  const passPointsValue = state.passPoints ?? state.monthPoints ?? 0;
  const passClaimedCount = PASS_STEPS.filter((step) =>
    state.passClaimed.includes(step.points),
  ).length;
  const passClaimable = PASS_STEPS.filter(
    (step) => passPointsValue >= step.points && !state.passClaimed.includes(step.points),
  );
  const passNext = PASS_STEPS.find((step) => passPointsValue < step.points);
  const missionsDone = WEEKLY_MISSIONS.filter(
    (m) => (state.missions.progress[m.id] ?? 0) >= m.target,
  );
  const missionsClaimable = missionsDone.filter(
    (m) => !state.missions.claimed.includes(m.id),
  );
  const nextChest = nextChestInfo(state);

  return (
    <main className="anim-rise pt-3">
      {/* Aplicativo real: para quem é administrador, o painel
          administrativo fica no topo do Eu, à mão, sem precisar
          descer até Geral → Assinatura e sessão */}
      {contaReal().admin && (
        <a
          href="/admin"
          aria-label="Abrir o painel administrativo: números, moderação, vendas e usuários"
          className="mb-3 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-[var(--surface)] px-4 py-3 text-left ring-1 ring-[var(--accent)]/50"
        >
          <ShieldCheck size={20} className="shrink-0 text-[var(--accent)]" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-extrabold">Painel administrativo</span>
            <span className="block text-sm text-[var(--dim)]">Números, moderação, vendas e usuários</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
        </a>
      )}
      {/* topo padrão das áreas (TabHero): explicação rápida das
          abas do Eu e botãozinho Saiba mais detalhado no canto */}
      <TabHero
        tutorial={TUTORIAL_EU}
        icon={User}
        leftIcon={Heart}
        title="Eu"
        subtitle={
          simpleMode ? (
            <>
              Sua área pessoal:{" "}
              <span className="font-bold text-[var(--text)]">Perfil</span>, sua
              identidade e seus hábitos;{" "}
              <span className="font-bold text-[var(--text)]">Geral</span>, conta,
              conectores e ajuda; e{" "}
              <span className="font-bold text-[var(--text)]">Personalização</span>,
              com aparência e ajustes grátis. Conquistas é só do Completo.
              Nada daqui aparece no perfil público além do que você
              compartilha.
            </>
          ) : (
            <>
              Sua área pessoal em quatro abas:{" "}
              <span className="font-bold text-[var(--text)]">Perfil</span>{" "}
              (identidade e hábitos),{" "}
              <span className="font-bold text-[var(--text)]">Geral</span> (conta
              e conectores),{" "}
              <span className="font-bold text-[var(--text)]">Conquistas</span>{" "}
              (planta, baús e selos) e{" "}
              <span className="font-bold text-[var(--text)]">Personalização</span>{" "}
              (do seu jeito). Nada daqui aparece no perfil público além do que
              você compartilha.
            </>
          )
        }
      >
      </TabHero>
      <div className="mt-3" />
      {/* Eu em quatro abas numa linha única (pedido do Maurício
          em 18/12/2026: era para ser uma linha só dividida pelos
          quatro, não a grade de duas por linha): Perfil, Geral,
          Conquistas e Personalização em quatro quartos iguais da
          mesma fileira, abrindo sempre em Perfil. Linha bem
          aproveitada e bem espaçada: a fileira usa a largura
          toda (um respiro além da margem dos cartões), cada
          quarto tem a mesma largura e altura generosa, ícone em
          cima e nome embaixo, centrados — assim
          "Personalização" cabe inteiro no quarto dela sem
          apertar nem encolher as outras */}
      <div
        className="-mx-2 grid grid-cols-4 gap-1 rounded-[24px] bg-[var(--surface)] p-1"
        role="group"
        aria-label="Abas da área Eu"
      >
        <button
          type="button"
          aria-pressed={euTab === "perfil"}
          aria-label="Aba Perfil do Eu: só perfil, sua identidade, elogios, suas informações e seus hábitos"
          onClick={(event) => preserveScrollDuring(() => goEuTab("perfil"), event.currentTarget)}
          className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-0.5 py-2.5 text-xs font-extrabold tracking-tight transition-colors ${
            euTab === "perfil" ? "btn-primary" : "bg-[var(--surface-2)] text-[var(--dim)]"
          }`}
        >
          <User size={22} aria-hidden />
          <span className="whitespace-nowrap leading-tight">Perfil</span>
        </button>
        <button
          type="button"
          aria-pressed={euTab === "geral"}
          aria-label="Aba Geral do Eu: só o geral, seu ritmo, resumo, conta, assinatura e ajuda"
          onClick={(event) => preserveScrollDuring(() => goEuTab("geral"), event.currentTarget)}
          className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-0.5 py-2.5 text-xs font-extrabold tracking-tight transition-colors ${
            euTab === "geral" ? "btn-primary" : "bg-[var(--surface-2)] text-[var(--dim)]"
          }`}
        >
          <Home size={22} aria-hidden />
          <span className="whitespace-nowrap leading-tight">Geral</span>
        </button>
        {simpleMode ? (
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("conquistas")}
            aria-label="Conquistas bloqueado: chama, planta e selos são somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área."
            className="flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] bg-[var(--gold-soft)]/30 px-0.5 py-2.5 text-xs font-extrabold tracking-tight text-[var(--dim)] ring-1 ring-[var(--gold)]/30"
          >
            <Award size={22} aria-hidden className="text-[var(--gold)] opacity-45" />
            <span className="whitespace-nowrap leading-tight">Conquistas</span>
            <TextoBloqueado />
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={euTab === "conquistas"}
            aria-label="Aba Conquistas do Eu: só conquistas, sua chama, árvore da planta e selos"
            onClick={(event) => preserveScrollDuring(() => goEuTab("conquistas"), event.currentTarget)}
            className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-0.5 py-2.5 text-xs font-extrabold tracking-tight transition-colors ${
              euTab === "conquistas" ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"
            }`}
          >
            <Award size={22} aria-hidden />
            <span className="whitespace-nowrap leading-tight">Conquistas</span>
          </button>
        )}
        <button
          type="button"
          aria-pressed={euTab === "personalizacao"}
          aria-label={
            simpleMode
              ? "Aba Personalização do Eu: aparência, combinado da chama e atalhos grátis; etiquetas, painéis e opções do botão mais bloqueados, somente versão paga"
              : "Aba Personalização do Eu: só personalização, etiquetas, cartões, atalhos e opções do botão mais"
          }
          onClick={(event) => preserveScrollDuring(() => goEuTab("personalizacao"), event.currentTarget)}
          className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-0.5 py-2.5 text-xs font-extrabold tracking-tight transition-colors ${
            euTab === "personalizacao"
              ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/60"
              : "bg-[var(--surface-2)] text-[var(--dim)]"
          }`}
        >
          <SlidersHorizontal size={22} aria-hidden />
          <span className="whitespace-nowrap leading-tight">Personalização</span>
        </button>
      </div>
      {/* o atalho do modo minimalista saiu do Eu em
          20/12/2026, à noite: o botãozinho mora depois dos
          atalhos, no final da Hoje (areas/minimalista-hoje.tsx) */}
      {euTab === "perfil" && (
        <>
      {/* Perfil: só o que é de perfil — identidade (foto, nome,
          elogios e perfil público), suas informações e meus
          hábitos para mexer. O resto (ritmo, resumo, conta,
          simulação e ajuda) mora na aba Geral */}
      <section aria-label="Seu perfil" className="mt-4 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
        <div className="flex items-center gap-4">
          <Avatar initials={myInitials(state)} color="#0b6e4f" size={68} photoUrl={myPhoto(state)} />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>{myName(state)}</h1>
            <p className="flex items-center gap-1.5 text-base font-medium text-[var(--accent)]">
              <RhythmFlame level={levelInfo(state.points).index} size={22} /> {state.streak} dias seguidos
            </p>
            <p className="text-sm text-[var(--dim)]">{simulationDateLabel(state.simDate)}</p>
          </div>
        </div>

        {/* elogios numa linha só, tocável: o total aparece de cara e
            os tipos abrem ao tocar — o Perfil fica curto e
            informações e hábitos vêm logo depois */}
        <button
          type="button"
          aria-expanded={complimentsOpen}
          aria-label={`Elogios que você recebeu: ${COMPLIMENT_TYPES.reduce((sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0), 0)} no total. Toque para ${complimentsOpen ? "fechar" : "ver por tipo"}.`}
          onClick={(event) => preserveScrollDuring(() => setComplimentsOpen((v) => !v), event.currentTarget)}
          className="mt-4 flex min-h-11 w-full items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 py-2.5 text-left"
        >
          <Heart size={16} className="shrink-0 text-[var(--pink)]" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-base font-bold">
            Elogios recebidos ·{" "}
            {COMPLIMENT_TYPES.reduce(
              (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
              0,
            )}
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={`shrink-0 text-[var(--dim)] transition-transform ${complimentsOpen ? "rotate-180" : ""}`}
          />
        </button>
        {complimentsOpen && (
          <div className="anim-rise">
            <ul className="mt-2.5 flex flex-wrap gap-2" aria-label="Elogios recebidos por tipo">
              {COMPLIMENT_TYPES.map((type) => {
                const Icon = type.icon;
                const count = state.myComplimentsReceived[type.key] ?? 0;
                return (
                  <li
                    key={type.key}
                    className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] py-1.5 pl-1.5 pr-3.5 text-sm font-bold"
                  >
                    <span
                      aria-hidden
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ background: `color-mix(in srgb, ${type.color} 15%, transparent)`, color: type.color }}
                    >
                      <Icon size={16} />
                    </span>
                    {type.label}
                    <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-extrabold">
                      {count}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-sm text-[var(--dim)]">
              {simpleMode
                ? "A turma elogia você nos perfis — elogiar de volta mantém todo mundo no ritmo."
                : "A turma elogia você nos perfis — e elogiar de volta rende pontos para os dois lados."}
            </p>
          </div>
        )}
        <p className="mt-3 flex items-center gap-1.5 text-sm text-[var(--dim)]">
          <Lock size={14} className="shrink-0 text-[var(--accent)]" aria-hidden />
          {simpleMode
            ? "Área só sua: no perfil público só vão sua chama, elogios e depoimentos."
            : "Área só sua: no perfil público só vão chama, planta, ranking, selos e elogios."}
        </p>
        {/* ver o perfil público logo no começo do Eu, abaixo das
            informações e do cadeado do perfil privado */}
        <button
          type="button"
          onClick={onOpenPublicProfile}
          aria-label="Ver meu perfil público, como as pessoas veem você"
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 py-3 text-base font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <Eye size={18} aria-hidden /> Acessar perfil público
          <ChevronRight size={16} aria-hidden />
        </button>
      </section>

      {/* informações e hábitos no Perfil, logo depois da
          identidade: foto, nome e os hábitos para mexer */}
      <PerfilEHabitos state={state} setState={setState} />
        </>
      )}

      {euTab === "geral" && (
        <>
      {/* Geral: só o que é geral — meu ritmo e resumo, plano,
          programa de afiliados (entrada visível e permanente,
          decisão de 20/12/2026: antes ele só abria pelo cartão
          do fim da Hoje e pela busca, e não se achava), minha
          conta (conectores e backup), simulação e, por último,
          ajuda e segurança (consulta, não uso diário). Perfil e
          hábitos moram na aba Perfil; Personalização tem aba
          própria */}
      {/* blocos ordenáveis do Eu → Geral (20/12/2026,
          depois): as seções trocam de lugar com a ordem
          salva — resumo ou conta em cima, do jeito da
          pessoa. Explicação e abas ficam fixas acima; seção
          só do Simples (leitura) ou só do Completo (semana
          e mês) some no outro modo sem perder o lugar */}
      <BlocosOrdenaveis
        toolLabel="Eu, aba Geral"
        {...blocosOrdenaveisProps(state, setState, "eu-geral", ["meu-ritmo", "plano", "afiliados", "leitura", "resumo-rapido", "semana-mes", "conta", "simulacao", "ajuda"])}
        blocks={[
          {
            id: "meu-ritmo",
            label: "Meu ritmo",
            node: (
              <>
      {/* Meu ritmo sem moeda secundária: ranking/divisão, passe,
          missões, baús e selos moram em Conquistas (item 4 da
          auditoria). Aqui ficam incentivos e resumo */}
      <section aria-label="Meu ritmo: incentivos e resumo" className="mt-4">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Meu ritmo
        </h2>
        <p className="mt-0.5 text-sm text-[var(--dim)]">
          {simpleMode
            ? "Incentivos e seu resumo — como você está indo, sem competição."
            : "Incentivos e seu resumo — como você está indo. Liga, passe, missões, baús e selos ficam em Conquistas."}
        </p>
      </section>

      {/* opções de interação do perfil, depois do importante */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onGoJuntos}
          aria-label="Elogiar alguém: abrir Juntos e tocar no perfil da pessoa"
          className="btn-primary flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 py-3 text-sm font-extrabold"
        >
          <Heart size={16} aria-hidden /> Elogiar alguém
        </button>
        <button
          type="button"
          onClick={onGoComunidades}
          aria-label={`Minhas comunidades: você participa de ${state.communities.filter((c) => c.memberIds.includes("me")).length}. Abrir Comunidades.`}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-3 text-sm font-bold text-[var(--accent)] ring-1 ring-[var(--border)]"
        >
          <MessagesSquare size={16} aria-hidden />
          Comunidades · {state.communities.filter((c) => c.memberIds.includes("me")).length}
        </button>
      </div>
              </>
            ),
          },
          {
            id: "plano",
            label: "Seu plano",
            node: (
              <>
      {/* plano: Simples gratuito, Completo pago no app de
          verdade (prévia tocável nesta simulação) */}
      <section
        aria-label="Seu plano: Modo Simples gratuito e Modo Completo"
        className="mt-4 rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          {simpleMode ? "Você está no Simples · grátis" : "Você está no Completo"}
        </h2>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          {simpleMode
            ? `O essencial para começar: Hoje com chama, hábitos, tarefas e atalhos, Vitórias, Fórum, Hábitos, Tarefas, Metas e Finanças${freeUnlockOpened(state, "foco") ? ", mais o Foco do dia, que seu baú desbloqueou" : ""}${freeUnlockOpened(state, "atividades") ? ", Atividades, também do baú" : ""}${freeUnlockOpened(state, "revisao") ? ", a Revisão do dia, também do baú" : ""}${freeUnlockOpened(state, "vida") ? " e Sua Vida em Semanas, também do baú" : ""}. Subir de nível rende um baú — e em cada baú você escolhe entre os módulos que ainda faltam (área de baús, Foco do dia, Atividades, Revisão do dia e Sua Vida em Semanas) o que faz mais sentido para você; o que sobrar fica para os próximos baús. Ranking, Marketplace, afiliados, bônus e descontos ficam no Completo, fora dessa escolha.`
            : "Tudo liberado: Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos. O Completo é o plano pago."}
        </p>
        <p className="mt-1.5 text-sm leading-snug text-[var(--dim)]">
          Alterne pelo botão <span className="font-bold text-[var(--text)]">Simples / Completo</span> no
          topo de tudo — seu progresso continua guardado nos dois modos.
        </p>
        <button
          type="button"
          onClick={() => onSetAppMode(simpleMode ? "completo" : "simples")}
          aria-label={
            simpleMode
              ? "Conhecer o Modo Completo, o plano pago"
              : "Voltar ao Modo Simples gratuito"
          }
          className={`mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full py-3 text-base font-extrabold ${simpleMode ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--accent)]"}`}
        >
          {simpleMode ? "Ver o Completo (prévia, sem cobrança)" : "Voltar ao Simples grátis"}
        </button>
      </section>
              </>
            ),
          },
          {
            id: "afiliados",
            label: "Programa de afiliados",
            node: (
              <>
      {/* Afiliados com entrada visível e permanente no Geral
          (20/12/2026): clicável no Completo, bloqueado no
          Simples sem sumir — o mesmo programa que abre pelo
          cartão da Hoje, por Ferramentas e pela busca */}
      <section aria-label="Programa de afiliados" className="mt-4">
        {simpleMode ? (
          <AreaPagaBloqueada
            icon={UserPlus}
            name="Programa de afiliados"
            info={`Indique pessoas e ganhe ${AFILIADOS_REGRA}`}
            color="var(--gold)"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setAfiliadosFromOutside(false);
              setAfiliadosOpen(true);
            }}
            aria-label={
              state.affiliateJoined
                ? `Programa de afiliados: você já entrou, seu código é ${affiliateCode(state)}. Indique e ganhe ${AFILIADOS_REGRA}. Abrir o programa.`
                : `Programa de afiliados: indique pessoas e ganhe ${AFILIADOS_REGRA}. Abrir o programa.`
            }
            className="flex w-full items-center gap-3.5 rounded-[28px] border border-[var(--gold)]/40 px-4 py-4 text-left"
            style={{
              background:
                "linear-gradient(165deg, rgba(255,194,28,0.14), var(--surface) 68%)",
            }}
          >
            <span
              aria-hidden
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]"
            >
              <UserPlus size={22} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="flex flex-wrap items-center gap-2 text-lg font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Programa de afiliados
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                {state.affiliateJoined
                  ? `Você já entrou · seu código é ${affiliateCode(state)} · toque para ver seu convite`
                  : `Indique pessoas e ganhe ${AFILIADOS_REGRA}`}
              </span>
            </span>
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]"
            >
              <ChevronRight size={18} aria-hidden />
            </span>
          </button>
        )}
      </section>
              </>
            ),
          },
          ...(simpleMode ? [
          {
            id: "leitura",
            label: "Leitura e tutorial inicial",
            node: (
              <>
        <section aria-label="Leitura e tutorial inicial" className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-2">
          <div className="divide-y divide-[var(--border)]">
            <Toggle
              label="Texto maior"
              hint="Letras um pouco maiores em todo o aplicativo, para ler sem esforço"
              value={Boolean(state.settings.largeText)}
              onChange={(v) =>
                setState({
                  ...state,
                  settings: { ...state.settings, largeText: v },
                })
              }
            />
          </div>
          {onReplayTutorial && (
            <button
              type="button"
              onClick={onReplayTutorial}
              aria-label="Tutorial inicial: rever o passeio de primeiro acesso do Modo Simples"
              className="mb-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] py-3 text-base font-bold text-[var(--accent)]"
            >
              <BookOpen size={16} aria-hidden /> Tutorial inicial
            </button>
          )}
        </section>
              </>
            ),
          },
          ] : []),
          {
            id: "resumo-rapido",
            label: "Resumo rápido",
            node: (
              <>
      <section aria-label="Resumo rápido" className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Resumo rápido</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {simpleMode
            ? "Saldo e incentivos — toque para abrir cada área."
            : "Saldo, foco, incentivos e atividades — toque para abrir cada área."}
        </p>
          <div className={`mt-3 grid ${simpleMode ? "grid-cols-2" : "grid-cols-3"} gap-2.5`}>
            <button
              type="button"
              onClick={onGoFinancas}
              aria-label={`Finanças: saldo total ${formatBrazilianReal(totals.saldoAtual)}, gasto de hoje ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}. Abrir Finanças.`}
              className="rounded-2xl bg-[var(--surface-2)] px-2 py-3 text-center"
            >
              <p className="flex items-center justify-center gap-1 text-xs font-medium text-[var(--dim)]">
                <Wallet size={14} aria-hidden /> Saldo total
              </p>
              <p className="mt-1 whitespace-nowrap text-base font-extrabold">{formatBrazilianReal(totals.saldoAtual)}</p>
              <p className="text-xs text-[var(--dim)]">
                gasto hoje{" "}
                <span className={totals.gastoHoje > 0 ? "font-semibold text-[var(--danger)]" : ""}>
                  {totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}
                </span>
              </p>
            </button>
            {!simpleMode && (
            <button
              type="button"
              onClick={onGoFoco}
              aria-label={`Foco rápido: hoje ${sessionCountLabel(focusToday.count)}, ${focusToday.minutes} minutos; no mês ${sessionCountLabel(focusMonth.count)}, ${focusMonth.minutes} minutos. Abrir foco rápido.`}
              className="rounded-2xl bg-[var(--surface-2)] px-2 py-3 text-center"
            >
              <p className="flex items-center justify-center gap-1 text-xs font-medium text-[var(--dim)]">
                <Timer size={14} aria-hidden /> Foco
              </p>
              <p className="mt-1 text-base font-extrabold">
                {focusToday.count}
                <span className="text-xs font-medium text-[var(--dim)]"> hoje</span>
              </p>
              <p className="text-xs text-[var(--dim)]">
                {focusToday.minutes} min · mês {focusMonth.count} ({focusMonth.minutes} min)
              </p>
            </button>
            )}
            <button
              type="button"
              onClick={onGoJuntos}
              aria-label={`Incentivos: ${cheeredToday} de ${doneFriendsToday} pessoas que já fizeram hoje incentivadas. Abrir Juntos.`}
              className="rounded-2xl bg-[var(--surface-2)] px-2 py-3 text-center"
            >
              <p className="flex items-center justify-center gap-1 text-xs font-medium text-[var(--dim)]">
                <Heart size={14} aria-hidden /> Incentivos
              </p>
              <p className="mt-1 text-base font-extrabold">
                {cheeredToday}/{doneFriendsToday}
              </p>
              <p className="text-xs text-[var(--dim)]">hoje</p>
            </button>
          </div>
          {(!simpleMode || freeUnlockOpened(state, "atividades")) && (() => {
            const summary = activitySummaries(state.activities, state.simDate);
            return (
              <button
                type="button"
                onClick={onGoAtividades}
                aria-label={`Atividades: ${summary.week.count} esta semana, ${summary.month.count} neste mês${summary.month.distanceKm > 0 ? `, ${formatKm(summary.month.distanceKm)}` : ""}. ${state.stravaConnected ? "Strava conectado." : "Strava não conectado."} Abrir Atividades.`}
                className="mt-2.5 flex min-h-11 w-full items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 text-left"
              >
                <Activity size={18} className="shrink-0 text-[var(--accent)]" aria-hidden />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="font-bold">Atividades</span>
                  <span className="text-[var(--dim)]">
                    {" "}· {summary.week.count} esta semana · {summary.month.count} no mês
                    {summary.month.distanceKm > 0
                      ? ` · ${formatKm(summary.month.distanceKm)}`
                      : ""}
                    {" "}· {state.stravaConnected ? "Strava conectado" : "Strava off"}
                  </span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-[var(--dim)]" aria-hidden />
              </button>
            );
          })()}
      </section>
              </>
            ),
          },
          ...(!simpleMode ? [
          {
            id: "semana-mes",
            label: "Resumo da semana e do mês",
            node: (
              <>
      {/* retrospectiva do mês: resumo bonito e compartilhável */}
      {!simpleMode && (
        <>
          <ResumoSemana state={state} setState={setState} onGoJuntos={onGoJuntos} />
          <RetrospectivaMes state={state} setState={setState} onGoJuntos={onGoJuntos} />
        </>
      )}
              </>
            ),
          },
          ] : []),
          {
            id: "conta",
            label: "Minha conta",
            node: (
              <>
      {/* Minha conta no Geral: só conectores e backup.
          Personalização tem aba própria no Eu; Afiliados tem
          entrada própria aqui no Geral, acima (20/12/2026) */}
      <section aria-label="Minha conta: conectores e backup" className="mt-6">
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Minha conta
        </h2>
        <p className="mb-2.5 mt-0.5 text-sm text-[var(--dim)]">
          Conectores e backup, tudo junto.
        </p>
      <ContaConexoesBackup
        state={state}
        setState={setState}
        onToggleStrava={onToggleStrava}
        onSyncStrava={onSyncStrava}
        onGoFinancas={onGoFinancas}
        onSetAppMode={onSetAppMode}
      />
      </section>
              </>
            ),
          },
          {
            id: "assinatura",
            label: "Assinatura e sessão",
            node: <ContaRealSecao />,
          },
          {
            id: "ajuda",
            label: "Ajuda e segurança",
            node: (
              <>
      {/* ajuda e segurança por último no Geral, fora da
          Personalização: glossário, mapa e avisos, só para
          consultar */}
      <section aria-label="Ajuda e segurança" className="mt-6">
        <h2 className="mb-2.5 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Ajuda e segurança
        </h2>
        <button
          type="button"
          onClick={onOpenAjuda}
          aria-label="Abrir Ajuda e segurança: glossário curto, mapa do aplicativo, bloqueios, denúncias e avisos de segurança"
          className="flex w-full items-center gap-3.5 rounded-[28px] bg-[var(--surface)] px-4 py-4 text-left ring-1 ring-[var(--border)]"
        >
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
          >
            <ShieldCheck size={22} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className="block text-lg font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Glossário, mapa e segurança
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
              O que é cada nome, para onde cada aba leva e como se proteger
            </span>
          </span>
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"
          >
            <ChevronRight size={18} aria-hidden />
          </span>
        </button>
      </section>
              </>
            ),
          }
        ]}
      />
        </>
      )}

      {euTab === "conquistas" && (
        <>
      {/* blocos ordenáveis do Eu → Conquistas (20/12/2026,
          depois): chama, planta e baús, liga e selos trocam
          de lugar com a ordem salva. Explicação e abas ficam
          fixas acima; Perfil (identidade) e Personalização
          (grupos de ajuste) não reordenam */}
      <BlocosOrdenaveis
        toolLabel="Eu, aba Conquistas"
        {...blocosOrdenaveisProps(state, setState, "eu-conquistas", ["chama", "planta-baus", "liga", "selos"])}
        blocks={[
          {
            id: "chama",
            label: "Sua chama",
            node: (
              <>
      {/* Conquistas abre com a chama: dias seguidos em destaque,
          tocável para o Ranking (grupo, amigos e passe) */}
      <section aria-label="Sua chama" className="mt-4">
        <button
          type="button"
          onClick={() => onGoRanking()}
          aria-label={`Sua chama é ${flameName(plantInfo.index)}: ${state.streak} dias seguidos, ${state.todayClosed ? "check-in de hoje feito" : "check-in de hoje pendente"}. Toque para abrir o Ranking: grupo, sua divisão, amigos da semana e passe do mês, com a explicação do que pontua no final.`}
          className="flex w-full flex-col items-center rounded-[28px] border border-[var(--gold)]/40 px-4 py-4 text-center"
          style={{
            background:
              "linear-gradient(165deg, rgba(255,194,28,0.16), var(--surface) 68%)",
          }}
        >
          <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[var(--gold-soft)]/70 ring-1 ring-[var(--gold)]/40">
            <RhythmFlame level={plantInfo.index} size={62} pulse={!state.todayClosed} />
          </span>
          <span
            className="mt-2 flex items-baseline gap-1.5 text-3xl font-extrabold leading-none"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {state.streak} dias
            <span className="text-base font-semibold text-[var(--dim)]">seguidos</span>
          </span>
          <span className="mt-1.5 flex items-center gap-1.5 text-base font-extrabold text-[var(--gold)]">
            <Flame size={16} aria-hidden /> {flameName(plantInfo.index)}
          </span>
          <span className="mt-1 text-sm font-semibold text-[var(--dim)]">
            {state.todayClosed
              ? "Check-in de hoje feito · hoje garantido"
              : "Check-in pendente · marque o combinado de hábitos"}
          </span>
          <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-[var(--gold)]">
            <Trophy size={14} aria-hidden /> toque na chama para ver o ranking
            <ChevronRight size={14} aria-hidden />
          </span>
        </button>
      </section>

      {/* Conquistas: planta e baús juntos aqui, separados do
          Ranking (decisão do Maurício); liga/passe/missões logo
          abaixo e os selos depois */}
              </>
            ),
          },
          {
            id: "planta-baus",
            label: "Sua planta e seus baús",
            node: (
              <>
      <section aria-label="Conquistas: sua planta e seus baús" className="mt-4">
        <h2 className="mb-2.5 flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          <PlantIcon level={plantInfo.index} size={26} /> Sua planta e seus baús
        </h2>
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => onGoEvolution()}
            aria-label={`Minha planta: você é ${plantInfo.level.name}, ${state.points} pontos${plantInfo.next ? `, faltam ${plantInfo.missing} para virar ${plantInfo.next.name}` : ""}${chestsWaiting > 0 ? `, ${chestsWaiting} ${chestsWaiting === 1 ? "baú esperando" : "baús esperando"}` : ""}. Abrir Minha evolução: trilha da planta, pontos, missões e baús.`}
            className="rounded-[28px] border border-[var(--accent)]/40 px-4 py-4 text-left"
            style={{ background: "linear-gradient(165deg, rgba(0,220,140,0.18), var(--surface) 68%)" }}
          >
            <span className="flex items-start justify-between">
              <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--green-soft)]">
                <PlantIcon level={plantInfo.index} size={34} />
              </span>
              <ChevronRight size={18} className="mt-1 text-[var(--dim)]" aria-hidden />
            </span>
            <span className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--dim)]">
              Minha planta
              {chestsWaiting > 0 && (
                <span className="rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
                  {chestsWaiting} {chestsWaiting === 1 ? "baú" : "baús"}
                </span>
              )}
            </span>
            <span
              className="block text-xl font-extrabold leading-tight text-[var(--green)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {plantInfo.level.name}
            </span>
            <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
              {state.points} pontos no total
              {plantInfo.next
                ? ` · faltam ${plantInfo.missing} para ${plantInfo.next.name}`
                : " · sua planta virou floresta"}
            </span>
            <span aria-hidden className="mt-3 block h-2 overflow-hidden rounded-full bg-[var(--border)]">
              <span
                className="block h-full rounded-full bg-[var(--green-fill)] transition-all duration-500"
                style={{ width: `${plantInfo.next ? Math.max(4, plantInfo.progressPct) : 100}%` }}
              />
            </span>
          </button>
        </div>
        <div className="mt-2.5 rounded-[28px] bg-[var(--surface)] px-4">
          <button
            type="button"
            onClick={() => onGoEvolution("evolucao-baus")}
            aria-label={`Baús: ${chestsWaiting} ${chestsWaiting === 1 ? "baú esperando" : "baús esperando"} para abrir${chestsWaiting === 0 && nextChest.level ? `. O próximo vem ao virar ${nextChest.level.name}, faltam ${nextChest.missingPoints} pontos` : ""}. Abrir direto nos baús, em Minha evolução.`}
            className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
          >
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Gift size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-tight">Baús</span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                {chestsWaiting > 0
                  ? `${chestsWaiting} ${chestsWaiting === 1 ? "baú esperando" : "baús esperando"} para abrir`
                  : nextChest.level
                    ? `Nenhum esperando · próximo ao virar ${nextChest.level.name}`
                    : "Nenhum esperando · próximo no marco da corrente"}
              </span>
            </span>
            {chestsWaiting > 0 && (
              <span className="shrink-0 rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
                {chestsWaiting} para abrir
              </span>
            )}
            <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        </div>
      </section>

      {/* competição e atalho da semana, separados da planta e
          dos baús aqui de cima: liga e passe abrem o Ranking,
          missões abrem Minha evolução na seção delas */}
              </>
            ),
          },
          {
            id: "liga",
            label: "Liga, passe e missões",
            node: (
              <>
      <section aria-label="Liga, passe e missões" className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          <Trophy size={18} className="text-[var(--gold)]" aria-hidden /> Liga, passe e missões
        </h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          A competição do mês e o atalho da semana — planta e baús ficam aqui em
          cima, separados do Ranking.
        </p>
        <div className="mt-3 divide-y divide-[var(--border)]">
          <button
            type="button"
            onClick={() => onGoRanking("grupo")}
            aria-label={competing ? `Liga e divisão: divisão ${division.name}, ${monthPts} pontos no mês${nextDivision ? `, faltam ${nextDivision.points - monthPts} para ${nextDivision.name}` : ", divisão máxima"}. Abrir o Ranking.` : "Liga e divisão: você está fora da competição. Abrir o Ranking para ver e voltar quando quiser."}
            className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
          >
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" style={{ background: `color-mix(in srgb, ${division.color} 19%, transparent)`, color: division.color }}>
              <DivisionIcon size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-tight">Liga e divisão</span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                {competing
                  ? `Divisão ${division.name} · ${monthPts} pontos no mês${nextDivision ? ` · faltam ${nextDivision.points - monthPts} para ${nextDivision.name}` : " · divisão máxima"}`
                  : "Fora da competição · toque para ver e voltar quando quiser"}
              </span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onGoRanking("passe")}
            aria-label={`Passe do mês: ${passClaimedCount} de ${PASS_STEPS.length} degraus resgatados, ${passPointsValue} pontos de ação no mês${passClaimable.length > 0 ? `, ${passClaimable.length} bônus esperando resgate` : ""}. Abrir o passe no Ranking.`}
            className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
          >
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Ticket size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-tight">Passe do mês</span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                {passClaimedCount} de {PASS_STEPS.length} degraus resgatados
                {passClaimable.length > 0
                  ? ` · ${passClaimable.length} bônus para resgatar`
                  : passNext
                    ? ` · faltam ${passNext.points - passPointsValue} pontos para o próximo`
                    : " · todos os degraus alcançados"}
              </span>
            </span>
            {passClaimable.length > 0 && (
              <span className="shrink-0 rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
                {passClaimable.length} para resgatar
              </span>
            )}
            <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onGoEvolution("evolucao-missoes")}
            aria-label={`Missões da semana: ${missionsDone.length} de ${WEEKLY_MISSIONS.length} cumpridas${missionsClaimable.length > 0 ? `, ${missionsClaimable.length} com bônus para resgatar` : ""}. Abrir Minha evolução.`}
            className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
          >
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--pink-soft)] text-[var(--pink)]">
              <Flag size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-tight">Missões da semana</span>
              <span className="block text-sm leading-snug text-[var(--dim)]">
                {missionsDone.length} de {WEEKLY_MISSIONS.length} cumpridas
                {missionsClaimable.length > 0 ? ` · ${missionsClaimable.length} bônus para resgatar` : ""}
              </span>
            </span>
            {missionsClaimable.length > 0 && (
              <span className="shrink-0 rounded-full bg-[var(--gold-fill)] px-2 py-0.5 text-xs font-extrabold text-[#2b1f02]">
                {missionsClaimable.length} para resgatar
              </span>
            )}
            <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        </div>
      </section>

      {/* área pequena de selos: só as
          imagenzinhas e o caminho para a área completa */}
              </>
            ),
          },
          {
            id: "selos",
            label: "Meus selos",
            node: (
              <>
      <section aria-label="Meus selos" className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            <Award size={18} className="text-[var(--gold)]" aria-hidden /> Meus selos
          </h2>
          <p className="text-sm font-semibold text-[var(--dim)]">
            {earnedBadges.length} de {badges.length}
            {goldBadges > 0 ? ` · ${goldBadges} de ouro` : ""}
          </p>
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          {shownBadges.map((badge) => (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelosOpen(true)}
              aria-label={`Selo ${badge.label}, ${badge.tier === 0 ? "a conquistar" : BADGE_TIERS[badge.tier].label}, ${badge.value} ${badge.unit}. Ver área de selos.`}
              className="flex w-16 shrink-0 flex-col items-center gap-1.5"
            >
              <BadgeMedallion badge={badge} size={52} />
              <span className="w-full truncate text-center text-xs font-semibold text-[var(--dim)]">
                {badge.label}
              </span>
            </button>
          ))}
        </div>
        {earnedBadges.length === 0 && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Os primeiros selos vêm de comentar nas comunidades, elogiar e manter a corrente.
          </p>
        )}
        {nextBadgeUnlock && (
          <p className="mt-2.5 flex items-center gap-1.5 text-sm text-[var(--dim)]">
            <Lock size={14} className="shrink-0" aria-hidden />
            <span>
              {lockedBadges.length} selos novos desbloqueiam conforme sua
              planta cresce — os próximos ao virar{" "}
              <span className="font-bold text-[var(--green)]">{nextBadgeUnlock.name}</span>.
            </span>
          </p>
        )}
        <button
          type="button"
          onClick={() => setSelosOpen(true)}
          aria-label="Ver área única de selos: incentivar, fazer, comunidade, marcos e reconhecimento, todos num lugar só"
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full bg-[var(--surface-2)] py-3 text-base font-bold text-[var(--accent)]"
        >
          Ver área de selos <ChevronRight size={16} aria-hidden />
        </button>
      </section>
              </>
            ),
          }
        ]}
      />
        </>
      )}

      {euTab === "personalizacao" && (
        <Personalizacao
          state={state}
          setState={setState}
          onBack={() => setEuTab(persOrigin)}
          onReplayTutorial={onReplayTutorial}
          onOpenConectores={() => setEuTab("geral")}
        />
      )}
    </main>
  );
}
