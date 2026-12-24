/* Tutoriais de cada área/ferramenta, sempre em duas abinhas
   com papéis separados (decisão do Maurício, 20/12/2026):
   - steps = aba Explicação detalhada: só o porquê — o que a
     área é, para que serve, as regras, os pontos, a
     privacidade. Nada de "toque em...": quem quer o conceito
     lê aqui.
   - comoUsar = aba Como usar: só o passo a passo de botões —
     cada item começa pelo toque ("Toque em...", "Abra...",
     "Marque...") e diz o que preencher/escolher, na ordem em
     que a pessoa mexe. Nada de repetir o porquê: quem quer
     fazer segue aqui.
   O botão e a janela moram em compartilhado.tsx
   (AreaTutorialButton); aqui fica só o texto de cada área,
   num lugar só para revisar sem caçar pela tela. Área nova
   nasce com o Saiba mais dela aqui, nas duas abinhas, e o
   botão no topo. */
import {
PersonalizavelLink,
type AreaTutorial
} from "./compartilhado";
import { QUADRANTS } from "./quadros-regras";

export const TUTORIAL_JUNTOS: AreaTutorial = {
  title: "Saiba mais: Juntos",
  intro:
    "O Juntos é a parte social do Seu Ritmo: gente de verdade se incentivando, sem feed de rolagem infinita. São três partes, cada uma na sua cor: Vitórias (verde), Desafios (dourado) e Jogos (roxo). No Modo Simples ficam só as Vitórias.",
  steps: [
    {
      heading: "Por que uma rede de vitórias",
      body: "Aqui não se posta para parecer: posta-se o que a pessoa ganhou de verdade — fez o treino, leu as páginas, cumpriu o dia. Vitória vista é vitória repetida, e é esse olhar da turma que segura a constância nos dias fracos, sem comparação e sem cobrança.",
    },
    {
      heading: "Incentivar é o gesto central",
      body: "O parabéns é de um toque de propósito: incentivar tem que caber no dia de quem incentiva. Elogiar vale +2 pontos para quem elogia e receber elogio vale +5 para quem recebe — a regra premia os dois lados porque os dois lados sustentam a rede.",
    },
    {
      heading: "Desafio não é competição",
      body: "No Desafio cada pessoa cumpre o próprio combinado e todo mundo que cumpre ganha o bônus. Não há perdedor: a turma entra para puxar junto, não para um passar o outro — competição direta mora só no Ranking, para quem quiser.",
    },
    {
      heading: "Jogo é brincadeira com pontos",
      body: "Os Jogos são duelo de quiz por tema, pergunta contra pergunta, para brincar e aprender junto. Perdeu hoje, pede revanche amanhã: o peso é zero de propósito, para o social nunca virar obrigação.",
    },
    {
      heading: "O feed tem fim",
      body: "As Vitórias mostram o dia de quem você acompanha e acabam: sem rolagem infinita prendendo você na tela. A ideia é entrar, incentivar, compartilhar a sua e voltar para a vida — o aplicativo trabalha para você sair dele.",
    },
    {
      heading: "Sua privacidade aqui",
      body: "No Juntos só aparece o que você compartilha como conquista, sua chama e seus elogios. Compartilhar é sempre escolha sua, nunca automático — e finanças, metas e hábitos nunca aparecem no perfil público.",
    },
  ],
  comoUsar: [
    { heading: "Incentivar quem já fez hoje", body: "Toque em Juntos no menu de baixo e fique na parte Vitórias. No topo fica quem já fez hoje: toque no parabéns da pessoa e pronto, um toque incentiva e vale +2 pontos. Quer caprichar? Toque no cartão dela e use uma frase pronta ou escreva no campo de incentivo." },
    { heading: "Compartilhar a sua vitória", body: "Toque no botão de compartilhar. Escolha uma meta já criada, uma conquista já criada ou toque em adicionar uma nova e escreva em texto livre. Se quiser, ponha uma foto e confirme: a vitória entra no feed de hoje recebendo incentivos." },
    { heading: "Transformar conquista em hábito", body: "Ao compartilhar uma conquista nova, ligue a opção de transformar em hábito e preencha nome e vezes por semana. Ela já nasce como hábito feito hoje e amanhã continua na sua lista para repetir." },
    { heading: "Filtrar do seu jeito", body: "Toque em Todos ou Amigos próximos para filtrar o feed. Toque em Ver do meu jeito para escolher o que ver primeiro, só quem fez hoje e os tipos que interessam — vale também para o Quem já fez hoje da tela inicial." },
    { heading: "Adicionar pessoas e amigo próximo", body: "Toque em Adicionar pessoas e traga quem quer acompanhar. Toque numa pessoa para abrir o perfil simples dela e toque na estrela para marcar amigo próximo, que aparece primeiro." },
    { heading: "Ir para Desafios e Jogos", body: "Toque nas abinhas do topo do Juntos: Desafios abre o combinado por tempo e atividade com a turma; Jogos abre o duelo de quiz. Cada um tem o Saiba mais próprio no canto do topo dele." },
  ],
};

export const TUTORIAL_COMUNIDADES: AreaTutorial = {
  title: "Saiba mais: Comunidades",
  intro:
    "Comunidades é o Fórum da Praça: você encontra sua turma pelo interesse em comum, entra numa comunidade, abre tópicos e conversa. Conversa mora aqui; venda mora no Marketplace, sem misturar.",
  steps: [
    {
      heading: "Por que conversar por interesse",
      body: "Constância se sustenta melhor com gente do mesmo assunto: quem corre fala com quem corre, quem lê fala com quem lê. A comunidade junta a turma pelo interesse, e não por quem você já conhece — é onde se acha companhia nova para o ritmo.",
    },
    {
      heading: "Ler é livre, comentar é de quem participa",
      body: "Quem não participa pode ler tudo, para conhecer a turma antes de entrar. Comentar e abrir tópico pede participar: é o que mantém a conversa de quem está dentro do assunto, sem visitante soltando comentário e sumindo.",
    },
    {
      heading: "Tópico é conversa com assunto",
      body: "Cada tópico nasce com título e mensagem inicial e a conversa fica guardada nele, com curtidas e enquete quando fizer sentido. Diferente de grupo de mensagens, aqui dá para achar depois o que foi dito — conversa de turma, curta, direta e no assunto.",
    },
    {
      heading: "Categoria organiza, não engessa",
      body: "A categoria só ajuda a achar a comunidade na busca e nos filtros. Se nenhuma serve, a lista termina com adicionar uma nova e a sua entra para uso futuro — o aplicativo se molda aos interesses da turma, não o contrário.",
    },
    {
      heading: "Segurança na conversa",
      body: "Viu algo errado? Dá para bloquear e denunciar pessoa e conteúdo, e o andamento fica em Ajuda e segurança, no Eu. No aplicativo real, a denúncia vira fila de moderação: comunidade boa é comunidade cuidada.",
    },
  ],
  comoUsar: [
    { heading: "Achar uma comunidade", body: "Toque em Comunidades na Praça. Use a busca escrevendo o assunto, ou toque nos filtros Todas, Minhas e Descobrir. Toque na comunidade para abrir a página dela e ler os tópicos." },
    { heading: "Entrar e sair", body: "Na página da comunidade, toque em Participar para poder comentar e abrir tópico. Para sair, toque no mesmo lugar, em sair da comunidade — os tópicos dela param de aparecer para você." },
    { heading: "Comentar, curtir e votar", body: "Toque num tópico para abrir a conversa inteira. Escreva no campo embaixo e envie para comentar — dá para anexar foto, e comentário pode ser só foto. Toque no coração para curtir e toque numa opção da enquete para votar: o resultado aparece na hora." },
    { heading: "Abrir um tópico seu", body: "Dentro da comunidade, toque no botão de novo tópico. Escreva o título e a mensagem inicial, anexe foto se quiser e, se for o caso, ligue a enquete e escreva as opções. Confirme: o tópico entra na lista da comunidade." },
    { heading: "Criar a sua comunidade", body: "Toque em Criar comunidade. Preencha nome divertido e descrição, escolha a categoria (a lista termina com adicionar uma nova), escolha ícone ou foto e a cor, e confirme. Depois abra o primeiro tópico para puxar conversa." },
    { heading: "Editar ou excluir a sua", body: "Na sua comunidade, toque em editar para trocar nome, descrição, categoria, ícone/foto e cor. Toque em excluir e confirme para apagar — tem desfazer por alguns segundos, como em todo o aplicativo." },
    { heading: "Denunciar e bloquear", body: "Num tópico, comentário ou perfil errado, toque em denunciar ou bloquear na própria pessoa/conteúdo. Acompanhe o andamento em Eu, Ajuda e segurança." },
  ],
};

export const TUTORIAL_MARKETPLACE: AreaTutorial = {
  title: "Saiba mais: Marketplace",
  intro:
    "O Marketplace é a feira da Praça: anunciar e comprar entre as pessoas, com ofertas de empresas parceiras. Ainda é uma prévia — dá para olhar e testar anunciar aqui dentro, mas compra, venda e pagamento de verdade ainda não acontecem.",
  steps: [
    {
      heading: "Por que uma feira dentro do aplicativo",
      body: "Quem está no ritmo precisa de coisas do ritmo: tênis, livro, serviço de quem treina junto. A feira junta essa turma num lugar só, com gente que você já vê nas vitórias — confiança de comunidade, sem sair para outro aplicativo.",
    },
    {
      heading: "A cor diz o tipo de anúncio",
      body: "Serviço é verde, produto é azul, empresa parceira é dourado e outros é cinza. A cor no cartão diz o tipo de cara, sem precisar ler tudo: você bate o olho e já sabe se é alguém oferecendo um serviço, um produto ou uma oferta de parceiro.",
    },
    {
      heading: "Venda aqui, conversa na comunidade",
      body: "Aqui é só venda: achou algo, a conversa com quem anunciou acontece pelas mensagens, combinando os detalhes entre vocês. Conversa de turma, sem venda, fica nas Comunidades — cada coisa no seu lugar, para nenhum dos dois virar bagunça.",
    },
    {
      heading: "Ainda é prévia, sem dinheiro de verdade",
      body: "Nesta fase o Marketplace é prévia: anunciar aparece aqui dentro para testar como fica, mas compra, venda e pagamento de verdade ainda não acontecem. Nada cobra e nada sai do aparelho — quando abrir de verdade, o aviso muda junto.",
    },
    {
      heading: "Bônus e descontos são do Completo",
      body: "No Completo, o Marketplace se liga aos bônus e descontos do plano: é um dos motivos de ele ficar fora do Modo Simples gratuito. No Simples, a Praça mostra só as Comunidades.",
    },
  ],
  comoUsar: [
    { heading: "Procurar um anúncio", body: "Toque em Marketplace na Praça. Navegue pela lista ou escreva na busca o que procura. Toque num anúncio para abrir descrição, preço e quem anunciou — a cor do cartão já diz o tipo." },
    { heading: "Trocar a forma de ver", body: "Os anúncios começam em lista simples, só iconezinho, nome e preço. Toque no botãozinho de visualização logo acima da lista para trocar para os blocos com detalhes — a escolha fica salva." },
    { heading: "Anunciar o seu", body: "Toque em anunciar, no início da área. Escolha o tipo (serviço, produto ou outros), escreva título, preço e descrição e confirme. Na prévia o anúncio aparece aqui dentro para você testar como fica." },
    { heading: "Conversar com quem anunciou", body: "Abra o anúncio e toque para conversar: a conversa abre nas mensagens, para combinar os detalhes entre vocês." },
    { heading: "Editar, excluir e denunciar", body: "No seu anúncio, toque em editar para trocar título, preço e descrição, ou em excluir e confirme — tem desfazer por alguns segundos. Anúncio errado de outra pessoa: toque em denunciar nele mesmo; o andamento fica em Ajuda e segurança." },
  ],
};

