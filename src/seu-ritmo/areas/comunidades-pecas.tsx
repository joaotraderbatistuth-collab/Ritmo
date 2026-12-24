/* Praça → peças: filtro de comunidades e botões de troca Comunidades × Marketplace, um desenho só em cima e embaixo. Submódulo extraído de comunidades.tsx em 20/12/2026, conteúdo idêntico. */
import { TextoBloqueado } from "./compartilhado";
import type { ComunidadesPart } from "./navegacao-e-voz";
import { abrirPreviaBloqueada } from "./previa-bloqueada";

import { MessagesSquare, Store } from "lucide-react";

export type CommunityFilter = "todas" | "minhas" | "descobrir";

/* Botões de troca da Praça — um desenho só, usado em cima, no
   card da Praça, e embaixo, depois da explicação da área
   escolhida, para a pessoa trocar ali mesmo sem precisar
   voltar lá para cima (decisão de 19/12/2026, à noite):
   fininhos, só nome e iconezinho, moldura na cor da área
   (Comunidades verde, Marketplace dourado), a área aberta
   com fundo suave da própria cor */
export function BotoesTrocaPraca({
  part,
  simpleMode,
  communitiesCount,
  listingsCount,
  onSwitch,
  embaixo = false,
}: {
  part: ComunidadesPart;
  simpleMode: boolean;
  communitiesCount: number;
  listingsCount: number;
  onSwitch: (next: ComunidadesPart) => void;
  /* os de baixo, depois da explicação: mesmo desenho, só o
     nome acessível avisa que são os de baixo */
  embaixo?: boolean;
}) {
  const onde = embaixo ? " Botão de baixo, para trocar sem voltar lá para cima." : "";
  return (
    <div
      className="mt-2 grid grid-cols-2 gap-1.5"
      role="group"
      aria-label="Partes da Praça: Comunidades e Marketplace"
    >
      <button
        type="button"
        aria-pressed={part === "forum"}
        aria-label={`Comunidades: conversar com a sua turma pelo interesse em comum, ${communitiesCount} comunidades. Entrar.${onde}`}
        onClick={() => onSwitch("forum")}
        className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-1.5 text-xs font-extrabold ${part === "forum" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--green)]" : "border-[var(--accent)]/40 bg-transparent text-[var(--text)]"}`}
      >
        <MessagesSquare size={14} aria-hidden className="shrink-0 text-[var(--accent)]" />
        Comunidades
      </button>
      {simpleMode ? (
        /* Marketplace bloqueado no Simples: ícone clarinho,
           cadeadinho e o escrito, sem sumir; tocar abre a
           prévia interativa, sem entrar na área */
        <button
          type="button"
          onClick={() => abrirPreviaBloqueada("marketplace")}
          aria-label={`Marketplace bloqueado: anunciar e comprar é somente da versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área.${onde}`}
          className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-3xl border border-[var(--gold)]/30 bg-[var(--gold-soft)]/25 px-2 py-1.5 text-xs font-extrabold text-[var(--dim)]"
        >
          <span className="flex items-center gap-1.5">
            <Store size={14} aria-hidden className="shrink-0 text-[var(--gold)] opacity-45" />
            Marketplace
          </span>
          <TextoBloqueado />
        </button>
      ) : (
        <button
          type="button"
          aria-pressed={part === "marketplace"}
          aria-label={`Marketplace: anunciar serviços, produtos e outros, ${listingsCount} anúncios na prévia. Entrar.${onde}`}
          onClick={() => onSwitch("marketplace")}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-1.5 text-xs font-extrabold ${part === "marketplace" ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]" : "border-[var(--gold)]/40 bg-transparent text-[var(--text)]"}`}
        >
          <Store size={14} aria-hidden className="shrink-0 text-[var(--gold)]" />
          Marketplace
        </button>
      )}
    </div>
  );
}
