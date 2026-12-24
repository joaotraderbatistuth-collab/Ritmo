/* Hoje → bloco Hábitos de hoje: lista simples (padrão) ou cardzinho, marcados descem para Feitos recolhível, compartilhar no feito. As linhas de hábito (lista e cartão) continuam em hoje.tsx e chegam por props. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props. */
import type { SimState } from "./estado";
import type { NewHabitInput } from "./habitos-formulario";
import type { Habit } from "./habitos-tipos";
import { HomeViewSwitchButton } from "./hoje-componentes";
import { HabitForm } from "./metas-habitos";
import { preserveScrollDuring } from "./rolagem";
import { CalendarDays, Check, ChevronDown, Flame, Plus, ShieldCheck } from "lucide-react";
import type { Dispatch, ReactElement, SetStateAction } from "react";

export interface BlocoHabitosHojeProps {
  onGoHabits: () => void;
  cappedDone: number;
  state: SimState;
  bonusDone: number;
  simpleMode: boolean;
  doneCount: number;
  habitsListMode: boolean;
  onSetHomeHabitsView: (view: "cartao" | "lista") => void;
  habitRow: (h: Habit) => ReactElement;
  habitCardRow: (h: Habit) => ReactElement;
  doneHabitsOpen: boolean;
  setDoneHabitsOpen: Dispatch<SetStateAction<boolean>>;
  addingHabit: boolean;
  setAddingHabit: Dispatch<SetStateAction<boolean>>;
  onCreateCustomIcon: (name: string) => void;
  onAddHabit: (input: NewHabitInput) => void;
  onGoCalendar: () => void;
}

