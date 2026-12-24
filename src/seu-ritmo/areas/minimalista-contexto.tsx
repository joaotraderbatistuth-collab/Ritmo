/* Modo minimalista — contexto para os componentes
   compartilhados (20/12/2026). A maior parte do desenho
   minimalista é CSS (client/src/estilos/minimalista-*.css,
   ligado pela classe de areas/minimalista-estado.ts), porque
   a cor do aplicativo mora em variáveis semânticas. Mas
   alguns componentes compartilhados pintavam o fundo com
   cor calculada na hora (degradê radial do topo de área,
   brilho do cartão da Hoje, sombra colorida do cabeçalho de
   bloco) — isso o CSS não alcança sem quebrar texto que
   mora sobre cor. Para esses, o componente pergunta aqui
   "estou no minimalista?" e troca o preenchimento grande
   pela superfície neutra com borda fina na cor da área,
   mantendo título, explicação, número e botão exatamente
   como estavam: só o layout muda, a informação não.

   O valor nasce desligado (false): ensina no modo normal
   e a pessoa escolhe o minimalista depois (21/12/2026); o
   App envolve a tela com o provedor passando a escolha
   salva da pessoa, então ligar ou desligar no botãozinho
   no final da Hoje troca o desenho em todos os componentes
   de uma vez, sem nenhum deles guardar estado próprio. */
import { createContext, useContext, type ReactNode } from "react";

const MinimalistLayoutContext = createContext<boolean>(false);

export function MinimalistLayoutProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  return (
    <MinimalistLayoutContext.Provider value={enabled}>
      {children}
    </MinimalistLayoutContext.Provider>
  );
}

/* true = desenho minimalista (superfície neutra, cor só no
   ícone e na borda); false = desenho colorido de antes */
export function useMinimalistLayout(): boolean {
  return useContext(MinimalistLayoutContext);
}
