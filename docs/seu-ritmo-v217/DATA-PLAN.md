# Seu Ritmo — simulação: dados e regras atuais

Protótipo para aprovar fluxo e telas com o sócio antes da
programação de verdade. Este arquivo guarda só o que vale hoje:
de onde vêm os dados, as regras que a tela promete e o que muda
no aplicativo real. Histórico de decisões não mora aqui.

## Estado

- Tudo mora num registro único versionado (`stateVersion` dentro
  do estado, teto de salvamento folgado). Campo novo entra
  opcional com padrão na leitura; estado antigo sempre abre.
- Foto de postagem é reduzida no cliente antes de guardar. No
  aplicativo real, o registro único vira tabelas por área
  (mapa em `client/src/areas/README.md`) e foto vira arquivo
  próprio, com chave no registro da postagem.
- Código separado por áreas em `client/src/areas/` (adequação
  de 19/12/2026: App de ~42,6 mil para ~6,5 mil linhas, sem
  mudar visual, comportamento nem formato do estado); o App
  liga estado e navegação. Área nova nasce em `areas/`, sem
  importar o App de volta. Mapa em `areas/README.md`;
  documento de entrega ao sócio em `ENTREGA-AO-SOCIO.md`.
- Preparação para o aplicativo real, sem fingir integração:
  `areas/modelo-dados.ts` mapeia todos os campos do estado
  para tabelas futuras com relação e privacidade;
  `areas/conexoes.ts` declara cada ponto de conexão (banco,
  login, fotos, Strava, Google Agenda/Sheets, push,
  pagamento, moderação, IA, afiliados) com modo atual
  (prévia/arquivo/servidor/ausente) e contrato real;
  `areas/simulacao.ts` inventaria o que é fictício e como sai.
  Servidor separado por área em `server/src/areas/`.

## Fontes dos dados de exemplo

- Atividades do Strava do Maurício, semeadas uma vez na
  ferramenta Atividades como "Strava conectado" (conexão do
  Strava já feita no Muse, 17/12/2026): 16/12/2026 Corrida na
  hora do almoço 5,81 km em 40:54; 13/12/2026 Corrida da tarde
  14,58 km em 1:29:26; 11/12/2026 Corrida matinal 8,00 km em
  43:42; 08/12/2026 Corrida matinal 5,33 km em 37:02;
  04/12/2026 Corrida ao entardecer 7,00 km em 38:01. Não há
  busca externa ao abrir; sincronizar é gesto da pessoa.
