-- Seu Ritmo — módulo SQL: 07-foco-revisao.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

