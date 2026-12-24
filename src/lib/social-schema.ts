// Seu Ritmo (v217) — tabelas da parte social entre pessoas reais.
// Entram no schema-sync (só acrescentam, IF NOT EXISTS). Regras do produto que valem aqui:
//  - toda linha tem dono (user_id) e o servidor confere o dono em toda gravação;
//  - perfil público nunca guarda finanças, metas nem hábitos;
//  - bloqueio vale para os dois lados; denúncia vira fila de moderação no painel;
//  - criar é idempotente: a "chave" que o aparelho manda evita duplicar numa repetição de envio
//    (UNIQUE por dono + chave, gravação com ON CONFLICT DO NOTHING).

export const SOCIAL_SCHEMA_STATEMENTS: string[] = [
  // perfil público (só o que pode aparecer para outras pessoas)
  `CREATE TABLE IF NOT EXISTS "sr_perfis" (
    "user_id" integer PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "nome" text NOT NULL DEFAULT '',
    "cor" text NOT NULL DEFAULT '#00c9a7',
    "foto" text,
    "interesses" text NOT NULL DEFAULT '[]',
    "sequencia" integer NOT NULL DEFAULT 0,
    "pontos" integer NOT NULL DEFAULT 0,
    "pontos_semana" integer NOT NULL DEFAULT 0,
    "pontos_mes" integer NOT NULL DEFAULT 0,
    "ranking_ligado" boolean NOT NULL DEFAULT true,
    "atualizado_em" timestamp DEFAULT now() NOT NULL
  )`,

  // conexões de amizade: uma linha por par (a < b), pedido e aceite
  `CREATE TABLE IF NOT EXISTS "sr_conexoes" (
    "user_a" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "user_b" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "pedido_por" integer NOT NULL,
    "status" text NOT NULL DEFAULT 'pedido',
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "aceito_em" timestamp,
    PRIMARY KEY ("user_a", "user_b"),
    CHECK ("user_a" < "user_b"),
    CHECK ("status" IN ('pedido', 'aceito'))
  )`,

  `CREATE TABLE IF NOT EXISTS "sr_bloqueios" (
    "quem" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "bloqueado" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("quem", "bloqueado")
  )`,

  // vitórias compartilhadas no Juntos (sempre passam pelo editar no app antes de publicar)
  `CREATE TABLE IF NOT EXISTS "sr_vitorias" (
    "id" serial PRIMARY KEY NOT NULL,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "titulo" text NOT NULL,
    "frase" text NOT NULL DEFAULT '',
    "icone" text NOT NULL DEFAULT 'sun',
    "foto" text,
    "meta_nome" text,
    "etiquetas" text NOT NULL DEFAULT '[]',
    "dia" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    "removido_por_admin" boolean NOT NULL DEFAULT false,
    UNIQUE ("user_id", "chave")
  )`,
  `CREATE INDEX IF NOT EXISTS "sr_vitorias_user_dia" ON "sr_vitorias" ("user_id", "dia")`,

  // parabéns (um por pessoa por vitória) e comentários na vitória
  `CREATE TABLE IF NOT EXISTS "sr_incentivos" (
    "id" serial PRIMARY KEY NOT NULL,
    "vitoria_id" integer NOT NULL REFERENCES "sr_vitorias"("id") ON DELETE CASCADE,
    "de_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "tipo" text NOT NULL DEFAULT 'parabens',
    "mensagem" text NOT NULL DEFAULT '',
    "chave" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    UNIQUE ("de_user", "chave"),
    CHECK ("tipo" IN ('parabens', 'comentario'))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "sr_incentivos_um_parabens" ON "sr_incentivos" ("vitoria_id", "de_user") WHERE "tipo" = 'parabens'`,

  // elogios de um toque (um por tipo por pessoa)
  `CREATE TABLE IF NOT EXISTS "sr_elogios" (
    "para_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "de_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "tipo" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("para_user", "de_user", "tipo")
  )`,

  `CREATE TABLE IF NOT EXISTS "sr_depoimentos" (
    "id" serial PRIMARY KEY NOT NULL,
    "para_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "de_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "texto" text NOT NULL,
    "chave" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    UNIQUE ("de_user", "chave")
  )`,

  `CREATE TABLE IF NOT EXISTS "sr_mensagens" (
    "id" serial PRIMARY KEY NOT NULL,
    "de_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "para_user" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "texto" text NOT NULL,
    "chave" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "lida_em" timestamp,
    UNIQUE ("de_user", "chave")
  )`,
  `CREATE INDEX IF NOT EXISTS "sr_mensagens_para" ON "sr_mensagens" ("para_user", "criado_em")`,
  `CREATE INDEX IF NOT EXISTS "sr_mensagens_de" ON "sr_mensagens" ("de_user", "criado_em")`,

  // comunidades (fórum), membros, tópicos, comentários, curtidas e enquete
  `CREATE TABLE IF NOT EXISTS "sr_comunidades" (
    "id" serial PRIMARY KEY NOT NULL,
    "dono" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "nome" text NOT NULL,
    "descricao" text NOT NULL DEFAULT '',
    "categoria" text NOT NULL DEFAULT 'Outros',
    "icone" text NOT NULL DEFAULT 'sun',
    "cor" text NOT NULL DEFAULT '#00c9a7',
    "foto" text,
    "etiquetas" text NOT NULL DEFAULT '[]',
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    "removido_por_admin" boolean NOT NULL DEFAULT false,
    UNIQUE ("dono", "chave")
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_membros" (
    "comunidade_id" integer NOT NULL REFERENCES "sr_comunidades"("id") ON DELETE CASCADE,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("comunidade_id", "user_id")
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_topicos" (
    "id" serial PRIMARY KEY NOT NULL,
    "comunidade_id" integer NOT NULL REFERENCES "sr_comunidades"("id") ON DELETE CASCADE,
    "autor" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "titulo" text NOT NULL,
    "corpo" text NOT NULL DEFAULT '',
    "assuntos" text NOT NULL DEFAULT '[]',
    "foto" text,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    "removido_por_admin" boolean NOT NULL DEFAULT false,
    UNIQUE ("autor", "chave")
  )`,
  `CREATE INDEX IF NOT EXISTS "sr_topicos_comunidade" ON "sr_topicos" ("comunidade_id", "criado_em")`,
  `CREATE TABLE IF NOT EXISTS "sr_comentarios" (
    "id" serial PRIMARY KEY NOT NULL,
    "topico_id" integer NOT NULL REFERENCES "sr_topicos"("id") ON DELETE CASCADE,
    "autor" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "texto" text NOT NULL,
    "foto" text,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    "removido_por_admin" boolean NOT NULL DEFAULT false,
    UNIQUE ("autor", "chave")
  )`,
  `CREATE INDEX IF NOT EXISTS "sr_comentarios_topico" ON "sr_comentarios" ("topico_id", "criado_em")`,
  `CREATE TABLE IF NOT EXISTS "sr_curtidas" (
    "alvo_tipo" text NOT NULL,
    "alvo_id" integer NOT NULL,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("alvo_tipo", "alvo_id", "user_id"),
    CHECK ("alvo_tipo" IN ('topico', 'comentario'))
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_enquetes" (
    "comunidade_id" integer PRIMARY KEY NOT NULL REFERENCES "sr_comunidades"("id") ON DELETE CASCADE,
    "autor" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "pergunta" text NOT NULL,
    "opcoes" text NOT NULL DEFAULT '[]',
    "criado_em" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_votos" (
    "comunidade_id" integer NOT NULL REFERENCES "sr_comunidades"("id") ON DELETE CASCADE,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "opcao_id" text NOT NULL,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("comunidade_id", "user_id")
  )`,

  // Marketplace
  `CREATE TABLE IF NOT EXISTS "sr_anuncios" (
    "id" serial PRIMARY KEY NOT NULL,
    "vendedor" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "tipo" text NOT NULL DEFAULT 'outros',
    "titulo" text NOT NULL,
    "descricao" text NOT NULL DEFAULT '',
    "preco" text NOT NULL DEFAULT '',
    "categoria" text NOT NULL DEFAULT 'Outros',
    "etiquetas" text NOT NULL DEFAULT '[]',
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "atualizado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    "removido_por_admin" boolean NOT NULL DEFAULT false,
    UNIQUE ("vendedor", "chave"),
    CHECK ("tipo" IN ('servico', 'produto', 'empresa', 'outros'))
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_interesses" (
    "anuncio_id" integer NOT NULL REFERENCES "sr_anuncios"("id") ON DELETE CASCADE,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("anuncio_id", "user_id")
  )`,

  // denúncias: fila de moderação do painel
  `CREATE TABLE IF NOT EXISTS "sr_denuncias" (
    "id" serial PRIMARY KEY NOT NULL,
    "denunciante" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "alvo_tipo" text NOT NULL,
    "alvo_id" text NOT NULL,
    "alvo_user" integer,
    "alvo_rotulo" text NOT NULL DEFAULT '',
    "motivo" text NOT NULL,
    "detalhe" text NOT NULL DEFAULT '',
    "status" text NOT NULL DEFAULT 'recebida',
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "resolvido_em" timestamp,
    "resolvido_por" text,
    "acao" text,
    UNIQUE ("denunciante", "chave"),
    CHECK ("status" IN ('recebida', 'em análise', 'resolvida'))
  )`,
  `CREATE INDEX IF NOT EXISTS "sr_denuncias_status" ON "sr_denuncias" ("status", "criado_em")`,
  // desafios entre amigos: definição + progresso de cada participante (cada um grava só o seu)
  `CREATE TABLE IF NOT EXISTS "sr_desafios" (
    "id" serial PRIMARY KEY NOT NULL,
    "criador" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "dados" text NOT NULL DEFAULT '{}',
    "criado_em" timestamp DEFAULT now() NOT NULL,
    "removido_em" timestamp,
    UNIQUE ("criador", "chave")
  )`,
  `CREATE TABLE IF NOT EXISTS "sr_desafio_participantes" (
    "desafio_id" integer NOT NULL REFERENCES "sr_desafios"("id") ON DELETE CASCADE,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "meta" text NOT NULL DEFAULT '',
    "feito" integer NOT NULL DEFAULT 0,
    "alvo" integer NOT NULL DEFAULT 1,
    "cumpriu" boolean NOT NULL DEFAULT false,
    "atualizado_em" timestamp DEFAULT now() NOT NULL,
    PRIMARY KEY ("desafio_id", "user_id")
  )`,

  // duelos de jogo (quiz e Verdadeiro ou Mito): mesmas perguntas/cartas, cada um grava o próprio placar
  `CREATE TABLE IF NOT EXISTS "sr_duelos" (
    "id" serial PRIMARY KEY NOT NULL,
    "tipo" text NOT NULL,
    "criador" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "oponente" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "chave" text NOT NULL,
    "dados" text NOT NULL DEFAULT '{}',
    "placar_criador" integer,
    "placar_oponente" integer,
    "criado_em" timestamp DEFAULT now() NOT NULL,
    UNIQUE ("criador", "chave"),
    CHECK ("tipo" IN ('quiz', 'vm'))
  )`,

  // índices das buscas de cada sincronização (quem me pediu, parabéns da vitória, minhas comunidades...)
  `CREATE INDEX IF NOT EXISTS "sr_conexoes_b" ON "sr_conexoes" ("user_b")`,
  `CREATE INDEX IF NOT EXISTS "sr_incentivos_vitoria" ON "sr_incentivos" ("vitoria_id")`,
  `CREATE INDEX IF NOT EXISTS "sr_membros_user" ON "sr_membros" ("user_id")`,
  `CREATE INDEX IF NOT EXISTS "sr_depoimentos_para" ON "sr_depoimentos" ("para_user")`,
  `CREATE INDEX IF NOT EXISTS "sr_desafio_part_user" ON "sr_desafio_participantes" ("user_id")`,
  `CREATE INDEX IF NOT EXISTS "sr_duelos_oponente" ON "sr_duelos" ("oponente", "criado_em")`,
  `CREATE INDEX IF NOT EXISTS "sr_anuncios_recentes" ON "sr_anuncios" ("atualizado_em") WHERE "removido_em" IS NULL`,
];
