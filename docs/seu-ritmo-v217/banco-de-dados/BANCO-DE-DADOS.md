# Seu Ritmo — banco de dados

Arquivo principal: `seu-ritmo-banco-de-dados.sql`

## Onde fica cada coisa

- **GitHub**: código-fonte do aplicativo (cliente, servidor/API, este SQL versionado junto).
- **Lakebase**: banco de dados e informações do aplicativo real (esquema `seu_ritmo`). Lakebase é o **Postgres dentro do Databricks**, na camada transacional. Decisão fechada pelo Maurício em 21/12/2026, com a orientação do amigo: o Ritmo é um aplicativo transacional, com muitas leituras e escritas pequenas por usuário, login, pagamentos e afiliados. Isso pede Postgres de verdade — transações ACID por linha, chaves estrangeiras e restrições impostas pelo banco, `ON CONFLICT` para não duplicar com vários acessos simultâneos e baixa latência.
- **Não é Delta.** Delta é feito para análise em lote (big data) e não aguenta bem esse tipo de carga. Se um dia forem precisos relatórios pesados, sincroniza-se o Lakebase para Delta depois, sem mexer no aplicativo.
- **Nada de código em lote nem em camadas/pipeline.** Cada ação da pessoa grava direto na tabela dela, linha por linha, numa operação atômica e rápida. Pense nas tabelas como abas de uma planilha: cada aba é uma tabela, cada linha é um registro, cada coluna é um campo — e mil pessoas podem consultar e gravar ao mesmo tempo, sem uma esperar a outra terminar e sem fila de espera entre usuários.
- Nenhuma conexão foi aberta e nenhum SQL foi executado em banco real nesta revisão: a ativação no ambiente real está em `docs/CONEXAO_FUTURA.md`.

O SQL está em sintaxe **PostgreSQL** (padrão do Lakebase), a partir do modelo mapeado em `client/src/areas/modelo-dados.ts` (88 campos), do `ENTREGA-AO-SOCIO.md`, do `FLUXOS.md` e do `GLOSSARIO.md`.

## Ordem de criação

O arquivo já está em ordem de dependência e pode rodar de cima para baixo:

1. Esquema `seu_ritmo`
2. Usuários, configurações e assinatura
3. Hábitos, check-ins, chama e congelamentos
4. Metas
5. Tarefas/quadros/matriz
6. Finanças
7. Atividades, integrações e calendário
8. Foco do dia, Pomodoro, Revisão e Vida em Semanas
9. Juntos, desafios e jogos
10. Praça (comunidades e Marketplace) e etiquetas
11. Pontos, ranking, passe, baús e selos
12. Mensagens, notificações, assistente e segurança
13. Afiliados
14. Views `perfil_publico` e `ranking_mes`
15. Padrões transacionais: funções de escrita atômica com `ON CONFLICT` (módulo `13-padroes-transacionais.sql`)

## Regras que não podem mudar

- **Perfil público nunca expõe finanças, metas nem hábitos.** A view `perfil_publico` é a única porta de leitura pública de pessoa: nome, foto, bio, interesses, chama, planta e selos.
- Toda linha de pessoa tem `user_id`; só o dono lê/escreve, salvo o público por desenho (postagem, anúncio, tópico, perfil público).
- Ponto é lançamento em `point_entries` (ação × bônus separados); planta, liga, passe e ranking são somas por janela. Bônus não desbloqueia passe.
- Dia é `DATE` no fuso da pessoa; instante é `TIMESTAMPTZ` em UTC. Dinheiro é centavos inteiros. Foto é chave de arquivo, nunca base64.
- Simples é grátis e Completo é pago; alternar nunca apaga progresso. Liberação progressiva do gratuito: em cada baú a pessoa escolhe entre os módulos que faltam (área de baús, Foco do dia, Atividades, Revisão do dia, Sua Vida em Semanas), sem ordem fixa. Ranking, Marketplace e afiliados só no Completo, fora da escolha.
- Excluir conta apaga ou anonimiza tudo, inclusive arquivos, numa transação no servidor e na ordem de dependência; denúncia e bloqueio sobrevivem anonimizados para moderação.

## Como o Postgres impõe as regras

