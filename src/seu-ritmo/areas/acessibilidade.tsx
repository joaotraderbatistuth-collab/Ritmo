/* Acessibilidade de leitor de tela e teclado nas telas
   principais (auditoria aprovada, 20/12/2026) — sem mudar
   visual nem comportamento de toque:
   - anúncio discreto da aba aberta (região viva invisível);
   - foco entra na tela sobreposta ao abrir e volta para quem
     abriu ao fechar, sem rolar a página (preventScroll, para
     não brigar com a rolagem consolidada);
   - Escape fecha a tela sobreposta, como o botão Voltar.
   No aplicativo real, o mesmo contrato vale com os recursos
   de acessibilidade do sistema (VoiceOver/TalkBack). */
import { useEffect, useRef } from "react";

/* Região viva invisível que anuncia a tela atual para o
   leitor de tela quando a aba muda. Não aparece na tela. */
export function AnuncioDeTela({ texto }: { texto: string }) {
  return (
    <span aria-live="polite" role="status" className="sr-only">
      {texto}
    </span>
  );
}

/* Liga numa tela sobreposta (diálogo): ao montar, guarda quem
   estava focado e leva o foco para o primeiro título/botão de
   voltar dela; ao desmontar, devolve o foco para quem abriu.
   Escape chama onFechar. Nada rola: todo foco é preventScroll. */
export function useFocoDeDialogo<T extends HTMLElement>(
  onFechar: () => void,
  ativo = true,
) {
  const ref = useRef<T | null>(null);
  const fecharRef = useRef(onFechar);
  fecharRef.current = onFechar;
  useEffect(() => {
    if (!ativo) return;
    const anterior =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const raiz = ref.current;
    const alvo =
      raiz?.querySelector<HTMLElement>("h1, [data-foco-inicial]") ?? raiz;
    if (alvo && alvo.tabIndex < 0 && !alvo.hasAttribute("tabindex")) {
      alvo.tabIndex = -1;
    }
    alvo?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") fecharRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (anterior && document.contains(anterior)) {
        anterior.focus({ preventScroll: true });
      }
    };
  }, [ativo]);
  return ref;
}
