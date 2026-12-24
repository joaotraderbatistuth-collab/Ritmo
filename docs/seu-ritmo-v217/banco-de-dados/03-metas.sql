-- Seu Ritmo — módulo SQL: 03-metas.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

