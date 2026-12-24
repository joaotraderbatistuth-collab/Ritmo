# Seu Ritmo — documento de fluxos

Para o sócio/amigo que vai transformar esta simulação em
aplicativo real. Escrito em 20/12/2026. Este documento mostra
o **caminho completo de cada ação**: o que a pessoa toca, o
que o aplicativo confere, o que grava e o que aparece depois.
A regra de cada número mora no código citado; aqui fica a
ordem dos acontecimentos, para programar sem deduzir.

Documentos irmãos: `ENTREGA-AO-SOCIO.md` (o que aproveitar e
o que refazer), `O-QUE-NAO-PODE-MUDAR.md` (decisões do Maurício
que são regra do produto), `MAPA-DE-MODULOS.md` (contrato de cada
arquivo), `GLOSSARIO.md` (nome da tela × nome no código
× tabela futura), `client/src/areas/modelo-dados.ts` (o banco),
`client/src/areas/conexoes.ts` (integrações) e
`client/src/areas/README.md` (onde cada coisa mora).

## A simulação é separada e fica fora da exportação

Isto é um **protótipo funcional**, não o aplicativo. Tudo que
é simulação está isolado e marcado, e **não vai para o
aplicativo real**:

- Arquivos e constantes com "simulação", "seed" ou "exemplo"
  no nome ou no cabeçalho. Inventário completo, peça por peça,
  em `client/src/areas/simulacao.ts` (`PECAS_DE_SIMULACAO`).
- O estado único (`SimState`, salvo por `getSimulationState`/`saveSimulationState`),
  o relógio da simulação (`simDate`, botões "Simular amanhã" e
  "Próxima semana"), as pessoas fictícias e as respostas delas
  (`areas/simulacao-interacao.ts`), os dados de exemplo
  (`areas/simulacao-estado.ts`) e os **cenários de teste**
  (`areas/simulacao-cenarios.tsx`, em Eu → Geral → Simulação).
- Na exportação para programar o real, essas peças **saem**:
  conta nova nasce vazia, o tempo é o relógio de verdade no
  fuso da pessoa e quem responde é gente de verdade.
- **O modo "Simulação" é só do protótipo, aqui no Muse:** a
  pílula "Simulação" no cartão da chama, na Hoje
  (`settings.liveSimulation`), que ao clicar liga/desliga as
  respostas das pessoas fictícias, só existe rodando aqui.
  Essa função **não vai existir no aplicativo real** e não
  deve ser refletida nem recriada a partir do arquivo de
  exportação — nem o botão, nem o modo, nem o campo
  `liveSimulation`, nem respostas automáticas. Não há fluxo
  dela neste documento porque ela não é fluxo do produto.
  (Esclarecimento do Maurício, 20/12/2026.)
- O que **fica** da simulação é o comportamento: telas, textos,
  regras, réguas e os fluxos abaixo. Onde um fluxo tem uma
  parte que só existe no protótipo, ele está marcado
  **[simulação — fora da exportação]**.
- Os testes das regras (`tests/regras-criticas.test.ts`,
  rodar com `bun test`) ficam: eles protegem ponto, baú
  surpresa, congelamento e liberação progressiva no real
  também.

## Como ler cada fluxo

**Gatilho** (o toque) → **confere** (a régua) → **grava**
(o que muda) → **mostra** (o que a pessoa vê). No aplicativo
real, "grava" é escrita na tabela da área dona, com o evento
avisando as outras áreas (recompensas, missões, corrente) —
nenhuma área escreve na tabela da outra. Ponto é lançamento
(`point_entries`), nunca coluna solta; unicidade no banco
impede pontuar duas vezes pelo mesmo fato.

## 1. Marcar um hábito como feito

- **Gatilho:** tocar no hábito (Hoje, Hábitos, card "Perto de
  completar a semana" com "Fiz hoje", ou atividade registrada
  que marca o hábito ligado).
- **Confere:** já feito hoje? Tocar de novo desmarca. Ponto do
  hábito só uma vez por hábito por dia, até 5 hábitos
  pontuando por dia (`DAILY_POINT_CAPS.habit`).
- **Grava:** check-in do dia; `weekDone` da semana; ponto de
  ação +8 (`POINTS.habit`, via `applyGain` em
  `areas/recompensas.ts`); passo de meta ligada avança uma
  vez (com a marca de qual hábito e qual dia, para desmarcar
  desfazer só esse check).
- **Mostra:** hábito marcado, tracinhos da semana atualizados;
  se esse era o hábito que faltava para o combinado do dia,
  cai no fluxo 2.
- **Desmarcar:** tira o check-in e o passo da meta; ponto já
  creditado no dia não volta nem repete ao remarcar.

## 2. Fechar o dia (check-in) e a chama

- **Gatilho:** automático, quando os hábitos feitos do dia
  alcançam o combinado (padrão dois, personalizável, mínimo
  um — 1 hábito só, se a pessoa quiser — e máximo quantos
  ela quiser; mudar para três ou mais avisa que a partir de
  três começa a ficar muito hábito e pede certeza antes). A
  explicação da chama diz o padrão, que é personalizável, o
  mínimo e o máximo.
- **Confere:** bônus uma vez por dia (`closeRewardDate`):
  desmarcar e remarcar só reacende o indicador, sem repetir
  ponto, missão nem festa.