export const TUTORIAL_FERRAMENTAS: AreaTutorial = {
  title: "Saiba mais: Ferramentas",
  intro:
    "Ferramentas é a caixa de ferramentas do seu ritmo: cada cartão abre uma área própria, com explicação rápida no topo e Saiba mais no botãozinho do canto. No Modo Simples ficam Hábitos, Tarefas, Metas e Finanças — e os baús desbloqueiam mais áreas com o tempo.",
  steps: [
    {
      heading: "Por que uma caixa de ferramentas",
      body: "O dia a dia mora na Hoje, Juntos e Comunidades. O resto — tarefas, quadros, atividades, finanças, foco, revisão — é ferramenta: você abre quando precisa, usa e volta. Separar assim mantém a tela principal leve e cada ferramenta com espaço para ser boa no que faz.",
    },
    {
      heading: "Cada ferramenta se explica sozinha",
      body: "Toda ferramenta abre no mesmo padrão: explicação rápida no topo e o botãozinho Saiba mais no canto, com as abinhas Explicação detalhada (o porquê) e Como usar (o passo a passo). Você nunca precisa decorar nada: a explicação mora onde a dúvida nasce.",
    },
    {
      heading: "O cartão já conta o momento",
      body: "Cada cartão mostra a informação importante do momento — saldo e gasto de hoje nas Finanças, urgentes nas Tarefas, km da semana nas Atividades. Dá para decidir sem abrir: a caixa de ferramentas também é um painel rápido do seu ritmo.",
    },
    {
      heading: "A ordem é sua e fica salva",
      body: "Quem usa Finanças todo dia e Quadros uma vez por mês não precisa ver os dois na mesma ordem de quem faz o contrário. A ordem que você montar fica salva como você deixou, nos dois modos — no Simples, organizar mexe só nas liberadas e não perde o lugar das do Completo.",
    },
    {
      heading: "No Simples, os baús abrem uma área por vez",
      body: "Subindo de estágio da planta, os baús desbloqueiam uma área por vez: primeiro a área de baús, depois Atividades, depois a Revisão do dia e por último Sua Vida em Semanas. É de propósito aos poucos, para pegar o jeito sem se perder; Ranking, Marketplace, desafios e jogos ficam só no Completo, que libera tudo de uma vez.",
    },
  ],
  comoUsar: [
    { heading: "Abrir uma ferramenta", body: "Toque em Ferramentas no menu de baixo e toque no cartão da ferramenta. Ela abre com explicação rápida no topo e o botãozinho Saiba mais no canto; toque em voltar no topo para sair dela." },
    { heading: "Trocar a forma de ver", body: "Toque no seletor ao lado do Organizar e escolha: lista simples (só iconezinho e nome, já começa nela), lista detalhada (nome e explicação de cada ferramenta) ou quadradinhos como ícones, 3 por linha. A escolha fica salva." },
    { heading: "Organizar a ordem", body: "Toque em Organizar. Segure e arraste os cartões — ou use as setas de subir e descer — até a ordem que você mais usa, e feche: a ordem fica salva como você deixou." },
    { heading: "Abrir o assistente pessoal", body: "Toque no cartão largo do topo, o assistente pessoal. Toque numa sugestão ou escreva/fale em linguagem simples — lançar gasto, criar tarefa, resumir o dia — e ele faz com os dados reais do seu aplicativo." },
    { heading: "Abrir o Saiba mais de uma ferramenta", body: "Abra a ferramenta e toque no botãozinho Saiba mais no canto do topo. Toque na abinha Explicação detalhada para entender o porquê, ou em Como usar para seguir o passo a passo de botões." },
  ],
};

export const TUTORIAL_TAREFAS: AreaTutorial = {
  title: "Saiba mais: Tarefas",
  intro:
    "Tarefas organiza o que você tem para fazer pela matriz de Eisenhower: cada tarefa entra numa prioridade conforme é urgente e importante. O calendário de tarefas e prazos mostra o mês inteiro numerado — e os blocos de Tarefas trocam de lugar pelo Reordenar blocos, com a ordem salva: calendário em cima ou embaixo, do seu jeito.",
  steps: [
    {
      heading: "Por que separar tarefa de hábito",
      body: "Hábito é repetição: você faz hoje, amanhã e toda semana. Tarefa é o que se faz uma vez e pronto — comprar o tênis, ligar para o banco. Misturar os dois bagunça a cabeça; separados, o dia mostra o que repete e o que só precisa sair da frente.",
    },
    {
      heading: "Prioridade é urgência mais importância",
      body: "Toda tarefa responde a duas perguntas: é urgente? É importante? As respostas colocam cada uma numa das quatro prioridades da matriz, cada uma com sua cor — Fazer agora, Agendar, Delegar e Eliminar. É isso que impede tudo de parecer urgente ao mesmo tempo.",
    },
    {
      heading: "Dois prazos, dois papéis",
      body: "O prazo para realizar é quando você pretende fazer; o prazo fatal é o último dia possível. É o fatal que ordena e destaca — vencido primeiro, depois o mais perto — porque é ele que vira problema se passar. O realizar é plano; o fatal é limite.",
    },
    {
      heading: "Concluir vale ponto, uma vez",
      body: "Tarefa concluída vale +3 pontos, uma vez por tarefa por dia, e alimenta a missão de tarefas da semana. Desmarcar e remarcar não repete ponto: a regra premia fazer, não mexer no botão.",
    },
    {
      heading: "Matriz e Quadros são a mesma tarefa",
      body: "No Completo, a tarefa da matriz já está nos Quadros: a matriz mostra a prioridade, o quadro mostra a etapa. Concluiu num lugar, concluiu nos dois — não é cópia, é a mesma tarefa em duas visões, para você olhar do jeito que o momento pede.",
    },
    {
      heading: "Concluída sai da frente, sem sumir",
      body: "A tarefa concluída sai da lista principal, para mil concluídas não empurrarem o que falta fazer. Ela fica guardada na página das tarefas concluídas, aberta pelo link logo abaixo da matriz, com filtro por mês, etiqueta, classificação e área — prova do que foi feito, sem poluir a tela.",
    },
  ],
  comoUsar: [
    { heading: "Criar a tarefa", body: "Toque em Nova tarefa (ou no botão mais, em Tarefa). Escreva o que é e responda tocando Sim ou Não: é urgente? É importante? Ela já nasce na prioridade certa da matriz." },
    { heading: "Ligar a tarefa a um quadro", body: "No formulário, na pergunta do quadro: toque num quadro que já existe, toque em adicionar um novo para criar e já usar nele, ou deixe avulsa — avulsa entra no quadro Tarefas avulsas, nada fica órfão." },
    { heading: "Pôr os prazos", body: "Toque no prazo para realizar e escolha dia e horário, se quiser. Toque no prazo fatal e escolha o último dia possível — ele não pode ser antes do realizar. Ligue Para hoje se a tarefa é de hoje: ela aparece no bloco Tarefas de hoje da tela inicial." },
    { heading: "Etiquetas para achar depois", body: "No formulário, toque nas etiquetas que já existem ou toque em adicionar uma nova e escreva a sua: ela entra na lista para uso futuro e ajuda a achar a tarefa na busca." },
    { heading: "Concluir a tarefa", body: "Toque na caixa ao lado da tarefa para concluir: vale +3 pontos, o cartão anda para Feito nos Quadros e ela sai da lista. Para rever as feitas, toque no link Clique aqui para ver as tarefas concluídas, abaixo da matriz, e filtre por mês, etiqueta, classificação ou área. Lá, tocar numa concluída reabre a tarefa." },
    { heading: "Mover de prioridade", body: "Caiu no quadrante errado ou a urgência mudou? Toque em Mover na própria tarefa e toque na nova prioridade: urgente e importante atualizam e os Quadros acompanham, sem editar tudo de novo." },
    { heading: "Editar e excluir", body: "Toque na tarefa para editar nome, urgente/importante, prazos, quadro e etiquetas. Toque em excluir e confirme para apagar — tem desfazer por alguns segundos." },
    { heading: "Ver o calendário de prazos", body: "Role até embaixo da matriz: o calendário mostra o mês com os prazos numerados. Toque num dia para ver o que vence nele. Calendário é só de tarefas — o mês dos hábitos se chama Minha constância." },
  ],
};

/* explicação de cada quadrante com exemplos do dia a dia, em
   linguagem simples (pedido do Maurício em 19/12/2026,
   especialmente o Eliminar: o que fazer nele na prática) */
const EISENHOWER_EXPLICACAO: Record<string, string> = {
  fazer:
    "Não dá para empurrar: tem prazo apertado e faz diferença de verdade. É a primeira da fila — comece o dia por aqui. Exemplos: a conta que vence hoje e corta o serviço se atrasar, o remédio que acabou, o prazo do trabalho que é hoje, o carro que não ligou justo no dia de um compromisso. Se tudo virar vermelho, nada é prioridade: revise o que entrou.",
  agendar:
    "Faz diferença para os seus objetivos, mas ainda sem pressa. É aqui que a vida melhora de verdade: marque dia e hora para ela antes que vire urgência. Exemplos: treinar e caminhar, estudar um pouco toda semana, fazer o exame de rotina, guardar um valor todo mês, planejar a viagem com calma. Meta, estudo e saúde moram neste quadrante.",
  delegar:
    "Precisa ser resolvido logo, mas não precisa ser por você. Passe para outra pessoa, automatize ou resolva do jeito mais rápido possível, sem gastar sua melhor energia nisso. Exemplos: buscar uma encomenda, responder aquele e-mail simples que se repete, comprar o item comum da casa, marcar a manutenção, montar a planilha do mesmo jeito de sempre.",
  eliminar:
    "Nem aperta, nem faz diferença: é o quadrante de tirar da lista sem culpa. Na prática, eliminar é apagar a tarefa, recusar o convite ou o favor, parar de fazer e sair do grupo ou da lista que só consome seu tempo. Exemplos: rolar a rede social sem rumo, a reunião sem pauta que ninguém sabe para que serve, o relatório que ninguém lê, organizar a gaveta perfeita pela terceira vez. Se a mesma coisa voltar toda semana, crie uma regra para ela não entrar mais: “reunião só com pauta”, “notificação desse aplicativo desligada”, “esse tipo de pedido eu não aceito mais”. Se bater dúvida, deixe uma semana aqui e veja se fez falta — quase nunca faz.",
};

export const TUTORIAL_EISENHOWER: AreaTutorial = {
  title: "A matriz de Eisenhower, em detalhe",
  intro:
    "A matriz de Eisenhower separa suas tarefas com duas perguntas simples: é urgente? É importante? Urgente é o que aperta pelo prazo; importante é o que faz diferença para os seus objetivos. As respostas colocam cada tarefa num dos quatro quadrantes, cada um com sua cor e seu destino:",
  extra: (
    <ul className="mt-4 space-y-2.5" aria-label="Os quatro quadrantes da matriz de Eisenhower">
      {QUADRANTS.map((q) => (
        <li key={q.key} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <p
            className="flex flex-wrap items-baseline gap-x-2 px-4 py-2.5 text-base font-extrabold"
            style={{ background: q.color, color: q.onColor }}
          >
            {q.label}
            <span className="text-sm font-bold opacity-80">{q.hint}</span>
          </p>
          <p className="px-4 py-3 text-sm leading-snug text-[var(--dim)]">
            {EISENHOWER_EXPLICACAO[q.key]}
          </p>
        </li>
      ))}
    </ul>
  ),
  steps: [
    {
      heading: "Urgente não é o mesmo que importante",
      body: "Urgente aperta pelo prazo; importante faz diferença para os seus objetivos. A armadilha clássica é viver apagando incêndio (urgente) e nunca cuidar do que importa sem pressa — até o importante virar urgente também. Separar as duas coisas é o coração da matriz.",
    },
    {
      heading: "O Agendar é onde a vida melhora",
      body: "Treinar, estudar, cuidar da saúde, guardar dinheiro: quase tudo que muda a vida é importante e não urgente. Sem proteger tempo para esse quadrante toda semana, ele é sempre empurrado pelo barulho do urgente — e um dia cobra com juros.",
    },
    {
      heading: "Delegar protege sua melhor energia",
      body: "Tem coisa que precisa ser resolvida logo, mas não precisa ser por você. Passar adiante, automatizar ou resolver do jeito mais rápido não é preguiça: é guardar sua energia para o que só você pode fazer.",
    },
    {
      heading: "Eliminar libera cabeça e tempo",
      body: "O quadrante cinza não é lugar de guardar tarefa para depois: é lugar de tirar da lista. Apagar, recusar e parar de fazer libera o tempo e a cabeça que o Agendar precisa. Se a mesma coisa insiste em voltar, uma regra sua — reunião só com pauta, notificação desligada — impede ela de entrar de novo.",
    },
    {
      heading: "Matriz viva, não lista esquecida",
      body: "Prioridade muda com a vida: o que era sem pressa aperta, o que era urgente se resolve sozinho. Revisar a matriz uma vez por semana mantém cada tarefa no quadrante de hoje, não no do dia em que ela foi criada.",
    },
  ],
  comoUsar: [
    { heading: "Criar já classificado", body: "Toque em Nova tarefa e escreva a tarefa. Responda tocando Sim ou Não: é urgente? É importante? Ela já nasce no quadrante certo — e, no Completo, também no quadro que você escolher no mesmo formulário." },
    { heading: "Pôr quadro, prazos e Para hoje", body: "Ainda no formulário: toque no quadro (ou em adicionar um novo, ou deixe avulsa), escolha o prazo para realizar com horário se quiser, o prazo fatal e ligue Para hoje se for de hoje. O fatal ordena dentro do quadrante." },
    { heading: "Mover quando a vida muda", body: "A urgência mudou? Toque em Mover na própria tarefa e toque no novo quadrante: urgente e importante atualizam ali mesmo e os Quadros acompanham." },
    { heading: "Concluir de qualquer visão", body: "Toque na caixa na matriz, no bloco Tarefas de hoje ou ande o cartão para Feito nos Quadros: é a mesma tarefa, concluir num lugar conclui nos dois e vale +3 pontos uma vez por dia." },
    { heading: "Revisar toda semana", body: "Passe os olhos nos quatro quadrantes: o vermelho parado há dias talvez seja de delegar ou eliminar — toque em Mover ou exclua sem culpa. O laranja precisa de data: toque na tarefa e ponha o prazo para realizar." },
  ],
};

