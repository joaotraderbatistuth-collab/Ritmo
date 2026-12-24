/* Servidor — conexão futura com o banco de dados, preparada e
   DESATIVADA (auditoria estática de 20/12/2026, prompt menor).

   Hoje o aplicativo é uma simulação no Muse: um registro único
   versionado, lido e salvo pelas ações de
   server/src/areas/simulacao.ts. No aplicativo real, o código-fonte
   mora no GitHub e os dados moram no Databricks, atrás de uma API
   própria: o cliente nunca conecta direto no banco, nunca manda o
   identificador de outra pessoa e nunca calcula ponto, comissão ou
   assinatura no aparelho.

   Este arquivo é o ponto de encaixe dessa transição, e só isso:
   - nenhum cliente de banco é criado ao importar o módulo;
   - nenhuma credencial é lida aqui dentro: quem chama entrega o
     ambiente já lido, e a leitura de configuração é uma função pura;
   - o modo padrão é o simulado (DATA_PROVIDER=mock e
     DATABRICKS_ENABLED=false, ver .env.example na raiz);
   - se alguém ligar o modo real com a configuração incompleta, o
     erro é claro e sem dado sensível, e nunca cai em silêncio para
     dado simulado nem finge sucesso;
   - o adaptador concreto do Lakebase está implementado e
     desativado em server/src/areas/lakebase-adaptador.ts, atrás
     destes contratos, com o driver Postgres carregado só sob
     demanda no servidor real (dependência declarada, não
     instalada na simulação). Nenhuma ação atual o importa. O
     passo a passo de ativação está em docs/CONEXAO_FUTURA.md.

   Decisão fechada pelo Maurício em 21/12/2026, com a orientação do
   amigo: o banco do aplicativo é o Lakebase, o Postgres dentro do
   Databricks, na camada transacional — e não o Delta. O Ritmo tem
   muitas leituras e escritas pequenas por usuário, login,
   pagamentos e afiliados; isso pede transações ACID por linha,
   chaves estrangeiras e restrições impostas pelo banco, ON CONFLICT
   para não duplicar com acessos simultâneos e baixa latência. Nada
   de código em lote nem em camadas/pipeline: cada ação grava direto
   na tabela, linha por linha, numa operação atômica e rápida, com
   índices nas colunas e filtros principais (ver banco-de-dados/).
   Delta fica só como sincronização futura para relatórios pesados,
   se um dia forem precisos, sem mexer no aplicativo.

   Nada neste arquivo é chamado pelas ações atuais: ligar a conexão
   é trabalho do desenvolvedor, no ambiente real do Lakebase. */

/* De onde os dados vêm. "mock" é a simulação atual do Muse;
   "databricks" é o banco real futuro, atrás da API. */
export type DataProviderMode = "mock" | "databricks";

/* O banco do aplicativo é um só: Lakebase/Postgres transacional,
   para escrever a cada toque (check, pontos, parabéns) com as
   unicidades impostas pelo próprio banco. O SQL entregue em
   banco-de-dados/ já está nessa sintaxe. Delta não é variante do
   aplicativo: é só uma sincronização analítica futura, fora daqui. */
export type DatabricksVariant = "lakebase-postgres";

export interface DataProviderConfiguration {
  mode: DataProviderMode;
  databricksEnabled: boolean;
  /* preenchida só quando o modo real for escolhido de propósito */
  databricksVariant: DatabricksVariant | null;
  /* nomes das variáveis que faltam, nunca os valores */
  missingVariableNames: string[];
}

export class DataProviderConfigurationError extends Error {
  readonly missingVariableNames: string[];

  constructor(message: string, missingVariableNames: string[]) {
    super(message);
    this.name = "DataProviderConfigurationError";
    this.missingVariableNames = missingVariableNames;
  }
}

/* Variáveis do Lakebase. Os valores moram só no ambiente do
   servidor real; aqui ficam só os nomes, nunca segredo. */
export const LAKEBASE_VARIABLE_NAMES = [
  "LAKEBASE_HOST",
  "LAKEBASE_PORT",
  "LAKEBASE_DATABASE",
  "LAKEBASE_USER",
  "LAKEBASE_PASSWORD",
] as const;


function readVariable(
  environment: Record<string, string | undefined>,
  name: string,
): string | null {
  const value = environment[name]?.trim();
  return value ? value : null;
}

/* Lê a configuração do provedor de dados a partir do ambiente
   entregue por quem chama. Função pura: não lê processo, não abre
   conexão e não inicializa cliente nenhum. Sem configuração
   nenhuma, o padrão explícito é o modo simulado. */
