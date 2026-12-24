/* Hoje → bloco da chama (corrente): círculo da chama com dias seguidos, ranking e planta lado a lado, tempo de vida e Foco do dia integrado ao card inicial. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import { freeUnlockOpened, type SimState } from "./estado";
import { DailyFocusLine } from "./foco-do-dia";
import { PlantIcon, flameName, type PlantLevel } from "./gamificacao";
import { abrirPreviaBloqueada } from "./previa-bloqueada";
import { formatLifeNumber, lifePhaseColorForAge, type LifeSquaresStats } from "./vida-em-quadrinhos";
import { BookOpen, ChevronRight, Flame, Grid2x2, Lock, Sprout, Trophy } from "lucide-react";

export interface BlocoCorrenteProps {
  onGoChamas: () => void;
  plant: { index: number; level: PlantLevel; next: PlantLevel | null; missing: number; progressPct: number; };
  state: SimState;
  onToggleLiveSimulation: () => void;
  onReplayTutorial: () => void;
  simpleMode: boolean;
  competing: boolean;
  onGoRanking: () => void;
  rankPosition: number;
  onGoEvolution: () => void;
  onGoVidaQuadrinhos: () => void;
  lifeStats: LifeSquaresStats | null;
  onGoDailyFocus: () => void;
  onToggleDailyFocus: () => void;
  onFocusDailyNow: () => void;
}

export function BlocoCorrente({ onGoChamas, plant, state, onReplayTutorial, simpleMode, competing, onGoRanking, rankPosition, onGoEvolution, onGoVidaQuadrinhos, lifeStats, onGoDailyFocus, onToggleDailyFocus, onFocusDailyNow }: BlocoCorrenteProps) {
  return (
  (
    <section
      aria-label="Sua chama, dias seguidos, ranking, planta, tempo de vida e foco do dia"
      className="relative mt-3 overflow-hidden rounded-[24px] border border-[var(--orange-fill)]/25 px-4 pb-4 pt-4 shadow-[0_14px_40px_rgba(255,140,20,0.16)] sm:px-5"
      style={{
        background:
          "radial-gradient(280px 170px at 12% 0%, rgba(255,140,20,0.34), transparent 70%), radial-gradient(240px 160px at 100% 100%, rgba(255,140,20,0.14), transparent 70%), var(--card-flame-base)",
      }}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onGoChamas}
          aria-label={`Sua chama é ${flameName(plant.index)}, ${state.streak} ${state.streak === 1 ? "dia seguido" : "dias seguidos"}. Toque para abrir a página da chama: como ela funciona, a sequência das chamas com os nomes e a evolução.`}
          className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4"
        >
          {/* chama em destaque (20/12/2026): círculo e chama
              maiores, com brilho forte — é o coração do card,
              sem os tracinhos que confundiam embaixo */}
          <span
            aria-hidden
            className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full shadow-[0_0_44px_rgba(255,140,20,0.75)] ring-2 ring-[var(--gold)]/70 sm:h-[84px] sm:w-[84px]"
            style={{
              background:
                "radial-gradient(circle at 50% 34%, #ffd23e 0%, #ff9a1e 48%, #f06400 100%)",
            }}
          >
            <Flame size={48} strokeWidth={2.1} fill="rgba(255,248,230,0.97)" color="#fff8e6" aria-hidden className={!state.todayClosed ? "anim-flame" : ""} />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className="block truncate text-2xl font-extrabold leading-tight text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {flameName(plant.index)}
            </span>
            <span className="mt-0.5 block text-base leading-tight text-[var(--dim)]">
              <strong className="text-lg font-extrabold text-[var(--gold)]">{state.streak}</strong>{" "}
              {state.streak === 1 ? "dia seguido" : "dias seguidos"}
            </span>
            {/* sem tracinhos embaixo dos dias seguidos: eram
                confusos e pouco visíveis, e o número já diz
                tudo (20/12/2026) */}
          </span>
        </button>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          {/* Tutorial no cantinho nos dois modos. A pílula
              "Simulação" do protótipo não existe no aplicativo
              real (O-QUE-NAO-PODE-MUDAR, item 11). */}
          <button
            type="button"
            onClick={onReplayTutorial}
            aria-label="Tutorial inicial: rever o passeio de primeiro acesso"
            className="flex min-h-0 items-center gap-1 rounded-full border border-[var(--gold)]/45 bg-[var(--overlay-soft)] px-2.5 py-1 text-2xs font-bold leading-none text-[var(--gold)]"
          >
            <BookOpen size={12} aria-hidden /> Tutorial
          </button>
        </span>
      </div>
      {/* logo abaixo do nome da chama: posição do ranking
          sem pontos e nível do broto, cada um clicável para
          a sua área (20/12/2026). Competição desativada: a
          posição some daqui e fica só o broto, ocupando a
          largura toda (20/12/2026). No Simples, o card fica
          o mais próximo possível do Completo (20/12/2026, à
          noite, pedido do Maurício): mesma estrutura,
          tamanhos e ordem — o ranking aparece bloqueado, na
          mesma pílula e no mesmo lugar, com cadeado no lugar
          da setinha, e o broto é o de verdade, desenhado no
          estágio real com o nome dele, sem texto substituto */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {simpleMode ? (
          /* Ranking é da versão paga: no Simples fica na
             mesma pílula do Completo (mesmo lugar, tamanho e
             formato), ícone clarinho, nome apagado e cadeado
             onde no Completo fica a setinha; tocar abre a
             prévia interativa, sem entrar na área */
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("ranking")}
            aria-label="Ranking bloqueado: somente na versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área."
            className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold leading-tight text-[var(--dim)] ring-1 ring-[var(--gold)]/50"
          >
            <Trophy size={16} className="shrink-0 text-[var(--gold)] opacity-45" aria-hidden />
            Ranking
            <Lock size={14} strokeWidth={2.6} className="shrink-0 text-[var(--gold)]" aria-hidden />
          </button>
        ) : competing ? (
          <button
            type="button"
            onClick={onGoRanking}
            aria-label={`Você está em ${rankPosition}º lugar no ranking. Toque para abrir o Ranking.`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold leading-tight text-[var(--text)] ring-1 ring-[var(--gold)]/50"
          >
            <Trophy size={16} className="text-[var(--gold)]" aria-hidden />
            {rankPosition}º no ranking
            <ChevronRight size={14} className="text-[var(--gold)]" aria-hidden />
          </button>
        ) : null}
        {simpleMode ? (
          /* o broto de verdade no Simples: desenho da planta
             no estágio real e o nome dele, na mesma pílula
             do Completo, sem setinha; a página Minha
             evolução continua no Completo, então tocar abre
             a prévia interativa dela, sem entrar na área */
          <button
            type="button"
            onClick={() => abrirPreviaBloqueada("evolucao")}
            aria-label={`Sua planta é ${plant.level.name}. Ela cresce com os seus pontos também no Modo Simples e nunca encolhe; a página Minha evolução, com a trilha completa, fica no Modo Completo. Toque para ver a prévia interativa, sem entrar na área.`}
            className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-3xl bg-[var(--overlay-soft)] px-3 py-2 text-center text-sm font-extrabold leading-tight text-[var(--green)] ring-1 ring-[var(--green)]/40"
          >
            <PlantIcon level={plant.index} size={28} />
            <span className="min-w-0 break-words">{`${plant.level.name} · planta`}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoEvolution}
            aria-label={`Sua planta é ${plant.level.name}. Clique para abrir Minha evolução: o que é esse estágio, a trilha da planta, como ganhar pontos, missões e baús.`}
            className={`${!competing ? "col-span-2 " : ""}flex min-w-0 items-center justify-center gap-1.5 rounded-3xl bg-[var(--overlay-soft)] px-3 py-2 text-center text-sm font-extrabold leading-tight text-[var(--green)] ring-1 ring-[var(--green)]/40`}
          >
            <Sprout size={16} className="shrink-0" aria-hidden />
            <span className="min-w-0 break-words">{`${plant.level.name} · planta`}</span>
            <ChevronRight size={14} aria-hidden />
          </button>
        )}
      </div>
      {/* tempo vivido esticado de ponta a ponta, abaixo do
          ranking e do broto (20/12/2026). No Simples, antes
          do baú dela abrir, fica no mesmo lugar, tamanho e
          formato do Completo, bloqueado com o iconezinho dela
          na frente do nome completo, o cadeado depois que
          termina de escrever tudo, no fim do nome, pertinho,
          e escrito Bloqueado logo depois do cadeado, no
          padrão da Hoje (Painel interativo e atalhos
          bloqueados; sem "somente versão paga" porque ela
          libera no baú do gratuito); e os tracinhos da
          vida em semanas embaixo nas cores de cada época da
          vida, apagados com transparência e sem preenchimento
          de progresso — ela libera ao ser escolhida num baú
          do gratuito, não é só da versão paga
          (20/12/2026, à noite) */}
      {simpleMode && !freeUnlockOpened(state, "vida") ? (
        <button
          type="button"
          onClick={() => abrirPreviaBloqueada("vida")}
          aria-label="Sua Vida em Semanas bloqueada no Modo Simples, escrito Bloqueado depois do cadeado: ela libera quando você escolher ela num baú do gratuito, embaixo nos baús da Hoje. Toque para ver a prévia interativa, sem entrar na área."
          className="mt-2 block w-full rounded-2xl bg-[var(--overlay-soft)] px-3 py-2.5 text-left ring-1 ring-[var(--gold)]/30"
        >
          <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Grid2x2 size={16} aria-hidden className="shrink-0 text-[var(--cyan)] opacity-60" />
            <span className="min-w-0 whitespace-nowrap text-sm font-semibold leading-tight text-[var(--dim)]">
              Sua Vida em Semanas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock size={14} strokeWidth={2.6} className="shrink-0 text-[var(--gold)]" aria-hidden />
              <span className="text-xs font-extrabold leading-tight text-[var(--gold)]">
                Bloqueado
              </span>
            </span>
          </span>
          <span className="mt-2 flex gap-[1px] opacity-50" aria-hidden>
            {Array.from({ length: 100 }, (_, year) => (
              <span
                key={year}
                className="h-2.5 flex-1 rounded-[1px]"
                style={{
                  backgroundColor: `color-mix(in srgb, ${lifePhaseColorForAge(state.lifeSquares ?? null, year)} 20%, transparent)`,
                }}
              />
            ))}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onGoVidaQuadrinhos}
          aria-label={lifeStats
            ? `Sua Vida em Semanas: você já viveu ${state.lifeSquares?.exact ? "" : "cerca de "}${formatLifeNumber(lifeStats.daysLived)} dias. Você ainda tem ${state.lifeSquares?.exact ? "" : "cerca de "}${formatLifeNumber(lifeStats.daysRemaining)} dias de vida até os 100 anos. Toque para abrir o quadro completo.`
            : "Sua Vida em Semanas: coloque sua idade e veja quantos dias você já viveu e quantos ainda tem pela frente. Toque para abrir."}
          className="mt-2 block w-full rounded-2xl bg-[var(--overlay-soft)] px-3 py-2.5 text-left ring-1 ring-[var(--gold)]/30"
        >
          <span className="flex items-center gap-1">
            <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-[var(--text)]">
              {lifeStats ? (
                <>
                  <strong className="font-extrabold tabular-nums" style={{ color: "#ff6b5e" }}>
                    {formatLifeNumber(lifeStats.daysLived)}
                  </strong>{" "}
                  dias vividos ·{" "}
                  <strong className="font-extrabold tabular-nums text-[var(--green)]">
                    {formatLifeNumber(lifeStats.daysRemaining)}
                  </strong>{" "}
                  pela frente
                </>
              ) : (
                "Sua vida em dias: coloque sua idade"
              )}
            </span>
            <ChevronRight size={14} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </span>
          <span className="mt-2 flex gap-[1px]" aria-hidden>
            {Array.from({ length: 100 }, (_, year) => {
              const lived = lifeStats !== null && year < lifeStats.ageYears;
              const current = lifeStats !== null && year === lifeStats.ageYears;
              const color = lifePhaseColorForAge(state.lifeSquares ?? null, year);
              return (
                <span
                  key={year}
                  className={`h-2.5 flex-1 rounded-[1px] ${current ? "week-current" : ""}`}
                  style={{
                    backgroundColor: lived ? color : current ? `color-mix(in srgb, ${color} 50%, transparent)` : `color-mix(in srgb, ${color} 20%, transparent)`,
                  }}
                />
              );
            })}
          </span>
        </button>
      )}
      {/* Foco do dia integrado a este card
          (20/12/2026): sem card separado; check à direita no
          tamanho do check dos hábitos, iconezinho verde para
          hábito e laranja para tarefa; sem foco, convida a
          escolher; cumprido, convida em branco a escolher
          mais um, só depois do check */}
      <DailyFocusLine
        state={state}
        onOpen={onGoDailyFocus}
        onToggleDone={onToggleDailyFocus}
        onFocusNow={onFocusDailyNow}
      />
    </section>
  )
  );
}