export const TUTORIAL_QUADROS: AreaTutorial = {
  title: "Saiba mais: Quadros",
  intro:
    "Quadros é o seu CRM de etapas: você pode criar um quadro para cada coisa da sua vida — trabalho, estudos, viagem, a casa — e dentro dele os cartões andam de etapa conforme a coisa anda.",
  steps: [
    {
      heading: "Por que ver a tarefa andando",
      body: "Lista diz o que falta; quadro mostra onde cada coisa está. Ver o cartão sair de A fazer para Fazendo e depois Feito dá a sensação real de andamento — e o que está parado aparece de cara, sem precisar lembrar de cabeça.",
    },
    {
      heading: "Um quadro para cada coisa da vida",
      body: "Trabalho, estudos, viagem e casa misturados viram bagunça. Cada quadro é uma lista própria, com suas etapas e sua cor, para os assuntos não se atropelarem — você abre o quadro do assunto e só vê aquilo.",
    },
    {
      heading: "Etapa é o seu jeito de trabalhar",
      body: "Todo quadro nasce A fazer, Fazendo e Feito, mas a vida tem mais estados: Aguardando resposta, Revisando, Comprado. Etapa com nome e cor próprios faz o quadro falar a sua língua, em vez de você se adaptar à dele.",
    },
    {
      heading: "A etapa final é a que conclui",
      body: "Andar o cartão para a etapa final conclui a tarefa na matriz e vale os +3 pontos; voltar reabre nos dois lugares. Por isso a etapa final pode trocar de nome e de cor, mas não é excluída: ela é a linha de chegada do quadro.",
    },
    {
      heading: "Excluir quadro não apaga tarefa",
      body: "Quadro é só uma visão: excluir um quadro não apaga as tarefas, que vão para o quadro Tarefas avulsas, com matriz, agenda e Tarefas de hoje iguais. Nada fica órfão — você pode reorganizar sem medo de perder o que anotou.",
    },
  ],
  comoUsar: [
    { heading: "Criar um quadro", body: "Toque em Adicionar um novo quadro. Escreva o nome, escolha a cor e confirme: ele nasce com as etapas A fazer, Fazendo e Feito, cada uma na sua cor." },
    { heading: "Criar uma etapa nova", body: "Na lista de etapas do quadro, toque em adicionar uma nova etapa. Escreva o nome — Aguardando, Revisando — escolha a cor na paleta ou monte a sua, e confirme: ela entra antes da etapa final." },
    { heading: "Renomear, recolorir e excluir etapa", body: "Toque no lápis da etapa para trocar nome e cor. Toque em excluir etapa e confirme: o aviso diz quantos cartões são afetados e oferece mover para a etapa vizinha em vez de apagar junto." },
    { heading: "Criar um cartão", body: "Toque em novo cartão na etapa onde ele começa. Escreva o título, escolha a prioridade na matriz de Eisenhower, os prazos para realizar e fatal, ligue Para hoje se for de hoje e ponha etiquetas. Ele já entra na matriz nessa prioridade." },
    { heading: "Andar com o cartão", body: "Segure a alça do cartão e arraste entre etapas ou dentro da etapa. Ou toque nos botões de voltar e avançar embaixo do cartão, na cor da etapa de destino. Andar para a etapa final conclui a tarefa e vale +3 pontos." },
    { heading: "Mover de quadro e o botão Mais", body: "Toque em Mais no cartão para abrir o excesso: chips de matriz e de hoje, seletor de quadro (termina com adicionar um novo), editar e excluir. No seletor, toque em outro quadro para mover o cartão para lá." },
    { heading: "Excluir um quadro", body: "Toque em excluir no quadro e confirme: o aviso diz quantas tarefas são afetadas e oferece mover tudo para Tarefas avulsas em vez de apagar junto. Excluir tem desfazer por alguns segundos." },
  ],
};

export const TUTORIAL_FINANCAS: AreaTutorial = {
  title: "Saiba mais: Finanças",
  intro:
    "Finanças mostra seu dinheiro sem complicação: resumo do mês em cima, gráfico de para onde foi o dinheiro, metas de gasto por categoria e os recorrentes que repetem sozinhos, com aviso na véspera.",
  steps: [
    {
      heading: "Saldo não é resultado do mês",
      body: "Saldo total é tudo que você acumulou até hoje; resultado do mês é só o que entrou menos o que saiu neste mês. Separar os dois evita o engano clássico: mês no vermelho com saldo saudável pede ajuste, não pânico — e mês no verde com saldo apertado pede cuidado, não festa.",
    },
    {
      heading: "Gasto de hoje é o número do dia",
      body: "Logo abaixo do saldo fica só o gasto de hoje, em negativo. É o número para olhar todo dia, sem abrir relatório: quanto já saiu hoje diz, na hora, se o dia está dentro do ritmo ou escapando.",
    },
    {
      heading: "Para onde foi o dinheiro",
      body: "O gráfico de barras soma o gasto do mês por categoria, do maior para o menor, com valor e porcentagem. Quase sempre uma ou duas categorias explicam o mês: é nelas que mexer faz diferença, não no cafezinho.",
    },
    {
      heading: "Meta de gasto avisa antes de passar",
      body: "Limite por categoria só serve se avisar a tempo: a barra mostra quanto já usou, avisa perto do limite (80%) e alerta quando passa. A ideia não é proibir gastar, é gastar sabendo — a decisão continua sua.",
    },
    {
      heading: "Recorrente é compromisso, não surpresa",
      body: "Aluguel, assinatura e salário voltam todo mês: lançar uma vez como recorrente faz ele repetir sozinho, com aviso na véspera. Parcela futura aparece como compromisso, não como gasto de hoje — a tela mostra o mês corrente, sem inflar o presente.",
    },
    {
      heading: "Só seu, nunca público",
      body: "Finanças é área só sua: nunca aparece no perfil público, nas comunidades nem no Juntos. Dinheiro não é vitória para postar nem dado para a turma ver.",
    },
  ],
  comoUsar: [
    { heading: "Lançar gasto ou entrada", body: "Toque em Adicionar lançamento (ou no botão mais, em Lançamento financeiro). Toque em Entrou ou Saiu, digite o valor, escreva a descrição, escolha a categoria e confirme: saldo, resumo, gráfico e metas atualizam na hora." },
    { heading: "Criar categoria sua", body: "Na lista de categorias do lançamento, toque em adicionar uma nova e escreva o nome — Estudos, Pet, o que for. Ela entra na lista para os próximos lançamentos e para as metas de gasto." },
    { heading: "Etiquetas para achar depois", body: "No lançamento, toque nas etiquetas que já existem ou toque em adicionar uma nova e escreva a sua. Categoria diz o tipo do gasto; etiqueta diz o assunto, do seu jeito, e ajuda na busca." },
    { heading: "Lançar recorrente todo mês", body: "No lançamento, ligue Recorrente todo mês e escolha o dia do mês. Ele repete sozinho uma vez por mês, com selo mensal na lista e aviso na véspera. Dia futuro registra a série sem lançar hoje: a ocorrência só entra no saldo no dia certo." },
    { heading: "Definir meta de gasto", body: "Em Metas de gasto, toque em Definir meta na categoria que quer segurar, digite o limite mensal e confirme. Para ajustar ou tirar, toque na meta no mesmo lugar. A barra mostra quanto já usou e avisa perto do limite." },
    { heading: "Ler o resumo e o gráfico", body: "Olhe o topo: saldo total, gasto de hoje, entrou e saiu no mês, quanto do que entrou já saiu, gasto médio por dia e maior gasto. Role até Para onde foi o dinheiro para ver as barras por categoria, maior primeiro." },
    { heading: "Ver os recorrentes", body: "Role até a seção Recorrentes: ela lista tudo que entra e sai sozinho todo mês, o total mensal e o próximo vencimento de cada um." },
    { heading: "Editar e excluir", body: "Toque num lançamento para editar valor, descrição, categoria e etiquetas. Toque em excluir e confirme — se for recorrente, escolha só esta ocorrência ou parar a recorrência. Tem desfazer por alguns segundos." },
    { heading: "Importar da planilha", body: "Toque na bolinha do topo para abrir o Eu, aba Geral, Minha conta, Conectores, e importe a planilha do Google Sheets em CSV. Valor negativo entra como gasto e importar de novo não duplica lançamento." },
  ],
};

export const TUTORIAL_ATIVIDADES: AreaTutorial = {
  title: "Saiba mais: Atividades",
  intro:
    "Atividades registra o que você fez — corrida, treino, leitura, o que for — manual ou vindo do Strava. Registrar já marca o hábito do dia, avança a meta ligada e fecha o cartão do quadro: um registro, tudo anda junto.",
  steps: [
    {
      heading: "Um registro, tudo anda junto",
      body: "A atividade de hoje procura o hábito ligado ao tipo, marca o dia dele, conta para a meta física ligada e fecha o cartão correspondente no quadro. Você não marca a mesma coisa três vezes: registrar é confirmar, e o resto se atualiza sozinho.",
    },
    {
      heading: "Prova vale mais que palavra",
      body: "Atividade com prova do Strava vale +15 pontos; a manual vale +6. Não é desconfiança: é reconhecer quem conectou a fonte que confirma sozinha, sem punir quem registra na mão — os dois caminhos contam, um só rende mais.",
    },
    {
      heading: "Volume de verdade, sem estimativa",
      body: "Os resumos da semana (segunda a domingo) e do mês somam quantas atividades, a distância e o tempo que você registrou de verdade. Nada de número inventado: se não registrou, não entra — e é isso que faz o gráfico de evolução merecer confiança.",
    },
    {
      heading: "Meta física já nasce ligada",
      body: "Meta de corrida, bicicleta ou musculação criada em Metas já aparece aqui como meta ligada, sem criar de novo. É a mesma fonte única do aplicativo inteiro: a meta mora num lugar só e a atividade só alimenta ela.",
    },
    {
      heading: "Compartilhar é escolha, e só hoje pontua",
      body: "Atividade vira vitória nas Vitórias do Juntos se você quiser compartilhar. Compartilhar atividade de hoje pontua uma vez; atividade antiga compartilha sem pontuar — ponto é pelo fazer de hoje, não por repostar o passado.",
    },
  ],
  comoUsar: [
    { heading: "Registrar rápido", body: "Toque num tipo do registrar rápido: o formulário abre já com o tipo e a data de hoje. Complete distância e tempo quando fizerem sentido e toque em guardar." },
    { heading: "Adicionar atividade manual", body: "Toque em adicionar atividade. Escolha o tipo — corrida, bicicleta, musculação, caminhada, natação — ou toque em adicionar uma nova no fim da lista e crie o seu, que fica guardado para uso futuro. Preencha distância e tempo só quando fizerem sentido para aquele tipo." },
    { heading: "Conectar o Strava", body: "Toque em Conectar Strava na área e siga a conexão. Conectado, as atividades recentes entram sozinhas e a de hoje alimenta hábito, meta e pontos. A sincronização contínua depende da conexão ficar ativa." },
    { heading: "Compartilhar nas Vitórias", body: "No cartão da atividade, toque em compartilhar: ela publica nas Vitórias do Juntos para a turma incentivar. Atividade de hoje pontua uma vez ao compartilhar; antiga, não." },
    { heading: "Ver evolução e resumos", body: "Olhe os cartões do topo para semana e mês. No gráfico de evolução, toque em semana ou mês para trocar o período e toque numa barra para ver o detalhe daquele período — atividades, tempo e ritmo médio." },
    { heading: "Editar e excluir", body: "Toque numa atividade para corrigir tipo, distância ou tempo. Toque em excluir e confirme para apagar — tem desfazer por alguns segundos." },
  ],
};

