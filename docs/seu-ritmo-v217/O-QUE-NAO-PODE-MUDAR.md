# Seu Ritmo — o que não pode mudar

Item 4 aprovado pelo Maurício em 20/12/2026 (noite): **as decisões
dele que são regra do produto, num documento só**, para ninguém
"melhorar" o aplicativo tirando o que ele aprovou. Só
estrutura/documentação: nenhuma tela, visual ou comportamento mudou
para esta lista existir.

## Força desta lista

- Item daqui **só muda com decisão do Maurício**, registrada com
  data e motivo neste documento, em `REGISTRO-de-alteracoes.md` e,
  quando a tela promete a regra, em `DATA-PLAN.md`/`FLUXOS.md` — na
  mesma leva, sem acumular para depois.
- Divergiu daqui sem decisão registrada: **é bug**, não melhoria.
  Vale também para sugestão de auditoria, de programador ou de IA:
  junção/otimização se **sugere para ele aprovar**, não se faz por
  conta própria.
- Régua que mudar de propósito muda o teste junto, na mesma leva
  (`tests/regras-criticas.test.ts`, `tests/auditoria.test.ts`).
- Microdecisão de layout/texto de uma tela específica (posição de
  um botão, frase exata) mora em `DATA-PLAN.md` e `FLUXOS.md` e tem
  a mesma força; esta lista guarda a regra que atravessa o produto
  e a que mais custa caro se quebrar.
- O que **não** está fechado está no fim, em "Ainda não é decisão":
  aquilo não se trava nem se decide sozinho.

## 1. Simples grátis × Completo pago (em escala)

- O aplicativo **começa no Simples, gratuito**. Completo é o plano
  pago, com bônus e descontos; nesta simulação é prévia tocável,
  sem cobrança, e a tela diz isso onde a pessoa decide.
- **Alternar nunca apaga progresso nem dado.** No Simples,
  recompensa (missão, passe, desafio, baú, selo) não resgata nem
  avisa, mas o progresso fica guardado e credita ao entrar no
  Completo. Escolha salva de painel/cartão/atalho volta ao alternar.
- **Área paga no Simples nunca some:** aparece visível bloqueada —
  ícone clarinho, cadeadinho, "Bloqueado · somente versão paga" —
  em todo lugar onde ela mora (Hoje, Juntos, Praça, Ferramentas,
  Eu, Personalização, busca). **Nas Ferramentas, a bloqueada entra
  na mesma lista/grade das liberadas, no mesmo padrão visual**
  (quadradinho, linha ou cartão, conforme a forma escolhida), só
  apagadinha com cadeado e "toque para ver a prévia" — sem seção
  separada embaixo com outro formato quebrando a leitura; menos é
  mais (decisão do Maurício em 20/12/2026, à noite). Tocar **não
  entra nem libera o uso**:
  abre a **prévia interativa** da área (ato prático no próprio
  lugar, exemplos criados para a prévia, **nada grava** no estado
  da pessoa), com abinha de explicação e botão Conhecer o Completo
  pousando direto na área experimentada. Fechar volta ao mesmo
  lugar, sem rolar ao topo.
- **Liberação progressiva do gratuito:** subir de estágio da
  planta rende um baú (Broto, Mudinha, Galhinho, Ramo e Árvore
  jovem — cinco baús) e, ao abrir, a pessoa **escolhe entre os
  módulos que ainda faltam** — área de baús, Foco do dia,
  Atividades, Revisão do dia e Sua Vida em Semanas — o que faz
  mais sentido para ela; **o que sobrar fica para os próximos
  baús**, sem ordem fixa (decisão do Maurício em 20/12/2026, à
  noite; o Foco do dia entrou no conjunto na mesma leva,
  bloqueado no grátis até ser escolhido). A explicação disso
  mora no painel de baús embaixo na Hoje do Simples. Aviso de
  baú aberto é pop-up temporário, nunca fixo na tela.
- **Baú surpresa uma vez só**, no domingo do Galhinho, ainda
  havendo módulo para escolher: pontos de ação em dobro por
  7 dias (bônus não dobra).
- **Ranking, Marketplace e afiliados só no Completo** — também
  desafios, jogos, selos, bônus e descontos. O gratuito não pode
  matar a assinatura, e o Completo libera tudo de uma vez porque é
  uma escala, sem susto.
- **Aparência é grátis nos dois modos** (claro/escuro, texto maior,
  visual do menu inferior, na Personalização). **Organizar é pago**
  (etiquetas, painéis/cartões da Hoje, opções do botão +): no
  Simples essas seções aparecem bloqueadas, sem sumir.
