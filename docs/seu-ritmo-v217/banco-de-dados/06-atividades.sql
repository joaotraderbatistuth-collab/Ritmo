-- Seu Ritmo — módulo SQL: 06-atividades.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

