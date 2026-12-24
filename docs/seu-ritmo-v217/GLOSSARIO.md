# Seu Ritmo — glossário de nomes

Para o sócio/amigo não se perder entre o nome que a pessoa vê
na tela (português), o nome no código (parte em português,
parte em inglês) e a tabela futura no banco. Escrito em
20/12/2026. O desenho completo do banco está em
`client/src/areas/modelo-dados.ts`; os fluxos, em `FLUXOS.md`.

Regra de leitura: **tela** é o nome do produto e não muda sem
decisão do Maurício; **código** é onde a coisa mora hoje;
**tabela** é o nome no aplicativo real.

## Áreas e telas

| Na tela | No código | Tabela futura |
|---|---|---|
| Hoje | `areas/hoje.tsx` + `hoje-blocos.ts` + `hoje-catalogo.ts` | `user_settings` (cartões/atalhos) |
| Hábitos | `areas/metas-habitos.tsx` (`Habits`), `habitos-tipos.tsx`, `habitos-formulario.tsx`, `habitos-calendario.tsx` | `habits`, `check_ins`, `streaks` |
| Metas (maiores, 21/90/365) | `areas/metas-habitos.tsx` (`Goals`), `metas-regras.ts`, `metas-formulario.tsx`, `metas-tipos.ts` | `goals`, `goal_steps`, `goal_habits` |
| Tarefas / Quadros / Matriz de Eisenhower | `areas/ferramentas.tsx` (telas), `areas/quadros-regras.tsx` (régua) | `boards`, `board_stages`, `cards` |
| Finanças | `areas/ferramentas.tsx` (tela), `financas-regras.ts`, `financas-tipos.ts` | `finance_entries`, `finance_categories`, `recurring_series`, `finance_budgets` |
| Atividades | `areas/atividades.tsx`, `atividades-tipos.ts` | `activities`, `activity_types`, `integrations` |
| Foco do dia | `areas/foco-do-dia.tsx`, regras em `areas/foco-do-dia-regras.ts` | `daily_focuses` |
| Foco rápido (Pomodoro) | `areas/foco.ts`, tela em `areas/ferramentas-foco.tsx` | `focus_sessions` |
| Revisão do dia | `areas/diario-revisao.tsx`, `revisao-regras.ts` | `daily_reviews`, `review_options` |
| Sua Vida em Semanas | `areas/vida-em-quadrinhos.tsx` | `life_squares` |
| Ferramentas (aba) | `areas/ferramentas.tsx` | — (é a aba que reúne as ferramentas) |
| Juntos / Vitórias | `areas/juntos.tsx`, `juntos-pessoas.tsx`, `pessoas.tsx` | `friendships`, `posts`, `cheers` |
| Elogios e depoimentos | `areas/pessoas-reconhecimento.tsx` | `compliments`, `testimonials` |
| Desafios | `areas/desafios.tsx`, `desafios-regras.ts` | `challenges`, `challenge_participants` |
| Jogos (duelo de quiz + Verdadeiro ou Mito) | `areas/jogos.tsx`, `areas/verdadeiro-ou-mito.tsx` | `quiz_duels`, `quiz_questions`, `truth_myth_games`, `truth_myth_cards` |
| Praça → Comunidades | `areas/comunidades.tsx`, `comunidades-tipos.ts`, `categorias.tsx` | `communities`, `community_members`, `topics`, `comments`, `polls`, `poll_votes` |
| Praça → Marketplace | `areas/marketplace.tsx`, `marketplace-regras.ts` | `listings`, `listing_interests`, `companies` |
| Ranking / liga / divisões | `areas/ranking.tsx`, réguas em `areas/moedas.tsx` | derivado de `point_entries` |
| Planta e chama | `areas/gamificacao.tsx`, `areas/evolucao.tsx`, `areas/chama-explicacao.tsx` | derivado de `point_entries` e `check_ins` |
| Pontos, missões, passe, baús | réguas em `areas/moedas.tsx`, crédito em `areas/recompensas.ts` | `point_entries`, `missions_progress`, `chests`, `pass_claims` |
| Baús do gratuito (liberação progressiva) | `FREE_UNLOCKS` em `areas/acesso.ts` | `free_unlocks` |
| Selos | `areas/selos.tsx` | `badges`, `user_badges` |
| Congelamento | `areas/congelamentos.tsx` | `streak_freezes`, `freeze_transfers` |
| Etiquetas | `areas/etiquetas.tsx` | `labels`, `label_assignments` |
| Mensagens e avisos | `areas/mensagens.tsx` | `messages`, `notifications`, `shares` |
| Assistente e voz | `areas/assistente*.ts(x)`, `areas/voz.tsx`, `server/src/areas/assistente.ts` | `assistant_conversations`, `assistant_messages` |
| Eu (Perfil, Geral, Conquistas, Personalização) | `areas/eu.tsx`, `eu-perfil.tsx`, `eu-configuracoes.tsx`, `eu-personalizacao.tsx`, `eu-conta-backup.tsx`, `eu-resumos.tsx` | `users`, `user_settings` |
| Afiliados | `areas/eu-resumos.tsx` | `affiliates`, `affiliate_commissions` |
| Conectores (Strava, Google) | `areas/conectores.ts`, contratos em `areas/conexoes.ts` | `integrations`, `calendar_events` |
| Bloquear / denunciar / segurança | `areas/seguranca.tsx` | `blocks`, `reports` |
| Tutorial de cada área | conteúdo em `areas/tutoriais.tsx`, botão/janela em `areas/compartilhado.tsx` | conteúdo versionado; só "já viu" por usuário |
| Ajuda, glossário da tela e mapa | `areas/ajuda.tsx`, `areas/tutorial.tsx`, `areas/busca.tsx` | conteúdo versionado |

