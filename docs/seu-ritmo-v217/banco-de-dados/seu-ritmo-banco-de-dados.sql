-- =====================================================================
-- Seu Ritmo — banco de dados do aplicativo real
-- Sintaxe: PostgreSQL no Lakebase (o Postgres dentro do Databricks)
-- Código-fonte: GitHub | Dados: Lakebase/Postgres no Databricks
--
-- Decisão do Maurício em 21/12/2026, com a orientação do amigo:
-- o Ritmo roda no Lakebase, na camada transacional, e não em Delta.
-- Motivo: é um aplicativo transacional, com muitas leituras e
-- escritas pequenas por usuário, login, pagamentos e afiliados.
-- Isso pede Postgres de verdade: transações ACID por linha, chaves
-- estrangeiras e restrições impostas pelo banco, ON CONFLICT para
-- não duplicar com vários acessos simultâneos e baixa latência.
-- Delta é para análise em lote (big data) e não aguenta bem esse
-- tipo de carga; se um dia forem precisos relatórios pesados, o
-- banco pode ser sincronizado para Delta depois, sem mexer no
-- aplicativo. Nada aqui é código em lote nem em camadas/pipeline:
-- cada ação da pessoa grava direto na tabela dela, linha por linha,
-- numa operação atômica e rápida, sem fila de espera entre usuários.
-- Pense nas tabelas como abas de uma planilha: cada aba é uma
-- tabela, cada linha é um registro, cada coluna é um campo — e mil
-- pessoas podem consultar e gravar ao mesmo tempo, sem uma esperar
-- a outra terminar. Os índices nas colunas e filtros principais
-- (usuário + dia, usuário + data, dono de cada relação) são o que
-- mantém essa consulta rápida conforme a tabela cresce.
--
-- Origem: client/src/areas/modelo-dados.ts (88 campos mapeados),
-- ENTREGA-AO-SOCIO.md, FLUXOS.md e GLOSSARIO.md do pacote de entrega.
--
-- Regras que valem para todas as tabelas:
-- * Toda linha de pessoa tem user_id e só o dono lê/escreve, salvo o
--   que é público por desenho (postagem, perfil público, anúncio,
--   tópico). Finanças, metas e hábitos NUNCA aparecem no perfil
--   público — a view perfil_publico no fim deste arquivo é a única
--   porta de leitura pública de pessoa.
-- * Id é UUID gerado no banco (gen_random_uuid) ou no servidor.
--   Os ids de texto da simulação ("h1", "strava-2026-12-16") não
--   migram. Referência externa (Strava, Google, pagamento) continua
--   TEXT, porque quem gera é o serviço de fora.
-- * Dia é DATE no fuso da pessoa (America/Sao_Paulo no lançamento);
--   instante é TIMESTAMPTZ em UTC. "Hoje" nunca é a data do servidor.
-- * Ponto é lançamento em point_entries; totais são soma/derivados.
-- * Foto é arquivo em armazenamento próprio; a linha guarda só a
--   chave (photo_key). Nunca base64 dentro da tabela.
-- * Dinheiro é centavos inteiros (BIGINT), nunca float.
-- * Excluir conta apaga ou anonimiza tudo da pessoa, inclusive
--   arquivos, numa transação no servidor e na ordem de dependência;
--   denúncia e bloqueio sobrevivem anonimizados.
-- * PRIMARY KEY, FOREIGN KEY, UNIQUE e CHECK são impostos pelo
--   Postgres: repetir a mesma escrita com a mesma chave de
--   idempotência não duplica registro, mesmo com dois toques ou
--   duas requisições ao mesmo tempo. Os padrões de escrita atômica
--   (INSERT ... ON CONFLICT) estão na seção final deste arquivo e
--   no módulo 13-padroes-transacionais.sql.
-- * JSON validado é JSONB (preferências, plano da meta, respostas,
--   retrato da recompensa); lista simples é TEXT[]/INTEGER[]/UUID[].
-- * Horário do dia (lembrete da Revisão, cobrança do Foco) é TIME.
-- =====================================================================

CREATE SCHEMA IF NOT EXISTS seu_ritmo;
COMMENT ON SCHEMA seu_ritmo IS 'Seu Ritmo — aplicativo real. Fonte no GitHub, dados no Lakebase/Postgres dentro do Databricks.';

SET search_path TO seu_ritmo, public;

-- =====================================================================
-- 1. USUÁRIOS, PERFIL E ASSINATURA
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  email                 TEXT NOT NULL,
  display_name          TEXT NOT NULL,
  username              TEXT,
  photo_key             TEXT,
  bio                   TEXT,
  interests             TEXT[],
  timezone              TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  locale                TEXT NOT NULL DEFAULT 'pt-BR',
  status                TEXT NOT NULL DEFAULT 'active',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_users PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT uq_users_username UNIQUE (username),
  CONSTRAINT ck_users_status CHECK (status IN ('active', 'suspended', 'deleted')),
  CONSTRAINT ck_users_email_normalized CHECK (email = LOWER(email))
);
COMMENT ON TABLE users IS 'Raiz: toda tabela de pessoa aponta para users.id. Nome, foto e interesses são públicos; o resto é privado.';
COMMENT ON COLUMN users.id IS 'uuid gerado no servidor';
COMMENT ON COLUMN users.email IS 'login; único';
COMMENT ON COLUMN users.display_name IS 'nome exibido no perfil público';
COMMENT ON COLUMN users.username IS 'arroba público; único quando preenchido';
COMMENT ON COLUMN users.photo_key IS 'chave do arquivo da foto; nunca base64';
COMMENT ON COLUMN users.interests IS 'interesses públicos do perfil';
COMMENT ON COLUMN users.status IS 'active | suspended | deleted';
COMMENT ON COLUMN users.deleted_at IS 'exclusão de conta: anonimizar e apagar arquivos';

CREATE TABLE IF NOT EXISTS user_settings (
  user_id               UUID NOT NULL,
  app_mode              TEXT NOT NULL DEFAULT 'simple',
  checkin_habit_count   INTEGER NOT NULL DEFAULT 2,
  theme                 TEXT NOT NULL DEFAULT 'dark',
  review_reminder_time  TIME DEFAULT TIME '19:30',
  focus_total_mode      TEXT NOT NULL DEFAULT 'automatic',
  ranking_enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  minimalist_layout   BOOLEAN NOT NULL DEFAULT FALSE,
  large_text          BOOLEAN NOT NULL DEFAULT FALSE,
  tutorial_seen         BOOLEAN NOT NULL DEFAULT FALSE,
  preferences           JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_user_settings PRIMARY KEY (user_id),
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_checkin_min CHECK (checkin_habit_count >= 1),
  CONSTRAINT ck_user_settings_app_mode CHECK (app_mode IN ('simple', 'complete')),
  CONSTRAINT ck_user_settings_theme CHECK (theme IN ('dark', 'light')),
  CONSTRAINT ck_user_settings_focus_total_mode CHECK (focus_total_mode IN ('automatic', 'manual'))
);
COMMENT ON TABLE user_settings IS 'Preferências privadas e de tela. Simples é grátis, Completo é plano pago; alternar nunca apaga progresso.';
COMMENT ON COLUMN user_settings.app_mode IS 'simple (grátis) | complete (pago); espelho da assinatura';
COMMENT ON COLUMN user_settings.checkin_habit_count IS 'hábitos que fecham o dia; padrão dois, mínimo um, máximo quantos a pessoa quiser; a partir de três a tela avisa que começa a ficar muito hábito';
COMMENT ON COLUMN user_settings.theme IS 'dark | light; aparência é grátis nos dois modos';
COMMENT ON COLUMN user_settings.review_reminder_time IS 'lembrete da Revisão; notificação, sem alerta na tela';
COMMENT ON COLUMN user_settings.focus_total_mode IS 'automatic | manual (Foco total no Pomodoro)';
COMMENT ON COLUMN user_settings.ranking_enabled IS 'desativar competição some com a posição do card';
COMMENT ON COLUMN user_settings.preferences IS 'JSON validado: ordem da Hoje, painéis, atalhos, visualizações, opções do +, etiquetas de tela. Número exibido vem sempre da área dona.';
COMMENT ON COLUMN user_settings.minimalist_layout IS 'modo minimalista (layout limpo, cor só no ícone/borda); nasce desligado: ensina no modo normal e a pessoa escolhe o minimalista depois; desligar volta ao visual colorido sem apagar nada';
COMMENT ON COLUMN user_settings.large_text IS 'texto maior na escala de fontes do aplicativo';
COMMENT ON COLUMN user_settings.ranking_enabled IS 'competição/ranking: desligar some com a posição e com a comparação, sem apagar pontos';

CREATE TABLE IF NOT EXISTS subscriptions (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  plan                  TEXT NOT NULL,
  status                TEXT NOT NULL,
  provider              TEXT,
  provider_ref          TEXT,
  current_period_end    TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_subscriptions PRIMARY KEY (id),
  CONSTRAINT fk_subscriptions_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_subscriptions_provider_ref UNIQUE (provider, provider_ref),
  CONSTRAINT ck_subscriptions_plan CHECK (plan IN ('simple', 'complete')),
  CONSTRAINT ck_subscriptions_status CHECK (status IN ('active', 'past_due', 'canceled', 'trial')),
  CONSTRAINT ck_subscriptions_period CHECK (current_period_end IS NULL OR current_period_end >= created_at)
);
COMMENT ON TABLE subscriptions IS 'Assinatura do Completo. Pagamento real é ponto de conexão; comissão de afiliado nasce daqui, calculada no servidor.';
COMMENT ON COLUMN subscriptions.plan IS 'simple | complete';
COMMENT ON COLUMN subscriptions.status IS 'active | past_due | canceled | trial';
COMMENT ON COLUMN subscriptions.provider IS 'provedor de pagamento';
COMMENT ON COLUMN subscriptions.provider_ref IS 'id da assinatura no provedor; único por provedor';
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscriptions_one_active_per_user ON subscriptions (user_id) WHERE status IN ('active', 'trial');