export const TUTORIAL_FOCO: AreaTutorial = {
  title: "Saiba mais: Foco rápido",
  intro:
    "Foco rápido é baseado na técnica Pomodoro: escolha o tempo — 25 minutos é o ciclo clássico — aperte iniciar e foque numa coisa só, com pausa depois. O ciclo só conta como concluído quando o tempo terminar — não dá para concluir antes. O botão Entender a técnica Pomodoro, no topo da área, explica a técnica inteira.",
  steps: [
    {
      heading: "Por que um timer muda o foco",
      body: "Sem tempo marcado, a tarefa grande assusta e a distração ganha. Com 25 minutos no relógio, o combinado vira pequeno e contável: é só até o timer zerar. O Pomodoro troca força de vontade por um ciclo curto que qualquer dia comporta.",
    },
    {
      heading: "Uma coisa só por ciclo",
      body: "O ciclo é de uma tarefa só, sem trocar de aba e sem responder mensagem. Lembrou de outra coisa? Anota e volta: a anotação guarda a ideia sem quebrar o foco, e no descanso você decide se ela merece um ciclo próprio.",
    },
    {
      heading: "Só conta quando termina",
      body: "Não existe concluir antes da hora: o ciclo só é registrado quando o timer zera, valendo pontos e contando para a missão da semana — sessão de 50 minutos concluída vale +15 pontos. Parar antes é cancelar sem registro, e a regra vale também por voz.",
    },
    {
      heading: "Descanso faz parte da técnica",
      body: "Terminou o ciclo, descanse 5 minutos antes do próximo; a cada 4 ciclos, descanso maior de 15 a 30. Sem o descanso o foco vai caindo e o ciclo vira só tempo sentado: é a pausa que faz o próximo ciclo render igual ao primeiro.",
    },
    {
      heading: "Sessão com vínculo, se você quiser",
      body: "Ao abrir o Foco rápido, a primeira pergunta é o vínculo da sessão: havendo um Foco do dia pendente, ela pergunta primeiro se você quer atribuir a sessão a ele, com a opção embaixo de atribuir a outra tarefa ou hábito; sem foco escolhido, pergunta genericamente se quer vincular alguma tarefa ou hábito. Vincular nunca é obrigatório — “Não vincular, só focar” sempre está lá. Com vínculo, no fim do ciclo o aplicativo pergunta se você concluiu aquilo ou precisa de mais uma sessão, sem marcar nada sozinho, e o histórico guarda a que a sessão foi atribuída.",
    },
    {
      heading: "Foco total: sem notificação chamando",
      body: "Antes de começar um ciclo, o aplicativo avisa: desligue tudo que tire seu foco e atrapalhe sua atenção, com a lista do que fazer no celular — ativar o Não Perturbe, silenciar notificações e vibração, desligar a internet, fechar os aplicativos que chamam atenção e deixar o celular longe da mão. O que dá para desativar dentro do aplicativo desativa sozinho: durante o ciclo, os avisos internos do Seu Ritmo ficam silenciados. Na Personalização você escolhe automático ou tudo manual. Nesta simulação, o aplicativo não controla o Não Perturbe, as notificações nem a internet do celular — essa parte é a lista, feita por você; no aplicativo real, isso se liga ao aparelho com a sua permissão.",
    },
    {
      heading: "Histórico é prova de foco real",
      body: "As sessões de hoje, do mês e as recentes somam minutos de foco de verdade, não de intenção. É esse número que mostra, no fim do mês, quanto tempo concentrado a sua rotina realmente teve.",
    },
  ],
  comoUsar: [
    { heading: "Escolher o tempo", body: "Toque numa duração: 10 minutos para começar leve, 25 é o Pomodoro clássico, 50 é mergulho fundo (dois Pomodoros emendados). A duração padrão dá para trocar nas Configurações." },
    { heading: "Responder o vínculo da sessão", body: "Ao abrir, responda a primeira pergunta: com Foco do dia pendente, toque em “Sim, atribuir ao Foco do dia” ou, embaixo, em “Atribuir a outra tarefa ou hábito” e escolha na lista; sem foco, toque em “Vincular tarefa ou hábito” se quiser. Para ir sem vínculo, toque em “Não vincular, só focar” — ou inicie direto, que a sessão vai solta." },
    { heading: "Desligar o que tira o foco", body: "Ao tocar em iniciar (ou em “Focar agora”), antes do ciclo aparece o aviso do foco total: marque na lista o que você já fez no celular — Não Perturbe, silencioso sem vibração, internet desligada, aplicativos fechados, celular longe da mão — e toque em começar. Para voltar sem começar, toque em “Agora não, voltar”. A escolha entre automático e tudo manual fica na Personalização, em “Foco total no Pomodoro”, com a mesma lista para ler quando quiser." },
    { heading: "Iniciar e focar", body: "Toque em iniciar e trabalhe só naquilo até o timer zerar. Pode trocar de aba do aplicativo: o timer continua contando e avisa quando o ciclo fechar. No fim de um ciclo vinculado, responda “Concluí” para marcar aquilo como feito, ou “Mais uma sessão” para começar outro ciclo ligado a ele." },
    { heading: "Pausar, continuar, cancelar", body: "Precisou interromper: toque em pausar e depois em continuar, de onde parou. Para parar de vez, toque em cancelar — cancela sem registro, porque ciclo só conta quando o tempo termina." },
    { heading: "Descansar e repetir", body: "Quando o timer zerar, descanse 5 minutos. Depois toque em iniciar de novo para o próximo ciclo; a cada 4 ciclos, descanse de 15 a 30 minutos." },
    { heading: "Iniciar por voz", body: "Toque no Assistente de voz no topo e fale: inicia foco de 25 minutos. Ele abre a lista do foco total antes de começar; desligue o que tira seu foco e toque em começar na tela. Por voz também não dá para concluir antes, só saber quanto falta." },
    { heading: "Ver e apagar sessões", body: "Veja no histórico as sessões de hoje, do mês e as recentes, com minutos somados. Toque na lixeirinha de uma sessão para excluir aquele registro." },
    { heading: "Reordenar os blocos", body: "Toque em Reordenar blocos: relógio, hoje e mês e sessões recentes ganham setinhas para trocar de lugar — resumo ou histórico em cima, relógio embaixo, do seu jeito. A ordem fica salva e a explicação e a pergunta do vínculo ficam fixas no topo; “Focar agora” continua caindo direto no relógio, onde ele estiver. Toque em Pronto para terminar." },
  ],
};

/* Entender a técnica Pomodoro: mesmo estilo visual e de escrita
   do Entender a matriz de Eisenhower — botão chip no topo da
   área, janela Saiba mais com intro, o ciclo desenhado em
   blocos coloridos (como os quadrantes) e o porquê na aba
   detalhada; o passo a passo de botões fica na aba Como usar */
export const TUTORIAL_POMODORO: AreaTutorial = {
  title: "A técnica Pomodoro, em detalhe",
  intro:
    "A técnica Pomodoro troca a maratona de concentração por ciclos curtos e contáveis: 25 minutos de foco numa coisa só, 5 minutos de descanso — e cada ciclo desses, fechado até o fim, é 1 Pomodoro completo. Você vai completando Pomodoros ao longo do dia: 1 Pomodoro, pausa; outro Pomodoro, pausa; a cada 4 Pomodoros completos, um descanso maior. Criada no fim dos anos 1980 por Francesco Cirillo — o nome vem do timer de cozinha em forma de tomate (pomodoro, em italiano) que ele usava para estudar. O ciclo tem três tempos, cada um com seu papel:",
  extra: (
    <ul className="mt-4 space-y-2.5" aria-label="Os tempos do ciclo Pomodoro">
      {[
        {
          label: "Foco · 25 minutos",
          hint: "1 Pomodoro em andamento",
          color: "#00dc82",
          onColor: "#032117",
          text: "O coração da técnica: 25 minutos só naquela tarefa, sem trocar de aba, sem responder mensagem. Chegou ao fim sem interromper? Você completou 1 Pomodoro. Curto o bastante para não assustar, longo o bastante para a coisa andar de verdade.",
        },
        {
          label: "Descanso · 5 minutos",
          hint: "depois de cada Pomodoro",
          color: "#38b6c9",
          onColor: "#04222b",
          text: "Completou o Pomodoro, descanse 5 minutos de verdade: levante, tome água, olhe para longe. O descanso não é prêmio, faz parte da técnica — é ele que recarrega para o próximo Pomodoro render igual ao primeiro.",
        },
        {
          label: "Descanso maior · 15 a 30 minutos",
          hint: "depois de 4 Pomodoros",
          color: "#ffc21c",
          onColor: "#33270a",
          text: "Completou 4 Pomodoros, descanse de verdade por 15 a 30 minutos antes da próxima rodada. Quatro Pomodoros somam 100 minutos de foco real, com respiro no meio — geralmente rende mais que duas horas seguidas tentando não se distrair.",
        },
      ].map((tempo) => (
        <li key={tempo.label} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <p
            className="flex flex-wrap items-baseline gap-x-2 px-4 py-2.5 text-base font-extrabold"
            style={{ background: tempo.color, color: tempo.onColor }}
          >
            {tempo.label}
            <span className="text-sm font-bold opacity-80">{tempo.hint}</span>
          </p>
          <p className="px-4 py-3 text-sm leading-snug text-[var(--dim)]">{tempo.text}</p>
        </li>
      ))}
    </ul>
  ),
  steps: [
    {
      heading: "Contar em Pomodoros tira o peso do todo",
      body: "Tarefa grande assusta porque a gente olha para o todo. Contada em Pomodoros — “isso aqui leva uns 3 Pomodoros” — ela vira ciclos pequenos e completáveis um de cada vez. Cada Pomodoro fechado é uma vitória contável no meio do caminho, não só no fim.",
    },
    {
      heading: "Uma coisa por vez é a regra de ouro",
      body: "O Pomodoro funciona porque protege uma tarefa só das outras. Trocar de aba e responder mensagem no meio quebra o ciclo mesmo com o relógio correndo: o resto espera o descanso, sem culpa, porque o descanso está logo ali.",
    },
    {
      heading: "Distração se anota, não se segue",
      body: "Lembrou de outra coisa no meio dos 25 minutos? Anotar rapidinho guarda a ideia sem quebrar o Pomodoro. Seguir a distração, mesmo “rapidinho”, custa bem mais que os segundos dela: custa voltar ao ponto onde o raciocínio estava.",
    },
    {
      heading: "Descanso é parte do trabalho",
      body: "A armadilha clássica é emendar Pomodoro atrás de Pomodoro achando que rende mais. Sem os 5 minutos de descanso, o foco vai caindo e o ciclo vira só tempo sentado. Focou 25, descansou 5, repetiu: é assim que a técnica se sustenta o dia todo.",
    },
    {
      heading: "Pomodoro só conta quando termina",
      body: "Como na técnica, não dá para concluir antes da hora: o Pomodoro só é completado e registrado quando o timer zera, valendo pontos e contando para a missão da semana. O combinado é com o relógio — é ele que transforma intenção em ciclo fechado.",
    },
  ],
  comoUsar: [
    { heading: "Escolha a tarefa do Pomodoro", body: "Antes do timer, decida uma coisa só: escrever um trecho, revisar um documento, estudar um tema. Se a coisa é grande, estime em Pomodoros — isso leva uns 3 Pomodoros — e complete um de cada vez." },
    { heading: "Inicie 25 minutos de foco", body: "Abra o Foco rápido, toque em 25 minutos e toque em iniciar. Enquanto corre, só aquela tarefa existe: sem trocar de aba, sem responder mensagem." },
    { heading: "Anote a distração e volte", body: "Lembrou de outra coisa? Anote rapidinho num papel ou no celular e volte ao foco. No descanso você decide se aquilo merece um Pomodoro próprio." },
    { heading: "Complete o Pomodoro e descanse 5", body: "Timer zerou sem interromper: você completou 1 Pomodoro. Descanse 5 minutos de verdade — levante, tome água, olhe para longe — antes de tocar em iniciar de novo." },
    { heading: "A cada 4 Pomodoros, descanso maior", body: "Completou 4 Pomodoros, descanse de 15 a 30 minutos. Depois, se ainda tiver o que fazer, comece outra rodada de 25 de foco e 5 de descanso." },
    { heading: "Tempos vizinhos no aplicativo", body: "Toque em 10 minutos para começar leve ou encaixar entre compromissos; toque em 50 para dois Pomodoros emendados, mergulho fundo. Nos dois, a regra é a mesma: só conta quando o tempo termina." },
  ],
};

