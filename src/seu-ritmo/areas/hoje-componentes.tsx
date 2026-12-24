/* Hoje — componentes de topo: pílula de compartilhar, cartão de painel, botão de exibição, movimento e cartão dos baús do gratuito. A tela Hoje mora em areas/hoje.tsx e importa daqui; fatiado na auditoria de 20/12/2026 sem mudar visual nem comportamento. */
import type { ReactNode } from "react";
import { type LucideIcon, Check, ChevronRight, Gift, LayoutGrid, List, Lock, Share2, Sparkles, Zap } from "lucide-react";
import {
FREE_UNLOCKS,
doublePointsActive,
freeChestWaiting,
freeUnlockOpened,
nextFreeChest,
surpriseChestAvailable,
type FreeUnlockId,
type SimState
} from "./estado";
import {
LEVELS
} from "./gamificacao";
import {
ChestIcon
} from "./moedas";
import {
shortDateLabel
} from "./quadros-regras";
import { useMinimalistLayout } from "./minimalista-contexto";

/* botão de compartilhar do hábito feito na tela inicial
   (20/12/2026): tamanho mantido, só a cor diferencia. Ainda
   não compartilhado é cinza, símbolo + "Compartilhar"; depois
   de compartilhar vira só "Compartilhado" escrito verdinho, sem check na frente, em verde mais
   escuro, meio transparente/opaco — a cor muda de verdade,
   não só o ícone, para ver de relance o que já foi. */