## Conceitos que têm mais de um nome

| Na tela | No código | O que é |
|---|---|---|
| Combinado do dia | `goalTarget` (padrão dois, mínimo um, máximo quantos a pessoa quiser; mudar para três ou mais avisa que a partir de três começa a ficar muito hábito e pede certeza) | quantos hábitos fecham o dia |
| Fechar o dia / check-in | `todayClosed`, `closeDay`, `closeRewardDate` | cumprir o combinado; bônus uma vez por dia |
| Corrente | `streak` | dias seguidos fechando o dia |
| Chama | `RhythmFlame`, `FLAME_NAMES` em `gamificacao.tsx` | o desenho/nome da corrente (Faísca → Deus da Constância) |
| Tracinhos | `chain`, `HabitTicks` | as semanas do hábito: verde cumpriu, vermelho falhou, laranja clarinho em curso |
| Combinado da semana do hábito | `weekTarget` / `weekDone` | vezes por semana que a pessoa se programou |
| Planta | `LEVELS`, `levelIndexFor` | estágio pelos pontos acumulados (Semente → Floresta Amazônica) |
| Ponto de ação × bônus | `applyGain(state, delta, "acao" \| "bonus")` | ação alimenta passe e desafio; bônus soma na planta sem desbloquear passe |
| Semana em dobro | `doublePointsUntil`, `doublePointsActive` | prêmio do baú surpresa: ação vale 2x por 7 dias |
| Baú do gratuito | `freeUnlocksOpened`, `freeChestWaiting`, `nextFreeUnlock` | libera um módulo por vez no Simples |
| Baú surpresa | `surpriseChestOpened`, `surpriseChestAvailable` | domingo único da Mudinha |
| Baú de recompensa | `rewardChests`, `openedChests` | nível do Ramo em diante e corrente de 12 semanas (Completo) |
| Congelamento guardado | `streakFreezesBonus` | +1 por baú aberto, não vence; o do mês é `streakFreezesUsed` |
| Modo Simples × Completo | `settings.appMode`, `isSimpleMode` | gratuito × assinatura paga; qualquer valor que não seja "completo" lê como Simples |
| Modo minimalista | `areas/minimalista-estado.ts`, `settings.minimalistLayout` | layout limpo do aplicativo inteiro; nasce desligado — ensina no modo normal e a pessoa escolhe depois, no final da Hoje. Não confundir com a lista minimalista, que é só a forma de ver uma lista |
| Lista minimalista | `areas/lista-minimalista.tsx`, `settings.areaViews` | cartão × lista simples (× quadradinhos só em Ferramentas) |
| Cartões e atalhos da Hoje | `hoje-catalogo.ts`, `settings.homeCards` | o catálogo também diz o acesso no Simples: grátis, baú ou Completo |
| Cumprimento de hábitos | `areas/perto-de-completar-semana.tsx` | painel movível do Painel interativo: percentual da semana explicado, o que falta em cada hábito e "Fiz hoje" |
| Estado da simulação | `SimState` em `areas/estado.ts`, `getSimulationState`/`saveSimulationState` | **[simulação]** some no real, vira tabelas por área |
| Dia da simulação | `simDate` | **[simulação]** no real é a data no fuso da pessoa |
| Cenários de teste | `areas/simulacao-cenarios.tsx` | **[simulação]** atalhos de teste; fora da exportação |

