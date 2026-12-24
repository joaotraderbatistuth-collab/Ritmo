-- Seu Ritmo — módulo SQL: 04-tarefas-quadros.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