- **Grava:** dia fechado; corrente +1 dia; ponto de ação +20
  (`POINTS.closeDay`) mais bônus de marco de corrente quando
  cai em 7/14/30/60/100… dias (`STREAK_MILESTONE_BONUS`, esse
  é bônus: soma na planta, não vira ponto de ação nem de
  passe); missão "feche o dia" avança.
- **Mostra:** celebração do dia fechado e a chama do dia.
  **[simulação]** amigos fictícios podem elogiar o dia
  fechado; no real, elogio vem de gente.

## 3. Virada do dia e da semana

- **Gatilho:** no real, o relógio no fuso da pessoa.
  **[simulação — fora da exportação]** botões "Simular
  amanhã" / "Próxima semana" em Eu → Geral → Simulação.
- **Confere:** ontem fechou? Se não fechou e há corrente em
  jogo, arma a pergunta do congelamento (fluxo 4) — nada é
  gasto sozinho. Mudou o mês? Cota de congelamento renova,
  passe e pontos do mês recomeçam, recorrentes de finanças
  geram os lançamentos do período.
- **Grava:** hábitos liberados para o novo dia; na virada da
  semana, cada hábito fecha o tracinho (verde se cumpriu o
  combinado da semana, vermelho se não), missões da semana
  resetam e pontos da semana recomeçam.
- **Mostra:** aviso do novo dia/semana e, se for o caso, a
  pergunta do congelamento.

## 4. Congelamento da corrente

- **Régua** (`areas/congelamentos.tsx`): 2 por mês, renovados
  na virada e sem acumular; +1 guardado a cada baú aberto
  (fluxos 5, 6 e 7), que não vence. Ao usar, gasta primeiro o
  do mês, depois o guardado.
- **Gatilho:** a manhã seguinte a um dia que escapou, a tela
  pergunta: usar 1 congelamento e manter a corrente, ou
  recomeçar.
- **Grava:** usando, o dia escapado fica coberto e a corrente
  continua; recomeçando, a corrente zera (pontos do mês não
  zeram). Sem congelamento disponível, a corrente recomeça
  sem culpa — o aviso diz isso.
- **Em breve:** amigo mandar congelamento para outro — hoje a
  tela só menciona, sem botão; no real vira `freeze_transfers`
  no servidor, com unicidade por envio.

## 5. Planta sobe de nível e o baú do gratuito

- **Régua:** pontos acumulados definem o estágio da planta
  (Semente → Floresta Amazônica, `LEVELS` em
  `areas/gamificacao.tsx`). Planta nunca encolhe.
- **No gratuito (Simples):** subir de estágio rende um baú
  (Broto, Mudinha, Galhinho, Ramo e Árvore jovem — cinco baús)
  e, ao abrir, a pessoa **escolhe entre os módulos que ainda
  faltam** — área de baús, Foco do dia, Atividades, Revisão do
  dia e Sua Vida em Semanas — o que faz mais sentido para ela;
  o que sobrar fica para os próximos baús, sem ordem fixa
  (decisão do Maurício em 20/12/2026, à noite). A explicação
  disso mora no painel de baús embaixo na Hoje. Ranking,
  Marketplace e afiliados continuam só no Completo, fora da
  escolha (desafios e jogos também).
- **Gatilho:** o baú esperando aparece embaixo na Hoje; a
  pessoa toca em Escolher no módulo que quer.
- **Grava:** módulo liberado (`free_unlocks`), +1 congelamento
  guardado. Um baú por vez: o próximo só espera quando o nível
  dele chegar (`freeChestWaiting` em `areas/estado.ts`).
- **Mostra:** pop-up passageiro do que desbloqueou; o módulo
  passa a abrir de verdade. A ideia é escala, não salto: quem
  paga o Completo já conhece o caminho.

## 6. Baú surpresa de domingo

- **Régua** (`surpriseChestAvailable` em `areas/acesso.ts`):
  uma vez só, no Simples, no Galhinho, ainda havendo módulo
  para escolher nos baús, num domingo. Passou do estágio sem
  abrir, não volta.
- **Grava ao abrir:** semana em dobro — ponto de **ação** vale
  2x por 7 dias (bônus não dobra, para não virar fábrica de
  ponto) — e +1 congelamento guardado.
- **Mostra:** pop-up explicando o dobro e o congelamento.

## 7. Baú de recompensa (Completo)

- **Régua** (`rewardChests` em `areas/recompensas.ts`): um baú
  por nível da planta do Ramo em diante, e um a cada 12
  semanas seguidas de corrente fechada num mesmo hábito (só
  semana já fechada conta; somar hábitos não vale).
- **Grava ao abrir:** baú marcado como aberto e +1
  congelamento guardado. No Simples, recompensa não resgata
  nem avisa, mas o progresso fica e credita ao entrar no
  Completo — alternar de modo nunca apaga progresso.

## 8. Concluir tarefa / cartão de quadro

- **Gatilho:** concluir na lista de Tarefas, no quadro ou na
  matriz de Eisenhower (os três são o mesmo cartão). Dentro do
  quadro, na lista simples, só a bolinha de check marca ou
  reabre — tocar no nome do cartão não marca nada — e as
  setinhas de voltar/avançar de etapa ficam embaixo do nome,
  longe da bolinha, para mover não bater no check sem querer
  (20/12/2026).
- **Confere:** cartão com quadrante pontua +3, uma vez por
  tarefa por dia, até 5 por dia; sem quadrante, não pontua
  aqui (pode virar conquista compartilhada nos Quadros).
- **Grava:** cartão na etapa Feito com a data; ponto e missão
  de tarefas; tarefa ligada a meta avança o passo.
