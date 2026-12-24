# Seu Ritmo — conexão futura com o Lakebase (preparada e desativada)

Estado em 21/12/2026, depois da auditoria completa do prompt integral:
**nenhuma conexão foi aberta, nenhum SQL foi executado em banco real
e nenhuma credencial foi solicitada ou usada.** O aplicativo continua
em modo simulado no Muse. Este documento diz o que já está
preparado, o que falta e em qual ponto o desenvolvedor ativa a
integração no ambiente real.

## A decisão já fechada: Lakebase, não Delta

O Maurício fechou em 21/12/2026, com a orientação do amigo: **o
Ritmo roda no Lakebase, na camada transacional, e não em Delta.**
Lakebase é o Postgres dentro do Databricks.

O motivo, nas palavras da orientação: o aplicativo é transacional,
com muitas leituras e escritas pequenas por usuário, login,
pagamentos e afiliados. Isso pede Postgres de verdade — transações
ACID por linha, chaves estrangeiras e restrições impostas pelo
banco, `ON CONFLICT` para não duplicar com vários acessos
simultâneos e baixa latência. O Delta é feito para análise em lote
(big data) e não aguenta bem esse tipo de carga. Se um dia forem
precisos relatórios pesados, sincroniza-se o Lakebase para Delta
depois, sem mexer no aplicativo.

E nada de código em lote nem em camadas/pipeline: num aplicativo
como o Ritmo, cada ação do usuário teria que esperar o pipeline
processar as camadas, e com muita gente usando ao mesmo tempo isso
acumula fila e deixa o aplicativo lento. O certo é gravar direto
nas tabelas do Lakebase, linha por linha: cada operação é atômica e
rápida, não duplica registro mesmo com vários acessos simultâneos,
e os índices nas colunas e filtros principais mantêm a consulta
rápida. Pense nas tabelas como abas de uma planilha: cada aba é uma
tabela, e mil pessoas podem consultar e gravar ao mesmo tempo, sem
uma esperar a outra terminar.

| Banco | Para que serve | Sintaxe | Unicidade |
|---|---|---|---|
| **Lakebase/Postgres** (transacional) | O aplicativo escrever a cada toque: check, pontos, parabéns, com transação e conflito tratado | Postgres (`TEXT`/`UUID`, `TIMESTAMPTZ`, `JSONB`, `TIME`, índices) — é a sintaxe do SQL entregue em `banco-de-dados/` | Imposta pelo próprio banco |
| Delta (analítico, futuro e opcional) | Relatórios pesados sobre uma cópia sincronizada, fora do aplicativo | Delta Lake | Não é o banco do aplicativo; nada aqui depende dele |

## O que já está preparado

- **SQL PostgreSQL completo** em `banco-de-dados/`: arquivo único e
  módulos 01 a 13 por área, mesmo conteúdo executável (conferido por
  teste), 65 tabelas, 2 views, mais de 90 índices e as funções de
  escrita atômica do módulo 13 (`registrar_check_in`,
  `lancar_pontos`, `definir_foco_do_dia`, `criar_notificacao`,
  `registrar_bau`, `salvar_preferencias_de_tela`), todas com
  `INSERT ... ON CONFLICT` e conferência de dono.
- **Contratos por domínio** em `server/src/areas/conexao-futura.ts`:
  interfaces de repositório (hábitos/check-ins, pontos, finanças,
  Foco do dia, social, notificações, preferências de tela, baús),
  tipos de entrada com dia no fuso da pessoa, dinheiro em centavos
  inteiros e chave de idempotência obrigatória onde repetir chamada
  não pode duplicar. Cada método vira uma escrita direta na tabela;
  ação que mexe em várias tabelas roda numa transação só.
- **Escolha do provedor num ponto único**, com padrão explícito
  simulado: `DATA_PROVIDER=mock` e `DATABRICKS_ENABLED=false`.
  Configuração contraditória ou incompleta para com erro claro, sem
  dado sensível, e **nunca** cai em silêncio para dado simulado nem
  finge sucesso. Se o ambiente ainda trouxer `DATABRICKS_VARIANT`
  de uma configuração antiga, ela só pode dizer
  `lakebase-postgres`; qualquer outro valor para a ativação.
- **Adaptador concreto implementado e desativado** em
  `server/src/areas/lakebase-adaptador.ts` (auditoria completa de
  21/12/2026): consultas parametrizadas atrás das interfaces,
  transação curta por ação (`withTransaction`, com ROLLBACK e
  devolução da conexão em qualquer caminho), reutilização de
  conexões com limites e tempos configuráveis por ambiente, TLS
  com validação de certificado por padrão, erro controlado sem
  segredo e validação de entrada (dia no fuso, centavos inteiros,
  chave obrigatória). Nenhuma ação atual importa o adaptador.
