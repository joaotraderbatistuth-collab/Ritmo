/* Recado de abertura do app, 25/12/2026.
   Pedido do João: ao abrir o app, mostrar só o recado, em tela cheia:
   Feliz Natal e Feliz Ano Novo, e o aviso de que o app está em
   atualização até 28/12, preparando o Ritmo para 2027.
   Aparece a cada vez que o app é aberto (uma vez por sessão) e some
   sozinho depois de 28/12 (horário de Brasília). */
import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";

const CHAVE = "sr_recado_fim_de_ano_2026";
/* 29/12/2026 00:00 em Brasília = 03:00 UTC */
const FIM = Date.UTC(2026, 11, 29, 3, 0, 0);

function jaVisto(): boolean {
  try {
    return sessionStorage.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

export function AvisoAtualizacao() {
  const [visivel, setVisivel] = useState(() => Date.now() < FIM && !jaVisto());
  if (!visivel) return null;

  const entrar = () => {
    try {
      sessionStorage.setItem(CHAVE, "1");
    } catch {
      /* ignora */
    }
    setVisivel(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recado do Ritmo: Feliz Natal e Feliz Ano Novo"
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[var(--bg)] px-5 py-8"
    >
      <div className="anim-rise w-full max-w-[400px] text-center">
        <p className="text-5xl" aria-hidden>
          🎄✨
        </p>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight">
          Feliz Natal e<br />
          <span className="text-[var(--accent)]">Feliz Ano Novo!</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--dim)]">
          Obrigado por fazer parte do Ritmo em 2026. Que 2027 venha com mais constância, mais conquistas e muita gente boa do
          seu lado.
        </p>

        <div className="mt-6 rounded-2xl bg-[var(--surface)] p-4 text-left ring-1 ring-[var(--accent)]/50">
          <p className="flex items-center gap-2 text-base font-extrabold">
            <Sparkles size={18} className="shrink-0 text-[var(--accent)]" aria-hidden />
            Estamos em atualização até 28/12
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
            Estamos preparando o Ritmo para 2027: telas novas, a turma no Juntos, a Praça e muito mais. Até o dia 28, algumas
            partes podem mudar ou oscilar um pouco. Seus hábitos, tarefas, metas e finanças continuam salvos.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">Achou algo estranho? Fala com a gente.</p>
        </div>

        <button
          type="button"
          onClick={entrar}
          className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 text-base font-extrabold text-[var(--on-accent)]"
        >
          Entrar no Ritmo <ArrowRight size={18} aria-hidden />
        </button>
        <p className="mt-4 text-sm text-[var(--dim)]">Boas festas! 💚</p>
      </div>
    </div>
  );
}
