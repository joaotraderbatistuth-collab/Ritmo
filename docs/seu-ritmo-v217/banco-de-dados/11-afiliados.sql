-- Seu Ritmo — módulo SQL: 11-afiliados.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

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