- Personalização **abre nos dois modos**; no Simples, só a parte
  grátis funciona e a paga aparece bloqueada.
- Simples enxuto de verdade: Hoje no Dia de hoje (sem Painel),
  Juntos só com Vitórias, Praça só com Comunidades, Ferramentas só
  com Hábitos, Tarefas, Metas e Finanças (mais o que o baú abrir),
  Eu só com Perfil e Geral. Busca, voz, assistente e tutorial
  conhecem o modo e não oferecem o que está fora dele.
- Hoje do Simples: alternador igual ao do Completo (Dia de hoje
  maior e selecionado; Painel interativo menor, bloqueado com
  cadeado e escrito Bloqueado), card inicial o mais próximo do
  Completo no compatível e **só 8 atalhos** (4 liberados + Ranking,
  Marketplace, Desafios e Afiliados bloqueados visíveis).
- Régua única em `areas/acesso.ts`: nenhuma tela decide acesso por
  conta própria.

## 2. Estrutura e navegação

- Menu de baixo: **Hoje, Juntos, "+" central, Praça, Ferramentas**;
  **Eu na bolinha do topo**. Botão "+" cria (opções
  personalizáveis; organizar as opções é pago).
- **Praça reúne Comunidades (verde) e Marketplace (laranja), nessa
  ordem** — não mexer sem pedido expresso do Maurício.
- **Lista simples é o padrão de todas as listas** desde o grátis:
  caixa → iconezinho → nome, tracinhos embaixo, check à direita;
  botãozinho alterna cartão × lista minimalista onde a lista é
  compatível, nos dois modos. **Clicar dentro da mesma tela nunca
  rola a tela nem sobe ao topo**; aba/ferramenta nova abre do topo,
  voltar repõe a posição, e revelar formulário longe do botão
  continua levando até ele.
- **Registrar cai direto no ponto de registrar** (Atividades,
  Revisão, lançamento de Finanças), sem ir para cima; abrir a área
  pelo menu continua do topo.
- **Blocos internos ordenáveis só onde a ordem não é o sentido**
  (Tarefas, Revisão, Atividades, Finanças, Foco rápido, Foco do
  dia, Minha evolução, Sua Vida em Semanas, Eu Geral/Conquistas),
  ordem salva e explicação de cima fixa. Onde a ordem é o sentido
  (Hábitos, Metas por prazo, etapas dos Quadros, Ranking, Praça,
  Hoje Dia de hoje) não se força reordenar.
- Pouca informação por tela, linguagem simples em pt-BR, uma ação
  clara por tela. Fácil de usar e de visualizar é conceito
  permanente, não enfeite.

## 3. Padrão de toda área e explicação

- Toda área/ferramenta abre com **explicação simples no topo, em
  moldurinha na cor da área, sem dado atual**; botão de adicionar
  logo abaixo dela, onde há o que adicionar (nunca acima da
  explicação); depois os itens.
- **Toda ferramenta abre a explicação com "Por que fazer:"**
  destacado em cor diferente (dourado na moldurinha verde, verde
  na dourada) e duas ou três linhas de como ela ajuda a pessoa —
  o benefício antes do como funciona (20/12/2026, à noite).
  Textos em fonte única (`areas/por-que-fazer.tsx`); no Simples,
  a ferramenta bloqueada mostra o mesmo texto no começo da
  prévia interativa.
- **Modo minimalista é escolha depois, nunca o começo**
  (aprovado em 20/12/2026 depois da prévia; padrão fechado
  em 21/12/2026): ensina no modo normal, colorido — tutorial
  de primeiro acesso e uso inicial — e a pessoa escolhe o
  minimalista depois, no botãozinho no final da Hoje. Nasce
  desligado (`settings.minimalistLayout` falso, coluna
  `minimalist_layout` com `DEFAULT FALSE`); só quem ligou de
  propósito abre nele. Mesma informação, só o layout muda.
- Botão **Saiba mais** no canto do topo, com duas abinhas de papéis
  separados: **Explicação detalhada** (o porquê: o que é, para que
  serve, as regras, sem nenhum "toque em") e **Como usar** (só o
  passo a passo de botões, na ordem de mexer, sem repetir o
  porquê). **Sem** link "Ver explicação detalhada" e **sem**
  explicação detalhada no final da área. Tutorial inicial é outra
  coisa, separado do Saiba mais.
