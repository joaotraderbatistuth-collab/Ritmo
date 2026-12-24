-- Seu Ritmo — módulo SQL: 09-praca-marketplace.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

-- =====================================================================
-- 10. PRAÇA: COMUNIDADES/FÓRUM E MARKETPLACE
-- =====================================================================

CREATE TABLE IF NOT EXISTS communities (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  creator_id            UUID NOT NULL,
  name                  TEXT NOT NULL,
  description           TEXT,
  category              TEXT NOT NULL,
  icon                  TEXT,
  color                 TEXT,
  photo_key             TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_communities PRIMARY KEY (id),
  CONSTRAINT fk_communities_creator FOREIGN KEY (creator_id) REFERENCES users (id)
);
COMMENT ON TABLE communities IS 'Comunidades estilo Orkut, dentro da Praça. Tópico de comunidade nunca divulga Marketplace.';
COMMENT ON COLUMN communities.category IS 'lista termina em adicionar uma nova';
COMMENT ON COLUMN communities.color IS 'Comunidades é verde na Praça';
COMMENT ON COLUMN communities.photo_key IS 'foto de perfil no lugar do ícone; sem capa';
CREATE INDEX IF NOT EXISTS idx_communities_creator_id ON communities (creator_id);

CREATE TABLE IF NOT EXISTS community_members (
  community_id          UUID NOT NULL,
  user_id               UUID NOT NULL,
  role                  TEXT NOT NULL DEFAULT 'member',
  joined_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_community_members PRIMARY KEY (community_id, user_id),
  CONSTRAINT fk_community_members_community FOREIGN KEY (community_id) REFERENCES communities (id),
  CONSTRAINT fk_community_members_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE community_members IS 'Entrar/sair e membros.';
COMMENT ON COLUMN community_members.role IS 'member | moderator | owner';
CREATE INDEX IF NOT EXISTS idx_community_members_user_id ON community_members (user_id);

CREATE TABLE IF NOT EXISTS topics (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  community_id          UUID NOT NULL,
  author_id             UUID NOT NULL,
  title                 TEXT NOT NULL,
  body                  TEXT,
  photo_key             TEXT,
  subjects              TEXT[],
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_topics PRIMARY KEY (id),
  CONSTRAINT fk_topics_community FOREIGN KEY (community_id) REFERENCES communities (id),
  CONSTRAINT fk_topics_author FOREIGN KEY (author_id) REFERENCES users (id)
);
COMMENT ON TABLE topics IS 'Tópicos em blocos como fórum. Estudos/material de estudo foram cancelados: não recriar.';
COMMENT ON COLUMN topics.subjects IS 'assuntos opcionais, vários por post, com cor/ícone/tag';
CREATE INDEX IF NOT EXISTS idx_topics_community_id_created_at ON topics (community_id, created_at);
CREATE INDEX IF NOT EXISTS idx_topics_author_id ON topics (author_id);

CREATE TABLE IF NOT EXISTS comments (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  topic_id              UUID,
  post_id               UUID,
  author_id             UUID NOT NULL,
  body                  TEXT NOT NULL,
  photo_key             TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_comments PRIMARY KEY (id),
  CONSTRAINT fk_comments_topic FOREIGN KEY (topic_id) REFERENCES topics (id),
  CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts (id),
  CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES users (id),
  CONSTRAINT ck_comments_exactly_one_parent CHECK ((topic_id IS NOT NULL) <> (post_id IS NOT NULL))
);
COMMENT ON TABLE comments IS 'Comentário em tópico ou postagem, foto opcional.';
CREATE INDEX IF NOT EXISTS idx_comments_topic_id_created_at ON comments (topic_id, created_at);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments (post_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON comments (author_id);

CREATE TABLE IF NOT EXISTS polls (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  topic_id              UUID NOT NULL,
  question              TEXT NOT NULL,
  options               TEXT[] NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_polls PRIMARY KEY (id),
  CONSTRAINT fk_polls_topic FOREIGN KEY (topic_id) REFERENCES topics (id),
  CONSTRAINT ck_polls_options CHECK (CARDINALITY(options) >= 2)
);
COMMENT ON TABLE polls IS 'Enquete dentro do tópico.';
CREATE INDEX IF NOT EXISTS idx_polls_topic_id ON polls (topic_id);

CREATE TABLE IF NOT EXISTS poll_votes (
  poll_id               UUID NOT NULL,
  user_id               UUID NOT NULL,
  option_index          INTEGER NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_poll_votes PRIMARY KEY (poll_id, user_id),
  CONSTRAINT fk_poll_votes_poll FOREIGN KEY (poll_id) REFERENCES polls (id),
  CONSTRAINT fk_poll_votes_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_poll_votes_option_index CHECK (option_index >= 0)
);
COMMENT ON TABLE poll_votes IS 'Um voto por pessoa por enquete.';
CREATE INDEX IF NOT EXISTS idx_poll_votes_user_id ON poll_votes (user_id);

CREATE TABLE IF NOT EXISTS companies (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  name                  TEXT NOT NULL,
  verified              BOOLEAN NOT NULL DEFAULT FALSE,
  contact_ref           TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_companies PRIMARY KEY (id)
);
COMMENT ON TABLE companies IS 'Empresas/patrocinadores do Marketplace; não é usuário comum.';
COMMENT ON COLUMN companies.verified IS 'empresa parceira é cadastro próprio verificado';

CREATE TABLE IF NOT EXISTS listings (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  seller_id             UUID,
  company_id            UUID,
  title                 TEXT NOT NULL,
  description           TEXT,
  category              TEXT NOT NULL,
  kind                  TEXT NOT NULL,
  price_cents           BIGINT,
  photo_key             TEXT,
  status                TEXT NOT NULL DEFAULT 'active',
  is_example            BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_listings PRIMARY KEY (id),
  CONSTRAINT fk_listings_seller FOREIGN KEY (seller_id) REFERENCES users (id),
  CONSTRAINT fk_listings_company FOREIGN KEY (company_id) REFERENCES companies (id),
  CONSTRAINT ck_listings_exactly_one_seller CHECK ((seller_id IS NOT NULL) <> (company_id IS NOT NULL)),
  CONSTRAINT ck_listings_kind CHECK (kind IN ('service', 'used_item', 'sponsor')),
  CONSTRAINT ck_listings_status CHECK (status IN ('active', 'paused', 'sold', 'removed')),
  CONSTRAINT ck_listings_price CHECK (price_cents IS NULL OR price_cents >= 0)
);
COMMENT ON TABLE listings IS 'Marketplace só no Completo, sem em breve. Compra segura e anti-golpe; contato/pagamento fora do anúncio.';
COMMENT ON COLUMN listings.seller_id IS 'pessoa vendedora';
COMMENT ON COLUMN listings.company_id IS 'ou empresa parceira';
COMMENT ON COLUMN listings.category IS 'categorias com cor, criar nova; Marketplace é laranja';
COMMENT ON COLUMN listings.kind IS 'service | used_item | sponsor';
COMMENT ON COLUMN listings.price_cents IS 'centavos inteiros, quando houver preço';
COMMENT ON COLUMN listings.status IS 'active | paused | sold | removed';
COMMENT ON COLUMN listings.is_example IS 'anúncio de exemplo leva selo Exemplo';
CREATE INDEX IF NOT EXISTS idx_listings_status_category ON listings (status, category);
CREATE INDEX IF NOT EXISTS idx_listings_seller_id ON listings (seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_company_id ON listings (company_id);

CREATE TABLE IF NOT EXISTS listing_interests (
  listing_id            UUID NOT NULL,
  user_id               UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_listing_interests PRIMARY KEY (listing_id, user_id),
  CONSTRAINT fk_listing_interests_listing FOREIGN KEY (listing_id) REFERENCES listings (id),
  CONSTRAINT fk_listing_interests_user FOREIGN KEY (user_id) REFERENCES users (id)
);
COMMENT ON TABLE listing_interests IS 'Interesse no anúncio.';
CREATE INDEX IF NOT EXISTS idx_listing_interests_user_id ON listing_interests (user_id);


-- =====================================================================
-- 11. ETIQUETAS
-- =====================================================================

CREATE TABLE IF NOT EXISTS labels (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  name                  TEXT NOT NULL,
  color                 TEXT,
  icon                  TEXT,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_labels PRIMARY KEY (id),
  CONSTRAINT fk_labels_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_labels_sort_order CHECK (sort_order >= 0)
);
COMMENT ON TABLE labels IS 'Etiquetas em tudo no Completo, personalizáveis na Personalização.';
COMMENT ON COLUMN labels.name IS 'básicas: Importante, Trabalho, Casa, Saúde, Pessoal; criar novas';
CREATE INDEX IF NOT EXISTS idx_labels_user_id ON labels (user_id);

CREATE TABLE IF NOT EXISTS label_assignments (
  label_id              UUID NOT NULL,
  item_kind             TEXT NOT NULL,
  item_id               UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_label_assignments PRIMARY KEY (label_id, item_kind, item_id),
  CONSTRAINT fk_label_assignments_label FOREIGN KEY (label_id) REFERENCES labels (id),
  CONSTRAINT ck_label_assignments_item_kind CHECK (item_kind IN ('task', 'habit', 'goal', 'board', 'activity'))
);
COMMENT ON TABLE label_assignments IS 'Polimórfico: etiqueta ligada a tarefa, hábito, meta, quadro ou atividade.';
COMMENT ON COLUMN label_assignments.item_kind IS 'task | habit | goal | board | activity';