export function HabitSharePill(props: {
  habitName: string;
  shared: boolean;
  onShare: () => void;
}) {
  if (props.shared) {
    return (
      <span className="anim-rise inline-flex h-7 shrink-0 items-center rounded-full border border-[rgba(74,222,150,0.4)] bg-[rgba(18,101,62,0.55)] px-2.5 text-xs font-bold text-[#b7f4d2]">
        Compartilhado
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Compartilhar ${props.habitName} nas Vitórias do Juntos`}
      onClick={props.onShare}
      className="anim-rise pointer-events-auto flex h-7 min-h-0 shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)]/70 px-2.5 text-xs font-bold text-[var(--dim)]"
    >
      <Share2 size={12} aria-hidden />
      Compartilhar
    </button>
  );
}

/* cartão-widget genérico da Hoje: nome, número grande e uma
   linha de resumo, no mesmo tamanho dos cartões de sempre;
   tocar leva para a área do resumo */
export function HomeCardWidget(props: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub: string;
  aria: string;
  color?: string;
  onClick: () => void;
}) {
  const Icon = props.icon;
  /* modo minimalista: cartão continua cartão, com nome,
     número e resumo iguais; só perde o brilho colorido de
     fundo e a sombra, e a cor fica no iconezinho */
  const minimalistLayout = useMinimalistLayout();
  const valueClass =
    props.value.length > 13
      ? "text-lg"
      : props.value.length > 9
        ? "text-xl"
        : props.value.length > 6
          ? "text-2xl"
          : "text-3xl";
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-label={props.aria}
      className={`flex h-[118px] min-w-0 flex-col items-center justify-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-center ${minimalistLayout ? "" : "shadow-[0_10px_26px_rgba(0,0,0,0.32)]"}`}
      style={
        minimalistLayout
          ? undefined
          : {
              background: props.color?.startsWith("#")
                ? `radial-gradient(150px 95px at 50% 0%, ${props.color}26, transparent 72%), var(--surface)`
                : "radial-gradient(150px 95px at 50% 0%, rgba(0,220,130,0.14), transparent 72%), var(--surface)",
            }
      }
    >
      <span className="flex max-w-full items-center gap-1.5 text-sm font-medium leading-tight text-[var(--dim)]">
        <Icon
          size={16}
          className="shrink-0"
          style={{ color: props.color ?? "var(--accent)" }}
          aria-hidden
        />
        <span className="min-w-0 truncate">{props.label}</span>
        <ChevronRight size={16} className="shrink-0" aria-hidden />
      </span>
      <span
        className={`max-w-full truncate font-extrabold leading-none ${valueClass}`}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {props.value}
      </span>
      <span className="line-clamp-2 max-w-full text-xs leading-tight text-[var(--dim)]">
        {props.sub}
      </span>
    </button>
  );
}

/* botão de trocar lista/card dos blocos de hoje, morando ao
   lado do botão de recolher o bloco, no cantinho superior
   direito (20/12/2026): um botão só, redondo, mostrando o
   ícone do modo para o qual ele troca. A cor segue a do
   card do bloco (pedido do Maurício em 20/12/2026): verde
   nos Hábitos, laranja nas Tarefas — nada de botão verdinho
   dentro do card laranja */
export function HomeViewSwitchButton(props: {
  listMode: boolean;
  label: string;
  simpleMode: boolean;
  onToggle: () => void;
  tone?: "green" | "orange";
}) {
  return (
    <button
      type="button"
      aria-pressed={!props.listMode}
      aria-label={
        props.listMode
          ? `Ver ${props.label} em cardzinho`
          : `Ver ${props.label} em lista simples`
      }
      onClick={props.onToggle}
      className={`absolute top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full ${
        props.simpleMode ? "right-2" : "right-14"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-9 w-9 items-center justify-center rounded-full ring-1 ${
          props.tone === "orange"
            ? "bg-[var(--orange-soft)] text-[var(--orange)] ring-[var(--orange)]/45"
            : "bg-[var(--surface-2)] text-[var(--accent)] ring-[var(--border)]"
        }`}
      >
        {props.listMode ? (
          <LayoutGrid size={16} aria-hidden />
        ) : (
          <List size={16} aria-hidden />
        )}
      </span>
    </button>
  );
}

/* cabeçalho de cada bloco de movimento da Hoje (Quem já fez
   hoje, Movimento nas comunidades e Movimento no Marketplace,
   cada um bloco próprio): título centralizado e bonito na cor
   do bloco, explicação logo abaixo e os cartões dentro dele.
   Tocar no cabeçalho abre a área do bloco */
export function HomeMovementSection(props: {
  icon: LucideIcon;
  title: string;
  explanation: string;
  color: string;
  soft: string;
  seeAllLabel: string;
  ariaLabel: string;
  onClick: () => void;
  first?: boolean;
  children: ReactNode;
}) {
  const Icon = props.icon;
  /* modo minimalista: título, explicação e "ver tudo"
     iguais; a cor do bloco fica só no ícone e na borda
     fina, sem sombra colorida nem título pintado */
  const minimalistLayout = useMinimalistLayout();
  return (
    <section
      aria-label={props.title}
      className={props.first ? "" : "mt-5 border-t border-[var(--border)] pt-5"}
    >
      <button
        type="button"
        onClick={props.onClick}
        aria-label={props.ariaLabel}
        className="flex w-full flex-col items-center px-2 text-center"
      >
        <span
          aria-hidden
          className="flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{
            background: props.soft,
            color: props.color,
            border: `1px solid color-mix(in srgb, ${props.color} 40%, transparent)`,
            boxShadow: minimalistLayout
              ? undefined
              : `0 8px 22px color-mix(in srgb, ${props.color} 20%, transparent)`,
          }}
        >
          <Icon size={22} strokeWidth={2.4} aria-hidden />
        </span>
        <span
          className="mt-2 text-xl font-extrabold leading-tight tracking-tight"
          style={{
            fontFamily: "var(--font-display)",
            color: minimalistLayout ? "var(--text)" : props.color,
          }}
        >
          {props.title}
        </span>
        <span aria-hidden className="mt-2 flex items-center gap-2">
          <span className="h-px w-9" style={{ background: `color-mix(in srgb, ${props.color} 50%, transparent)` }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: props.color }} />
          <span className="h-px w-9" style={{ background: `color-mix(in srgb, ${props.color} 50%, transparent)` }} />
        </span>
        <span className="mt-2 max-w-[320px] text-sm leading-snug text-[var(--dim)]">
          {props.explanation}
        </span>
        <span
          aria-hidden
          className="mt-2.5 inline-flex items-center gap-0.5 rounded-full bg-[var(--overlay-soft)] px-3 py-1 text-xs font-bold"
          style={{ color: props.color, border: `1px solid color-mix(in srgb, ${props.color} 40%, transparent)` }}
        >
          {props.seeAllLabel} <ChevronRight size={14} aria-hidden />
        </span>
      </button>
      {props.children}
    </section>
  );
}

/* Cartão dos baús do gratuito, na tela inicial do Simples,
   abaixo dos atalhos (decisão de 20/12/2026, ao separar a
   Hoje em Dia de hoje e Painel interativo): subir de estágio
   rende um baú e, ao abrir, a pessoa ESCOLHE entre os
   módulos que ainda faltam o que faz mais sentido para ela;
   o que sobrar fica para os próximos baús (decisão do
   Maurício em 20/12/2026, à noite). A explicação disso mora
   neste painel, sempre visível enquanto faltar módulo.
   Ranking, Marketplace e afiliados não entram na escolha:
   são só do Completo. */
export function FreeChestCard({
  state,
  onOpenChest,
  onOpenSurpriseChest,
  onGoDailyFocus,
  onGoAtividades,
  onGoReview,
  onGoVida,
}: {
  state: SimState;
  onOpenChest: (id: FreeUnlockId) => void;
  onOpenSurpriseChest: () => void;
  onGoDailyFocus: () => void;
  onGoAtividades: () => void;
  onGoReview: () => void;
  onGoVida: () => void;
}) {
  const waiting = freeChestWaiting(state);
  const next = nextFreeChest(state);
  const nextLevel = next ? LEVELS[next.levelIndex] : null;
  const prevLevel = next ? LEVELS[next.levelIndex - 1] : null;
  const missing = nextLevel ? Math.max(0, nextLevel.points - state.points) : 0;
  const progressPct =
    nextLevel && prevLevel && nextLevel.points > prevLevel.points
      ? Math.min(
          100,
          Math.max(
            0,
            ((state.points - prevLevel.points) /
              (nextLevel.points - prevLevel.points)) *
              100,
          ),
        )
      : 100;
  const openedCount = FREE_UNLOCKS.filter((u) =>
    freeUnlockOpened(state, u.id),
  ).length;
  const remainingTitles = next
    ? next.remaining.map((u) => u.title).join(", ")
    : "";
  return (
    <section
      aria-label={
        waiting
          ? `Um baú chegou: escolha entre os módulos que ainda faltam — ${remainingTitles} — o que faz mais sentido para você agora. O que sobrar fica para os próximos baús. Abrir também guarda +1 congelamento.`
          : `Meus baús do gratuito: ${openedCount} de ${FREE_UNLOCKS.length} módulos desbloqueados.${next && nextLevel ? ` Próximo baú ao virar ${nextLevel.name}; faltam ${missing.toLocaleString("pt-BR")} pontos. Em cada baú você escolhe entre os módulos que faltam o que faz mais sentido para você, e o que sobrar fica para os próximos.` : " Todos os baús do gratuito já foram abertos."}`
      }
      className="mt-3 rounded-[28px] border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-4 py-4"
    >
      <div className="flex items-center gap-3">
        <ChestIcon open={Boolean(waiting)} size={54} />
        <div className="min-w-0 flex-1">
          <h2
            className="text-lg font-extrabold leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {waiting
              ? "Um baú chegou!"
              : openedCount === 0
                ? "Baús de constância"
                : "Meus baús"}
          </h2>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            {waiting ? (
              <>
                Você subiu de nível e ganhou um baú.{" "}
                <strong className="text-[var(--gold)]">
                  Escolha entre os módulos que ainda faltam
                </strong>{" "}
                o que faz mais sentido para você agora — o que sobrar
                fica para os próximos baús. Abrir também guarda +1
                congelamento para proteger sua chama.
              </>
            ) : next && nextLevel ? (
              <>
                No gratuito, subir de nível rende um baú — e em cada
                baú{" "}
                <strong className="text-[var(--gold)]">
                  você escolhe entre os módulos que faltam
                </strong>{" "}
                o que faz mais sentido para você; o que sobrar fica
                para os próximos. Próximo baú ao virar{" "}
                <strong className="text-[var(--gold)]">{nextLevel.name}</strong>
                : faltam {missing.toLocaleString("pt-BR")} pontos.
              </>
            ) : (
              "Você abriu todos os baús do gratuito e escolheu todos os módulos. O resto — Ranking, Marketplace, afiliados, bônus e descontos — mora no Completo."
            )}
          </p>
        </div>
      </div>

      {!waiting && next ? (
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"
          role="progressbar"
          aria-label={`Progresso para o próximo baú: faltam ${missing.toLocaleString("pt-BR")} pontos`}
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[var(--gold-fill)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      ) : null}

      {surpriseChestAvailable(state) && (
        <button
          type="button"
          onClick={onOpenSurpriseChest}
          aria-label="Abrir o baú surpresa de domingo: pontos em dobro por 7 dias e +1 congelamento guardado, uma vez só, para o próximo baú chegar logo"
          className="anim-pop mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--gold-fill)] py-3.5 text-base font-extrabold text-[#2b1f02] shadow-[0_10px_28px_rgba(255,194,28,0.35)]"
        >
          <Sparkles size={20} aria-hidden /> Baú surpresa de domingo: abrir
        </button>
      )}
      {doublePointsActive(state) && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-[var(--gold-fill)] px-3 py-2.5 text-base font-extrabold text-[#2b1f02]">
          <Zap size={18} aria-hidden />
          Semana em dobro: pontos valendo 2x até{" "}
          {shortDateLabel(state.doublePointsUntil ?? state.simDate)}
        </p>
      )}

      <ul
        className="mt-3 space-y-1.5"
        aria-label={
          waiting
            ? "Módulos dos baús do gratuito: toque em Escolher no módulo que você quer desbloquear neste baú"
            : "Módulos dos baús do gratuito: os já escolhidos e os que ainda faltam para os próximos baús"
        }
      >
        {FREE_UNLOCKS.map((unlock) => {
          const opened = freeUnlockOpened(state, unlock.id);
          const go =
            unlock.id === "foco"
              ? onGoDailyFocus
              : unlock.id === "atividades"
                ? onGoAtividades
                : unlock.id === "revisao"
                  ? onGoReview
                  : unlock.id === "vida"
                    ? onGoVida
                    : null;
          return (
            <li
              key={unlock.id}
              className="flex items-center gap-2.5 rounded-2xl bg-[var(--overlay-soft)] px-3 py-2"
            >
              <span
                aria-hidden
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  opened
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : waiting
                      ? "bg-[var(--gold-fill)] text-[#2b1f02]"
                      : "bg-[var(--surface-2)] text-[var(--dim)]"
                }`}
              >
                {opened ? (
                  <Check size={16} strokeWidth={3} />
                ) : waiting ? (
                  <Gift size={16} />
                ) : (
                  <Lock size={16} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold leading-tight">
                  {unlock.title}
                </span>
                <span className="block text-sm leading-snug text-[var(--dim)]">
                  {opened
                    ? "Desbloqueado pelo baú, de graça"
                    : waiting
                      ? "Disponível neste baú — é só escolher"
                      : "Ainda falta: você pode escolher num próximo baú"}
                </span>
              </span>
              {opened && go ? (
                <button
                  type="button"
                  onClick={go}
                  aria-label={`Abrir ${unlock.title}, desbloqueado pelo baú`}
                  className="flex min-h-11 shrink-0 items-center gap-0.5 rounded-full bg-[var(--surface)] px-3 text-sm font-bold text-[var(--accent)]"
                >
                  Abrir <ChevronRight size={16} aria-hidden />
                </button>
              ) : !opened && waiting ? (
                <button
                  type="button"
                  onClick={() => onOpenChest(unlock.id)}
                  aria-label={`Escolher ${unlock.inside} neste baú e desbloquear de graça, guardando +1 congelamento. Os outros módulos que faltam ficam para os próximos baús.`}
                  className="flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-[var(--gold-fill)] px-3.5 text-sm font-extrabold text-[#2b1f02] shadow-[0_6px_18px_rgba(255,194,28,0.35)]"
                >
                  <Gift size={16} aria-hidden /> Escolher
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {next ? (
        <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
          Ranking, Marketplace e afiliados não entram nessa escolha:
          eles são só do Completo.
        </p>
      ) : null}
    </section>
  );
}
