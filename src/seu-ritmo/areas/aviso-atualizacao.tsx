/* Aviso de atualização na tela inicial (Hoje), 25/12/2026.
   Pedido do João: avisar que o app está em atualização até 28/12,
   preparando o Ritmo para 2027. Some sozinho depois de 28/12
   (horário de Brasília) e também quando a pessoa toca em "Entendi"
   (lembrado neste aparelho). */
import { Sparkles, X } from "lucide-react";
import { useState } from "react";

const CHAVE = "sr_aviso_atualizacao_2027";
/* 29/12/2026 00:00 em Brasília = 03:00 UTC */
const FIM = Date.UTC(2026, 11, 29, 3, 0, 0);

function jaFechado(): boolean {
  try {
    return localStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

export function AvisoAtualizacao() {
  const [visivel, setVisivel] = useState(() => Date.now() < FIM && !jaFechado());
  if (!visivel) return null;

  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, "1");
    } catch {
      /* ignora */
    }
    setVisivel(false);
  };

  return (
    <section
      role="status"
      aria-label="Aviso: o Ritmo está em atualização até 28 de dezembro"
      className="anim-rise relative mb-3 mt-1 rounded-2xl bg-[var(--surface)] p-4 pr-11 ring-1 ring-[var(--accent)]/50"
    >
      <button
        type="button"
        onClick={fechar}
        aria-label="Fechar o aviso de atualização"
        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-[var(--dim)]"
      >
        <X size={18} aria-hidden />
      </button>
      <p className="flex items-center gap-2 text-base font-extrabold">
        <Sparkles size={18} className="shrink-0 text-[var(--accent)]" aria-hidden />
        Estamos em atualização até 28/12
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        Estamos preparando o Ritmo para 2027: telas novas, a turma no Juntos, a Praça e muito mais. Até o dia 28, algumas
        partes podem mudar ou oscilar um pouco. Seus hábitos, tarefas, metas e finanças continuam salvos.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">Achou algo estranho? Fala com a gente. Obrigado por fazer parte!</p>
      <button
        type="button"
        onClick={fechar}
        className="mt-3 min-h-10 rounded-full bg-[var(--accent)] px-5 text-sm font-extrabold text-[var(--on-accent)]"
      >
        Entendi
      </button>
    </section>
  );
}
