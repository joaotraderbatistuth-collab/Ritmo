# Seu Ritmo — pendências e pedidos de orientação ao desenvolvedor

Escrito em 21/12/2026, depois da revisão final somente leitura
(Prompt 02). Este arquivo vai junto dos pacotes de exportação
(dentro do ZIP completo, na raiz e em `03-documentos-visual/`, e
solto ao lado dos ZIPs) para o desenvolvedor responder item a
item, com orientação, antes de programar o aplicativo real.

Nada aqui impede exportar nem começar: são decisões e trocas que
só fazem sentido na construção do aplicativo real, com o
Maurício e o sócio. O que já está decidido está na seção 4 e não
precisa ser reaberto sem decisão nova registrada.

## 1. Decisões que pedem a sua orientação

Para cada item: diga a opção que recomenda, o porquê em poucas
linhas, o custo/esforço aproximado e o que muda no código e no
banco se a escolha for outra. A decisão final é do Maurício com
o sócio.

### 1.1 Provedor de login

Hoje não há login: é uma pessoa só, na simulação. O aplicativo
real precisa de conta por pessoa (cadastro, entrar, recuperar
senha, sessão) antes de qualquer área social funcionar.

- Orientação pedida: provedor/serviço recomendado (ou login
  próprio), como ele conversa com o backend TypeScript e com a
  tabela `users` do SQL entregue, e o que precisa mudar nela.
- Pontos de conexão já mapeados em
  `client/src/areas/conexoes.ts` e no desenho de dados em
  `client/src/areas/modelo-dados.ts`.

### 1.2 Provedor de pagamento

O modo Completo é pago em escala e há afiliados; hoje pagamento
é só prévia rotulada, sem cobrança real.

- Orientação pedida: provedor recomendado para assinatura
  recorrente no Brasil, como entram cobrança, renovação,
  cancelamento, falha de pagamento e reembolso, e como isso
  grava nas tabelas de assinatura do SQL entregue.
- Diga também o que o provedor exige de cadastro/documento do
  Maurício ou da empresa para começar a cobrar.

### 1.3 Comissão de afiliado na renovação (defeito conhecido do SQL)

Hoje a tabela `affiliate_commissions`
(`banco-de-dados/11-afiliados.sql`, e o mesmo trecho no SQL
único) tem `UNIQUE (subscription_id, level)`: uma comissão por
nível por assinatura, para sempre. Se a assinatura renova e
paga de novo com o mesmo `subscription_id`, a segunda comissão
não entra — o banco recusa. Ou seja: do jeito que está, comissão
em renovação é impossível, mesmo se essa for a regra escolhida.

- Decisão pedida ao Maurício e ao sócio: afiliado ganha só na
  primeira assinatura ou também em cada renovação? Percentuais
  sugeridos no SQL (40% / 10% / 5% nos três níveis) são
  sugestão, não regra fechada.
- Orientação pedida ao desenvolvedor: conforme a decisão, a
  correção da tabela (por exemplo, ligar a comissão ao pagamento
  que a gerou, e não só à assinatura, mantendo a trava contra
  duplicar a mesma comissão duas vezes) e o que mais muda
  (saque, dados de pagamento do afiliado, regra fiscal — a
  própria tabela já avisa que saque exige regra própria).
- Não corrija por conta própria antes da decisão: as duas
  regras pedem desenhos diferentes.

### 1.4 Política de privacidade (LGPD) e termos de uso

O aplicativo guarda hábitos, finanças, metas, fotos e conversa
entre pessoas. Perfil público nunca expõe finanças, metas nem
hábitos (regra fechada, ver seção 4), mas ainda faltam os
textos e os fluxos formais.

- Orientação pedida: o que precisa existir no lançamento
  (política de privacidade, termos, consentimento, exportar e
  apagar os próprios dados, prazo de guarda) e o que pode vir
  depois, sem travar a primeira versão.
- Diga onde cada texto entra no aplicativo e que tabelas ou
  registros de consentimento você recomenda criar.

### 1.5 Administração e moderação

Comunidades, Marketplace, mensagens privadas e Juntos são
interação entre pessoas reais no aplicativo real, com denúncia
e moderação previstas nos contratos, mas sem painel de
administração construído.

- Orientação pedida: o mínimo de administração para lançar
  (quem modera, como uma denúncia chega, como bloquear/remover
  conteúdo e conta) e o que fica para depois.
- Diga se recomenda painel próprio ou ferramenta pronta, e o
  esforço de cada caminho.

## 2. Trocas técnicas na saída do Muse

O protótipo roda no ambiente Muse; estas peças são dele e
precisam ser trocadas no aplicativo real. Não são defeito do
produto, mas o pacote não instala nem roda fora daqui sem elas.

- **`@hatch/space-sdk`** (`package.json`, caminho `file:` para
  dentro do Muse): é quem liga cliente e servidor hoje
  (`client/src/api.ts`, `server/src/actions.ts` e as 5 ações em
  `server/src/areas/`). No real, vira a API própria por módulo;
  os nomes e contratos das ações são o ponto de partida.
  Orientação pedida: desenho da API (rotas por área,
  autenticação e autorização por dono em cada rota) e ordem de
  troca, domínio a domínio.
