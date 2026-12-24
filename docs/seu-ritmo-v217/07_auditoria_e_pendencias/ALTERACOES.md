# Seu Ritmo — alterações da auditoria estática (prompt menor)

> **Atualização de 21/12/2026:** a decisão que este documento
> registrava como pendente foi fechada pelo Maurício com a
> orientação do amigo — banco no **Lakebase/Postgres transacional**,
> sem Delta, sem lote e sem camadas no aplicativo. O SQL já foi
> convertido e a auditoria completa está na seção final deste
> arquivo. Onde o texto histórico diz "pendente de confirmação",
> vale a atualização.

Data: 20/12/2026, noite. Cada item diz o que mudou, o motivo e como
desfazer. Classificação: **alterado no código**, **proposto** ou
**pendente de decisão**. O relatório completo, com achado, problema,
possibilidades e recomendação, está em `docs/AUDITORIA.md` (IDs
`AUD-001` em diante). Revisão estática: nenhum teste foi realizado e
nenhuma conexão externa foi iniciada nesta revisão.

## Alterado no código

### SQL — arquivo único e 12 módulos, sempre os dois juntos

- **AUD-001:** `point_entries.idempotency_key` obrigatória com UNIQUE
  por usuário; `notifications.dedupe_key` obrigatória;
  `chests.earn_key` e `freeze_transfers.idempotency_key` com UNIQUE.
  Motivo: `NULL` não colide em UNIQUE e a anti-duplicação furava.
  Desfazer: remover as colunas e as UNIQUE correspondentes nos dois
  formatos.
- **AUD-002:** view `ranking_mes` só com conta ativa e ranking ligado,
  com aviso de que a janela é do servidor no fuso da pessoa.
  Desfazer: voltar à soma direta de `point_entries`.
- **AUD-003:** UNIQUE declaradas para `users.username`, assinatura no
  provedor e referência externa de finanças/atividade/calendário.
  Desfazer: remover as CONSTRAINT `uq_*` novas.
- **AUD-004:** FK que faltavam em atividade (hábito/meta/cartão),
  calendário (integração), Verdadeiro ou Mito (oponente) e denúncia
  (quem denunciou). Desfazer: remover as CONSTRAINT `fk_*` novas.
- **AUD-005:** CHECK de domínio, faixa, ordem de datas, valor não
  negativo, exatamente-um-dono (comentário, anúncio),
  ninguém-consigo-mesmo e pares feito/data e origem/id; comissão de
  afiliado exige assinatura e é única por assinatura e nível.
  Desfazer: remover as CONSTRAINT `ck_*` novas e voltar
  `affiliate_commissions.subscription_id` para anulável.
- Cabeçalho do SQL registra a auditoria, a distinção Lakebase × Delta
  e que nada foi executado em banco real. Conferido por leitura: o
  arquivo único e os módulos têm o mesmo conteúdo executável
  (1.031 linhas, 65 tabelas, 2 views).

### TypeScript

- **AUD-006:** `client/src/areas/modelo-dados.ts` corrigido — Foco do
  dia é tarefa ou hábito, meta não entra na escolha. Desfazer:
  restaurar o texto anterior da relação de `daily_focuses`.
- **AUD-007:** novo `server/src/areas/conexao-futura.ts` (contratos
  por domínio, provedor único, validação de configuração, adaptador
  concreto pendente e declarado), `.env.example` seguro e
  `.gitignore`. Nenhuma ação atual chama o arquivo novo; o
  comportamento da simulação não muda. Desfazer: apagar os três
  arquivos.

### Documentos e pacotes

- **AUD-011:** criada a pasta `docs/` (`AUDITORIA.md`,
  `ALTERACOES.md`, `MATRIZ.csv`, `FLUXOS.md`, `ARQUITETURA.md`,
  `BANCO.md`, `CONEXAO_FUTURA.md`, `GUIA_VISUAL-fonte.md`,
  `imagens/`). Documentos da raiz atualizados na mesma leva:
  `README-LEITURA.md`, `ENTREGA-AO-SOCIO.md`, `FLUXOS.md`,
  `GLOSSARIO.md`, `REGISTRO-de-alteracoes.md`,
  `RELATORIO-TESTES-AUDITORIA.md`, `DATA-PLAN.md`,
  `PROMPT-para-enviar-junto.md`, `MENSAGEM-para-enviar.md`,
  `banco-de-dados/BANCO-DE-DADOS.md` e o mapa
  `client/src/areas/README.md`.
