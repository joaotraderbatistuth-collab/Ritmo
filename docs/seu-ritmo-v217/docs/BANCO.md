# Seu Ritmo — banco de dados

Estado em 21/12/2026, auditoria completa do Lakebase. Revisão por
leitura: nenhum SQL foi executado e nenhuma conexão foi aberta nesta
revisão. O SQL completo, único e por módulos, está em
`banco-de-dados/`; o documento irmão com ordem de criação e regras
do Lakebase é `banco-de-dados/BANCO-DE-DADOS.md`.

## Dialeto e variante

- **Entregue e decidido (21/12/2026):** PostgreSQL no **Lakebase**,
  o Postgres dentro do Databricks, na camada transacional (esquema
  `seu_ritmo`), 65 tabelas, 2 views, mais de 90 índices e 6 funções
  de escrita atômica, em arquivo único
  (`seu-ritmo-banco-de-dados.sql`) e 13 módulos por área com o mesmo
  conteúdo executável. Rode um ou outro, nunca os dois. É **SQL**
  PostgreSQL, não CQL.
- **Não é Delta, não é lote, não é camadas/pipeline.** O aplicativo
  grava direto nas tabelas, linha por linha, com transação ACID por
  ação. Delta fica só como sincronização futura para relatórios
  pesados, fora do aplicativo. Ativação em `docs/CONEXAO_FUTURA.md`.
- **Restrição imposta pelo banco:** `PRIMARY KEY`, `FOREIGN KEY`,
  `UNIQUE` e `CHECK` valem de verdade no Postgres. Um check por
  hábito/dia, um foco por dia, ponto sem duplicar: quem garante é o
  banco, com `ON CONFLICT` devolvendo a linha existente quando a
  chamada se repete, mesmo com acessos simultâneos.

## Mapa de módulos e relacionamentos

```mermaid
erDiagram
  users ||--o{ habits : "dono"
  habits ||--o{ check_ins : "um por dia"
  users ||--o{ goals : "dono"
  goals ||--o{ goal_steps : "passos"
  users ||--o{ boards : "dono"
  boards ||--o{ board_stages : "etapas"
  boards ||--o{ cards : "cartões/tarefas"
  users ||--o{ finance_entries : "privado"
  users ||--o{ activities : "privado até compartilhar"
  users ||--o{ daily_focuses : "um por dia"
  users ||--o{ daily_reviews : "uma por dia"
  users ||--o{ posts : "vitórias"
  posts ||--o{ cheers : "parabéns"
  users ||--o{ point_entries : "livro-caixa de pontos"
  users ||--o{ notifications : "avisos com deduplicação"
  users ||--o{ subscriptions : "Completo pago"
  subscriptions ||--o{ affiliate_commissions : "comissão por nível"
```

