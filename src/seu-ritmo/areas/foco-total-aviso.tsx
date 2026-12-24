/* Área: foco total no Pomodoro — a lista do que desligar no
   celular e o aviso antes de começar o ciclo (regras e texto
   honesto em areas/foco-total.ts). A mesma lista aparece no
   aviso, marcável item a item, e na Personalização, só para
   ler. O aviso nunca prende a pessoa: dá para começar mesmo
   sem marcar tudo, ou voltar atrás. */
import { useState } from "react";
import {
  BellOff,
  Check,
  LayoutGrid,
  Moon,
  Play,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";
import {
  FOCUS_TOTAL_CHECKLIST,
  type FocusTotalMode,
} from "./foco-total";

const STEP_ICONS: Record<string, typeof Moon> = {
  "nao-perturbe": Moon,
  notificacoes: BellOff,
  internet: WifiOff,
  aplicativos: LayoutGrid,
  longe: Smartphone,
};

/* a lista manual: marcável no aviso de início (checkable) e
   só de leitura na Personalização */
export function FocusTotalChecklist({
  checkable = false,
}: {
  checkable?: boolean;
}) {
  const [done, setDone] = useState<string[]>([]);
  const toggle = (id: string) =>
    setDone((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  return (
    <ul
      className="divide-y divide-[var(--border)]/60"
      aria-label="Lista do que desligar no celular para focar sem interrupção"
    >
      {FOCUS_TOTAL_CHECKLIST.map((step) => {
        const Icon = STEP_ICONS[step.id] ?? BellOff;
        const marked = done.includes(step.id);
        const content = (
          <>
            <span
              aria-hidden
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                marked
                  ? "bg-[var(--green-fill)] text-[#10240f]"
                  : "bg-[var(--accent-soft)] text-[var(--accent)]"
              }`}
            >
              {marked ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-base font-bold leading-snug ${
                  marked ? "text-[var(--dim)] line-through" : ""
                }`}
              >
                {step.title}
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                {step.detail}
              </span>
            </span>
          </>
        );
        return (
          <li key={step.id}>
            {checkable ? (
              <button
                type="button"
                aria-pressed={marked}
                aria-label={`${step.title}${marked ? " (marcado como feito)" : ": marcar como feito"}`}
                onClick={() => toggle(step.id)}
                className="flex min-h-11 w-full items-start gap-3 py-3 text-left"
              >
                {content}
              </button>
            ) : (
              <div className="flex items-start gap-3 py-3">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* aviso antes de começar o Pomodoro: desligue tudo que tire
   seu foco e atrapalhe sua atenção. No automático, diz o que
   o aplicativo já desativa sozinho (avisos internos); no
   manual, diz que é tudo com a pessoa. Nos dois, a lista do
   celular é manual e o texto é honesto sobre o limite. */
export function FocusTotalPrompt({
  minutes,
  linkTitle,
  mode,
  onConfirm,
  onCancel,
}: {
  minutes: number;
  linkTitle?: string | null;
  mode: FocusTotalMode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 sm:items-center sm:pb-36"
      role="dialog"
      aria-modal="true"
      aria-label={`Foco total antes de começar o Pomodoro de ${minutes} minutos: desligue tudo que tire seu foco`}
    >
      <div className="anim-rise relative flex max-h-[calc(100dvh-1rem)] w-full max-w-[430px] flex-col rounded-t-3xl bg-[var(--surface)] sm:rounded-3xl">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-6">
        <button
          type="button"
          aria-label="Voltar sem começar o Pomodoro"
          onClick={onCancel}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)]"
        >
          <X size={20} aria-hidden />
        </button>
        <p className="flex items-center gap-2 pr-10 text-lg font-extrabold leading-snug">
          <BellOff size={22} className="shrink-0 text-[var(--accent)]" aria-hidden />
          Foco total: desligue tudo que tire seu foco
        </p>
        <p className="mt-2 text-base leading-snug text-[var(--dim)]">
          Antes de começar o ciclo de {minutes} minutos
          {linkTitle ? (
            <>
              {" "}
              em <strong className="text-[var(--text)]">“{linkTitle}”</strong>
            </>
          ) : null}
          , desligue tudo que possa atrapalhar sua atenção. Toque em cada
          item conforme for fazendo no celular:
        </p>
        <div className="mt-2">
          <FocusTotalChecklist checkable />
        </div>
        <p className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-sm leading-snug text-[var(--dim)]">
          {mode === "automatico" ? (
            <>
              <strong className="text-[var(--text)]">
                O que dá para desativar aqui dentro, eu desativo sozinho:
              </strong>{" "}
              durante o ciclo, os avisos internos do Seu Ritmo — assistente,
              mensagens, lembrete da Revisão e avisos de pontos — ficam
              silenciados e voltam quando o ciclo terminar.{" "}
            </>
          ) : (
            <>
              <strong className="text-[var(--text)]">
                Você escolheu desativar tudo manual:
              </strong>{" "}
              nem os avisos internos do Seu Ritmo são silenciados sozinho
              durante o ciclo. Dá para mudar para automático na
              Personalização.{" "}
            </>
          )}
          Nesta simulação, o aplicativo não controla o Não Perturbe, as
          notificações nem a internet do seu celular — por isso essa parte é
          a lista acima, feita por você. No aplicativo real, isso se liga ao
          aparelho com a sua permissão.
        </p>
        </div>
        {/* começar e voltar fixos no rodapé da folha: a lista é
            comprida e o botão nunca pode ficar escondido embaixo
            da rolagem */}
        <div className="shrink-0 border-t border-[var(--border)] px-5 pb-safe pt-3">
        <button
          type="button"
          onClick={onConfirm}
          aria-label={`Desliguei o que tira meu foco: começar o Pomodoro de ${minutes} minutos`}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-4 text-lg font-extrabold text-[var(--on-accent)] shadow-[0_10px_30px_rgba(0,220,140,0.3)]"
        >
          <Play size={22} strokeWidth={2.6} aria-hidden />
          Começar o foco de {minutes} min
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-1 flex min-h-11 w-full items-center justify-center px-4 text-base font-semibold text-[var(--dim)] underline underline-offset-4"
        >
          Agora não, voltar
        </button>
        </div>
      </div>
    </div>
  );
}