export const TUTORIAL_FOCO_DIA: AreaTutorial = {
  title: "Saiba mais: Foco do dia",
  intro:
    "Não é obrigatório ter um foco do dia todo dia. Ele é para aquele dia em que você precisa mesmo fazer uma coisa e quer que ela apareça logo de primeira: você marca uma tarefa ou hábito que já existe como foco, ele fica dentro do card inicial da Hoje, e o assistente cobra no fim do dia se ainda não estiver feito. Nem todo dia precisa ter um.",
  steps: [
    {
      heading: "Só no dia em que faz falta",
      body: "Foco do dia não é tarefa diária nem obrigação: é para o dia em que uma coisa precisa mesmo sair e você quer ela logo de primeira, na frente dos olhos. Nos outros dias, simplesmente não escolha nenhum. E, quando escolher, é uma coisa só, não uma lista: dia com dez prioridades não tem prioridade nenhuma — o resto continua nas tarefas, metas e hábitos, sem sumir.",
    },
    {
      heading: "Ligado ao que já existe",
      body: "O foco não cria cadastro paralelo: ele aponta para uma tarefa ou hábito seu — meta não entra na escolha, porque foco do dia é coisa de hoje, não destino de longo prazo. Marcar o foco conclui a tarefa ou marca o hábito de hoje, nos dois lados.",
    },
    {
      heading: "Na Hoje, sem poluir",
      body: "Na tela inicial ele mora dentro do card inicial da chama, com o check à direita. Sem foco escolhido, a linha só convida a escolher, sem cobrar nada: deixar sem foco é uma escolha normal, não um dia falhado — e nada de cartão separado ocupando a tela.",
    },
    {
      heading: "Matar a pendência com o Pomodoro",
      body: "A técnica Pomodoro troca a pendência inteira por um ciclo curto: 25 minutos de foco numa coisa só e 5 minutos de descanso — cada ciclo fechado é 1 Pomodoro completo. Aqui ela vira o Foco rápido, explicado na parte do Pomodoro dentro da explicação do topo desta ferramenta, com o botão “Iniciar agora o Pomodoro”. Com um foco escolhido, o ciclo já nasce ligado a esta tarefa ou hábito; sem foco, abre solto — e, abrindo o Foco rápido direto, a primeira pergunta é se quer atribuir a sessão ao Foco do dia, a outra tarefa ou hábito, ou a nada. Quando o tempo terminar, o aplicativo pergunta se você concluiu o foco ou precisa de mais uma sessão — nada é marcado feito sozinho, quem decide é você.",
    },
    {
      heading: "O assistente cobra no fim do dia",
      body: "No horário que você escolher aqui, se o foco ainda não estiver feito, o assistente cobra na conversa, com a pergunta pronta para responder clicando. Feito antes, nenhuma cobrança: ele só chama quem ainda precisa.",
    },
    {
      heading: "Na Revisão do dia, o fechamento",
      body: "Ao fechar o dia na Revisão, você vê se o foco foi cumprido. Cumprido, dá para compartilhar a vitória no Juntos editando antes de publicar; não cumprido, a Revisão pergunta se quer manter como foco de amanhã. E, depois de cumprir, embaixo da linha aparece o convite opcional para escolher mais um foco — ignorar não muda nada.",
    },
    {
      heading: "No Simples, vem no baú",
      body: "No Modo Simples, o Foco do dia é bloqueado até você escolher ele num baú do gratuito: em cada baú, você escolhe entre os módulos que ainda faltam o que faz mais sentido para você, e o que sobrar fica para os próximos. Até escolher, a linha dele no card inicial da Hoje e o botãozinho nos cards aparecem com cadeado e escrito Bloqueado, e tocar mostra a prévia. No Completo, ele já vem liberado.",
    },
  ],
  comoUsar: [
    { heading: "Escolher o foco", body: "Toque na linha Foco do dia dentro do card inicial da Hoje, ou abra Ferramentas e toque em Foco do dia. Toque em Tarefas ou Hábitos: a lista mostra só os pendentes que já existem, em lista simples — clicar na linha do item seleciona ele como foco, sem botão expandido por item." },
    { heading: "Marcar feito", body: "Toque no check à direita da linha do Foco do dia no card inicial da Hoje, ou no check aqui na ferramenta. Tarefa ligada conclui e hábito ligado marca hoje junto; tocar de novo desmarca." },
    { heading: "Iniciar agora o Pomodoro", body: "Na explicação do topo aqui da ferramenta, na parte do Pomodoro, toque em “Iniciar agora o Pomodoro” — ou em “Focar agora” na linha do foco no card inicial da Hoje. Com foco escolhido, o Foco rápido abre já ligado a esta tarefa ou hábito e o ciclo começa; sem foco, abre solto. No fim do ciclo ligado, responda “Concluí o foco” para marcar como feito, ou “Mais uma sessão” para começar outro ciclo ligado a ele." },
    { heading: "Horário da cobrança", body: "Aqui na ferramenta, toque no horário em que o assistente deve cobrar no fim do dia. Se o foco já estiver feito nesse horário, ele não cobra." },
    { heading: "Trocar ou tirar", body: "Para trocar, toque em outro item da lista: o novo vira o foco de hoje sem apagar o anterior da área dele. Para tirar, toque em Tirar o foco de hoje." },
    { heading: "Selecionar pelo card", body: "No modo card de um hábito ou tarefa — na Hoje, em Hábitos, na matriz ou nos Quadros — toque em Foco do dia no próprio card para selecionar dali. Na lista simples esse botão não aparece, para não poluir." },
    { heading: "Mais um foco depois de cumprir", body: "Deu check e cumpriu? Embaixo da linha aparece “Quer escolher mais um foco para hoje?”, opcional. Tocando, você escolhe entre tarefas e hábitos pendentes e a linha passa a mostrar só o novo foco; o cumprido continua riscado onde foi feito. Ignorar mantém tudo como está." },
    { heading: "Ver o histórico", body: "Veja o Histórico: cada dia passado mostra qual foi o foco, de que tipo era e se foi feito." },
    { heading: "Reordenar os blocos", body: "Toque em Reordenar blocos: foco de hoje, escolher ou trocar e histórico ganham setinhas para trocar de lugar — escolher em cima se você troca todo dia, por exemplo. A ordem fica salva e a explicação, com a parte do Pomodoro, fica fixa no topo. Toque em Pronto para terminar." },
  ],
};

export const TUTORIAL_REVISAO: AreaTutorial = {
  title: "Saiba mais: Revisão do dia",
  intro:
    "A Revisão do dia fecha o seu dia numa tela só, sem entrevista: no topo, uma frase de reflexão ligada a como foi seu dia anterior, com autor citado; marque os três níveis e, se quiser, escreva nos campos. Tudo fica salvo no histórico aqui embaixo, naquele dia. Revisar vale +5 pontos.",
  steps: [
    {
      heading: "Por que fechar o dia olhando para ele",
      body: "Dia vivido sem revisão vira só cansaço acumulado. Dois minutos olhando para o que aconteceu transformam o dia em aprendizado: em poucas semanas você enxerga o que te dá energia e o que te derruba, e ajusta hábito e meta com base nisso, não no achismo.",
    },
    {
      heading: "A frase nasce do seu dia anterior",
      body: "A frase de reflexão no topo da Revisão não é sorteada: ela é escolhida pelo que ficou registrado do dia anterior — energia, humor, se conseguiu fazer o que planejou, se o foco do dia foi cumprido e os hábitos. Dia de humor ou energia baixos chama frase de acolhimento; foco pendente chama recomeço leve; foco cumprido celebra a constância. Citação sempre com autor citado, e embaixo a frase explica, com seus próprios dados, por que ela veio.",
    },
    {
      heading: "Lembrete sem alerta na tela",
      body: "Por volta das 19h/19h30 — horário programável na Personalização —, o assistente lembra de fazer a revisão como notificação lá em cima, sem alerta na tela. Tocando nela, você cai direto aqui na Revisão, sem abrir o assistente. Alerta na tela, só para algo bem importante.",
    },
    {
      heading: "Três níveis bastam",
      body: "Energia, humor e se você conseguiu fazer o que planejou, de 1 a 5. É pouco de propósito: revisão que pede entrevista não acontece todo dia. Um toque por nível, sem texto obrigatório, e o histórico já conta a história.",
    },
    {
      heading: "Repetir, não repetir, amanhã e anotações",
      body: "Os quatro campos de texto são opcionais e têm papel claro: o que você fez hoje que vale repetir e torna as outras coisas mais fáceis; o que fez que não deve repetir; o que deve fazer para amanhã; e, embaixo, as anotações gerais, para descrever o que entender importante no dia. É a parte que vira decisão amanhã — o resto é registro.",
    },
    {
      heading: "O próximo passo sai da revisão",
      body: "O próximo passo escrito na revisão aparece no bloco Próximo passo da Hoje e pode virar tarefa de hoje num toque, sem duplicar. Revisar não é só olhar para trás: é deixar o amanhã já começado.",
    },
    {
      heading: "O foco do dia fecha aqui",
      body: "Logo abaixo do dia do registro, a Revisão mostra se o foco do dia foi cumprido. Cumprido, oferece compartilhar a vitória no Juntos — abre o editar da conquista, nunca publica direto. Não cumprido, pergunta se quer manter como foco de amanhã, com um toque para manter.",
    },
    {
      heading: "Revisar vale ponto, uma vez por dia",
      body: "Salvar a revisão vale +5 pontos, uma vez por dia. O ponto é pelo gesto de fechar o dia, não pelo que você escreveu: dia ruim revisado vale o mesmo que dia bom — e costuma ensinar mais.",
    },
  ],
  comoUsar: [
    { heading: "Marcar os três níveis", body: "Abra a Revisão do dia e toque num número de 1 a 5 para energia, humor e se conseguiu fazer o que planejou. Um toque por nível, sem texto obrigatório." },
    { heading: "Escrever, se quiser", body: "Toque nos campos e escreva só o que quiser, nesta ordem: o que fez hoje que vale repetir; o que fez que não deve repetir; o que deve fazer para amanhã; e as anotações gerais do dia. Pode deixar todos vazios." },
    { heading: "Salvar e ganhar os pontos", body: "Toque em salvar: o registro daquele dia fica guardado e vale +5 pontos, uma vez por dia. O próximo passo que você escreveu aparece no bloco Próximo passo da Hoje." },
    { heading: "Virar tarefa de hoje", body: "Na Hoje, no bloco Próximo passo, toque para transformar o próximo passo em tarefa de hoje — sem duplicar se ela já existir." },
    { heading: "Ler o histórico e o gráfico", body: "Role até embaixo da revisão: o gráfico mostra a variação de energia, humor e foco ao longo dos dias e o histórico lista cada dia. Toque no botãozinho de visualização para trocar entre lista simples e detalhada, com os comentários." },
    { heading: "Foco cumprido ou mantido", body: "Se o foco de hoje foi cumprido, toque em Compartilhar a vitória no Juntos e revise a conquista antes de publicar. Se não foi, toque em Manter como foco de amanhã para ele já nascer escolhido amanhã." },
    { heading: "Programar o lembrete", body: "Na Personalização, em Lembrete da Revisão do dia, ligue ou desligue e escolha o horário (padrão 19:30). No horário, chega a notificação lá em cima; tocar nela abre direto a Revisão." },
    { heading: "Editar um dia passado", body: "Troque a data do registro para revisar ou corrigir um dia anterior, ou toque em Editar num dia do histórico. Salvar atualiza aquele dia no lugar, sem duplicar." },
  ],
};

