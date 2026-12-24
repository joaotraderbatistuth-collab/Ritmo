/* Painel interativo → detalhe do painel saldo: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa. Só leitura das fontes da área + ações de sempre, sem endpoint novo. Submódulo extraído de paineis-detalhados.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { streakFreezesLeft } from "./congelamentos";
import { activeChallenges, challengeMetricUnit, challengePeriodLabel, challengeProgress, claimableChallenges, myChallengeWins } from "./desafios-regras";
import type { SimState } from "./estado";
import { financeTotals, monthCategorySpending, upcomingRecurring } from "./financas-regras";
import { formatBrazilianReal, formatSignedBrazilianReal } from "./formatacao";
import { levelInfo } from "./gamificacao";
import { type PainelAcoes, Shell, Stats, Bar, EmptyNote } from "./paineis-pecas";
import { formatLifeNumber, lifeSquaresStats } from "./vida-em-quadrinhos";
import { Heart, Hourglass, Medal, MessagesSquare, Sparkles, Trophy, Wallet, Wind } from "lucide-react";

export interface PainelSaldoProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelSaldo({ state, integrado, open }: PainelSaldoProps) {
  const totals = financeTotals(state.finances, state.simDate);
  const hidden = Boolean(state.settings.hideMoney);
  const money = (value: number) => (hidden ? "R$ •••" : formatBrazilianReal(value));
  const pct =
    totals.entradasMes > 0
      ? Math.round((totals.saidasMes / totals.entradasMes) * 100)
      : null;
  /* categorias do mês na mesma régua das Finanças
     (monthCategorySpending): a primeira é a que mais
     pesou, destacada na lista abaixo */
  const topCategories = monthCategorySpending(
    state.finances,
    state.simDate,
  ).slice(0, 3);
  const nextRecurring = upcomingRecurring(state.finances, state.simDate, 31)[0];
  const barColor =
    pct === null || pct < 70 ? "var(--green)" : pct < 100 ? "var(--gold)" : "#e88a7a";
  return (
    <Shell
      integrado={integrado}
      icon={Wallet}
      title={`Financeiro · ${totals.monthLabel}`}
      subtitle={
        hidden
          ? "Valores ocultos na Personalização. Em Finanças eles continuam visíveis."
          : pct !== null
            ? `Você gastou ${pct}% do que entrou neste mês${pct >= 100 ? " — saiu mais do que entrou" : pct >= 70 ? " — perto do limite do que entrou" : ""}.`
            : "Nada entrou ainda neste mês; o que sair aparece aqui com o percentual."
      }
      color="#00c9a7"
      soft="#06302a"
      openLabel="Abrir Finanças"
      onOpen={open}
    >
      <div className="mt-3 space-y-1.5 text-base">
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-[var(--dim)]">Entrou no mês</span>
          <strong className="truncate text-[var(--green)]">{money(totals.entradasMes)}</strong>
        </p>
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-[var(--dim)]">Gastou no mês</span>
          <strong className="truncate text-[var(--danger)]">{money(totals.saidasMes)}</strong>
        </p>
      </div>
      <Bar
        pct={hidden || pct === null ? 0 : pct}
        color={barColor}
        label={
          hidden
            ? "Percentual gasto do que entrou, oculto"
            : pct === null
              ? "Nada entrou ainda no mês"
              : `Gastou ${pct}% do que entrou no mês`
        }
      />
      <Stats
        items={[
          {
            value: hidden ? "R$ •••" : formatSignedBrazilianReal(totals.resultadoMes),
            label: "resultado do mês",
            color: totals.resultadoMes >= 0 ? "var(--green)" : "#e88a7a",
          },
          { value: money(totals.saldoAtual), label: "saldo total acumulado" },
          { value: money(totals.gastoHoje), label: "gasto hoje", color: "#e88a7a" },
        ]}
      />
      {topCategories.length > 0 && (
        <div className="mt-3">
          <p className="text-sm leading-snug text-[var(--dim)]">
            Categoria que mais pesou no mês:{" "}
            <strong className="text-[var(--text)]">
              {topCategories[0]?.category}
            </strong>
            {!hidden && topCategories[0]
              ? ` · ${formatBrazilianReal(topCategories[0].total)} · ${topCategories[0].share}% dos gastos`
              : ""}
          </p>
          <ul
            className="mt-2 space-y-2"
            aria-label="Categorias em que mais gastou no mês, a que mais pesou primeiro"
          >
            {topCategories.map((item, index) => (
              <li
                key={item.category}
                className={
                  index === 0
                    ? "rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[#e88a7a]/45"
                    : "px-3 py-0.5"
                }
              >
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="max-w-[10rem] truncate font-semibold">{item.category}</span>
                    {index === 0 && (
                      <span className="shrink-0 rounded-full bg-[var(--danger-fill)]/15 px-2 py-0.5 text-2xs font-extrabold text-[var(--danger)]">
                        mais pesou
                      </span>
                    )}
                  </span>
                  <span className="ml-auto shrink-0 text-right text-[var(--dim)]">
                    {money(item.total)}
                    {!hidden && totals.saidasMes > 0
                      ? ` · ${item.share}% dos gastos`
                      : ""}
                  </span>
                </span>
                <Bar
                  pct={hidden || totals.saidasMes === 0 ? 0 : item.share}
                  color="#e88a7a"
                  label={`${item.category}: ${hidden ? "valor oculto" : `${formatBrazilianReal(item.total)} no mês, ${item.share}% dos gastos`}${index === 0 ? ", a categoria que mais pesou" : ""}`}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
      {nextRecurring && (
        <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
          Próxima recorrência:{" "}
          <strong className="text-[var(--text)]">{nextRecurring.desc}</strong>{" "}
          · {money(nextRecurring.amount)} ·{" "}
          {nextRecurring.daysUntil <= 0
            ? "hoje"
            : nextRecurring.daysUntil === 1
              ? "amanhã"
              : `em ${nextRecurring.daysUntil} dias`}
          .
        </p>
      )}
    </Shell>
  );
}

export interface PainelPlantaProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelPlanta({ state, integrado, open }: PainelPlantaProps) {
  const plant = levelInfo(state.points);
  return (
    <Shell
      integrado={integrado}
      icon={Sparkles}
      title="Minha planta"
      subtitle={
        plant.next
          ? `Você é ${plant.level.name}, nível ${plant.index + 1}. Faltam ${plant.missing} pontos para virar ${plant.next.name} (${plant.next.marco}). A planta nunca retroage.`
          : `Você é ${plant.level.name}, o topo da jornada. A planta nunca retroage.`
      }
      color="var(--green)"
      soft="var(--green-soft)"
      openLabel="Abrir Minha evolução"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(state.points), label: "pontos no total", color: "var(--green)" },
          { value: String(state.weekPoints ?? 0), label: "pontos na semana" },
          { value: String(state.monthPoints ?? 0), label: "pontos no mês" },
        ]}
      />
      <Bar
        pct={plant.progressPct}
        color="var(--green)"
        label={
          plant.next
            ? `Progresso de ${plant.level.name} para ${plant.next.name}: ${Math.round(plant.progressPct)}%, faltam ${plant.missing} pontos`
            : "Topo da jornada da planta"
        }
      />
      <p className="mt-2 flex items-center justify-between gap-3 text-sm text-[var(--dim)]">
        <span>
          <strong className="text-[var(--green)]">{plant.level.name}</strong>
          {plant.next ? ` → ${plant.next.name}` : ""}
        </span>
        <span>{Math.round(plant.progressPct)}% do caminho</span>
      </p>
      <p className="mt-2.5 text-sm leading-snug text-[var(--dim)]">
        Chama de {state.streak} dias seguidos · {streakFreezesLeft(state)}{" "}
        {streakFreezesLeft(state) === 1 ? "congelamento guardado" : "congelamentos guardados"}.
        Mesmo se a chama apagar um dia, a planta fica onde está.
      </p>
    </Shell>
  );
}

export interface PainelVitoriasProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelVitorias({ state, integrado, open, acoes }: PainelVitoriasProps) {
  const doneFriends = state.friends.filter((f) => f.doneToday !== false);
  const cheered = doneFriends.filter((f) => f.cheered);
  const pending = doneFriends.filter((f) => !f.cheered);
  const myCheers = state.myPosts.reduce(
    (sum, post) => sum + (post.received?.length ?? 0),
    0,
  );
  return (
    <Shell
      integrado={integrado}
      icon={Medal}
      title="Vitórias de hoje"
      subtitle={
        pending.length > 0
          ? `${doneFriends.length} da turma já fizeram hoje; faltam ${pending.length} parabéns seus. Incentivar leva um toque.`
          : doneFriends.length > 0
            ? "Você incentivou todo mundo que já fez hoje. É assim que a rede funciona."
            : "Ninguém da turma marcou ainda hoje. Quando marcarem, aparecem aqui para você incentivar."
      }
      color="var(--gold)"
      soft="var(--gold-soft)"
      openLabel="Abrir Juntos, nas Vitórias"
      onOpen={open}
    >
      <Stats
        items={[
          { value: `${doneFriends.length}/${state.friends.length}`, label: "da turma já fizeram hoje", color: "var(--gold)" },
          { value: String(cheered.length), label: "parabéns dados por você" },
          { value: String(myCheers), label: "parabéns recebidos nas suas vitórias" },
        ]}
      />
      {doneFriends.length > 0 && (
        <ul className="mt-3 space-y-2">
          {[...pending, ...cheered].slice(0, 5).map((friend) => (
            <li
              key={friend.id}
              className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2 ring-1 ring-[var(--border)]"
            >
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#10160f]"
                style={{ background: friend.color }}
              >
                {friend.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold leading-snug">
                  {friend.name}
                </span>
                <span className="block truncate text-sm leading-snug text-[var(--dim)]">
                  {friend.action} · {friend.streak} dias seguidos
                </span>
              </span>
              <button
                type="button"
                disabled={friend.cheered}
                onClick={() => acoes.onCheer(friend.id)}
                aria-label={
                  friend.cheered
                    ? `Você já incentivou ${friend.name} hoje`
                    : `Incentivar ${friend.name} pela vitória de hoje: ${friend.action}`
                }
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold ${
                  friend.cheered
                    ? "bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/50"
                    : "bg-[var(--pink-soft)] text-[var(--pink)] ring-1 ring-[var(--pink)]/40"
                }`}
              >
                <Heart size={16} aria-hidden fill={friend.cheered ? "currentColor" : "none"} />
                {friend.cheered ? "Incentivado" : "Incentivar"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

export interface PainelDesafiosProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelDesafios({ state, integrado, open }: PainelDesafiosProps) {
  const active = activeChallenges(state);
  const claimable = claimableChallenges(state);
  const bonusInPlay = active.reduce((sum, c) => sum + c.bonus, 0);
  return (
    <Shell
      integrado={integrado}
      icon={Trophy}
      title="Desafios"
      subtitle={
        claimable.length > 0
          ? `${claimable.length} ${claimable.length === 1 ? "bônus esperando" : "bônus esperando"} resgate. Cada um cumpre a própria meta — ninguém perde para ninguém.`
          : "Cada um cumpre a própria meta e ganha o bônus. Competição aqui é opcional, nunca obrigação."
      }
      color="#ff7ab6"
      soft="#331a27"
      openLabel="Abrir Juntos, nos Desafios"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(active.length), label: active.length === 1 ? "desafio ativo" : "desafios ativos", color: "#ff7ab6" },
          { value: String(claimable.length), label: "bônus para resgatar", color: claimable.length > 0 ? "var(--gold)" : undefined },
          { value: `+${bonusInPlay}`, label: "pontos de bônus em jogo" },
        ]}
      />
      {active.length === 0 ? (
        <EmptyNote>
          Nenhum desafio ativo agora. Você já cumpriu {myChallengeWins(state)}{" "}
          {myChallengeWins(state) === 1 ? "desafio" : "desafios"} até aqui.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2">
          {active.slice(0, 4).map((challenge) => {
            const mine = challenge.participants.find((p) => p.id === "me");
            const progress = mine
              ? challengeProgress(state, mine, challenge)
              : null;
            const unit = challengeMetricUnit(challenge);
            const pct =
              progress && progress.target > 0
                ? Math.min(100, (progress.done / progress.target) * 100)
                : 0;
            const completedCount = challenge.participants.filter((p) =>
              challengeProgress(state, p, challenge).completed,
            ).length;
            const ready = claimable.some((c) => c.id === challenge.id);
            return (
              <li
                key={challenge.id}
                className="rounded-2xl bg-[var(--bg)] px-3.5 py-3 ring-1 ring-[var(--border)]"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold leading-snug">
                      {challenge.title}
                    </span>
                    <span className="block text-sm leading-snug text-[var(--dim)]">
                      {challengePeriodLabel(challenge)} · {completedCount} de{" "}
                      {challenge.participants.length} já cumpriram
                    </span>
                  </span>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-sm font-extrabold"
                    style={{
                      background: ready ? "var(--gold-soft)" : "#331a27",
                      color: ready ? "var(--gold)" : "#ff7ab6",
                    }}
                  >
                    +{challenge.bonus} pts
                  </span>
                </span>
                {progress && (
                  <>
                    <Bar
                      pct={pct}
                      color={progress.completed ? "var(--green)" : "#ff7ab6"}
                      label={`Seu progresso em ${challenge.title}: ${progress.done} de ${progress.target} ${unit}`}
                    />
                    <span className="mt-1.5 block text-sm leading-snug text-[var(--dim)]">
                      Você: {progress.done} de {progress.target} {unit}
                      {progress.completed
                        ? ready
                          ? " · cumprido, bônus esperando resgate"
                          : " · cumprido"
                        : ` · faltam ${Math.max(0, progress.target - progress.done)}`}
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}

export interface PainelComunidadesProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
}

export function PainelComunidades({ state, integrado, open }: PainelComunidadesProps) {
  const mine = state.communities.filter((c) => c.memberIds.includes("me"));
  const topics = mine.reduce((sum, c) => sum + c.topics.length, 0);
  const comments = mine.reduce(
    (sum, c) => sum + c.topics.reduce((s, t) => s + t.comments.length, 0),
    0,
  );
  const polls = mine.filter((c) => c.poll);
  const voted = polls.filter((c) => c.poll?.myVote).length;
  return (
    <Shell
      integrado={integrado}
      icon={MessagesSquare}
      title="Comunidades"
      subtitle="Suas comunidades na Praça: quanta conversa tem em cada uma e enquete esperando seu voto."
      color="var(--accent)"
      soft="var(--accent-soft)"
      openLabel="Abrir Comunidades"
      onOpen={open}
    >
      <Stats
        items={[
          { value: String(mine.length), label: mine.length === 1 ? "comunidade sua" : "comunidades suas", color: "var(--accent)" },
          { value: String(topics), label: "tópicos no fórum delas" },
          { value: `${voted}/${polls.length}`, label: "enquetes já votadas" },
        ]}
      />
      {mine.length === 0 ? (
        <EmptyNote>
          Você ainda não participa de nenhuma comunidade. Na Praça dá para
          entrar nas que combinam com o seu ritmo.
        </EmptyNote>
      ) : (
        <ul className="mt-3 space-y-2">
          {mine.slice(0, 4).map((community) => (
            <li
              key={community.id}
              className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5 ring-1 ring-[var(--border)]"
            >
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold text-[#10160f]"
                style={{ background: community.color }}
              >
                {community.name.trim().charAt(0).toUpperCase() || "C"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold leading-snug">
                  {community.name}
                </span>
                <span className="block truncate text-sm leading-snug text-[var(--dim)]">
                  {community.category} · {community.memberIds.length} membros ·{" "}
                  {community.topics.length}{" "}
                  {community.topics.length === 1 ? "tópico" : "tópicos"}
                  {community.poll
                    ? community.poll.myVote
                      ? " · enquete votada"
                      : " · enquete esperando seu voto"
                    : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {comments > 0 && (
        <p className="mt-2.5 text-sm leading-snug text-[var(--dim)]">
          {comments} comentários nas conversas das suas comunidades.
        </p>
      )}
    </Shell>
  );
}

export interface PainelVidaSemanasProps {
  state: SimState;
  integrado: boolean | undefined;
  open: () => void;
  acoes: PainelAcoes;
}

export function PainelVidaSemanas({ state, integrado, open, acoes }: PainelVidaSemanasProps) {
  /* Sua vida em semanas (20/12/2026): semanas vividas,
     restantes e percentual na mesma régua do quadro
     (lifeSquaresStats), botão para o quadro completo e
     botão para a respiração guiada depois dele */
  const settings = state.lifeSquares;
  if (!settings) {
    return (
      <Shell
        integrado={integrado}
        icon={Hourglass}
        title="Sua vida em semanas"
        subtitle="Cada quadradinho é uma semana da sua vida"
        color="#ffc21c"
        soft="#33270a"
        openLabel="Colocar minha idade e ver o quadro"
        onOpen={open}
      >
        <EmptyNote>
          Coloque sua idade ou data de nascimento e o painel mostra as
          semanas já vividas, as que restam e o percentual do caminho —
          com o quadro completo e a respiração guiada a um toque.
        </EmptyNote>
      </Shell>
    );
  }
  const stats = lifeSquaresStats(settings, state.simDate);
  const pctLabel = stats.percentLived.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const cerca = settings.exact ? "" : "cerca de ";
  return (
    <Shell
      integrado={integrado}
      icon={Hourglass}
      title="Sua vida em semanas"
      subtitle={`${cerca}${formatLifeNumber(stats.weeksLived)} de ${formatLifeNumber(stats.totalWeeks)} semanas até os ${settings.lifeYears} anos`}
      color="#ffc21c"
      soft="#33270a"
      openLabel="Ver o quadro completo"
      onOpen={open}
    >
      <Stats
        items={[
          {
            value: formatLifeNumber(stats.weeksLived),
            label: "semanas vividas",
            color: "#ffc21c",
          },
          {
            value: formatLifeNumber(stats.weeksRemaining),
            label: "semanas restantes",
            color: "var(--green)",
          },
          {
            value: `${pctLabel}%`,
            label: "da vida vivida",
            color: "#5ec8e6",
          },
        ]}
      />
      <Bar
        pct={stats.percentLived}
        color="#ffc21c"
        label={`Percentual da vida vivida: ${pctLabel}% de ${formatLifeNumber(stats.totalWeeks)} semanas`}
      />
      <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
        A semana atual pulsa no quadro. Não é para assustar — é para
        lembrar que esta semana também conta.
      </p>
      <button
        type="button"
        onClick={acoes.onOpenBreathing}
        aria-label="Abrir a respiração guiada de um minuto, com afirmações positivas, depois do quadro da Sua Vida em Semanas"
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--gold-soft)] px-4 text-sm font-extrabold text-[var(--gold)] ring-1 ring-[var(--gold)]/40"
      >
        <Wind size={16} aria-hidden /> Respiração guiada de 1 minuto
      </button>
    </Shell>
  );
}