- Área nova nasce com explicação simples, Saiba mais nas duas
  abinhas e tutorial dela em `areas/tutoriais.tsx`.
- **Escala única de fontes e papéis fixos de título** no aplicativo
  inteiro (`client/src/theme.css`): título de aba, de parte, de
  seção, de cartão, corpo, apoio, legenda e selo têm degrau fixo;
  nenhum `text-[Npx]` nem tamanho avulso, nenhuma área com fonte
  menor que as outras. Campo de digitar nunca abaixo de 16px.
- Identidade visual fixa, sem oferecer estilo alternativo: fundo
  quase preto azulado, verde vivo/teal principal, dourado/laranja
  de destaque (inclusive o "+"), cartões escuros de cantos bem
  arredondados; modo claro com a mesma identidade. Cores de dado da
  pessoa (etiqueta, categoria, etapa) são dela e não mudam com o
  tema.
- Acessibilidade não é opcional: alvo de toque de 44px, foco de
  teclado visível, leitor de tela anuncia aba/tela, Escape fecha e
  o foco volta a quem abriu, sem rolar.

## 4. Hoje: Dia de hoje × Painel interativo

- Hoje tem dois lados: **Dia de hoje** (chama, hábitos, tarefas e
  atalhos — para fazer) e **Painel interativo** (explicação
  genérica separada em cima, painéis logo abaixo). No Simples não
  tem Painel; o cartão dos baús do gratuito fica na tela inicial,
  abaixo dos atalhos.
- **7 painéis** no padrão, **Cumprimento de hábitos fixo em
  primeiro**, integrado à explicação como um bloco só e único que
  começa expandido; os outros começam minimizados, minimizáveis e
  reordenáveis, com detalhe completo ao tocar. Na Personalização,
  "Fixar no início" troca o fixado e muda o começa
  expandido/retraído.
- Cumprimento de hábitos mostra o percentual grande explicado na
  tela (marcações combinadas da semana já feitas), bloquinhos 2×2
  ou lista, o que falta em cada hábito e check próprio para marcar
  hoje ali mesmo, sem parte de baixo repetindo.
- Cartão da chama: toques separados (chama leva à página da chama,
  ranking à pílula dele), sem botão de hábito/tarefa dentro dele.
  Página da chama é **só explicativa, sem status de hoje**, com a
  sequência das chamas e a última maior, em destaque, com selo
  "chama final" e "topo da jornada".

## 5. Hábitos, corrente, chama, congelamento e planta

- **Check-in do dia:** padrão de **dois hábitos escolhidos
  pela pessoa** por dia (21/12/2026); fechar esses hábitos é o
  check-in. Número personalizável na Personalização, **mínimo
  um (1 hábito só, se a pessoa quiser) e máximo quantos ela
  quiser** — a explicação diz o padrão, que é personalizável, o
  mínimo e o máximo; mudar para três ou mais avisa que a partir
  de três começa a ficar muito hábito e pede certeza.
- **Corrente explicada simples, uma regra só:** para fazer o
  check-in, cumprir a quantidade de hábitos que a pessoa se
  programou; **cada elo da corrente = uma semana cumprida** com a
  meta estabelecida. Tutorial, glossário e assistente explicam
  igual, com os exemplos terça e quinta / 3 vezes na semana / 7
  vezes na semana.
- **Hábitos é só corrente e hábitos:** explicação simples no topo,
  botão Adicionar hábito logo abaixo levando direto ao formulário
  e os hábitos. Chama e congelamento não moram lá.
- **Tracinhos** da sequência nos dois modos: verde semana completa,
  vermelho falhou, laranja clarinho semana em curso.
- **Congelamento:** 2 por mês, renovados na virada, e +1 guardado
  a cada baú aberto, sem vencer. **Nada gasto sozinho:** no dia
  seguinte a pessoa escolhe usar (gasta primeiro o do mês) ou
  recomeçar. Quantos tem fica na página da chama, em resumo curto
  visível com detalhes recolhidos atrás de Saber mais.
- **Planta nunca encolhe** (Semente → Floresta Amazônica); chama e
  planta sobem juntas nos pontos, cada uma no seu ritmo.
- **Ponto é lançamento** (`point_entries`, ação × bônus separados);
  planta, liga, passe e ranking são somas por janela. Bônus não
  desbloqueia passe; apagar a chama zera os dias seguidos, não os
  pontos do mês. Tetos e valores moram nas réguas
  (`areas/moedas.tsx`, `areas/gamificacao.tsx`,
  `areas/recompensas.ts`) — mudar valor é decisão do Maurício.