| Módulo | Tabelas | Dono e privacidade |
|---|---|---|
| `01-usuarios.sql` | `users`, `user_settings`, `subscriptions` | Raiz; nome/foto/interesses públicos, resto privado |
| `02-habitos-checkins.sql` | `habits`, `check_ins`, `streaks`, `streak_freezes`, `freeze_transfers` | Privado; hábito nunca aparece no perfil público |
| `03-metas.sql` | `goals`, `goal_steps`, `goal_habits` | Privado; meta nunca aparece no perfil público |
| `04-tarefas-quadros.sql` | `boards`, `board_stages`, `cards` | Privado; cartão é a fonte única Tarefas × Matriz × Quadros |
| `05-financas.sql` | `finance_categories`, `recurring_series`, `finance_entries`, `finance_budgets` | Sempre privado; centavos inteiros, nunca float |
| `06-atividades.sql` | `activity_types`, `activities`, `integrations`, `calendar_events` | Privado até compartilhar; token só cifrado no servidor |
| `07-foco-revisao.sql` | `daily_focuses`, `focus_sessions`, `daily_reviews`, `review_options`, `life_squares` | Privado; Foco do dia é tarefa ou hábito, um por dia |
| `08-social-juntos.sql` | `friendships`, `posts`, `cheers`, `compliments`, `testimonials`, `challenges`, `challenge_participants`, `quiz_questions`, `quiz_duels`, `truth_myth_cards`, `truth_myth_games` | Público por desenho onde a pessoa compartilha; conteúdo de quiz é do sistema |
| `09-praca-marketplace.sql` | `communities`, `community_members`, `topics`, `comments`, `polls`, `poll_votes`, `companies`, `listings`, `listing_interests`, `labels`, `label_assignments` | Praça pública por desenho; etiqueta é privada |
| `10-gamificacao.sql` | `point_entries`, `missions_progress`, `chests`, `pass_claims`, `free_unlocks`, `badges`, `user_badges` | Ponto é lançamento; totais são soma por janela |
| `11-afiliados.sql` | `affiliates`, `affiliate_commissions` | Só Completo; comissão calculada no servidor |
| `12-sistema-notificacoes.sql` | `messages`, `notifications`, `shares`, `assistant_conversations`, `assistant_messages`, `blocks`, `reports` + views `perfil_publico` e `ranking_mes` | Mensagem privada; denúncia fora do alcance de usuário comum |
| `13-padroes-transacionais.sql` | funções `registrar_check_in`, `lancar_pontos`, `definir_foco_do_dia`, `criar_notificacao`, `registrar_bau`, `salvar_preferencias_de_tela` | Escrita atômica linha por linha com `ON CONFLICT`; repetir não duplica |

Dicionário de dados coluna a coluna: os comentários de cada coluna no
próprio SQL, que é a fonte única do desenho, junto do mapa campo do
estado → tabela em `client/src/areas/modelo-dados.ts` e do glossário
tela × código × tabela em `GLOSSARIO.md`.

## Regras de integridade que não podem mudar

- **Perfil público nunca expõe finanças, metas nem hábitos.** A view
  `perfil_publico` é a única porta de leitura pública de pessoa:
  nome, foto, bio, interesses, chama, planta e selos. Ranking só soma
  conta ativa e quem não desativou o ranking.
- **Isolamento:** toda linha de pessoa tem `user_id` e só o dono
  lê/escreve, salvo o público por desenho. Tabela filha sem `user_id`
  só é lida juntando com a tabela dona e conferindo o dono no
  servidor; identificador vindo do cliente nunca é aceito sem essa
  conferência.
- **Anti-duplicação:** um check por hábito/dia, um foco por dia, uma
  revisão por dia, ponto com chave de idempotência obrigatória,
  notificação com chave de deduplicação obrigatória, baú com chave do
  marco, transferência de congelamento com chave do envio, comissão
  única por assinatura e nível, referência externa única por usuário
  e origem nas importações. Repetir a mesma chamada devolve o que já
  existe.
- **Tempo e dinheiro:** dia é `DATE` no fuso da pessoa, instante é
  `TIMESTAMPTZ` em UTC, "hoje" nunca é a data do servidor; dinheiro é
  centavos inteiros. Foto é chave de arquivo, nunca base64.
- **Modos:** Simples grátis e Completo pago em escala; alternar nunca
  apaga progresso. Liberação progressiva do gratuito: subir de
  estágio rende um baú e a pessoa escolhe entre área de baús, Foco
  do dia, Atividades, Revisão do dia e Sua Vida em Semanas (cinco
  baús; o que sobrar fica para os próximos). Ranking, Marketplace
  e afiliados só no Completo, fora da escolha.
- **Exclusão:** excluir conta apaga ou anonimiza tudo, inclusive
  arquivos; denúncia e bloqueio sobrevivem anonimizados para
  moderação, pelo prazo da política de privacidade.
- **Ordem e recuperação:** scripts na ordem numérica dos módulos,
  usuários primeiro e views por último; migração futura com
  deduplicação pelas chaves acima e recuperação após falha parcial
  são trabalho do desenvolvedor no ambiente real, registrados em
  `docs/CONEXAO_FUTURA.md`. Nada disso foi executado nesta revisão.

## Operações críticas: consulta, transação, unicidade e índice