## Nomes que parecem iguais e não são

- **Meta** na tela pode ser o combinado do dia (`goalTarget`),
  o combinado da semana do hábito (`weekTarget`) ou a meta
  maior 21/90/365 (`BigGoal`). No código novo, nomear qual.
- **Corrente** é dias seguidos (`streak`); **tracinho** é a
  semana do hábito (`chain`). Baú de corrente conta semanas
  fechadas de um mesmo hábito, não dias.
- **Baú** são três coisas: do gratuito (libera módulo),
  surpresa (semana em dobro) e de recompensa (Completo). Os
  três guardam +1 congelamento ao abrir.
- **Praça** é a aba; dentro dela, **Comunidades** e
  **Marketplace** são áreas separadas. **Juntos** é outra aba
  (Vitórias; no Completo também Desafios e Jogos).
- **Ferramentas** é a aba que reúne Foco do dia, Tarefas,
  Finanças, Atividades, Foco rápido, Revisão e Sua Vida em
  Semanas — cada uma com arquivo e tabela próprios.
- **Foco do dia** não é o **Foco rápido** nem obrigação
  diária: é opcional, para o dia em que uma coisa precisa
  mesmo sair e a pessoa quer ela logo de primeira, ligada a
  tarefa/hábito existente; no Simples, bloqueado até ser
  escolhido num baú (20/12/2026, à noite), e no Completo
  liberado, com
  cobrança do assistente no fim do dia; o rápido é o timer
  Pomodoro de uma sessão. Seleciona-se na ferramenta, pela
  linha da Hoje ou pelo card do hábito/tarefa (nunca na lista
  simples); a Revisão do dia fecha o ciclo (compartilhar a
  vitória no Juntos ou manter para amanhã). Os dois se ligam
  pelo "Iniciar agora o Pomodoro" (pílula pequena na
  explicação da ferramenta) e pelo "Focar agora" (linkzinho
  discreto na linha de apoio do foco na Hoje, abrindo direto
  no relógio do ciclo): o ciclo do Foco rápido nasce ligado
  à tarefa/hábito do foco. Abrindo o
  Foco rápido direto, a primeira pergunta é o vínculo da
  sessão — primeiro o Foco do dia, se houver, com outra tarefa
  ou hábito embaixo; sem foco, pergunta genericamente; nunca
  obrigatório. Ao terminar um ciclo vinculado, pergunta se
  concluiu aquilo ou precisa de mais uma sessão — nunca marca
  feito sozinho.
- **Foco total** (20/12/2026) é o silêncio do Pomodoro: antes
  de começar o ciclo, aviso para desligar tudo que tire o
  foco, com a lista do que fazer no celular (Não Perturbe,
  notificações/vibração, internet, aplicativos, celular longe
  da mão). Na Personalização, automático (padrão: avisos
  internos do aplicativo silenciados durante o ciclo) ou tudo
  manual. A simulação não controla o aparelho; a lista manual
  cobre o que o aplicativo não alcança.

- **Frase/reflexão da Revisão** (20/12/2026): saiu do card
  inicial da Hoje e mora no topo da Revisão do dia, escolhida
  pelo dia anterior registrado — energia, humor, planejado,
  foco daquele dia e hábitos —, com autor sempre citado e a
  ponte explicando a ligação. Regras em
  `areas/frase-revisao.ts`.
- **Lembrete da Revisão** (20/12/2026): notificação lá em
  cima no horário programável da Personalização (padrão
  19:30), sem alerta na tela; tocar abre direto a Revisão,
  sem abrir o assistente. Alerta na tela, só para algo bem
  importante.

## Consolidação de 20/12/2026 (fim do dia)