- **Selos numa área única** (Conquistas); **Ranking é só
  competição** (planta/baús moram em Conquistas) e é **desativável**
  pela pessoa, com o resto do aplicativo continuando no ritmo dela.

## 6. Foco do dia, Foco rápido e Foco total

- **Foco do dia não é obrigatório todo dia** — explicação inicial,
  tutorial e glossário dizem isso. É **uma coisa importante ligada
  a tarefa ou hábito pendente que já existe** (meta não entra: foco
  do dia é coisa de hoje), sem lista nova nem cadastro paralelo.
- Mora **dentro do card inicial da Hoje, sem card separado e sem
  frase motivacional ali** (a frase mora no topo da Revisão).
  Check no tamanho do check dos hábitos, à direita, sincronizado
  com o hábito/tarefa nos dois lados; nome e check na cor do item
  (hábito verde, tarefa laranja), descrição em branco.
- **Selecionar como foco pelo card de hábito/tarefa, nunca na lista
  simples.** Cumprido, aparece em branco "Quer escolher mais um
  foco para hoje?"; escolhendo outro, só o novo fica na linha.
- Ligado à Revisão do dia: cumprido oferece compartilhar no Juntos
  **pelo editar, nunca publica direto**; não cumprido pergunta se
  mantém como foco de amanhã. Assistente cobra no fim do dia.
  **No Simples, bloqueado até ser escolhido num baú**
  (20/12/2026, à noite): linha da Hoje e botãozinho
  dos cards com cadeado e escrito Bloqueado, tocar abre a
  prévia interativa sem selecionar; ferramenta fora do menu
  de Ferramentas e da busca até abrir; assistente não cobra
  foco bloqueado. No Completo, liberado.
- **Foco rápido (Pomodoro) não conclui antes do tempo**; parar
  antes é cancelar sem registro. "Focar agora" é linkzinho pequeno
  que abre o Foco rápido direto no relógio; a sessão pergunta o
  vínculo (tarefa/hábito/Foco do dia) **sem obrigar**.
- **Foco total:** aviso antes de começar com a lista manual do
  celular (Não Perturbe, notificações, internet, aplicativos,
  celular longe); Personalização escolhe **Automático × Tudo
  manual**. A simulação **não controla** Não Perturbe/notificações/
  internet do celular e o texto diz esse limite; no aplicativo
  real é ponto de conexão documentado, com permissão do sistema.

## 7. Metas

- **Metas separadas de Hábitos**; metas maiores em 21/90/365, com
  passo de meta e ligação com hábito/tarefa sem virar a mesma
  coisa. Criar meta não sobe ao topo: fica no início do formulário.
- **Plano de meta sempre prático e útil:** meta diária/repetida
  vira **ritual do dia** (preparar, tirar distração, focar, fazer,
  marcar), **nunca quebra em faixas de dias**; meta curta ganha
  plano simples e direto, poucos passos; só meta de
  progresso/projeto ganha marcos em ordem de evolução.

## 8. Tarefas e Quadros

- Matriz de Eisenhower com definição única de cores
  (`QUADRANTS` em `areas/quadros-regras.tsx`): vermelho bem vívido
  `#ff0000` Fazer imediatamente, laranja normal `#ff8c00` Agendar,
  amarelo bem mais claro `#ffe873` Delegar — valendo onde os
  iconezinhos aparecerem. Prazo para realizar e prazo fatal são
  coisas diferentes.
- **Tarefas não lista concluídas:** link embaixo da matriz para a
  página própria delas, com filtros por mês, etiqueta,
  classificação e área/quadro; feitas de hoje seguem no bloco do
  dia da Hoje.
- **Nos Quadros, só a bolinha marca o check** (decisão de
  20/12/2026, noite): clicar no nome ou no iconezinho do cartão não
  marca nem reabre nada, e o check fica **distante dos botões de
  movimentar** entre etapas, para não bater sem querer. Nas outras
  áreas, o comportamento continua como estava — o pedido foi só
  nos Quadros.
- Etapas do quadro são fluxo: a ordem delas é o sentido e não se
  reordena como bloco.

## 9. Revisão do dia e Sua Vida em Semanas

- Revisão com três níveis e **quatro campos opcionais**: vale
  repetir / não repetir / **o que devo fazer para amanhã** /
  **anotações gerais** — histórico na mesma ordem.
