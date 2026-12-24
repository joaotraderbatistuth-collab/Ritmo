-- Seu Ritmo — módulo SQL: 02-habitos-checkins.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

