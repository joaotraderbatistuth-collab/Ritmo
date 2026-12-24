/* Eu — perfil público próprio, área única de selos e personalização de etiquetas. */
import {
Avatar,
myInitials,
myName,
myPhoto
} from "./compartilhado";
import {
isSimpleMode,
type SimState
} from "./estado";
import {
DEFAULT_LABELS,
LABEL_COLORS,
LABEL_ICONS,
effectiveLabelChoice,
labelChoiceStyle,
labelUsageCounts,
mapStateLabels,
type LabelColorKey,
type LabelIconKey,
type LabelStyleChoice
} from "./etiquetas";
import {
LEVELS,
PlantIcon,
RhythmFlame,
flameName,
levelInfo
} from "./gamificacao";
import {
TestimonialsSection
} from "./juntos-pessoas";
import {
ArrowDown,
ArrowLeft,
ArrowUp,
Award,
Check,
Crown,
Flame,
Heart,
Lock,
Medal,
Pencil,
Plus,
RotateCcw,
Trash2
} from "lucide-react";
import {
DIVISIONS,
divisionIndexFor
} from "./moedas";
import {
COMPLIMENT_BADGES,
COMPLIMENT_TYPES
} from "./pessoas-reconhecimento";
import {
marcoSelos
} from "./ranking";
import {
useState
} from "react";
import {
BADGE_CATEGORIES,
BADGE_TIERS,
BadgeMedallion,
myBadges,
type BadgeCategory,
type MyBadge
} from "./selos";

