-- Seu Ritmo — módulo SQL: 12-sistema-notificacoes.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

-- Fim. Ordem de criação: este arquivo já está em ordem de dependência
-- (users primeiro, views por último). Ver BANCO-DE-DADOS.md.