- **AUD-012:** receita de `scripts/gerar-pacote.ts` passou a levar
  `docs/`, `.env.example` e `.gitignore`; quatro pacotes regenerados
  com manifestos SHA-256 e PDF visual atualizado a partir das
  capturas já existentes e dos diagramas desta auditoria. Nada
  enviado, nada publicado.

## Proposto (não executado)

- **AUD-008:** fatiar `App.tsx`, `areas/ferramentas.tsx` e
  `areas/hoje.tsx` só com teste acompanhando, ou deixar o corte para
  a API por módulo do aplicativo real. Nesta leva estática, sem teste
  para conferir, o fatiamento foi recusado de propósito.

## Pendente de decisão

- **Variante do Databricks:** Lakebase/Postgres transacional
  (recomendado para o aplicativo) × Databricks SQL/Delta analítico
  (sintaxe do SQL entregue). Confirmar com o sócio antes de codificar
  o adaptador; ver `docs/CONEXAO_FUTURA.md`.
- **AUD-009:** revisar uma a uma as 23 supressões de dependência de
  efeito, escrevendo o motivo ao lado das que ficarem, em leva com
  teste.
- **Privacidade/LGPD:** política de finalidade, retenção, exclusão e
  exportação antes do lançamento, com revisão jurídica.
- **Envio dos pacotes:** decisão do Maurício; nada foi enviado nesta
  revisão.

## Auditoria completa de 21/12/2026 — Lakebase/Postgres, linha por linha

O Maurício trouxe as orientações do amigo e mandou ajustar o
aplicativo inteiro o mais próximo possível delas, refazendo os
códigos linha por linha, dividindo o que tinha que ser dividido e
atualizando documentos, fluxos e exportação na mesma leva. Decisão
fechada: **o Ritmo roda no Lakebase, na camada transacional, e não
em Delta** — aplicativo transacional, muitas leituras e escritas
pequenas por usuário, login, pagamentos e afiliados pedem Postgres
de verdade (ACID por linha, chaves estrangeiras, restrições,
`ON CONFLICT`, baixa latência). Delta é análise em lote/big data;
relatório pesado, se um dia for preciso, sincroniza depois sem
mexer no aplicativo. **Nada de código em lote nem em
camadas/pipeline**: gravar direto nas tabelas do Lakebase, linha
por linha, operação atômica e rápida, sem duplicar com vários
acessos simultâneos, com índices nas colunas e filtros principais.
Tabelas como planilha: cada aba é uma tabela.

O que mudou, ponto a ponto:

1. **SQL convertido para PostgreSQL** (arquivo único e módulos 01 a
   13, mesmo conteúdo executável conferido por teste): `UUID`,
   `TEXT`, `TIMESTAMPTZ`, `JSONB`, `TIME`, listas tipadas, mais de
   90 índices (filtros principais, toda chave estrangeira e índices
   parciais de assinatura ativa, cota de congelamento, hábitos
   ativos e notificações não lidas), colunas
   `minimalist_layout`/`large_text` em `user_settings` e módulo novo
   `13-padroes-transacionais.sql` com 6 funções de escrita atômica
   (`ON CONFLICT`, conferência de dono, repetir não duplica).
2. **Backend alinhado**: `conexao-futura.ts` só aceita Lakebase
   (configuração antiga com outro valor para com erro claro),
   contratos novos de notificações, preferências de tela e baús;
   `.env.example` sem parâmetros de Delta.
3. **Erros bobos corrigidos**: rolagem de tela nova virou função
   única `scrollPageToTop` no módulo de rolagem (nenhuma área chama
   `window.scrollTo` sozinha); contradição de teste do Foco do dia
   resolvida (frase na cor do texto do tema, legível no claro, sem
   branco fixo); alvo do atalho "Pular para o conteúdo" conferido
   no conteúdo das abas.
4. **Divisão de arquivo grande**: estado inicial de exemplo saiu de
   `simulacao-estado.ts` para `simulacao-estado-padrao.ts`, sem
   mudar comportamento nem import de quem já usava.
5. **Escrita e links conferidos**: nenhum link externo/resumido,
   nenhum caminho interno quebrado, nenhum `TODO`/`any` escondendo
   comportamento; documentos vivos atualizados para a decisão
   (banco, conexão futura, arquitetura, glossário, leitura, prompt
   e mensagem de envio, mapa de módulos, o que não pode mudar,
   script do pacote). Seções históricas ficam como registro; onde
   dizem "decisão pendente", vale esta seção.