export function BlocoHabitosHoje({ onGoHabits, cappedDone, state, bonusDone, simpleMode, doneCount, habitsListMode, onSetHomeHabitsView, habitRow, habitCardRow, doneHabitsOpen, setDoneHabitsOpen, addingHabit, setAddingHabit, onCreateCustomIcon, onAddHabit, onGoCalendar }: BlocoHabitosHojeProps) {
  return (
  (
    <section
      id="habitos-de-hoje"
      aria-label="Hábitos de hoje para marcar"
      className="relative scroll-mt-32 overflow-hidden rounded-[24px] border border-[var(--green-fill)]/25 px-4 py-4 shadow-[0_14px_40px_rgba(0,220,140,0.10)]"
      style={{
        background:
          "radial-gradient(300px 170px at 18% 0%, rgba(47,224,140,0.20), transparent 70%), var(--surface)",
      }}
    >
      {/* cabeçalho alinhado igual ao de Tarefas de hoje
          (20/12/2026): quadradinho verde preenchido no
          mesmo tamanho proporcional, título branco maior
          alinhado ao ícone e, embaixo do nome, "Check-in"
          com a conta igual à das tarefas ("1 de 3 feitos",
          "2 de 3 feitos", "3 de 3 feitos"). Embaixo, um
          tracinho separado e menor para cada check do
          combinado — cada hábito feito acende um, sem
          percentual contínuo; ao fechar, o foguinho acende
          no fim dos tracinhos. Sem bolinha e sem frase de
          conclusão. Vale também no Simples. Tocar abre
          Hábitos; os botões de trocar lista/card e recolher
          ficam no cantinho superior direito, sem sobrepor. */}
      <button
        type="button"
        onClick={onGoHabits}
        aria-label={`Hábitos feitos: ${cappedDone} de ${state.goalTarget} do combinado de hoje${bonusDone > 0 ? `, mais ${bonusDone} de bônus além do combinado` : ""}${state.todayClosed ? ", check-in feito" : ""}. O que passar do combinado é bônus. Toque para abrir Hábitos.`}
        className={`flex w-full items-start gap-3 text-left ${simpleMode ? "pr-12" : "pr-[88px]"}`}
      >
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[var(--text)] shadow-[0_8px_22px_rgba(0,220,130,0.32)]"
          style={{ background: "linear-gradient(145deg, #00dc82, #009e67)" }}
        >
          <ShieldCheck size={24} strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="block truncate text-lg font-extrabold leading-tight text-[var(--text)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Hábitos de hoje
          </span>
          <span className="mt-1 block leading-tight text-[var(--dim)]">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold">Check-in</span>
              <span aria-hidden className="text-[var(--dim)]/60">·</span>
              <span className="whitespace-nowrap text-sm">
                <strong className="font-extrabold text-[var(--green)]">{cappedDone}</strong>{" "}
                de {state.goalTarget} feitos
              </span>
            </span>
            <span className="mt-1.5 flex items-center gap-2">
              <span
                className="flex w-[96px] shrink-0 items-center gap-1.5"
                role="progressbar"
                aria-valuenow={Math.min(doneCount, state.goalTarget)}
                aria-valuemin={0}
                aria-valuemax={state.goalTarget}
                aria-label={`Progresso dos hábitos de hoje: ${cappedDone} de ${state.goalTarget} feitos${state.todayClosed || cappedDone >= state.goalTarget ? ", check-in do dia confirmado" : ""}`}
              >
                {Array.from({ length: state.goalTarget }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className={`h-1.5 min-w-0 flex-1 rounded-full transition-colors duration-300 ${
                      i < cappedDone ? "bg-[var(--green-fill)]" : "bg-[var(--border)]"
                    }`}
                  />
                ))}
              </span>
              {(state.todayClosed || cappedDone >= state.goalTarget) && (
                <span
                  aria-hidden
                  className="anim-pop flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-[0_0_16px_rgba(255,140,20,0.75)] ring-1 ring-[#ffb02e]/70"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 38%, #ffc21c 0%, #ff8a1e 60%, #e85d04 100%)",
                  }}
                >
                  <Flame
                    size={16}
                    strokeWidth={2.4}
                    fill="rgba(255,248,230,0.95)"
                    color="#fff8e6"
                    aria-hidden
                    className="anim-flame"
                  />
                </span>
              )}
              {bonusDone > 0 && (
                <strong className="whitespace-nowrap text-sm font-bold text-[var(--green)]">
                  +{bonusDone} bônus
                </strong>
              )}
            </span>
          </span>
        </span>
      </button>
      {/* trocar lista/card ao lado do recolher do bloco */}
      <HomeViewSwitchButton
        listMode={habitsListMode}
        label="os hábitos de hoje"
        simpleMode={simpleMode}
        onToggle={() => onSetHomeHabitsView(habitsListMode ? "cartao" : "lista")
        }
      />
      {/* pendentes em cima; marcado desce para Feitos, riscado,
          com recolher igual ao das tarefas, aberto por padrão */}
      {state.habits.some((h) => !h.doneToday) ? (
        <ul
          className={
            habitsListMode
              ? "mt-1 divide-y divide-white/[0.07]"
              : "mt-2.5 space-y-2.5"
          }
          aria-label={
            habitsListMode
              ? "Hábitos de hoje ainda não feitos"
              : "Hábitos de hoje ainda não feitos, em cardzinhos"
          }
        >
          {state.habits
            .filter((h) => !h.doneToday)
            .map(habitsListMode ? habitRow : habitCardRow)}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-[var(--dim)]">
          Todos os hábitos de hoje feitos.
        </p>
      )}
      {state.habits.some((h) => h.doneToday) && (
        <>
          <button
            type="button"
            aria-expanded={doneHabitsOpen}
            aria-label={
              doneHabitsOpen
                ? "Recolher hábitos feitos"
                : `Mostrar hábitos feitos, ${state.habits.filter((h) => h.doneToday).length} ${state.habits.filter((h) => h.doneToday).length === 1 ? "hábito feito hoje, riscado embaixo" : "hábitos feitos hoje, riscados embaixo"}`
            }
            onClick={(event) => preserveScrollDuring(() => setDoneHabitsOpen((v) => !v), event.currentTarget)}
            className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
          >
            <Check size={16} strokeWidth={3} className="text-[var(--green)]" aria-hidden />
            {doneHabitsOpen ? "Recolher hábitos feitos" : "Mostrar hábitos feitos"}
            <ChevronDown
              size={16}
              aria-hidden
              className={`transition-transform ${doneHabitsOpen ? "rotate-180" : ""}`}
            />
          </button>
          {doneHabitsOpen && (
            <ul
              className={
                habitsListMode
                  ? "divide-y divide-white/[0.07]"
                  : "mt-2.5 space-y-2.5"
              }
              aria-label="Hábitos feitos hoje, riscados"
            >
              {state.habits
                .filter((h) => h.doneToday)
                .map(habitsListMode ? habitRow : habitCardRow)}
            </ul>
          )}
        </>
      )}
      {!addingHabit ? (
        <button
          type="button"
          onClick={() => setAddingHabit(true)}
          aria-label="Adicionar um novo hábito"
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-3xl border border-dashed border-[var(--border)] py-3 text-sm font-medium text-[var(--dim)]"
        >
          <Plus size={16} aria-hidden /> Adicionar hábito
        </button>
      ) : (
        <HabitForm
          idPrefix="hoje"
          hideLabels={simpleMode}
          allLabels={state.labels}
          simDate={state.simDate}
          customIcons={state.customHabitIcons}
          onCreateCustomIcon={onCreateCustomIcon}
          bigGoals={state.bigGoals}
          onAdd={(input) => {onAddHabit(input);
            setAddingHabit(false);
          }}
          onCancel={() => setAddingHabit(false)}
        />
      )}
      {/* rodapé dos hábitos: só Minha constância, centralizada,
          cor viva e calendariozinho junto (20/12/2026) — o
          nível do broto fica logo abaixo do nome da chama */}
      <div className="mt-3 flex justify-center border-t border-[var(--border)]/60 pt-3.5">
        <button
          type="button"
          onClick={onGoCalendar}
          aria-label="Minha constância: ver o mês de cada hábito, com o tracinho colorido embaixo de cada dia"
          className="btn-primary flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 text-base font-extrabold"
        >
          <CalendarDays size={18} strokeWidth={2.4} aria-hidden />
          Minha constância
        </button>
      </div>
      {/* sem frase de "concluiu tudo" (20/12/2026): o
          foguinho dentro da bolinha já confirma o check-in
          e o bônus aparece no topo. Enquanto falta, fica só
          o lembrete curto da chama */}
      {doneCount < state.goalTarget && (
        <p className="mt-2.5 text-sm text-[var(--dim)]">
          Cada hábito feito mantém sua chama acesa.
        </p>
      )}
    </section>
  )
  );
}
