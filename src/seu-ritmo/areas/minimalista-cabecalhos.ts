/* Cabeçalhos da matriz e dos quadros — só a bordinha na
   cor, nos dois modos (20/12/2026, à noite). Pedido do
   Maurício ao imaginar o minimalista: "onde tem cor vai ter
   cor, mas não cores tão grandes; na parte de matriz ou de
   quadros, que aparece uma barra bem grande com a cor,
   ficaria só a borda com a cor, algo mais minimalista".
   Depois ele aprovou esse padrão clean da matriz e pediu o
   mesmo também no modo normal, que não é o minimalista:
   só a bordinha na cor, sem barra grande colorida — então
   esta regra única vale sempre, minimalista ou não, na
   matriz de tarefas e nas etapas dos quadros:

   - fundo transparente, texto comum e a cor viva da área
     só na borda de baixo do cabeçalho, separando onde uma
     parte termina e a outra começa. Nome, explicação e
     contagem continuam exatamente os mesmos.

   A cor continua sendo a da área (quadrante, etapa) porque
   ela ajuda a reconhecer onde a pessoa está; o que sai é o
   preenchimento grande. Este é o padrão de cores normal do
   aplicativo: cor viva na borda, no ícone e no detalhe. */
import type { CSSProperties } from "react";

export function coloredHeaderStyle({
  color,
}: {
  /* mantido na assinatura para quem chama não mudar; o
     desenho clean vale nos dois modos */
  minimalistLayout?: boolean;
  /* cor da área: quadrante da matriz, etapa do quadro */
  color: string;
  /* cor de leitura sobre a cor cheia, do desenho anterior;
     não é mais usada porque não há mais barra cheia */
  onColor?: string;
}): CSSProperties {
  return {
    background: "transparent",
    color: "var(--text)",
    borderBottom: `2px solid ${color}`,
  };
}

/* selo de contagem dentro do cabeçalho: superfície quieta
   com o número legível, nos dois modos */
export function coloredHeaderBadgeStyle(
  /* mantido para quem chama; o selo é o mesmo nos dois modos */
  _minimalistLayout?: boolean,
): CSSProperties {
  return { background: "var(--surface-2)", color: "var(--text)" };
}