Leitura do SQL e do adaptador desativado
(`server/src/areas/lakebase-adaptador.ts`). Nenhuma consulta foi
executada. Toda operação filtra pelo usuário autenticado no
servidor; identificador vindo do cliente nunca é aceito sem
conferência de dono.

| Ação (fluxo) | Consulta ou função | Tabelas | Filtro por usuário | Transação | Unicidade / idempotência | Índice | Justificativa |
|---|---|---|---|---|---|---|---|
| Marcar hábito (FL-001) | `registrar_check_in` | `habits`, `check_ins` | Dono conferido na função | Junto com ponto e fechamento | UNIQUE (habit_id, day) | `idx_check_ins_user_id_day` | Histórico e semana leem por usuário+dia |
| Lançar ponto (FL-001/002) | `lancar_pontos` | `point_entries` | `user_id` da sessão | Mesma do fato gerador | UNIQUE (user_id, idempotency_key) e (user_id, reason, day, source_id) | `idx_point_entries_user_kind_day` | Ranking/passe somam por usuário, tipo e janela |
| Fechar o dia (FL-002) | Atualização de `streaks` + ponto | `streaks`, `point_entries`, `missions_progress` | `user_id` | Mesma do check que fechou | Chave do dia no ponto de fechamento | PK de `streaks` (user_id) | Uma linha por pessoa, leitura direta |
| Definir Foco do dia (FL-019) | `definir_foco_do_dia` | `daily_focuses`, `habits`/`cards` | Dono do item conferido | Linha única | UNIQUE (user_id, day); repetir a mesma escolha não desmarca | `idx_daily_focuses_user_id_day` | Um foco por dia, histórico por usuário+dia |
| Lançar finança (FL-015) | INSERT com ON CONFLICT no adaptador | `finance_entries` | `user_id` | Linha única | UNIQUE (user_id, source, external_ref) na importação | Índice por usuário e data no módulo 05 | Tela do mês filtra usuário+janela de datas |
| Importar atividade (FL-009) | INSERT com ON CONFLICT (futuro) | `activities`, `integrations` | `user_id` | Com check/ponto ligados | UNIQUE (user_id, source, external_ref) | `idx_activities_user_source_started` | Histórico por usuário, origem e início |
| Dar parabéns (FL-013) | INSERT ... SELECT com ON CONFLICT no adaptador | `cheers`, `posts` | Autor é o usuário da sessão; postagem não apagada | Com ponto de incentivar | UNIQUE (post_id, user_id, kind) | `idx_cheers_post_id` | Contagem e lista por postagem |
| Perfil público (FL-013) | SELECT na view `perfil_publico` | `users`, `streaks`, `user_badges` | Só conta ativa; sem finanças/metas/hábitos | Leitura | PK de `users` | PK | Porta única de leitura pública de pessoa |
| Notificar (FL-027) | `criar_notificacao` | `notifications` | `user_id` | Linha única | UNIQUE (user_id, dedupe_key) | `idx_notifications_user_unread` (parcial) | Não lidas por usuário, mais recentes primeiro |
| Registrar baú (FL-005) | `registrar_bau` | `chests`, `free_unlocks` | `user_id` | Com a liberação escolhida | UNIQUE (user_id, earn_key); PK (user_id, module_key) | PK de `free_unlocks` | Mesmo marco nunca gera dois baús |
| Preferências de tela (FL-026) | `salvar_preferencias_de_tela` | `user_settings` | `user_id` | Linha única | PK (user_id) | PK | Uma linha por pessoa |
| Confirmar pagamento (FL-024) | Webhook futuro | `subscriptions`, `user_settings` (+ `payment_events` proposta) | Assinatura do dono | Evento + assinatura + modo + comissão | UNIQUE (provider, provider_ref); um ativo por usuário (parcial) | `uq_subscriptions_one_active_per_user` | Sem duas assinaturas ativas nem evento duplicado |
| Creditar comissão (FL-025) | INSERT no servidor (futuro) | `affiliate_commissions` | Beneficiário e pagante distintos | Mesma do evento de pagamento | Hoje UNIQUE (subscription_id, level); proposta: (payment_event_id, level) | `idx_affiliate_commissions_affiliate_id_created_at` | Extrato do afiliado por período |