- Fotos das postagens das pessoas da simulação, buscadas com a
  skill image-search e guardadas como bytes próprios em
  `client/src/assets/post-*.jpg`: Ana correndo —
  https://elevatedchiro.com/wp-content/uploads/2025/12/FM.webp
  (página https://elevatedchiro.com/services/health-restore-program/);
  Carlos lendo —
  https://thelcellc.com/wp-content/uploads/bb-plugin/cache/GettyImages-2246570443-landscape.jpg;
  Júlia treinando —
  https://www.entrepreneurshiplife.com/wp-content/uploads/2024/09/Picture9-1-1024x667.png
  (página https://www.entrepreneurshiplife.com/dumbbell-workouts-quick-20-minute-full-body-exercise-plan/);
  Pedro meditando —
  https://assets.cdn.filesafe.space/1wY4vUbL4LfKHr9qX6Bp/media/69d657d2eaae8b1b71cfe4f0.jpeg
  (página https://themorningmotivator.com/post/thirsty-thursday-professor-jiang-dollar-vs-ai);
  Mariana caminhando —
  https://blackbirchheights.ca/app/uploads/2026/05/fall-scaled.webp
  (página https://blackbirchheights.ca/); Rafael lendo —
  https://psihorelatii.ro/content/images/articles/dezvoltare-personala--carti-seara-studiu.webp;
  Sofia escrevendo —
  https://www.bookslake.com/images/ghostwriting/portfolio-04.webp
  (página https://www.bookslake.com/services/ghostwriting).
- Todo o resto é entrada da pessoa e dados de exemplo rotulados
  da simulação. Sem outras fontes externas.

## Regras que a tela promete

- **Modos Simples e Completo** (decisão de 18/12/2026, depois
  do teste com a esposa do Maurício: "muito complexo de
  mexer"): o aplicativo começa no **Simples, gratuito**, e um
  botão segmentado **no topo de tudo** alterna
  **Simples · grátis** e **Completo**. No Simples ficam só o
  essencial — Hoje com chama, hábitos do dia, tarefas e os
  **atalhos** no **Dia de hoje** e o **cartão dos baús no Painel interativo**; **sem o
  painel de cartões/widgets** (decisão de 19/12/2026: os
  cartões personalizáveis ficam só no Completo, a escolha
  salva fica guardada e volta ao alternar, e a
  Personalização no Simples abre da Hoje só para os
  atalhos); Juntos só
  com Vitórias; Praça só com Comunidades; Ferramentas só com
  Hábitos, Tarefas, Metas e Finanças (mais os módulos que os
  baús desbloquearem) — e os botões **lista x bloco lado a lado**
  existem em todas as listas compatíveis também no Simples,
  com o **Organizar**
  fixo em Ferramentas (decisão de 19/12/2026: organizar no
  Simples mexe só nas liberadas e não perde o lugar das do
  Completo; a entrada de Comunidades é título centralizado
  com decoração atrás e criar comunidade discreto, com o
  alternar lista x blocos logo acima da lista, depois da
  busca e dos filtros (nos tópicos, ao lado do título deles);
  no Marketplace o topo troca inteiro para arte,
  título e texto só dele, com o mesmo lista x blocos logo
  acima dos anúncios e anunciar discreto); Eu só com Perfil e Geral — sem Ranking,
  planta, selos, afiliados, desafios, jogos, Marketplace,
  Quadros, Foco rápido e etiquetas; Atividades, Revisão do
  dia e Sua Vida em Semanas só depois dos baús delas. O
  **Completo é o plano pago do aplicativo real**, com tudo isso mais **bônus e
  descontos**; nesta simulação ele é **prévia tocável, sem
  cobrança** (o topo mostra "Completo · prévia"; assinar em
  Eu → Geral → Minha conta ativa o Completo na simulação e
  cancelar volta ao Simples). Alternar nunca apaga progresso
  nem dados: no Simples, recompensas (missões, passe,
  desafios, baús, selos) não resgatam nem avisam, mas o
  progresso fica guardado e credita ao entrar no Completo.
  Busca, voz, assistente, tutorial, glossário e mapa
  conhecem o modo e não oferecem o que está escondido;
  pedir área do Completo explica onde ela mora e aponta o
  botão do topo. A escolha mora em `settings.appMode`
  (`"simples"` é o padrão, inclusive para backup antigo).
  No aplicativo real, o Completo liga por assinatura de
  verdade (pagamento no servidor) e o Simples continua
  gratuito.
- **Baús do gratuito** (decisão de 18/12/2026, ideia do
  Maurício): no Simples, subir de nível rende um baú no
  **Painel interativo da Hoje** (decisão de 20/12/2026, ao
  separar a Hoje em Dia de hoje e Painel interativo; sem
  ranking nem widgets no Simples), embaixo nos baús da Hoje.
  Ao abrir cada baú, a pessoa **escolhe entre os módulos que
  ainda faltam** — **área de baús**, **Foco do dia** (entrou
  no conjunto em 20/12/2026, à noite, decisão do Maurício:
  bloqueado no grátis até ser escolhido), **Atividades**,
  **Revisão do dia** e **Sua Vida em Semanas** — o que faz
  mais sentido para ela; o que sobrar fica para os próximos
  baús, sem ordem fixa (cinco baús: Broto, Mudinha, Galhinho,
  Ramo e Árvore jovem). A explicação disso mora no painel de
  baús embaixo na Hoje. Abrir o baú é
  gesto da pessoa, com aviso "Você desbloqueou…" em **pop-up
  temporário** (some sozinho ou ao tocar para fechar, não
  volta ao atualizar e nunca fica fixo na tela; guardado fica
  só o módulo desbloqueado); módulo aberto entra em
  Ferramentas, no "+", na busca, na voz e no assistente (Sua
  Vida em Semanas também volta ao Painel interativo). Só esses
  cinco na escolha: Ranking, Marketplace, afiliados, desafios, jogos,
  selos, bônus e descontos continuam só no Completo, para o
  gratuito não matar a assinatura. No
  **domingo** do Galhinho, ainda havendo módulo para
  escolher, aparece um **baú surpresa, uma vez só**: abrir
  liga **pontos em dobro por 7 dias** (só ponto de ação,
  bônus não dobra), para o próximo baú chegar logo. Estado em `freeUnlocksOpened`,
  `surpriseChestOpened` e `doublePointsUntil`, todos
  opcionais — estado antigo abre sem nenhum e o baú do nível
  já alcançado fica esperando no Painel interativo da Hoje, com selinho na aba do painel.
- **Hoje enxuta** (decisões de 18/12/2026): no Completo, o
  cartão da chama lê em **pirâmide de informações** (sem desenho
  de pirâmide, só a sequência, layout como estava, cada linha
  centralizada e mais larga que a de cima): chama com o nome
  dela no topo, posição no ranking no meio e dias seguidos por
  último, na linha mais larga. **Toques separados no cartão**
  (decisão de 19/12/2026): clicar na **chama** leva à **página
  unificada da chama** ("Sua chama", nos dois modos:
  **explicação igual à do Meu Ritmo** (decisão de
  19/12/2026, à noite: a de lá ficou melhor; trocada e
  adaptada às regras daqui — Simples × Completo, baú
  guardando +1 congelamento, amigo em breve; peças em
  `areas/chama-explicacao.tsx`): **resumo maior no topo,
  ocupando boa parte da tela, sem informação atual**
  (decisão de 19/12/2026, à noite: chama grande, o que ela
  é e o resumo em quatro linhas — check-in, repita, escapou,
  pontos evoluem — com o link "Ver explicação detalhada"
  descendo para a detalhada embaixo); depois do resumo, os
  **números atuais** (nome da chama, os três números — dias
  seguidos, pontos, congelamentos com a origem — e a próxima
  chama); e a **explicação detalhada embaixo, recolhida**,
  com **"Como a chama funciona" em passos numerados com
  ícone** — 1 faça o check-in do dia (cumpra a quantidade
  de hábitos programada; padrão 3 escolhidos pela pessoa,
  personalizável, mínimo 2 e o máximo a pessoa escolhe a quantidade (sem dizer número máximo na explicação), com o combinado
  atual e botão Personalizar esse número direto ao cartão
  da Personalização; a página é **só explicativa: nada de
  cumpriu ou não hoje, sem status de hoje**), exemplos de
  como programar um hábito em cartões (terça e quinta;
  3 vezes na semana, qualquer dia; 7 vezes, todo dia) e
  **o elo da corrente** (cada elo = uma semana cumprida),
  2 repita amanhã e some dias seguidos, 3 escapou um dia,
  você escolhe, 4 pontos fazem a chama evoluir (junto com
  a planta, citado só no Completo) —, cartão
  **Congelamento** com resumo curto e detalhes recolhidos
  atrás de "Saber mais", e a **sequência das chamas, com
  nomes e evolução**, da Faísca ao Deus da Constância — a
  **última chama, no fim, é maior e em destaque, centrada,
  com selo "chama final" e "topo da jornada"** (decisão de
  19/12/2026, à noite));
  clicar na **posição do ranking** leva ao **Ranking**, em
  pílula própria um pouquinho menor (40px, decisão da
  mesma noite: a de 44px ficou grande demais), ainda fácil
  de acertar sem pegar a chama. A chama vai só até a frase do dia,
  com a Sua Vida em Semanas logo abaixo dela no Completo (e no
  Simples depois que o baú dela abre) e sem botão de hábito nem
  de tarefa no cartão da chama. Depois vêm hábitos de marcar,
  tarefas de hoje, o bloco de cartões personalizáveis (no
  padrão, quatro cartões; a Personalização dos cartões fica
  como está; no cabeçalho do bloco, só o título **Cartões** no
  início e o **Personalizar** na frente, sem o texto de quantos
  cartões são — decisão de 19/12/2026, à noite) e, **embaixo dos blocos, atalhos personalizáveis**
  (fixos embaixo, fora do Reorganizar; padrão de quatro —
  Metas, Quadros, Atividades e Revisão do dia, sem repetir o
  que já está na Hoje; troca na Personalização, em
  `settings.homeFooterShortcuts`, onde o botão "Mais atalhos",
  no fim da seção, acrescenta outros para quem quiser mais, e
  o acrescentado dá para tirar sem ficar abaixo dos quatro).
  No Simples (19/12/2026) a ordem é fixa e **sem o painel
  de cartões/widgets**: chama, hábitos, tarefas, atalhos e,
  **no final, o cartão dos baús** — sem posição no ranking. Nos hábitos da Hoje, **primeiro o painel de
  quantos hábitos foram cumpridos** (check-in, contador e
  barra), logo abaixo do título com um espacinho, **e
  embaixo dele os hábitos**, tudo mais para cima; depois da
  lista e do botão **Adicionar hábito** vêm o **broto da
  planta à esquerda, com moldurinha no mesmo estilo do botão
  ao lado e na cor dela (verde), sem fundo próprio — só a
  moldura, fundo do cartão mesmo, letra verde bem clarinha e
  menos brilho —, e o botão Minha constância
  à direita, lado a lado na mesma linha, abaixo do botão de
  adicionar hábitos** (decisão de 19/12/2026, à noite). Embaixo, passou do combinado, a
  mensagem de parabéns nomeia o bônus — "Parabéns! Você fez
  os três hábitos que se propôs e um a mais — esse é bônus"
  (números por extenso, plural tratado). O calendário dos hábitos
  passa a se chamar **Minha constância** — botão da Hoje,
  cartão, atalho, busca, voz, mês de cada hábito e tutorial;
  **Calendário fica só para tarefas**, o de tarefas e prazos
  abaixo da matriz); a **Matriz** (tarefas)
  fica centralizada no cabeçalho, com o iconezinho dos quatro
  quadrantes nas cores da matriz ao lado do texto. Os dois
  ficam longe do recolher à direita e do botãozinho de
  exibição, para não abrir sem querer ao mirar a troca de
  exibição (decisão de 19/12/2026). Os ícones dos cards de
  **Hábitos** e **Tarefas** na Hoje seguem um padrão só
  (decisão de 19/12/2026, à noite): no cabeçalho, bolinha do
  mesmo tamanho com fundo suave e moldura na cor do card
  (verde e dourado), nos dois modos; dentro do card, o
  quadradinho do ícone do mesmo tamanho e canto, fundo suave
  e ícone na cor do item (hábito verde, tarefa na cor da
  prioridade). Nos blocos **Hábitos de
  hoje** e **Tarefas de hoje**, os botões de visualização
  logo acima da lista, dentro do bloco (em Hábitos, um pouco
  abaixo da legenda das cores dos tracinhos — que fica numa
  linha só, de ponta a ponta, sem os botões apertando o
  escrito; em **Tarefas de hoje, sem explicação abaixo do
  título** — nada de contagem de tarefas: só os botões de
  trocar a visualização e, abaixo, as tarefas; decisão de
  19/12/2026; o recolher do Completo continua sozinho no
  canto) alternam o modo de
  exibição: **cartão** (o de sempre, com detalhes) ou **lista
  minimalista** estilo lista de tarefas do iPhone (caixa de
  marcar, **iconezinho do item**, nome — nos hábitos, com os
  **tracinhos de regularidade embaixo do nome**, iguais aos do
  cartão — sem outros detalhes; marcar/desmarcar pela caixa
  igual ao cartão). **Todas as listas já começam na lista
  simples** (decisão de 19/12/2026, à noite: padrão do
  aplicativo inteiro — Hoje, Hábitos, Tarefas, Metas, Quadros,
  Comunidades e tópicos, Marketplace e Ferramentas na lista
  só com nome; o histórico da Revisão já começava curtinho):
  sem escolha salva nasce simples, a pessoa depois escolhe a
  forma que quiser em cada área e a escolha fica salva (quem
  já tinha escolhido cartão ou quadradinhos continua como
  escolheu). Isso está no tutorial geral (passo "Tudo começa
  em lista simples" nos dois modos e pergunta frequente) e
  no tutorial de cada área com troca de visualização —
  pedido expresso dele: importante estar no tutorial. A
  escolha de cada bloco fica salva
  (`settings.homeHabitsView`/`homeTasksView`). **Padrão de
  troca de visualização (19/12/2026): botões um do lado do
  outro (segmentado)**, para a pessoa ver que existem os dois
  modos e clicar no que quiser, com o **selecionado em cor
  diferente** — vale para todos os lugares com troca de dois
  modos; Ferramentas com os três lado a lado. Os mesmos
  botões moram em **todos os locais compatíveis**, nos
  **dois modos desde o início, também no grátis/Simples**
  (decisão de 19/12/2026: simplificar a visualização não é
  recurso pago; no Simples a lista mostra só o liberado, sem
  vazar módulo travado): área de Hábitos, matriz de Tarefas,
  Metas (lista e página da meta), Quadros (lista e cartões de
  cada etapa), Ferramentas (no modo mais completo, linhas largas no padrão do Meu Ritmo: iconezinho colorido, título, subtítulo explicando e setinha, sem informação a mais; no simplificado, só iconezinho e nome — iconezinho nas cores originais de cada ferramenta, as mesmas do completo, nada de tudo verde, e o nome em branco; correção de 19/12/2026), Comunidades (comunidades
  e tópicos) e Marketplace (iconezinho do tipo, nome e
  preço) — em Ferramentas, seletor de **três formas** ao
  lado do **Organizar** (lista detalhada, lista só com nome
  e quadradinhos 3 por linha; ver regra própria abaixo),
  que também fica fixo e funciona nas três sem um esconder
  o outro. **Posição dos botões (regra de
  19/12/2026, pedido do Maurício em Hábitos): sempre logo
  acima da lista/bloco que muda, perto de onde ela começa,
  para tocar e ver a troca acontecendo — nunca no topo da
  área longe do conteúdo**, com explicação, busca, filtros
  ou formulário no meio. Vale em Hábitos (ao lado do título
  "Seus hábitos"), Metas (acima dos prazos e, na página da
  meta, ao lado do título da primeira lista), Hoje, Tarefas
  (acima da matriz), Quadros (acima da lista e, no quadro
  aberto, ao lado de Nova etapa), Ferramentas, Comunidades
  e Marketplace. **Tocar nos botões nunca rola a tela
  (regra de 19/12/2026): eles ficam onde estão e só o modo
  alterna** — a posição da rolagem é guardada no toque e
  reposta depois da troca, em todos os seletores, porque
  a lista encolhe ou cresce e o navegador jogaria a tela
  para o topo. Escolha salva por área em
  `settings.areaViews`. Fora
  ficam o feed de Vitórias, as Finanças (o valor é o item) e
  os cartões que já são a própria superfície de ação
  (Desafios); Ranking, mensagens e notificações já são lista.
  **Personalizar com destino exato** (19/12/2026): em todo
  lugar que dá para personalizar — cartões e atalhos da Hoje,
  etiquetas (widget e editor), opções do botão + e quantos
  hábitos fecham o dia (link na página da chama) — o botão
  Personalizar abre a Personalização já rolada e destacada na
  seção daquele item (`personalizacao-<seção>`), nunca no
  início obrigando a procurar; cartões, etiquetas e opções
  do + só no Completo, então no Simples esses botões não
  aparecem (no Simples, o Personalizar dos atalhos e o link
  da chama).
  Tarefa concluída, na Hoje e na matriz, nos dois modos e nas duas exibições, **vai para o final de
  todas as tarefas, toda cinza e com o texto riscado (o riscado é no texto, não um rabisco sobre o cartão),
  visível por padrão**, com "Recolher tarefas concluídas"
  embaixo dela para esconder e mostrar de novo. Saíram da
  Hoje os blocos de Revisão do dia, Quem já fez hoje,
  Movimento nas comunidades, Movimento no Marketplace, Próximo passo, Metas, Programa de afiliados
  e o bloco antigo de Atalhos rápidos. As áreas continuam nas
  abas de baixo, em Ferramentas e no Eu; a ordem
  e as escolhas salvas dos blocos que saíram ficam guardadas
  no estado, sem apagar, para voltar se ele pedir. No
  Completo, hábitos, tarefas e cartões ainda recolhem e
  trocam de lugar no Reorganizar blocos — botão em cima da
  Hoje, numa faixa fina, para o primeiro cartão ficar perto
  do topo; o bloco da chama continua fixo no topo.

- **Quadros e matriz interligados** (decisão de 19/12/2026,
  à noite): a tarefa é o próprio cartão (fonte única) e **todo
  cartão tem prioridade na matriz** — não existe cartão fora da
  matriz nem tarefa fora dos Quadros. Criar cartão nos Quadros
  pede a prioridade no formulário (padrão Agendar) e já entra
  na matriz; criar tarefa na matriz já entra nos Quadros;
  **andar para Feito nos Quadros conclui a tarefa pendente na
  matriz** (pontua e alimenta a missão, uma vez por dia) e
  concluir na matriz move o cartão para Feito; reabrir num
  lugar reabre no outro. Cartão antigo salvo sem prioridade
  entra em Agendar na leitura do estado, cartão por voz nasce
  em Agendar, e o chip do cartão só troca de quadrante (não
  sai mais da matriz). Garantia em `ensureQuadrant`
  (`areas/quadros-regras.tsx`), aplicada na leitura do estado
  e em toda atualização de quadro.
- **Tracinhos da sequência** (decisão de 18/12/2026): a
  sequência de cada hábito é desenhada em tracinhos, um por
  semana, embaixo do nome — o mesmo desenho limpo no Simples e
  no Completo, sem argolas de corrente. Verde = semana
  completa, vermelho = semana que falhou, laranja bem clarinho,
  quase amarelo (#ffd23e) = semana em curso, o último
  tracinho, ainda carregando (fica verde ao completar as vezes
  combinadas). No
  mês do hábito (Minha constância), cada dia é o número limpo com um
  tracinho colorido embaixo dele, nas mesmas cores (cinza =
  ainda vem ou sem marcação). Na área de Hábitos (Completo),
  primeiro vem o hábito e logo abaixo Minha constância dele —
  sem meses empilhados longe dos hábitos. **Minha constância
  por modo de exibição** (decisão de 19/12/2026, à noite): no
  **modo detalhado (cartão)** o iconezinho **some** — cada
  hábito tem o seu "Mostrar Minha constância"/"Minimizar"
  logo abaixo dele; no **modo simples (lista simples)** o
  iconezinho aparece ao lado do botãozinho de exibição,
  **desativado por padrão** — ativar mostra Minha constância
  logo abaixo de cada hábito, desativar faz
  sumir, sem sair da lista. Botões avançar/voltar dos Quadros
  e mover/excluir da matriz são pequenos e discretos, sem faixa
  larga colorida: no cartão, embaixo dele, voltar à esquerda na
  cor da etapa anterior e avançar à direita na cor da de destino,
  com o botão Mais mantido (decisão de 19/12/2026, o voltar tinha
  sumido atrás do Mais); na lista minimalista dos cartões,
  setinhas ao lado do nome com o nome da etapa escrito — na
  primeira etapa só a da direita, nas do meio a da esquerda volta
  e a da direita avança, na última só a da esquerda.
- **Explicação da corrente** (decisão de 19/12/2026, mesma
  noite: simplificar, nada de três coisas diferentes): uma
  regra só — para fazer o **check-in**, cumprir a quantidade
  de hábitos que a pessoa se programou, e esse combinado é
  **personalizável**. Em **Hábitos**, a ordem é (decisão de
  19/12/2026, à noite): **explicação simples no topo** (no
  topo padrão, a regra em poucas linhas) com o link **"Ver
  explicação detalhada"**, que desce direto para a detalhada;
  **botão Adicionar hábito logo abaixo da explicação
  simples**; depois **os hábitos**; e a **explicação
  detalhada no final** ("Explicação detalhada: como funciona
  a corrente", `habitos-explicacao-detalhada`) com a regra,
  a periodicidade e **exemplos em cards**, semana desenhada
  dia a dia: **terça e quinta** (tem que fazer terça e
  quinta), **3 vezes na semana** (não importa o dia) e **7
  vezes na semana** (todo dia). Embaixo dos cards: **cada
  elo da corrente equivale a uma semana cumprida com a meta
  estabelecida**, e as cores dos tracinhos. Tutorial de Hábitos,
  glossário e assistente explicam igual, com os mesmos
  exemplos. Dentro de cada hábito, a linha "Corrente: fecha
  a semana cumprindo N vezes, nos dias que você escolher"
  (`habitChainRule` em `areas/habitos-tipos.tsx`; hoje o
  formulário guarda só as vezes por semana — no aplicativo
  real, com dias escolhidos, a mesma linha nomeia os dias).
- **Conectores** (Eu → Geral → Minha conta; atalho na
  Personalização): Google Agenda, Google Sheets e Strava
  (no Simples, só Agenda e Sheets — Strava/Atividades ficam
  no Completo).
  Primeiro a pessoa faz a conexão uma vez; depois disso, o
  conector puxa as informações sozinho. Nesta prévia, conectar
  traz exemplos rotulados e importar arquivo já funciona de
  verdade: `.ics` do Google Agenda (inclui evento repetido e
  exceções) e CSV do Google Sheets (valor negativo é sempre
  gasto; importar de novo não duplica, nem o exemplo em outro
  dia). No aplicativo real, cada conector liga por OAuth na
  conta da pessoa e sincroniza sozinho; compromisso vira tabela
  `calendar_events` e lançamento importado fica em `finances`
  com a origem marcada.
- **Regra da chama / combinado do dia** (decisão de
  19/12/2026): para o dia contar como feito e a chama ficar
  acesa, cumprir pelo menos **3 hábitos que a pessoa se
  propôs por dia** — esse é o padrão (`goalTarget`). A pessoa
  pode personalizar esse número, com **mínimo de 2 e
  máximo de 100** (atalhos de 2 a 7 e +/− até o teto;
  onde mostra o mínimo ao personalizar, mostra também o
  máximo, sem contagem de quantos a pessoa cumpriu nessa
  parte), no cartão "Hábitos para
  fechar o dia" da Personalização (`personalizacao-chama`,
  nos dois modos) ou em Eu → Perfil → Meus hábitos — mesmo
  seletor nos dois lugares. Criar nova meta **não sobe ao
  topo: fica no início do formulário**. Padrão, mínimo e máximo moram num lugar
  só (`DEFAULT_GOAL_TARGET`/`MIN_GOAL_TARGET`/
  `MAX_GOAL_TARGET` em `areas/estado.ts`); estado antigo
  com 1 abre no mínimo e acima de 100 abre no máximo.
  **Hábitos é só corrente e hábitos** (decisão de
  19/12/2026, à noite): saiu de Hábitos a parte que falava
  da chama e do congelamento — sem bloco da chama, sem
  Meus congelamentos e sem dias seguidos na pílula. Ordem:
  1) **explicação simples no topo**, com o link "Ver
  explicação detalhada" descendo direto para a detalhada;
  2) botão **Adicionar hábito** logo abaixo da explicação
  simples, levando direto ao formulário; 3) os hábitos com
  as correntes deles; 4) a parte do **que falta fazer**
  (perto de completar a semana), abaixo da lista; 5)
  **explicação detalhada no final**, como já estava.
  Chama e congelamento moram na página da
  chama (tocando na chama na Hoje); personalizar o número
  continua no cartão da Personalização e em Eu → Perfil.
- **Plano de meta gerado pela IA** (decisão de 19/12/2026):
  prático e útil conforme o tipo da meta, classificado na
  geração (`generateGoalPlan`, com os hábitos ligados no
  pedido) e guardado na meta (`planKind`/`planIntro`, opcionais
  — meta antiga abre sem eles e vale como progressivo). Meta
  diária/repetida (ex.: ler 10 páginas por dia) vira **ritual
  diário**: 3 a 5 passos para cumprir naquele dia (preparar o
  ambiente, tirar distração, foco/Pomodoro, fazer, marcar o
  hábito), nunca faixas de dias ("dia 1 ao 4") nem check
  periódico no plano — quem conta o dia é o hábito ligado, e
  marcar o hábito não consome passo de ritual nem de plano
  simples. Meta curta/simples: **plano simples**, 3 a 4 passos
  diretos, sem encher de etapas. Meta de progresso/projeto:
  **marcos** em ordem (4 a 7), aí sim com check por marco.
- **Escalas da Revisão do dia** (decisão de 19/12/2026):
  Energia, Humor e **"Consegui fazer o que planejei hoje"**,
  de 1 a 5 ("quase nada do que planejei" → "tudo o que
  planejei"). Saiu o "Foco & Clareza", subjetivo demais para
  marcar; a terceira escala é concreta e o gráfico passa a
  mostrar se o dia rendeu. Campo `planned` na revisão
  (rótulo único em `areas/revisao-regras.ts`); registro
  antigo guardado em `focus` migra na leitura do estado, sem
  perder o histórico. Onde o espaço é curto (gráfico, Hoje,
  busca), a terceira aparece como "Planejado" /
  "planejado × feito". O Foco rápido (Pomodoro) não muda.
- **Revisão em tela só, com histórico embaixo** (decisão de
  19/12/2026, mesma noite): saiu a entrevista de perguntas em
  passos e **não existe ferramenta Diário separada**. A
  Revisão do dia é **uma tela só**: os três níveis e três
  campos de texto separados, todos com **(opcional)** escrito
  — 1) "O que fiz hoje que vale a pena repetir e torna as
  outras coisas mais fáceis" (`worthRepeating`), 2) "O que
  fiz hoje que não devo repetir" (`dontRepeat`) e 3)
  "Anotações gerais" (`notes`, escrever o que achar
  necessário registrar). Embaixo, na própria Revisão, o
  **histórico por dia** (com o gráfico da variação dos
  níveis) em **dois modos**: **curtinho**, só com os números
  marcados e **setinha para detalhar** cada dia, e
  **detalhado**, já mostrando os comentários escritos. Tudo
  salvo na mesma tabela (`daily_reviews`); Editar num dia do
  histórico carrega o registro no formulário. Registro
  antigo da entrevista não perde texto: aparece nos mesmos
  títulos e, ao editar, os campos separados antigos juntam
  no campo novo.
- **Ferramentas sem Comunidades e com três formas**
  (decisão de 19/12/2026, mesma noite): **Comunidades saiu
  da lista de Ferramentas** (mora na Praça). Ferramentas é
  o **único lugar com três formas de visualização** —
  lista detalhada (linhas largas: iconezinho, nome e
  explicação), lista só com nome e **quadradinhos como
  ícones, 3 por linha** (`grade` em `settings.areaViews`,
  só vale em Ferramentas; nas outras áreas cai para
  cartão) — seletor de três ao lado do **Organizar**, que
  funciona nas três formas e nos dois modos, sem rolar a
  tela ao trocar. O resto do aplicativo fica com duas
  formas, como estava.
- **Pontos e ranking:** peso é quantos pontos cada ação vale.
  Ação do dia, do maior para o menor: check-in +20, atividade
  com prova do Strava +15, foco de 50 min +15, hábito +8,
  atividade manual +6, revisão/passo de meta/elogio recebido
  +5, tarefa +3, elogiar/incentivar +2. Bônus (marco de dias
  seguidos, desafio, missões) é grupo à parte: soma na planta e
  no ranking do mês, mas não desbloqueia o passe. Régua em
  `client/src/areas/moedas.tsx`; a tabela explicativa fica no
  final da aba Grupo do Ranking. A explicação do Ranking diz
  isso em linguagem simples, no topo e no tutorial: **como
  pontua** (cada ação vale pontos, dia bom perto de 50) e
  **como sobe de posição** (a lista ordena pelos pontos do
  mês; passou quem está logo acima, subiu uma posição; a
  divisão sobe ao bater a marca da próxima e, no fim do mês,
  os primeiros sobem de divisão e o último desce; decisão de
  19/12/2026, à noite). A explicação do topo ficou **resumida**
  (mesma noite, pedido dele: estava muito grande, mas o começo
  que explica como pontua ele aprovou): mantém o início, fecha
  com **exemplo** (fechar o dia +20, 3 hábitos +24 e 2 tarefas
  +6 = 50 pontos, passando quem está 40 pontos acima) e resume
  a subida em duas frases; divisão, passe e bônus em detalhe
  ficam no tutorial e no fim da aba Grupo. Chama não entra no ranking:
  apagar a chama zera os dias seguidos, não os pontos do mês.
- **Planta e evolução:** Broto, Mudinha, Galhinho, Ramo etc. são
  os estágios (níveis) da planta, da Semente à Floresta
  Amazônica; sobe com pontos e nunca encolhe (chama apagar zera
  os dias seguidos, não a planta). As **fotinhas das etapas**
  foram atualizadas (19/12/2026, à noite, pedido dele): desenho
  próprio e mais bonito para cada etapa — semente na terra
  rachando, broto, mudinha, galhinho, ramo, árvore jovem, árvore,
  frondosa com frutinhas, bosque, floresta, floresta densa e
  Floresta Amazônica com sumaúma, ararinha e rio — em verdes
  naturais em camadas, **sem ligação com a imagem da chama**
  (nada de cor, brilho ou faísca de fogo na planta). Subir de estágio desbloqueia
  selos; do Ramo em diante, cada estágio rende um baú (o outro
  caminho do baú é fechar 12 semanas seguidas de corrente num
  hábito). A área Minha evolução (planta/broto) tem o **topo
  padronizado igual ao das outras áreas** (decisão de
  19/12/2026, à noite: o topo do broto não estava legal):
  `TabHero` com título centralizado, explicação rápida, pílula
  do estágio/pontos e **botãozinho de tutorial no canto**
  (`TUTORIAL_EVOLUCAO`); depois o cartão da planta no **mesmo
  desenho do cartão da chama** (planta grande com o nome, os
  três números — pontos, dias seguidos, congelamentos com a
  origem — e a próxima planta) e a **explicação detalhada em
  cartão próprio**, "Como a evolução funciona", no estilo das
  outras explicações: **passos numerados com exemplos**
  (1 faça e ganhe pontos, com os pesos em chips e o exemplo
  desenhado de um dia bom somando 47 pontos; 2 pontos fazem
  crescer de estágio, com a planta desenhada crescendo da
  Semente à Floresta Amazônica final; 3 a planta nunca
  encolhe, com os chips chama × planta; 4 subir rende selos
  e, do Ramo, baú com +1 congelamento; 5 missões e baús
  aceleram, nos dois caminhos), atalhos para
  cada seção e, na ordem, cada uma em cartão com o mesmo
  cabeçalho: 1 trilha, 2 como cresce (pontos), 3 missões da
  semana, 4 baús e recompensas — os baús explicados nos **dois
  caminhos lado a lado** (pela planta × pela corrente) com o
  chip do +1 congelamento. Planta e baús moram em Conquistas, no
  Eu, separados do Ranking: o Ranking é só competição (grupo,
  amigos e passe do mês), sem planta e sem baú dentro dele.
- **Selos:** tudo que reconhece um feito se chama selo e mora
  numa área única (Eu → Conquistas → Meus selos): incentivar,
  fazer, comunidade, marcos e reconhecimento. No perfil, selos
  são vitrine. "Conquista" é a vitória compartilhada no Juntos
  e o nome da aba do Eu.
- **Foco rápido (Pomodoro):** a explicação do topo diz que é
  **baseado na técnica Pomodoro** (25 minutos é o ciclo
  clássico; 10 e 50 são os tempos vizinhos) e, acima do "Ver
  explicação detalhada" e no mesmo padrão dele, fica o botão
  **Entender a técnica Pomodoro**, no mesmo estilo visual e de
  escrita do **Entender a matriz de Eisenhower**: botão chip
  largo no topo abrindo a janela de tutorial da técnica
  (`TUTORIAL_POMODORO` em `areas/tutoriais.tsx`: intro com a
  origem, ciclo clássico desenhado em blocos coloridos como os
  quadrantes — foco 25, pausa 5, pausa longa — e passos
  explicando; decisão de 19/12/2026, à noite). Não dá para concluir antes do
  tempo — sem botão de concluir e o comando de voz só informa
  quanto falta. O ciclo só conta como concluído (minutos,
  pontos e missão) quando o timer zera; parar antes é cancelar
  sem registro. A trava fica na função que registra a sessão,
  para nenhum caminho furar a regra.
- **Congelamento** (decisão de 19/12/2026, à noite): não
  fica em Hábitos nem no início da tela inicial; quantos a
  pessoa tem aparece na **página da chama**, no resumo
  curto do congelamento.
  Régua em `areas/congelamentos.tsx`: **2 por mês**, renovados
  na virada (os do mês não acumulam), e **+1 guardado a cada
  baú aberto** (baú do gratuito e baú surpresa de domingo no
  Simples; baú de recompensa no Completo), que não vence no
  fim do mês (`streakFreezesBonus`, opcional — estado antigo
  abre sem nenhum). Se o combinado de um dia não fechar, nada
  é gasto sozinho: no dia seguinte a pessoa escolhe usar um
  congelamento para manter os dias seguidos ou recomeçar
  guardando os congelamentos; ao usar, gasta primeiro o do
  mês, para preservar o guardado.
  Na página da chama, o congelamento aparece em **resumo
  curto visível, com os detalhes recolhidos por padrão**
  (decisão de 19/12/2026, à noite): o resumo diz o que é
  (dia de folga guardado, escolha no dia seguinte, nada
  gasto sozinho, quantos a pessoa tem) e o botão **"Saber
  mais"** expande o detalhe didático — exemplo visual da
  semana (fechou, fechou, fechou, escapou, o app pergunta),
  a pergunta do dia seguinte e as duas escolhas lado a lado
  — usar 1 (ontem protegido, chama continua) × não usar
  (chama apaga, guarda os congelamentos, começa chama nova)
  — mais como ganha (2/mês, +1 por baú, amigo em breve).
  A sequência das chamas fica como estava, logo depois. **Em breve, um amigo poderá
  mandar um congelamento para o outro** — as regras desse
  envio entre amigos ainda serão definidas pelo Maurício;
  por enquanto a tela só menciona como em breve, sem botão de
  enviar nem de receber. No aplicativo real, o envio vira
  transferência no servidor (`freeze_transfers`: quem manda
  perde um guardado, quem recebe ganha um, com unicidade por
  envio), conforme `areas/modelo-dados.ts`.
- **Sua Vida em Semanas** (Ferramentas; no Simples, último
  módulos que a pessoa escolhe nos baús do gratuito): 1 quadradinho = 1
  semana, 1 linha = 1 ano com 52 ou 53 quadradinhos (semanas
  reais: o quadro termina nos 100 anos de verdade, não 18
  semanas antes). O quadradinho preenche sozinho ao completar
  a semana; a semana atual fica pulsando, sem preencher. Na
  Hoje, só a frase de dias vividos/restantes e o gráfico de
  anos, fixos por último no cartão da chama, sem explicação.
  O botão **Ajustes**, no fim da página, abre o formulário de
  ajustes ali mesmo, no lugar do botão (correção de
  19/12/2026: antes abria lá em cima e a tela subia para o
  topo, sem a pessoa achar o ajuste).
- **Simulação de interação** (decisão de 19/12/2026: estava
  artificial, com monte de mensagem nada a ver chegando):
  ninguém manda mensagem, incentivo ou aviso do nada com o
  aplicativo aberto — acabou a "turma viva" pingando de tempos
  em tempos. A pessoa interage primeiro (mensagem privada,
  parabéns, comentário, vitória compartilhada, pedido de
  conexão) e a simulação responde **uma vez**, segundos depois,
  com coisa lógica e ligada ao contexto daquela interação: a
  resposta privada reage ao que foi escrito e ao dia da pessoa
  (combinado, hábito pendente, corrente); o incentivo à vitória
  é um amigo próximo só, citando a conquista e a meta; a
  resposta ao parabéns/comentário cita o que a amiga fez e o
  que a pessoa escreveu, sem aviso por cima da tela. Na virada
  do dia, elogio só se o dia anterior fechou e comentário em
  comunidade só em tópico onde a pessoa participou, uma vez
  por participação. Ritmo e textos em
  `areas/simulacao-interacao.ts`; no aplicativo real o módulo
  some e quem responde é gente de verdade. Desligar a
  simulação no cartão da chama continua valendo: ninguém
  responde sozinho.
- **Assistente:** conversa como IA com os dados do aplicativo
  (ação `assistantChat`); comando de ação executa no motor do
  aplicativo. Cobrança ao longo do dia chega como notificação
  na tela e, com permissão, do aparelho. No aplicativo real,
  cobrança vira push do servidor.
- **Segurança social:** bloquear e denunciar pessoa e anúncio,
  com andamento em Ajuda e segurança. No aplicativo real,
  denúncia vira fila de moderação no servidor e bloqueio vale
  para os dois lados.
- **Padrão de todas as áreas** (decisão de 19/12/2026, à
  noite, substituindo o botão de adicionar no topo): toda
  área segue a mesma ordem — 1) **explicação simples no
  topo, sem dado atual** (nada de cumprido ou não agora, sem
  contagem do momento na explicação; a pílula de contagem
  saiu do topo; revisão de 19/12/2026, à noite: onde tem
  botão de adicionar — Tarefas, Metas, Hábitos, Quadros,
  Atividades, Finanças — a resumida fica simples e curta,
  sem esconder nem empurrar o botão, e o resto mora na
  detalhada; Ranking e áreas sem adicionar — Ferramentas,
  Eu, Minha evolução, Sua Vida em Semanas, Foco rápido,
  Revisão do dia — explicam um pouco melhor no topo);
  2) link **"Ver explicação detalhada"**
  (`LinkExplicacaoDetalhada` em `compartilhado.tsx`), que
  desce direto para a detalhada e abre (ela sempre
  começa recolhida; ao recarregar, volta recolhida —
  estado só da tela, nunca salvo);
  3) **botão de adicionar logo abaixo da explicação
  simples**, largura toda, levando direto ao formulário
  (Hábitos, Metas, Tarefas, Atividades, Finanças, Quadros,
  Praça — Criar comunidade ou Anunciar —, comunidade aberta
  — Novo tópico abaixo da apresentação —, Juntos —
  Compartilhar conquista —, Desafios e Jogos); 4) **os itens
  da área**; 5) **explicação detalhada embaixo, sempre
  recolhida ao entrar** (`ExplicacaoDetalhadaReduzida`,
  com o conteúdo do tutorial da área ou a detalhada
  própria de Hábitos, Evolução e Chama dentro dela;
  clicar no link do topo desce até ela e abre; ao
  recarregar, volta recolhida). Os botões de adicionar que já
  existiam junto da lista continuam como atalho. Área nova
  nasce nesse padrão. Em **Hábitos**, a parte do que falta
  fazer (perto de completar a semana) fica **abaixo da
  lista de hábitos**, depois as explicações detalhadas como
  já estavam; o início da detalhada diz que ao criar um
  hábito a pessoa determina a **periodicidade** — todo dia,
  tantas vezes na semana ou dias específicos da semana —
  "como por exemplo", e aí vêm os exemplos que já estavam
  lá. Em **Metas** não há quadrinho "Como funciona"
  (decisão da mesma noite): explicação simples no topo,
  **Adicionar meta** logo depois, as metas e a detalhada
  reduzida embaixo, mantendo as cores dos prazos.