- `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE` e `CHECK` são **impostos pelo banco**, não informativos. Um check por hábito/dia, um foco por dia, uma revisão por dia, ponto sem duplicar: quem garante é o banco, mesmo com dois toques ou duas requisições ao mesmo tempo.
- **Índices nas colunas e filtros principais** (mais de 90): usuário + dia, usuário + data, dono de cada relação (toda chave estrangeira tem índice), além de índices parciais onde a regra pede — uma assinatura ativa por pessoa, cota mensal de congelamento uma vez por mês, hábitos ativos na ordem, notificações não lidas. É o índice que mantém a consulta rápida conforme a tabela cresce, sem varrer a tabela inteira.
- **Tipos do Postgres**: identificador é `UUID` (gerado no banco com `gen_random_uuid()` ou no servidor), texto é `TEXT`, instante é `TIMESTAMPTZ`, JSON validado é `JSONB` (`preferences`, `plan`, `answers`, `reward`), lista simples é `TEXT[]`/`INTEGER[]`/`UUID[]` e horário do dia é `TIME` (lembrete da Revisão, cobrança do Foco). Referência externa (Strava, Google, pagamento) continua `TEXT`, porque quem gera é o serviço de fora.
- **Escrita atômica linha por linha**: as funções do módulo 13 (`registrar_check_in`, `lancar_pontos`, `definir_foco_do_dia`, `criar_notificacao`, `registrar_bau`, `salvar_preferencias_de_tela`) usam `INSERT ... ON CONFLICT` e devolvem a linha que já existe quando a chamada se repete. Ação que mexe em várias tabelas roda numa transação só no servidor: ou grava tudo, ou não grava nada.
- O aplicativo precisa de uma API na frente: o cliente nunca conecta direto no banco, nunca manda o `user_id` de outra pessoa e nunca calcula ponto, comissão ou assinatura no aparelho. Parâmetro sempre ligado pelo driver (`$1`, `$2`...), nunca SQL montado com texto da pessoa.
- Push com aplicativo fechado, Não Perturbe do sistema, login multiusuário, pagamento real, moderação de verdade e OAuth Strava/Google continuam pontos de conexão do aplicativo real, documentados no pacote.

## Arquivo único e por módulos

O mesmo SQL existe em arquivo único (`seu-ritmo-banco-de-dados.sql`) e separado por área em `banco-de-dados/` (01 usuários até 13 padrões transacionais). Rode um ou outro, nunca os dois. É **SQL** PostgreSQL, não CQL: CQL é a linguagem do Cassandra, não tradução do SQL para português.

## Auditoria completa de 20/12/2026 (noite)

Conferido linha a linha: o SQL único e os 12 módulos têm exatamente o
mesmo conteúdo executável (910 linhas de código, 65 tabelas e 2 views —
`perfil_publico` e `ranking_mes`). A única diferença é a ordem de dois
blocos sem dependência entre si: no arquivo único, mensagens/sistema vêm
antes de afiliados; nos módulos, afiliados é o 11 e sistema/notificações
é o 12. Rodar um ou outro, nunca os dois, continua valendo.

## Auditoria estática de 20/12/2026 (prompt menor, noite)

Revisão por leitura, sem executar SQL e sem conectar em banco nenhum.
O SQL único e os 12 módulos continuam com exatamente o mesmo conteúdo
executável, agora com 1.031 linhas de código, 65 tabelas e 2 views.
O que mudou nesta leva, sempre nos dois formatos ao mesmo tempo:

- **CHECK imposto pelo banco** (no Delta, CHECK é imposto de verdade):
  valores de domínio de cada coluna de estado/tipo, faixas (semana
  1–7, dia do mês 1–31, escalas da Revisão 1–5, nível de afiliado
  1–3), ordem de datas (prazo fatal nunca antes do realizar, fim
  nunca antes do início), valores não negativos (preço, limite de
  gasto, distância, duração, placar) e pares que não podem se
  contradizer (feito × data de feito, origem × id de origem).
- **Exatamente um dono** onde o desenho dizia "ou": comentário é de
  tópico ou de postagem, nunca dos dois nem de nenhum; anúncio é de
  pessoa ou de empresa parceira, nunca dos dois nem de nenhum.
- **Ninguém consigo mesmo**: amizade, bloqueio, elogio, mensagem,
  duelo, transferência de congelamento e indicação de afiliado
  recusam os dois lados iguais.
- **UNIQUE que o comentário prometia e não estava declarada**:
  `users.username`, assinatura no provedor, referência externa de
  finanças/atividade/calendário (por usuário e origem). No Delta
  elas são informativas: quem impõe é o servidor, com transação ou
  `MERGE`; no Lakebase/Postgres passam a ser impostas pelo banco.
- **Chave de idempotência obrigatória** onde a anti-duplicação
  furava: `point_entries.idempotency_key`,
  `notifications.dedupe_key` (agora `NOT NULL`),
  `chests.earn_key` e `freeze_transfers.idempotency_key`. Motivo:
  em SQL, `NULL` não colide em `UNIQUE`, então ponto sem origem
  (fechar o dia, revisão) poderia duplicar numa repetição de
  chamada. A chave é montada pelo servidor a partir do fato
  gerador; repetir a mesma chamada devolve o que já existe.
- **Chaves estrangeiras que faltavam**: atividade ligada a hábito,
  meta e cartão; evento de calendário ligado à integração; oponente
  do Verdadeiro ou Mito; quem denunciou (nulo só depois da
  anonimização por exclusão de conta).