- **Dependência declarada, não instalada:** driver Postgres `pg`
  (node-postgres), a instalar no servidor real e registrar no
  lockfile de lá. Não entra no `package.json` da simulação porque
  o Muse não instala pacote fora do fluxo dele e a simulação não
  pode depender de rede; o lockfile fica pendente dessa instalação.
  O adaptador conversa com o driver por tipos estruturais mínimos
  e carrega o módulo só sob demanda, dentro de
  `createLakebaseRepositories`, depois da ativação explícita.
- **Nenhum cliente de banco é criado ao importar módulo** e nenhuma
  credencial é lida dentro dos arquivos: quem chama entrega o
  ambiente já lido, e a leitura de configuração é função pura.
  Variáveis: `LAKEBASE_HOST`, `LAKEBASE_PORT`, `LAKEBASE_DATABASE`,
  `LAKEBASE_USER`, `LAKEBASE_PASSWORD` (obrigatórias no modo real),
  `LAKEBASE_SCHEMA` (padrão `seu_ritmo`), `LAKEBASE_SSL_MODE`
  (padrão `verify-full`) e limites do pool
  (`LAKEBASE_POOL_MAX`, `LAKEBASE_POOL_IDLE_TIMEOUT_MS`,
  `LAKEBASE_CONNECTION_TIMEOUT_MS`,
  `LAKEBASE_STATEMENT_TIMEOUT_MS`). Host, porta, banco, usuário ou
  identidade de serviço vêm do ambiente Lakebase real; nenhum
  endpoint, chave ou método de autenticação foi inventado. Se a
  autenticação for OAuth/identidade de serviço com credencial
  temporária, a renovação entra no servidor antes de criar o
  adaptador.
- **`.env.example`** na raiz, com os valores seguros do modo simulado
  e os campos vazios do Lakebase. Segredo nunca entra no cliente nem
  neste arquivo; `.gitignore` exclui ambiente real.
- **Contratos de integração** de login, fotos, Strava, Google
  Agenda/Sheets, push, Foco total, pagamento, moderação, IA e
  afiliados em `client/src/areas/conexoes.ts`, com modo atual,
  contrato real, tabelas e cuidado de segurança de cada um.

## O que ainda falta escrever (não está pronto, e não finge estar)

1. **Instalar o driver declarado** (`pg`) no servidor real,
   registrar no lockfile de lá e ligar o adaptador já escrito às
   rotas da API. O adaptador cobre os domínios com contrato
   definido; os demais domínios (metas, tarefas/quadros,
   atividades, comunidades, desafios, mensagens) ganham
   repositório próprio atrás do mesmo padrão quando a API por
   módulo for escrita. Nenhum driver foi instalado nesta revisão.
2. **API por módulo** substituindo o estado único: cada área lê e
   escreve nas suas tabelas, filtrando por `user_id` autenticado no
   servidor; identificador de outra pessoa vindo do cliente nunca é
   aceito sem conferência de dono. Ponto, comissão e assinatura são
   calculados no servidor, nunca no aparelho.
3. **Login multiusuário** com sessão no servidor, recuperação de
   senha, expiração e excluir conta apagando/anonimizando tudo,
   inclusive arquivos.
4. **Migração de dados** se um dia houver dado real para migrar:
   ordem dos scripts (módulos 01 a 13, ou o arquivo único),
   pré-requisitos, mapeamento do estado local, deduplicação pelas
   chaves de idempotência e estratégia de recuperação após falha
   parcial. Hoje não há dado real de usuário para migrar: a
   simulação nasce de exemplo e sai inteira.
5. **Operação:** configuração por ambiente, conexão protegida,
   gestão de segredos, log sem dado sensível, monitoramento de erro,
   trilha de ação crítica, backup e restauração testados no ambiente
   real pelo desenvolvedor.

## Como ativar no ambiente real

1. Instalar o driver Postgres declarado (`pg`) no servidor real e
   registrar no lockfile; o adaptador concreto já está escrito em
   `server/src/areas/lakebase-adaptador.ts`, desativado.
2. No ambiente do servidor (nunca no cliente), preencher as variáveis
   `LAKEBASE_*` a partir do `.env.example` e mudar juntos
   `DATA_PROVIDER=databricks`, `DATABRICKS_ENABLED=true` e
   `DATABRICKS_VARIANT=lakebase-postgres`.
3. Rodar os scripts SQL na ordem dos módulos (01 a 13) no Lakebase
   do ambiente do desenvolvedor, conferir tabelas, índices, views e
   funções, e só então trocar o estado único pelas tabelas por área,
   domínio a domínio.
4. Manter o modo simulado disponível para desenvolvimento, sempre
   explícito e rotulado, sem nunca responder como se fosse banco
   real.

Até lá, tudo continua desativado: é assim que esta entrega deve
chegar ao sócio.
