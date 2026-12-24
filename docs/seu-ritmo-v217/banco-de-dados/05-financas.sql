-- Seu Ritmo — módulo SQL: 05-financas.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

