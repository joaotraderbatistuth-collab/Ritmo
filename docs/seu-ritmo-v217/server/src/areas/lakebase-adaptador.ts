/* Servidor — adaptador concreto do Lakebase/Postgres, PREPARADO E
   DESATIVADO (auditoria completa de 21/12/2026, prompt integral).

   O que este arquivo é:
   - a implementação TypeScript, atrás dos contratos de
     server/src/areas/conexao-futura.ts, das leituras e gravações
     pontuais que já têm contrato definido (hábitos/check-in,
     pontos, finanças, Foco do dia, social, notificações,
     preferências de tela e baús);
   - escrita direta nas tabelas transacionais do Lakebase, linha
     por linha, com parâmetros ligados pelo driver ($1, $2...),
     nunca texto da pessoa montado dentro do SQL;
   - transação curta por ação que mexe em mais de uma tabela
     (withTransaction): ou grava tudo, ou não grava nada. Nenhuma
     chamada a serviço externo acontece dentro da transação aberta.

   O que este arquivo NÃO faz hoje:
   - nenhuma ação atual importa este módulo; a simulação continua
     no estado único (server/src/areas/simulacao.ts);
   - importar o módulo não cria cliente, não lê ambiente e não
     abre conexão. O driver Postgres só é carregado sob demanda,
     dentro de createLakebaseRepositories, depois da ativação
     explícita (DATA_PROVIDER=databricks + DATABRICKS_ENABLED=true
     + variáveis do Lakebase no ambiente do servidor real);
   - configuração inválida ou banco indisponível produz erro
     controlado, sem segredo na mensagem. Nunca cai em silêncio
     para dado simulado e nunca finge sucesso.

   Dependência declarada, NÃO instalada nesta etapa: o driver
   Postgres "pg" (node-postgres), a instalar no ambiente real do
   servidor e registrar no lockfile de lá. Ele não entra no
   package.json da simulação porque o Muse não instala pacote
   fora do fluxo dele e a simulação não pode depender de rede.
   O adaptador conversa com o driver por tipos estruturais
   mínimos (LakebasePool/LakebaseClient abaixo), então trocar o
   driver não espalha mudança pelas áreas: basta entregar um
   módulo com um construtor Pool compatível, ou injetar o
   carregador em createLakebaseRepositories (testes do ambiente
   real e hospedagens com driver próprio).

   Autenticação: toda operação recebe AuthenticatedUser, montado
   pelo servidor a partir da sessão. Identificador vindo do
   cliente nunca é prova de identidade; cada consulta filtra pelo
   dono e as funções de escrita atômica do SQL
   (banco-de-dados/13-padroes-transacionais.sql) conferem o dono
   antes de gravar. Passo a passo de ativação:
   docs/CONEXAO_FUTURA.md. */

import {
  DataProviderConfigurationError,
  readDataProviderConfiguration,
  type AuthenticatedUser,
  type ChestInput,
  type DailyFocusInput,
  type DataRepositories,
  type FinanceEntryInput,
  type HabitCheckInInput,
  type NotificationInput,
  type PointEntryInput,
  type ScreenPreferencesInput,
} from "./conexao-futura";

/* ----------------------------------------------------------------
   Tipos estruturais mínimos do driver Postgres.
   Correspondem à superfície usada do "pg": Pool.query,
   Pool.connect, client.query, client.release e Pool.end.
   ---------------------------------------------------------------- */

export interface LakebaseQueryResult<Row> {
  rows: Row[];
  rowCount: number | null;
}

export interface LakebaseClient {
  query<Row>(
    text: string,
    parameters?: readonly unknown[],
  ): Promise<LakebaseQueryResult<Row>>;
  release(error?: Error): void;
}

export interface LakebasePool {
  query<Row>(
    text: string,
    parameters?: readonly unknown[],
  ): Promise<LakebaseQueryResult<Row>>;
  connect(): Promise<LakebaseClient>;
  end(): Promise<void>;
}

export interface LakebasePoolConfiguration {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  /* esquema do aplicativo; vira search_path da conexão */
  schema: string;
  /* TLS com validação de certificado; nunca desligar em produção */
  ssl: { rejectUnauthorized: true } | false;
  /* reutilização de conexões: limites configuráveis por ambiente,
     sem número fixo de hospedagem presumido aqui */
  max: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  statementTimeoutMillis: number;
  applicationName: string;
}