- **Topo padrão das áreas** (padrão permanente, decisão de
  19/12/2026): toda área/ferramenta abre com o mesmo topo
  (`TabHero` em `compartilhado.tsx`) — título centralizado,
  medalhão, **explicação simples de como usa, sem dado
  atual, dentro de uma moldurinha em volta do resumo, do
  mesmo tamanho em todas as áreas e na cor da área** (verde
  onde a área é verde; dourado em Ranking e Marketplace;
  decisão de 19/12/2026, à noite — sem enfeite que pareça
  calendário; Desafios dourado, Jogos roxo e o resumo do
  congelamento azulado seguem a mesma moldurinha), link
  "Ver explicação
  detalhada" e **botãozinho de tutorial no canto**, que abre o tutorial bem detalhado
  daquela área específica (conteúdo em `areas/tutoriais.tsx`;
  área nova nasce com explicação e tutorial). Onde o texto falar
  que algo é **personalizável**, a palavra é **link clicável
  direto para o cartão correspondente da Personalização**
  (decisão de 19/12/2026, à noite; `PersonalizavelLink` em
  `compartilhado.tsx` — topo e detalhada de Hábitos e página
  da chama levam ao cartão "Hábitos para fechar o dia",
  glossário e tutorial de Hábitos idem; no Simples, seção que
  não existe volta a texto comum). **Tudo que se aplica das
  adaptações do Completo vale também no Simples** (decisão de
  19/12/2026, à noite): menu reduzido (Ferramentas só com o
  essencial e o desbloqueado, Eu só Perfil e Geral, Juntos só
  Vitórias, Praça só Comunidades, menu do "+" reduzido),
  descrições no padrão novo com a moldurinha, link "Ver
  explicação detalhada" descendo para a detalhada embaixo,
  sempre recolhida ao entrar, lista simples como padrão e
  botões fininhos da Praça — **sem mexer no layout da Hoje do
  Simples**, que fica como está. Vale para as
  abas (Juntos, Comunidades, Marketplace, Ferramentas, Eu),
  as ferramentas abertas (Hábitos, Metas, Tarefas, Quadros,
  Finanças, Atividades, Foco rápido, Revisão do dia, Sua Vida
  em Semanas) e o Ranking. A Hoje mantém o cartão da chama
  como topo, com o Ver tutorial no canto. Em **Quadros**, o
  topo explica o quadro: um quadro para cada coisa da vida,
  cartões andando de etapa. Em **Tarefas**, o topo só cita a
  **matriz de Eisenhower** sem detalhar; o botão com o
  iconezinho dela abre a explicação detalhada dos quatro
  quadrantes (a matriz é de Tarefas, não de Quadros). **Metas** entra no mesmo padrão
  (19/12/2026): o topo explica logo na entrada cada prazo na
  sua cor (curto 21 dias verde, médio 90 dourado, longo 1 ano
  roxo) e a relação meta maior × hábito — a meta é onde quer
  chegar, o hábito é o passo repetido para cumpri-la, escolhido
  ou criado ligado a ela ao criar a meta, sem dado atual e
  sem quadrinho "Como funciona": depois da explicação vem o
  Adicionar meta, as metas e a detalhada reduzida embaixo. A aba de Comunidades e
  Marketplace se chama **Praça** (decisão dele em 19/12/2026,
  ícone de árvores): a entrada apresenta as duas áreas e o
  seletor troca para cada uma, com o topo falando só dela; no
  Simples, a Praça fica só com Comunidades e o Marketplace
  aparece como parte do Completo. A Praça é como ele aprovou
  (correção de 19/12/2026, desfazendo a reorganização): 1) a
  explicação do que é Comunidades e o que é Marketplace,
  junto do card para escolher entre os dois; 2) a explicação
  da área escolhida, que alterna ao trocar; 3) embaixo dessa
  explicação, os mesmos botões de troca de cima, no mesmo
  padrão e na mesma posição, para trocar ali embaixo sem
  voltar lá para cima. Os botões **Comunidades** e
  **Marketplace** são fininhos, só nome e iconezinho com
  moldura na cor da área (verde e dourado), sem descrição
  dentro do botão — a descrição fica no texto da Praça e na
  explicação da área, para o conteúdo ficar mais para cima
  (decisão de 19/12/2026, à noite). Em
  qualquer um deles, trocar mantém a posição da tela — só o
  conteúdo da área muda, sem subir para o topo.
