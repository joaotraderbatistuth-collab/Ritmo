/* "Por que fazer" de cada ferramenta (20/12/2026, à noite,
   pedido do Maurício): no começo da explicação de toda
   ferramenta, duas ou três linhas dizendo como ela ajuda a
   pessoa — para ela entender por que é importante fazer,
   antes do como. Fonte única: a tela da ferramenta (TabHero,
   em compartilhado.tsx) e a prévia bloqueada do Simples
   (previa-bloqueada.tsx) leem daqui, para o texto ser o
   mesmo nos dois modos e nunca divergir. No aplicativo real,
   estes textos moram no conteúdo de cada módulo, sem
   endpoint próprio. */

export const POR_QUE_FAZER = {
  ferramentas:
    "cada ferramenta cuida de um pedaço da sua vida — hábito, tarefa, meta, dinheiro — e todas conversam entre si. Usar um pouquinho de cada uma tira o peso da cabeça e mostra, no mesmo lugar, se o dia está andando.",
  assistente:
    "você não precisa guardar tudo na cabeça nem caçar tela por tela: ele cobra na hora certa, lança falando ou clicando e resume o que falta. Menos esquecimento, menos esforço para manter o ritmo.",
  financas:
    "quem vê para onde o dinheiro vai decide sem chute: dá para cortar o que não importa, guardar para o que importa e não ser pego de surpresa por conta que repete todo mês.",
  tarefas:
    "tarefa fora da cabeça para de ocupar a cabeça. Com tudo listado e priorizado, você sabe o que fazer primeiro, o que pode esperar e nenhum prazo importante estoura sem você ver.",
  metas:
    "meta grande sozinha vira só vontade. Quebrada em passos com prazo, ela vira caminho: você enxerga o progresso, ajusta a rota quando a vida muda e sabe se está chegando lá.",
  habitos:
    "resultado grande nasce de repetição pequena. Marcar todo dia mantém a constância visível, protege a sequência nos dias difíceis e mostra que um dia ruim não apaga o que você já construiu.",
  atividades:
    "registrar o que você fez transforma esforço em prova: dá para ver a evolução do corpo e do tempo, comparar uma semana com a outra e ganhar motivo concreto para a próxima vez.",
  quadros:
    "cada coisa da vida no seu quadro, com a etapa bem visível: nada se perde no meio das outras, você enxerga onde cada projeto parou e qual é o próximo passo dele.",
  "foco-do-dia":
    "em dia cheio, tentar fazer tudo costuma terminar em nada feito. Escolher uma coisa que precisa sair garante avanço de verdade naquele dia — e o resto espera sem culpa. É opcional: só nos dias em que faz sentido.",
  foco:
    "compromisso curto é mais fácil de começar e de cumprir: por alguns minutos é uma coisa só, sem distração, e terminar o ciclo dá a sensação boa de coisa feita — que puxa o próximo.",
  revisao:
    "fechar o dia vira um mapa de como você estava quando tomou cada decisão. Com o tempo, o gráfico mostra seu humor e o que você fez num dia e no outro — e os padrões aparecem: o que te levanta e o que te derruba.",
  vida:
    "ver a vida em quadradinhos de semana torna o tempo visível: cada semana ganha valor, e fica mais fácil escolher hoje o que o você do futuro vai agradecer.",
  afiliados:
    "indicar quem você conhece ajuda essa pessoa a entrar no ritmo com companhia — e, se ela assinar, você ganha comissão pela indicação. A comunidade cresce com gente de verdade, indicada por gente de verdade.",
} as const;

export type PorQueFazerKey = keyof typeof POR_QUE_FAZER;

/* o desenho único: rótulo "Por que fazer:" destacado em cor
   diferente da moldura — dourado sobre verde, verde sobre
   dourado — e o texto curto logo depois */
export function PorQueFazer({
  text,
  gold = false,
  className = "",
}: {
  text: string;
  gold?: boolean;
  className?: string;
}) {
  return (
    <p className={`text-sm leading-snug text-[var(--dim)] ${className}`}>
      <strong className={gold ? "text-[var(--accent)]" : "text-[var(--gold)]"}>
        Por que fazer:{" "}
      </strong>
      {text}
    </p>
  );
}