/* Forma entregue ao construtor do driver: chaves do node-postgres
   (statement_timeout, application_name, options) já traduzidas da
   configuração validada acima. */
export interface LakebaseDriverConfiguration {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  ssl: { rejectUnauthorized: true } | false;
  max: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  statement_timeout: number;
  application_name: string;
  options: string;
}

export type LakebasePoolConstructor = new (
  configuration: LakebaseDriverConfiguration,
) => LakebasePool;

/* Carregador do driver: recebe o nome do módulo e devolve o
   construtor Pool. O padrão importa "pg" sob demanda; o ambiente
   real pode injetar outro carregador sem mudar este arquivo. */
export type LakebaseDriverLoader = (
  moduleName: string,
) => Promise<LakebasePoolConstructor>;

/* Erro controlado do adaptador: mensagem segura para registrar e
   mostrar como "tente de novo", sem host, usuário ou senha. */
export class LakebaseAdapterError extends Error {
  readonly operation: string;

  constructor(operation: string, message: string) {
    super(message);
    this.name = "LakebaseAdapterError";
    this.operation = operation;
  }
}

/* ----------------------------------------------------------------
   Leitura e validação da configuração (função pura).
   ---------------------------------------------------------------- */

function readVariable(
  environment: Record<string, string | undefined>,
  name: string,
): string | null {
  const value = environment[name]?.trim();
  return value ? value : null;
}

function readPositiveInteger(
  environment: Record<string, string | undefined>,
  name: string,
  fallback: number,
  maximum: number,
): number {
  const raw = readVariable(environment, name);
  if (raw === null) {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > maximum) {
    throw new DataProviderConfigurationError(
      `${name} precisa ser um número inteiro entre 1 e ${maximum}.`,
      [name],
    );
  }
  return value;
}

/* Nome de esquema seguro para entrar no search_path: identificador
   Postgres simples, sem aspas, ponto e vírgula ou espaço. Qualquer
   outra coisa para a ativação com erro claro, em vez de montar
   SQL com texto do ambiente. */
const SCHEMA_NAME_PATTERN = /^[a-z_][a-z0-9_]*$/;

export function readLakebasePoolConfiguration(
  environment: Record<string, string | undefined>,
): LakebasePoolConfiguration {
  /* Reusa a régua única do provedor: modo simulado, trava explícita
     e variáveis obrigatórias já são conferidos ali, com os nomes
     das que faltam e sem nenhum valor. */
  const provider = readDataProviderConfiguration(environment);
  if (provider.mode !== "databricks") {
    throw new DataProviderConfigurationError(
      "O adaptador do Lakebase só é criado com DATA_PROVIDER=databricks " +
        "e DATABRICKS_ENABLED=true, no ambiente do servidor real. " +
        "No modo simulado, nenhum cliente é criado.",
      [],
    );
  }

  const host = readVariable(environment, "LAKEBASE_HOST");
  const database = readVariable(environment, "LAKEBASE_DATABASE");
  const user = readVariable(environment, "LAKEBASE_USER");
  const password = readVariable(environment, "LAKEBASE_PASSWORD");
  if (!host || !database || !user || !password) {
    /* readDataProviderConfiguration já teria parado acima; esta
       guarda mantém a função segura se a régua mudar. */
    throw new DataProviderConfigurationError(
      "Configuração do Lakebase incompleta no ambiente do servidor.",
      [],
    );
  }

  const schema = readVariable(environment, "LAKEBASE_SCHEMA") ?? "seu_ritmo";
  if (!SCHEMA_NAME_PATTERN.test(schema)) {
    throw new DataProviderConfigurationError(
      "LAKEBASE_SCHEMA precisa ser um identificador simples " +
        "(letras minúsculas, números e sublinhado).",
      ["LAKEBASE_SCHEMA"],
    );
  }

  /* TLS: o padrão exige certificado válido. "disable" só existe
     para ambiente local de desenvolvimento do desenvolvedor e
     nunca deve ir para produção; qualquer outro valor para aqui. */
  const sslMode = readVariable(environment, "LAKEBASE_SSL_MODE") ?? "verify-full";
  if (sslMode !== "verify-full" && sslMode !== "disable") {
    throw new DataProviderConfigurationError(
      'LAKEBASE_SSL_MODE precisa ser "verify-full" (padrão) ou, ' +
        'só em desenvolvimento local, "disable".',
      ["LAKEBASE_SSL_MODE"],
    );
  }

  return {
    host,
    port: readPositiveInteger(environment, "LAKEBASE_PORT", 5432, 65535),
    database,
    user,
    password,
    schema,
    ssl: sslMode === "verify-full" ? { rejectUnauthorized: true } : false,
    max: readPositiveInteger(environment, "LAKEBASE_POOL_MAX", 10, 200),
    idleTimeoutMillis: readPositiveInteger(
      environment,
      "LAKEBASE_POOL_IDLE_TIMEOUT_MS",
      30000,
      3600000,
    ),
    connectionTimeoutMillis: readPositiveInteger(
      environment,
      "LAKEBASE_CONNECTION_TIMEOUT_MS",
      10000,
      300000,
    ),
    statementTimeoutMillis: readPositiveInteger(
      environment,
      "LAKEBASE_STATEMENT_TIMEOUT_MS",
      15000,
      300000,
    ),
    applicationName: "seu-ritmo-servidor",
  };
}