- **Prévia rotulada:** o que ainda não é real (conexão com a
  conta Google, notificações, agenda e pagamento) está rotulado
  onde a pessoa decide, com selo "prévia do app real". Nada
  cobra, envia ou sai do aparelho nesta simulação.

Tutoriais com duas abinhas (madrugada de 20/12/2026): saiu o link Ver explicação detalhada de todas as áreas e saiu a explicação detalhada retraída no final de cada uma — o detalhe mora só no tutorial da área, com abinhas Explicação detalhada (intro, extra visual e passos) e Como usar (passo a passo detalhado de mexer: etiquetas, categorias, vincular hábito a meta, tarefa a quadro etc.). Desafios, Jogos e Chama ganharam tutorial próprio com as duas abinhas; Entender a técnica Pomodoro e Entender a matriz de Eisenhower continuam como botões chip, também com as duas abinhas.

Tutoriais reescritos com papéis separados (20/12/2026): mantidas as duas abinhas, mas Explicação detalhada só explica o porquê (o que é, para que serve, regras e pontos, sem "toque em", marcador "?") e Como usar é só passo a passo de botões na ordem de mexer (numerado, cada item começa pelo toque), nos 21 tutoriais de areas/tutoriais.tsx. Widgets/cartões da Hoje limpos na mesma leva: catálogo de 48 para 12 opções práticas em três grupos (Dia a dia, Seu ritmo, Juntos) em hoje-catalogo.ts — variações do mesmo assunto fundidas (atividades em Corrida na semana, finanças em Saldo e gasto de hoje) e o resto saiu para as áreas deles; cartão salvo fora da lista é descartado na leitura e o espaço completa com o padrão. Descrição do Juntos corrigida: no Modo Simples, onde só há Vitórias, topo e tutorial descrevem só Vitórias (compartilhar, parabéns, adicionar pessoas, filtros), sem falar de Desafios e Jogos, que só aparecem descritos no Completo, onde estão.


- **Card "Perto de completar a semana" prático** (20/12/2026,
  pedido do Maurício para ver na tela e decidir se fica): abaixo
  da lista de Hábitos, só no Completo, em módulo próprio
  (`areas/perto-de-completar-semana.tsx`). Antes só avisava o
  hábito mais perto e, com o dia já feito, não tinha ação. Agora
  lista todos os hábitos que ainda não fecharam a semana (quem dá
  para marcar hoje primeiro, do que falta menos para o que falta
  mais), com o que falta em cada um e a semana em tracinhos;
  "Fiz hoje" marca ali mesmo, tocar no hábito sobe até ele na
  lista com destaque passageiro, e quem já fez hoje mostra o selo
  "Hoje" mantendo o toque para ir até ele. Semana toda verde:
  troféu + botão "Ver" que sobe à lista. Sem fonte externa nova.

Auditoria aplicada (20/12/2026, madrugada): o Maurício aprovou os pontos 1, 2, 3, 5 e 6 da auditoria, mandou não mexer na Hoje (ponto 7) e tratou o coração de simulação (ponto 4) como não aplicável ao aplicativo real, autorizando melhorar a simulação aqui no protótipo, separada e excluída na exportação para o amigo. Entregue: (1) ENTREGA-AO-SOCIO.md atualizado para o padrão atual — tutorial em duas abinhas com papéis separados, sem link "Ver explicação detalhada" e sem detalhada no final das áreas; (2) FLUXOS.md novo, com o caminho completo de cada ação e as partes de simulação marcadas como fora da exportação; (3) Metas-Hábitos fatiado sem mudar comportamento nem conteúdo (metas-regras.ts, metas-formulario.tsx, habitos-formulario.tsx, habitos-calendario.tsx; telas em metas-habitos.tsx reexportando) — Ferramentas ficou um componente só de propósito registrado (estado local compartilhado entre sub-telas; mapa interno no areas/README.md) e a Hoje não foi tocada; (5) testes automáticos das regras críticas em tests/regras-criticas.test.ts (`bun test`): pontos e tetos, baú surpresa, congelamento, liberação progressiva, planta e baús, estado antigo; (6) GLOSSARIO.md novo (tela × código × tabela futura). Melhoria da simulação, só no protótipo e fora da exportação: cenários de teste em Eu → Geral → Simulação (areas/simulacao-cenarios.tsx) — domingo do baú surpresa, primeiro baú esperando, perto de subir de nível e ontem escapou (pergunta do congelamento) — inventariados em areas/simulacao.ts. Zip não refeito nesta leva.

Hoje separada em dois painéis (20/12/2026): o Maurício aprovou separar a Hoje e mandou refazer o Dia de hoje exatamente no padrão visual da foto aprovada — cartão da chama com círculo laranja e chama clara, nome e dias seguidos com tracinhos; logo abaixo do nome, posição do ranking sem pontos e nível do broto lado a lado, cada um clicável para a sua área (Ranking e Minha evolução; no Simples, sem ranking e sem revelar/abrir a planta); depois o tempo vivido esticado de ponta a ponta e a frase do dia menor, em itálico, por último. Hábitos de hoje com escudo verde, Check-in e anel de progresso, linhas com ícone branco no quadradinho verde escuro, nome, combinado/corrente e círculo de marcar à direita; hábito marcado fica riscado, desce para os feitos e pode ser recolhido, aberto por padrão; rodapé só com Minha constância. Tarefas de hoje com quadradinho laranja, conta das tarefas, + redondo e cartões com caixinha quadrada, prazo e etiqueta da prioridade. Dia de hoje (tela de fazer) traz chama, hábitos, tarefas e atalhos; Painel interativo abre com aberturinha simples (local das informações interativas em tempo real) e só widgets, com opção na própria tela de adicionar bloco inteiro ou pela metade e botão Personalizar — no Simples, o cartão dos baús, com selinho quando um baú espera. Sem legenda de tracinhos nem alternador de visualização no Dia de hoje; a lista minimalista continua nas áreas de Hábitos e Tarefas.

Ajuste das Tarefas de hoje (20/12/2026, à noite, substituindo a parte das tarefas do parágrafo acima): o Maurício gostou da conta de quantas feitas do dia ("2 de 5 feitas"), mas os cartões soltos não pareciam um bloco só — agora Tarefas de hoje é um bloco único como o de Hábitos, com o check redondo verde no mesmo estilo do check do hábito. As tarefas nascem na lista simples (check, iconezinho e nome) e o botãozinho de alternar voltou, logo acima da lista, para o cartão detalhado (prazo, etiqueta da prioridade e detalhes dentro do mesmo bloco); a escolha fica salva em `settings.homeTasksView`. Saiu o + do cabeçalho das tarefas e a matriz saiu do topo: no fim do bloco fica o botão "Ver a matriz", que abre Tarefas (matriz de Eisenhower), onde também se cria tarefa nova.

Painel interativo vivo e checks à direita (20/12/2026, madrugada): o Maurício achou o início do Painel simples demais — agora ele abre com aberturinha bonita e fluida ("Seu ritmo, ao vivo", selinho ao vivo, data, explicação do tempo real e três mini-resumos tocáveis: chama, hábitos e tarefas), com a grade de widgets sobreposta à borda dela, fluindo como uma peça só; são oito widgets de partida (os quatro de sempre + hábitos, metas, planta e vitórias) e quem tinha menos de oito espaços no estado salvo ganha blocos pela metade até oito, uma vez só (homeLayoutVersion 7), sem perder a ordem escolhida. Os botões Dia de hoje / Painel interativo ficaram mais finos, o do Painel bem mais discreto. Check das Tarefas de hoje foi para o lado direito, igual ao de hábitos e um pouco maior, fácil de bater o dedo, nos modos lista e cartão. Área Hábitos: modo lista e modo cardzinho, card limpo com pouca informação (ícone, nome, uma linha da semana e check à direita; calendário, meta ligada, editar e excluir em ícones discretos no rodapé; etiquetas só se houver, editáveis no formulário). Hábitos de hoje e Tarefas de hoje ganharam o botão de trocar lista/card ao lado do botão de recolher o bloco, no cantinho superior direito; Hábitos de hoje nasce na lista (padrão da foto) e o cardzinho é limpo igual ao da área, escolha salva em `settings.homeHabitsView`.

Reorganizar cards/blocos (20/12/2026, madrugada): no Painel interativo, o botão Reorganizar liga as setas em cada widget (com o número da posição) para trocar a ordem na própria tela, salvo na hora na mesma régua da Personalização (na disposição personalizada o tamanho viaja junto com o card); os blocos do Dia de hoje continuam se reorganizando pelo botão Reorganizar blocos.

Check à direita em todo o aplicativo e Hábitos de hoje sem duplicidade (20/12/2026, madrugada): o padrão visual do check de hábitos/tarefas vale em todo lugar onde se seleciona — lista minimalista (hábitos, tarefas, quadros, passos e ligados das metas), cartões de tarefa da matriz e das concluídas, passo do plano e tarefa ligada da meta — sempre o círculo verde à direita, fácil de bater o dedo. Em Hábitos de hoje saiu o "3 de 3" duplicado (texto e anel): embaixo do nome, onde estava escrito o check-in, fica a bolinha que vai preenchendo conforme o combinado é cumprido, e os botões de trocar lista/card e recolher continuam no cantinho onde estavam.

Bolinha do check-in (20/12/2026, madrugada, ajuste fino): embaixo do nome de Hábitos de hoje fica "Check-in" escrito e, na frente dele, a bolinha com a conta dentro (3/3), preenchendo conforme o combinado é cumprido; ao completar os check-ins, uma chaminha acesa aparece à direita, acima da bolinha, mostrando o check-in do dia confirmado.

Ajuste fino de Hábitos de hoje e do card (20/12/2026, madrugada, substituindo a bolinha com a conta dentro e a chaminha acima dela): o topo de Hábitos de hoje segue o estilo de Tarefas de hoje — quadradinho verde preenchido maior e proporcional, título maior, sem sobrepor os botões do canto. Embaixo do nome, "Check-in" escrito e a bolinha na frente; a conta ("1 de 3", "2 de 3", "3 de 3") fica fora, embaixo da bolinha, e ao fechar o combinado o foguinho acende dentro dela, confirmando o check-in. Saiu a frase de conclusão/parabéns do rodapé do bloco; o bônus continua no topo. O cardzinho de hábito (Hoje e área Hábitos) ganhou um pouquinho mais de informação sem perder a limpeza: a corrente em tracinhos com a leitura dela, além do nome e da semana, e etiquetas quando houver. Os botões Dia de hoje / Painel interativo ficaram mais finos ainda, o do Painel bem mais discreto.

Regra permanente (20/12/2026): toda alteração aplicável reflete também no Modo Simples — topo e bolinha de Hábitos de hoje, cardzinho com a corrente, checks à direita, troca lista/card e botões finos valem nos dois modos; só fica fora do Simples o que já era do Completo (etiquetas, ranking, widgets do Painel, reorganizar widgets).

Bolinha fora (20/12/2026, madrugada, substituindo a bolinha do check-in): em Hábitos de hoje, embaixo do nome fica "Check-in · 1 de 3 feitos" (2 de 3, 3 de 3), igual à conta de Tarefas de hoje, com um tracinho menor que vai preenchendo conforme o combinado é cumprido; ao fechar, o foguinho acende no fim do tracinho, confirmando o check-in, sem frase de conclusão. Vale também no Modo Simples.

Tracinhos do check-in (20/12/2026, madrugada, substituindo o tracinho contínuo): o topo de Hábitos de hoje fica alinhado igual ao de Tarefas de hoje, com o ícone no mesmo tamanho proporcional; embaixo da conta ("1 de 3 feitos") vão tracinhos separados e menores, um para cada check do combinado — cada hábito feito acende um tracinho, sem percentual contínuo — e o foguinho acende no fim deles ao fechar. Vale também no Modo Simples.

Lista de hábitos fininha (20/12/2026, madrugada): no modo lista, Hábitos de hoje e a área Hábitos mostram só o nome do hábito e o check à direita — sem ícone, sem linha da semana e sem etiqueta; no hábito feito da Hoje, o Compartilhar continua. As informações (semana, corrente em tracinhos, etiquetas) moram no modo card. Vale também no Modo Simples.

Iconezinho na lista (20/12/2026, madrugada, ajuste da lista fininha): o modo lista de hábitos mostra só o nome com um iconezinho pequeno na frente e o check à direita — sem etiqueta nem outras informações; o Compartilhar do hábito feito continua na Hoje. Vale também no Modo Simples.

Check menor e bônus na sequência (20/12/2026, madrugada): o botão visual de check de hábitos e tarefas ficou menor em todo o aplicativo (Hoje, área Hábitos, Tarefas/matriz, Quadros e ligados das metas), sempre à direita, com a linha/cartão inteiro tocável. Em Hábitos de hoje, o bônus aparece depois do foguinho, na sequência dos tracinhos, e não na linha da conta. Vale também no Modo Simples.

Adicionar tarefa na Hoje (20/12/2026, madrugada): embaixo das Tarefas de hoje, antes de Ver a matriz, fica o botãozinho Adicionar tarefa, que abre Tarefas já no formulário de Nova tarefa. Vale também no Modo Simples.

Painel sem mini-resumos (20/12/2026, madrugada): saíram as três primeiras informações da abertura do Painel interativo (chama, hábitos e tarefas); fica a aberturinha com título e explicação fluindo organicamente direto para a grade de widgets sobreposta à borda dela. No Simples, a explicação flui para o cartão dos baús.

Cor do check (20/12/2026, madrugada): check de hábito verde e check de tarefa laranja em todo o aplicativo — Hoje, área Hábitos, matriz e concluídas de Tarefas, cartões dos Quadros e tarefas ligadas às metas — sempre à direita e menor, com a linha/cartão inteiro tocável. Vale também no Modo Simples.

Dia de hoje selecionado (20/12/2026, madrugada): o botão Dia de hoje, quando selecionado, fica em verde suave degradê transparente, com bordinha mais escura e dentro clarinho, no mesmo estilo do Painel interativo selecionado. Vale também no Modo Simples.

Simples sem Painel (20/12/2026, madrugada, substituindo o desenho do Painel com baús no Simples e a parte do Simples dos parágrafos acima): no modo grátis/Simples não tem widgets nem Painel interativo — sem alternador Dia/Painel, a tela inicial é o Dia de hoje (chama, hábitos, tarefas e atalhos) e a parte dos baús fica na tela inicial, abaixo dos atalhos. Os widgets e a escolha salva continuam guardados e voltam no Completo, onde o Painel segue com a aberturinha e a grade de widgets. Textos de modo, ajuda, tutorial e assistente acompanham.

Perto de completar a semana no Painel (20/12/2026, madrugada): o card saiu de baixo da lista da área Hábitos e foi para o Painel interativo da Hoje (Completo), antes dos widgets, subindo sobre a borda da aberturinha; "Fiz hoje" continua marcando ali mesmo e tocar num hábito (ou em Ver, na semana completa) abre a área Hábitos. No Simples ele não aparece, porque não tem Painel.

