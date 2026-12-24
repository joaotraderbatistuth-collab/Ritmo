-- Seu Ritmo — módulo SQL: 08-social-juntos.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