- **Comissão de afiliado** agora exige a assinatura que a gerou e é
  única por assinatura e nível: a mesma assinatura nunca paga duas
  vezes o mesmo nível.
- **Ranking** (`ranking_mes`) só soma conta ativa e quem não
  desativou o ranking na Personalização. A janela continua sendo
  responsabilidade do servidor, calculada no fuso da pessoa —
  `CURRENT_DATE()` da view é a data do servidor e serve de exemplo.

O que continua dependendo do servidor, por desenho: isolamento por
`user_id` em toda consulta (tabela filha sem `user_id`, como
`goal_steps`, `board_stages` e `label_assignments`, só é lida
juntando com a tabela dona e conferindo o dono), unicidades
informativas do Delta, uma assinatura ativa por pessoa, tetos
diários de ponto e a ordem da liberação progressiva do gratuito.

**Decisão pendente do Maurício/sócio (não decidir sozinho):** "banco no
Databricks" pode ser Delta Lake (este SQL, ótimo para dados e análise,
com unicidades informativas garantidas pela API) ou Lakebase/Postgres
transacional para o aplicativo escrever a cada toque (check, pontos,
parabéns). Recomendação registrada em `docs/CONEXAO_FUTURA.md`:
Lakebase para o aplicativo, Delta depois para análise, se um dia
precisar. Antes de codificar, confirmar qual variante o sócio quis
dizer; se for transacional, este desenho converte para Postgres
(instruções na seção "Se um dia for Postgres" acima), com as regras
impostas pelo próprio banco. Nada dessa conversão foi executada e
nenhuma conexão foi aberta nesta revisão.

## Auditoria completa de 21/12/2026 — banco decidido: Lakebase/Postgres

O Maurício trouxe a orientação do amigo e fechou a decisão que estava
pendente nas seções históricas acima: **o Ritmo roda no Lakebase, na
camada transacional, e não em Delta**; SQL final em padrão Postgres;
nada de código em lote nem em camadas/pipeline; gravar direto nas
tabelas, linha por linha, operação atômica e rápida, sem duplicar com
vários acessos simultâneos; índices nas colunas e filtros principais;
tabelas como planilha, cada aba uma tabela.

O que foi feito nesta leva, linha por linha, nos dois formatos ao
mesmo tempo (arquivo único e módulos 01 a 13, mesmo conteúdo
executável conferido por teste):

- Conversão completa da sintaxe Delta para PostgreSQL: `STRING` virou
  `TEXT`/`UUID`, `TIMESTAMP` virou `TIMESTAMPTZ`, `ARRAY<...>` virou
  `TEXT[]`/`INTEGER[]`/`UUID[]`, JSON virou `JSONB`, horário do dia
  virou `TIME`, `USING DELTA`/`CLUSTER BY` saíram e viraram
  `CREATE INDEX`, comentário inline virou `COMMENT ON TABLE/COLUMN`.
- Identificador nasce no banco (`gen_random_uuid()`), carimbo de
  criação/atualização nasce com `now()`; o servidor pode continuar
  mandando os valores quando precisar.
- Colunas que faltavam em `user_settings`: `minimalist_layout`
  (modo minimalista, nasce desligado como no aplicativo atual: ensina no modo normal e a pessoa escolhe o minimalista depois) e
  `large_text` (texto maior), ao lado de tema e competição
  (`ranking_enabled`).
- Índices parciais novos: uma assinatura ativa por pessoa
  (`uq_subscriptions_one_active_per_user`), cota mensal de
  congelamento uma vez por mês, hábitos ativos na ordem e
  notificações não lidas; toda chave estrangeira ganhou índice.
- Módulo novo `13-padroes-transacionais.sql` com as funções de
  escrita atômica (`ON CONFLICT`) das ações mais repetidas: check do
  hábito, lançamento de pontos, Foco do dia, notificação, baú do
  marco e preferências de tela — cada uma conferindo o dono antes de
  gravar e devolvendo a linha existente quando a chamada se repete.
- Backend alinhado: `server/src/areas/conexao-futura.ts` só aceita
  Lakebase (variável antiga com outro valor para com erro claro),
  `.env.example` sem parâmetros de Delta, e testes novos travando a
  decisão (sem sintaxe Delta, 65 tabelas, 2 views, índices, funções
  `ON CONFLICT`, paridade arquivo único × módulos).

Continua valendo: nenhuma conexão foi aberta, nenhum SQL foi
executado em banco real e nenhum segredo foi usado. A ativação
(adaptador concreto, credenciais no servidor, migração) é trabalho
do desenvolvedor no ambiente real, pelo passo a passo de
`docs/CONEXAO_FUTURA.md`. As seções históricas acima ficam como
registro de como o desenho chegou até aqui; onde elas dizem
"decisão pendente", vale esta seção.