- **Mostra:** tarefa concluída sai da lista de Tarefas; embaixo
  da matriz fica só o link "Clique aqui para ver as tarefas
  concluídas (N)", que abre a página própria das concluídas
  (20/12/2026), com filtro por mês (pela data de conclusão;
  sem data registrada cai em "Sem data registrada"), etiqueta,
  classificação da matriz e área/quadro (área só no Completo).
  Lá, tocar numa concluída reabre e excluir pede confirmação.
  Na Hoje, as feitas de hoje continuam no bloco do dia.

## 9. Registrar atividade

- **Gatilho:** lançar à mão em Atividades ou sincronizar do
  Strava. **[simulação]** atividades de exemplo do Strava e o
  "conectar" em prévia; no real, OAuth + webhook
  (`areas/conexoes.ts`). Importação por arquivo (.ics/CSV) já
  é real e fica.
- **Confere:** prêmio de prova uma vez por dia — Strava
  (comprovada) +15, lançada à mão +6.
- **Grava:** atividade; hábito ligado marcado (fluxo 1); meta
  ligada avança; cartão ligado fecha.
- **Mostra:** atividade na lista e nos resumos da semana.

## 10. Foco rápido (Pomodoro)

- **Gatilho:** abrir a área já traz a primeira pergunta, o
  vínculo da sessão (ver 18.1); escolher a duração e começar;
  o timer conta em qualquer aba.
- **Confere:** não conclui antes do tempo; parar antes é
  cancelar sem registro. Ponto por duração (10 min +3,
  25 min +8, 50 min +15), teto de 15 por dia.
- **Grava:** sessão de foco concluída e o ponto; missão de
  foco avança. "Entender a técnica Pomodoro" é tutorial, não
  fluxo de dados.
- **Foco total (20/12/2026):** começar ciclo novo (botão da
  tela, "Focar agora", "Iniciar agora o Pomodoro") passa antes
  pelo aviso "desligue tudo que tire seu foco", com a lista
  marcável do que fazer no celular (Não Perturbe, silencioso
  sem vibração, internet desligada, aplicativos fechados,
  celular longe da mão); confirmar começa, voltar não começa
  nada. Na Personalização, "Foco total no Pomodoro" escolhe
  automático (padrão) ou tudo manual: no automático, os avisos
  internos (assistente, mensagem privada, lembrete da Revisão,
  baú, pontos, aviso da tela) ficam silenciados enquanto o
  ciclo roda — a mensagem/cobrança fica guardada, só não chama;
  pausou, voltam; o lembrete da Revisão espera sem gastar o
  aviso do dia. No manual, nada é desativado sozinho. "Mais uma
  sessão" é continuação e não repete o aviso; por voz, o aviso
  abre na tela do mesmo jeito, com o resumo falado na resposta,
  e só começa na confirmação. A simulação não controla Não
  Perturbe, notificações nem internet do aparelho — lista
  manual cobre; no real, ponto de conexão com o sistema do
  celular. Regras em `areas/foco-total.ts`, aviso em
  `areas/foco-total-aviso.tsx`, ajuste em
  `settings.focusTotalMode`.

## 11. Meta maior (21/90/365) e passo de meta

- **Gatilho:** criar meta no formulário em passos (prazo,
  nome, por quê, hábitos ligados); a IA ajuda com o plano e a
  pessoa ajusta. Hábito criado na hora já nasce ligado; meta
  criada na hora no formulário de hábito já volta ligada.
- **Confere:** passo concluído pontua +5 uma vez, sempre
  (não é por dia). Hábito feito avança o passo ligado uma
  vez, com unicidade.
- **Grava:** meta, passos e ligações (`goals`, `goal_steps`,
  `goal_habits`); faixa curto/médio/longo deriva do prazo.
- **Mostra:** meta na faixa dela, com a cor do prazo, constância
  dos hábitos ligados e o que falta.

## 12. Revisão do dia

- **Gatilho:** abrir em Ferramentas (no gratuito, depois do
  baú dela; no Completo, sempre).
- **Grava:** energia, humor, se fez o que planejou e os campos
  do dia, um registro por dia (`daily_reviews`), com histórico
  embaixo; +5 pontos uma vez por dia; missão de revisão avança.
- **Mostra:** no Painel interativo, o painel Revisão do dia
  traz o gráfico de linhas dos últimos 7 dias com humor,
  energia e planejado variando, um em cada cor.

## 13. Incentivar e elogiar (Juntos)

- **Gatilho:** um toque no incentivo da vitória de alguém;
  elogio no perfil da pessoa.
- **Confere:** incentivar +2 por pessoa por dia, até 5
  pontuando; elogiar +2 para quem dá e +5 para quem recebe,
  uma vez por tipo e pessoa.
- **Grava:** incentivo/elogio e os pontos dos dois lados.
  **[simulação]** as pessoas e as respostas são fictícias e
  só respondem ao que a pessoa faz, uma vez e com contexto;
  no real, é gente de verdade pelo servidor.
- **Privacidade:** perfil público mostra chama, planta,
  ranking, selos e elogios — nunca finanças, metas nem hábitos.
- **Compartilhar vitória:** tocar em compartilhar (hábito,
  cartão ou atividade) **não publica direto**: abre a área de
  editar a vitória já preenchida com as informações dela, com
  opção de pôr foto e ajustar o texto antes de publicar.

## 14. Desafios, jogos, comunidades e Marketplace (Completo)