- **Frase/reflexão no topo da Revisão**, como reflexão do dia
  anterior, **sempre com autor citado** e ponte com os dados da
  pessoa. Não é frase motivacional genérica solta.
- **Lembrete da Revisão programável na Personalização, padrão
  19h30:** notificação em cima, sem alerta na tela; tocando abre
  direto a Revisão.
- Sua Vida em Semanas sem explicação longa embaixo do quadro;
  respiração guiada depois dele (inspira 4, segura 4, expira 6),
  sem dado gravado.

## 10. Social: pessoas reais, privacidade e segurança

- **Comunidades, Marketplace, mensagens privadas e Juntos são
  interação entre pessoas reais no aplicativo real** — não são
  simulação e não saem na exportação. Fictício hoje é só o conteúdo
  de exemplo do protótipo; telas, regras, fluxos e tabelas dessas
  áreas ficam e ligam contas reais, com login, moderação e
  privacidade.
- **Perfil público nunca mostra finanças, metas nem hábitos.**
  Finanças também nunca em notificação nem em compartilhamento
  automático.
- **Incentivo é gesto de um toque**, constância visível, **sem feed
  de rolagem infinita**. Compartilhar vitória sempre passa pelo
  editar antes de publicar.
- Bloqueio vale para os dois lados; denúncia anônima para o
  denunciado e vira fila de moderação **antes** de abrir para gente
  de verdade; anti-golpe visível no Marketplace. Marketplace e
  Afiliados não se rotulam "Em breve".
- Desafios entre amigos com campos personalizáveis ao criar (só a
  atividade se escolhe; nome opcional da pessoa, meta na etapa Do
  seu jeito). Jogos abrem na tela de escolha (Quiz × Verdadeiro ou
  Mito).

## 11. Simulação: o que sai e não volta

- **O modo "Simulação" é só do protótipo, rodando aqui no Muse:**
  a pílula "Simulação" no cartão da chama, na Hoje
  (`settings.liveSimulation`), que ao clicar liga/desliga as
  respostas das pessoas fictícias, **não vai existir no aplicativo
  real e não deve ser refletida nem recriada a partir do arquivo de
  exportação** — nem o botão, nem o modo, nem o campo
  `liveSimulation`, nem respostas automáticas de pessoas inventadas.
- Sai inteiro na exportação, sem desmontar o resto: estado único,
  relógio da simulação, pessoas/postagens/produtos de exemplo,
  respostas fictícias e cenários de teste (`areas/simulacao*.ts(x)`,
  inventário em `areas/simulacao.ts`). **Conta nova nasce vazia.**
- O que fica é o comportamento: telas, textos, regras e fluxos. A
  simulação é a referência de comportamento; divergiu, ou é decisão
  registrada com o Maurício, ou é bug.
- Integração que não existe aqui **não se finge**: prévia rotulada
  onde a pessoa decide ("prévia do app real", "nada foi cobrado") e
  ponto de troca claro em `areas/conexoes.ts`. Importação por
  arquivo (.ics do Google Agenda, CSV do Google Sheets, com
  deduplicação) já é real e continua.

## 12. Assistente e voz

- Assistente pessoal **interativo, sem textão**: blocos
  coloridos/tocáveis, link para a área certa, percebe atraso e
  chama por notificação, lança entrada/saída por voz e ajuda a
  performar.
- **Nunca inventa número nem afirma que executou o que não
  executou**; lançar emite para a área dona. Contexto enviado é o
  mínimo necessário; dado do assistente não vira treino nem vai
  para terceiro sem base legal (LGPD).

## 13. Dados, banco e segurança

- **Toda linha de pessoa tem dono (`user_id`) e o servidor confere
  o dono em toda consulta** — id vindo do cliente não prova
  propriedade. O cliente nunca manda o estado inteiro no real:
  tabelas por área + API por módulo (`areas/modelo-dados.ts`).
- **Senha nunca guardada em texto**; token de integração e chave de
  pagamento só no servidor, cifrados, nunca no cliente nem no
  repositório. "Pagou" só vale vindo do webhook; preço, renovação e
  cancelamento claros antes de cobrar.
- Dia é data **no fuso da pessoa** ("hoje" nunca é a data do
  servidor); dinheiro é centavos inteiros; foto é arquivo próprio
  com chave na linha, nunca base64 na tabela, com tipo/tamanho
  validados e metadados de localização removidos.