export const TUTORIAL_VIDA: AreaTutorial = {
  title: "Saiba mais: Sua Vida em Semanas",
  intro:
    "Sua Vida em Semanas desenha a sua vida inteira em quadradinhos: cada quadradinho é uma semana, cada linha é um ano, até os 100 anos. É o quadro para enxergar o tempo que já foi e o que ainda vem.",
  steps: [
    {
      heading: "Por que desenhar a vida em semanas",
      body: "Ano é abstrato; semana é o tamanho real da rotina. Ver a vida inteira em quadradinhos — cada um, uma semana — dá peso concreto ao tempo: o que já foi está marcado, e o que ainda vem está ali, contável, esperando ser bem usado.",
    },
    {
      heading: "Você está aqui",
      body: "A semana atual pulsa no meio do quadro: é o “você está aqui”. Semanas vividas preenchidas, futuras clarinhas, até os seus 100 anos de verdade, sem cortar semanas no caminho — cada linha é um ano com suas 52 ou 53 semanas reais.",
    },
    {
      heading: "Não é para assustar",
      body: "O quadro não é contagem regressiva nem cobrança: é para dar peso à semana atual. Uma semana bem vivida é um quadradinho bem usado — e ainda há muitos pela frente para usar do seu jeito, no seu ritmo.",
    },
    {
      heading: "O resumo mora na Hoje",
      body: "O card da chama, no Dia de hoje, mostra os dias já vividos e os dias até os 100 anos esticados de ponta a ponta, com a barrinha de anos logo abaixo. Aqui fica o quadro completo, semana a semana, para reler com calma quando quiser perspectiva.",
    },
  ],
  comoUsar: [
    { heading: "Colocar sua data de nascimento", body: "Abra Sua Vida em Semanas e toque nos Ajustes da área. Informe a data de nascimento (ou a idade) e confirme: o quadro se preenche sozinho, com a semana atual pulsando." },
    { heading: "Ler o quadro", body: "Role pelo quadro: cada quadradinho é uma semana e cada linha é um ano, até os 100 anos. Quadradinho preenchido é semana vivida, clarinho é semana que ainda vem, e o que pulsa é esta semana." },
    { heading: "Corrigir a data", body: "Errou a data? Toque nos Ajustes de novo, corrija e confirme: quadro, dias vividos e dias pela frente recalculam na hora, sem perder nada do resto do aplicativo." },
    { heading: "Ver o resumo na Hoje", body: "Toque em Hoje no menu de baixo: no card da chama, o tempo vivido de ponta a ponta mostra dias vividos, dias até os 100 anos e a barrinha de anos. Toque para voltar aqui quando quiser o quadro completo." },
    { heading: "Reordenar os blocos", body: "Com o quadro montado, toque em Reordenar blocos: contadores, fases da vida, quadro das semanas e o momento de refletir ganham setinhas para trocar de lugar — o quadro em cima, se é ele que você vem olhar. A ordem fica salva, a explicação fica fixa no topo e os Ajustes continuam no fim. Toque em Pronto para terminar." },
  ],
};

export const TUTORIAL_HABITOS: AreaTutorial = {
  title: "Saiba mais: Hábitos",
  intro:
    "Hábito é o passo que você repete no dia a dia para cumprir suas metas. Aqui você cria, marca e acompanha a constância de cada um, semana a semana, pelos tracinhos embaixo do nome.",
  steps: [
    {
      heading: "Hábito é o passo, meta é o destino",
      body: "Meta maior é onde você quer chegar; hábito é o passo repetido para chegar lá. Ligar o hábito a uma meta faz cada marcação andar o destino junto — sem ligação, o hábito também funciona, só não empurra nenhuma meta.",
    },
    {
      heading: "O combinado é seu, não do aplicativo",
      body: "Cada hábito tem o combinado que você programou: terça e quinta, tem que fazer terça e quinta; 3 vezes na semana, não importa o dia; 7 vezes, todo dia. A constância é medida contra o seu combinado, não contra um padrão de fora — é isso que torna o tracinho verde justo.",
    },
    {
      heading: "Cada elo é uma semana cumprida",
      body: "Embaixo do nome ficam os elos da corrente do hábito: cada elo equivale a uma semana cumprida com a meta estabelecida. Verde é semana completa, vermelho é semana que falhou e laranja clarinho é a semana em curso, ainda carregando. A corrente continua depois do vermelho: falhar uma semana não apaga as anteriores.",
    },
    {
      heading: "Marcar vale ponto e fecha o dia",
      body: "Hábito feito vale +8 pontos e conta para fechar a semana da corrente e para o check-in do dia. Desmarcar e remarcar não repete ponto nem festa: o ponto é pelo fazer, não pelo mexer.",
    },
    {
      heading: "Minha constância é o mês do hábito",
      body: "O mês de cada hábito se chama Minha constância — Calendário, só o de tarefas e prazos. Cada dia tem o número com um tracinho colorido embaixo, para enxergar o mês inteiro de um hábito de uma vez: onde a corrente andou e onde escapou.",
    },
  ],
  comoUsar: [
    { heading: "Criar o hábito", body: "Toque em novo hábito (ou no botão mais, em Hábito). Escreva o nome, escolha o ícone — a lista termina com adicionar um novo, crie com o nome que quiser e ele entra para uso futuro — e escolha quantas vezes por semana: todo dia, dias certos ou X vezes em qualquer dia." },
    { heading: "Vincular o hábito a uma meta", body: "No campo da meta ligada, toque numa meta existente — correr ligado à maratona, por exemplo —, deixe sem ligação, ou toque em criar meta nova ali mesmo e preencha nome e curto, médio ou longo prazo: ela já nasce ligada ao hábito." },
    { heading: "Etiquetas do hábito", body: "Toque nas etiquetas que já existem ou toque em adicionar uma nova e escreva a sua: ela entra na lista e ajuda a achar o hábito na busca." },
    { heading: "Marcar o dia", body: "Toque na caixa ao lado do hábito, aqui ou na Hoje: marca feito, vale +8 pontos e conta para a corrente e para o check-in. Toque de novo para desmarcar, sem repetir ponto ao remarcar." },
    { heading: "Ver Minha constância", body: "No cartão do hábito, toque em Mostrar Minha constância para abrir o mês dele embaixo, com cada dia numerado e o tracinho colorido. Na lista simples, toque no iconezinho ao lado do botãozinho de exibição para mostrar ou esconder em todos." },
    {
      heading: "Mudar quantos hábitos fecham o dia",
      body: (
        <>
          O combinado do check-in é{" "}
          <PersonalizavelLink
            section="chama"
            ariaLabel="Personalizável: fechar o Saiba mais e abrir a Personalização direto no cartão Hábitos para fechar o dia, onde você muda esse número"
          >
            personalizável
          </PersonalizavelLink>
          : toque na palavra para cair direto no cartão certo da Personalização e trocar o número com os botões de menos e mais.
        </>
      ),
    },
    { heading: "Editar e excluir", body: "Toque no hábito para editar nome, ícone, vezes por semana, meta ligada e etiquetas. Toque em excluir e confirme para apagar — tem desfazer por alguns segundos." },
  ],
};

export const TUTORIAL_METAS: AreaTutorial = {
  title: "Saiba mais: Metas",
  intro:
    "Meta maior é onde você quer chegar; hábito é o passo que você repete no dia a dia para chegar lá. Cada prazo tem sua cor: curto de 21 dias em verde, médio de 90 dias em dourado e longo de 1 ano em roxo.",
  steps: [
    {
      heading: "Meta sem hábito é só desejo",
      body: "Escrever onde quer chegar não move ninguém: o que move é o passo repetido. Por isso toda meta pede um hábito que a cumpre, escolhido ou criado ligado a ela. Com hábito, a meta vira caminho; sem, fica só intenção bonita.",
    },
    {
      heading: "O prazo certo é o que faz o hábito nascer",
      body: "A pergunta que decide o prazo é: o prazo basta para o hábito nascer? 21 dias para começar e adaptar, 90 para consolidar até ele ficar de pé sozinho, 1 ano para transformar o estilo de vida. Começar pelos 21 e renovar para 90 costuma funcionar melhor que prometer um ano de cara.",
    },
    {
      heading: "Plano prático, conforme a meta",
      body: "O plano se molda ao tipo da meta: coisa de todo dia vira ritual simples para cumprir naquele dia — deixar o livro no lugar certo, desligar notificações, ativar um Pomodoro e ler — sem quebrar em faixas de dias. No ritual, em azul, não marca check: o check é do hábito ligado. Meta curta ganha plano simples e direto; meta de progresso ganha marcos em ordem, cada um valendo +5 pontos.",
    },
    {
      heading: "Quem faz a meta andar é o hábito",
      body: "Marcar o hábito na Hoje é o que faz a meta andar: a constância das semanas ligadas a ela aparece na página da meta, junto dos hábitos e do plano. Você não atualiza os dois lugares — marca uma vez e a meta acompanha.",
    },
    {
      heading: "Passo do plano pode virar ação",
      body: "Cada passo do plano pode virar hábito do dia a dia, virar tarefa de hoje ou ficar só no plano dando check — sem duplicar. Plano bom não é lista para admirar: é de onde saem as ações da semana.",
    },
  ],
  comoUsar: [
    { heading: "Criar a meta maior", body: "Toque em nova meta (ou no botão mais, em Meta). Descreva onde quer chegar e toque no prazo: 21 dias verde, 90 dias dourado ou 1 ano roxo." },
    { heading: "Vincular o hábito que cumpre a meta", body: "Ainda na criação, toque num hábito que já tem ou crie um novo ali mesmo: ele já nasce ligado. Meta e hábito podem ter o mesmo nome, ex.: meta e hábito Parar de fumar, e dá para ligar hábitos secundários dos gatilhos, como Café sem cigarro e Evitar álcool. Se não ligar nenhum, o aplicativo cria o hábito com o nome da meta, 7x por semana, para ter onde marcar o check do dia." },
    { heading: "Montar o plano", body: "Confirme a meta e deixe a IA montar o plano pelo prazo e pelo tipo dela. Em cada passo, toque para virar hábito do dia a dia, virar tarefa de hoje ou deixar só no plano." },
    { heading: "Dar check e ver o progresso", body: "Toque numa meta em Meus planos para abrir a página dela. No plano em marcos, toque na caixa de cada passo para dar check — cada um vale +5 pontos uma vez. No ritual diário, em azul, não marca check ali: o check é do hábito ligado, na Hoje ou em Hábitos." },
    { heading: "Ir ao hábito ligado", body: "No cartão da meta, toque no atalho do hábito ligado para abrir a área de Hábitos. Marcar o hábito na Hoje é o que faz a meta andar, sem voltar aqui." },
    { heading: "Editar e excluir", body: "Na página da meta, toque em editar para trocar descrição, prazo e hábito ligado. Toque em excluir e confirme para apagar — tem desfazer por alguns segundos." },
  ],
};