export function readDataProviderConfiguration(
  environment: Record<string, string | undefined>,
): DataProviderConfiguration {
  const providerValue = readVariable(environment, "DATA_PROVIDER") ?? "mock";
  const enabledValue = readVariable(environment, "DATABRICKS_ENABLED") ?? "false";

  if (providerValue !== "mock" && providerValue !== "databricks") {
    throw new DataProviderConfigurationError(
      "DATA_PROVIDER precisa ser \"mock\" (simulação) ou \"databricks\" (banco real).",
      [],
    );
  }
  if (enabledValue !== "true" && enabledValue !== "false") {
    throw new DataProviderConfigurationError(
      "DATABRICKS_ENABLED precisa ser \"true\" ou \"false\".",
      [],
    );
  }

  const databricksEnabled = enabledValue === "true";

  if (providerValue === "mock") {
    if (databricksEnabled) {
      throw new DataProviderConfigurationError(
        "Configuração contraditória: DATA_PROVIDER=mock com DATABRICKS_ENABLED=true. " +
          "Para a simulação, deixe os dois no padrão; para o banco real, mude os dois juntos.",
        [],
      );
    }
    return {
      mode: "mock",
      databricksEnabled: false,
      databricksVariant: null,
      missingVariableNames: [],
    };
  }

  if (!databricksEnabled) {
    throw new DataProviderConfigurationError(
      "DATA_PROVIDER=databricks exige DATABRICKS_ENABLED=true, " +
        "para a ativação do banco real ser sempre uma decisão explícita.",
      [],
    );
  }

  /* A variante já está decidida (Lakebase/Postgres). Se o ambiente
     ainda trouxer DATABRICKS_VARIANT de uma configuração antiga, ela
     só pode dizer "lakebase-postgres": qualquer outro valor para
     aqui, com erro claro, em vez de ligar o aplicativo no banco
     analítico por engano. */
  const variantValue = readVariable(environment, "DATABRICKS_VARIANT");
  if (variantValue !== null && variantValue !== "lakebase-postgres") {
    throw new DataProviderConfigurationError(
      "DATABRICKS_VARIANT precisa ser \"lakebase-postgres\": o banco do " +
        "aplicativo é o Lakebase transacional, não o Delta analítico.",
      ["DATABRICKS_VARIANT"],
    );
  }

  const requiredNames = LAKEBASE_VARIABLE_NAMES;
  const missingVariableNames = requiredNames.filter(
    (name) => readVariable(environment, name) === null,
  );
  if (missingVariableNames.length > 0) {
    throw new DataProviderConfigurationError(
      "Configuração do Databricks incompleta; faltam variáveis de ambiente do servidor: " +
        missingVariableNames.join(", ") +
        ". Nenhum dado simulado foi usado no lugar.",
      [...missingVariableNames],
    );
  }

  return {
    mode: "databricks",
    databricksEnabled: true,
    databricksVariant: "lakebase-postgres",
    missingVariableNames: [],
  };
}

/* ----------------------------------------------------------------
   Contratos por domínio (interfaces). Cada área do aplicativo real
   depende da sua interface, nunca do adaptador concreto. Toda
   operação recebe o identificador do usuário já autenticado no
   servidor: identificador vindo do cliente nunca é aceito sem
   conferência de dono. Escrita repetida com a mesma chave de
   idempotência devolve o registro existente, sem duplicar ponto,
   baú, notificação ou comissão (ver as chaves obrigatórias no SQL
   e as funções de escrita atômica em
   banco-de-dados/13-padroes-transacionais.sql: cada método abaixo
   vira uma escrita direta na tabela, com INSERT ... ON CONFLICT,
   e uma ação que mexe em várias tabelas roda numa transação só —
   ou grava tudo, ou não grava nada).
   ---------------------------------------------------------------- */

export interface AuthenticatedUser {
  userId: string;
  timezone: string;
  locale: string;
}

export interface HabitCheckInInput {
  habitId: string;
  /* dia no fuso da pessoa, YYYY-MM-DD; nunca a data do servidor */
  day: string;
  source: "manual" | "activity" | "focus" | "assistant";
  idempotencyKey: string;
}

export interface HabitsRepository {
  listHabits(user: AuthenticatedUser): Promise<unknown[]>;
  recordCheckIn(user: AuthenticatedUser, input: HabitCheckInInput): Promise<unknown>;
  removeCheckIn(user: AuthenticatedUser, habitId: string, day: string): Promise<void>;
}

