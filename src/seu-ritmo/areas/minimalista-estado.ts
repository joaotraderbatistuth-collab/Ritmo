/* Modo minimalista — estado e regra única (aprovado pelo
   Maurício em 20/12/2026, depois de ver a prévia separada da
   tela inicial e gostar do estilo: "pode aplicar... para todo
   o site... só vai alterar o layout, o resto vai manter tudo
   igual, as informações. Modo card mudar para card, para
   lista tudo como está. Exatamente de informação, porém no
   modo minimalista, esse layout mais simples, menos cor,
   menos poluição visual").

   O que o modo minimalista é: a MESMA informação, nas mesmas
   telas, na mesma ordem — cartão continua cartão, lista
   continua lista, nenhum texto some e nenhum botão muda de
   lugar. Só o desenho muda: superfícies neutras, cor só no
   ícone, na borda fina e no detalhe pequeno, sem barra
   grande colorida, sem brilho, sem sombra colorida e sem
   degradê de fundo. Quem desenha isso é o CSS dos arquivos
   client/src/estilos/minimalista-*.css, ligado pela classe
   única abaixo; os componentes compartilhados que pintavam
   fundo grande com cor (topo de área, cartão da Hoje,
   cabeçalho de bloco) leem o contexto de
   areas/minimalista-contexto.tsx e trocam o preenchimento
   pela borda na cor, mantendo o conteúdo idêntico.

   A escolha mora em settings.minimalistLayout e nasce
   DESLIGADA (decisão do Maurício em 21/12/2026: "ensine no
   modo normal e a pessoa que escolhe o minimalista
   depois"): o tutorial de primeiro acesso e o uso inicial
   são no visual normal, colorido, e quem quiser menos
   distração liga depois no botãozinho depois dos atalhos,
   no final da Hoje, sem perder nada — ligar ou desligar só
   põe ou tira a classe, nenhum dado muda. Quem já tinha
   escolhido o minimalista de propósito (campo salvo como
   ligado) continua nele; salvamento antigo sem o campo
   abre no modo normal. Ranking e competição
   são decisão separada (settings.competition, como já era):
   dá para ter tela limpa e continuar jogando; ao ativar o
   minimalista, aparece ali mesmo o botãozinho Competição
   e ranking para desligar/desativar também, sem pergunta
   (areas/minimalista-hoje.tsx, mudança de lugar de
   20/12/2026, à noite — saiu da Personalização e do Eu).

   No aplicativo real isto é uma coluna booleana em
   user_settings, sincronizada pelo servidor como as outras
   preferências — sem endpoint próprio e sem backend novo:
   o ponto de conexão é o mesmo das preferências do usuário,
   já mapeado em areas/modelo-dados.ts e areas/conexoes.ts.
   Nada aqui depende de servidor para funcionar. */

/* classe única que liga o desenho minimalista; vai na raiz
   do documento (para janelas em portal herdarem as mesmas
   variáveis) e na raiz do aplicativo, do mesmo jeito que a
   aparência claro/escuro faz em areas/tema.ts */
export const MINIMALIST_LAYOUT_CLASS_NAME = "layout-minimalista";

/* leitura da escolha salva: só o ligado explícito (a
   pessoa escolheu o minimalista depois de aprender no
   modo normal) abre no minimalista; campo ausente
   (salvamento antigo, conta nova), desligado ou qualquer
   outro valor abre no modo normal, colorido */
export function sanitizeMinimalistLayout(value: unknown): boolean {
  return value === true;
}

/* a pessoa está no modo minimalista agora? Leitura única
   para o App e para quem precisar saber sem contexto */
export function minimalistLayoutEnabled(settings: {
  minimalistLayout?: boolean;
}): boolean {
  return sanitizeMinimalistLayout(settings.minimalistLayout);
}