- Desafio entre amigos: entrar, cumprir a régua do desafio,
  bônus uma vez. **Ao criar, escolhe-se só a atividade**
  (20/12/2026): correr, ciclismo, caminhada, natação, treino e
  força, movimento qualquer — ou criar uma nova. Sem nome fixo
  tipo "corrida 20 km": o cartão da atividade não mostra
  distância, o nome do desafio é opcional e da pessoa (vazio,
  vira "tempo de atividade") e a meta aparece só na etapa Do
  seu jeito, como sugestão ajustável. Foco, tarefas, incentivos,
  revisões, elogios e pontos não são mais oferecidos ao criar
  (continuam medindo desafios antigos). **Campos
  personalizáveis ao criar** (20/12/2026):
  meta total escolhida (na corrida, a distância total do
  período), regularidade (1x na semana até todo dia, ou no seu
  ritmo) e quanto de cada vez (ex.: distância de cada corrida);
  regularidade × de cada vez calcula a meta do plano
  (`planTarget` em `areas/desafios-regras.ts`). No combinado de
  cada um, a regularidade da semana também é escolha da pessoa,
  sem mudar a meta do hábito. Mesmo tempo e atividade com meta
  ou regularidade diferentes é outro desafio, e pode.
- Jogos **abre na tela de escolha** (20/12/2026): dois cartões
  grandes, **Quiz** ou **Verdadeiro ou Mito**; tocar entra no
  jogo e "Trocar de jogo" volta para a escolha. Os dois jogos:
  duelo de quiz (perguntas versionadas no
  servidor no real) e **Verdadeiro ou Mito** (20/12/2026, módulo
  `areas/verdadeiro-ou-mito.tsx`): cartas de saúde, treino e
  hábitos para arrastar (direita = verdade, esquerda = mito,
  botões de apoio), explicação depois de cada resposta para
  aprender, revisão do que escapou no fim, sozinho (+2 por
  acerto) ou com amigo no mesmo baralho (régua do duelo).
  **[simulação]** desafios, perguntas e cartas de exemplo; o
  amigo responde ao final da partida.
- Praça: Comunidades (fórum, tópicos, comentários, enquetes)
  e Marketplace (anúncios e interesses), com bloquear e
  denunciar valendo para os dois lados e fila de moderação
  **antes** de abrir para gente de verdade.
  **[simulação]** conteúdo de exemplo dos dois. No topo da
  Praça, o card de escolher (Comunidades verde × Marketplace
  laranja) troca a explicação da área escolhida e os dois
  botões simples embaixo dela, **sem a tela subir ao topo**.

## 15. Finanças

- **Gatilho:** lançar entrada/saída, recorrente, orçamento por
  categoria; importar CSV do Google Sheets já funciona de
  verdade, com deduplicação.
- **Grava:** lançamento em centavos inteiros no real; saldo ×
  mês derivados; recorrente gera os lançamentos na virada.
- **Privacidade:** finanças nunca aparecem no perfil público,
  em notificação nem em compartilhamento automático.
- **Painel Financeiro (Painel interativo):** entrou, gastou, o
  percentual do que entrou já saiu e a **categoria que mais
  pesou no mês** (valor e fatia dos gastos), já na barrinha
  minimizada e destacada no detalhe expandido, na mesma régua
  das Finanças (`monthCategorySpending` em
  `areas/financas-regras.ts`). Valores ocultos escondem
  também a categoria na barrinha.

## 16. Modos Simples e Completo

- Começa no **Simples gratuito**. No Simples, cada área mostra
  só o que é dela no gratuito (ex.: Juntos é só Vitórias, sem
  falar de Desafios e Jogos); o resto chega pelos baús
  (fluxo 5) ou pelo Completo.
- **Completo** é assinatura paga confirmada no servidor no
  real (webhook de pagamento; "pagou" só vale vindo dele).
  **[simulação]** alternar no topo é prévia, sem cobrança.
- Alternar nunca apaga progresso nem escolha salva (ex.: forma
  de lista de cada área).
- **Card inicial do Simples próximo do Completo**
  (20/12/2026, noite): mesma estrutura, tamanhos e ordem no
  compatível. Ranking bloqueado com cadeado na mesma pílula
  e lugar do Completo, sem clicar; broto de verdade,
  desenhado no estágio real com o nome dele, sem texto
  substituto (a página Minha evolução fica no Completo);
  tempo vivido bloqueado no mesmo formato até o baú de Sua
  Vida em Semanas abrir (último baú do gratuito, ao virar
  Ramo — não é "somente versão paga"); chama, Tutorial,
  Simulação e Foco do dia iguais nos dois modos.

## 17. Saiba mais de cada área

- Toda área/ferramenta abre com explicação simples no topo,
  botão de adicionar logo abaixo (onde há o que adicionar) e
  os itens. **Sem** link "Ver explicação detalhada" e **sem**
  explicação detalhada no final da área.
- O botãozinho **Saiba mais** no canto do topo abre o Saiba
  mais completo daquela área, com duas abinhas de papéis
  separados: **Explicação detalhada** explica o porquê (o que
  é, para que serve, as regras, sem nenhum "toque em") e
  **Como usar** é só o passo a passo de botões, na ordem de
  mexer. Conteúdo em `areas/tutoriais.tsx`; botão e janela em
  `areas/compartilhado.tsx`. "Entender a técnica Pomodoro" e
  "Entender a matriz de Eisenhower" são botões chip com as
  mesmas duas abinhas. O **tutorial inicial** (primeiro
  acesso) é separado do Saiba mais por área — não misturar.