export interface PointEntryInput {
  /* dia no fuso da pessoa, YYYY-MM-DD */
  day: string;
  reason: string;
  points: number;
  entryKind: "action" | "bonus";
  sourceKind: string | null;
  sourceId: string | null;
  /* obrigatória: motivo + dia + origem, montada pelo servidor */
  idempotencyKey: string;
}

export interface PointsRepository {
  appendPointEntry(user: AuthenticatedUser, input: PointEntryInput): Promise<unknown>;
  sumActionPoints(user: AuthenticatedUser, fromDay: string, toDay: string): Promise<number>;
}

export interface FinanceEntryInput {
  categoryId: string | null;
  description: string;
  /* centavos inteiros; positivo entra, negativo sai; nunca float */
  amountCents: number;
  entryDate: string;
  source: "manual" | "voice" | "import" | "recurring";
  externalReference: string | null;
}

export interface FinancesRepository {
  listEntries(user: AuthenticatedUser, month: string): Promise<unknown[]>;
  createEntry(user: AuthenticatedUser, input: FinanceEntryInput): Promise<unknown>;
}

export interface DailyFocusInput {
  day: string;
  kind: "task" | "habit";
  targetId: string;
  titleSnapshot: string;
  chargeTime: string | null;
}

export interface DailyFocusRepository {
  upsertDailyFocus(user: AuthenticatedUser, input: DailyFocusInput): Promise<unknown>;
  setDailyFocusDone(user: AuthenticatedUser, day: string, done: boolean): Promise<unknown>;
}

export interface SocialRepository {
  listPublicProfile(userId: string): Promise<unknown | null>;
  createPost(user: AuthenticatedUser, input: unknown): Promise<unknown>;
  cheerPost(user: AuthenticatedUser, postId: string, kind: string): Promise<unknown>;
}

export interface NotificationInput {
  kind: string;
  title: string;
  body: string | null;
  targetRoute: string | null;
  /* obrigatória: tipo + dia + alvo, montada pelo servidor */
  dedupeKey: string;
  scheduledFor: string | null;
}

export interface NotificationsRepository {
  createNotification(user: AuthenticatedUser, input: NotificationInput): Promise<unknown>;
  listUnreadNotifications(user: AuthenticatedUser): Promise<unknown[]>;
}

export interface ScreenPreferencesInput {
  theme: "dark" | "light";
  minimalistLayout: boolean;
  largeText: boolean;
  /* competição/ranking ligado ou desligado, decisão da pessoa */
  rankingEnabled: boolean;
}

export interface SettingsRepository {
  saveScreenPreferences(
    user: AuthenticatedUser,
    input: ScreenPreferencesInput,
  ): Promise<unknown>;
}

export interface ChestInput {
  chestKind: string;
  /* chave do marco que gerou o baú; o mesmo marco nunca gera dois */
  earnKey: string;
}

export interface ChestsRepository {
  registerChest(user: AuthenticatedUser, input: ChestInput): Promise<unknown>;
}

/* Conjunto de repositórios que os serviços do servidor recebem.
   A implementação simulada continua sendo o estado único atual
   (server/src/areas/simulacao.ts); a implementação do banco real
   é o adaptador desativado em lakebase-adaptador.ts, atrás destas
   mesmas interfaces, por domínio, sem espalhar código específico
   do Databricks pelas telas. */
export interface DataRepositories {
  habits: HabitsRepository;
  points: PointsRepository;
  finances: FinancesRepository;
  dailyFocus: DailyFocusRepository;
  social: SocialRepository;
  notifications: NotificationsRepository;
  settings: SettingsRepository;
  chests: ChestsRepository;
}

/* Ponto único de escolha do provedor. No modo simulado, devolve
   null de propósito: quem chama continua usando o estado único da
   simulação, sem credencial, sem driver e sem rede. No modo real,
   a criação é assíncrona (carregar o driver sob demanda) e mora
   em createLakebaseRepositories, no adaptador; esta função
   síncrona para com erro claro apontando para lá — nunca devolve
   dado simulado fingindo ser banco. */
export function createDataRepositories(
  configuration: DataProviderConfiguration,
): DataRepositories | null {
  if (configuration.mode === "mock") {
    return null;
  }
  throw new DataProviderConfigurationError(
    "No modo real, crie os repositórios com " +
      "createLakebaseRepositories (server/src/areas/lakebase-adaptador.ts), " +
      "seguindo docs/CONEXAO_FUTURA.md. " +
      "Nenhuma conexão foi aberta e nenhum dado simulado foi usado no lugar.",
    [],
  );
}