| Na tela | No código | O que é |
|---|---|---|
| Reordenar blocos | `areas/blocos-ordenaveis.tsx`, `settings.toolBlockOrder` | blocos internos trocam de lugar pelas setinhas, ordem salva; explicação fixa; onde a ordem é o sentido, não força |
| Painel fixado / Fixar no início | `settings.homePinnedPanel`, `areas/paineis-detalhados.tsx`, `areas/eu-personalizacao.tsx` | painel integrado à explicação do Painel interativo, sempre aberto; troca na Personalização |
| Menu inferior | `App.tsx` (abas Hoje/Juntos/Praça/Ferramentas + "+"), `settings.bottomMenuStyle` | ícones das abas iguais e um pouquinho maiores; "+" central com tamanho e posição próprios |
| Frase da Revisão | `areas/frase-revisao.ts` | reflexão do topo da Revisão, pelo dia anterior, com autor citado |
| Foco total | `areas/foco-total.ts`, `areas/foco-total-aviso.tsx`, `settings.focusTotalMode` | aviso antes do Pomodoro e silêncio interno no automático |
| Carregamento sob demanda | `areas/carregamento-sob-demanda.tsx`, `App.tsx` (lazy) | Hoje imediata; outras abas/telas só avaliam na primeira abertura, pré-carga no toque |
| Acessibilidade (leitor de tela) | `areas/acessibilidade.tsx` | anúncio de aba, pular ao conteúdo, foco do diálogo sem rolar, Escape volta |
| Pacote de exportação | `scripts/gerar-pacote.ts` | script único: três pacotes separados (SQL, TypeScript, documentos/visual) e o completo com as três pastas separadas dentro, cada um com manifesto SHA-256 conferível |
| Participar (Comunidades) | `areas/comunidades.tsx` | dourado sobre a capa e na lista; verde largo dentro da comunidade |
| Alternador da Hoje no Simples | `areas/hoje.tsx` | Dia de hoje maior e selecionado; Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar abre a prévia interativa, sem entrar |
| Sua Vida em Semanas bloqueada (Simples) | `areas/hoje.tsx`, `lifePhaseColorForAge` | iconezinho dela (Grid2x2) na frente do nome completo, cadeado no fim do nome, pertinho, escrito Bloqueado logo depois do cadeado; tracinhos nas cores das épocas da vida, apagados com transparência, sem preenchimento |
| Atalhos do Simples (8) | `SIMPLE_HOME_BLOCKED_SHORTCUTS` em `areas/hoje-catalogo.ts`, `areas/hoje.tsx` | 4 liberados mais úteis + Marketplace, Afiliados, Ranking e Desafios bloqueados escritos Bloqueado com cadeado |
| Prévia de área bloqueada | `areas/previa-bloqueada.tsx`, `abrirPreviaBloqueada(id)` | tocar num bloqueado do Simples abre demonstração prática simulada (ato no próprio lugar) + abinha de explicação; fechar volta ao mesmo lugar; Conhecer o Completo pousa na área na prévia paga |

## Auditoria e conexão futura

| Na tela / no documento | No código | O que é |
|---|---|---|
| Auditoria estática (prompt menor) | `docs/AUDITORIA.md` | revisão por leitura, sem teste e sem conexão nesta leva |
| Conexão futura desativada | `server/src/areas/conexao-futura.ts` | contratos por domínio e provedor único; banco decidido (Lakebase), adaptador concreto entra no ambiente real |
| Lakebase | `DATABRICKS_VARIANT=lakebase-postgres` | o Postgres dentro do Databricks, camada transacional: é o banco do aplicativo (decisão de 21/12/2026) |
| Delta | sincronização futura, fora do aplicativo | análise em lote/big data; não é o banco do aplicativo, só relatórios pesados se um dia forem precisos |
| Chave de idempotência | `idempotency_key`, `earn_key`, `dedupe_key` | repetir a mesma chamada nunca duplica ponto, baú, aviso ou comissão |
| Fluxo FL-001 a FL-022 | `docs/FLUXOS.md`, `docs/MATRIZ.csv` | IDs estáveis de cada fluxo, iguais no relatório e no PDF |

## Mapa de módulos e lista do que não pode mudar (20/12/2026, noite)

| Na tela / no documento | No código | O que é |
|---|---|---|
| Mapa de módulos com contrato | `MAPA-DE-MODULOS.md` | cada arquivo: para que serve, o que recebe, o que devolve e com quem conversa, conferido no código |
| O que não pode mudar | `O-QUE-NAO-PODE-MUDAR.md` | decisões do Maurício que são regra do produto, num documento só; divergiu sem decisão registrada, é bug |