Desativar a competição no topo do Ranking (20/12/2026, madrugada): o ranking vem ligado por padrão (`settings.competition: true`) e, logo ao entrar no Ranking, em cima — depois da explicação da área e antes das seções Grupo/Amigos/Passe — fica o cartão da competição com a observação de que, se a pessoa preferir não competir, pode desativar ali e usar o resto do aplicativo no seu ritmo (planta, passe e selos continuam), com confirmação em seguida; desligada, o mesmo cartão mostra Participar para voltar. Saiu o botão de sair que ficava no fim da aba Grupo. Com a competição desativada, a posição some do card da chama na tela inicial e fica só o broto, ocupando a largura toda; o mesmo ajuste continua em Eu → Configurações (Participar do ranking). Não se aplica ao Simples, que já não tem ranking.

Tracinhos da chama fora (20/12/2026, madrugada, substituindo os tracinhos do cartão da chama descritos acima): saíram os 28 tracinhos embaixo dos dias seguidos no card da chama da tela inicial — confusos e pouco visíveis; fica só o nome da chama e a conta de dias seguidos. Vale também no Modo Simples.

Chama em destaque (20/12/2026, madrugada): sem os tracinhos, a chama do card inicial ganhou destaque — círculo maior, chama maior dentro dele, brilho laranja mais forte e o número de dias seguidos maior. Vale também no Modo Simples.

Perto de completar com percentual que falta por hábito (20/12/2026, madrugada): no card do Painel interativo, em cima continua o percentual total da semana (todas as marcações combinadas de todos os hábitos, com a barra da semana); em cada hábito saíram os tracinhos e o percentual feito — agora cada um mostra o percentual que falta daquele hábito para completar a semana dele ("Falta 40%"), com barra contínua do quanto já foi e a conta "3 de 5 · faltam 2 vezes". O card ficou diferente do Dia de hoje e interativo: grade de mini-cards tocáveis (não repete a lista com check) e, ao tocar num hábito, detalhe embaixo com a semana dele numa barra só (já feito / marcando hoje / ainda falta), a conta do que muda marcando hoje ("falta cai de 67% para 33%", ou fecha em 0%), botão "Fiz hoje" ali mesmo e atalho para a área Hábitos. Só no Completo, porque o Simples não tem Painel.

Revisão geral da rolagem (20/12/2026, madrugada): clicar não sobe ao topo — a tela fica onde a pessoa clicou, inclusive ao escolher uma meta. Módulo próprio `areas/rolagem.ts` guarda a posição de tudo que está rolado no toque e repõe a mesma posição depois da troca (repetindo nos quadros seguintes, porque o conteúdo novo muda de altura). Aplicado onde ainda pulava: escolher uma meta em Metas (abre a página dela na mesma posição e voltar cai no mesmo lugar da lista; excluir também volta para lá), trocar de parte no Juntos (Vitórias/Desafios/Jogos, que antes forçava o topo no App e no botão), abrir/voltar de comunidade e de tópico na Praça; Comunidades × Marketplace, que já mantinha a posição, passou a usar o mesmo módulo. Escolher a meta ligada no formulário de hábito já não rolava e continua assim. Só navegação para outra tela continua abrindo do topo (trocar de aba, abrir uma ferramenta, botão Eu e opções do "+"), e revelar um formulário que nasceu longe do botão continua levando até ele, senão ele nasce invisível. Se o conteúdo novo for mais curto que a posição guardada, a rolagem para no fim dele, nunca no topo.

Ritual diário sem check e vínculo meta × hábito (20/12/2026, madrugada): o ritual diário da meta ficou em azul, sem texto repetido — saiu a frase que a tela acrescentava repetindo a intro gerada (e a intro nova do servidor não fala mais de check) — com aviso único "Aqui não marca check. O ritual é o roteiro para repetir a cada dia; o check é do hábito ligado, marcado na Hoje ou em Hábitos"; as partes do ritual são linhas numeradas azuis, sem caixa de marcar, sem percentual de passos no topo da página nem no cartão da lista (lá vira a linha azul "Ritual diário · o check é do hábito ligado"). Ao criar meta, o vínculo com hábito é explicado em caixa azul: meta é onde quer chegar, hábito é o gesto marcado com check no dia, podem ter o mesmo nome (ex.: meta e hábito "Parar de fumar") e dá para ligar hábitos secundários dos gatilhos (ex.: "Café sem cigarro", "Evitar álcool"); se nenhum hábito for ligado, ao criar a meta nasce o hábito com o nome dela, 7x por semana, já ligado (dá para desligar essa criação no formulário). Na página de meta sem hábito ligado, caixa azul oferece criar esse hábito de mesmo nome ali mesmo. Tutorial de Metas acompanha.

Perto de completar em quadradinhos 2 por 2 e lista (20/12/2026, madrugada): os quadradinhos ficam sempre 2 por linha, mesmo com número ímpar de hábitos (o último não estica) e mesmo com um só; botãozinho de troca logo acima da grade oferece a opção lista, um hábito por linha, também com o percentual que falta de cada um à direita, barra contínua e a conta da semana — tocar continua abrindo o detalhe interativo embaixo nos dois modos. A escolha fica salva em `settings.areaViews["perto-de-completar"]` (padrão quadradinhos), sem rolar a tela ao trocar.

## "Tutorial" vira "Saiba mais" em todo o aplicativo (20/12/2026)

Pedido do Maurício: trocar Tutorial por Saiba mais em todo o aplicativo.
Vale para tudo que a pessoa lê ou ouve: botãozinho do canto de cada área,
títulos das janelas ("Saiba mais: Metas"), botão do cartão da chama e do Eu
(antes "Ver tutorial"), passeio de primeiro acesso (Saiba mais simples/
avançado, Pular Saiba mais), perguntas frequentes, textos que citam o
botãozinho e rótulos de acessibilidade. Nomes internos de código
(arquivos tutorial.tsx/tutoriais.tsx, campo tutorialSeen) ficam como estão:
não aparecem para a pessoa e trocá-los quebraria estado salvo.

## Personalizar cartão inicial só na Personalização (20/12/2026)

Pedido do Maurício: personalizar o cartão inicial só na Personalização, com
ativar/desativar, sem escrito "Personalizar" na tela inicial. Saiu da Hoje:
botão Personalizar do Painel interativo, links Personalizar dos atalhos,
reorganizar widgets e adicionar bloco na própria tela. Na Personalização,
"Cartões da tela inicial" ganhou "Ativar ou desativar cartões": interruptor
por cartão; desligar tira o espaço junto, ligar volta no fim pela metade,
pelo menos um sempre ligado; mexer vira disposição personalizada. Ordem,
tamanho e troca de cartão continuam nos espaços da mesma seção.

## Painel sem repetição e sem card esticado (20/12/2026)

Pedido do Maurício: tirar o repetido "Ler 10 páginas" e o card esticado do
Painel; padrão bloquinho metade/metade, 2 por 2. O detalhe do Perto de
completar não repete mais o nome nem o "Falta X%" do quadradinho tocado —
começa direto em "Marcou X de Y na semana", barra e conta. Widgets do
Painel são sempre bloquinhos metade/metade: espaço salvo como inteiro volta
como metade na leitura, a disposição "Um em destaque" virou "Cinco cartões"
e a Personalização não oferece mais tamanho inteiro.

## Perto de completar sem parte de baixo (20/12/2026)

Pedido do Maurício: tirar a parte de baixo que repete ao clicar; cada
bloquinho com progresso e check para marcar se não feito, check se feito.
Saiu o detalhe interativo abaixo da grade; cada bloquinho (e cada linha da
lista) traz nome, "Falta X%", barra de progresso, conta da semana e o
check: vazio "Fiz hoje" para marcar, verde "Hoje feito" se já fez.

## Financeiro no Painel interativo (20/12/2026)

Pedido do Maurício: Painel interativo financeiro com entrou, gastou e
percentual; widgets mais aprimorados, central interativa. O widget de
finanças virou "Financeiro · mês": entrou (verde), gastou (vermelho),
barra e "gastou X% do que entrou" no mês corrente (mesma régua das
Finanças, financeTotals), respeitando valores ocultos; tocar abre
Finanças. Catálogo renomeado para "Financeiro do mês".

## Painéis: minimizar, reordenar, nome e semana fixa (20/12/2026)

Pedidos do Maurício: quadradinhos viram painéiszinhos interativos, com
minimizar e reordenar; percentual da semana fixo em cima; chamar de
Painéis em todo o aplicativo onde aplicável. Cada painel do Painel
interativo tem botão de minimizar (vira barrinha com o nome, salvo em
settings.homeCardsMinimized; tocar abre de novo) e o botão Reordenar liga
setas em cada painel para trocar de lugar, salvo na hora. Ativar/desativar
continua só na Personalização, agora "Painéis da tela inicial". O
percentual total da semana virou barra fixa grudada no topo ao rolar o
Painel, sem repetir o número grande dentro do card. "Widgets" saiu dos
textos visíveis (título, contagem, Saiba mais, ajuda, assistente,
Personalização); nomes internos de código ficam.

## Painéis minimizados por padrão (20/12/2026)

Pedidos do Maurício: painéis prontos dos antigos widgets, personalizar
desativar, padrão todos minimizados com informação importante, expandir
completo, ordenar; primeiro o percentual fixo no topo sem minimizar, o
resto minimizado. A barra da semana fica fixa no topo, sem botão de
minimizar. Todos os painéis nascem minimizados numa barrinha de largura
inteira com ícone, nome e a informação importante (financeiro com
entrou/gastou/percentual, hábitos x de y, prazo fatal mais perto etc.);
tocar expande o painel completo em bloquinho metade/metade, com botão de
minimizar de volta; expandidos ficam salvos em settings.homeCardsExpanded.
Ordenar pelas setas do Reordenar; desativar só na Personalização.

## Saiba mais: ordem e completo por área (20/12/2026)

Pedido do Maurício: Saiba mais começa pela rede social de incentivo;
check-in de 3 hábitos padrão, mínimo 2 e sem máximo, chama não apaga para
quem fecha o combinado; broto/evolução não retroage; ranking não
obrigatório; apanhado rápido das áreas; opção de completo por área
escolhida, passo a passo detalhado. Os dois passeios (Completo e Simples)
ganharam esses passos logo depois do primeiro. No fim, além do avançado,
dá para escolher uma área (Hoje e Painel, Hábitos e chama, Metas, Tarefas
e Quadros, Juntos, Praça, Ferramentas e Finanças, Ranking e planta, Eu e
Personalização) e ver o completo dela em passos numerados. O teto de 100
do combinado saiu do seletor e da leitura: mínimo 2, sem máximo.

## Saiba mais por área × tutorial inicial (20/12/2026)

Refino do Maurício: Saiba mais substitui Tutorial por área; o tutorial
inicial é separado, não misturar. Botãozinho de cada área e títulos das
janelas seguem "Saiba mais" / "Saiba mais: área". O passeio de primeiro
acesso volta a se chamar tutorial inicial (botão Tutorial no cartão da
chama, Tutorial inicial no Eu e na Personalização, tutorial simples/
avançado dentro dele). No fim do tutorial, escolher uma área abre o Saiba
mais completo daquela área, nomeado como tal.

## Fontes Hábitos × Tarefas (20/12/2026)

Pedido do Maurício: padronizar as fontes de Hábitos/Tarefas no tamanho de
Tarefas. Na Hoje, o título "Hábitos de hoje" desce de text-xl para
text-lg e o "Check-in" do apoio de text-base para text-sm, iguais ao
cabeçalho de Tarefas de hoje; os itens dos dois blocos já eram text-base
semibold nos dois modos (lista e cartão), então ficam como estão.

## Painéis detalhados, cumprimento movível e menu em camadas (20/12/2026)

Pedidos do Maurício nesta leva: os Painéis estavam simplesinhos —
minimizado mostra a informação importante e tocar abre o detalhe
completo de cada um (números, barras, lista curta e ação ali
mesmo), em `areas/paineis-detalhados.tsx`. O percentual solto
"Semana %" no topo confundia: o painel ganhou nome —
**Cumprimento de hábitos** —, saiu de cima da explicação, a
explicação do Painel interativo virou genérica e separada, e ele
virou painel como os outros: primeiro de partida, expandido,
movível pelo Reordenar direto no Painel, minimizável e
desligável na Personalização (migração única homeLayoutVersion
8, sem sumir painel de ninguém; testes em
`tests/regras-criticas.test.ts`). Reordenar também na
Personalização, com setinhas Subir/Descer além de arrastar pela
alça. No fim do Painel interativo, **Personalizar painéis** leva
direto à seção Painéis da tela inicial da Personalização
(ativar/desativar e reordenar) — exceção pedida à regra de não
escrever Personalizar na tela inicial, só neste fim de tela.
Botões Dia de hoje/Painel interativo mais finos, com menos
espaço em cima e embaixo. Frase curta saiu do compartilhar
conquista (Vitórias): fica só a foto opcional; frases já
publicadas continuam aparecendo. Menu inferior novo, mais
sofisticado e fluido, com camadas 3D (placas deslocadas, brilho,
aba ativa levantada), mesma ordem das abas; o padrão clássico
anterior é recuperável na Personalização → Do seu jeito → Menu
inferior (`settings.bottomMenuStyle`: "camadas" | "classico").

- **Ajuste na mesma leva (20/12/2026, pedidos seguintes):** na
  Personalização, Painéis ficou só ligar/desligar o painel inteiro e
  ordenar (aparecendo com posição/setinhas/alça e desligados com
  interruptor) — saiu quantidade de blocos, disposição e preencher
  espaço. O primeiro painel é separado como os outros e minimizar
  fecha só ele, sem fechar os demais.
- **Ajuste seguinte (20/12/2026):** de partida só o primeiro painel
  abre maximizado e os seguintes minimizados (migração v9, uma vez);
  na Personalização cada painel ativo tem "Começa Expandido/Retraído"
  (a mesma escolha que minimizar/expandir no Painel atualiza), além
  de ativar/desativar e ordenar. No Painel, o cabeçalho com
  Reordenar fica em cima, separado, sem cartão-mãe conectando os
  painéis — cada um é um cartão separado e minimizar fecha só ele.
- **Junção de painéis repetidos (20/12/2026, só esses dois pares):**
  Semana + Perto de completar moram juntos no Cumprimento de
  hábitos (percentual explicado, marcações e pontos da semana na
  mesma linha); Constância + Chama viraram o painel "Constância e
  chama" (dias seguidos/nome da chama, check-in de hoje,
  congelamentos, constância da semana hábito a hábito com check
  ali mesmo, botão para Minha constância), disponível para ligar
  na Personalização. Revisão da leva: os 14 painéis do catálogo
  têm detalhe completo com ação ali mesmo quando faz sentido e
  botão para a área; primeiro expandido e resto retraído de
  partida, mudável na Personalização.
- **Regra final da leva (20/12/2026):** sem botão de retrair tudo
  acima do Reordenar (o bloco dos Painéis não recolhe; cada painel
  minimiza só ele) e todos os painéis começam retraídos em regra
  (migração v10, uma vez) — a Personalização muda, painel a painel,
  quem começa expandido.
- **Menu inferior reto (20/12/2026, ajuste final):** o visual novo
  deixou as camadas inclinadas — barra reta sofisticada em vidro
  degradê, "+" na mesma linha no meio sem sobressair, mantendo o
  degradê laranja dele com efeito 3D no botãozinho (brilho, sombra
  e aperta ao tocar); aba ativa em verde sem levantar. O clássico
  anterior, com a cúpula, continua recuperável na Personalização.
- **Clique não rola a tela (20/12/2026):** desativar painel na
  Personalização rolava a tela — todo ajuste da Personalização
  agora guarda e repõe a posição da rolagem (areas/rolagem.ts),
  e o mesmo vale para expandir/minimizar/reordenar painéis e
  recolher blocos na Hoje. Pente-fino: os scrollIntoView que
  restam são revelar formulário recém-aberto e abrir seção
  pedida (navegação), e os scrollTo(0) são troca de aba/área.