- **`lucide-react`** também está preso a um arquivo local
  (`file:`) no `package.json` e no `bun.lock`. No real, entra
  pela versão pública do pacote, com o lockfile refeito lá.
- **`tailwindcss-safe-area`** e os utilitários de área segura:
  conferir o equivalente na pilha real (aplicativo ou web) para
  o menu inferior não ficar sob a barra do aparelho.
- **`space.json` e `AGENTS.md`**: metadados do Muse, vão no
  pacote só como registro do protótipo; não fazem parte do
  aplicativo real e podem sair do repositório dele.
- **Estado único da simulação**: hoje tudo mora num registro só
  (`getSimulationState` / `saveSimulationState` /
  `resetSimulationState`). No real, cada área grava na sua
  tabela do Lakebase, linha por linha; o mapa campo a campo
  está em `client/src/areas/modelo-dados.ts` e o inventário do
  que sai inteiro em `client/src/areas/simulacao.ts`.

## 3. Ativação do Lakebase (preparado e desativado)

- O SQL entregue já é PostgreSQL do Lakebase (arquivo único ou
  módulos 01 a 13; rode um ou outro, nunca os dois). Nenhuma
  conexão real foi iniciada e nenhum teste em banco foi feito
  nesta etapa: a primeira subida é trabalho do desenvolvedor,
  com conferência tabela a tabela.
- O adaptador concreto está escrito e desativado em
  `server/src/areas/lakebase-adaptador.ts`, atrás dos contratos
  de `server/src/areas/conexao-futura.ts`. O driver Postgres
  `pg` está declarado e **não instalado**: instalar no servidor
  real e registrar no lockfile de lá.
- Variáveis em `.env.example` (sem segredo nenhum; padrão é
  simulação, `DATA_PROVIDER=mock` e `DATABRICKS_ENABLED=false`).
  Preencher só no ambiente do servidor real, nunca no cliente:
  o navegador não recebe credencial do banco nem executa SQL.
- Orientação pedida: forma de autenticação no Lakebase
  (usuário/senha ou identidade de serviço/OAuth com credencial
  temporária e renovação no servidor), tamanho do pool de
  conexões para a hospedagem escolhida e como rodar a primeira
  carga e as migrações seguintes sem derrubar o aplicativo.
- Passo a passo já escrito em `docs/CONEXAO_FUTURA.md` (no
  pacote de documentos).

## 4. O que já está decidido (não reabrir sem decisão nova)

- **Banco é Lakebase**, o Postgres dentro do Databricks, na
  camada transacional (decisão de 21/12/2026). Não é Delta:
  Delta é análise em lote/big data e fica, se um dia for
  preciso, como sincronização para relatórios pesados, fora do
  aplicativo. Nada de código em lote nem em camadas/pipeline:
  cada ação da pessoa grava direto na tabela, linha por linha,
  numa operação atômica e rápida, com índices nos filtros
  principais. Código-fonte no GitHub, dados no Lakebase.
- **Regras do produto** estão em `O-QUE-NAO-PODE-MUDAR.md`:
  divergiu sem decisão registrada, é bug, não melhoria. Entre
  elas: Simples grátis × Completo pago em escala, alternar
  nunca apaga progresso, área paga aparece bloqueada no Simples
  com prévia ao tocar, perfil público nunca expõe finanças,
  metas nem hábitos, check-in padrão de dois hábitos (mínimo
  um, máximo quantos a pessoa quiser, aviso a partir de três) e
  modo minimalista desligado ao nascer, escolha da pessoa
  depois de aprender no modo normal.
- **O modo "Simulação" é só do protótipo, aqui no Muse:** a
  pílula "Simulação" no cartão da chama, na Hoje
  (`settings.liveSimulation`), que ao clicar liga/desliga as
  respostas das pessoas fictícias, não vai existir no
  aplicativo real e não deve ser refletida nem recriada a
  partir do arquivo de exportação — nem o botão, nem o modo,
  nem o campo `liveSimulation`, nem respostas automáticas.
  Comunidades, Marketplace, mensagens privadas e Juntos são
  interação entre pessoas reais no aplicativo real; fictício é
  só o conteúdo de exemplo de hoje.

## 5. Ordem sugerida e como responder

1. Responder as orientações da seção 1 (login e pagamento
   primeiro: destravam conta, assinatura e afiliados).
2. Com as decisões tomadas, corrigir o SQL de afiliados
   (item 1.3) e fechar os textos da seção 1.4.
3. Montar a API própria e trocar as dependências da seção 2,
   domínio a domínio, ligando o Lakebase conforme a seção 3.
4. Só então ligar login, pagamento e moderação de verdade.

Responda neste mesmo arquivo, embaixo de cada item, ou num
documento de volta citando o número do item (1.1, 1.2 etc.).
Onde faltar informação do Maurício ou do sócio para orientar,
diga exatamente o que falta em vez de presumir.