## 18. Assistente e voz

- Conversa e plano de meta rodam no servidor com schema
  validado (`server/src/areas/`). O assistente nunca inventa
  número nem afirma que executou o que não executou; lançar
  pelo assistente emite para a área dona, que grava pelo fluxo
  normal dela. Cobrança agendada e push são do servidor no
  real. **[simulação]** cobrança por timer com o aplicativo
  aberto.
- Entrar no Assistente é **sempre conversa nova, tela nova**:
  nunca volta para a conversa que estava aberta; a anterior
  fica salva na lista de conversas (gaveta no celular, fixa na
  tela maior) e só reabre tocando nela. Casca vazia (só a
  abertura, sem fala da pessoa) é substituída, para a lista não
  empilhar "Nova conversa" vazia a cada entrada.
- Nas Ferramentas, o Assistente **não é fixo**: entra na ordem
  salva como qualquer ferramenta (nasce primeiro sem ordem
  salva; régua em `areas/ferramentas-ordem.ts`).

## 18.1 Foco do dia × Foco rápido (Pomodoro)

- A explicação do topo da ferramenta Foco do dia tem uma parte
  do Pomodoro (25 minutos de foco numa coisa só, 5 de descanso,
  cada ciclo fechado é 1 Pomodoro) com o botão com ícone
  "Iniciar agora o Pomodoro" (pílula pequena em cor suave,
  sem botão largo); na linha do foco no card inicial da Hoje,
  o "Focar agora" é um linkzinho discreto na linha de apoio
  (tipo · Focar agora). Com foco pendente, os dois abrem o
  Foco rápido direto no relógio/ciclo, já ligado àquela
  tarefa ou hábito
  (`focusTimer.dailyFocus`) e começam o ciclo na duração
  escolhida; sem foco (ou já cumprido), o botão da explicação
  abre o ciclo solto. Já havendo ciclo, liga sem reiniciar
  (solto, só abre a tela). No Simples, explica que o Foco
  rápido é do Completo.
- Dentro do Foco rápido, ao abrir/iniciar uma sessão sem
  vínculo, a **primeira pergunta** é o vínculo dela: havendo
  Foco do dia pendente, pergunta primeiro "Quer atribuir esta
  sessão ao seu Foco do dia?", com "Atribuir a outra tarefa ou
  hábito" embaixo (lista de pendentes, tarefa laranja e hábito
  verde, sem o próprio foco); sem foco escolhido (ou já
  cumprido), pergunta genericamente "Quer vincular alguma
  tarefa ou hábito a esta sessão?". **Vínculo nunca é
  obrigatório**: "Não vincular, só focar" sempre está lá, e
  iniciar sem responder vai solto. Respondendo com sessão já
  rodando solta, o vínculo vale para ela sem reiniciar o
  tempo; antes de iniciar, vale para a sessão que vai começar.
- No fim do ciclo vinculado, **nada fecha nem marca feito
  sozinho**: pergunta "concluiu aquilo ou precisa de mais uma
  sessão?", com as duas opções claras. "Concluí" marca a
  pendência vinculada (sendo o Foco do dia, marca nos dois
  lados); "Mais uma sessão" começa outro ciclo vinculado, na
  mesma duração. A sessão registrada guarda no histórico a que
  foi atribuída (foco do dia, tarefa ou hábito).

## 19. Backup, estado antigo e cenários de teste

- Exportar/importar backup continua funcionando no protótipo;
  importar arquivo que não é backup não altera nada.
- Estado antigo sempre abre: campo novo entra opcional com
  padrão na leitura; opção removida do catálogo completa com o
  padrão. No real, isso vira migração de banco — a promessa
  ("dado antigo abre") é a mesma.
- **[simulação — fora da exportação]** cenários de teste em
  Eu → Geral → Simulação arrumam o estado para a regra difícil
  aparecer (fluxos 4, 5 e 6) sem jogar semanas. Saem inteiros
  na exportação, junto do resto da simulação.

## 20. Painéis, menu de baixo, fonte e rolagem

- **Painel interativo (só Completo):** explicação genérica
  separada em cima e, logo abaixo, os Painéis um embaixo do
  outro. O **Cumprimento de hábitos é o primeiro** de partida;
  todos nascem minimizados numa barrinha com a informação
  importante (menos o Cumprimento, que nasce aberto) e tocar
  expande o detalhe completo com ações ali mesmo
  (`areas/paineis-detalhados.tsx`). **Reordenar** e
  **Minimizar todos** ficam lado a lado; **Personalizar** no
  fim leva à Personalização, onde cada painel liga/desliga,
  muda quem começa expandido e reordena — sem quantidade de
  blocos. Junções e limpezas de 20/12/2026: Tarefas+Matriz
  (prazo fatal destacado e a **representação da matriz 2×2
  mantida no card**), **Atividades+Semana juntos** num painel
  só (gráfico do percentual por dia e a Semana em números
  dentro: check-ins, tarefas e revisões), Metas só com o
  percentual das metas, Revisão com gráfico; o **percentual
  do Perto de completar fica sozinho** no Cumprimento de
  hábitos, sem misturar com os outros números; fora
  Comunidades, Chama/Constância/Planta
  (mora em Conquistas), Foco rápido, Vitórias de hoje e
  Desafios (mora no Juntos). Padrão de **7 painéis** com o
  **Sua vida em semanas** por último (20/12/2026): semanas
  vividas, restantes e percentual na barrinha e no detalhe,
  botão para o quadro completo e botão para a respiração
  guiada (abre a tela da vida já na respiração). Correção de
  20/12/2026 (ele não via o painel): quem já tinha os painéis
  salvos numa disposição cheia ganha o painel no fim do
  Painel interativo na abertura, uma vez só (migração v13),
  com um espaço a mais — sem tirar nem reordenar painel
  nenhum; depois, desligar na Personalização fica desligado.