- **Painéis enxutos (20/12/2026):** saiu o painel Comunidades do
  catálogo (a área continua na Praça); Tarefas + Matriz juntos no
  painel "Tarefas e matriz", com a matriz de prioridades em grade
  2×2, contagem por quadrante e concluir ali mesmo. Os demais
  painéis seguem detalhados e interativos, com a informação
  importante na barrinha retraída.
- **Prazo fatal junto de Tarefas (20/12/2026):** o painel Prazo
  fatal saiu do catálogo e mora dentro de "Tarefas e matriz", com
  seção vermelha destacada (vencidos/hoje primeiro, concluir ali
  mesmo), selo "prazo fatal" nas linhas e o fatal mais perto em
  destaque na barrinha retraída. Mesma lógica de otimizar sem ele
  precisar pedir: informação importante destacada onde a pessoa
  já está olhando, sem painel repetindo assunto.
- **Percentual em primeiro + junções (20/12/2026):** o painel
  Cumprimento de hábitos (percentual que falta de cada hábito) é
  o melhor painel: fica em primeiro (migração v11, uma vez) e não
  se mexe nele. Metas + Hábitos viraram "Metas e hábitos"
  (percentual das metas + hábitos de hoje para marcar, com
  percentual do combinado); Atividades + Semana viraram
  "Atividades e semana", com gráfico visual de barras por dia e o
  percentual de cada dia no total da semana.
- **Chama, constância e planta num cartão só (20/12/2026):** o
  painel Minha planta saiu do catálogo e mora dentro de "Chama,
  constância e planta" (nível, pontos, percentual do caminho e
  pontos que faltam). Ao lado do Reordenar, botãozinho
  "Minimizar todos" recolhe todos os painéis de uma vez, sem
  rolar a tela.
- **"+" central robusto (20/12/2026):** botão bem no meio,
  centralizado e alinhado na linha, maior e mais robusto que os
  outros (degradê mantido, efeito 3D), com espaço reservado no
  centro e Juntos/Praça aproximados dele.
- **Espaço no meio do menu (20/12/2026):** Juntos aproximado do
  Hoje e Praça aproximada das Ferramentas, abrindo espaço no
  centro para o "+" maior e mais robusto, bem centralizado.
- **Painel Metas só metas (20/12/2026):** volta a ser só o
  percentual das metas (prazos, próximo passo); hábitos saem
  dele porque já moram no Cumprimento de hábitos.
- **Gráfico da Revisão + moldura do "+" (20/12/2026):** painel
  Revisão do dia ganha gráfico de linhas dos últimos 7 dias com
  humor, energia e planejado variando; "+" ganha moldurinha na
  cor da base por trás, impressão de botão levantado no centro.
- **Painel Chama/Constância/Planta removido (20/12/2026):** já
  existe em Conquistas; sai do catálogo de Painéis (quem tinha
  salvo perde o painel na leitura, sem tocar nos outros).
- **Assistente movível nas Ferramentas (20/12/2026):** deixa de
  ser fixo no topo; entra na ordem salva como qualquer
  ferramenta (nasce primeiro sem ordem salva).
- **Compartilhar vitória edita antes (20/12/2026):** botão de
  compartilhar (hábito, cartão, atividade) não publica direto;
  abre o editar do Juntos já preenchido, com opção de foto.
- **Painéis Foco rápido e Vitórias removidos (20/12/2026):**
  confundiam; Foco e Vitórias seguem nas áreas deles.
- **Painel Semana em números (20/12/2026):** check-ins (dias
  seguidos + hoje), hábitos da semana em percentual, tarefas
  concluídas/abertas e gráfico de barras dos últimos 7 dias
  (atividades + revisão por dia, fontes reais do estado).
- **Combinado da chama (20/12/2026):** padrão 3 hábitos,
  personalizável com link, mínimo 2, sem falar em máximo;
  acima de 3 na Personalização pede certeza (3 já é bastante,
  subir dificulta manter a chama).
- **Planta mais bonita (20/12/2026):** halo de vida crescendo
  com o nível, copa e folhas com degradê/brilho/orvalho e
  sombra no chão — mesmo capricho visual das chamas.
- **Financeiro: categoria que mais pesou (20/12/2026):** ajuste
  aprovado pelo Maurício — além de entrou, gastou e percentual,
  o painel Financeiro mostra a categoria que mais pesou no mês
  (valor e % dos gastos) já na barrinha minimizada e destacada
  no detalhe expandido, na mesma régua das Finanças
  (monthCategorySpending); valores ocultos escondem também a
  categoria na barrinha.
- **Auditoria completa (20/12/2026):** fonte/tamanho
  padronizados no aplicativo inteiro (Juntos, Ferramentas e
  Praça conferidos área por área; papéis de título fixos na
  escala única do theme.css, nenhum tamanho avulso); FLUXOS.md
  atualizado fluxo a fluxo (combinado mínimo 2 sem máximo com
  aviso acima de 3, compartilhar vitória edita antes, Praça
  sem subir ao topo, Financeiro com a categoria que mais
  pesou, Saiba mais × tutorial inicial, Assistente movível,
  Painéis/menu/fonte/rolagem); código e backend auditados sem
  linha abreviada escondendo comportamento, sem botão sem
  ação, sem link morto e sem conexão quebrada fingindo
  funcionar (contratos em conexoes.ts); módulos fatiados sem
  mudar comportamento (comunidades-formulario.tsx,
  ferramentas-ordem.ts testado); mapa de exportação conferido
  campo a campo para banco/servidor externo (teste automático
  de cobertura em tests/regras-criticas.test.ts); clicar não
  sobe ao topo conferido nas trocas dentro da mesma tela
  (rolagem.ts), só aba/ferramenta nova abre do topo.
- **Sua Vida em Semanas: respiração (20/12/2026):** saiu a
  explicação longa embaixo do quadro; depois dele, reflexão
  curta e respiração guiada de 1 minuto em módulo próprio
  (areas/respiracao.tsx): inspira 4, segura 4, expira devagar
  6, gráfico bonito da onda com ponto andando, orbe
  expandindo no ritmo e afirmação positiva trocando a cada
  ciclo; sem dado gravado e respeitando menos movimento.
- **Painel Desafios removido (20/12/2026):** sai do catálogo
  de Painéis (quem tinha salvo perde na leitura, sem tocar
  nos outros); Desafios continua no Juntos. Padrão passa a
  7 painéis.
- **Atividades+Semana juntos; matriz mantida (20/12/2026):**
  Semana em números sai como painel próprio e mora dentro de
  Atividades e semana (check-ins, tarefas, revisões e gráfico
  dos últimos 7 dias); o percentual do Perto de completar
  fica sozinho no Cumprimento de hábitos, sem misturar. A
  representação da matriz 2×2 continua no card
  Tarefas+Matriz, sem tirar. Padrão passa a 6 painéis.
- **Desafios personalizáveis + Verdadeiro ou Mito (20/12/2026):**
  ao criar desafio, etapa "Do seu jeito" com meta total
  escolhida (na corrida, distância total do período),
  regularidade (1x na semana a todo dia, ou no seu ritmo) e
  quanto de cada vez (distância de cada corrida etc.); o plano
  calcula a meta total (regras puras testadas em
  desafios-regras.ts). No combinado de cada um, a regularidade
  da semana também é escolha da pessoa. Jogos ganha o segundo
  jogo, Verdadeiro ou Mito (areas/verdadeiro-ou-mito.tsx):
  24 cartas de saúde/treino/hábitos com explicação, arrastar
  para responder (botões de apoio), aprender depois de cada
  carta, revisão do que escapou, sozinho ou com amigo no mesmo
  baralho; partidas em `truthMythGames`, mapeadas para
  `truth_myth_games`/`truth_myth_cards` no banco externo.
  Testes: 54 pass.
- **Painel Sua vida em semanas (20/12/2026):** sétimo painel do
  Painel interativo (padrão passa a 7; quem tinha os seis
  salvos ganha o novo na leitura): barrinha com semanas
  vividas, restantes e percentual; expandido com os três
  números, barra do percentual, botão "Ver o quadro completo"
  e botão "Respiração guiada de 1 minuto" (abre a tela da vida
  já na respiração, âncora `respiracao-guiada`). Mesma régua do
  quadro (`lifeSquaresStats`); sem idade colocada, convida a
  colocar. Testes: 55 pass. Correção (20/12/2026, "não está
  aparecendo no painel"): a leitura só completava espaços
  vagos, então quem tinha disposição cheia salva (seis/
  personalizada) nunca via o painel — migração v13 em
  `parseState` acrescenta o painel no fim com um espaço a
  mais, uma vez só, preservando ordem e painéis; desligar
  depois fica desligado. Padrão do catálogo e estado de
  partida limpos dos painéis que já saíram do catálogo.
  Testes: 60 pass.
- **Cumprimento: já cumpridos destacados (20/12/2026):** os
  hábitos que já fecharam a semana saem da linha apagada e
  ficam no final do painel, em bloquinhos verdes com check
  "Fechou" — a corrida no mesmo destaque, sem ficar xoxa.
  Correção da sonda: nome da categoria que mais pesou não
  encolhe mais atrás do selo no painel Financeiro.
- **Áreas pagas bloqueadas no Simples + salvamento (20/12/2026):**
  no Modo Simples toda área só do Completo aparece bloqueada —
  ícone clarinho, cadeadinho, escrito "Bloqueado · somente
  versão paga", não clicável (`AreaPagaBloqueada`/
  `TextoBloqueado` em `areas/compartilhado.tsx`): Praça
  (Marketplace), Juntos (Desafios, Jogos), Ferramentas
  (Assistente pessoal, Quadros, Foco rápido), Hoje (Ranking,
  Painel interativo, atalhos pagos), Eu (Conquistas,
  Personalização) e busca (resultado bloqueado; Enter cai no
  primeiro resultado aberto; "Perguntar ao assistente" também
  bloqueado). Atividades/Revisão/Sua Vida em Semanas são
  brindes de baú, não áreas pagas. Salvamento agrupado (um por
  vez, só o estado mais novo pendente), até 4 tentativas
  automáticas com espera crescente, faixa vermelha só após
  falhar de verdade com "Tentar salvar agora"/"Fechar aviso";
  pacote acima de 18 milhões de caracteres encolhe tirando as
  maiores fotos `data:image` do envio; teto de `saveSimulationState` em
  20 milhões de caracteres.
- **Desafios só atividade + Jogos tela de escolha
  (20/12/2026):** criar desafio escolhe só a atividade —
  correr, ciclismo, caminhada, natação, treino e força,
  movimento qualquer — ou criar uma nova
  (`CHALLENGE_ACTIVITY_METRICS`, flag `activity` nas métricas;
  foco/tarefas/incentivos/revisões/elogios/pontos só medem
  desafios antigos). Cartão da atividade sem distância fixa,
  nome do desafio opcional (vazio = "tempo de atividade"),
  meta sugerida só na etapa Do seu jeito. Novas métricas
  `ciclismo`/`caminhada` (distância registrada) e
  `natacao`/`treino` (tempo registrado) em `questMetricValue`.
  Jogos abre na tela de escolha Quiz × Verdadeiro ou Mito
  (`gameTab: null` de partida, "Trocar de jogo" volta).
  Verdadeiro ou Mito mostra o número real de cartas
  (`truthMythRoundSize`: 10 misturado, 8 por categoria).
  Testes: 58 pass, 195 expect(); typecheck cliente/servidor
  limpos.
- **Cumprimento fixo + já cumpridos organizados
  (20/12/2026, depois):** o painel Cumprimento de hábitos é
  fixo em primeiro, não movível (sem setas no Reordenar nem
  arrastar/setas na Personalização; nenhum painel passa por
  cima dele), e é o único que começa expandido detalhado no
  padrão — os outros começam retraídos. A Personalização muda
  o "começa expandido/retraído" de cada um (inclusive o dele)
  e desativa painel; religado, o Cumprimento volta em
  primeiro, expandido. Migração v14 na leitura do estado
  (`homeLayoutVersion` 14): Cumprimento ativo volta para a
  frente e só ele expandido, uma vez só; desligado continua
  desligado. Embaixo dele, "Já cumpridos na semana" virou
  linhas verdes organizadas nos dois modos (lista e cartão):
  nome em cima, conta ("3 de 3 · semana completa") logo
  abaixo numa linha só, barrinha cheia de 100% concluída
  embaixo da conta, selo "Fechou" à direita do nome —
  sem quebrar o texto (no modo lista o nome estava espremido
  letra por letra). Testes: 62 pass, 206 expect().

- **Tarefas concluídas em página própria (20/12/2026, depois):**
  a tela de Tarefas não lista mais as concluídas (mil itens
  empurrariam a matriz); embaixo da matriz fica só o link
  "Clique aqui para ver as tarefas concluídas (N)", que abre a
  página `tarefas-concluidas` (ToolView novo, nos dois modos;
  área/quadro só no Completo), com filtro por mês (doneDate;
  antiga sem data em "Sem data registrada"), etiqueta,
  classificação da matriz e área, contagem em cada chip,
  limpar filtros, reabrir ao tocar e excluir com confirmação,
  na mesma forma de ver (lista/cartão) escolhida em Tarefas.
  Abre no mês corrente quando há concluída nele. Módulo novo
  `areas/tarefas-concluidas.tsx` + regras puras testadas em
  `areas/tarefas-concluidas-regras.ts`. Na Hoje, as feitas de
  hoje seguem no bloco do dia, como estavam.

- **Afiliados achável em três lugares (20/12/2026, depois):**
  o programa não tinha entrada visível no Eu (só cartão do fim
  da Hoje e busca) e o Maurício não achava. Agora: cartão
  permanente no Eu → Geral, logo depois do plano (clicável no
  Completo, bloqueado com cadeadinho no Simples, sem sumir);
  Afiliados também como ferramenta em Ferramentas (nas três
  formas de ver, organizável como as outras; no Simples entra
  na seção bloqueada da versão paga; o voltar cai em
  Ferramentas); e opção de atalho na Personalização (catálogo
  de atalhos da Hoje, acesso só Completo), **sem ser atalho
  padrão** — fora dos quatro de partida e dos seis rápidos,
  por último no catálogo para não passar na frente do "Mais
  atalhos". Busca e assistente dizem Eu (Geral) e Ferramentas.

- **Assistente em blocos (20/12/2026, depois):** respostas do
  Assistente pessoal interativas, em blocos coloridos por
  assunto (urgente vermelho primeiro, atenção âmbar, hábitos
  verde, finanças dourado, meta roxo), manchete curta sem
  textão e botões tocáveis dentro do bloco — responder a frase
  que o motor entende ou abrir a área certa da resposta (link
  com destino, nunca genérico; só a última resposta aceita
  toque). Pergunta de dados (tarefas, finanças, resumo do dia
  e da semana, cobrança, "como performar melhor hoje?") responde
  na hora dos dados em blocos, sem IA; conversa livre continua
  com a IA, instruída a responder em até 4 linhas-bloco com
  urgente na primeira, e a tela pinta qualquer texto longo em
  blocos. Notificação percebe o acúmulo ("ficando coisa pra
  trás": vencidas + urgentes + hábitos pendentes, a partir das
  15h, uma vez por dia, sem culpa) e o fim do dia sem correr
  com o hábito em risco (a partir das 18h: pergunta, oferece
  corrida leve e "já corri" marca aqui). Lançar por voz/texto
  entende entrada e saída ("entrada 500 de um cliente",
  "saída 50 no mercado"), além de gastei/recebi, com confirmação
  antes de lançar dinheiro. Performar melhor: urgente primeiro,
  hábito mais fraco da semana, foco/energia e um próximo passo.
  Testes: 74 pass.