- Unicidade anti-duplicação onde a simulação usa lista de chaves
  (hábito pontuado hoje, passo de meta, elogio, importação): vira
  índice único no banco. SQL com idempotência obrigatória,
  CHECK/UNIQUE/FK completos; ranking só com conta ativa e ranking
  ligado.
- **Excluir conta apaga/anonimiza tudo**, inclusive arquivos;
  denúncia/bloqueio sobrevivem anonimizados para moderação.
- **Estado/dado antigo sempre abre:** campo novo entra opcional com
  padrão na leitura; opção removida do catálogo é descartada e o
  espaço completa com o padrão.
- **Hospedagem decidida:** código-fonte no **GitHub**, banco de
  dados/informações no **Lakebase** (o Postgres dentro do
  Databricks, camada transacional — decisão de 21/12/2026). A
  linguagem do banco é **SQL** PostgreSQL, não CQL. **Nada de
  Delta, lote ou camadas/pipeline no aplicativo:** gravação direta
  nas tabelas, linha por linha, atômica, com `ON CONFLICT` contra
  duplicação simultânea e índices nos filtros principais. Delta
  só como sincronização futura para relatórios pesados. SQL único
  e por módulos (01 a 13) são o mesmo conteúdo: rode um ou outro,
  nunca os dois.

## 14. Código e estrutura (para o programador mexer o mínimo)

- **Tudo nasce em módulos separados por área, arquivo próprio**,
  pensando em virar aplicativo real; o `App` só liga estado e
  navegação. Arquivo que crescer a ponto de perder o contexto do
  topo se fatia — sem mudar visual nem comportamento no corte.
- **Sem código resumido/encurtado, sem abreviação nova, sem ponto
  sem saída** (botão sem ação, link morto, TODO escondendo
  comportamento) e **sem backend faltando sem ponto de conexão
  documentado**.
- Sem ciclo de tela: peça de tela recebe dado e callback por props,
  nenhuma área importa o App de volta. **Tipo compartilhado mora na
  área dona.** Régua separada de quem credita: a área emite o fato
  ("hábito feito") e recompensa/missão/corrente escutam — nenhuma
  escreve na tabela da outra.
- Contrato de cada arquivo em `MAPA-DE-MODULOS.md` (serve para /
  recebe / devolve / conversa com). Arquivo novo, renomeado ou com
  contrato mudado atualiza mapa, `areas/README.md`, fluxos e
  registro **na mesma leva** — documentos sempre em dia, sem
  acumular para depois.
- Toda lista de opções termina com **"adicionar uma nova"**, e a
  opção incluída fica salva para uso futuro.
- Pacote de exportação sai só pelo script único
  (`scripts/gerar-pacote.ts`), com manifesto SHA-256 e a trava do
  aviso do modo Simulação; fora sempre banco da simulação,
  dependências, builds, capturas e dado pessoal. **Nada é enviado
  ao sócio sem decisão do Maurício.**
- **Meu Ritmo é outro aplicativo** (versão individual, sem parte
  social): só mexer nele quando o Maurício pedir expressamente,
  nunca reproduzir automaticamente o que muda no Seu Ritmo.

## Ainda não é decisão (não travar, não decidir sozinho)

- **Banco já decidido (21/12/2026):** Lakebase/Postgres
  transacional. O que continua aberto é só a ativação no ambiente
  real (adaptador, credenciais no servidor, migração); conexão
  preparada e desativada nesta simulação, nenhum teste real feito.
- Valores comerciais: preço do Completo, bônus e descontos,
  comissão de afiliado — a estrutura (escala Simples × Completo)
  está fechada, o número não.
- Amigo mandar congelamento para o outro: em breve, regras a
  definir; hoje só menção na tela, sem envio implementado.
- Foco total controlando o aparelho de verdade (Não Perturbe,
  notificações, internet): depende de permissão/API do sistema;
  até lá, a lista manual é o caminho.
- Bateria completa de testes e regeneração dos pacotes: rodam
  quando o Maurício mandar, depois das alterações dele — não por
  conta própria no meio de uma leva.

## Checklist antes de mudar qualquer item daqui

1. O Maurício decidiu, com data e motivo? Se não, não muda —
   sugere e espera aprovação.
2. A mudança está registrada aqui, no registro de alterações e,
   se a tela promete, em `DATA-PLAN.md`/`FLUXOS.md`?
3. Teste da régua atualizado na mesma leva, se a regra tem teste?
4. Mapa de módulos e glossário acompanham, se arquivo ou nome
   mudou?
5. Simples e Completo conferidos, estado antigo abrindo e nada de
   simulação vazando para a exportação?
