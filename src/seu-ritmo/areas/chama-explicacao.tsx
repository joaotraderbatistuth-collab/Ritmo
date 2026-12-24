import type { ReactNode } from "react";
import { Check } from "lucide-react";

/**
 * Peças visuais da explicação da chama, trazidas do Meu Ritmo
 * (pedido do Maurício, 19/12/2026, à noite: a explicação da
 * chama do Seu Ritmo passa a ser a do Meu Ritmo, que ficou
 * melhor, adaptada às regras daqui — Simples × Completo,
 * baús e congelamento guardado).
 *
 * Nada de texto corrido grande: cartão com cabeçalho
 * bonitinho (faixa dourada, ícone em círculo, título forte)
 * e a regra em passos curtos numerados, com ícone, título e
 * uma linha. Os exemplos de semana são desenhados em
 * cartões — terça e quinta (tem que fazer nesses dias),
 * 3 vezes na semana (qualquer dia serve) e 7 vezes na
 * semana (todo dia). Cor só onde precisa diferenciar:
 * o ✓ do dia cumprido. O resto é neutro.
 */

export type CorCabecalho = "dourado" | "verde";

const CORES: Record<CorCabecalho, {
  faixa: string; borda: string; titulo: string; selo: string; numero: string;
}> = {
  dourado: {
    faixa: "linear-gradient(90deg, rgba(255,194,28,0.16), rgba(255,194,28,0.03))",
    borda: "border-[var(--gold)]/25",
    titulo: "text-[var(--gold)]",
    selo: "bg-[var(--gold-soft)] text-[var(--gold)] ring-[var(--gold)]/40",
    numero: "bg-[var(--gold-fill)] text-[#2b1f02]",
  },
  verde: {
    faixa: "linear-gradient(90deg, rgba(47,224,140,0.16), rgba(47,224,140,0.03))",
    borda: "border-[var(--green-fill)]/25",
    titulo: "text-[var(--green)]",
    selo: "bg-[var(--green-soft)] text-[var(--green)] ring-[var(--green)]/40",
    numero: "bg-[var(--green-fill)] text-[#032117]",
  },
};

/** Cabeçalho bonitinho: faixa colorida com ícone em círculo.
 *  Fica colado no topo do cartão (o cartão usa px-4 pt-4). */
export function CabecalhoBonito({ cor, icone, children }: {
  cor: CorCabecalho;
  icone: ReactNode;
  children: ReactNode;
}) {
  const c = CORES[cor];
  return (
    <div
      className={`-mx-4 -mt-4 flex items-center gap-3 rounded-t-[28px] border-b ${c.borda} py-2.5 pl-4 pr-4`}
      style={{ background: c.faixa }}
    >
      <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ${c.selo}`}>
        {icone}
      </span>
      <h2 className={`text-lg font-extrabold ${c.titulo}`} style={{ fontFamily: "var(--font-display)" }}>
        {children}
      </h2>
    </div>
  );
}

/** Um passo da explicação: número, ícone, título curto e uma linha. */
export function PassoDidatico({ cor, numero, icone, titulo, children }: {
  cor: CorCabecalho;
  numero: number;
  icone: ReactNode;
  titulo: string;
  children: ReactNode;
}) {
  const c = CORES[cor];
  return (
    <li className="flex gap-3">
      <span aria-hidden className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] ring-1 ${c.selo}`}>
        {icone}
        <span className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-2xs font-extrabold leading-none ${c.numero}`}>
          {numero}
        </span>
      </span>
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-base font-bold leading-snug">{titulo}</span>
        <span className="mt-0.5 block text-sm text-[var(--dim)]">{children}</span>
      </span>
    </li>
  );
}

const SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"] as const;

function Dia({ rotulo, feito }: { rotulo: string; feito: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <span
        aria-hidden
        className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold"
        style={
          feito
            ? { background: "var(--green)", color: "#10240f" }
            : { background: "var(--surface-2)", color: "var(--dim)" }
        }
      >
        {feito ? <Check size={16} strokeWidth={3.2} /> : rotulo.slice(0, 1).toUpperCase()}
      </span>
      <span className="text-2xs font-semibold text-[var(--dim)]">{rotulo}</span>
    </span>
  );
}

/** Exemplo de como programar um hábito, com a semana desenhada. */
export function ExemploSemana(props: {
  titulo: string;
  apoio: string;
  feitos: readonly string[];
}) {
  return (
    <div
      role="img"
      aria-label={`Exemplo: ${props.titulo} — ${props.apoio}`}
      className="rounded-2xl bg-[var(--surface-2)]/50 p-3.5"
    >
      <p className="text-base font-bold">
        {props.titulo} <span className="text-sm font-semibold text-[var(--dim)]">— {props.apoio}</span>
      </p>
      <div className="mt-2.5 flex justify-between" aria-hidden>
        {SEMANA.map((d) => (
          <Dia key={d} rotulo={d} feito={props.feitos.includes(d)} />
        ))}
      </div>
    </div>
  );
}