- Praça (20/12/2026): ícone em círculo igual ao dos cabeçalhos
  de Comunidades e Marketplace (TabHero h-14 rounded-full);
  botões Comunidades/Marketplace um pouco menores (text-xs,
  ícone 13, toque de 44px mantido), ordem e cores intactas.
  Sem selo "Em breve" no aplicativo: Marketplace, Afiliados e
  qualquer área paga no Simples mostram só o bloqueado uniforme
  ("Bloqueado · somente versão paga", cadeadinho, sem clique);
  no Completo abrem sem selo de espera. A palavra "prévia"
  continua onde a simulação precisa ser honesta (compra/venda e
  ganho de verdade ainda não acontecem), e o "em breve" do
  congelamento entre amigos fica como regra futura declarada.

## Auditoria completa aprovada e Foco do dia (20/12/2026)

Leva final aprovada pelo Maurício ("faça tudo"): rolagem
unificada ancorada no botão clicado (voltar de ferramenta
repõe posição), acesso centralizado em `areas/acesso.ts`
(aparência grátis × organizar pago; Personalização abre no
Simples com seções pagas bloqueadas), modo claro na
Personalização (grátis nos dois modos, cores semânticas em
variáveis + `areas/tema.ts` com contraste testado), Revisão
do dia com quatro campos opcionais (vale repetir / não
repetir / o que devo fazer para amanhã / anotações gerais),
escala única de ícones com teste estrutural, nome pessoal sem
padrão fixo, contexto mínimo do assistente, módulos fatiados
(`hoje-componentes`, `eu-conta-backup`, `eu-personalizacao`,
`ferramentas-foco`) e ações renomeadas
(`getSimulationState`/`saveSimulationState`/
`resetSimulationState`).

**Foco do dia** (pedido dele na mesma leva): ferramenta nova
em módulo separado (`areas/foco-do-dia-regras.ts` +
`areas/foco-do-dia.tsx`, Saiba mais próprio), uma coisa
importante por dia ligada a tarefa/hábito existente,
linha fina abaixo do card principal da Hoje com check à
direita e convite para escolher, horário de cobrança
configurável e assistente cobrando no fim do dia (aviso +
abertura + resposta "já fiz" sincronizando o item ligado).
Grátis nos dois modos; campo `dailyFocuses` opcional no
estado, tabela futura `daily_focuses` mapeada em
`modelo-dados.ts`. Fluxos, glossário, entrega, testes
(`tests/auditoria.test.ts`), relatório, PDF visual,
instalação e zip regenerados na mesma leva; nada enviado.

## Foco do dia × Revisão e refinamentos (20/12/2026, tarde)

Sugestão aprovada pelo Maurício ("Boa faça isso") + três
correções dele na mesma conversa:

- **Revisão do dia ligada ao Foco do dia**: seção logo abaixo
  do dia do registro mostra se o foco foi cumprido. Cumprido
  hoje → "Compartilhar a vitória no Juntos" pelo fluxo
  existente (`openShareDraft`: editar antes de publicar, foto
  opcional, nunca direto, sem duplicar). Não cumprido hoje →
  pergunta se mantém como foco de amanhã, com ação de manter
  (cria a linha de amanhã, mesmo horário de cobrança; se
  amanhã já tinha outro foco, avisa que substitui). Dia
  passado só mostra o resultado. Sem foco hoje, convida a
  escolher e abre a ferramenta. Regras puras em
  `foco-do-dia-regras.ts` (`dailyFocusReview`,
  `keepDailyFocusForNextDay`); tela em `diario-revisao.tsx`.
- **Check no padrão dos hábitos**: círculo h-7 w-7, Check 16
  traço 3.2 — exatamente o check de hábito (card e lista),
  na linha fina da Hoje (mesmo lugar) e na ferramenta.
- **Selecionar pelo card/expandido**: botão "Foco do dia" no
  card de hábito e de tarefa da Hoje, no card de Hábitos, no
  card da matriz e no card dos Quadros. Na lista simples não
  aparece, para não poluir. Tocar de novo tira o foco.
- **Mais um foco depois de cumprir**: embaixo da linha
  cumprida, frase curta e opcional "Quer escolher mais um
  foco para hoje?" — tocar abre a seleção entre pendentes;
  ignorar mantém o cumprido. Escolhendo outro, a linha
  mostra só o novo foco; o cumprido some da linha e continua
  riscado onde foi feito (Hábitos/Tarefas). Sem troca
  automática, sem obrigação.

Tutorial (Foco do dia e Revisão), glossário da tela, modelo
de dados, FLUXOS, GLOSSARIO, ENTREGA-AO-SOCIO, mapa de
módulos e testes atualizados na mesma leva. Nada enviado.

## Foco do dia é opcional (20/12/2026)

Pedido do Maurício: a explicação inicial da ferramenta deixa
bem claro que não é obrigatório ter foco todo dia — o Foco do
dia é para o dia em que a pessoa precisa mesmo fazer uma coisa
e quer ela aparecendo logo de primeira; nem todo dia precisa
ter um. Refletido no subtítulo da ferramenta, no estado vazio,
no Saiba mais (intro e passo "Só no dia em que faz falta"), no
glossário, na lista de Ferramentas, na busca, na Revisão sem
foco, na linha da Hoje (aria) e no assistente (contexto e
respostas sem cobrança por não ter foco). FLUXOS e GLOSSARIO
atualizados na mesma leva. Nada enviado.

Refino de cor na mesma leva: no card inicial não é tudo na
cor — nome do hábito em verde e nome da tarefa em laranja,
checks na respectiva cor, e a descrição ("Foco do dia:" e o
tipo) em branco.

## Botão discreto, frase na Revisão e lembrete (20/12/2026)

Leva de refinamentos do Maurício, na sequência do Foco do dia:

- **"Focar agora" discreto**: a pílula preenchida abaixo da
  linha do foco quebrou a fluidez do card; virou link pequeno
  sublinhado na cor do tipo (hábito verde, tarefa laranja),
  integrado à linha de apoio (tipo · Focar agora), sem linha
  extra e com área de toque confortável por respiro invisível.
  Na explicação do Pomodoro, "Iniciar agora o Pomodoro" virou
  pílula baixa em cor suave, alinhada à esquerda, com a frase
  de apoio ao lado — nada de botão largo de largura total.
- **Direto no relógio**: tocar em "Focar agora" na tela
  inicial abre o Foco rápido já rolado até o relógio/ciclo,
  sem parar na explicação do topo (sinal consumido pela tela
  do Foco rápido; abrir pelo menu continua no topo).
- **Frase saiu da Hoje, mora na Revisão**: a frase
  motivacional saiu do card inicial da Hoje (o Foco do dia
  continua dentro dele, sem a frase acima) e virou a
  frase/reflexão no topo da Revisão do dia, escolhida pelo
  que ficou registrado do dia anterior — revisão anterior
  (energia, humor, planejado e textos), foco daquele dia e
  hábitos —, de forma que no dia seguinte a frase tenha
  relação com o dia anterior. Temas: acolhimento (humor ou
  energia baixos), recomeço (foco pendente ou pouco do
  planejado), constância (foco cumprido, vale repetir,
  hábitos em dia), disciplina (não repetir, próximo passo),
  coragem e propósito. Citação sempre com autor citado e
  ponte embaixo explicando, com os dados da pessoa, por que
  a frase veio. Regras em `areas/frase-revisao.ts`.
- **Lembrete da Revisão**: por volta das 19h/19h30, horário
  programável na Personalização (padrão 19:30, liga/desliga
  junto), o assistente lembra como notificação lá em cima,
  sem alerta na tela; tocar abre direto a Revisão, sem abrir
  o assistente. Uma vez por dia, só se a revisão ainda não
  foi feita, respeitando os dias dos avisos; no Simples, só
  depois que o baú libera a Revisão. Alerta na tela, só para
  algo bem importante. O aviso antigo de "revisão pendente"
  na conversa do assistente saiu. Regras em
  `areas/revisao-regras.ts` (`reviewReminderDue`); ajustes em
  `settings.reviewReminder` / `settings.reviewReminderTime`.

Tutorial (Foco do dia e Revisão), glossário da tela, busca e
testes atualizados na mesma leva (108 testes verdes). Nada
enviado.

## Foco total no Pomodoro (20/12/2026, tarde)

Pedido do Maurício: ao ativar o Pomodoro, foco total sem
notificação — desativar automático o que der, avisar antes de
começar o que não der, com lista no aplicativo do que a pessoa
pode fazer no celular, e opção na Personalização entre
automático e tudo manual. Entregue: aviso antes de todo ciclo
novo (botão da tela, "Focar agora", "Iniciar agora o
Pomodoro") com lista marcável (Não Perturbe, silencioso sem
vibração, internet desligada, aplicativos fechados, celular
longe da mão); no automático (padrão, `settings.focusTotalMode`),
avisos internos silenciados enquanto o ciclo roda (assistente,
mensagem privada, lembrete da Revisão sem gastar o aviso do
dia, baú, pontos, aviso da tela — conteúdo fica guardado, só
não chama); no manual, nada silencia sozinho. "Mais uma sessão"
não repete o aviso; por voz o aviso abre na tela com resumo
falado e só começa na confirmação. Honestidade: a
simulação não controla Não Perturbe, notificações nem internet
do aparelho — texto na tela diz isso; no aplicativo real é
ponto de conexão com o sistema do celular, documentado em
`ENTREGA-AO-SOCIO.md`. Regras em `areas/foco-total.ts`, aviso e
lista em `areas/foco-total-aviso.tsx` (mesma lista na
Personalização), tutorial do Foco rápido e testes atualizados
na mesma leva. Nada enviado.


## Leva de 20/12/2026 (depois) — matriz, Painel, Revisão, registrar direto, blocos ordenáveis e botão +

- Matriz de Eisenhower: laranja do Agendar bem mais forte
  (`#ff6a00`) e amarelo do Delegar bem mais vívido (`#ffe600`)
  nos iconezinhos das tarefas, definição única em
  `areas/quadros-regras.tsx` (`QUADRANTS`), valendo onde os
  iconezinhos aparecerem.
- Painel interativo: o painel fixado no início mora integrado
  à explicação simples, como um bloco só e sempre aberto (de
  partida o Cumprimento de hábitos); detalhes de
  fixado/minimizar só no Saiba mais. Embaixo, os outros
  painéis minimizados. Na Personalização, "Fixar no início"
  troca o fixado: o escolhido se adapta à explicação e o
  anterior volta para os minimizados; desligar o fixado passa
  o lugar ao próximo ativo. Estado:
  `settings.homePinnedPanel`, migração `homeLayoutVersion` 15.
- Revisão do dia: explicação simples no topo — só o que é, o
  que marcar em Energia/Humor/Consegui fazer o que planejei
  hoje (cada palavra na cor dela, com exemplozinho) e os
  campos opcionais, inclusive Anotações gerais para descrever
  o dia; embaixo a frase/reflexão e depois o restante.
- Registrar direto: clicou em registrar, cai direto na parte
  de registrar, sem ir para cima (Atividades em qualquer
  botão, Revisão por lembrete/botão +/histórico, lançamento
  das Finanças). Abrir a área pelo menu continua do topo.
- Blocos internos ordenáveis onde faz sentido, ordem salva
  (`settings.toolBlockOrder`, `areas/blocos-ordenaveis.tsx`):
  Tarefas (matriz × calendário), Revisão (frase × registrar ×
  gráfico/histórico), Atividades e Finanças. Explicação de
  cima fixa; onde não faz sentido, não força.
- Botão central "+" do menu inferior alinhado pelo centro com
  os botões menores, sem mudar o tamanho.
- Recalibração das cores da matriz (20/12/2026, depois): o
  laranja forte anterior confundia com o vermelho. Agora, na
  definição única `QUADRANTS` (`areas/quadros-regras.tsx`):
  vermelho bem vívido `#ff0000` (Fazer imediatamente, e o mesmo
  vermelho na etapa A fazer e no selo de prazo fatal), laranja
  normal `#ff8c00` (Agendar, afastado do vermelho) e amarelo bem
  mais claro `#ffe873` (Delegar).
- Em Tarefas, "Reordenar blocos" mora na mesma linha dos
  ícones de alternar visualização da matriz: ele à esquerda,
  os ícones à direita (`headerRight` em
  `areas/blocos-ordenaveis.tsx`).

## Leva de 20/12/2026 (depois, foco) — ordenar cards do Foco e onde mais dava

- Foco rápido ganhou "Reordenar blocos": relógio do ciclo,
  hoje/mês e sessões recentes trocam de lugar pelas
  setinhas, ordem salva (`settings.toolBlockOrder`,
  chave `foco-rapido`). Explicação e pergunta do vínculo
  ficam fixas acima (a pergunta continua a primeira ao
  abrir); "Focar agora" cai direto no relógio, onde ele
  estiver.
- Foco do dia ganhou o mesmo: foco de hoje,
  escolher/trocar e histórico (chave `foco-do-dia`);
  explicação com a parte do Pomodoro fixa acima; sem
  histórico o bloco some sem perder o lugar na ordem.
- Conferidos os outros lugares, entrou onde fazia sentido
  e ainda não tinha: Minha evolução (planta, trilha, como
  cresce, missões, baús — títulos sem número fixo, porque a
  ordem agora é da pessoa), Sua Vida em Semanas
  (contadores, fases, quadro, reflexão; Ajustes no fim) e
  Eu nas abas Geral (meu ritmo, plano, afiliados, leitura,
  resumo rápido, semana/mês, conta, simulação, ajuda) e
  Conquistas (chama, planta e baús, liga, selos). Seção só
  do Simples ou só do Completo guarda o lugar ao trocar de
  modo.
- Ficou sem, por a ordem ser o próprio sentido ou já ter
  ordenação: Hábitos (lista única), Metas (ordem por
  prazo), Quadros (etapas do fluxo; cartão já arrasta),
  Ranking (posição é o dado), Juntos (feed com preferência
  própria), Praça (ordem Comunidades × Marketplace aprovada
  e não se mexe), Marketplace/Comunidades (lista com busca
  e filtro), Assistente (conversa), Eu → Perfil
  (identidade) e Personalização (grupos de ajuste), Hoje →
  Dia de hoje (fluxo de fazer; o Painel já reordena) e
  Ferramentas (menu já organiza).

## Auditoria completa de consolidação (20/12/2026, fim do dia)

- Juntos: explicação genérica primeiro, detalhe de Vitórias
  (verde), Desafios (dourado) e Jogos (roxo) embaixo; no
  Simples, genérica + só Vitórias.
- Menu inferior: ícones das quatro abas um pouquinho maiores,
  todos iguais e bem distribuídos, sem espaço vazio; texto
  como estava; "+" com tamanho e posição mantidos, alinhado
  pelo centro com os menores.
- Cores finais da matriz (valem sobre menções anteriores):
  vermelho bem vívido `#ff0000`, laranja normal `#ff8c00`,
  amarelo bem mais claro `#ffe873`.
- Blocos ordenáveis: Tarefas, Revisão, Atividades, Finanças,
  Foco rápido, Foco do dia, Minha evolução, Sua Vida em
  Semanas e Eu (Geral e Conquistas), ordem salva, explicação
  fixa; em Tarefas, Reordenar blocos e ícones de visualização
  na mesma linha, ele à esquerda.
- Painel fixado integrado à explicação e trocável na
  Personalização; registrar direto no ponto pedido; clicar
  não sobe ao topo; Revisão simplificada; Foco do dia, Foco
  total, modo claro e Simples × Completo conferidos.