/* ----------------------------------------------------------------
   Carregamento sob demanda do driver.
   ---------------------------------------------------------------- */

function isPoolConstructor(value: unknown): value is LakebasePoolConstructor {
  return typeof value === "function";
}

export const loadPostgresDriver: LakebaseDriverLoader = async (moduleName) => {
  let loaded: unknown;
  try {
    /* Nome em variável de propósito: o empacotador da simulação
       não tenta resolver nem embutir o driver, e nenhum módulo é
       carregado antes da ativação explícita no servidor real. */
    loaded = await import(moduleName);
  } catch {
    throw new LakebaseAdapterError(
      "carregar-driver",
      `Driver Postgres "${moduleName}" não encontrado no servidor. ` +
        "Instale a dependência declarada em docs/CONEXAO_FUTURA.md " +
        "no ambiente real e tente de novo. Nenhuma conexão foi aberta.",
    );
  }
  const candidate =
    loaded !== null && typeof loaded === "object"
      ? (loaded as { Pool?: unknown; default?: { Pool?: unknown } })
      : null;
  const pool = candidate?.Pool ?? candidate?.default?.Pool;
  if (!isPoolConstructor(pool)) {
    throw new LakebaseAdapterError(
      "carregar-driver",
      `O módulo "${moduleName}" não expõe um construtor Pool compatível. ` +
        "Nenhuma conexão foi aberta.",
    );
  }
  return pool;
};

/* ----------------------------------------------------------------
   Núcleo do adaptador: consulta parametrizada, transação curta e
   devolução da conexão em qualquer caminho.
   ---------------------------------------------------------------- */

export interface LakebaseRepositories extends DataRepositories {
  /* Fecha o pool no desligamento do servidor. Sem chamada, as
     conexões ociosas vencem pelo tempo configurado. */
  close(): Promise<void>;
  /* Transação curta para ação que mexe em mais de uma tabela:
     recebe um cliente já em BEGIN; COMMIT ao final, ROLLBACK em
     qualquer erro, conexão devolvida sempre. Não chame serviço
     externo (pagamento, Strava, push) dentro do bloco. */
  withTransaction<T>(
    operation: string,
    work: (client: LakebaseClient) => Promise<T>,
  ): Promise<T>;
}

function requireDay(value: string, field: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      `${field} precisa ser um dia no formato YYYY-MM-DD, no fuso da pessoa.`,
    );
  }
  return value;
}

function requireText(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      `${field} não pode ficar vazio.`,
    );
  }
  return trimmed;
}