-- =====================================================================
-- 2. HÁBITOS, CHECK-INS, CHAMA E CONGELAMENTOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS habits (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  name                  TEXT NOT NULL,
  icon                  TEXT,
  color                 TEXT,
  schedule_kind         TEXT NOT NULL,
  week_target           INTEGER,
  weekdays              INTEGER[],
  counts_for_checkin    BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  archived_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_habits PRIMARY KEY (id),
  CONSTRAINT fk_habits_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_habits_schedule_kind CHECK (schedule_kind IN ('daily', 'times_per_week', 'weekdays')),
  CONSTRAINT ck_habits_week_target CHECK ((schedule_kind = 'times_per_week' AND week_target BETWEEN 1 AND 7) OR (schedule_kind <> 'times_per_week' AND (week_target IS NULL OR week_target BETWEEN 1 AND 7))),
  CONSTRAINT ck_habits_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE habits IS 'Hábito é privado: nunca aparece no perfil público. Tracinhos da semana derivam de check_ins.';
COMMENT ON COLUMN habits.icon IS 'ícone escolhido ou personalizado';
COMMENT ON COLUMN habits.color IS 'hábito é verde por padrão visual';
COMMENT ON COLUMN habits.schedule_kind IS 'daily | times_per_week | weekdays';
COMMENT ON COLUMN habits.week_target IS 'vezes por semana combinadas';
COMMENT ON COLUMN habits.weekdays IS 'dias certos da semana (1=segunda..7=domingo), quando schedule_kind=weekdays';
COMMENT ON COLUMN habits.counts_for_checkin IS 'faz parte do combinado que fecha o dia';
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON habits (user_id);
CREATE INDEX IF NOT EXISTS idx_habits_user_active_order ON habits (user_id, sort_order) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS check_ins (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  habit_id              UUID NOT NULL,
  day                   DATE NOT NULL,
  done_at               TIMESTAMPTZ NOT NULL,
  source                TEXT NOT NULL DEFAULT 'manual',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_check_ins PRIMARY KEY (id),
  CONSTRAINT fk_check_ins_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_check_ins_habit FOREIGN KEY (habit_id) REFERENCES habits (id),
  CONSTRAINT uq_check_ins_day UNIQUE (habit_id, day),
  CONSTRAINT ck_check_ins_source CHECK (source IN ('manual', 'activity', 'focus', 'assistant'))
);
COMMENT ON TABLE check_ins IS 'Um check por hábito por dia. Tarefas não influenciam a chama; fechar o combinado é o check-in do dia.';
COMMENT ON COLUMN check_ins.day IS 'dia no fuso da pessoa';
COMMENT ON COLUMN check_ins.source IS 'manual | activity | focus | assistant';
CREATE INDEX IF NOT EXISTS idx_check_ins_user_id_day ON check_ins (user_id, day);

CREATE TABLE IF NOT EXISTS streaks (
  user_id               UUID NOT NULL,
  current_days          INTEGER NOT NULL DEFAULT 0,
  best_days             INTEGER NOT NULL DEFAULT 0,
  flame_level           TEXT,
  plant_stage           TEXT,
  last_closed_day       DATE,
  pending_freeze_day    DATE,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_streaks PRIMARY KEY (user_id),
  CONSTRAINT fk_streaks_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_streaks_days CHECK (current_days >= 0 AND best_days >= current_days)
);
COMMENT ON TABLE streaks IS 'Derivado de check_ins + congelamentos. Chama apagada zera dias seguidos, não pontos do mês, planta nem selos.';
COMMENT ON COLUMN streaks.current_days IS 'dias seguidos da chama';
COMMENT ON COLUMN streaks.flame_level IS 'Faísca..Deus da Constância; derivado, guardado p/ leitura rápida';
COMMENT ON COLUMN streaks.plant_stage IS 'Semente..Floresta Amazônica; tempo de constância, nunca encolhe';
COMMENT ON COLUMN streaks.pending_freeze_day IS 'decisão pendente da manhã seguinte; nada é gasto sozinho';

CREATE TABLE IF NOT EXISTS streak_freezes (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  origin                TEXT NOT NULL,
  quota_month           DATE,
  covered_day           DATE,
  used_at               TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_streak_freezes PRIMARY KEY (id),
  CONSTRAINT fk_streak_freezes_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_streak_freezes_origin CHECK (origin IN ('monthly_quota', 'chest', 'friend')),
  CONSTRAINT ck_streak_freezes_quota_month CHECK ((origin = 'monthly_quota' AND quota_month IS NOT NULL) OR origin <> 'monthly_quota'),
  CONSTRAINT ck_streak_freezes_used_pair CHECK ((covered_day IS NULL AND used_at IS NULL) OR (covered_day IS NOT NULL AND used_at IS NOT NULL))
);
COMMENT ON TABLE streak_freezes IS 'Ao usar, gasta primeiro o da cota do mês, depois o guardado. Congelamento nunca é automático.';
COMMENT ON COLUMN streak_freezes.origin IS 'monthly_quota (2/mês) | chest (+1 guardado por baú, sem vencer) | friend';
COMMENT ON COLUMN streak_freezes.quota_month IS 'mês da cota, quando origin=monthly_quota';
COMMENT ON COLUMN streak_freezes.covered_day IS 'dia coberto ao usar; nulo enquanto guardado';
CREATE INDEX IF NOT EXISTS idx_streak_freezes_user_id ON streak_freezes (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_streak_freezes_monthly_quota ON streak_freezes (user_id, quota_month) WHERE origin = 'monthly_quota';

CREATE TABLE IF NOT EXISTS freeze_transfers (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  from_user_id          UUID NOT NULL,
  to_user_id            UUID NOT NULL,
  status                TEXT NOT NULL,
  idempotency_key       TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_freeze_transfers PRIMARY KEY (id),
  CONSTRAINT fk_freeze_from FOREIGN KEY (from_user_id) REFERENCES users (id),
  CONSTRAINT fk_freeze_to FOREIGN KEY (to_user_id) REFERENCES users (id),
  CONSTRAINT uq_freeze_transfers_idempotency UNIQUE (from_user_id, idempotency_key),
  CONSTRAINT ck_freeze_transfers_status CHECK (status IN ('sent', 'received', 'canceled')),
  CONSTRAINT ck_freeze_transfers_distinct_users CHECK (from_user_id <> to_user_id)
);
COMMENT ON TABLE freeze_transfers IS 'Ponto de conexão do envio entre amigos (em breve, regras a definir). Quem manda perde um guardado, quem recebe ganha um, em transação no servidor, sem creditar duas vezes.';
COMMENT ON COLUMN freeze_transfers.status IS 'sent | received | canceled';
COMMENT ON COLUMN freeze_transfers.idempotency_key IS 'chave gerada pelo servidor por envio; repetir a mesma chamada nunca credita duas vezes';
CREATE INDEX IF NOT EXISTS idx_freeze_transfers_to_user_id ON freeze_transfers (to_user_id);

-- =====================================================================
-- 3. METAS
-- =====================================================================

CREATE TABLE IF NOT EXISTS goals (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  title                 TEXT NOT NULL,
  horizon_days          INTEGER NOT NULL,
  starts_on             DATE NOT NULL,
  due_on                DATE NOT NULL,
  status                TEXT NOT NULL DEFAULT 'active',
  plan                  JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_goals PRIMARY KEY (id),
  CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_goals_horizon CHECK (horizon_days IN (21, 90, 365)),
  CONSTRAINT ck_goals_status CHECK (status IN ('active', 'done', 'archived')),
  CONSTRAINT ck_goals_dates CHECK (due_on >= starts_on)
);
COMMENT ON TABLE goals IS 'Meta é privada: nunca aparece no perfil público. Meta maior é onde chegar; hábito é o passo repetido.';
COMMENT ON COLUMN goals.horizon_days IS '21 (verde) | 90 (dourado) | 365 (roxo)';
COMMENT ON COLUMN goals.due_on IS 'prazo da meta; aparece no calendário de tarefas';
COMMENT ON COLUMN goals.status IS 'active | done | archived';
COMMENT ON COLUMN goals.plan IS 'JSON do plano prático gerado; meta diária vira ritual, sem faixas de dias';
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals (user_id);

CREATE TABLE IF NOT EXISTS goal_steps (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  goal_id               UUID NOT NULL,
  title                 TEXT NOT NULL,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  done_at               TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_goal_steps PRIMARY KEY (id),
  CONSTRAINT fk_goal_steps_goal FOREIGN KEY (goal_id) REFERENCES goals (id),
  CONSTRAINT ck_goal_steps_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE goal_steps IS 'Passos/marcos da meta. Passo feito pontua uma vez só (unicidade em point_entries).';
CREATE INDEX IF NOT EXISTS idx_goal_steps_goal_id ON goal_steps (goal_id);

CREATE TABLE IF NOT EXISTS goal_habits (
  goal_id               UUID NOT NULL,
  habit_id              UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_goal_habits PRIMARY KEY (goal_id, habit_id),
  CONSTRAINT fk_goal_habits_goal FOREIGN KEY (goal_id) REFERENCES goals (id),
  CONSTRAINT fk_goal_habits_habit FOREIGN KEY (habit_id) REFERENCES habits (id)
);
COMMENT ON TABLE goal_habits IS 'Liga meta ↔ hábito. Hábito pode ter o mesmo nome da meta e hábitos secundários relacionados.';
CREATE INDEX IF NOT EXISTS idx_goal_habits_habit_id ON goal_habits (habit_id);

-- =====================================================================
-- 4. TAREFAS, QUADROS E MATRIZ
-- =====================================================================

CREATE TABLE IF NOT EXISTS boards (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  name                  TEXT NOT NULL,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_boards PRIMARY KEY (id),
  CONSTRAINT fk_boards_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_boards_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE boards IS 'Quadros privados. Novo quadro só na tela inicial de Quadros.';
CREATE INDEX IF NOT EXISTS idx_boards_user_id ON boards (user_id);

CREATE TABLE IF NOT EXISTS board_stages (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  board_id              UUID NOT NULL,
  name                  TEXT NOT NULL,
  color                 TEXT,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  is_done               BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_board_stages PRIMARY KEY (id),
  CONSTRAINT fk_board_stages_board FOREIGN KEY (board_id) REFERENCES boards (id),
  CONSTRAINT ck_board_stages_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE board_stages IS 'Etapas personalizáveis, terminando em adicionar uma nova etapa.';
COMMENT ON COLUMN board_stages.name IS 'A fazer | Fazendo | Feito | etapa criada pela pessoa';
COMMENT ON COLUMN board_stages.is_done IS 'andar para Feito conclui a tarefa na matriz';
CREATE INDEX IF NOT EXISTS idx_board_stages_board_id ON board_stages (board_id);

CREATE TABLE IF NOT EXISTS cards (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  board_id              UUID,
  stage_id              UUID,
  goal_id               UUID,
  title                 TEXT NOT NULL,
  description           TEXT,
  urgent                BOOLEAN NOT NULL DEFAULT FALSE,
  important             BOOLEAN NOT NULL DEFAULT FALSE,
  quadrant              TEXT,
  due_at                TIMESTAMPTZ,
  fatal_due_at          TIMESTAMPTZ,
  done_at               TIMESTAMPTZ,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_cards PRIMARY KEY (id),
  CONSTRAINT fk_cards_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_cards_board FOREIGN KEY (board_id) REFERENCES boards (id),
  CONSTRAINT fk_cards_stage FOREIGN KEY (stage_id) REFERENCES board_stages (id),
  CONSTRAINT fk_cards_goal FOREIGN KEY (goal_id) REFERENCES goals (id),
  CONSTRAINT ck_cards_quadrant CHECK (quadrant IS NULL OR quadrant IN ('do_first', 'schedule', 'delegate', 'eliminate')),
  CONSTRAINT ck_cards_fatal_after_due CHECK (fatal_due_at IS NULL OR due_at IS NULL OR fatal_due_at >= due_at),
  CONSTRAINT ck_cards_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE cards IS 'Concluir na matriz move o cartão para Feito e vice-versa; reabrir num lugar reabre no outro. Validar no servidor: fatal nunca antes do realizar.';
COMMENT ON COLUMN cards.id IS 'cartão = tarefa; fonte única Tarefas × Matriz × Quadros';
COMMENT ON COLUMN cards.goal_id IS 'tarefa ligada à meta';
COMMENT ON COLUMN cards.quadrant IS 'do_first (vermelho) | schedule (laranja) | delegate (amarelo) | eliminate (cinza); uma fonte só com urgent/important';
COMMENT ON COLUMN cards.due_at IS 'prazo para realizar, com hora';
COMMENT ON COLUMN cards.fatal_due_at IS 'prazo fatal; guia ordenação, destaques e alertas; nunca antes do realizar';
COMMENT ON COLUMN cards.done_at IS 'concluída sai da lista principal e vai para a página de concluídas filtrável';
CREATE INDEX IF NOT EXISTS idx_cards_user_id_done_at ON cards (user_id, done_at);
CREATE INDEX IF NOT EXISTS idx_cards_board_id ON cards (board_id);
CREATE INDEX IF NOT EXISTS idx_cards_stage_id ON cards (stage_id);
CREATE INDEX IF NOT EXISTS idx_cards_goal_id ON cards (goal_id);
CREATE INDEX IF NOT EXISTS idx_cards_board_stage_order ON cards (board_id, stage_id, sort_order);

-- =====================================================================
-- 5. FINANÇAS (sempre privadas)
-- =====================================================================

CREATE TABLE IF NOT EXISTS finance_categories (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID,
  name                  TEXT NOT NULL,
  color                 TEXT,
  icon                  TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_finance_categories PRIMARY KEY (id),
  CONSTRAINT fk_finance_categories_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE finance_categories IS 'Categorias com cor; lista termina em adicionar uma nova.';
COMMENT ON COLUMN finance_categories.user_id IS 'nulo = categoria do sistema';
CREATE INDEX IF NOT EXISTS idx_finance_categories_user_id ON finance_categories (user_id);

CREATE TABLE IF NOT EXISTS recurring_series (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  category_id           UUID,
  description           TEXT NOT NULL,
  amount_cents          BIGINT NOT NULL,
  day_of_month          INTEGER NOT NULL,
  starts_on             DATE NOT NULL,
  ends_on               DATE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_recurring_series PRIMARY KEY (id),
  CONSTRAINT fk_recurring_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_recurring_category FOREIGN KEY (category_id) REFERENCES finance_categories (id),
  CONSTRAINT ck_recurring_amount CHECK (amount_cents <> 0),
  CONSTRAINT ck_recurring_day_of_month CHECK (day_of_month BETWEEN 1 AND 31),
  CONSTRAINT ck_recurring_dates CHECK (ends_on IS NULL OR ends_on >= starts_on)
);
COMMENT ON TABLE recurring_series IS 'Recorrente mensal gera lançamentos; telas mostram só o mês corrente e parcelas futuras como compromissos.';
COMMENT ON COLUMN recurring_series.amount_cents IS 'centavos inteiros; negativo = saída';
CREATE INDEX IF NOT EXISTS idx_recurring_series_user_id ON recurring_series (user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_series_category_id ON recurring_series (category_id);

CREATE TABLE IF NOT EXISTS finance_entries (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  category_id           UUID,
  recurring_id          UUID,
  description           TEXT NOT NULL,
  amount_cents          BIGINT NOT NULL,
  entry_date            DATE NOT NULL,
  source                TEXT NOT NULL DEFAULT 'manual',
  external_ref          TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_finance_entries PRIMARY KEY (id),
  CONSTRAINT fk_finance_entries_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_finance_entries_category FOREIGN KEY (category_id) REFERENCES finance_categories (id),
  CONSTRAINT fk_finance_entries_recurring FOREIGN KEY (recurring_id) REFERENCES recurring_series (id),
  CONSTRAINT uq_finance_entries_external UNIQUE (user_id, source, external_ref),
  CONSTRAINT ck_finance_entries_amount CHECK (amount_cents <> 0),
  CONSTRAINT ck_finance_entries_source CHECK (source IN ('manual', 'voice', 'import', 'recurring'))
);
COMMENT ON TABLE finance_entries IS 'Finanças nunca aparecem no perfil público nem na retrospectiva compartilhável. Saldo e resultado do mês são derivados.';
COMMENT ON COLUMN finance_entries.recurring_id IS 'origem recorrente, quando gerado por ela';
COMMENT ON COLUMN finance_entries.amount_cents IS 'centavos inteiros; positivo entra, negativo sai';
COMMENT ON COLUMN finance_entries.source IS 'manual | voice | import | recurring';
COMMENT ON COLUMN finance_entries.external_ref IS 'id externo da importação; único por usuário+origem p/ não duplicar';
CREATE INDEX IF NOT EXISTS idx_finance_entries_user_id_entry_date ON finance_entries (user_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_finance_entries_category_id ON finance_entries (category_id);
CREATE INDEX IF NOT EXISTS idx_finance_entries_recurring_id ON finance_entries (recurring_id);
CREATE INDEX IF NOT EXISTS idx_finance_entries_user_category_date ON finance_entries (user_id, category_id, entry_date);

CREATE TABLE IF NOT EXISTS finance_budgets (
  user_id               UUID NOT NULL,
  category_id           UUID NOT NULL,
  monthly_limit_cents   BIGINT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_finance_budgets PRIMARY KEY (user_id, category_id),
  CONSTRAINT fk_finance_budgets_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_finance_budgets_category FOREIGN KEY (category_id) REFERENCES finance_categories (id),
  CONSTRAINT ck_finance_budgets_limit CHECK (monthly_limit_cents >= 0)
);
COMMENT ON TABLE finance_budgets IS 'Meta de gasto por categoria; aviso dourado em 80%, alerta vermelho ao passar. Gasto do mês é derivado.';
CREATE INDEX IF NOT EXISTS idx_finance_budgets_category_id ON finance_budgets (category_id);

-- =====================================================================
-- 6. ATIVIDADES E INTEGRAÇÕES
-- =====================================================================

CREATE TABLE IF NOT EXISTS activity_types (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID,
  name                  TEXT NOT NULL,
  icon                  TEXT,
  color                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_activity_types PRIMARY KEY (id),
  CONSTRAINT fk_activity_types_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE activity_types IS 'Atividade não é só esporte: leitura, curso, carreira e saúde também.';
COMMENT ON COLUMN activity_types.user_id IS 'nulo = tipo do sistema; lista termina em criar uma nova';
COMMENT ON COLUMN activity_types.name IS 'correr, ciclismo, leitura, curso, certificação...';
CREATE INDEX IF NOT EXISTS idx_activity_types_user_id ON activity_types (user_id);

CREATE TABLE IF NOT EXISTS activities (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  activity_type_id      UUID,
  title                 TEXT NOT NULL,
  started_at            TIMESTAMPTZ NOT NULL,
  duration_seconds      INTEGER,
  distance_meters       BIGINT,
  source                TEXT NOT NULL DEFAULT 'manual',
  external_ref          TEXT,
  habit_id              UUID,
  goal_id               UUID,
  card_id               UUID,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_activities PRIMARY KEY (id),
  CONSTRAINT fk_activities_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_activities_type FOREIGN KEY (activity_type_id) REFERENCES activity_types (id),
  CONSTRAINT fk_activities_habit FOREIGN KEY (habit_id) REFERENCES habits (id),
  CONSTRAINT fk_activities_goal FOREIGN KEY (goal_id) REFERENCES goals (id),
  CONSTRAINT fk_activities_card FOREIGN KEY (card_id) REFERENCES cards (id),
  CONSTRAINT uq_activities_external UNIQUE (user_id, source, external_ref),
  CONSTRAINT ck_activities_source CHECK (source IN ('manual', 'strava')),
  CONSTRAINT ck_activities_measures CHECK ((duration_seconds IS NULL OR duration_seconds >= 0) AND (distance_meters IS NULL OR distance_meters >= 0))
);
COMMENT ON TABLE activities IS 'Privada até a pessoa compartilhar como conquista no Juntos. Treino só conta quando sincronizar e mostrar concluído.';
COMMENT ON COLUMN activities.source IS 'manual | strava; com prova vale mais ponto';
COMMENT ON COLUMN activities.external_ref IS 'id externo do Strava; único por usuário';
COMMENT ON COLUMN activities.habit_id IS 'atividade pode marcar hábito';
COMMENT ON COLUMN activities.goal_id IS 'atividade pode avançar meta';
COMMENT ON COLUMN activities.card_id IS 'atividade pode fechar cartão';
CREATE INDEX IF NOT EXISTS idx_activities_user_id_started_at ON activities (user_id, started_at);
CREATE INDEX IF NOT EXISTS idx_activities_activity_type_id ON activities (activity_type_id);
CREATE INDEX IF NOT EXISTS idx_activities_habit_id ON activities (habit_id);
CREATE INDEX IF NOT EXISTS idx_activities_goal_id ON activities (goal_id);
CREATE INDEX IF NOT EXISTS idx_activities_card_id ON activities (card_id);
CREATE INDEX IF NOT EXISTS idx_activities_user_source_started ON activities (user_id, source, started_at DESC);

CREATE TABLE IF NOT EXISTS integrations (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  provider              TEXT NOT NULL,
  account_ref           TEXT,
  scopes                TEXT[],
  token_ciphertext      TEXT,
  last_synced_at        TIMESTAMPTZ,
  status                TEXT NOT NULL DEFAULT 'connected',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_integrations PRIMARY KEY (id),
  CONSTRAINT fk_integrations_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_integrations UNIQUE (user_id, provider),
  CONSTRAINT ck_integrations_provider CHECK (provider IN ('strava', 'google_calendar', 'google_sheets')),
  CONSTRAINT ck_integrations_status CHECK (status IN ('connected', 'disconnected', 'error'))
);
COMMENT ON TABLE integrations IS 'Conectores com OAuth no servidor. Na simulação, conectar é prévia rotulada.';
COMMENT ON COLUMN integrations.provider IS 'strava | google_calendar | google_sheets';
COMMENT ON COLUMN integrations.scopes IS 'permissões concedidas; agenda e Strava somente leitura onde definido';
COMMENT ON COLUMN integrations.token_ciphertext IS 'token cifrado no servidor; nunca no aparelho nem em texto puro';
COMMENT ON COLUMN integrations.status IS 'connected | disconnected | error';

CREATE TABLE IF NOT EXISTS calendar_events (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  integration_id        UUID,
  external_ref          TEXT,
  title                 TEXT NOT NULL,
  starts_at             TIMESTAMPTZ NOT NULL,
  ends_at               TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_calendar_events PRIMARY KEY (id),
  CONSTRAINT fk_calendar_events_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_calendar_events_integration FOREIGN KEY (integration_id) REFERENCES integrations (id),
  CONSTRAINT uq_calendar_events_external UNIQUE (user_id, external_ref),
  CONSTRAINT ck_calendar_events_dates CHECK (ends_at IS NULL OR ends_at >= starts_at)
);
COMMENT ON TABLE calendar_events IS 'Eventos importados somente leitura.';
COMMENT ON COLUMN calendar_events.external_ref IS 'id externo do Google Agenda; único por usuário';
CREATE INDEX IF NOT EXISTS idx_calendar_events_user_id_starts_at ON calendar_events (user_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_calendar_events_integration_id ON calendar_events (integration_id);

-- =====================================================================
-- 7. FOCO DO DIA, FOCO RÁPIDO/POMODORO, REVISÃO E VIDA EM SEMANAS
-- =====================================================================

CREATE TABLE IF NOT EXISTS daily_focuses (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  day                   DATE NOT NULL,
  kind                  TEXT NOT NULL,
  target_id             UUID NOT NULL,
  title_snapshot        TEXT NOT NULL,
  done                  BOOLEAN NOT NULL DEFAULT FALSE,
  done_at               TIMESTAMPTZ,
  charge_time           TIME DEFAULT TIME '18:00',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_daily_focuses PRIMARY KEY (id),
  CONSTRAINT fk_daily_focuses_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_daily_focuses_day UNIQUE (user_id, day),
  CONSTRAINT ck_daily_focuses_kind CHECK (kind IN ('task', 'habit')),
  CONSTRAINT ck_daily_focuses_done_pair CHECK ((done = FALSE AND done_at IS NULL) OR (done = TRUE AND done_at IS NOT NULL))
);
COMMENT ON TABLE daily_focuses IS 'Uma coisa importante por dia, não obrigatório todo dia, grátis nos dois modos. Marcar sincroniza tarefa/hábito; escolher outro depois de cumprir substitui a linha do dia.';
COMMENT ON COLUMN daily_focuses.kind IS 'task | habit (meta não entra na escolha)';
COMMENT ON COLUMN daily_focuses.target_id IS 'id da tarefa ou do hábito dono';
COMMENT ON COLUMN daily_focuses.title_snapshot IS 'nome da escolha para o histórico';
COMMENT ON COLUMN daily_focuses.charge_time IS 'cobrança do assistente/notificação se ainda pendente';
CREATE INDEX IF NOT EXISTS idx_daily_focuses_user_id_day ON daily_focuses (user_id, day);

CREATE TABLE IF NOT EXISTS focus_sessions (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  daily_focus_id        UUID,
  target_kind           TEXT,
  target_id             UUID,
  planned_minutes       INTEGER NOT NULL,
  started_at            TIMESTAMPTZ NOT NULL,
  ended_at              TIMESTAMPTZ NOT NULL,
  completed             BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_focus_sessions PRIMARY KEY (id),
  CONSTRAINT fk_focus_sessions_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_focus_sessions_focus FOREIGN KEY (daily_focus_id) REFERENCES daily_focuses (id),
  CONSTRAINT ck_focus_sessions_target_kind CHECK (target_kind IS NULL OR target_kind IN ('task', 'habit', 'none')),
  CONSTRAINT ck_focus_sessions_target_pair CHECK ((target_kind IS NULL OR target_kind = 'none') = (target_id IS NULL)),
  CONSTRAINT ck_focus_sessions_minutes CHECK (planned_minutes > 0),
  CONSTRAINT ck_focus_sessions_dates CHECK (ended_at >= started_at)
);
COMMENT ON TABLE focus_sessions IS 'Fim de ciclo vinculado pergunta se concluiu ou precisa de mais uma sessão; nunca marca sozinho.';
COMMENT ON COLUMN focus_sessions.daily_focus_id IS 'sessão vinculada ao Foco do dia, quando a pessoa escolher';
COMMENT ON COLUMN focus_sessions.target_kind IS 'task | habit | none; vincular nunca é obrigatório';
COMMENT ON COLUMN focus_sessions.planned_minutes IS '10 | 25 | 50; ciclo Pomodoro 25 foco + 5 descanso';
COMMENT ON COLUMN focus_sessions.ended_at IS 'só vira sessão quando zera; parar antes não grava';
CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_id_started_at ON focus_sessions (user_id, started_at);
CREATE INDEX IF NOT EXISTS idx_focus_sessions_daily_focus_id ON focus_sessions (daily_focus_id);

CREATE TABLE IF NOT EXISTS daily_reviews (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  day                   DATE NOT NULL,
  energy                INTEGER,
  mood                  INTEGER,
  planned               INTEGER,
  worth_repeating       TEXT,
  dont_repeat           TEXT,
  next_step             TEXT,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_daily_reviews PRIMARY KEY (id),
  CONSTRAINT fk_daily_reviews_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_daily_reviews_day UNIQUE (user_id, day),
  CONSTRAINT ck_review_energy CHECK (energy IS NULL OR energy BETWEEN 1 AND 5),
  CONSTRAINT ck_review_mood CHECK (mood IS NULL OR mood BETWEEN 1 AND 5),
  CONSTRAINT ck_review_planned CHECK (planned IS NULL OR planned BETWEEN 1 AND 5)
);
COMMENT ON TABLE daily_reviews IS 'Uma tela só, sem entrevista e sem ferramenta Diário separada. Frase do dia mora no topo da Revisão, ligada ao dia anterior.';
COMMENT ON COLUMN daily_reviews.energy IS '1 a 5';
COMMENT ON COLUMN daily_reviews.mood IS '1 a 5';
COMMENT ON COLUMN daily_reviews.planned IS '1 a 5: consegui fazer o que planejei hoje';
COMMENT ON COLUMN daily_reviews.worth_repeating IS 'opcional: vale repetir e torna o resto mais fácil';
COMMENT ON COLUMN daily_reviews.dont_repeat IS 'opcional: não devo repetir';
COMMENT ON COLUMN daily_reviews.next_step IS 'opcional: o que devo fazer para amanhã; vira tarefa num toque, sem duplicar';
COMMENT ON COLUMN daily_reviews.notes IS 'opcional: anotações gerais do dia';
CREATE INDEX IF NOT EXISTS idx_daily_reviews_user_id_day ON daily_reviews (user_id, day);

CREATE TABLE IF NOT EXISTS review_options (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  label                 TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_review_options PRIMARY KEY (id),
  CONSTRAINT fk_review_options_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE review_options IS 'Legado da entrevista antiga; manter só para leitura de registro velho.';
CREATE INDEX IF NOT EXISTS idx_review_options_user_id ON review_options (user_id);

CREATE TABLE IF NOT EXISTS life_squares (
  user_id               UUID NOT NULL,
  birth_date            DATE,
  life_expectancy_years INTEGER NOT NULL DEFAULT 100,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_life_squares PRIMARY KEY (user_id),
  CONSTRAINT fk_life_squares_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_life_squares_expectancy CHECK (life_expectancy_years BETWEEN 1 AND 130)
);
COMMENT ON TABLE life_squares IS 'Uma linha por usuário; quadradinhos derivam da data. Último brinde do gratuito, depois dele só o Completo.';
COMMENT ON COLUMN life_squares.life_expectancy_years IS '5.218 semanas até 100 anos';

-- =====================================================================
-- 8. JUNTOS: AMIGOS, VITÓRIAS, PARABÉNS, ELOGIOS E DEPOIMENTOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS friendships (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  friend_id             UUID NOT NULL,
  status                TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_friendships PRIMARY KEY (id),
  CONSTRAINT fk_friendships_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_friendships_friend FOREIGN KEY (friend_id) REFERENCES users (id),
  CONSTRAINT uq_friendships UNIQUE (user_id, friend_id),
  CONSTRAINT ck_friendships_status CHECK (status IN ('pending', 'connected', 'close')),
  CONSTRAINT ck_friendships_distinct_users CHECK (user_id <> friend_id)
);
COMMENT ON TABLE friendships IS 'Conectar para incentivar envia pedido; só depois a estrelinha marca amigo próximo.';
COMMENT ON COLUMN friendships.status IS 'pending | connected | close (amigo próximo, estrelinha)';
CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships (user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships (friend_id);

CREATE TABLE IF NOT EXISTS posts (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  kind                  TEXT NOT NULL,
  title                 TEXT NOT NULL,
  body                  TEXT,
  photo_key             TEXT,
  source_kind           TEXT,
  source_id             UUID,
  day                   DATE NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_posts PRIMARY KEY (id),
  CONSTRAINT fk_posts_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_posts_kind CHECK (kind IN ('win', 'habit', 'goal', 'activity', 'retrospective', 'custom')),
  CONSTRAINT ck_posts_source_kind CHECK (source_kind IS NULL OR source_kind IN ('habit', 'goal', 'activity', 'daily_focus')),
  CONSTRAINT ck_posts_source_pair CHECK ((source_kind IS NULL) = (source_id IS NULL))
);
COMMENT ON TABLE posts IS 'Rede social de incentivo: só o que a pessoa ganhou/conquistou. Compartilhar nunca é padrão e nunca publica direto sem editar.';
COMMENT ON COLUMN posts.kind IS 'win | habit | goal | activity | retrospective | custom';
COMMENT ON COLUMN posts.photo_key IS 'foto opcional; chave de arquivo';
COMMENT ON COLUMN posts.source_kind IS 'habit | goal | activity | daily_focus, quando nasce de uma conquista';
COMMENT ON COLUMN posts.day IS 'feed do dia com fim explícito, sem rolagem infinita';
CREATE INDEX IF NOT EXISTS idx_posts_day_user_id ON posts (day, user_id);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts (user_id);
CREATE INDEX IF NOT EXISTS idx_posts_user_created ON posts (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS cheers (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  post_id               UUID NOT NULL,
  user_id               UUID NOT NULL,
  kind                  TEXT NOT NULL DEFAULT 'congrats',
  body                  TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_cheers PRIMARY KEY (id),
  CONSTRAINT fk_cheers_post FOREIGN KEY (post_id) REFERENCES posts (id),
  CONSTRAINT fk_cheers_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_cheers UNIQUE (post_id, user_id, kind)
);
COMMENT ON TABLE cheers IS 'Depois de Parabéns, comentar continua disponível. Elogiar e receber elogio pontuam.';
COMMENT ON COLUMN cheers.kind IS 'parabéns de um toque, frases prontas ou texto livre';
CREATE INDEX IF NOT EXISTS idx_cheers_post_id ON cheers (post_id);
CREATE INDEX IF NOT EXISTS idx_cheers_user_id ON cheers (user_id);

CREATE TABLE IF NOT EXISTS compliments (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  from_user_id          UUID NOT NULL,
  to_user_id            UUID NOT NULL,
  kind                  TEXT NOT NULL,
  day                   DATE NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_compliments PRIMARY KEY (id),
  CONSTRAINT fk_compliments_from FOREIGN KEY (from_user_id) REFERENCES users (id),
  CONSTRAINT fk_compliments_to FOREIGN KEY (to_user_id) REFERENCES users (id),
  CONSTRAINT uq_compliments UNIQUE (from_user_id, to_user_id, kind, day),
  CONSTRAINT ck_compliments_distinct_users CHECK (from_user_id <> to_user_id)
);
COMMENT ON TABLE compliments IS 'Elogio de um toque; unicidade para não pontuar de novo.';
CREATE INDEX IF NOT EXISTS idx_compliments_to_user_id ON compliments (to_user_id);

CREATE TABLE IF NOT EXISTS testimonials (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  author_id             UUID NOT NULL,
  profile_id            UUID NOT NULL,
  body                  TEXT NOT NULL,
  approved              BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_testimonials PRIMARY KEY (id),
  CONSTRAINT fk_testimonials_author FOREIGN KEY (author_id) REFERENCES users (id),
  CONSTRAINT fk_testimonials_profile FOREIGN KEY (profile_id) REFERENCES users (id)
);
COMMENT ON TABLE testimonials IS 'Depoimentos estilo Orkut no perfil público.';
COMMENT ON COLUMN testimonials.approved IS 'aprovação do dono antes de aparecer';
CREATE INDEX IF NOT EXISTS idx_testimonials_author_id ON testimonials (author_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_profile_id ON testimonials (profile_id);

-- =====================================================================
-- 9. DESAFIOS E JOGOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS challenges (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  creator_id            UUID NOT NULL,
  activity_name         TEXT NOT NULL,
  metric                TEXT NOT NULL,
  target_value          DOUBLE PRECISION NOT NULL,
  per_session_value     DOUBLE PRECISION,
  times_per_week        INTEGER,
  starts_on             DATE NOT NULL,
  ends_on               DATE NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_challenges PRIMARY KEY (id),
  CONSTRAINT fk_challenges_creator FOREIGN KEY (creator_id) REFERENCES users (id),
  CONSTRAINT ck_challenges_metric CHECK (metric IN ('distance_km', 'sessions', 'points', 'custom')),
  CONSTRAINT ck_challenges_target CHECK (target_value > 0 AND (per_session_value IS NULL OR per_session_value > 0)),
  CONSTRAINT ck_challenges_times_per_week CHECK (times_per_week IS NULL OR times_per_week BETWEEN 1 AND 7),
  CONSTRAINT ck_challenges_dates CHECK (ends_on >= starts_on)
);
COMMENT ON TABLE challenges IS 'Desafio entre amigos sem competição direta. Progresso lê a métrica da área dona, sem escrever nela.';
COMMENT ON COLUMN challenges.activity_name IS 'só a atividade; nome fixo não é obrigatório';
COMMENT ON COLUMN challenges.metric IS 'distance_km | sessions | points | custom';
COMMENT ON COLUMN challenges.per_session_value IS 'ex.: 20 km por vez, 3x na semana = 60 km';
CREATE INDEX IF NOT EXISTS idx_challenges_creator_id ON challenges (creator_id);

CREATE TABLE IF NOT EXISTS challenge_participants (
  challenge_id          UUID NOT NULL,
  user_id               UUID NOT NULL,
  joined_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  progress_value        DOUBLE PRECISION NOT NULL DEFAULT 0,
  CONSTRAINT pk_challenge_participants PRIMARY KEY (challenge_id, user_id),
  CONSTRAINT fk_challenge_participants_challenge FOREIGN KEY (challenge_id) REFERENCES challenges (id),
  CONSTRAINT fk_challenge_participants_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_challenge_participants_progress CHECK (progress_value >= 0)
);
COMMENT ON TABLE challenge_participants IS 'Participantes do desafio.';
COMMENT ON COLUMN challenge_participants.progress_value IS 'derivado da métrica; bônus é point_entries fora do passe';
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user_id ON challenge_participants (user_id);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  theme                 TEXT NOT NULL,
  difficulty            TEXT NOT NULL,
  question              TEXT NOT NULL,
  options               TEXT[] NOT NULL,
  correct_index         INTEGER NOT NULL,
  explanation           TEXT,
  version               INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT pk_quiz_questions PRIMARY KEY (id),
  CONSTRAINT ck_quiz_questions_options CHECK (CARDINALITY(options) >= 2),
  CONSTRAINT ck_quiz_questions_correct_index CHECK (correct_index >= 0 AND correct_index < CARDINALITY(options)),
  CONSTRAINT ck_quiz_questions_version CHECK (version >= 1)
);
COMMENT ON TABLE quiz_questions IS 'Banco de perguntas: conteúdo versionado no servidor, não dado da pessoa.';

CREATE TABLE IF NOT EXISTS quiz_duels (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  challenger_id         UUID NOT NULL,
  opponent_id           UUID,
  theme                 TEXT NOT NULL,
  difficulty            TEXT NOT NULL,
  variant               TEXT NOT NULL,
  score_challenger      INTEGER NOT NULL DEFAULT 0,
  score_opponent        INTEGER NOT NULL DEFAULT 0,
  status                TEXT NOT NULL,
  expires_at            TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_quiz_duels PRIMARY KEY (id),
  CONSTRAINT fk_quiz_duels_challenger FOREIGN KEY (challenger_id) REFERENCES users (id),
  CONSTRAINT fk_quiz_duels_opponent FOREIGN KEY (opponent_id) REFERENCES users (id),
  CONSTRAINT ck_quiz_duels_variant CHECK (variant IN ('classic', 'lightning', 'surprise', 'rematch')),
  CONSTRAINT ck_quiz_duels_status CHECK (status IN ('waiting', 'playing', 'done', 'expired')),
  CONSTRAINT ck_quiz_duels_scores CHECK (score_challenger >= 0 AND score_opponent >= 0),
  CONSTRAINT ck_quiz_duels_distinct_users CHECK (opponent_id IS NULL OR challenger_id <> opponent_id)
);
COMMENT ON TABLE quiz_duels IS 'Quiz é duelo por tema, dificuldade e tempo.';
COMMENT ON COLUMN quiz_duels.variant IS 'classic | lightning | surprise | rematch';
COMMENT ON COLUMN quiz_duels.status IS 'waiting | playing | done | expired (24h)';
CREATE INDEX IF NOT EXISTS idx_quiz_duels_challenger_id ON quiz_duels (challenger_id);
CREATE INDEX IF NOT EXISTS idx_quiz_duels_opponent_id ON quiz_duels (opponent_id);

CREATE TABLE IF NOT EXISTS truth_myth_cards (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  category              TEXT NOT NULL,
  statement             TEXT NOT NULL,
  is_truth              BOOLEAN NOT NULL,
  explanation           TEXT NOT NULL,
  version               INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT pk_truth_myth_cards PRIMARY KEY (id),
  CONSTRAINT ck_truth_myth_cards_version CHECK (version >= 1)
);
COMMENT ON TABLE truth_myth_cards IS 'Cartas de Verdadeiro ou Mito: conteúdo versionado no servidor.';
COMMENT ON COLUMN truth_myth_cards.category IS 'saúde | treino | hábitos';

CREATE TABLE IF NOT EXISTS truth_myth_games (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  opponent_id           UUID,
  category              TEXT NOT NULL,
  card_ids              UUID[] NOT NULL,
  answers               JSONB,
  score                 INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_truth_myth_games PRIMARY KEY (id),
  CONSTRAINT fk_truth_myth_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_truth_myth_opponent FOREIGN KEY (opponent_id) REFERENCES users (id),
  CONSTRAINT ck_truth_myth_games_score CHECK (score >= 0),
  CONSTRAINT ck_truth_myth_games_distinct_users CHECK (opponent_id IS NULL OR user_id <> opponent_id)
);
COMMENT ON TABLE truth_myth_games IS 'Arrastar para responder, explicação ao responder.';
COMMENT ON COLUMN truth_myth_games.opponent_id IS 'nulo = sozinho; com amigo, mesmo baralho';
COMMENT ON COLUMN truth_myth_games.answers IS 'JSON das respostas e acertos';
CREATE INDEX IF NOT EXISTS idx_truth_myth_games_user_id ON truth_myth_games (user_id);
CREATE INDEX IF NOT EXISTS idx_truth_myth_games_opponent_id ON truth_myth_games (opponent_id);

-- =====================================================================
-- 10. PRAÇA: COMUNIDADES/FÓRUM E MARKETPLACE
-- =====================================================================

CREATE TABLE IF NOT EXISTS communities (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  creator_id            UUID NOT NULL,
  name                  TEXT NOT NULL,
  description           TEXT,
  category              TEXT NOT NULL,
  icon                  TEXT,
  color                 TEXT,
  photo_key             TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_communities PRIMARY KEY (id),
  CONSTRAINT fk_communities_creator FOREIGN KEY (creator_id) REFERENCES users (id)
);
COMMENT ON TABLE communities IS 'Comunidades estilo Orkut, dentro da Praça. Tópico de comunidade nunca divulga Marketplace.';
COMMENT ON COLUMN communities.category IS 'lista termina em adicionar uma nova';
COMMENT ON COLUMN communities.color IS 'Comunidades é verde na Praça';
COMMENT ON COLUMN communities.photo_key IS 'foto de perfil no lugar do ícone; sem capa';
CREATE INDEX IF NOT EXISTS idx_communities_creator_id ON communities (creator_id);

CREATE TABLE IF NOT EXISTS community_members (
  community_id          UUID NOT NULL,
  user_id               UUID NOT NULL,
  role                  TEXT NOT NULL DEFAULT 'member',
  joined_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_community_members PRIMARY KEY (community_id, user_id),
  CONSTRAINT fk_community_members_community FOREIGN KEY (community_id) REFERENCES communities (id),
  CONSTRAINT fk_community_members_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE community_members IS 'Entrar/sair e membros.';
COMMENT ON COLUMN community_members.role IS 'member | moderator | owner';
CREATE INDEX IF NOT EXISTS idx_community_members_user_id ON community_members (user_id);

CREATE TABLE IF NOT EXISTS topics (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  community_id          UUID NOT NULL,
  author_id             UUID NOT NULL,
  title                 TEXT NOT NULL,
  body                  TEXT,
  photo_key             TEXT,
  subjects              TEXT[],
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_topics PRIMARY KEY (id),
  CONSTRAINT fk_topics_community FOREIGN KEY (community_id) REFERENCES communities (id),
  CONSTRAINT fk_topics_author FOREIGN KEY (author_id) REFERENCES users (id)
);
COMMENT ON TABLE topics IS 'Tópicos em blocos como fórum. Estudos/material de estudo foram cancelados: não recriar.';
COMMENT ON COLUMN topics.subjects IS 'assuntos opcionais, vários por post, com cor/ícone/tag';
CREATE INDEX IF NOT EXISTS idx_topics_community_id_created_at ON topics (community_id, created_at);
CREATE INDEX IF NOT EXISTS idx_topics_author_id ON topics (author_id);

CREATE TABLE IF NOT EXISTS comments (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  topic_id              UUID,
  post_id               UUID,
  author_id             UUID NOT NULL,
  body                  TEXT NOT NULL,
  photo_key             TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_comments PRIMARY KEY (id),
  CONSTRAINT fk_comments_topic FOREIGN KEY (topic_id) REFERENCES topics (id),
  CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts (id),
  CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES users (id),
  CONSTRAINT ck_comments_exactly_one_parent CHECK ((topic_id IS NOT NULL) <> (post_id IS NOT NULL))
);
COMMENT ON TABLE comments IS 'Comentário em tópico ou postagem, foto opcional.';
CREATE INDEX IF NOT EXISTS idx_comments_topic_id_created_at ON comments (topic_id, created_at);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments (post_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON comments (author_id);

CREATE TABLE IF NOT EXISTS polls (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  topic_id              UUID NOT NULL,
  question              TEXT NOT NULL,
  options               TEXT[] NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_polls PRIMARY KEY (id),
  CONSTRAINT fk_polls_topic FOREIGN KEY (topic_id) REFERENCES topics (id),
  CONSTRAINT ck_polls_options CHECK (CARDINALITY(options) >= 2)
);
COMMENT ON TABLE polls IS 'Enquete dentro do tópico.';
CREATE INDEX IF NOT EXISTS idx_polls_topic_id ON polls (topic_id);

CREATE TABLE IF NOT EXISTS poll_votes (
  poll_id               UUID NOT NULL,
  user_id               UUID NOT NULL,
  option_index          INTEGER NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_poll_votes PRIMARY KEY (poll_id, user_id),
  CONSTRAINT fk_poll_votes_poll FOREIGN KEY (poll_id) REFERENCES polls (id),
  CONSTRAINT fk_poll_votes_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_poll_votes_option_index CHECK (option_index >= 0)
);
COMMENT ON TABLE poll_votes IS 'Um voto por pessoa por enquete.';
CREATE INDEX IF NOT EXISTS idx_poll_votes_user_id ON poll_votes (user_id);

CREATE TABLE IF NOT EXISTS companies (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  verified              BOOLEAN NOT NULL DEFAULT FALSE,
  contact_ref           TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_companies PRIMARY KEY (id)
);
COMMENT ON TABLE companies IS 'Empresas/patrocinadores do Marketplace; não é usuário comum.';
COMMENT ON COLUMN companies.verified IS 'empresa parceira é cadastro próprio verificado';

CREATE TABLE IF NOT EXISTS listings (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  seller_id             UUID,
  company_id            UUID,
  title                 TEXT NOT NULL,
  description           TEXT,
  category              TEXT NOT NULL,
  kind                  TEXT NOT NULL,
  price_cents           BIGINT,
  photo_key             TEXT,
  status                TEXT NOT NULL DEFAULT 'active',
  is_example            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_listings PRIMARY KEY (id),
  CONSTRAINT fk_listings_seller FOREIGN KEY (seller_id) REFERENCES users (id),
  CONSTRAINT fk_listings_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT ck_listings_exactly_one_seller CHECK ((seller_id IS NOT NULL) <> (company_id IS NOT NULL)),
  CONSTRAINT ck_listings_kind CHECK (kind IN ('service', 'used_item', 'sponsor')),
  CONSTRAINT ck_listings_status CHECK (status IN ('active', 'paused', 'sold', 'removed')),
  CONSTRAINT ck_listings_price CHECK (price_cents IS NULL OR price_cents >= 0)
);
COMMENT ON TABLE listings IS 'Marketplace só no Completo, sem em breve. Compra segura e anti-golpe; contato/pagamento fora do anúncio.';
COMMENT ON COLUMN listings.seller_id IS 'pessoa vendedora';
COMMENT ON COLUMN listings.company_id IS 'ou empresa parceira';
COMMENT ON COLUMN listings.category IS 'categorias com cor, criar nova; Marketplace é laranja';
COMMENT ON COLUMN listings.kind IS 'service | used_item | sponsor';
COMMENT ON COLUMN listings.price_cents IS 'centavos inteiros, quando houver preço';
COMMENT ON COLUMN listings.status IS 'active | paused | sold | removed';
COMMENT ON COLUMN listings.is_example IS 'anúncio de exemplo leva selo Exemplo';
CREATE INDEX IF NOT EXISTS idx_listings_status_category ON listings (status, category);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON listings (seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_company_id ON listings (company_id);

CREATE TABLE IF NOT EXISTS listing_interests (
  listing_id            UUID NOT NULL,
  user_id               UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_listing_interests PRIMARY KEY (listing_id, user_id),
  CONSTRAINT fk_listing_interests_listing FOREIGN KEY (listing_id) REFERENCES listings (id),
  CONSTRAINT fk_listing_interests_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE listing_interests IS 'Interesse no anúncio.';
CREATE INDEX IF NOT EXISTS idx_listing_interests_user_id ON listing_interests (user_id);

-- =====================================================================
-- 11. ETIQUETAS
-- =====================================================================

CREATE TABLE IF NOT EXISTS labels (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  name                  TEXT NOT NULL,
  color                 TEXT,
  icon                  TEXT,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_labels PRIMARY KEY (id),
  CONSTRAINT fk_labels_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_labels_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE labels IS 'Etiquetas em tudo no Completo, personalizáveis na Personalização.';
COMMENT ON COLUMN labels.name IS 'básicas: Importante, Trabalho, Casa, Saúde, Pessoal; criar novas';
CREATE INDEX IF NOT EXISTS idx_labels_user_id ON labels (user_id);

CREATE TABLE IF NOT EXISTS label_assignments (
  label_id              UUID NOT NULL,
  item_kind             TEXT NOT NULL,
  item_id               UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_label_assignments PRIMARY KEY (label_id, item_kind, item_id),
  CONSTRAINT fk_label_assignments_label FOREIGN KEY (label_id) REFERENCES labels (id),
  CONSTRAINT ck_label_assignments_item_kind CHECK (item_kind IN ('task', 'habit', 'goal', 'board', 'activity'))
);
COMMENT ON TABLE label_assignments IS 'Polimórfico: etiqueta ligada a tarefa, hábito, meta, quadro ou atividade.';
COMMENT ON COLUMN label_assignments.item_kind IS 'task | habit | goal | board | activity';

-- =====================================================================
-- 12. PONTOS, RANKING, PASSE, MISSÕES, BAÚS E SELOS
-- =====================================================================

CREATE TABLE IF NOT EXISTS point_entries (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  day                   DATE NOT NULL,
  reason                TEXT NOT NULL,
  points                INTEGER NOT NULL,
  entry_kind            TEXT NOT NULL,
  source_kind           TEXT,
  source_id             UUID,
  idempotency_key       TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_point_entries PRIMARY KEY (id),
  CONSTRAINT fk_point_entries_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_point_entries UNIQUE (user_id, reason, day, source_id),
  CONSTRAINT uq_point_entries_idempotency UNIQUE (user_id, idempotency_key),
  CONSTRAINT ck_point_entries_kind CHECK (entry_kind IN ('action', 'bonus')),
  CONSTRAINT ck_point_entries_points CHECK (points <> 0)
);
COMMENT ON TABLE point_entries IS 'Livro-caixa de pontos. Planta, liga/divisão, passe e ranking são somas por janela, nunca coluna editável. Desmarcar e remarcar não pontua de novo.';
COMMENT ON COLUMN point_entries.day IS 'dia no fuso da pessoa';
COMMENT ON COLUMN point_entries.reason IS 'checkin_close | habit | activity_proof | activity_manual | review | task | cheer | focus | chest | challenge_bonus...';
COMMENT ON COLUMN point_entries.points IS 'pesos: fechar dia 20, hábito 8, atividade c/ prova 15, manual 6, revisão 5, tarefa 3, incentivar 2, foco 3/8/15 teto 15/dia';
COMMENT ON COLUMN point_entries.entry_kind IS 'action | bonus; bônus não desbloqueia passe';
COMMENT ON COLUMN point_entries.idempotency_key IS 'chave do fato gerador montada pelo servidor (motivo + dia + origem); obrigatória porque source_id pode ser nulo e nulo não colide em UNIQUE';
CREATE INDEX IF NOT EXISTS idx_point_entries_user_id_day ON point_entries (user_id, day);
CREATE INDEX IF NOT EXISTS idx_point_entries_user_kind_day ON point_entries (user_id, entry_kind, day);

CREATE TABLE IF NOT EXISTS missions_progress (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  mission_key           TEXT NOT NULL,
  period_start          DATE NOT NULL,
  progress              INTEGER NOT NULL DEFAULT 0,
  target                INTEGER NOT NULL,
  completed_at          TIMESTAMPTZ,
  CONSTRAINT pk_missions_progress PRIMARY KEY (id),
  CONSTRAINT fk_missions_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_missions UNIQUE (user_id, mission_key, period_start),
  CONSTRAINT ck_missions_progress CHECK (progress >= 0 AND target > 0)
);
COMMENT ON TABLE missions_progress IS 'Missões do passe/temporada; elogio conta na missão e destrava selo.';
CREATE INDEX IF NOT EXISTS idx_missions_progress_user_id_period_start ON missions_progress (user_id, period_start);

CREATE TABLE IF NOT EXISTS chests (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  chest_kind            TEXT NOT NULL,
  earn_key              TEXT NOT NULL,
  reward                JSONB,
  earned_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  opened_at             TIMESTAMPTZ,
  CONSTRAINT pk_chests PRIMARY KEY (id),
  CONSTRAINT fk_chests_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_chests_earn_key UNIQUE (user_id, earn_key),
  CONSTRAINT ck_chests_kind CHECK (chest_kind IN ('plant_stage', 'monthly_goal', 'surprise', 'pass')),
  CONSTRAINT ck_chests_opened_after_earned CHECK (opened_at IS NULL OR opened_at >= earned_at)
);
COMMENT ON TABLE chests IS 'Baús raros e merecidos. Baú mensal de metas cumpridas rende congelamento; começa com dois.';
COMMENT ON COLUMN chests.chest_kind IS 'plant_stage | monthly_goal | surprise | pass';
COMMENT ON COLUMN chests.earn_key IS 'chave do marco que gerou o baú, montada pelo servidor; o mesmo marco nunca gera dois baús';
COMMENT ON COLUMN chests.reward IS 'JSON do retrato da recompensa aberta, guardado mesmo se a semana desfizer';
COMMENT ON COLUMN chests.opened_at IS 'resgate automático com aviso, inclusive ao abrir o aplicativo';
CREATE INDEX IF NOT EXISTS idx_chests_user_id ON chests (user_id);

CREATE TABLE IF NOT EXISTS pass_claims (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  season_month          DATE NOT NULL,
  pass_level            INTEGER NOT NULL,
  claimed_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_pass_claims PRIMARY KEY (id),
  CONSTRAINT fk_pass_claims_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_pass_claims UNIQUE (user_id, season_month, pass_level),
  CONSTRAINT ck_pass_claims_level CHECK (pass_level > 0)
);
COMMENT ON TABLE pass_claims IS 'Passe da temporada: missões/pontos avançam níveis e liberam recompensas. Grupo/Amigos mostram posição, Passe mostra progresso pessoal.';

CREATE TABLE IF NOT EXISTS free_unlocks (
  user_id               UUID NOT NULL,
  module_key            TEXT NOT NULL,
  unlocked_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  double_points_from    TIMESTAMPTZ,
  double_points_until   TIMESTAMPTZ,
  CONSTRAINT pk_free_unlocks PRIMARY KEY (user_id, module_key),
  CONSTRAINT fk_free_unlocks_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_free_unlocks_module_key CHECK (module_key IN ('chests_area', 'daily_focus', 'activities', 'daily_review', 'life_squares')),
  CONSTRAINT ck_free_unlocks_double_window CHECK ((double_points_from IS NULL AND double_points_until IS NULL) OR (double_points_from IS NOT NULL AND double_points_until IS NOT NULL AND double_points_until > double_points_from))
);
COMMENT ON TABLE free_unlocks IS 'Liberação progressiva do gratuito: subir de estágio rende um baú e a pessoa escolhe entre os módulos que ainda faltam (área de baús, Foco do dia, Atividades, Revisão do dia, Sua Vida em Semanas); o que sobrar fica para os próximos baús. Ranking, Marketplace e afiliados só no Completo, fora da escolha.';
COMMENT ON COLUMN free_unlocks.module_key IS 'chests_area | daily_focus | activities | daily_review | life_squares; ordem é escolha da pessoa, um por baú';
COMMENT ON COLUMN free_unlocks.double_points_from IS 'baú surpresa: pontos de ação em dobro por 7 dias, uma vez só';

CREATE TABLE IF NOT EXISTS badges (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  family                TEXT NOT NULL,
  level                 TEXT NOT NULL,
  name                  TEXT NOT NULL,
  description           TEXT,
  rule_key              TEXT,
  CONSTRAINT pk_badges PRIMARY KEY (id),
  CONSTRAINT ck_badges_family CHECK (family IN ('incentivar', 'fazer', 'comunidade')),
  CONSTRAINT ck_badges_level CHECK (level IN ('bronze', 'prata', 'ouro'))
);
COMMENT ON TABLE badges IS 'Catálogo de selos do sistema (38 registrados na simulação).';
COMMENT ON COLUMN badges.family IS 'incentivar | fazer | comunidade';
COMMENT ON COLUMN badges.level IS 'bronze | prata | ouro';
COMMENT ON COLUMN badges.rule_key IS 'regra de desbloqueio, inclusive por estágio da planta';

CREATE TABLE IF NOT EXISTS user_badges (
  user_id               UUID NOT NULL,
  badge_id              UUID NOT NULL,
  unlocked_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_user_badges PRIMARY KEY (user_id, badge_id),
  CONSTRAINT fk_user_badges_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_user_badges_badge FOREIGN KEY (badge_id) REFERENCES badges (id)
);
COMMENT ON TABLE user_badges IS 'Selos públicos do perfil, em Eu → Conquistas.';
COMMENT ON COLUMN user_badges.unlocked_at IS 'gravar o desbloqueio para não sumir se a régua mudar';
CREATE INDEX IF NOT EXISTS idx_user_badges_badge_id ON user_badges (badge_id);

-- =====================================================================
-- 13. MENSAGENS, NOTIFICAÇÕES, ASSISTENTE E SEGURANÇA
-- =====================================================================

CREATE TABLE IF NOT EXISTS messages (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  from_user_id          UUID NOT NULL,
  to_user_id            UUID NOT NULL,
  body                  TEXT NOT NULL,
  read_at               TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_messages PRIMARY KEY (id),
  CONSTRAINT fk_messages_from FOREIGN KEY (from_user_id) REFERENCES users (id),
  CONSTRAINT fk_messages_to FOREIGN KEY (to_user_id) REFERENCES users (id),
  CONSTRAINT ck_messages_distinct_users CHECK (from_user_id <> to_user_id)
);
COMMENT ON TABLE messages IS 'Mensagem privada entre perfis, sem virar chat genérico. Bloqueio vale para os dois lados.';
CREATE INDEX IF NOT EXISTS idx_messages_to_user_id_created_at ON messages (to_user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_from_user_id ON messages (from_user_id);
CREATE INDEX IF NOT EXISTS idx_messages_pair_created ON messages (from_user_id, to_user_id, created_at);

CREATE TABLE IF NOT EXISTS notifications (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  kind                  TEXT NOT NULL,
  title                 TEXT NOT NULL,
  body                  TEXT,
  target_route          TEXT,
  dedupe_key            TEXT NOT NULL,
  read_at               TIMESTAMPTZ,
  dismissed_at          TIMESTAMPTZ,
  scheduled_for         TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_notifications PRIMARY KEY (id),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_notifications UNIQUE (user_id, dedupe_key)
);
COMMENT ON TABLE notifications IS 'Aviso comum é notificação lá em cima; alerta na tela só para algo bem importante.';
COMMENT ON COLUMN notifications.kind IS 'review_reminder | focus_charge | cheer | chest | assistant_help...';
COMMENT ON COLUMN notifications.target_route IS 'tocar abre direto a área certa, sem abrir o assistente';
COMMENT ON COLUMN notifications.dedupe_key IS 'chave de deduplicação montada pelo servidor (tipo + dia + alvo, ou chave única do evento); obrigatória porque nulo não colide em UNIQUE';
COMMENT ON COLUMN notifications.scheduled_for IS 'push com aplicativo fechado é ponto de conexão do real';
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_created_at ON notifications (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications (user_id, created_at DESC) WHERE read_at IS NULL;

CREATE TABLE IF NOT EXISTS shares (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  share_kind            TEXT NOT NULL,
  period_start          DATE NOT NULL,
  post_id               UUID,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_shares PRIMARY KEY (id),
  CONSTRAINT fk_shares_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_shares_post FOREIGN KEY (post_id) REFERENCES posts (id),
  CONSTRAINT uq_shares UNIQUE (user_id, share_kind, period_start),
  CONSTRAINT ck_shares_kind CHECK (share_kind IN ('weekly_summary', 'monthly_retrospective'))
);
COMMENT ON TABLE shares IS 'Retrospectiva compartilhável uma vez por mês, sem finanças, metas nem hábitos.';
COMMENT ON COLUMN shares.share_kind IS 'weekly_summary | monthly_retrospective';
COMMENT ON COLUMN shares.post_id IS 'compartilhar cria postagem no Juntos';
CREATE INDEX IF NOT EXISTS idx_shares_post_id ON shares (post_id);

CREATE TABLE IF NOT EXISTS assistant_conversations (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  title                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_assistant_conversations PRIMARY KEY (id),
  CONSTRAINT fk_assistant_conversations_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE assistant_conversations IS 'Entrar no assistente sempre inicia conversa nova; anterior fica salva na lista.';
CREATE INDEX IF NOT EXISTS idx_assistant_conversations_user_id_updated_at ON assistant_conversations (user_id, updated_at);

CREATE TABLE IF NOT EXISTS assistant_messages (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  conversation_id       UUID NOT NULL,
  user_id               UUID NOT NULL,
  role                  TEXT NOT NULL,
  body                  TEXT NOT NULL,
  action_route          TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_assistant_messages PRIMARY KEY (id),
  CONSTRAINT fk_assistant_messages_conversation FOREIGN KEY (conversation_id) REFERENCES assistant_conversations (id),
  CONSTRAINT fk_assistant_messages_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_assistant_messages_role CHECK (role IN ('user', 'assistant'))
);
COMMENT ON TABLE assistant_messages IS 'Assistente lê agregados e lança emitindo para a área dona; nunca escreve direto na tabela alheia. Contexto mínimo, sem motivo da meta nem texto da revisão.';
COMMENT ON COLUMN assistant_messages.role IS 'user | assistant';
COMMENT ON COLUMN assistant_messages.body IS 'respostas interativas em blocos coloridos tocáveis, sem textão';
COMMENT ON COLUMN assistant_messages.action_route IS 'botão/link para abrir a área certa da resposta';
CREATE INDEX IF NOT EXISTS idx_assistant_messages_conversation_id_created_at ON assistant_messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_assistant_messages_user_id ON assistant_messages (user_id);

CREATE TABLE IF NOT EXISTS blocks (
  blocker_id            UUID NOT NULL,
  blocked_id            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_blocks PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT fk_blocks_blocker FOREIGN KEY (blocker_id) REFERENCES users (id),
  CONSTRAINT fk_blocks_blocked FOREIGN KEY (blocked_id) REFERENCES users (id),
  CONSTRAINT ck_blocks_distinct_users CHECK (blocker_id <> blocked_id)
);
COMMENT ON TABLE blocks IS 'Quem bloqueou não vê nem é visto. Sobrevive anonimizado para moderação.';
CREATE INDEX IF NOT EXISTS idx_blocks_blocked_id ON blocks (blocked_id);

CREATE TABLE IF NOT EXISTS reports (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  reporter_id           UUID,
  target_kind           TEXT NOT NULL,
  target_id             UUID NOT NULL,
  reason                TEXT NOT NULL,
  status                TEXT NOT NULL DEFAULT 'open',
  decision              TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_reports PRIMARY KEY (id),
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id),
  CONSTRAINT ck_reports_target_kind CHECK (target_kind IN ('user', 'listing', 'post', 'topic', 'comment')),
  CONSTRAINT ck_reports_status CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed'))
);
COMMENT ON TABLE reports IS 'Fila de moderação: denunciar anúncio/perfil, andamento em Ajuda e segurança.';
COMMENT ON COLUMN reports.reporter_id IS 'anonimizado após exclusão de conta';
COMMENT ON COLUMN reports.target_kind IS 'user | listing | post | topic | comment';
COMMENT ON COLUMN reports.status IS 'open | reviewing | resolved | dismissed';
CREATE INDEX IF NOT EXISTS idx_reports_status_created_at ON reports (status, created_at);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON reports (reporter_id);

-- =====================================================================
-- 14. AFILIADOS (só no Completo)
-- =====================================================================

CREATE TABLE IF NOT EXISTS affiliates (
  user_id               UUID NOT NULL,
  code                  TEXT NOT NULL,
  sponsor_id            UUID,
  joined_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  status                TEXT NOT NULL DEFAULT 'active',
  CONSTRAINT pk_affiliates PRIMARY KEY (user_id),
  CONSTRAINT fk_affiliates_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_affiliates_sponsor FOREIGN KEY (sponsor_id) REFERENCES users (id),
  CONSTRAINT uq_affiliates_code UNIQUE (code),
  CONSTRAINT ck_affiliates_sponsor_distinct CHECK (sponsor_id IS NULL OR sponsor_id <> user_id)
);
COMMENT ON TABLE affiliates IS 'Três níveis sugeridos: 40% no 1º, 10% no 2º, 5% no 3º; percentuais ajustáveis com o sócio.';
COMMENT ON COLUMN affiliates.code IS 'código do afiliado; único';
COMMENT ON COLUMN affiliates.sponsor_id IS 'quem indicou, para a rede em níveis';
CREATE INDEX IF NOT EXISTS idx_affiliates_sponsor_id ON affiliates (sponsor_id);

CREATE TABLE IF NOT EXISTS affiliate_commissions (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  affiliate_id          UUID NOT NULL,
  payer_id              UUID NOT NULL,
  subscription_id       UUID NOT NULL,
  level                 INTEGER NOT NULL,
  amount_cents          BIGINT NOT NULL,
  status                TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_affiliate_commissions PRIMARY KEY (id),
  CONSTRAINT fk_affiliate_commissions_affiliate FOREIGN KEY (affiliate_id) REFERENCES users (id),
  CONSTRAINT fk_affiliate_commissions_payer FOREIGN KEY (payer_id) REFERENCES users (id),
  CONSTRAINT fk_affiliate_commissions_subscription FOREIGN KEY (subscription_id) REFERENCES subscriptions (id),
  CONSTRAINT uq_affiliate_commissions_subscription_level UNIQUE (subscription_id, level),
  CONSTRAINT ck_affiliate_commissions_level CHECK (level BETWEEN 1 AND 3),
  CONSTRAINT ck_affiliate_commissions_amount CHECK (amount_cents >= 0),
  CONSTRAINT ck_affiliate_commissions_status CHECK (status IN ('pending', 'approved', 'paid', 'reversed')),
  CONSTRAINT ck_affiliate_commissions_distinct_users CHECK (affiliate_id <> payer_id)
);
COMMENT ON TABLE affiliate_commissions IS 'Nunca calculado no cliente. Saque exige dados de pagamento e regra fiscal próprias.';
COMMENT ON COLUMN affiliate_commissions.payer_id IS 'assinante que pagou';
COMMENT ON COLUMN affiliate_commissions.subscription_id IS 'comissão nasce sempre de uma assinatura paga';
COMMENT ON COLUMN affiliate_commissions.level IS '1 | 2 | 3';
COMMENT ON COLUMN affiliate_commissions.amount_cents IS 'centavos inteiros, calculado no servidor a partir do pagamento';
COMMENT ON COLUMN affiliate_commissions.status IS 'pending | approved | paid | reversed';
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate_id_created_at ON affiliate_commissions (affiliate_id, created_at);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_payer_id ON affiliate_commissions (payer_id);

-- =====================================================================
-- 15. VIEWS — perfil público seguro e ranking
-- =====================================================================

-- ÚNICA porta de leitura pública de pessoa.
-- Nunca incluir finanças, metas nem hábitos aqui.
CREATE OR REPLACE VIEW perfil_publico AS
SELECT
  u.id,
  u.display_name,
  u.username,
  u.photo_key,
  u.bio,
  u.interests,
  s.flame_level,
  s.current_days AS streak_days,
  s.plant_stage,
  (SELECT COUNT(*) FROM user_badges b WHERE b.user_id = u.id) AS badges_count
FROM users u
LEFT JOIN streaks s ON s.user_id = u.id
WHERE u.status = 'active';

-- Ranking é soma de pontos de ação por janela; bônus fora do passe.
-- Só conta ativa e quem não desativou o ranking na Personalização.
-- Exemplo: mês corrente. Trocar a janela para semana/temporada.
-- Atenção: CURRENT_DATE é a data do servidor; o servidor deve
-- passar a janela já calculada no fuso da pessoa ao consultar.
CREATE OR REPLACE VIEW ranking_mes AS
SELECT
  p.user_id,
  SUM(p.points) AS points
FROM point_entries p
INNER JOIN users u ON u.id = p.user_id AND u.status = 'active'
LEFT JOIN user_settings s ON s.user_id = p.user_id
WHERE p.entry_kind = 'action'
  AND COALESCE(s.ranking_enabled, TRUE) = TRUE
  AND p.day >= DATE_TRUNC('month', CURRENT_DATE)::date
GROUP BY p.user_id;

-- =====================================================================
-- 16. PADRÕES TRANSACIONAIS — gravar direto, linha por linha
-- =====================================================================
-- Orientação do Maurício e do amigo (21/12/2026): nada de código em
-- lote nem em camadas/pipeline. Cada ação da pessoa é uma escrita
-- pequena e direta na tabela dela, atômica e rápida. Mil pessoas
-- gravando ao mesmo tempo não fazem fila: o Postgres trava só a
-- linha que está sendo alterada, e cada transação enxerga o banco
-- consistente (ACID). Repetir a mesma chamada — dois toques, rede
-- que caiu e tentou de novo, dois aparelhos — não duplica registro,
-- porque a unicidade é imposta pelo banco e o ON CONFLICT devolve a
-- linha que já existe.
--
-- Como o servidor usa, numa ação que mexe em mais de uma tabela
-- (exemplo: marcar o hábito, lançar o ponto e avisar):
--
--   BEGIN;
--   SELECT * FROM seu_ritmo.registrar_check_in($1, $2, $3, 'manual');
--   SELECT * FROM seu_ritmo.lancar_pontos($1, $3, 'habit', 8,
--          'action', 'habit', $2, 'habit:' || $2 || ':' || $3);
--   COMMIT;
--
-- Se qualquer passo falhar, a transação inteira volta atrás: nunca
-- fica check sem ponto nem ponto sem check. Os parâmetros são sempre
-- ligados pelo driver ($1, $2...), nunca montados com texto da
-- pessoa dentro do SQL. O user_id vem da sessão autenticada no
-- servidor, nunca do corpo da requisição sem conferência de dono —
-- cada função abaixo confere o dono antes de gravar.

-- Um check por hábito por dia: repetir devolve o check que já existe.
CREATE OR REPLACE FUNCTION seu_ritmo.registrar_check_in(
  p_user_id UUID,
  p_habit_id UUID,
  p_day DATE,
  p_source TEXT DEFAULT 'manual'
) RETURNS seu_ritmo.check_ins
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.check_ins;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM seu_ritmo.habits
    WHERE id = p_habit_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'hábito não encontrado para este usuário';
  END IF;

  INSERT INTO seu_ritmo.check_ins (user_id, habit_id, day, done_at, source)
  VALUES (p_user_id, p_habit_id, p_day, now(), p_source)
  ON CONFLICT (habit_id, day) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.check_ins
    WHERE habit_id = p_habit_id AND day = p_day AND user_id = p_user_id;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.registrar_check_in(UUID, UUID, DATE, TEXT) IS
  'Marca o hábito do dia numa escrita atômica; repetir a chamada devolve o check existente, sem duplicar.';

-- Ponto é lançamento com chave de idempotência obrigatória: a mesma
-- chave nunca credita duas vezes, mesmo com acessos simultâneos.
CREATE OR REPLACE FUNCTION seu_ritmo.lancar_pontos(
  p_user_id UUID,
  p_day DATE,
  p_reason TEXT,
  p_points INTEGER,
  p_entry_kind TEXT,
  p_source_kind TEXT,
  p_source_id UUID,
  p_idempotency_key TEXT
) RETURNS seu_ritmo.point_entries
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.point_entries;
BEGIN
  -- Duas unicidades protegem o lançamento: a chave de idempotência
  -- e (usuário, motivo, dia, origem). O ON CONFLICT trata a
  -- primeira; se a segunda colidir (mesmo fato, chave montada de
  -- outro jeito), devolve o lançamento que já existe em vez de
  -- estourar erro para a tela ou creditar de novo.
  BEGIN
    INSERT INTO seu_ritmo.point_entries (
      user_id, day, reason, points, entry_kind,
      source_kind, source_id, idempotency_key
    )
    VALUES (
      p_user_id, p_day, p_reason, p_points, p_entry_kind,
      p_source_kind, p_source_id, p_idempotency_key
    )
    ON CONFLICT (user_id, idempotency_key) DO NOTHING
    RETURNING * INTO resultado;
  EXCEPTION WHEN unique_violation THEN
    resultado := NULL;
  END;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.point_entries
    WHERE user_id = p_user_id
      AND (
        idempotency_key = p_idempotency_key
        OR (
          reason = p_reason AND day = p_day
          AND source_id IS NOT DISTINCT FROM p_source_id
          AND p_source_id IS NOT NULL
        )
      )
    ORDER BY (idempotency_key = p_idempotency_key) DESC
    LIMIT 1;
  END IF;

  IF resultado.id IS NULL THEN
    RAISE EXCEPTION 'lançamento de pontos não gravado nem encontrado';
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.lancar_pontos(UUID, DATE, TEXT, INTEGER, TEXT, TEXT, UUID, TEXT) IS
  'Lança ponto uma vez só por chave de idempotência; bônus e ação separados por entry_kind.';

-- Foco do dia: uma linha por pessoa por dia. Escolher outro foco
-- depois de cumprir substitui a mesma linha, sem apagar o item dono.
CREATE OR REPLACE FUNCTION seu_ritmo.definir_foco_do_dia(
  p_user_id UUID,
  p_day DATE,
  p_kind TEXT,
  p_target_id UUID,
  p_title_snapshot TEXT,
  p_charge_time TIME DEFAULT TIME '18:00'
) RETURNS seu_ritmo.daily_focuses
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.daily_focuses;
BEGIN
  IF p_kind = 'habit' AND NOT EXISTS (
    SELECT 1 FROM seu_ritmo.habits
    WHERE id = p_target_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'hábito do foco não encontrado para este usuário';
  END IF;
  IF p_kind = 'task' AND NOT EXISTS (
    SELECT 1 FROM seu_ritmo.cards
    WHERE id = p_target_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'tarefa do foco não encontrada para este usuário';
  END IF;

  INSERT INTO seu_ritmo.daily_focuses (
    user_id, day, kind, target_id, title_snapshot, charge_time
  )
  VALUES (p_user_id, p_day, p_kind, p_target_id, p_title_snapshot, p_charge_time)
  ON CONFLICT (user_id, day) DO UPDATE SET
    kind = EXCLUDED.kind,
    target_id = EXCLUDED.target_id,
    title_snapshot = EXCLUDED.title_snapshot,
    done = CASE
      WHEN daily_focuses.kind = EXCLUDED.kind
       AND daily_focuses.target_id = EXCLUDED.target_id
      THEN daily_focuses.done ELSE FALSE END,
    done_at = CASE
      WHEN daily_focuses.kind = EXCLUDED.kind
       AND daily_focuses.target_id = EXCLUDED.target_id
      THEN daily_focuses.done_at ELSE NULL END,
    charge_time = EXCLUDED.charge_time,
    updated_at = now()
  RETURNING * INTO resultado;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.definir_foco_do_dia(UUID, DATE, TEXT, UUID, TEXT, TIME) IS
  'Define ou troca o Foco do dia na mesma linha (user_id, day), conferindo o dono do item.';

-- Notificação com chave de deduplicação: o mesmo aviso nunca entra
-- duas vezes, mesmo se dois processos tentarem ao mesmo tempo.
CREATE OR REPLACE FUNCTION seu_ritmo.criar_notificacao(
  p_user_id UUID,
  p_kind TEXT,
  p_title TEXT,
  p_body TEXT,
  p_target_route TEXT,
  p_dedupe_key TEXT,
  p_scheduled_for TIMESTAMPTZ DEFAULT NULL
) RETURNS seu_ritmo.notifications
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.notifications;
BEGIN
  INSERT INTO seu_ritmo.notifications (
    user_id, kind, title, body, target_route, dedupe_key, scheduled_for
  )
  VALUES (
    p_user_id, p_kind, p_title, p_body, p_target_route,
    p_dedupe_key, p_scheduled_for
  )
  ON CONFLICT (user_id, dedupe_key) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.notifications
    WHERE user_id = p_user_id AND dedupe_key = p_dedupe_key;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.criar_notificacao(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) IS
  'Cria a notificação uma vez só por chave de deduplicação.';

-- Baú do marco: o mesmo marco nunca gera dois baús para a pessoa.
CREATE OR REPLACE FUNCTION seu_ritmo.registrar_bau(
  p_user_id UUID,
  p_chest_kind TEXT,
  p_earn_key TEXT
) RETURNS seu_ritmo.chests
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.chests;
BEGIN
  INSERT INTO seu_ritmo.chests (user_id, chest_kind, earn_key)
  VALUES (p_user_id, p_chest_kind, p_earn_key)
  ON CONFLICT (user_id, earn_key) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.chests
    WHERE user_id = p_user_id AND earn_key = p_earn_key;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.registrar_bau(UUID, TEXT, TEXT) IS
  'Registra o baú do marco uma vez só por earn_key.';

-- Preferências de tela (minimalista, texto maior, competição,
-- claro/escuro): uma linha por pessoa, atualizada no lugar.
CREATE OR REPLACE FUNCTION seu_ritmo.salvar_preferencias_de_tela(
  p_user_id UUID,
  p_theme TEXT,
  p_minimalist_layout BOOLEAN,
  p_large_text BOOLEAN,
  p_ranking_enabled BOOLEAN
) RETURNS seu_ritmo.user_settings
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.user_settings;
BEGIN
  INSERT INTO seu_ritmo.user_settings (
    user_id, theme, minimalist_layout, large_text, ranking_enabled
  )
  VALUES (
    p_user_id, p_theme, p_minimalist_layout, p_large_text, p_ranking_enabled
  )
  ON CONFLICT (user_id) DO UPDATE SET
    theme = EXCLUDED.theme,
    minimalist_layout = EXCLUDED.minimalist_layout,
    large_text = EXCLUDED.large_text,
    ranking_enabled = EXCLUDED.ranking_enabled,
    updated_at = now()
  RETURNING * INTO resultado;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.salvar_preferencias_de_tela(UUID, TEXT, BOOLEAN, BOOLEAN, BOOLEAN) IS
  'Salva tema, minimalista, texto maior e competição na linha única de user_settings.';

-- Fim. Ordem de criação: este arquivo já está em ordem de dependência
-- (users primeiro, views e padrões transacionais por último).
-- Ver BANCO-DE-DADOS.md.