- **Menu de baixo:** barra reta e sofisticada, abas Hoje,
  Juntos, **"+" bem no meio**, Praça e Ferramentas — ordem que
  não muda. O "+" é maior e mais robusto que os outros, com
  degradê, moldurinha na cor da base por trás e efeito 3D;
  Juntos aproximado do Hoje e Praça das Ferramentas para abrir
  espaço no centro. Tocar numa aba marca embaixo e muda a cor
  dela. O padrão clássico anterior volta na Personalização
  (`settings.bottomMenuStyle`).
- **Fonte padronizada no aplicativo inteiro** (Juntos,
  Ferramentas e Praça conferidos área por área em
  20/12/2026): uma escala só (`client/src/theme.css`) e papéis
  fixos — título de aba/página `text-2xl` extrabold, parte da
  aba `text-xl` extrabold, seção `text-lg` extrabold com apoio
  `text-sm`, cartão `text-base`, corpo `text-base`, apoio
  `text-sm`, legenda `text-xs`, selo `text-2xs`. Nenhum
  tamanho avulso fora da escala.
- **Clicar não sobe ao topo:** trocar de parte dentro da mesma
  tela (Vitórias/Desafios/Jogos no Juntos, Comunidades/
  Marketplace na Praça), abrir/voltar da página de uma meta,
  de uma comunidade e de um tópico, expandir/minimizar painel
  e ajustar na Personalização mantêm a posição onde a pessoa
  clicou (`areas/rolagem.ts` guarda e repõe). Só navegação
  para outra tela — trocar de aba ou abrir uma ferramenta —
  abre do topo, e revelar um formulário que nasceu longe do
  botão leva até ele, senão ele nasce invisível.
- **Planta:** desenhos das etapas no mesmo capricho das chamas
  (halo, copa em camadas com degradê/brilho/orvalho, sombra no
  chão), crescendo com o nível e nunca retroagindo.
- **Sua Vida em Semanas:** sem explicação longa embaixo do
  quadro; depois dele, reflexão curta e **respiração guiada**
  de 1 minuto (inspira 4, segura 4, expira devagar 6) com o
  gráfico da onda, o orbe expandindo no ritmo e uma afirmação
  positiva trocando a cada ciclo (`areas/respiracao.tsx`, sem
  dado gravado).
- **Modo Simples: área paga não some** (20/12/2026): toda área
  só do Completo aparece **bloqueada** — ícone clarinho/apagado,
  cadeadinho, escrito **"Bloqueado · somente versão paga"** e
  **não clicável** (`AreaPagaBloqueada`/`TextoBloqueado` em
  `areas/compartilhado.tsx`). Vale na Praça (Marketplace), no
  Juntos (Desafios e Jogos), nas Ferramentas (Assistente
  pessoal, Quadros e Foco rápido, na seção "No Completo, a
  versão paga"), na Hoje (Ranking, Painel interativo e atalhos
  pagos), no Eu (Conquistas; a Personalização abre nos dois modos, com etiquetas/painéis/opções do + bloqueados no Simples) e na **busca**
  (resultado bloqueado, Enter nunca cai nele). Atividades,
  Revisão do dia e Sua Vida em Semanas são brindes de baú do
  gratuito, explicados na seção dos baús — não áreas pagas.
- **Salvamento sem faixa vermelha à toa** (20/12/2026): um
  salvamento por vez, mudanças agrupadas (só o estado mais novo
  fica pendente), nova tentativa automática até 4 vezes com
  espera crescente e a faixa "Não consegui salvar agora" só
  depois de falhar de verdade — com botões "Tentar salvar
  agora" e "Fechar aviso". Pacote grande demais encolhe
  tirando as maiores fotos do envio em vez de nunca salvar;
  teto do servidor em 20 milhões de caracteres.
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

## Atualização da auditoria completa (20/12/2026, leva final aprovada)

- **Clicar não sobe ao topo, em tudo:** mecanismo único em
  `areas/rolagem.ts` (`preserveScrollDuring` ancorado no botão
  clicado, tempos de reposição 150/420 ms), usado na Hoje
  (Dia × Painel, recolher, reorganizar), nas Ferramentas
  internas, no Eu, em Metas e na lista simples. Trocar de aba
  e abrir ferramenta continuam abrindo do topo; **voltar** de
  ferramenta repõe a posição de onde a pessoa saiu (pilha de
  rolagem em `areas/app-nucleo.ts`), inclusive da Personalização em
  overlay. Teste estrutural em `tests/auditoria.test.ts` falha
  se alguma área inventar `scrollTo` próprio.
- **Acesso num módulo só:** `areas/acesso.ts` guarda a régua
  Simples × Completo, baús do gratuito (escolha entre os
  módulos que faltam, sem ordem fixa), semana em dobro e a
  régua escrita de personalização: **aparência é grátis**
  (claro/escuro, texto maior, menu inferior), **organizar é
  pago** (etiquetas, painéis/cartões, opções do +). No Simples
  a Personalização abre; seção paga aparece bloqueada, sem
  sumir e sem clicar — inclusive botão Personalizar e cartão
  pago da Hoje, que antes sumiam.
