/* Régua dos pontos dos jogos (quiz e Verdadeiro ou Mito), num
   módulo leve: as telas de jogo e a parte social real
   (areas/social-ponte.ts) usam a mesma conta, sem a ponte precisar
   carregar as telas. Valores iguais aos do protótipo. */

/* duelo de quiz: vencer leva mais, empate divide; relâmpago dobra */
export function quizPoints(myScore: number, opponentScore: number, relampago: boolean): number {
  const won = myScore > opponentScore;
  const tied = myScore === opponentScore;
  return (won ? 20 + myScore * 2 : tied ? 10 : 0) * (relampago ? 2 : 1);
}

/* Verdadeiro ou Mito: sozinho ganha por acerto; com amigo segue a
   régua do duelo de quiz (vencer leva mais, empate divide) */
export function truthMythPoints(myScore: number, opponentScore: number | null): number {
  if (opponentScore === null) return myScore * 2;
  if (myScore > opponentScore) return 20 + myScore * 2;
  if (myScore === opponentScore) return 10;
  return 0;
}