6. **Testes**: bateria completa rodada nesta leva — 165 testes
   verdes (6 novos travando a decisão do Lakebase), compilação do
   cliente e do servidor limpa. Nenhuma conexão real foi aberta,
   nenhum SQL foi executado em banco real, nenhum segredo foi
   usado e nada foi enviado ao sócio. Pacotes de exportação não
   foram regenerados nesta leva (o script já gera com o conteúdo
   novo quando o Maurício mandar).

Continua aguardando conferência do Maurício na tela: o modo
minimalista nasceu ligado por padrão sem decisão registrada nesse
sentido — mantido como está nesta auditoria, sem virar a chave por
conta própria; e a demonstração pública continua atrás das levas
recentes até ele decidir republicar.

## Auditoria completa de 21/12/2026 — prompt integral (revisão estática)

Pedido do Maurício com calma e sem pressa, executando o prompt
integral. Limites: nenhum teste, nenhuma conexão, nenhum script,
build ou lint do projeto pelo auditor, nenhuma dependência
instalada, nada publicado nem enviado. Testes existentes
preservados. Relatório completo em `docs/AUDITORIA.md`.

### Alterado no código

- **AUD2-020 — adaptador concreto do Lakebase, desativado:** novo
  `server/src/areas/lakebase-adaptador.ts` atrás dos contratos de
  `conexao-futura.ts` (consultas parametrizadas, transação curta
  com ROLLBACK e devolução da conexão, pool configurável, TLS
  `verify-full` por padrão, driver `pg` declarado e carregado só
  sob demanda após ativação explícita, erro controlado sem
  segredo). Nenhuma ação atual importa o adaptador; a simulação
  não muda. `conexao-futura.ts` e `.env.example` apontam para ele
  (esquema, SSL e limites do pool nomeados, sem segredo).
  Desfazer: apagar `lakebase-adaptador.ts` e restaurar os textos
  anteriores de contrato e exemplo.
- **AUD2-001 — baú do Foco do dia no SQL:** CHECK de
  `free_unlocks.module_key` ganhou `daily_focus` e os comentários
  passaram de ordem fixa para escolha da pessoa entre cinco
  módulos, no módulo 10 e no arquivo único. Desfazer: remover
  `daily_focus` do CHECK e restaurar os comentários nos dois.
- **AUD2-002 — repetir o Foco do dia não desmarca:** 
  `definir_foco_do_dia` só zera `done/done_at` quando o item muda,
  no módulo 13 e no arquivo único. Desfazer: voltar a zerar sempre
  no conflito, nos dois.
- **AUD2-003 — ponto sem erro na segunda unicidade:**
  `lancar_pontos` trata `unique_violation` da unicidade
  (usuário, motivo, dia, origem) e devolve o lançamento existente,
  no módulo 13 e no arquivo único. Desfazer: remover o bloco de
  exceção e a busca ampliada, nos dois.
- **AUD2-004 — check existente com filtro de dono:**
  `registrar_check_in` lê o existente filtrando também
  `user_id`, no módulo 13 e no arquivo único. Desfazer: remover o
  filtro, nos dois.

### Documentos e pacote

- `docs/MATRIZ.csv` expandida para 41 ações (FL-023 a FL-032
  novos; FL-002/FL-005 corrigidos para as decisões vigentes).
- `docs/FLUXOS.md` com fichas FL-023 a FL-032 e fichas passo a
  passo das gravações críticas (check/ponto/fechamento, pagamento
  e comissão, Strava, login e isolamento).
- `docs/BANCO.md` com tabela de operações críticas, dinheiro/tempo,
  ordem e recuperação de migrações e tabelas propostas.
- `docs/CONEXAO_FUTURA.md` e `docs/ARQUITETURA.md` atualizados
  para o adaptador implementado e desativado; `README.md` criado
  na raiz; `docs/GUIA_VISUAL.pdf` regenerado das capturas já
  existentes, sem abrir o aplicativo; ZIP versionado com manifesto
  SHA-256 preparado, sem segredo, banco da simulação, build ou
  captura local. Nada enviado, nada publicado, nenhum push.

### Proposto / pendente de decisão

- **AUD2-010** provedor de login e `auth_identities`;
  **AUD2-011** provedor de pagamento e `payment_events`;
  **AUD2-012** comissão única por pagamento e nível (a atual, por
  assinatura, impede renovação); **AUD2-013** política LGPD;
  **AUD2-014** escopo administrativo; **AUD-009** supressões de
  efeito em leva com teste. DDL proposto em `docs/BANCO.md`, fora
  do SQL executável até a decisão fechar.

Revisão estática do código. Nenhum teste foi realizado. Nenhuma
conexão foi iniciada. O acesso real ao Lakebase ficou reservado
para uma etapa futura.