export const TUTORIAL_EU: AreaTutorial = {
  title: "Saiba mais: Eu",
  intro:
    "O Eu é a sua área pessoal, em quatro abas: Perfil, Geral, Conquistas e Personalização. No Modo Simples ficam Perfil e Geral. Nada daqui vaza para o perfil público além do que você compartilha.",
  steps: [
    {
      heading: "O Eu é privado, o perfil público é vitrine",
      body: "O Eu é a sua visão de você mesmo: conta, ajustes, conquistas e personalização. O perfil público é só o que as pessoas veem — chama, elogios e depoimentos; no Completo, também planta, ranking e selos. Finanças, metas e hábitos nunca vão para a vitrine.",
    },
    {
      heading: "Reconhecimento mora em Conquistas",
      body: "Planta, missões, baús, recompensas e selos — tudo que reconhece um feito — moram em Conquistas, separados do Ranking, que é só competição. Crescer e competir são histórias diferentes e cada uma tem seu lugar.",
    },
    {
      heading: "Conta e conexões num lugar só",
      body: "Conectores (Google Agenda, Google Sheets e Strava), backup, assinar ou cancelar o Completo e ajuda e segurança moram em Geral, em Minha conta. O que entra e sai do aplicativo se resolve num lugar só, sem caçar pelas áreas.",
    },
    {
      heading: "Personalizar sem procurar",
      body: "Cartões e atalhos da Hoje, etiquetas e opções do botão mais moram na Personalização — e em todo lugar que dá para personalizar, o botão Personalizar cai direto na seção daquele item. Você não precisa decorar onde cada ajuste mora.",
    },
  ],
  comoUsar: [
    { heading: "Abrir o Eu e andar pelas abas", body: "Toque na bolinha com sua foto, no topo da tela. Toque nas abinhas Perfil, Geral, Conquistas e Personalização — no Simples, Perfil e Geral." },
    { heading: "Foto, nome e perfil público", body: "No Perfil, toque na foto ou no nome para trocar: aparecem no topo, nas comunidades e no Juntos. Toque em Ver meu perfil público para ver como as pessoas te veem. Toque na linha de elogios para abrir os tipos recebidos." },
    { heading: "Conectores, backup e plano", body: "Toque em Geral e depois em Minha conta: conecte Google Agenda, Google Sheets e Strava, exporte ou importe o backup e assine ou cancele o Completo, tudo ali." },
    { heading: "Personalizar a Hoje e o botão mais", body: "Toque em Personalização. Nos cartões e atalhos, toque em cada espaço para escolher o que aparece; nas opções do botão mais, ligue e desligue cada opção e suba ou desça a ordem. Vale na hora." },
    { heading: "Ajustes e texto maior", body: "Nas Configurações, use os botões e interruptores: quantos hábitos fecham o dia, vezes por semana de cada hábito, avisos do assistente, duração padrão do foco rápido, texto maior, ocultar saldo e participar ou não da liga — tudo com efeito na hora." },
    { heading: "Reordenar as seções do Geral e de Conquistas", body: "Nas abas Geral e Conquistas, toque em Reordenar blocos: cada seção ganha setinhas para trocar de lugar — resumo ou conta em cima no Geral, selos ou baús em cima em Conquistas, do seu jeito. A ordem fica salva em cada aba, e a explicação e as abinhas ficam fixas no topo. Perfil e Personalização não reordenam. Toque em Pronto para terminar." },
  ],
};

export const TUTORIAL_RANKING: AreaTutorial = {
  title: "Saiba mais: Ranking",
  intro:
    "Ranking é só competição: grupo, amigos e passe do mês, por pontos da temporada — o mês. Planta e baús moram em Conquistas, no Eu: aqui é ponto e posição, sem chama.",
  steps: [
    {
      heading: "Como pontua",
      body: "Cada ação sua vale pontos e soma nos pontos do mês: fechar o dia no check-in +20, atividade do Strava +15, foco de 50 minutos +15, hábito feito +8, atividade manual +6, revisão, passo de meta e elogio recebido +5, tarefa concluída +3, elogiar e incentivar +2. Um dia bom rende perto de 50 pontos — exemplo: fechar o dia +20, 3 hábitos +24 e 2 tarefas +6 somam 50. Cada ponto nasce uma vez só e cada tipo tem teto diário, para ninguém farmar repetindo a mesma ação. A tabela completa fica no final da aba Grupo.",
    },
    {
      heading: "Como sobe de posição",
      body: "A lista ordena todo mundo pelos pontos do mês, do maior para o menor. Somou mais que a pessoa logo acima de você, você toma o lugar dela — o cartão da divisão mostra quantos pontos faltam para passar a próxima pessoa. Não tem sorteio nem voto: posição é só ponto do mês.",
    },
    {
      heading: "Divisão e temporada",
      body: "A divisão sobe quando seus pontos do mês batem a marca da próxima: Bronze, Prata, Ouro, Safira, Esmeralda, Rubi, Diamante e Lenda. No fim do mês, os primeiros do grupo — acima da linha de subida — sobem de divisão e o último desce; aí a temporada recomeça e todo mundo larga junto. A planta, que é a jornada da vida toda, nunca encolhe.",
    },
    {
      heading: "Bônus é grupo à parte",
      body: "Marco de dias seguidos, desafio e missões são bônus: somam na planta e no ranking do mês, mas não desbloqueiam o passe — quem abre o passe é o ponto de ação, do dia a dia. Assim o passe recompensa constância, não golpe de sorte.",
    },
    {
      heading: "Chama não entra no ranking",
      body: "Apagar a chama zera os dias seguidos, não os pontos do mês: constância e competição são trilhas separadas. E se competição não for para você, dá para sair — planta, passe e selos continuam crescendo no seu ritmo.",
    },
  ],
  comoUsar: [
    { heading: "Ver sua posição", body: "Toque na sua posição logo abaixo do nome da chama, no card dela no Dia de hoje, ou abra o Ranking e fique na aba Grupo: divisão, posição, pontos do mês e quantos pontos faltam para passar quem está logo acima. A barra mostra você contra o líder e a lista marca a linha de subida e a zona de descida." },
    { heading: "Pontuar no dia a dia", body: "Não tem botão de pontuar: feche o dia marcando os hábitos, conclua tarefas, registre atividade, faça foco e revisão e elogie a turma — os pontos somam sozinhos no mês. A tabela completa fica no fim da aba Grupo, role até lá para conferir." },
    { heading: "Amigos nesta semana", body: "Toque na aba Amigos: os pontos ali são só da semana, de segunda a domingo, recomeçando toda segunda — é a régua curta para acompanhar a turma de perto." },
    { heading: "Resgatar o passe do mês", body: "Toque na aba Passe. Conforme seus pontos de ação do mês sobem, os degraus liberam: toque em resgatar no degrau pronto e o bônus soma na planta e no ranking." },
    { heading: "Desativar a competição", body: "Logo ao entrar no Ranking, no cartão do topo, toque em Desativar e confirme. Você some do ranking do grupo e dos amigos, e a posição sai do card da tela inicial — fica só o broto. Planta, passe e selos continuam; para voltar, toque em Participar no mesmo cartão do topo ou ligue nos ajustes do Eu." },
  ],
};

export const TUTORIAL_EVOLUCAO: AreaTutorial = {
  title: "Saiba mais: Minha evolução",
  intro:
    "Minha evolução é a sua planta: o caminho todo, da Semente à Floresta Amazônica. A chama mostra o dia e os dias seguidos; a planta mostra o quanto você já cresceu — e ela nunca volta atrás.",
  steps: [
    {
      heading: "Faça e ganhe pontos",
      body: "Tudo que você faz pontua: check-in do dia +20, atividade com prova do Strava +15, foco de 50 minutos +15, hábito feito +8, atividade manual +6, revisão do dia, passo de meta e elogio recebido +5, tarefa feita +3 e elogiar alguém +2. Um dia bom, com check-in e três hábitos, já rende perto de 50 pontos.",
    },
    {
      heading: "Estágio é nível, sem pressa",
      body: "Semente, Broto, Mudinha, Galhinho, Ramo, Árvore jovem, Árvore, Árvore frondosa, Bosque, Floresta, Floresta densa e Floresta Amazônica: 12 estágios pensados para meses e anos, não para uma semana. Crescimento de verdade é lento — a planta só está sendo honesta sobre isso.",
    },
    {
      heading: "A planta nunca encolhe",
      body: "Se a chama apagar, os dias seguidos zeram — mas planta, pontos e selos ficam. É por isso que a planta é o caminho todo: dia ruim, semana ruim e até mês ruim não apagam o que você já construiu.",
    },
    {
      heading: "Subir de estágio rende",
      body: "Estágio novo desbloqueia selos. Do Ramo em diante, cada estágio novo também rende um baú de recompensa — e abrir baú guarda +1 congelamento, que não vence no fim do mês e protege sua chama num dia que escapar.",
    },
    {
      heading: "Baú é raro de propósito",
      body: "Recompensa de verdade não sai toda hora: baú vem ao virar Ramo ou além na planta, ou fechando 12 semanas seguidas sem quebrar a corrente de um hábito — e depois a cada 12 semanas a mais. Raro é o que faz o baú valer a comemoração quando ele chega.",
    },
    {
      heading: "Chama × planta",
      body: "As duas sobem juntas nos pontos, mas contam histórias diferentes: chama é constância (o dia e os dias seguidos, da Faísca ao Deus da Constância); planta é crescimento (o caminho todo, da Semente à Floresta Amazônica). Uma pode apagar; a outra, nunca.",
    },
  ],
  comoUsar: [
    { heading: "Ver onde você está", body: "Toque no nível do broto logo abaixo do nome da chama, no card dela no Dia de hoje, para abrir Minha evolução: o cartão da planta mostra estágio atual, pontos e quantos faltam para a próxima planta, com a barra de progresso. Role até a trilha para ver os 12 estágios, com o seu destacado." },
    { heading: "Ganhar pontos fazendo", body: "Não tem botão de pontuar: feche o dia, marque hábitos, conclua tarefas, registre atividade, faça foco e revisão e elogie a turma — os pontos somam sozinhos. A tabela de pesos fica nesta área para consultar." },
    { heading: "Completar as missões da semana", body: "Role até as missões da semana e faça o que cada uma pede no dia a dia. Missão completa credita o bônus em pontos e a planta cresce mais rápido; na virada da semana as missões resetam." },
    { heading: "Abrir baú e ver recompensas", body: "Quando um baú estiver esperando, toque nele para abrir: a recompensa aparece celebrada e fica guardada em Minhas recompensas, junto do +1 congelamento. O próximo baú visível mostra o rumo para chegar nele." },
    { heading: "Ver os selos do estágio", body: "Toque para abrir a área de selos em Conquistas, no Eu: regras, níveis bronze, prata e ouro e seu progresso em cada um." },
    { heading: "Reordenar os blocos", body: "Toque em Reordenar blocos: planta, trilha, como a planta cresce, missões da semana e baús ganham setinhas para trocar de lugar — missões ou baús em cima para quem vem resgatar. A ordem fica salva e a explicação fica fixa no topo. Toque em Pronto para terminar." },
  ],
};

