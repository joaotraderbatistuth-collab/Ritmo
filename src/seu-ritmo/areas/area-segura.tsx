/* Faixa do topo na área segura do aparelho (entalhe/barra de
   status): no protótipo vinha do Muse (SafeAreaTopScrim); aqui é
   uma faixa fixa da altura da área segura, na cor do fundo, para o
   conteúdo rolado não aparecer por baixo do relógio do celular. */
export function SafeAreaTopScrim({ backgroundColor }: { backgroundColor: string }) {
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "var(--sr-topo, env(safe-area-inset-top, 0px))",
        background: backgroundColor,
        zIndex: 60,
        pointerEvents: "none",
      }}
    />
  );
}