export function MyPublicProfile({
  state,
  onClose,
  onOpenProfile,
}: {
  state: SimState;
  onClose: () => void;
  onOpenProfile?: (id: string) => void;
}) {
  const simpleMode = isSimpleMode(state);
  const level = levelInfo(state.points);
  const division =
    DIVISIONS[divisionIndexFor(state.monthPoints ?? 0)] ??
    { name: "Bronze", points: 0, color: "#d08a4e", icon: Medal };
  const DivisionIcon = division.icon;
  const badges = myBadges(state).filter((b) => b.tier > 0);
  const totalCompliments = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Meu perfil público, como as pessoas veem você"
      className="pagina-cheia fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)] px-4 pb-safe-offset-36 pt-4"
    >
      <div className="anim-rise mx-auto w-full max-w-[430px]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Voltar do meu perfil público"
          className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
        >
          <ArrowLeft size={18} aria-hidden /> Voltar
        </button>
        <p className="mt-3 text-center text-sm font-semibold text-[var(--dim)]">
          É assim que as pessoas veem você
        </p>

        <section
          aria-label={`Perfil público de ${myName(state)}`}
          className="mt-2 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5 text-center"
        >
          <div className="flex justify-center">
            <Avatar initials={myInitials(state)} color="#0b6e4f" size={80} photoUrl={myPhoto(state)} />
          </div>
          <h1
            className="mt-3 text-2xl font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {myName(state)}
          </h1>
          {/* sua chama logo abaixo do nome, igual à do perfil das
              pessoas: chama viva no círculo dourado, com os dias */}
          <div
            className="mt-2 flex flex-col items-center"
            role="img"
            aria-label={`Sua chama: ${flameName(level.index)}, ${state.streak > 0 ? `${state.streak} dias seguidos` : "começando agora"}`}
          >
            <span className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[var(--gold-soft)]/70 ring-1 ring-[var(--gold)]/40">
              <RhythmFlame level={level.index} size={60} pulse />
            </span>
            <p className="mt-1.5 text-base font-extrabold leading-tight">
              {state.streak > 0 ? `${state.streak} dias seguidos` : "começando agora"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-[var(--gold)]">
              <Flame size={14} aria-hidden /> {flameName(level.index)}
            </p>
          </div>
          {!simpleMode && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
            <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
              <PlantIcon level={level.index} size={40} />
              <p className="min-w-0 leading-tight">
                <span className="block text-xs font-semibold text-[var(--dim)]">Planta</span>
                <span className="block truncate text-base font-extrabold text-[var(--green)]">
                  {level.level.name}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{ background: `color-mix(in srgb, ${division.color} 15%, transparent)`, color: division.color }}
              >
                <DivisionIcon size={20} />
              </span>
              <p className="min-w-0 leading-tight">
                <span className="block text-xs font-semibold text-[var(--dim)]">
                  Nível no ranking
                </span>
                <span
                  className="block break-words text-sm font-extrabold leading-snug"
                  style={{ color: division.color }}
                >
                  Divisão {division.name}
                </span>
              </p>
            </div>
          </div>
          )}
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold text-[var(--dim)]">
            <span className="flex items-center gap-1">
              <Heart size={16} className="text-[var(--pink)]" aria-hidden /> {totalCompliments}{" "}
              {totalCompliments === 1 ? "elogio recebido" : "elogios recebidos"}
            </span>
            <span className="flex items-center gap-1">
              <Award size={16} className="text-[var(--gold)]" aria-hidden /> {badges.length}{" "}
              {badges.length === 1 ? "selo" : "selos"}
            </span>
          </p>
        </section>

        <section
          aria-label="Elogios recebidos"
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
        >
          <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Elogios recebidos
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {COMPLIMENT_TYPES.map((type) => {
              const Icon = type.icon;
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
                    {state.myComplimentsReceived[type.key] ?? 0}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {!simpleMode && (
        <section
          aria-label="Selos de reconhecimento"
          className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
        >
          <h2
            className="flex items-center gap-2 text-lg font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Award size={18} className="text-[var(--gold)]" aria-hidden /> Selos de
            reconhecimento
          </h2>
          {badges.length > 0 ? (
            <ul className="mt-3 space-y-2.5">
              {badges.map((badge) => (
                <li key={badge.id} className="flex items-center gap-3">
                  <BadgeMedallion badge={badge} size={44} />
                  <p className="min-w-0 leading-tight">
                    <span className="block truncate text-base font-bold">{badge.label}</span>
                    <span
                      className="block text-sm font-semibold capitalize"
                      style={{ color: BADGE_TIERS[badge.tier].color }}
                    >
                      {BADGE_TIERS[badge.tier].label} · {badge.value} {badge.unit}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-base text-[var(--dim)]">
              Os selos aparecem conforme você comenta, elogia e mantém a corrente.
            </p>
          )}
        </section>
        )}

        <TestimonialsSection
          state={state}
          testimonials={state.myTestimonials}
          personName={myName(state)}
          onOpenProfile={onOpenProfile}
        />

        <p className="mt-4 flex items-start gap-2 rounded-3xl bg-[var(--surface)] px-4 py-3.5 text-sm leading-relaxed text-[var(--dim)]">
          <Lock size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
          {simpleMode
            ? "Perfil público: só chama, elogios e depoimentos. Finanças, metas e hábitos nunca aparecem aqui — eles ficam na sua área Eu, que é só sua."
            : "Perfil público: só chama, nível na liga, planta, selos, elogios e depoimentos. Finanças, metas e hábitos nunca aparecem aqui — eles ficam na sua área Eu, que é só sua."}
        </p>
      </div>
    </div>
  );
}


/* área única de selos: TODOS os selos num lugar só — os de
   incentivar/fazer/comunidade (bronze, prata e ouro, desbloqueando
   com a planta), os selos de marco e os selos de reconhecimento
   dos elogios recebidos. Aberta pelo "Ver área de selos" do Eu,
   pela busca e pela voz. No perfil, os selos da pessoa aparecem
   como vitrine; a coleção completa, com regra e progresso, é aqui. */
export function SelosArea({ state, onBack }: { state: SimState; onBack: () => void }) {
  const badges = myBadges(state);
  const marcos = marcoSelos(state);
  const marcosDone = marcos.filter((m) => m.progress >= m.target).length;
  const closestMarco = marcos
    .filter((m) => m.progress < m.target)
    .sort((a, b) => b.progress / b.target - a.progress / a.target)[0];
  const complimentsReceived = COMPLIMENT_TYPES.reduce(
    (sum, type) => sum + (state.myComplimentsReceived[type.key] ?? 0),
    0,
  );
  const reconhecimentoDone = COMPLIMENT_BADGES.filter(
    (b) => complimentsReceived >= b.threshold,
  ).length;
  const totalSelos = badges.length + marcos.length + COMPLIMENT_BADGES.length;
  const earned = badges.filter((b) => b.tier > 0);
  const byTier = [1, 2, 3].map((tier) => badges.filter((b) => b.tier === tier).length);
  const plant = levelInfo(state.points);
  const locked = badges.filter((b) => b.locked);
  const nextUnlockLevel = locked.length > 0
    ? Math.min(...locked.map((b) => b.unlockLevel))
    : null;
  const nextUnlock = nextUnlockLevel !== null ? LEVELS[nextUnlockLevel] : null;
  const [filter, setFilter] = useState<"todos" | BadgeCategory | "marcos" | "bloqueados">("todos");

  const filterOptions: { key: "todos" | BadgeCategory | "marcos" | "bloqueados"; label: string; count: number }[] = [
    { key: "todos", label: "Todos", count: totalSelos },
    ...BADGE_CATEGORIES.map((cat) => ({
      key: cat.key as "todos" | BadgeCategory | "marcos" | "bloqueados",
      label: cat.label,
      count: badges.filter((b) => b.category === cat.key).length,
    })),
    { key: "marcos", label: "Marcos", count: marcos.length },
    ...(locked.length > 0
      ? [{ key: "bloqueados" as const, label: "Bloqueados", count: locked.length }]
      : []),
  ];

  const visible = badges.filter((badge) => {
    if (filter === "todos") return true;
    if (filter === "marcos") return false;
    if (filter === "bloqueados") return badge.locked;
    return badge.category === filter;
  });

  /* agrupados pelo nível da planta que desbloqueia: Semente e
     Broto já abertos, os próximos como prévia do que vem */
  const groups = [...new Set(visible.map((b) => b.unlockLevel))]
    .sort((a, b) => a - b)
    .map((level) => ({
      level,
      levelInfo: LEVELS[level] ?? LEVELS[0]!,
      items: visible.filter((b) => b.unlockLevel === level),
      isLocked: plant.index < level,
    }));

  function badgeCard(badge: MyBadge) {
    const tier = BADGE_TIERS[badge.tier];
    const nextTier = badge.tier < 3 ? BADGE_TIERS[badge.tier + 1] : null;
    const unlockInfo = LEVELS[badge.unlockLevel] ?? LEVELS[0]!;
    const progressPct =
      badge.nextThreshold !== null && badge.nextThreshold > 0
        ? Math.min(100, (badge.value / badge.nextThreshold) * 100)
        : 100;
    const categoryLabel =
      BADGE_CATEGORIES.find((cat) => cat.key === badge.category)?.label ?? "";
    return (
      <li
        key={badge.id}
        className={`rounded-3xl border px-4 py-4 ${
          badge.locked
            ? "border-dashed border-[var(--border)] bg-[var(--surface)]/60"
            : "border-[var(--border)] bg-[var(--surface)]"
        }`}
      >
        <div className="flex items-start gap-3.5">
          <BadgeMedallion badge={badge} size={56} />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <span
                className="text-lg font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {badge.label}
              </span>
              {badge.locked ? (
                <span className="flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--dim)]">
                  <Lock size={12} aria-hidden /> desbloqueia ao virar {unlockInfo.name}
                </span>
              ) : (
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-extrabold capitalize"
                  style={{ background: tier.soft, color: tier.color }}
                >
                  {badge.tier === 0 ? "a conquistar" : tier.label}
                </span>
              )}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{badge.rule}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold">
              {badge.value}{" "}
              <span className="text-sm font-semibold text-[var(--dim)]">{badge.unit}</span>
              <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                {categoryLabel}
              </span>
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2" aria-label={`Níveis do selo ${badge.label}`}>
          {badge.thresholds.map((threshold, i) => {
            const levelTier = BADGE_TIERS[i + 1];
            const reached = !badge.locked && badge.value >= threshold;
            if (!levelTier) return null;
            return (
              <span
                key={levelTier.label}
                className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 text-sm font-bold capitalize"
                style={
                  reached
                    ? { background: levelTier.soft, color: levelTier.color }
                    : { background: "var(--surface-2)", color: "var(--dim)" }
                }
              >
                {reached ? (
                  <Check size={16} strokeWidth={3} aria-hidden />
                ) : (
                  <Lock size={14} aria-hidden />
                )}
                {levelTier.label} · {threshold}
              </span>
            );
          })}
        </div>
        {badge.locked ? (
          <p className="mt-3 flex items-start gap-1.5 text-sm leading-relaxed text-[var(--dim)]">
            <PlantIcon level={badge.unlockLevel} size={22} dim />
            <span>
              Sua planta é{" "}
              <span className="font-bold text-[var(--text)]">{plant.level.name}</span>.
              Ao virar{" "}
              <span className="font-bold text-[var(--green)]">{unlockInfo.name}</span>{" "}
              ({unlockInfo.points} pontos), este selo abre — e o que você já
              fez conta na hora.
            </span>
          </p>
        ) : badge.nextThreshold !== null && nextTier ? (
          <div className="mt-3">
            <p className="text-sm text-[var(--dim)]">
              Faltam{" "}
              <span className="font-bold text-[var(--text)]">{badge.missing}</span> para o{" "}
              <span className="font-bold capitalize" style={{ color: nextTier.color }}>
                {nextTier.label}
              </span>
              .
            </p>
            <div
              className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={badge.value}
              aria-valuemin={0}
              aria-valuemax={badge.nextThreshold}
              aria-label={`Progresso do selo ${badge.label}: ${badge.value} de ${badge.nextThreshold} ${badge.unit} para o ${nextTier.label}`}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progressPct}%`, background: nextTier.color }}
              />
            </div>
          </div>
        ) : (
          <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-[var(--gold)]">
            <Crown size={16} aria-hidden /> Ouro conquistado. Esse selo está completo.
          </p>
        )}
      </li>
    );
  }

  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Voltar"
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> Voltar
      </button>
      <h1 className="mt-1 text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        Área de selos
      </h1>
      <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
        Todos os seus selos num lugar só: incentivar o outro, fazer e
        participar da comunidade (bronze, prata e ouro, desbloqueando
        conforme sua planta cresce), os selos de marco e os de
        reconhecimento dos elogios que você recebe.
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-3.5">
        <PlantIcon level={plant.index} size={44} />
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold leading-snug">
            Sua planta é {plant.level.name}
            <span className="font-semibold text-[var(--dim)]"> · {state.points} pontos no total</span>
          </p>
          <p className="text-sm leading-snug text-[var(--dim)]">
            {nextUnlock
              ? `Ao virar ${nextUnlock.name} (${nextUnlock.points} pontos), ${locked.filter((b) => b.unlockLevel === nextUnlockLevel).length} ${locked.filter((b) => b.unlockLevel === nextUnlockLevel).length === 1 ? "selo novo abre" : "selos novos abrem"} para você caçar.`
              : "Todos os selos já estão desbloqueados para a sua planta."}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Resumo dos seus selos">
        <span className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-bold">
          <Award size={16} className="text-[var(--gold)]" aria-hidden />
          {earned.length + marcosDone + reconhecimentoDone} de {totalSelos} selos conquistados
        </span>
        {byTier.map((count, i) => {
          const tier = BADGE_TIERS[i + 1];
          if (!tier) return null;
          return (
            <span
              key={tier.label}
              className="flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold capitalize"
              style={{ background: tier.soft, color: tier.color }}
            >
              {count} de {tier.label}
            </span>
          );
        })}
        {locked.length > 0 && (
          <span className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]">
            <Lock size={14} aria-hidden /> {locked.length} bloqueados pela planta
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar selos">
        {filterOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={filter === option.key}
            aria-label={`Mostrar selos: ${option.label}, ${option.count}`}
            onClick={() => setFilter(option.key)}
            className={`h-11 rounded-full px-4 text-sm font-bold ${
              filter === option.key
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {option.label} · {option.count}
          </button>
        ))}
      </div>

      {groups.map((group) => (
        <section
          key={group.level}
          aria-label={
            group.isLocked
              ? `Selos que desbloqueiam ao virar ${group.levelInfo.name}`
              : `Selos desbloqueados desde ${group.levelInfo.name}`
          }
          className="mt-6"
        >
          <div className="flex items-center gap-2.5">
            <PlantIcon level={group.level} size={34} dim={group.isLocked} />
            <div className="min-w-0 flex-1">
              <h2
                className="text-lg font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {group.level === 0
                  ? "Desde a Semente"
                  : group.isLocked
                    ? `Ao virar ${group.levelInfo.name}`
                    : `Desbloqueados no ${group.levelInfo.name}`}
              </h2>
              <p className="text-sm text-[var(--dim)]">
                {group.isLocked
                  ? `${group.levelInfo.points} pontos · ${group.levelInfo.marco} — prévia do que vem`
                  : `${group.items.length} ${group.items.length === 1 ? "selo" : "selos"} para conquistar`}
              </p>
            </div>
            {group.isLocked && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-extrabold text-[var(--dim)]">
                <Lock size={12} aria-hidden /> bloqueado
              </span>
            )}
          </div>
          <ul className="mt-3 space-y-3">{group.items.map(badgeCard)}</ul>
        </section>
      ))}

      {(filter === "todos" || filter === "marcos") && (
        <section
          aria-label={`Selos de marco: ${marcosDone} de ${marcos.length} conquistados`}
          className="mt-6 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              <Award size={20} className="text-[var(--gold)]" aria-hidden /> Selos de marco
            </h2>
            <span className="text-base font-extrabold text-[var(--gold)]">
              {marcosDone}/{marcos.length}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            Marcos da jornada, do comum ao épico.
          </p>
          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuenow={marcosDone}
            aria-valuemin={0}
            aria-valuemax={marcos.length}
            aria-label={`${marcosDone} de ${marcos.length} selos de marco`}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${(marcosDone / marcos.length) * 100}%` }}
            />
          </div>
          {closestMarco && (
            <p className="mt-2.5 text-sm text-[var(--dim)]">
              Quase lá:{" "}
              <span className="font-bold text-[var(--text)]">{closestMarco.name}</span>{" "}
              ({closestMarco.progress.toLocaleString("pt-BR")}/
              {closestMarco.target.toLocaleString("pt-BR")})
            </p>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {marcos.map((m) => {
              const done = m.progress >= m.target;
              const Icon = m.icon;
              return (
                <div
                  key={m.id}
                  aria-label={`Selo de marco ${m.name}, ${m.rarity.toLowerCase()}: ${done ? "conquistado" : `${m.progress} de ${m.target}`}`}
                  className={`flex flex-col items-center rounded-3xl px-2 py-3.5 text-center ${
                    done
                      ? "bg-[var(--green-soft)] ring-1 ring-[var(--green)]/40"
                      : "bg-[var(--surface-2)]/60"
                  }`}
                >
                  <span className="relative">
                    <Icon
                      size={30}
                      className={done ? "text-[var(--gold)]" : "text-[var(--dim)]"}
                      aria-hidden
                    />
                    {!done && (
                      <span aria-hidden className="absolute -right-3 -top-1.5 text-[var(--dim)]">
                        <Lock size={12} />
                      </span>
                    )}
                  </span>
                  <span className={`mt-2 text-sm font-bold leading-tight ${done ? "" : "text-[var(--dim)]"}`}>
                    {m.name}
                  </span>
                  <span className="mt-0.5 text-2xs font-extrabold tracking-widest" style={{ color: m.rarityColor }}>
                    {m.rarity}
                  </span>
                  {!done && (
                    <>
                      <span className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]" aria-hidden>
                        <span
                          className="block h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${Math.min(100, (m.progress / m.target) * 100)}%` }}
                        />
                      </span>
                      <span className="mt-1 text-xs text-[var(--dim)]">
                        {m.progress.toLocaleString("pt-BR")}/{m.target.toLocaleString("pt-BR")}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {filter === "todos" && (
        <section
          aria-label={`Selos de reconhecimento: ${reconhecimentoDone} de ${COMPLIMENT_BADGES.length} conquistados, com ${complimentsReceived} elogios recebidos`}
          className="mt-6 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              <Heart size={20} className="text-[var(--pink)]" aria-hidden /> Selos de reconhecimento
            </h2>
            <span className="text-base font-extrabold text-[var(--gold)]">
              {reconhecimentoDone}/{COMPLIMENT_BADGES.length}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            Nascem dos elogios que você recebe no perfil — você já tem{" "}
            {complimentsReceived} {complimentsReceived === 1 ? "elogio" : "elogios"}.
            No perfil público eles aparecem como vitrine; a coleção é aqui.
          </p>
          <ul className="mt-3 space-y-2.5">
            {COMPLIMENT_BADGES.map((b) => {
              const done = complimentsReceived >= b.threshold;
              const tierMeta = BADGE_TIERS[b.tier];
              const Icon = b.icon;
              return (
                <li
                  key={b.threshold}
                  aria-label={`Selo de reconhecimento ${b.label}: ${done ? "conquistado" : `${complimentsReceived} de ${b.threshold} elogios`}`}
                  className={`flex items-center gap-3.5 rounded-3xl px-4 py-3.5 ${
                    done ? "bg-[var(--green-soft)] ring-1 ring-[var(--green)]/40" : "bg-[var(--surface-2)]/60"
                  }`}
                >
                  <span
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                    style={{ background: tierMeta.soft, color: tierMeta.color }}
                  >
                    <Icon size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-base font-bold leading-tight ${done ? "" : "text-[var(--dim)]"}`}>
                      {b.label}
                    </span>
                    <span className="block text-sm text-[var(--dim)]">
                      {b.threshold} elogios recebidos
                    </span>
                  </span>
                  {done ? (
                    <span className="flex shrink-0 items-center gap-1 text-sm font-extrabold capitalize" style={{ color: tierMeta.color }}>
                      <Check size={16} strokeWidth={3} aria-hidden /> {tierMeta.label}
                    </span>
                  ) : (
                    <span className="shrink-0 text-sm font-bold text-[var(--dim)]">
                      {complimentsReceived}/{b.threshold}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}


/* Personalizar → Etiquetas: a lista inteira na mão da pessoa —
   criar, renomear, trocar cor e ícone, mudar a ordem e excluir.
   Vale na hora em tudo: a ordem daqui é a ordem ao etiquetar, e
   renomear/excluir alcançam tudo que já está etiquetado. */
export function LabelPreview({
  name,
  choice,
}: {
  name: string;
  choice: LabelStyleChoice;
}) {
  const style = labelChoiceStyle(choice);
  const Icon = style.icon;
  return (
    <span
      className="inline-flex max-w-full items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold"
      style={{ background: style.soft, color: style.color }}
    >
      <Icon size={16} aria-hidden className="shrink-0" />
      <span className="truncate">{name}</span>
    </span>
  );
}

export function LabelColorPicker({
  labelName,
  value,
  onChange,
  buttonClass,
}: {
  labelName: string;
  value: LabelColorKey;
  onChange: (color: LabelColorKey) => void;
  buttonClass: string;
}) {
  const selected = LABEL_COLORS.find((c) => c.key === value);
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">
        Cor{" "}
        <span className="font-normal text-[var(--dim)]">
          · {selected?.label ?? ""}
        </span>
      </p>
      <div
        className="mt-1.5 flex flex-wrap gap-2"
        role="group"
        aria-label={`Cor da etiqueta ${labelName}`}
      >
        {LABEL_COLORS.map((color) => {
          const active = color.key === value;
          return (
            <button
              key={color.key}
              type="button"
              aria-pressed={active}
              aria-label={`Cor ${color.label.toLowerCase()} para a etiqueta ${labelName}${active ? " (escolhida)" : ""}`}
              onClick={() => onChange(color.key)}
              className={`flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-[var(--border)] ${buttonClass}`}
              style={{ background: color.soft }}
            >
              <span
                aria-hidden
                className="flex h-6 w-6 items-center justify-center rounded-full"
                style={{ background: color.color, color: "#07130d" }}
              >
                {active && <Check size={16} strokeWidth={3.2} aria-hidden />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LabelIconPicker({
  labelName,
  choice,
  onChange,
  buttonClass,
}: {
  labelName: string;
  choice: LabelStyleChoice;
  onChange: (icon: LabelIconKey) => void;
  buttonClass: string;
}) {
  const selected = LABEL_ICONS.find((i) => i.key === choice.icon);
  const style = labelChoiceStyle(choice);
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">
        Ícone{" "}
        <span className="font-normal text-[var(--dim)]">
          · {selected?.label ?? ""}
        </span>
      </p>
      <div
        className="mt-1.5 flex flex-wrap gap-2"
        role="group"
        aria-label={`Ícone da etiqueta ${labelName}`}
      >
        {LABEL_ICONS.map((option) => {
          const active = option.key === choice.icon;
          const Icon = option.icon;
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={active}
              aria-label={`Ícone ${option.label.toLowerCase()} para a etiqueta ${labelName}${active ? " (escolhido)" : ""}`}
              onClick={() => onChange(option.key)}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-[var(--border)] ${buttonClass}`}
              style={
                active
                  ? { background: style.soft, color: style.color }
                  : { color: "var(--dim)" }
              }
            >
              <Icon size={18} aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PersonalizarEtiquetas({
  state,
  setState,
  focused = false,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  /* aberta pelo botão Personalizar das etiquetas: destacada */
  focused?: boolean;
}) {
  const labels = state.labels;
  const choices = state.labelStyles ?? {};
  const usage = labelUsageCounts(state);
  const [editing, setEditing] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newChoice, setNewChoice] = useState<LabelStyleChoice>({
    color: "verde",
    icon: "etiqueta",
  });
  const [note, setNote] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const missingDefaults = DEFAULT_LABELS.filter(
    (d) => !labels.some((l) => l.toLowerCase() === d.toLowerCase()),
  );

  function openEdit(label: string) {
    if (editing === label) {
      setEditing(null);
      return;
    }
    setEditing(label);
    setNameDraft(label);
    setConfirmDelete(false);
    setEditError(null);
  }

  function setChoice(label: string, choice: LabelStyleChoice) {
    setState({
      ...state,
      labelStyles: { ...choices, [label]: choice },
    });
  }

  function rename(label: string) {
    const clean = nameDraft.trim().slice(0, 30);
    if (!clean) {
      setEditError("Escreva um nome para a etiqueta ou feche sem salvar.");
      return;
    }
    if (clean === label) {
      setEditError(null);
      setNote(`A etiqueta continua ${label}.`);
      setEditing(null);
      return;
    }
    const clash = labels.find(
      (l) => l !== label && l.toLowerCase() === clean.toLowerCase(),
    );
    if (clash) {
      setEditError(
        `Já existe uma etiqueta chamada ${clash}. Escolha outro nome para esta.`,
      );
      return;
    }
    const count = usage[label] ?? 0;
    const next = mapStateLabels(state, (ls) => [
      ...new Set(ls.map((l) => (l === label ? clean : l))),
    ]);
    /* a etiqueta renomeada mantém a cor e o ícone que tinha,
       mesmo se nunca foi personalizada: sem isso, o estilo de
       sempre (preso ao nome antigo) trocaria sozinho */
    const nextStyles = { ...choices };
    nextStyles[clean] = effectiveLabelChoice(label, choices);
    delete nextStyles[label];
    setState({
      ...next,
      labels: labels.map((l) => (l === label ? clean : l)),
      labelStyles: nextStyles,
    });
    setEditing(clean);
    setNameDraft(clean);
    setEditError(null);
    setNote(
      `Pronto: ${label} virou ${clean}${
        count > 0
          ? ` em ${count} ${count === 1 ? "item etiquetado" : "itens etiquetados"}`
          : ""
      }.`,
    );
  }

  function remove(label: string) {
    const count = usage[label] ?? 0;
    const next = mapStateLabels(state, (ls) =>
      ls.filter((l) => l !== label),
    );
    const nextStyles = { ...choices };
    delete nextStyles[label];
    setState({
      ...next,
      labels: labels.filter((l) => l !== label),
      labelStyles: nextStyles,
    });
    setEditing(null);
    setConfirmDelete(false);
    setEditError(null);
    setNote(
      `Etiqueta ${label} excluída${
        count > 0
          ? ` e tirada de ${count} ${count === 1 ? "item" : "itens"}`
          : ""
      }.`,
    );
  }

  function move(label: string, dir: -1 | 1) {
    const index = labels.indexOf(label);
    const target = index + dir;
    if (index < 0 || target < 0 || target >= labels.length) return;
    const next = [...labels];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    setState({ ...state, labels: next });
    setNote(
      `${label} agora é a ${target + 1}ª etiqueta da lista, e é nessa ordem que ela aparece ao etiquetar.`,
    );
  }

  function addNew() {
    const clean = newName.trim().slice(0, 30);
    if (!clean) {
      setAddError("Escreva o nome da nova etiqueta.");
      return;
    }
    const clash = labels.find(
      (l) => l.toLowerCase() === clean.toLowerCase(),
    );
    if (clash) {
      setAddError(
        `Já existe uma etiqueta chamada ${clash}. Ela está na lista acima, pronta para editar.`,
      );
      return;
    }
    setState({
      ...state,
      labels: [...labels, clean],
      labelStyles: { ...choices, [clean]: newChoice },
    });
    setNewName("");
    setAdding(false);
    setAddError(null);
    setNote(
      `Etiqueta ${clean} criada. Ela já aparece ao etiquetar qualquer hábito, tarefa, meta ou o que for.`,
    );
  }

  function restoreDefaults() {
    setState({ ...state, labels: [...labels, ...missingDefaults] });
    setNote(
      missingDefaults.length === 1
        ? `A etiqueta básica ${missingDefaults[0]} voltou para o fim da lista.`
        : `As etiquetas básicas que faltavam voltaram para o fim da lista: ${missingDefaults.join(", ")}.`,
    );
  }

  return (
    <section
      id="personalizacao-etiquetas"
      aria-label="Etiquetas"
      className={`mt-4 scroll-mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4${focused ? " ring-2 ring-[var(--accent)]/70" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2
            className="text-lg font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Etiquetas
          </h2>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            As suas etiquetas, do seu jeito: crie, renomeie, troque a cor e o
            ícone, mude a ordem ou exclua. A mesma lista vale para tudo —
            hábitos, tarefas, metas, quadros, finanças, diário e o resto — e a
            ordem daqui é a ordem que aparece ao etiquetar. Renomear e excluir
            alcançam tudo que já está etiquetado.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--gold)]">
          {labels.length} {labels.length === 1 ? "etiqueta" : "etiquetas"}
        </span>
      </div>

      {labels.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-sm text-[var(--dim)]">
          Nenhuma etiqueta por enquanto. Crie a primeira aqui embaixo — ou
          traga as cinco básicas de volta — e ela passa a aparecer ao
          etiquetar qualquer coisa.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {labels.map((label, index) => {
            const choice = effectiveLabelChoice(label, choices);
            const count = usage[label] ?? 0;
            const isDefault = DEFAULT_LABELS.some(
              (d) => d.toLowerCase() === label.toLowerCase(),
            );
            const open = editing === label;
            return (
              <li
                key={label}
                className="rounded-2xl bg-[var(--surface-2)] px-3 py-2"
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`${open ? "Fechar" : "Editar"} a etiqueta ${label}: nome, cor, ícone ou excluir`}
                    onClick={() => openEdit(label)}
                    className="min-w-0 flex-1 py-1 text-left"
                  >
                    <LabelPreview name={label} choice={choice} />
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--dim)]">
                      <span>
                        {isDefault ? "básica · " : ""}
                        {count > 0
                          ? `em ${count} ${count === 1 ? "item" : "itens"}`
                          : "ainda sem uso"}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-[var(--accent)]">
                        <Pencil size={12} aria-hidden /> Editar
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Subir ${label} na ordem das etiquetas`}
                    disabled={index === 0}
                    onClick={() => move(label, -1)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] disabled:opacity-30"
                  >
                    <ArrowUp size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label={`Descer ${label} na ordem das etiquetas`}
                    disabled={index === labels.length - 1}
                    onClick={() => move(label, 1)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)] disabled:opacity-30"
                  >
                    <ArrowDown size={18} aria-hidden />
                  </button>
                </div>

                {open && (
                  <div className="anim-rise mt-2 rounded-2xl bg-[var(--surface)] px-3.5 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <LabelPreview
                        name={nameDraft.trim() || label}
                        choice={choice}
                      />
                      <span className="text-xs text-[var(--dim)]">
                        é assim que ela aparece
                      </span>
                    </div>
                    <label
                      htmlFor={`etiqueta-nome-${index}`}
                      className="mt-3 block text-sm font-semibold"
                    >
                      Nome da etiqueta
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id={`etiqueta-nome-${index}`}
                        aria-label={`Nome da etiqueta ${label}`}
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") rename(label);
                        }}
                        maxLength={30}
                        autoComplete="off"
                        className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        aria-label={`Salvar o novo nome da etiqueta ${label}`}
                        onClick={() => rename(label)}
                        className="btn-primary h-12 shrink-0 rounded-full px-5 text-base font-extrabold"
                      >
                        Salvar
                      </button>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--dim)]">
                      Renomear muda o nome em tudo que já está etiquetado
                      {count > 0
                        ? ` (${count} ${count === 1 ? "item" : "itens"})`
                        : ""}
                      , sem tirar a etiqueta de nada.
                    </p>
                    {editError && (
                      <p
                        role="alert"
                        className="mt-2 text-sm font-medium text-[var(--danger)]"
                      >
                        {editError}
                      </p>
                    )}
                    <LabelColorPicker
                      labelName={label}
                      value={choice.color}
                      onChange={(color) =>
                        setChoice(label, { ...choice, color })
                      }
                      buttonClass="bg-[var(--surface-2)]"
                    />
                    <LabelIconPicker
                      labelName={label}
                      choice={choice}
                      onChange={(icon) =>
                        setChoice(label, { ...choice, icon })
                      }
                      buttonClass="bg-[var(--surface-2)]"
                    />
                    <p className="mt-2 text-sm text-[var(--dim)]">
                      Cor e ícone valem na hora, em todo lugar onde a etiqueta
                      aparece.
                    </p>

                    {confirmDelete ? (
                      <div className="mt-3 rounded-2xl bg-[var(--danger-fill)]/15 px-3.5 py-3">
                        <p className="text-sm font-semibold text-[var(--danger)]">
                          Excluir a etiqueta {label}?
                        </p>
                        <p className="mt-0.5 text-sm text-[var(--dim)]">
                          {count > 0
                            ? `Ela sai da lista e de ${count} ${count === 1 ? "item etiquetado" : "itens etiquetados"}. Os itens continuam, só sem esta etiqueta.`
                            : "Ela sai da lista. Nenhum item está com ela agora."}
                          {isDefault
                            ? " Por ser uma das básicas, dá para trazê-la de volta aqui embaixo depois."
                            : ""}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            aria-label={`Confirmar a exclusão da etiqueta ${label}`}
                            onClick={() => remove(label)}
                            className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--danger-fill)] px-4 text-sm font-extrabold text-[#2b0f0a]"
                          >
                            <Trash2 size={16} aria-hidden /> Excluir de vez
                          </button>
                          <button
                            type="button"
                            aria-label={`Cancelar a exclusão da etiqueta ${label}`}
                            onClick={() => setConfirmDelete(false)}
                            className="flex h-11 items-center rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Excluir a etiqueta ${label}`}
                          onClick={() => setConfirmDelete(true)}
                          className="flex h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--danger)]"
                        >
                          <Trash2 size={16} aria-hidden /> Excluir etiqueta
                        </button>
                        <button
                          type="button"
                          aria-label={`Fechar a edição da etiqueta ${label}`}
                          onClick={() => setEditing(null)}
                          className="flex h-11 items-center rounded-full px-3 text-sm font-bold text-[var(--accent)]"
                        >
                          Pronto
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {note && (
        <p role="status" className="mt-3 text-sm font-medium text-[var(--accent)]">
          {note}
        </p>
      )}

      {adding ? (
        <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <LabelPreview
              name={newName.trim() || "Nova etiqueta"}
              choice={newChoice}
            />
            <span className="text-xs text-[var(--dim)]">
              é assim que ela vai aparecer
            </span>
          </div>
          <label
            htmlFor="etiqueta-nova-nome"
            className="mt-3 block text-sm font-semibold"
          >
            Nome da nova etiqueta
          </label>
          <input
            id="etiqueta-nova-nome"
            aria-label="Nome da nova etiqueta"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addNew();
            }}
            maxLength={30}
            placeholder="Ex.: Família, Estudos, Urgente…"
            autoComplete="off"
            className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          <LabelColorPicker
            labelName={newName.trim() || "nova"}
            value={newChoice.color}
            onChange={(color) => setNewChoice({ ...newChoice, color })}
            buttonClass="bg-[var(--surface)]"
          />
          <LabelIconPicker
            labelName={newName.trim() || "nova"}
            choice={newChoice}
            onChange={(icon) => setNewChoice({ ...newChoice, icon })}
            buttonClass="bg-[var(--surface)]"
          />
          {addError && (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
              {addError}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              aria-label="Adicionar a nova etiqueta à lista"
              onClick={addNew}
              className="btn-primary flex h-12 items-center gap-1.5 rounded-full px-5 text-base font-extrabold"
            >
              <Plus size={16} strokeWidth={3} aria-hidden /> Adicionar etiqueta
            </button>
            <button
              type="button"
              aria-label="Cancelar a nova etiqueta"
              onClick={() => {
                setAdding(false);
                setAddError(null);
              }}
              className="flex h-12 items-center rounded-full bg-[var(--surface)] px-4 text-sm font-bold text-[var(--dim)]"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          aria-expanded={adding}
          aria-label="Adicionar uma nova etiqueta"
          onClick={() => setAdding(true)}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-3xl border border-dashed border-[var(--border)] px-3 py-3 text-sm font-bold text-[var(--accent)]"
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> adicionar uma nova
        </button>
      )}

      {missingDefaults.length > 0 && (
        <button
          type="button"
          aria-label={`Trazer de volta as etiquetas básicas que faltam: ${missingDefaults.join(", ")}`}
          onClick={restoreDefaults}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] py-3 text-sm font-bold text-[var(--accent)]"
        >
          <RotateCcw size={16} aria-hidden /> Trazer de volta{" "}
          {missingDefaults.length === 1
            ? `a básica ${missingDefaults[0]}`
            : `as básicas que faltam (${missingDefaults.join(", ")})`}
        </button>
      )}
    </section>
  );
}

/* Identidade e hábitos da pessoa, no Eu, aba Perfil: foto e nome
   que aparecem para as pessoas e os hábitos para mexer (combinado
   do check-in, vezes por semana de cada hábito, lembretes,
   corrente, ranking e celebração). Fora da Personalização de
   propósito: Personalização é só personalização. */