export const TUTORIAL_DESAFIOS: AreaTutorial = {
  title: "Saiba mais: Desafios",
  intro:
    "Desafio é um combinado por um período — por exemplo, treinar tantas vezes na semana — sozinho ou com a turma. Quem cumpre o próprio combinado ganha o bônus em pontos: não é competição, todo mundo que cumpre, ganha.",
  steps: [
    {
      heading: "Combinado com prazo puxa mais que intenção",
      body: "“Vou treinar mais” não puxa ninguém; “treinar 3 vezes até domingo, com a turma vendo” puxa. O desafio junta período, atividade e meta num combinado claro — e combinado claro é o que a constância precisa nos dias de preguiça.",
    },
    {
      heading: "Cada um com a própria meta",
      body: "Sua meta vem de um hábito seu ao vivo; a dos amigos, da meta deles, ajustada aos dias que restam. Ninguém precisa acompanhar o ritmo do outro: o desafio nivela pelo combinado de cada um, não pelo desempenho de quem é mais forte.",
    },
    {
      heading: "Todo mundo que cumpre, ganha",
      body: "Cumprir o próprio combinado ganha o bônus, que soma na planta e no ranking do mês. Não há perdedor nem pódio: a turma entra para puxar junto, e o bônus reconhece quem fechou o que prometeu.",
    },
    {
      heading: "Sem punição por não cumprir",
      body: "Desafio encerrado sem cumprir não pune ninguém — semana que vem tem outra. O histórico guarda quem cumpriu, e cumprir desafios destrava o selo Desafios cumpridos em bronze, prata e ouro: o registro é do que deu certo.",
    },
  ],
  comoUsar: [
    { heading: "Criar o desafio", body: "No Juntos, toque na abinha Desafios e toque em Criar desafio. Escolha um nome de ideia ou toque em adicionar um novo, escolha o período — relâmpago, fim de semana, semana, 21 dias, atalhos de 1 mês a 1 ano ou tempo livre de 2 dias a um ano —, a atividade, a sua meta e os amigos, e confirme." },
    { heading: "Meta do seu jeito", body: "Ao criar, você escolhe só a atividade — correr, ciclismo, caminhada, natação, treino e força, movimento qualquer — ou cria uma nova, sem nome fixo com distância; o nome do desafio é opcional e seu. Na etapa Do seu jeito você personaliza o desafio: a meta total (na corrida, a distância total do período), a regularidade — de 1x na semana a todo dia, ou no seu ritmo — e quanto de cada vez, como a distância de cada corrida. Com regularidade e de cada vez preenchidos, o aplicativo calcula a meta total do plano e você usa com um toque. No combinado de cada um, a regularidade da semana também é sua escolha, sem mudar a meta do hábito." },
    { heading: "Criar atividade personalizada", body: "Não achou a atividade? Toque em criar uma nova: escreva o nome e a unidade própria — ela ganha ícone genérico de estrela, registro manual uma vez por dia e volta para a lista para uso futuro." },
    { heading: "Acompanhar e incentivar", body: "No cartão do desafio, cada participante tem sua barra de progresso. Toque no parabéns da pessoa para incentivar dentro do desafio. O assistente avisa bônus esperando e desafio terminando hoje." },
    { heading: "Registrar o seu avanço", body: "Faça a atividade e marque o hábito ligado, ou registre a atividade personalizada no próprio desafio, uma vez por dia: sua barra anda sozinha." },
    { heading: "Receber o bônus", body: "Cumpriu sua meta, o bônus fica esperando no cartão: toque em receber e os pontos somam na planta e no ranking do mês — também depois de encerrado. Toque em compartilhar para publicar a vitória nas Vitórias." },
    { heading: "Excluir e ver o histórico", body: "Toque em excluir no desafio e confirme — tem desfazer por alguns segundos. Role até o histórico para ver os encerrados e quem cumpriu." },
  ],
};

export const TUTORIAL_JOGOS: AreaTutorial = {
  title: "Saiba mais: Jogos",
  intro:
    "Jogos é o duelo de quiz entre pessoas: pergunta contra pergunta, por tema, quem acertar mais leva os pontos. Duelo é aqui; desafio por tempo e atividade, com bônus, fica em Desafios.",
  steps: [
    {
      heading: "Brincadeira que também ensina",
      body: "O duelo é quiz por tema entre duas pessoas, respondendo às mesmas perguntas. É para brincar e aprender junto, sem pesar: perdeu hoje, pede revanche amanhã. O social leve também segura a turma no aplicativo nos dias sem treino.",
    },
    {
      heading: "Mesmas perguntas, mesma régua",
      body: "Os dois respondem às mesmas perguntas, com o mesmo tempo por pergunta: quem acertar mais leva os pontos e empate divide o prêmio. Sem sorte de pergunta fácil para um lado só — a régua é igual para os dois.",
    },
    {
      heading: "Variação muda o tempero, não a regra",
      body: "Clássico, relâmpago (10 segundos por pergunta, pontos em dobro), tema surpresa e revanche depois do placar. A variação é para não enjoar; o combinado continua o mesmo: acertar mais, dentro do tempo.",
    },
    {
      heading: "Sem resposta, expira sem punição",
      body: "Duelo sem resposta em 24 horas expira sozinho, sem punição para ninguém. Jogo que cobra como obrigação deixa de ser jogo — aqui, quem não jogou só não jogou.",
    },
  ],
  comoUsar: [
    { heading: "Criar um duelo", body: "No Juntos, toque na abinha Jogos e toque em Novo duelo de quiz. Escolha a pessoa, o tema, a dificuldade e o tempo por pergunta — ou toque numa variação, relâmpago ou tema surpresa — e envie o desafio." },
    { heading: "Responder às perguntas", body: "Toque na resposta antes do relógio da pergunta acabar. Terminou, o placar mostra acertos seus e da outra pessoa, pergunta a pergunta." },
    { heading: "Placar e revanche", body: "Veja o placar: quem acertou mais leva os pontos, empate divide. Toque em Pedir revanche para abrir um duelo novo com a mesma pessoa num toque." },
    { heading: "Retomar duelos", body: "Na lista da área ficam os duelos rolando e os encerrados: toque num rolando para continuar de onde parou. Sem resposta em 24 horas, ele expira sozinho." },
    { heading: "Verdadeiro ou Mito", body: "Jogos abre na tela de escolha: Quiz ou Verdadeiro ou Mito. No Verdadeiro ou Mito, escolha a categoria — misturado, saúde, treino ou hábitos — e jogue sozinho ou chame um amigo, com o mesmo baralho (10 cartas no misturado, 8 numa categoria só). Arraste a carta para a direita se for verdade e para a esquerda se for mito, ou toque nos botões. Depois de cada resposta vem a explicação, para aprender jogando; no fim, o que escapou volta numa listinha para fixar." },
  ],
};

export const TUTORIAL_CHAMA: AreaTutorial = {
  title: "Saiba mais: sua chama",
  intro:
    "A chama é a sua constância: ela acende quando você fecha o dia cumprindo o combinado de hábitos, e os dias seguidos são o tamanho dela. A chama tem nome próprio, da Faísca ao Deus da Constância, e muda de cor e detalhe a cada nível.",
  steps: [
    {
      heading: "Check-in é fazer, não abrir o aplicativo",
      body: "Só entrar não conta: o check-in é cumprir a quantidade de hábitos que você programou para o dia — o padrão agora são dois, e esse número é personalizável: mínimo um (1 hábito só, se você quiser), máximo quantos você quiser; a partir de três, começa a ficar muito hábito e a tela avisa antes. Ao cumprir o combinado, o dia fecha sozinho, sem botão extra, e a chama soma o dia. Constância de verdade, não visita.",
    },
    {
      heading: "A chama tem nome e cresce com você",
      body: "Cada dia fechado soma um dia seguido e a chama sobe de nível: Faísca, Fazedor, Constante, Persistente, Disciplinado, Imparável, Guardião da Chama, Mestre do Foco, Lenda da Constância, Mito da Constância, Deus do Foco e Deus da Constância — mudando de cor, brilho e detalhe a cada nível, até a aurora do topo.",
    },
    {
      heading: "Congelamento protege sem virar muleta",
      body: "São 2 congelamentos por mês, que renovam na virada e não acumulam, mais +1 guardado a cada baú aberto, que não vence. Dia que escapar usa um e a sequência continua; sem congelamento, a chama apaga e os dias seguidos zeram. Poucos de propósito: protegem o imprevisto, não a rotina de faltar.",
    },
    {
      heading: "Apagar não apaga o caminho",
      body: "Chama apagada zera os dias seguidos — mas planta, pontos, selos e o histórico das chamas continuam seus. A chama conta a sequência atual; quem conta o caminho todo é a planta, e ela nunca encolhe. Recomeçar a chama não é voltar ao zero da vida.",
    },
  ],
  comoUsar: [
    { heading: "Fechar o dia", body: "Na Hoje, toque em Marcar hábitos de hoje, embaixo da chama, para descer direto aos hábitos. Toque na caixa de cada hábito feito até bater o combinado: a meta do dia fica verde com check e o dia fecha, somando o dia seguido." },
    { heading: "Ver a página da chama", body: "Toque na chama na Hoje: abre o resumo dela, o histórico das chamas com nome, cor e detalhe de cada nível, e o congelamento com quantos você tem e de onde vieram." },
    { heading: "Personalizar o combinado", body: "Toque em Personalizar esse número na página da chama — ou na palavra personalizável onde ela aparecer — para cair direto no cartão certo da Personalização e trocar quantos hábitos fecham o dia." },
    { heading: "Dia que escapou", body: "Se um dia escapar, o congelamento protege a sequência sozinho, gastando primeiro o do mês. Sem congelamento, a chama apaga e recomeça no próximo dia fechado — planta, pontos e selos continuam." },
  ],
};

/* Painel interativo (20/12/2026, depois): a explicação do topo
   é simples e o painel fixado mora integrado a ela, num bloco
   só; os detalhes de fixado, minimizar, reordenar e trocar o
   fixado moram aqui no Saiba mais, sem pesar na tela */
export const TUTORIAL_PAINEL: AreaTutorial = {
  title: "Saiba mais: Painel interativo",
  intro:
    "O Painel interativo é a central ao vivo da Hoje: cada painel resume uma parte da sua vida em tempo real, com os números de verdade da área dele. O primeiro painel fica fixado no início, integrado à explicação, já aberto para você ver de relance; os outros ficam minimizados embaixo, mostrando só a informação mais importante.",
  steps: [
    {
      heading: "Um painel fixado no início",
      body: "O painel do início não é um cartão solto: ele faz parte do bloco da explicação, aberto e completo, para a informação que mais importa estar na cara assim que o Painel abre. De partida é o Cumprimento de hábitos, mas quem fica fixado é escolha sua — trocar é na Personalização, e o painel escolhido se adapta ao bloco da explicação do mesmo jeito, enquanto o anterior volta para os minimizados embaixo.",
    },
    {
      heading: "Os outros, minimizados com o que importa",
      body: "Embaixo do bloco inicial, cada painel minimizado mostra na barrinha o número que faz você agir — o prazo fatal mais perto, quanto entrou e gastou no mês, o percentual das metas. Minimizado não é escondido: é o resumo certo para bater o olho sem rolar uma tela infinita de cartões abertos.",
    },
    {
      heading: "Expandir mostra o detalhe de verdade",
      body: "Painel expandido traz os números, a lista curta do que está em jogo e a ação ali mesmo — marcar hábito ou tarefa, abrir a meta, ver o quadro — sem precisar sair da tela. No fim dele, um botão abre a área completa para quando você quiser mexer fundo.",
    },
    {
      heading: "Ordem e presença são suas",
      body: "A ordem dos painéis minimizados e quais aparecem são preferência sua, salva do jeito que você deixar. O fixado é o único que não move no Reordenar, porque o lugar dele é o início; desligar o fixado passa o lugar para o próximo painel, para o bloco inicial nunca ficar vazio.",
    },
  ],
  comoUsar: [
    { heading: "Abrir um painel minimizado", body: "Toque na barrinha do painel para expandir o detalhe completo dele, ali mesmo. Toque na setinha no canto do painel aberto para minimizar de volta." },
    { heading: "Minimizar todos de uma vez", body: "Toque em Minimizar todos, acima dos painéis: todos os de baixo voltam para a barrinha de uma vez. O painel fixado do início continua aberto, integrado à explicação." },
    { heading: "Reordenar os painéis de baixo", body: "Toque em Reordenar: cada painel minimizado ganha setas para trocar de lugar, e a ordem fica salva na hora. O fixado do início não move. Toque em Pronto para terminar." },
    { heading: "Trocar o painel fixado", body: "Toque em Personalizar painéis no fim do Painel para cair direto na seção Painéis da tela inicial da Personalização. No painel que você quer no início, toque em Fixar no início: ele sobe integrado à explicação e o anterior volta para os minimizados." },
    { heading: "Ligar, desligar e como cada um começa", body: "Na mesma seção da Personalização, ligue ou desligue cada painel e escolha se os de baixo já começam expandidos ou retraídos. Desligar o fixado passa o início para o próximo painel ligado." },
  ],
};