export function createLakebaseRepositoriesFromPool(
  pool: LakebasePool,
  schema: string,
): LakebaseRepositories {
  if (!SCHEMA_NAME_PATTERN.test(schema)) {
    throw new DataProviderConfigurationError(
      "Esquema do Lakebase inválido para o adaptador.",
      ["LAKEBASE_SCHEMA"],
    );
  }
  /* Identificador já validado pela régua acima; valores da pessoa
     nunca entram neste texto, só como parâmetro ligado. */
  const table = (name: string): string => `"${schema}"."${name}"`;
  const routine = (name: string): string => `"${schema}"."${name}"`;

  async function query<Row>(
    operation: string,
    text: string,
    parameters: readonly unknown[],
  ): Promise<Row[]> {
    try {
      const result = await pool.query<Row>(text, parameters);
      return result.rows;
    } catch {
      /* O erro original do driver pode trazer host/usuário; ele
         fica fora da mensagem. O servidor registra a operação e
         responde "tente de novo", sem sucesso fictício. */
      throw new LakebaseAdapterError(
        operation,
        "O banco não respondeu agora. Nada foi gravado; tente de novo.",
      );
    }
  }

  async function queryOne<Row>(
    operation: string,
    text: string,
    parameters: readonly unknown[],
  ): Promise<Row> {
    const rows = await query<Row>(operation, text, parameters);
    const first = rows[0];
    if (first === undefined) {
      throw new LakebaseAdapterError(
        operation,
        "O banco não devolveu o registro esperado. Nada foi confirmado.",
      );
    }
    return first;
  }

  async function withTransaction<T>(
    operation: string,
    work: (client: LakebaseClient) => Promise<T>,
  ): Promise<T> {
    let client: LakebaseClient;
    try {
      client = await pool.connect();
    } catch {
      throw new LakebaseAdapterError(
        operation,
        "O banco não respondeu agora. Nada foi gravado; tente de novo.",
      );
    }
    let broken = false;
    try {
      await client.query("BEGIN");
      const result = await work(client);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch {
        /* Conexão quebrada: marca para o pool descartar na
           devolução única do finally, sem liberar duas vezes. */
        broken = true;
        throw error instanceof LakebaseAdapterError
          ? error
          : new LakebaseAdapterError(
              operation,
              "A gravação não foi confirmada e foi desfeita por inteiro.",
            );
      }
      throw error instanceof LakebaseAdapterError
        ? error
        : new LakebaseAdapterError(
            operation,
            "A gravação não foi confirmada e foi desfeita por inteiro.",
          );
    } finally {
      client.release(
        broken ? new Error("transação desfeita") : undefined,
      );
    }
  }

  return {
    close: async () => {
      await pool.end();
    },
    withTransaction,

    habits: {
      /* Leitura pontual por dono, só ativos, na ordem da tela.
         Teto de segurança para nunca varrer a tabela inteira. */
      listHabits: (user: AuthenticatedUser) =>
        query(
          "listar-habitos",
          `SELECT id, user_id, name, icon, color, schedule_kind,
                  week_target, weekdays, counts_for_checkin,
                  sort_order, archived_at, created_at, updated_at
             FROM ${table("habits")}
            WHERE user_id = $1 AND archived_at IS NULL
            ORDER BY sort_order, created_at, id
            LIMIT 500`,
          [user.userId],
        ),

      /* Um check por hábito/dia: a função do SQL confere o dono e
         repetir a chamada devolve o check existente. */
      recordCheckIn: async (user: AuthenticatedUser, input: HabitCheckInInput) =>
        queryOne(
          "registrar-check-in",
          `SELECT * FROM ${routine("registrar_check_in")}($1, $2, $3::date, $4)`,
          [
            user.userId,
            input.habitId,
            requireDay(input.day, "day"),
            input.source,
          ],
        ),

      removeCheckIn: async (
        user: AuthenticatedUser,
        habitId: string,
        day: string,
      ) => {
        await query(
          "remover-check-in",
          `DELETE FROM ${table("check_ins")}
            WHERE user_id = $1 AND habit_id = $2 AND day = $3::date`,
          [user.userId, habitId, requireDay(day, "day")],
        );
      },
    },

    points: {
      /* Ponto uma vez só por chave de idempotência montada pelo
         servidor (motivo + dia + origem). */
      appendPointEntry: async (
        user: AuthenticatedUser,
        input: PointEntryInput,
      ) => {
        if (!Number.isInteger(input.points) || input.points === 0) {
          throw new LakebaseAdapterError(
            "validar-entrada",
            "points precisa ser um número inteiro diferente de zero.",
          );
        }
        return queryOne(
          "lancar-pontos",
          `SELECT * FROM ${routine("lancar_pontos")}
             ($1, $2::date, $3, $4, $5, $6, $7, $8)`,
          [
            user.userId,
            requireDay(input.day, "day"),
            requireText(input.reason, "reason"),
            input.points,
            input.entryKind,
            input.sourceKind,
            input.sourceId,
            requireText(input.idempotencyKey, "idempotencyKey"),
          ],
        );
      },

      /* Total derivado por janela, só pontos de ação; bônus fora. */
      sumActionPoints: async (
        user: AuthenticatedUser,
        fromDay: string,
        toDay: string,
      ) => {
        const row = await queryOne<{ total: string | number | null }>(
          "somar-pontos",
          `SELECT COALESCE(SUM(points), 0) AS total
             FROM ${table("point_entries")}
            WHERE user_id = $1 AND entry_kind = 'action'
              AND day >= $2::date AND day <= $3::date`,
          [
            user.userId,
            requireDay(fromDay, "fromDay"),
            requireDay(toDay, "toDay"),
          ],
        );
        const total = Number(row.total ?? 0);
        if (!Number.isFinite(total)) {
          throw new LakebaseAdapterError(
            "somar-pontos",
            "O total de pontos voltou em formato inesperado.",
          );
        }
        return total;
      },
    },

    finances: {
      /* Mês corrente da tela: janela fechada por data, por dono,
         com teto. Futuro é compromisso e a tela separa; aqui a
         consulta devolve só o mês pedido. */
      listEntries: (user: AuthenticatedUser, month: string) => {
        if (!/^\d{4}-\d{2}$/.test(month)) {
          throw new LakebaseAdapterError(
            "validar-entrada",
            "month precisa ser um mês no formato YYYY-MM.",
          );
        }
        return query(
          "listar-financas",
          `SELECT id, user_id, category_id, recurring_id, description,
                  amount_cents, entry_date, source, external_ref,
                  created_at, updated_at
             FROM ${table("finance_entries")}
            WHERE user_id = $1
              AND entry_date >= ($2 || '-01')::date
              AND entry_date < (($2 || '-01')::date + INTERVAL '1 month')
            ORDER BY entry_date, created_at, id
            LIMIT 2000`,
          [user.userId, month],
        );
      },

      /* Centavos inteiros, sempre. Importação repetida com a mesma
         referência externa devolve o lançamento existente. */
      createEntry: async (user: AuthenticatedUser, input: FinanceEntryInput) => {
        if (!Number.isInteger(input.amountCents) || input.amountCents === 0) {
          throw new LakebaseAdapterError(
            "validar-entrada",
            "amountCents precisa ser centavos inteiros, diferente de zero.",
          );
        }
        const inserted = await query<Record<string, unknown>>(
          "lancar-financa",
          `INSERT INTO ${table("finance_entries")}
             (user_id, category_id, description, amount_cents,
              entry_date, source, external_ref)
           VALUES ($1, $2, $3, $4, $5::date, $6, $7)
           ON CONFLICT (user_id, source, external_ref) DO NOTHING
           RETURNING *`,
          [
            user.userId,
            input.categoryId,
            requireText(input.description, "description"),
            input.amountCents,
            requireDay(input.entryDate, "entryDate"),
            input.source,
            input.externalReference,
          ],
        );
        const first = inserted[0];
        if (first !== undefined) {
          return first;
        }
        if (input.externalReference === null) {
          throw new LakebaseAdapterError(
            "lancar-financa",
            "O lançamento não foi gravado nem encontrado.",
          );
        }
        return queryOne(
          "lancar-financa",
          `SELECT * FROM ${table("finance_entries")}
            WHERE user_id = $1 AND source = $2 AND external_ref = $3`,
          [user.userId, input.source, input.externalReference],
        );
      },
    },

    dailyFocus: {
      /* Uma linha por pessoa/dia; a função do SQL confere o dono
         do item e repetir a mesma escolha não desmarca o cumprido. */
      upsertDailyFocus: async (
        user: AuthenticatedUser,
        input: DailyFocusInput,
      ) =>
        queryOne(
          "definir-foco-do-dia",
          `SELECT * FROM ${routine("definir_foco_do_dia")}
             ($1, $2::date, $3, $4, $5, $6::time)`,
          [
            user.userId,
            requireDay(input.day, "day"),
            input.kind,
            input.targetId,
            requireText(input.titleSnapshot, "titleSnapshot"),
            input.chargeTime,
          ],
        ),

      /* Marcar/desmarcar é atualização condicional da linha do dia
         do próprio dono; done e done_at andam juntos. */
      setDailyFocusDone: async (
        user: AuthenticatedUser,
        day: string,
        done: boolean,
      ) =>
        queryOne(
          "marcar-foco-do-dia",
          `UPDATE ${table("daily_focuses")}
              SET done = $3,
                  done_at = CASE WHEN $3 THEN now() ELSE NULL END,
                  updated_at = now()
            WHERE user_id = $1 AND day = $2::date
            RETURNING *`,
          [user.userId, requireDay(day, "day"), done],
        ),
    },

    social: {
      /* Perfil público só pela view: finanças, metas e hábitos
         nunca aparecem aqui. */
      listPublicProfile: async (userId: string) => {
        const rows = await query<Record<string, unknown>>(
          "perfil-publico",
          `SELECT id, display_name, username, photo_key, bio,
                  interests, flame_level, streak_days, plant_stage,
                  badges_count
             FROM ${table("perfil_publico")}
            WHERE id = $1
            LIMIT 1`,
          [userId],
        );
        return rows[0] ?? null;
      },

      /* Compartilhar só depois de editar: quem chama já entrega o
         texto final. A entrada é conferida campo a campo antes de
         virar linha; nada de objeto livre direto para a tabela. */
      createPost: async (user: AuthenticatedUser, input: unknown) => {
        const post = readPostInput(input);
        return queryOne(
          "criar-postagem",
          `INSERT INTO ${table("posts")}
             (user_id, kind, title, body, photo_key,
              source_kind, source_id, day)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date)
           RETURNING *`,
          [
            user.userId,
            post.kind,
            post.title,
            post.body,
            post.photoKey,
            post.sourceKind,
            post.sourceId,
            post.day,
          ],
        );
      },

      /* Parabéns de um toque: um por pessoa/postagem/tipo; repetir
         devolve o existente, sem pontuar de novo (o ponto é
         lançamento separado, com a própria chave). */
      cheerPost: async (user: AuthenticatedUser, postId: string, kind: string) => {
        const inserted = await query<Record<string, unknown>>(
          "dar-parabens",
          `INSERT INTO ${table("cheers")} (post_id, user_id, kind)
           SELECT p.id, $2, $3
             FROM ${table("posts")} p
            WHERE p.id = $1 AND p.deleted_at IS NULL
           ON CONFLICT (post_id, user_id, kind) DO NOTHING
           RETURNING *`,
          [postId, user.userId, requireText(kind, "kind")],
        );
        const first = inserted[0];
        if (first !== undefined) {
          return first;
        }
        return queryOne(
          "dar-parabens",
          `SELECT * FROM ${table("cheers")}
            WHERE post_id = $1 AND user_id = $2 AND kind = $3`,
          [postId, user.userId, kind],
        );
      },
    },

    notifications: {
      createNotification: async (
        user: AuthenticatedUser,
        input: NotificationInput,
      ) =>
        queryOne(
          "criar-notificacao",
          `SELECT * FROM ${routine("criar_notificacao")}
             ($1, $2, $3, $4, $5, $6, $7::timestamptz)`,
          [
            user.userId,
            requireText(input.kind, "kind"),
            requireText(input.title, "title"),
            input.body,
            input.targetRoute,
            requireText(input.dedupeKey, "dedupeKey"),
            input.scheduledFor,
          ],
        ),

      listUnreadNotifications: (user: AuthenticatedUser) =>
        query(
          "listar-notificacoes",
          `SELECT id, user_id, kind, title, body, target_route,
                  dedupe_key, read_at, dismissed_at, scheduled_for,
                  created_at
             FROM ${table("notifications")}
            WHERE user_id = $1 AND read_at IS NULL
              AND dismissed_at IS NULL
            ORDER BY created_at DESC, id DESC
            LIMIT 100`,
          [user.userId],
        ),
    },

    settings: {
      saveScreenPreferences: async (
        user: AuthenticatedUser,
        input: ScreenPreferencesInput,
      ) =>
        queryOne(
          "salvar-preferencias-de-tela",
          `SELECT * FROM ${routine("salvar_preferencias_de_tela")}
             ($1, $2, $3, $4, $5)`,
          [
            user.userId,
            input.theme,
            input.minimalistLayout,
            input.largeText,
            input.rankingEnabled,
          ],
        ),
    },

    chests: {
      /* O mesmo marco nunca gera dois baús: earn_key é a chave. */
      registerChest: async (user: AuthenticatedUser, input: ChestInput) =>
        queryOne(
          "registrar-bau",
          `SELECT * FROM ${routine("registrar_bau")}($1, $2, $3)`,
          [
            user.userId,
            requireText(input.chestKind, "chestKind"),
            requireText(input.earnKey, "earnKey"),
          ],
        ),
    },
  };
}