Riscos por leitura, sem promessa de latência: estado único da
simulação carrega tudo junto (some no real); foto dentro do estado
vira arquivo com chave; listas do adaptador têm teto e janela
(mês, não lidas, hábitos ativos) para nunca varrer tabela inteira;
ranking é soma por janela e, se crescer, vira leitura agregada no
servidor, nunca processamento em lote no caminho do toque.

## Dinheiro, tempo e precisão

- Dinheiro é centavos inteiros (`BIGINT`) em finanças, assinatura e
  comissão; nunca float. Moeda do lançamento é a do aplicativo
  (real, pt-BR) e qualquer moeda estrangeira futura entra como
  coluna própria com arredondamento definido antes de codificar.
  No TypeScript, centavos viajam como inteiro e o adaptador recusa
  valor não inteiro ou zero onde a regra exige.
- Dia é `DATE` no fuso da pessoa; instante é `TIMESTAMPTZ` em UTC;
  horário do dia é `TIME`. "Hoje" nunca é a data do servidor.
- Identificador é UUID gerado no banco ou no servidor; referência
  externa (Strava, Google, pagamento) é TEXT de quem gera.

## Migrações PostgreSQL: ordem e recuperação

1. Banco vazio: rodar os módulos `01` a `13` na ordem numérica, ou
   só o arquivo único `seu-ritmo-banco-de-dados.sql`, nunca os
   dois. Usuários primeiro, views e funções transacionais por
   último. Pré-requisito: permissão de criar esquema/tabelas no
   Lakebase e extensão de UUID disponível (`gen_random_uuid`).
2. Mudança futura: migração nova, numerada e incremental, sem
   sobrescrever migração histórica. Cada uma declara
   pré-requisitos, tabelas tocadas, tratamento de dado
   preexistente (deduplicação pelas chaves de unicidade acima,
   vínculo com o dono conferido antes de apertar restrição) e
   caminho de recuperação após falha parcial (transação da
   migração quando o DDL permitir; senão, passos idempotentes com
   `IF NOT EXISTS` e registro do ponto de parada).
3. Nada disso foi aplicado nesta revisão: nenhum SQL foi executado
   e nenhuma conexão foi aberta.

## Tabelas propostas (não executáveis ainda, decisão pendente)

Propostas da auditoria completa de 21/12/2026. Não entraram no SQL
executável porque dependem de decisão do Maurício/sócio e os
arquivos de teste existentes, preservados nesta etapa, travam a
contagem atual (65 tabelas, 2 views). Quando a decisão fechar,
entram como migração incremental nova, com o teste atualizado na
mesma leva.

- **AUD2-010 — `auth_identities`**: `user_id` (FK), `provider`,
  `provider_subject`, UNIQUE (provider, provider_subject) e
  UNIQUE (user_id, provider); senha nunca em texto puro e, se o
  provedor for externo, nenhuma senha mora no Ritmo. Recuperação:
  tabela de tokens com só o resumo (hash), validade e uso único.
  Depende da escolha do provedor de login.
- **AUD2-011 — `payment_events`**: `provider`,
  `provider_event_id` com UNIQUE (provider, provider_event_id),
  `subscription_id` (FK), `user_id` (FK), `kind`, `amount_cents`,
  `currency`, `status`, `payload` JSONB validado, `processed_at`.
  É o registro único que torna o webhook idempotente e a fonte da
  reconciliação quando a cobrança externa confirma e a gravação
  local falha. Depende da escolha do provedor de pagamento.
- **AUD2-012 — comissão por pagamento**: acrescentar
  `payment_event_id` (FK, obrigatório) a `affiliate_commissions`
  e trocar a unicidade para UNIQUE (payment_event_id, level). A
  unicidade atual por assinatura e nível impede a comissão da
  renovação do mês seguinte na mesma assinatura. Depende de
  AUD2-011 e das regras comerciais de afiliado.