- **Modo claro:** escolha em Personalização → Do seu jeito,
  grátis nos dois modos, nada novo na tela inicial. Cores
  semânticas centralizadas em variáveis (`theme.css` +
  `areas/tema.ts`, com paleta espelho para teste de contraste
  WCAG); cor escolhida pela pessoa continua dado dela.
  Estado antigo sem o campo abre no escuro.
- **Revisão do dia com quatro campos opcionais, nesta ordem:**
  o que fiz hoje que vale repetir e torna as outras coisas
  mais fáceis; o que fiz hoje que não devo repetir; **o que
  devo fazer para amanhã** (`nextStep`); **anotações gerais**
  (`notes`). Histórico na mesma ordem.
- **Foco do dia (novo):** opcional, não é para todo dia — é
  para o dia em que a pessoa precisa mesmo fazer uma coisa e
  quer ela aparecendo logo de primeira; aí marca como foco
  uma tarefa ou hábito que já existe
  (`areas/foco-do-dia-regras.ts` + `areas/foco-do-dia.tsx`,
  tabela futura `daily_focuses`). Na Hoje, linha fina logo
  abaixo do card principal da chama, check à direita; sem
  foco, a linha convida a escolher. Marcar sincroniza o item
  ligado (tarefa conclui, hábito marca hoje; meta registra o
  foco feito sem concluir a meta maior). Horário da cobrança
  escolhido na ferramenta (padrão 18:00); no fim do dia, se
  ainda não estiver feito, o assistente cobra na conversa com
  pergunta respondível clicando ("já fiz" marca e sincroniza).
  Grátis nos dois modos. Voz: "foco do dia" abre a ferramenta.
  Check no tamanho exato do check dos hábitos (h-7 w-7).
  Selecionar também pelo card/expandido de hábito ou tarefa
  (Hoje, Hábitos, matriz, Quadros); na lista simples, não.
  Cumprido, embaixo da linha aparece o convite opcional
  "Quer escolher mais um foco para hoje?": tocar abre a
  seleção entre pendentes e a linha passa a mostrar só o
  novo foco (o cumprido continua riscado onde foi feito);
  ignorar mantém tudo. **Na Revisão do dia**, a seção do
  foco mostra cumprido ou não: cumprido oferece compartilhar
  a vitória no Juntos editando antes de publicar (nunca
  direto); não cumprido pergunta se mantém como foco de
  amanhã, com ação de manter.
- **Uniformização:** escala única de ícone/círculo em
  `areas/tema.ts`, com teste que varre as áreas; selo
  bloqueado mais legível; foco de teclado visível nos dois
  modos; nome pessoal não nasce mais fixo no código (padrão
  "Você", nome salvo preservado); contexto do assistente
  mínimo (tetos por lista, sem motivo da meta, sem nome de
  planilha, sem texto da revisão).
- **Módulos novos/fatiados:** `acesso.ts`, `tema.ts`,
  `hoje-componentes.tsx`, `eu-conta-backup.tsx`,
  `eu-personalizacao.tsx`, `ferramentas-foco.tsx`,
  `foco-do-dia-regras.ts`, `foco-do-dia.tsx`. Ações do servidor
  renomeadas sem abreviação: `getSimulationState`,
  `saveSimulationState`, `resetSimulationState`.
- **Testes:** `tests/regras-criticas.test.ts` +
  `tests/auditoria.test.ts` (rolagem, acesso, tema/contraste,
  escala de ícones, Revisão, Foco do dia, backup
  válido/inválido, nome longo, contexto do assistente).
  Rodar com `bun test`.


## 18.2 Frase na Revisão e lembrete (20/12/2026)

- A frase motivacional saiu do card inicial da Hoje (o Foco
  do dia continua dentro dele, sem a frase acima) e mora no
  topo da Revisão do dia: escolhida pelo dia anterior
  registrado (revisão anterior, foco daquele dia, hábitos),
  autor sempre citado, ponte com os dados da pessoa.
- Lembrete da Revisão: horário programável na
  Personalização (padrão 19:30), notificação lá em cima sem
  alerta na tela, uma vez por dia se a revisão não foi feita;
  tocar abre direto a Revisão, sem abrir o assistente.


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

Reler linha por linha os módulos novos e consolidar o que as
levas do dia criaram, nos termos da auditoria completa:

- **Juntos:** o topo começa com a **explicação genérica** do
  Juntos (parte social, acompanhar a turma e incentivar, sem
  rolagem infinita e sem comparação) e só depois detalha cada
  parte na cor dela — Vitórias verde, Desafios dourado, Jogos
  roxo. No Simples, genérica + detalhe só das Vitórias, sem
  prometer Desafios/Jogos (bloqueados como Completo).
- **Menu inferior:** ícones de Hoje, Juntos, Praça e
  Ferramentas um pouquinho maiores, todos do mesmo tamanho e
  bem distribuídos nas colunas, sem espaço vazio; texto como
  estava; botão "+" com tamanho e posição mantidos, alinhado
  pelo centro com os botões menores.
- **Matriz (cores finais, valendo sobre menções anteriores):**
  vermelho bem vívido `#ff0000`, laranja normal `#ff8c00` sem
  confundir com vermelho e amarelo bem mais claro `#ffe873`,
  definição única em `areas/quadros-regras.tsx`.