interface PostInput {
  kind: string;
  title: string;
  body: string | null;
  photoKey: string | null;
  sourceKind: string | null;
  sourceId: string | null;
  day: string;
}

const POST_KINDS = new Set([
  "win",
  "habit",
  "goal",
  "activity",
  "retrospective",
  "custom",
]);
const POST_SOURCE_KINDS = new Set(["habit", "goal", "activity", "daily_focus"]);

function readOptionalText(value: unknown, field: string): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "string") {
    throw new LakebaseAdapterError(
      "validar-entrada",
      `${field} precisa ser texto ou ficar vazio.`,
    );
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function readPostInput(input: unknown): PostInput {
  if (input === null || typeof input !== "object") {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "A postagem precisa vir com tipo, título e dia.",
    );
  }
  const record = input as Record<string, unknown>;
  const kind = readOptionalText(record.kind, "kind");
  if (kind === null || !POST_KINDS.has(kind)) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "kind da postagem fora dos tipos conhecidos.",
    );
  }
  const title = readOptionalText(record.title, "title");
  if (title === null) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "title da postagem não pode ficar vazio.",
    );
  }
  const sourceKind = readOptionalText(record.sourceKind, "sourceKind");
  if (sourceKind !== null && !POST_SOURCE_KINDS.has(sourceKind)) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "sourceKind da postagem fora dos tipos conhecidos.",
    );
  }
  const sourceId = readOptionalText(record.sourceId, "sourceId");
  if ((sourceKind === null) !== (sourceId === null)) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "sourceKind e sourceId da postagem andam juntos ou ficam vazios.",
    );
  }
  const day = readOptionalText(record.day, "day");
  if (day === null) {
    throw new LakebaseAdapterError(
      "validar-entrada",
      "day da postagem é obrigatório, no fuso da pessoa.",
    );
  }
  return {
    kind,
    title,
    body: readOptionalText(record.body, "body"),
    photoKey: readOptionalText(record.photoKey, "photoKey"),
    sourceKind,
    sourceId,
    day: requireDay(day, "day"),
  };
}