Sugestões da auditoria aplicadas (20/12/2026, noite, aprovação do Maurício na forma segura): desempenho de abertura com carregamento sob demanda das abas/telas fora da Hoje (pré-carga no toque/foco, altura reservada, réguas de Atividades separadas do gráfico, fotos preguiçosas) — medido arquivo único de 2.202.243 → 2.224.163 bytes, ganho é adiar avaliação, download em pedaços fica para o aplicativo real com mapa de corte pronto; pacote de exportação por script único versionado `scripts/gerar-pacote.ts` (receita fixa, trava de proibidos, manifesto conferido, nada enviado); acessibilidade de leitor de tela em Hoje, Foco do dia e Personalização (anúncio de aba, pular ao conteúdo, foco do diálogo sem rolar, Escape, interruptor switch); contratos do aparelho em `areas/conexoes.ts` (push com aplicativo fechado para Foco do dia/Revisão e Foco total com Não Perturbe, sem fingir na simulação). Na mesma leva: botão Participar das Comunidades dourado sobre a capa (antes verde vivo brigando com a capa). 132 testes verdes; Praça, Ferramentas/Foco do dia/Voltar, Juntos e Eu/Personalização conferidos na tela.

## Card inicial do Simples próximo do Completo (20/12/2026, noite)

Pedido do Maurício: o painel/card inicial do Simples estava
muito diferente do Completo. No compatível, ficou o mais
próximo possível — mesma estrutura, tamanhos e ordem, sem
mudar o Completo nem o consolidado:

- **Ranking:** no Simples, bloqueado na mesma pílula, lugar
  e formato do Completo (ícone clarinho, nome apagado e
  cadeado onde no Completo fica a setinha), sem clicar e
  sem a segunda linha de antes.
- **Broto:** o de verdade — desenho da planta no estágio
  real (`PlantIcon` com `plant.index`) e o nome dele
  ("Broto · planta", por exemplo), na mesma pílula do
  Completo. Saiu o texto substituto "Cultivando bons
  hábitos". A página Minha evolução continua no Completo,
  por isso sem setinha e sem clicar.
- **Tempo vivido:** no Simples, antes do baú dela abrir,
  Sua Vida em Semanas fica no mesmo lugar, tamanho e
  formato do Completo, bloqueada com cadeado e a barrinha
  de anos apagada. Ela vem no último baú do gratuito (ao
  virar Ramo), então o bloqueio não diz "somente versão
  paga". Baú aberto, volta o tempo vivido clicável de
  sempre.
- **Demais itens conferidos:** chama, nome, dias seguidos,
  Tutorial e Foco do dia já eram iguais nos dois modos; a
  pílula Simulação, que só aparecia no Completo, agora
  aparece também no Simples (as pessoas respondem nos dois
  modos), fechando o cantinho igual.
- Textos do assistente e do tutorial inicial atualizados
  na mesma leva (não dizem mais "sem ranking" nem escondem
  a planta no Simples). Teste estrutural novo travando a
  regra; 133 testes verdes.

## Hoje do Simples com alternador igual ao Completo (20/12/2026, noite)

Pedido do Maurício, substituindo o "sem alternador" do
Simples registrado acima: na Hoje do Simples aparecem os
dois botões igual ao Completo — **Dia de hoje** um pouco
maior (mesma proporção 1,65fr × 1fr, fonte e altura
maiores) e selecionado, e **Painel interativo** menor,
bloqueado com cadeado e escrito **Bloqueado**, sem clique
para usar (não é botão; os painéis continuam só no
Completo). Dia de hoje aparece também no Simples, como
tela de fazer de sempre, com os baús abaixo dos atalhos.

No mesmo ajuste, no card inicial do Simples, o cadeadinho
de **Sua Vida em Semanas** bloqueada fica **na frente do
nome, antes dele e pertinho** (não mais distante, na
direita). Embaixo, os tracinhos da vida em semanas ficam
**nas cores de cada época da vida, graduando conforme a
época, apagados com transparência** (cor da fase a 20% +
opacidade do conjunto), **sem preenchimento de progresso**
— não é branco e não mostra o já vivido enquanto o baú
não abre.

Textos de ajuda, tutorial inicial, assistente e aviso de
troca de modo atualizados na mesma leva; teste estrutural
novo travando alternador, tamanhos relativos, bloqueio sem
clique, posição do cadeadinho e tracinhos sem
preenchimento. 134 testes verdes.

## Atalhos do Simples: só 8 (20/12/2026, noite)

Pedido do Maurício: no Simples estavam 10 atalhos, ficam
só **8** — os **4 liberados mais úteis** (de partida Metas,
Hábitos, Tarefas e Finanças, na ordem consolidada; baú
aberto entra no lugar conforme a escolha salva) e **4
bloqueados escritos Bloqueado de verdade, visível, com
cadeado**: **Marketplace, Afiliados, Ranking e Desafios**
(na ordem consolidada do catálogo: Ranking, Marketplace,
Desafios, Afiliados), para atrair para o Completo. Os
outros pagos (Quadros, Foco rápido, Minha constância) não
aparecem mais nos atalhos do Simples. Definição única em
`SIMPLE_HOME_BLOCKED_SHORTCUTS` (`areas/hoje-catalogo.ts`);
Hoje corta os liberados em 4 e a Personalização do Simples
mostra "8 atalhos", escolhe só os 4 liberados e não oferece
Mais atalhos (a escolha maior do Completo fica guardada).
Ajuda, tutorial e assistente acompanham; teste novo. 135
testes verdes.

Correção (20/12/2026, noite): em Sua Vida em Semanas
bloqueada no Simples, o **iconezinho dela** (Grid2x2 ciano,
o mesmo das Ferramentas) fica na frente do **nome
completo**, e o **cadeado depois que termina de escrever
tudo, no fim do nome**, pertinho — vale sobre a posição
registrada acima. Tracinhos seguem nas cores das épocas
da vida, apagados com transparência, sem preenchimento.

Correção (20/12/2026, noite): depois do cadeado de Sua
Vida em Semanas bloqueada no Simples vai escrito
**Bloqueado**, em dourado, no padrão da Hoje (Painel
interativo e atalhos bloqueados) — sem "somente versão
paga", porque ela libera no último baú do gratuito.
Tutorial e assistente acompanham.

## Prévia interativa de área bloqueada (20/12/2026, noite)

Pedido do Maurício: no Simples, tocar numa opção bloqueada
não entra na área nem libera o uso — abre uma **prévia
interativa** por cima, com **ato prático no próprio lugar**
(criar a tarefa no quadro, marcar o hábito no painel,
anunciar no Marketplace, arrastar a idade em Sua Vida em
Semanas...), exemplos simulados criados para a prévia (não
os exemplos atuais; nada grava no estado da pessoa) e
**abinha de explicação** com a base da área, o que dá para
fazer e as possibilidades. Fechar volta para onde a pessoa
estava, sem rolar ao topo (rolagem única, foco de volta em
quem abriu). Botão **Conhecer o Completo** liga a prévia do
Completo (sem cobrança nesta simulação) e pousa direto na
área experimentada; no aplicativo real, leva à assinatura.
Vale para Painel interativo, Ranking, Marketplace,
Afiliados, Desafios, Sua Vida em Semanas (que também libera
no último baú do gratuito, dito na prévia), Jogos, Quadros,
Foco rápido, Assistente, Conquistas, Etiquetas, Painéis da
tela inicial, Opções do botão +, Minha constância,
Retrospectiva, Evolução (inclusive tocar no broto do card)
e Selos — em todo lugar onde o bloqueado aparece (Hoje,
Juntos, Praça, Ferramentas, Eu, Personalização, busca e
botões Personalizar pagos). Módulo único
`areas/previa-bloqueada.tsx`; quem abre chama
`abrirPreviaBloqueada(id)` e o App monta o host uma vez.
Tutorial, ajuda e assistente acompanham. 136 testes verdes.

## Auditoria completa e pacotes separados (20/12/2026, noite)

Auditoria completa pedida pelo Maurício executada e relatada ponto a
ponto em `RELATORIO-TESTES-AUDITORIA.md` (achado, problema,
possibilidades, recomendação e corrigido, com mapa de módulos arquivo
por arquivo): módulos separados por área em arquivo próprio (97 em
`areas/`; carregadores sob demanda separados do App nesta leva, sem
mudar visual nem comportamento), sem link externo/resumido nem caminho
quebrado, nenhum botão sem saída, nenhum código resumido ou abreviação
nova, Simples × Completo, prévia interativa, Foco do dia e modo claro
conferidos na tela e nos testes (136 testes verdes, typecheck limpo).
Prompt/mensagem de envio, registro de alterações, glossário e mapa de
módulos atualizados na mesma leva. Pacotes: três separados (SQL,
TypeScript, documentos/visual) e o completo com as três pastas
separadas dentro (`01-SQL-banco-de-dados/`, `02-TypeScript-codigo/`,
`03-documentos-visual/`), gerados pelo script único, cada um com
manifesto SHA-256 conferido; PDF visual regenerado das capturas
atuais. SQL único e módulos com o mesmo conteúdo (65 tabelas, 2
views); variante do Databricks pendente de confirmação com o sócio.
Nada enviado a ninguém.

## Auditoria estática do prompt menor (20/12/2026, noite)

Prompt menor executado como padrão, por leitura: nenhum teste foi
realizado nesta leva e nenhuma conexão externa foi iniciada. SQL
único e módulos continuam idênticos no conteúdo executável (1.031
linhas, 65 tabelas, 2 views), agora com chaves de idempotência
obrigatórias, CHECK de domínio/faixa/ordem, UNIQUE declaradas, FK
completas e ranking só com conta ativa e ranking ligado. Conexão
futura preparada e desativada no servidor, com Lakebase
transacional x Delta analítico pendente de confirmação do sócio.
Documentos em `docs/`, PDF visual atualizado e pacotes regenerados.
Nada enviado a ninguém.

## Mapa de módulos com contrato e lista do que não pode mudar (20/12/2026, noite)

Itens 1 e 4 aprovados pelo Maurício, só estrutura/documentação, sem
mexer em tela, visual ou comportamento: `MAPA-DE-MODULOS.md`
(contrato de cada arquivo — serve para, recebe, devolve, conversa
com — conferido no código) e `O-QUE-NAO-PODE-MUDAR.md` (decisões
dele que são regra do produto, num documento só; este plano continua
guardando o detalhe e o motivo de cada regra que a tela promete).
Os dois entraram na ordem de leitura, na entrega, nos fluxos, no
prompt/mensagem de envio e na lista branca do script do pacote,
inclusive na trava do aviso do modo Simulação. Pacotes não
regenerados, bateria não rodada e nada enviado ao sócio.

## Auditoria completa de 21/12/2026 — Lakebase/Postgres, linha por linha

O Maurício trouxe as orientações do amigo e mandou ajustar o
aplicativo inteiro o mais próximo possível delas, refazendo os
códigos linha por linha, dividindo o que tinha que ser dividido e
atualizando documentos, fluxos e exportação na mesma leva. Decisão
fechada: **o Ritmo roda no Lakebase, na camada transacional, e não
em Delta** — aplicativo transacional, muitas leituras e escritas
pequenas por usuário, login, pagamentos e afiliados pedem Postgres
de verdade (ACID por linha, chaves estrangeiras, restrições,
`ON CONFLICT`, baixa latência). Delta é análise em lote/big data;
relatório pesado, se um dia for preciso, sincroniza depois sem
mexer no aplicativo. **Nada de código em lote nem em
camadas/pipeline**: gravar direto nas tabelas do Lakebase, linha
por linha, operação atômica e rápida, sem duplicar com vários
acessos simultâneos, com índices nas colunas e filtros principais.
Tabelas como planilha: cada aba é uma tabela.

O que mudou, ponto a ponto:

1. **SQL convertido para PostgreSQL** (arquivo único e módulos 01 a
   13, mesmo conteúdo executável conferido por teste): `UUID`,
   `TEXT`, `TIMESTAMPTZ`, `JSONB`, `TIME`, listas tipadas, mais de
   90 índices (filtros principais, toda chave estrangeira e índices
   parciais de assinatura ativa, cota de congelamento, hábitos
   ativos e notificações não lidas), colunas
   `minimalist_layout`/`large_text` em `user_settings` e módulo novo
   `13-padroes-transacionais.sql` com 6 funções de escrita atômica
   (`ON CONFLICT`, conferência de dono, repetir não duplica).
2. **Backend alinhado**: `conexao-futura.ts` só aceita Lakebase
   (configuração antiga com outro valor para com erro claro),
   contratos novos de notificações, preferências de tela e baús;
   `.env.example` sem parâmetros de Delta.
3. **Erros bobos corrigidos**: rolagem de tela nova virou função
   única `scrollPageToTop` no módulo de rolagem (nenhuma área chama
   `window.scrollTo` sozinha); contradição de teste do Foco do dia
   resolvida (frase na cor do texto do tema, legível no claro, sem
   branco fixo); alvo do atalho "Pular para o conteúdo" conferido
   no conteúdo das abas.
4. **Divisão de arquivo grande**: estado inicial de exemplo saiu de
   `simulacao-estado.ts` para `simulacao-estado-padrao.ts`, sem
   mudar comportamento nem import de quem já usava.
5. **Escrita e links conferidos**: nenhum link externo/resumido,
   nenhum caminho interno quebrado, nenhum `TODO`/`any` escondendo
   comportamento; documentos vivos atualizados para a decisão
   (banco, conexão futura, arquitetura, glossário, leitura, prompt
   e mensagem de envio, mapa de módulos, o que não pode mudar,
   script do pacote). Seções históricas ficam como registro; onde
   dizem "decisão pendente", vale esta seção.
6. **Testes**: bateria completa rodada nesta leva — 165 testes
   verdes (6 novos travando a decisão do Lakebase), compilação do
   cliente e do servidor limpa. Nenhuma conexão real foi aberta,
   nenhum SQL foi executado em banco real, nenhum segredo foi
   usado e nada foi enviado ao sócio. Pacotes de exportação não
   foram regenerados nesta leva (o script já gera com o conteúdo
   novo quando o Maurício mandar).

Continua aguardando conferência do Maurício na tela: o modo
minimalista nasceu ligado por padrão sem decisão registrada nesse
sentido — mantido como está nesta auditoria, sem virar a chave por
conta própria; e a demonstração pública continua atrás das levas
recentes até ele decidir republicar.

## 21/12/2026 — Minimalista nasce desligado

Decisão do Maurício: ensinar no modo normal, colorido, e a pessoa
escolhe o minimalista depois (botãozinho no final da Hoje).
`settings.minimalistLayout` nasce `false`, salvamento sem o campo
abre no normal, só o ligado explícito abre no minimalista, e a
coluna `minimalist_layout` do Lakebase/Postgres passa a
`DEFAULT FALSE`. Detalhe no `REGISTRO-de-alteracoes.md`.

## 21/12/2026 — Check-in: padrão dois, mínimo um, aviso a partir de três

Decisão do Maurício: o combinado do check-in nasce com 2 hábitos;
na Personalização dá para escolher 1 hábito só, sem teto máximo
(quantos a pessoa quiser); mudar para três ou mais avisa que a
partir de três começa a ficar muito hábito. `checkin_habit_count`
no Lakebase/Postgres: `DEFAULT 2`, `CHECK >= 1`. Detalhe no
`REGISTRO-de-alteracoes.md`.

## 21/12/2026 — Pacote corrigido e pendências para o desenvolvedor

Correções do pacote de exportação pedidas pelo Maurício depois da
revisão final somente leitura: `README.md` do projeto dentro do
pacote de código, trava contra segredo no gerador (nome e
conteúdo, `.env.example` permitido) e documentos coerentes
(aviso do modo "Simulação" no README e nas pendências, contagens
conferidas). Nova `PENDENCIAS-PARA-O-DEV.md` na raiz, com as
decisões e orientações pedidas ao desenvolvedor (login,
pagamento, comissão na renovação com o defeito do
`UNIQUE (subscription_id, level)`, LGPD, administração, saída do
Muse e ativação do Lakebase); entra na raiz do pacote completo,
no pacote de documentos e solta ao lado dos ZIPs quando o
Maurício mandar gerar. Nenhum pacote de entrega gerado nesta
leva, nada enviado. Detalhe no `REGISTRO-de-alteracoes.md`.