- **Blocos ordenáveis (lista completa):** Tarefas, Revisão,
  Atividades, Finanças, Foco rápido, Foco do dia, Minha
  evolução, Sua Vida em Semanas e Eu (Geral e Conquistas),
  ordem salva em `settings.toolBlockOrder`, explicação fixa,
  bloco fora da tela guardando o lugar. Em Tarefas,
  "Reordenar blocos" à esquerda e ícones de visualização à
  direita, na mesma linha.
- **Painel fixado:** integrado à explicação simples como um
  bloco só, sempre aberto (de partida Cumprimento de
  hábitos); troca na Personalização por "Fixar no início";
  desligar o fixado passa o lugar ao próximo ativo.
- **Registrar direto:** clicou em registrar, cai direto na
  parte de registrar (Revisão por lembrete/+/histórico,
  Atividades, lançamento das Finanças), sem ir para cima;
  abrir a área pelo menu continua do topo. Clicar dentro da
  mesma tela nunca sobe ao topo (`areas/rolagem.ts`).
- **Revisão simplificada:** explicação só do que é, o que
  marcar em Energia/Humor/Consegui fazer o que planejei hoje
  (cada palavra na cor dela, com exemplozinho) e campos
  opcionais; embaixo a frase e depois o restante.
- **Foco do dia e Foco total:** como nos fluxos 10 e 18.1;
  modo claro e Simples × Completo como já registrado.

## Sugestões da auditoria aplicadas (20/12/2026, noite)

- **Abertura:** Hoje imediata; outras abas e telas
  sobrepostas avaliam o módulo na primeira abertura, com
  pré-carga no toque/foco e altura reservada — abrir,
  voltar e clicar continuam exatamente como consolidado
  (aba/ferramenta nova do topo, voltar repõe, clicar não
  sobe). Download em pedaços por aba é do aplicativo real.
- **Leitor de tela/teclado:** troca de aba é anunciada,
  "Pular para o conteúdo" aparece no foco do teclado,
  Personalização sobreposta recebe o foco e Escape volta
  devolvendo o foco a quem abriu, sem rolar.
- **Participar da comunidade:** sobre a capa e na lista,
  botão dourado; dentro da comunidade, verde largo.
- **Aparelho (só no real):** cobrança do Foco do dia e
  lembrete da Revisão com o aplicativo fechado, e Foco
  total com Não Perturbe — contratos em
  `areas/conexoes.ts`; na simulação nada disso é fingido.

## Card inicial do Simples próximo do Completo (20/12/2026, noite)

Como no fluxo 16: ranking bloqueado com cadeado no mesmo
lugar/formato, broto de verdade no estágio real com o nome
dele e tempo vivido bloqueado no mesmo tamanho até o baú
abrir. Completo e consolidado sem mudança. 133 testes
verdes.

## Hoje do Simples com alternador (20/12/2026, noite)

Na Hoje do Simples, alternador igual ao do Completo: Dia
de hoje um pouco maior e selecionado (é onde a pessoa
está); Painel interativo menor, bloqueado com cadeado e
escrito Bloqueado, sem clique para usar — tocar não abre
painel nenhum, painéis só no Completo. No card inicial,
Sua Vida em Semanas bloqueada com o cadeadinho na frente
do nome, antes dele e pertinho; tracinhos embaixo nas
cores de cada época da vida, apagados com transparência,
sem preenchimento de progresso. 134 testes verdes.

## Atalhos do Simples: só 8 (20/12/2026, noite)

Hoje do Simples com 8 atalhos: 4 liberados mais úteis
(de partida Metas, Hábitos, Tarefas e Finanças) tocáveis e
4 bloqueados — Marketplace, Afiliados, Ranking e Desafios
— escritos Bloqueado, visível, com cadeado, sem clicar.
Personalização do Simples escolhe os 4 liberados, sem Mais
atalhos; Completo sem mudança. 135 testes verdes.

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

## Demonstração pública e banco de dados (20/12/2026, noite)

A demonstração pública (vitrine na internet) é a mesma interface da
simulação, com dados fictícios e zero salvamento: tocar, marcar check
e navegar funciona, recarregar volta ao começo. Ela é republicada a
cada alteração relevante para não divergir da simulação — a auditoria
comparativa de 20/12/2026 corrigiu o broto que aparecia bloqueado na
vitrine por pacote antigo. A prévia interativa das bloqueadas vale
igual nos dois.

Banco do aplicativo real: SQL PostgreSQL no Lakebase (o Postgres
dentro do Databricks, camada transacional), arquivo único e por
módulos por área em `banco-de-dados/` (01 a 13); código-fonte no
GitHub e dados no Lakebase. Nada de Delta, lote ou camadas no
aplicativo: gravação direta na tabela, linha por linha, atômica.
SQL não é CQL (CQL é do Cassandra).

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
views); variante decidida em 21/12/2026: Lakebase/Postgres transacional.
Nada enviado a ninguém.

## Auditoria estática do prompt menor (20/12/2026, noite)

Os fluxos acima ganharam IDs estáveis (`FL-001` a `FL-022`) em
`docs/FLUXOS.md`, usados também na matriz (`docs/MATRIZ.csv`), no
relatório (`docs/AUDITORIA.md`) e no PDF visual. Foco do dia continua
sendo tarefa ou hábito pendente, meta não entra na escolha; o mapa de
dados foi corrigido para dizer isso igual ao SQL e à régua. Conexão
futura com o banco (FL-022) está preparada e desativada: nenhum botão
na tela, nenhum cliente criado, nenhuma conexão aberta nesta revisão
estática.
