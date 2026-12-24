-- Seu Ritmo — módulo SQL: 10-gamificacao.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

