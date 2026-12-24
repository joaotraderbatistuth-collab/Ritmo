/* Painel interativo → peças dos painéis detalhados: moldura do painel, números, barra, ação de marcar e nota vazia, iguais em todos os painéis. Submódulo extraído de paineis-detalhados.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props. */
import { Check, ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { HomeCardId } from "./hoje-catalogo";

export function Shell(props: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  color: string;
  soft: string;
  openLabel: string;
  onOpen: () => void;
  /* painel fixado no início do Painel interativo (20/12/2026):
     sem cartão próprio, o conteúdo se adapta e fica fluido
     dentro do bloco da explicação, como um bloco só */
  integrado?: boolean;
  children: ReactNode;
}) {
  const Icon = props.icon;
  return (
    <section
      aria-label={`${props.title}: painel detalhado`}
      className={
        props.integrado
          ? ""
          : "rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
      }
    >
      <div className={`flex items-start gap-3 ${props.integrado ? "" : "pr-10"}`}>
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: props.soft, color: props.color }}
        >
          <Icon size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="block text-lg font-extrabold leading-snug"
            style={{ fontFamily: "var(--font-display)", color: props.color }}
          >
            {props.title}
          </span>
          <span className="block text-sm leading-snug text-[var(--dim)]">
            {props.subtitle}
          </span>
        </span>
      </div>
      {props.children}
      <button
        type="button"
        onClick={props.onOpen}
        aria-label={`${props.openLabel}: abrir a área completa`}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--accent)] ring-1 ring-[var(--border)]"
      >
        {props.openLabel} <ChevronRight size={16} aria-hidden />
      </button>
    </section>
  );
}

export function Stats(props: {
  items: { value: string; label: string; color?: string }[];
}) {
  return (
    <div
      className={`mt-3 grid gap-2 text-center ${
        props.items.length === 2 ? "grid-cols-2" : "grid-cols-3"
      }`}
    >
      {props.items.map((item) => (
        <span
          key={item.label}
          className="min-w-0 rounded-2xl bg-[var(--bg)] px-2 py-2 ring-1 ring-[var(--border)]"
        >
          <span
            className="block text-lg font-extrabold leading-tight"
            style={{
              fontFamily: "var(--font-display)",
              color: item.color ?? "var(--text)",
            }}
          >
            {item.value}
          </span>
          <span className="mt-1 block text-xs leading-tight text-[var(--dim)]">
            {item.label}
          </span>
        </span>
      ))}
    </div>
  );
}

export function Bar(props: { pct: number; color: string; label: string }) {
  const pct = Math.min(100, Math.max(0, props.pct));
  return (
    <span
      role="progressbar"
      aria-label={props.label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="mt-2 block h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"
    >
      <span
        aria-hidden
        className="block h-full rounded-full"
        style={{ width: `${pct}%`, background: props.color }}
      />
    </span>
  );
}

export function CheckAction(props: {
  done: boolean;
  doneLabel: string;
  todoLabel: string;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-pressed={props.done}
      aria-label={props.ariaLabel}
      className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold ${
        props.done
          ? "bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/50"
          : "bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-[var(--border)]"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 items-center justify-center rounded-full ${
          props.done
            ? "bg-[var(--green-fill)] text-[var(--on-accent)]"
            : "border-2 border-[var(--dim)] text-transparent"
        }`}
      >
        <Check size={14} strokeWidth={3.5} />
      </span>
      {props.done ? props.doneLabel : props.todoLabel}
    </button>
  );
}

export function EmptyNote(props: { children: ReactNode }) {
  return (
    <p className="mt-3 rounded-2xl bg-[var(--bg)] px-3.5 py-3 text-sm leading-snug text-[var(--dim)] ring-1 ring-[var(--border)]">
      {props.children}
    </p>
  );
}


/* Ações que cada painel detalhado pode disparar ali mesmo,
   ligadas pela Hoje ao estado único. */
export interface PainelAcoes {
  onOpenArea: (id: HomeCardId) => void;
  /* painel Sua vida em semanas: abre a tela da vida já na
     respiração guiada, depois do quadro */
  onOpenBreathing: () => void;
  onOpenGoal: (goalId: string) => void;
  onToggleHabit: (habitId: string) => void;
  onToggleTask: (cardId: string) => void;
  /* selecionar como Foco do dia pelo cartão pendente do
     painel, igual ao cartão de Hábitos/Tarefas (correção do
     Maurício em 20/12/2026: em todos os cartões pendentes) */
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  onCheer: (friendId: string) => void;
  cumprimentoListMode: boolean;
  onSetCumprimentoListMode: (list: boolean) => void;
  focusTodayCount: number;
  focusTodayMinutes: number;
  focusMonthCount: number;
  focusMonthMinutes: number;
  focusRunning: boolean;
  focusPaused: boolean;
  focusRemainingSec: number;
}
