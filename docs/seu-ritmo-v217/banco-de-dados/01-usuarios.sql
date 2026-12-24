-- Seu Ritmo — módulo SQL: 01-usuarios.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode na ordem numérica.
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

-- =====================================================================
-- Seu Ritmo — banco de dados do aplicativo real
-- Sintaxe: PostgreSQL no Lakebase (o Postgres dentro do Databricks)
-- Código-fonte: GitHub | Dados: Lakebase/Postgres no Databricks
--
-- Decisão do Maurício em 21/12/2026, com a orientação do amigo:
-- o Ritmo roda no Lakebase, na camada transacional, e não em Delta.
-- Motivo: é um aplicativo transacional, com muitas leituras e
-- escritas pequenas por usuário, login, pagamentos e afiliados.
-- Isso pede Postgres de verdade: transações ACID por linha, chaves
-- estrangeiras e restrições impostas pelo banco, ON CONFLICT para
-- não duplicar com vários acessos simultâneos e baixa latência.
-- Delta é para análise em lote (big data) e não aguenta bem esse
-- tipo de carga; se um dia forem precisos relatórios pesados, o
-- banco pode ser sincronizado para Delta depois, sem mexer no
-- aplicativo. Nada aqui é código em lote nem em camadas/pipeline:
-- cada ação da pessoa grava direto na tabela dela, linha por linha,
-- numa operação atômica e rápida, sem fila de espera entre usuários.
-- Pense nas tabelas como abas de uma planilha: cada aba é uma
-- tabela, cada linha é um registro, cada coluna é um campo — e mil
-- pessoas podem consultar e gravar ao mesmo tempo, sem uma esperar
-- a outra terminar. Os índices nas colunas e filtros principais
-- (usuário + dia, usuário + data, dono de cada relação) são o que
-- mantém essa consulta rápida conforme a tabela cresce.
--
-- Origem: client/src/areas/modelo-dados.ts (88 campos mapeados),
-- ENTREGA-AO-SOCIO.md, FLUXOS.md e GLOSSARIO.md do pacote de entrega.
--
-- Regras que valem para todas as tabelas:
-- * Toda linha de pessoa tem user_id e só o dono lê/escreve, salvo o
--   que é público por desenho (postagem, perfil público, anúncio,
--   tópico). Finanças, metas e hábitos NUNCA aparecem no perfil
--   público — a view perfil_publico no fim deste arquivo é a única
--   porta de leitura pública de pessoa.
-- * Id é UUID gerado no banco (gen_random_uuid) ou no servidor.
--   Os ids de texto da simulação ("h1", "strava-2026-12-16") não
--   migram. Referência externa (Strava, Google, pagamento) continua
--   TEXT, porque quem gera é o serviço de fora.
-- * Dia é DATE no fuso da pessoa (America/Sao_Paulo no lançamento);
--   instante é TIMESTAMPTZ em UTC. "Hoje" nunca é a data do servidor.
-- * Ponto é lançamento em point_entries; totais são soma/derivados.
-- * Foto é arquivo em armazenamento próprio; a linha guarda só a
--   chave (photo_key). Nunca base64 dentro da tabela.
-- * Dinheiro é centavos inteiros (BIGINT), nunca float.
-- * Excluir conta apaga ou anonimiza tudo da pessoa, inclusive
--   arquivos, numa transação no servidor e na ordem de dependência;
--   denúncia e bloqueio sobrevivem anonimizados.
-- * PRIMARY KEY, FOREIGN KEY, UNIQUE e CHECK são impostos pelo
--   Postgres: repetir a mesma escrita com a mesma chave de
--   idempotência não duplica registro, mesmo com dois toques ou
--   duas requisições ao mesmo tempo. Os padrões de escrita atômica
--   (INSERT ... ON CONFLICT) estão na seção final deste arquivo e
--   no módulo 13-padroes-transacionais.sql.
-- * JSON validado é JSONB (preferências, plano da meta, respostas,
--   retrato da recompensa); lista simples é TEXT[]/INTEGER[]/UUID[].
-- * Horário do dia (lembrete da Revisão, cobrança do Foco) é TIME.
-- =====================================================================

CREATE SCHEMA IF NOT EXISTS seu_ritmo;
COMMENT ON SCHEMA seu_ritmo IS 'Seu Ritmo — aplicativo real. Fonte no GitHub, dados no Lakebase/Postgres dentro do Databricks.';

SET search_path TO seu_ritmo, public;