/* Ponto único de ativação do adaptador concreto. Só roda no
   servidor real, com a configuração completa no ambiente; no modo
   simulado para com erro claro antes de carregar driver ou abrir
   qualquer conexão. */
export async function createLakebaseRepositories(
  environment: Record<string, string | undefined>,
  loadDriver: LakebaseDriverLoader = loadPostgresDriver,
  driverModuleName = "pg",
): Promise<LakebaseRepositories> {
  const configuration = readLakebasePoolConfiguration(environment);
  const Pool = await loadDriver(driverModuleName);
  const pool = new Pool({
    host: configuration.host,
    port: configuration.port,
    database: configuration.database,
    user: configuration.user,
    password: configuration.password,
    ssl: configuration.ssl,
    max: configuration.max,
    idleTimeoutMillis: configuration.idleTimeoutMillis,
    connectionTimeoutMillis: configuration.connectionTimeoutMillis,
    statement_timeout: configuration.statementTimeoutMillis,
    application_name: configuration.applicationName,
    /* search_path da conexão: esquema já validado como
       identificador simples, sem texto livre do ambiente. As
       consultas do adaptador também qualificam esquema.tabela. */
    options: `-c search_path=${configuration.schema},public`,
  });
  return createLakebaseRepositoriesFromPool(pool, configuration.schema);
}