-- =====================================================================
-- 1. USUÁRIOS, PERFIL E ASSINATURA
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  email                 TEXT NOT NULL,
  display_name          TEXT NOT NULL,
  username              TEXT,
  photo_key             TEXT,
  bio                   TEXT,
  interests             TEXT[],
  timezone              TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  locale                TEXT NOT NULL DEFAULT 'pt-BR',
  status                TEXT NOT NULL DEFAULT 'active',
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  CONSTRAINT pk_users PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT uq_users_username UNIQUE (username),
  CONSTRAINT ck_users_status CHECK (status IN ('active', 'suspended', 'deleted')),
  CONSTRAINT ck_users_email_normalized CHECK (email = LOWER(email))
);
COMMENT ON TABLE users IS 'Raiz: toda tabela de pessoa aponta para users.id. Nome, foto e interesses são públicos; o resto é privado.';
COMMENT ON COLUMN users.id IS 'uuid gerado no servidor';
COMMENT ON COLUMN users.email IS 'login; único';
COMMENT ON COLUMN users.display_name IS 'nome exibido no perfil público';
COMMENT ON COLUMN users.username IS 'arroba público; único quando preenchido';
COMMENT ON COLUMN users.photo_key IS 'chave do arquivo da foto; nunca base64';
COMMENT ON COLUMN users.interests IS 'interesses públicos do perfil';
COMMENT ON COLUMN users.status IS 'active | suspended | deleted';
COMMENT ON COLUMN users.deleted_at IS 'exclusão de conta: anonimizar e apagar arquivos';

CREATE TABLE IF NOT EXISTS user_settings (
  user_id               UUID NOT NULL,
  app_mode              TEXT NOT NULL DEFAULT 'simple',
  checkin_habit_count   INTEGER NOT NULL DEFAULT 2,
  theme                 TEXT NOT NULL DEFAULT 'dark',
  review_reminder_time  TIME DEFAULT TIME '19:30',
  focus_total_mode      TEXT NOT NULL DEFAULT 'automatic',
  ranking_enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  minimalist_layout   BOOLEAN NOT NULL DEFAULT FALSE,
  large_text          BOOLEAN NOT NULL DEFAULT FALSE,
  tutorial_seen         BOOLEAN NOT NULL DEFAULT FALSE,
  preferences           JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_user_settings PRIMARY KEY (user_id),
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT ck_checkin_min CHECK (checkin_habit_count >= 1),
  CONSTRAINT ck_user_settings_app_mode CHECK (app_mode IN ('simple', 'complete')),
  CONSTRAINT ck_user_settings_theme CHECK (theme IN ('dark', 'light')),
  CONSTRAINT ck_user_settings_focus_total_mode CHECK (focus_total_mode IN ('automatic', 'manual'))
);
COMMENT ON TABLE user_settings IS 'Preferências privadas e de tela. Simples é grátis, Completo é plano pago; alternar nunca apaga progresso.';
COMMENT ON COLUMN user_settings.app_mode IS 'simple (grátis) | complete (pago); espelho da assinatura';
COMMENT ON COLUMN user_settings.checkin_habit_count IS 'hábitos que fecham o dia; padrão dois, mínimo um, máximo quantos a pessoa quiser; a partir de três a tela avisa que começa a ficar muito hábito';
COMMENT ON COLUMN user_settings.theme IS 'dark | light; aparência é grátis nos dois modos';
COMMENT ON COLUMN user_settings.review_reminder_time IS 'lembrete da Revisão; notificação, sem alerta na tela';
COMMENT ON COLUMN user_settings.focus_total_mode IS 'automatic | manual (Foco total no Pomodoro)';
COMMENT ON COLUMN user_settings.ranking_enabled IS 'desativar competição some com a posição do card';
COMMENT ON COLUMN user_settings.preferences IS 'JSON validado: ordem da Hoje, painéis, atalhos, visualizações, opções do +, etiquetas de tela. Número exibido vem sempre da área dona.';
COMMENT ON COLUMN user_settings.minimalist_layout IS 'modo minimalista (layout limpo, cor só no ícone/borda); nasce desligado: ensina no modo normal e a pessoa escolhe o minimalista depois; desligar volta ao visual colorido sem apagar nada';
COMMENT ON COLUMN user_settings.large_text IS 'texto maior na escala de fontes do aplicativo';
COMMENT ON COLUMN user_settings.ranking_enabled IS 'competição/ranking: desligar some com a posição e com a comparação, sem apagar pontos';

CREATE TABLE IF NOT EXISTS subscriptions (
  id                    UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL,
  plan                  TEXT NOT NULL,
  status                TEXT NOT NULL,
  provider              TEXT,
  provider_ref          TEXT,
  current_period_end    TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pk_subscriptions PRIMARY KEY (id),
  CONSTRAINT fk_subscriptions_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT uq_subscriptions_provider_ref UNIQUE (provider, provider_ref),
  CONSTRAINT ck_subscriptions_plan CHECK (plan IN ('simple', 'complete')),
  CONSTRAINT ck_subscriptions_status CHECK (status IN ('active', 'past_due', 'canceled', 'trial')),
  CONSTRAINT ck_subscriptions_period CHECK (current_period_end IS NULL OR current_period_end >= created_at)
);
COMMENT ON TABLE subscriptions IS 'Assinatura do Completo. Pagamento real é ponto de conexão; comissão de afiliado nasce daqui, calculada no servidor.';
COMMENT ON COLUMN subscriptions.plan IS 'simple | complete';
COMMENT ON COLUMN subscriptions.status IS 'active | past_due | canceled | trial';
COMMENT ON COLUMN subscriptions.provider IS 'provedor de pagamento';
COMMENT ON COLUMN subscriptions.provider_ref IS 'id da assinatura no provedor; único por provedor';
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscriptions_one_active_per_user ON subscriptions (user_id) WHERE status IN ('active', 'trial');

