# Seu Ritmo — auditoria estática completa (prompt menor)

> **Atualização de 21/12/2026:** a decisão que este documento
> registrava como pendente foi fechada pelo Maurício com a
> orientação do amigo — banco no **Lakebase/Postgres transacional**,
> sem Delta, sem lote e sem camadas no aplicativo. O SQL já foi
> convertido e a auditoria completa está na seção final deste
> arquivo. Onde o texto histórico diz "pendente de confirmação",
> vale a atualização.

Data: 20/12/2026, noite. Pedido do Maurício: executar o prompt de
auditoria completa na versão menor guardada como padrão, junto das
regras dele já registradas — módulos e submódulos separados, revisão
linha por linha, sem abreviatura nem código resumido, links quebrados
e botões sem saída, backend e pontos de conexão, SQL detalhista com
segurança dos dados dos usuários, padrão de nomes de programador,
simulação fora do aplicativo real, fonte no GitHub e dados no
Databricks, distinguindo Lakebase transacional de Delta analítico.

**Método desta revisão:** leitura e edição de arquivos, documentação,
diagramas e preparação do PDF e dos pacotes. Nada foi enviado ao
sócio e nada foi publicado.

> Revisão estática do código. Nenhum teste foi realizado. Nenhuma
> conexão externa foi iniciada nesta revisão.

Isso vale para esta leva: os testes que já existiam em `tests/` foram
preservados sem alteração e sem execução, e o relatório anterior
(`RELATORIO-TESTES-AUDITORIA.md`) continua sendo o registro histórico
das levas em que houve teste. Nenhuma afirmação abaixo diz que um
fluxo funcionou, que dado foi gravado ou que o aplicativo está pronto
para produção: cada conclusão vem do código ou do material existente,
com arquivo e evidência.

## 1. O projeto identificado

- **O que é:** simulação interativa do aplicativo Seu Ritmo
  (rastreador de hábitos com rede social de incentivo, gamificação de
  jornada longa, modos Simples grátis e Completo pago em escala),
  rodando no Muse como protótipo funcional para aprovar fluxo e
  telas com o sócio. Não é o aplicativo real.
- **Arquitetura atual:** cliente React em TypeScript
  (`client/src/App.tsx` abrindo e orquestrando, 97 arquivos de áreas
  em `client/src/areas/`), servidor com 5 ações tipadas separadas por
  área (`server/src/areas/`), estado único versionado da simulação
  salvo num registro só, e o desenho do banco real em SQL separado
  por módulos (`banco-de-dados/`, 12 módulos + arquivo único, 65
  tabelas e 2 views).
- **Pacotes declarados** (`package.json`): React 19.2.5, TanStack
  Query 5.100.10, Drizzle ORM 0.45.2, Zod 4.4.3, Recharts 2.15.3,
  lucide-react, Tailwind CSS 4.1.13, TypeScript 5.6.3, Bun 1.3.10.
  Nenhuma dependência foi instalada nem atualizada nesta revisão.
- **TypeScript:** `strict`, `noImplicitAny`, `noUnusedLocals`,
  `noUnusedParameters`, `noUncheckedIndexedAccess` e
  `verbatimModuleSyntax` ligados em `tsconfig.base.json`, valendo
  para cliente e servidor.
- **Ambiente futuro decidido:** código-fonte no **GitHub**, dados no
  **Databricks**. A linguagem do banco é **SQL**, não CQL (CQL é do
  Cassandra, não é tradução do SQL para português). A variante do
  Databricks está pendente de confirmação: Lakebase/Postgres
  transacional para o aplicativo escrever a cada toque, ou
  Databricks SQL/Delta para análise. O SQL entregue é a variante
  Delta; a recomendação e o ponto de encaixe estão em
  `docs/CONEXAO_FUTURA.md`.
- **Acessível para leitura nesta revisão:** todo o código-fonte
  próprio (cliente, servidor, scripts, testes preservados), o SQL, os
  documentos de entrega, fluxos, glossário, registro de alterações e
  as capturas já existentes. **Fora do escopo:** banco conectado,
  repositório remoto, aparelho físico, contas externas e qualquer
  serviço de terceiro — a ausência deles é intencional nesta etapa,
  não é defeito.

## 2. Mapa de implementação, em resumo

A matriz completa, uma linha por ação relevante, está em
`docs/MATRIZ.csv`. Os fluxos com IDs estáveis (`FL-001` em diante)
estão em `docs/FLUXOS.md`, apontando para o caminho detalhado em
`FLUXOS.md` na raiz. Resumo da classificação:

- **Implementado no código da simulação:** as telas e regras das
  áreas (Hoje, Hábitos, Metas, Tarefas/Quadros, Finanças, Atividades,
  Foco do dia, Foco rápido, Revisão, Juntos, Praça, Ranking,
  Evolução, Eu, Assistente), com o estado único como origem e destino
  dos dados e as 5 ações do servidor como contrato atual
  (`getSimulationState`, `saveSimulationState`,
  `resetSimulationState`, `generateGoalPlan`, `assistantChat`).
- **Simulado de propósito, rotulado na tela:** pessoas e interações
  fictícias, dados de exemplo, relógio da simulação, cenários de
  teste, conectar/assinar/notificar como prévia. Inventário peça por
  peça em `client/src/areas/simulacao.ts`. A simulação **não entra no
  aplicativo real**: no pacote ela vai isolada e inventariada para o
  sócio ver o comportamento e remover peça por peça ao programar o
  real; quem for publicar apaga o inventário inteiro e liga usuários
  de verdade.
- **Parcial:** importação por arquivo já é real (`.ics` do Google
  Agenda e CSV do Google Sheets, com deduplicação, em
  `areas/conectores.ts`); assistente e plano de meta já rodam no
  servidor com schema validado, mas só com os dados que o cliente
  manda.
- **Ausente por desenho, com contrato registrado:** login
  multiusuário, banco por área, fotos como arquivos, OAuth
  Strava/Google, push com o aplicativo fechado, Foco total com o Não
  Perturbe do aparelho, pagamento real, moderação de verdade,
  afiliados com dinheiro. Contratos em `areas/conexoes.ts` e
  `docs/ARQUITETURA.md`.
- **Preparado e desativado nesta leva:** contratos de repositório por
  domínio, escolha do provedor de dados num ponto único e validação
  de configuração em `server/src/areas/conexao-futura.ts`, com
  `.env.example` seguro e `docs/CONEXAO_FUTURA.md`. O adaptador
  concreto do Databricks **não** está implementado, porque a variante
  depende de confirmação; ele não é apresentado como concluído.

## 3. Achados, ponto a ponto

Formato pedido pelo Maurício: achado, problema, possibilidades,
recomendação e corrigido, com prioridade (P0 exposição grave ou perda
de dados; P1 fluxo essencial sem implementação ou autorização
incorreta; P2 lacuna com alternativa ou dificuldade de uso; P3
clareza e manutenção) e classificação (alterado no código, proposto
ou pendente de decisão).

### AUD-001 — P1 — Anti-duplicação furava quando a origem era nula (SQL)

- **Achado:** `point_entries` tinha
  `UNIQUE (user_id, reason, day, source_id)` com `source_id` anulável,
  e `notifications.dedupe_key` também era anulável com UNIQUE. Em
  SQL, `NULL` não colide em UNIQUE.
- **Problema:** ponto sem origem (fechar o dia, revisão do dia) e
  notificação sem chave poderiam duplicar numa repetição de chamada
  (toque duplo, nova tentativa de rede), inflando ponto e spam de
  aviso. É exatamente o tipo de inconsistência que o Maurício pediu
  para caçar no SQL.
- **Possibilidades:** (a) tornar `source_id` obrigatório, inventando
  origem falsa; (b) chave de idempotência obrigatória montada pelo
  servidor a partir do fato gerador; (c) deixar para a API conferir
  antes de gravar, sem trava no desenho.
- **Recomendação:** (b), porque a chave descreve o fato (motivo + dia
  + origem) e vale igual no Delta e no Lakebase.
- **Corrigido (alterado no código):** `point_entries.idempotency_key`
  obrigatória com `UNIQUE (user_id, idempotency_key)`;
  `notifications.dedupe_key` agora `NOT NULL`; o mesmo padrão entrou
  em `chests.earn_key` (o mesmo marco nunca gera dois baús) e
  `freeze_transfers.idempotency_key` (repetir o envio nunca credita
  duas vezes). Nos dois formatos do SQL, único e módulos.

### AUD-002 — P1 — Ranking somava conta desativada e quem desligou o ranking (SQL)

- **Achado:** a view `ranking_mes` somava `point_entries` sem juntar
  com `users` nem com `user_settings`.
- **Problema:** conta suspensa/excluída e pessoa que desativou o
  ranking na Personalização continuariam aparecendo na soma,
  contrariando a regra registrada de que desativar competição some
  com a posição.
- **Possibilidades:** filtrar na API a cada consulta, ou corrigir a
  view que é a porta de leitura do ranking.
- **Recomendação:** corrigir a view e registrar que a janela é
  calculada pelo servidor no fuso da pessoa (`CURRENT_DATE()` da
  view é a data do servidor e serve de exemplo).
- **Corrigido (alterado no código):** `ranking_mes` junta com conta
  ativa e `ranking_enabled`, com o aviso da janela no comentário.

### AUD-003 — P2 — Unicidade prometida em comentário, ausente na declaração (SQL)

- **Achado:** comentários diziam "único" para `users.username`,
  assinatura no provedor e referência externa de finanças, atividade
  e calendário, sem UNIQUE correspondente.
- **Problema:** quem programa a partir do SQL confia no comentário e
  não cria a trava; importação repetida duplicaria lançamento e
  atividade, e dois perfis poderiam disputar o mesmo arroba.
- **Possibilidades:** apagar a promessa do comentário, ou declarar a
  UNIQUE (informativa no Delta, imposta no Lakebase/Postgres).
- **Recomendação:** declarar, mantendo o aviso de que no Delta quem
  impõe é o servidor.
- **Corrigido (alterado no código):** UNIQUE declaradas para
  username, `(provider, provider_ref)` e referência externa por
  usuário e origem nas três tabelas de importação.

### AUD-004 — P2 — Chaves estrangeiras faltando em ligações já desenhadas (SQL)

- **Achado:** `activities.habit_id/goal_id/card_id`,
  `calendar_events.integration_id`, `truth_myth_games.opponent_id` e
  `reports.reporter_id` apontavam para outras tabelas só no
  comentário.
- **Problema:** ligação órfã ou para registro de outra pessoa passaria
  sem o desenho acusar; no Lakebase, sem FK não há imposição.
- **Corrigido (alterado no código):** FK declaradas nas seis
  ligações, com `reporter_id` anulável só para a anonimização por
  exclusão de conta.

### AUD-005 — P2 — Domínio, faixa e ordem de datas sem trava no banco (SQL)

- **Achado:** só havia 2 CHECK no arquivo inteiro; coluna de estado
  aceitava qualquer texto, preço e limite aceitavam negativo, prazo
  fatal podia vir antes do prazo para realizar, comentário podia ser
  de tópico e postagem ao mesmo tempo (ou de nenhum), anúncio podia
  não ter vendedor nem empresa, e amizade/bloqueio/elogio/mensagem
  aceitavam a pessoa consigo mesma.
- **Problema:** no Delta, CHECK é a restrição que o banco impõe de
  verdade; sem ela, toda regra dependia de a API nunca errar.
- **Possibilidades:** travar só na API, ou declarar CHECK de domínio,
  faixa, ordem e pares no SQL e manter a API conferindo também.
- **Recomendação:** declarar no SQL, sem mudar nenhuma regra de
  produto: cada CHECK copia o domínio que o comentário já dizia.
- **Corrigido (alterado no código):** CHECK de domínio de cada
  coluna de estado/tipo, faixas (semana 1–7, dia do mês 1–31,
  escalas 1–5, nível 1–3, horizonte 21/90/365), ordem de datas,
  valores não negativos, exatamente-um-dono em comentário e anúncio,
  ninguém-consigo-mesmo nas relações sociais e pares
  feito/data, origem/id. Comissão de afiliado passou a exigir a
  assinatura geradora e a ser única por assinatura e nível.

### AUD-006 — P2 — Mapa de dados dizia que meta entra no Foco do dia (TypeScript)

- **Achado:** `client/src/areas/modelo-dados.ts` descrevia
  `daily_focuses.kind` como tarefa/meta/hábito, enquanto o SQL e a
  régua (`areas/foco-do-dia-regras.ts`) dizem que meta não entra na
  escolha, decisão do Maurício; o tipo "meta" só lê foco salvo de
  versão anterior.
- **Problema:** o sócio programaria a escolha com meta e desfaria a
  decisão sem saber.
- **Corrigido (alterado no código):** texto do mapa corrigido para
  `task`/`habit`, com a explicação do tipo legado e das tabelas donas
  (`cards`/`habits`).

### AUD-007 — P1 — Conexão futura não tinha ponto de encaixe no servidor

- **Achado:** havia contrato em documento (`areas/conexoes.ts`,
  `modelo-dados.ts`) e SQL, mas nenhum arquivo de servidor separando
  provedor de dados, configuração e adaptador; `.env.example` e
  `.gitignore` não existiam.
- **Problema:** ao ligar o banco real, o risco é espalhar código
  específico do Databricks pelas telas, inicializar cliente ao
  importar módulo ou cair em dado simulado sem avisar.
- **Possibilidades:** implementar adaptador concreto agora (sem
  saber a variante, seria chute), ou deixar contratos, seleção de
  provedor e validação de configuração prontos e desativados.
- **Recomendação:** contratos prontos e desativados, adaptador
  concreto depois da confirmação da variante.
- **Corrigido (alterado no código):**
  `server/src/areas/conexao-futura.ts` com interfaces por domínio,
  `DATA_PROVIDER=mock` e `DATABRICKS_ENABLED=false` como padrão
  explícito, erro claro e sem segredo em configuração incompleta ou
  contraditória, nenhum cliente criado ao importar e nenhum dado
  simulado fingindo ser banco; `.env.example` com os parâmetros das
  duas variantes separados e vazios; `.gitignore` excluindo ambiente,
  segredo, dependência, build, banco da simulação e captura;
  `docs/CONEXAO_FUTURA.md` com o passo a passo de ativação. Nenhuma
  ação atual chama esse arquivo: comportamento da simulação intacto.

### AUD-008 — P3 — Arquivos grandes de orquestração continuam grandes

- **Achado:** `App.tsx` (~7,9 mil linhas), `areas/ferramentas.tsx`
  (~5,6 mil) e `areas/hoje.tsx` (~4,2 mil) seguem sendo os três
  maiores; os demais módulos estão separados por área/subárea.
- **Problema:** eles seguram estado compartilhado da simulação;
  fatiar mais nesta etapa exigiria dezenas de props com risco de
  mudar comportamento, rolagem e navegação — e esta auditoria é
  estática, sem teste para conferir o corte.
- **Possibilidades:** fatiar agora sem rede de teste, ou registrar o
  mapa interno e deixar o corte para a API por módulo do aplicativo
  real, onde o acoplamento some por desenho.
- **Recomendação:** não fatiar nesta leva; o mapa de onde cada coisa
  mora está em `client/src/areas/README.md` e em
  `docs/ARQUITETURA.md`.
- **Classificação:** proposto, aguardando decisão do Maurício se um
  dia quiser o fatiamento com teste acompanhando.

### AUD-009 — P3 — Supressões de dependência de efeito sem explicação local

- **Achado:** 23 comentários `eslint-disable-next-line
  react-hooks/exhaustive-deps` espalhados pelas áreas, sem o motivo
  escrito ao lado.
- **Problema:** quem reescreve linha por linha não sabe se a
  dependência foi omitida de propósito (efeito de abertura única) ou
  por descuido; reativar sem saber pode repetir efeito e cobrança.
- **Possibilidades:** remover as supressões (muda comportamento sem
  teste), ou registrar o achado para revisão um a um com teste.
- **Recomendação:** não mexer nesta leva estática; revisar um a um na
  próxima leva com teste, escrevendo o motivo ao lado de cada
  supressão que ficar.
- **Classificação:** pendente de decisão/execução futura, registrado
  aqui para não se perder.

### AUD-010 — Sem achado — Links, botões, segredos e código resumido

- **Conferido por leitura:** nenhum `href` vazio ou `#`, nenhum botão
  sem ação aparente, nenhum `TODO`/`FIXME` escondendo comportamento,
  nenhum `any`/`as any`/`@ts-ignore`, nenhum `console.` no cliente ou
  servidor, nenhum `dangerouslySetInnerHTML`/`eval`, nenhum segredo
  com cara de credencial no código ou nos documentos (só localização
  e tipo seriam registrados, sem reproduzir valor — não houve o que
  registrar), imports relativos todos com destino existente (as
  únicas ocorrências sem destino são textos dentro dos testes
  estruturais, que conferem conteúdo de arquivo), ouvintes de evento
  com remoção correspondente e intervalos com limpeza correspondente.
- **Ressalva honesta:** botão sem saída e link quebrado foram
  conferidos por leitura do código, não por toque na tela; esta
  revisão não interagiu com as telas.

### AUD-011 — P2 — Documentos de entrega sem a camada `docs/` do prompt

- **Achado:** os documentos viviam na raiz com nomes próprios
  (`ENTREGA-AO-SOCIO.md`, `FLUXOS.md`, `GLOSSARIO.md` etc.), sem
  matriz de ações, sem documento único de arquitetura/banco/conexão
  futura e sem fonte editável do guia visual.
- **Corrigido (alterado no código):** criada a pasta `docs/` com
  `AUDITORIA.md` (este arquivo), `ALTERACOES.md`, `MATRIZ.csv`,
  `FLUXOS.md` (IDs estáveis e diagramas), `ARQUITETURA.md`,
  `BANCO.md`, `CONEXAO_FUTURA.md`, `GUIA_VISUAL-fonte.md` e
  `imagens/` com as capturas já existentes usadas no PDF. Os
  documentos da raiz continuam valendo e foram atualizados na mesma
  leva; `docs/` aponta para eles em vez de duplicar o conteúdo.

### AUD-012 — P2 — Pacotes não levavam a camada nova nem a configuração segura

- **Achado:** a receita do script de pacotes (`scripts/gerar-pacote.ts`)
  não incluía `docs/`, `.env.example` nem `.gitignore`.
- **Corrigido (alterado no código):** receita atualizada — código leva
  `.env.example` e `.gitignore`, documentos levam `docs/` inteira — e
  pacotes regenerados com manifestos. A trava de arquivos proibidos
  (banco da simulação, dependências, builds, capturas de auditoria,
  dado pessoal) continua valendo e foi mantida.

## 4. Segurança, privacidade e operação (leitura)

- **Isolamento entre contas:** no desenho, toda linha de pessoa tem
  `user_id` e só o dono lê/escreve, salvo o público por desenho
  (postagem, anúncio, tópico, perfil público). Tabela filha sem
  `user_id` (`goal_steps`, `board_stages`, `label_assignments`,
  `polls`, `poll_votes`, `listing_interests`, `community_members`,
  `challenge_participants`, `user_badges`) só pode ser lida juntando
  com a tabela dona e conferindo o dono no servidor. Isso é regra de
  API futura, registrada em `docs/BANCO.md`; hoje, na simulação, há
  uma pessoa só e não há autorização para conferir.
- **Perfil público:** a view `perfil_publico` é a única porta de
  leitura pública de pessoa e não expõe finanças, metas nem hábitos.
  Conferido coluna a coluna nesta revisão.
- **Dado sensível:** finanças (centavos inteiros, nunca float),
  revisão do dia (texto privado; o assistente recebe contexto mínimo,
  sem texto da revisão nem motivo da meta), token de integração só
  cifrado no servidor (`integrations.token_ciphertext`), e-mail de
  login normalizado em minúsculas com UNIQUE, data de nascimento só
  para a Vida em Semanas. Nenhuma senha é guardada no desenho: login
  é ponto de conexão futuro, com senha nunca em texto puro e sessão
  com expiração (contrato em `areas/conexoes.ts`).
- **Entrada e saída:** ações do servidor validam entrada com schema
  (limites de tamanho em mensagem, contexto, histórico, nome de meta);
  o estado salvo tem leitura segura com cópia de salvamento
  corrompido preservada antes de qualquer sobrescrita, e conflito
  entre abas é devolvido, nunca sobrescrito em silêncio. Upload de
  foto e importação de arquivo têm tipo aceito declarado na tela; a
  validação de tipo/tamanho e a retirada de metadados de localização
  são do servidor futuro, registradas como cuidado em
  `areas/conexoes.ts`.
- **Segredos:** nenhum segredo encontrado nos arquivos lidos.
  `.env.example` nasce vazio e `.gitignore` exclui ambiente real,
  chave e credencial. Se um dia um segredo entrar por engano, a
  providência é rotação imediata e limpeza do histórico, não só
  apagar o arquivo.
- **LGPD (pendências, sem certificação jurídica):** finalidade,
  retenção, exclusão e exportação precisam de política escrita antes
  do lançamento; o desenho já prevê excluir conta apagando ou
  anonimizando tudo, inclusive arquivos, com denúncia e bloqueio
  sobrevivendo anonimizados para moderação, e backup exportável pela
  pessoa. Revisão jurídica é decisão do Maurício com o sócio.
- **Operação futura:** configuração por ambiente, conexão protegida,
  segredo fora do cliente, log sem dado sensível, monitoramento de
  erro, trilha de ação crítica (ponto, comissão e assinatura já são
  livro-caixa no desenho), backup e restauração do banco real são
  itens do desenvolvedor na ativação, listados em
  `docs/CONEXAO_FUTURA.md`. Nada disso está configurado hoje, porque
  não há ambiente real nesta etapa.

## 5. Experiência de uso e responsividade (leitura do código)

- Navegação em abas embaixo (Hoje, Juntos, Praça, Ferramentas) com
  "+" central e Eu na bolinha do topo; voltar repõe posição de
  rolagem e clicar dentro da mesma tela não sobe ao topo (mecanismo
  único em `areas/rolagem.ts`). Estados de carregamento, erro de
  leitura e salvamento corrompido têm tela própria com saída, sem
  apagar nada por cima.
- Escala única de fonte em `client/src/theme.css`, modo claro e
  escuro, alvo de toque mínimo de 44px, foco de teclado visível,
  anúncio de aba para leitor de tela e respeito a
  `prefers-reduced-motion`, conferidos por leitura dos estilos e dos
  componentes. Contraste e tamanho de toque foram objeto das levas
  anteriores registradas; nesta revisão estática eles não foram
  remedidos em aparelho.
- Riscos que a leitura aponta sem inventar métrica: o arquivo único
  da simulação carrega as áreas juntas na abertura (o carregamento
  sob demanda já adia avaliação de aba não aberta, ver
  `areas/carregamento-sob-demanda.tsx`); imagens de postagem têm
  carregamento preguiçoso declarado; foto guardada dentro do estado
  único é o limite conhecido do protótipo e vira arquivo próprio no
  real.

## 6. Parecer objetivo

1. **Módulos e ações:** 97 arquivos de áreas no cliente, 5 ações de
   servidor, 65 tabelas e 2 views no desenho do banco, 22 fluxos
   numerados com IDs estáveis. Implementado na simulação: telas e
   regras das áreas. Simulado de propósito: pessoas, exemplos,
   relógio, cenários e prévias rotuladas. Parcial: importação por
   arquivo e assistente no servidor. Ausente com contrato: login,
   banco por área, OAuth, push, pagamento, moderação e afiliados com
   dinheiro. Indeterminado: nada relevante ficou sem classificação.
2. **Problemas encontrados e corrigidos:** AUD-001 a AUD-007, AUD-011
   e AUD-012, todos com solução inequívoca e mudança pequena e
   rastreável. **Decisões que continuam do Maurício/sócio:** variante
   do Databricks (Lakebase × Delta), fatiamento dos três arquivos
   grandes com teste acompanhando (AUD-008), revisão das supressões
   de efeito (AUD-009) e política de privacidade/LGPD antes do
   lançamento.
3. **Onde termina a simulação:** no estado único e nas peças do
   inventário de `areas/simulacao.ts`. **O que prepara a conexão
   futura:** `server/src/areas/conexao-futura.ts`, `.env.example`,
   `.gitignore`, SQL por módulos e `docs/CONEXAO_FUTURA.md`, tudo
   desativado. **O que falta para ativar:** confirmar a variante,
   escrever o adaptador concreto da variante, trocar o estado único
   pelas tabelas por área atrás das interfaces e ligar login,
   pagamento, push e OAuth pelos contratos registrados.
4. **Arquivos para o desenvolvedor:** os quatro pacotes regenerados
   (SQL, TypeScript, documentos/visual e completo com as três pastas
   separadas), cada um com manifesto SHA-256, mais o PDF visual
   atualizado. Nada foi enviado a ninguém e nada foi publicado; o
   envio é decisão do Maurício.
5. **Fora da revisão:** execução em banco real, publicação no GitHub,
   teste em aparelho físico, contas externas e qualquer interação
   com as telas nesta leva.

Revisão estática do código. Nenhum teste foi realizado. Nenhuma
conexão externa foi iniciada nesta revisão.


## Adendo — 20/12/2026, noite: fatiamento dos arquivos grandes

Depois desta auditoria, os três arquivos grandes foram fatiados
em módulos/submódulos com conteúdo idêntico, sem mudar visual nem
comportamento: `App.tsx` 7.835 → 834 linhas (módulos `app-*`),
`ferramentas.tsx` 5.580 → 552 e `hoje.tsx` 4.222 → 824; também
Comunidades, Painéis, Prévia, Desafios, Metas/Hábitos,
Juntos/pessoas e lógica do assistente. Revisão pós-corte com
calma: compilação limpa (cliente e servidor), nenhum import
quebrado, `any`, TODO ou handler vazio; achados corrigidos e
exports pré-existentes sem importador registrados no
`REGISTRO-de-alteracoes.md`. **Bateria completa ainda pendente**,
por decisão do Maurício (depois das próximas alterações dele), e
**Lakebase × Delta ainda pendente** de confirmação. Pacotes não
regenerados nesta leva; nada enviado ao sócio.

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

Pedido do Maurício, com a maior calma do mundo e sem pressa:
executar o prompt de auditoria completa na versão integral
(`Prompt_de_Auditoria_Completa__2__1_612y.txt`), revisão geral
final para entrega ao desenvolvedor, TypeScript, Databricks
Lakebase Postgres, GitHub futuro. Limites respeitados nesta leva:
nenhum teste criado ou executado, aplicativo não iniciado, nenhuma
interação com telas, nenhuma dependência instalada, nenhum script,
compilação, build ou lint do projeto executado pelo auditor,
nenhuma conexão aberta (nem local), nenhum SQL executado, nenhuma
API chamada, nenhuma credencial solicitada, nada publicado, nenhum
push, nenhuma automação acionada. Trabalho só de leitura e edição
de arquivos, documentação, diagramas e preparação do PDF e do ZIP.
Arquivos de teste existentes foram preservados sem alteração.
Nenhuma afirmação abaixo diz que um fluxo funcionou, que dado foi
gravado ou que o aplicativo está pronto para produção.

### Resumo em linguagem simples

O Seu Ritmo continua sendo uma simulação bem organizada para
aprovar telas e regras com o sócio. O desenho do aplicativo real
está coerente com a orientação do amigo: tabelas como abas de
planilha no Lakebase/Postgres, gravação direta linha por linha,
sem lote, sem camadas e sem Delta no caminho do toque. Nesta leva
foram corrigidos quatro defeitos inequívocos (baú do Foco do dia
fora do SQL, repetir a escolha do Foco desmarcando o cumprido,
ponto podendo estourar erro na segunda unicidade e leitura de
check sem filtro de dono), o adaptador concreto do Lakebase foi
escrito e deixado desativado, e a documentação foi completada
(matriz com 41 ações, fluxos FL-001 a FL-032 com fichas passo a
passo das gravações críticas, tabela de operações do banco,
README do pacote, PDF visual regenerado e ZIP versionado com
manifesto). O que falta para o aplicativo real continua sendo
trabalho de ambiente real e decisão: login, provedor de pagamento,
regras de afiliado, push, moderação e política de privacidade.
Entrega para revisão do desenvolvedor não é aprovação para
produção.

### 1. Escopo fixado e inventário

- **Versão disponível:** simulação no Muse, estado único
  versionado (`SIM_STATE_VERSION = 1`), cliente React/TypeScript
  com `App.tsx` (860 linhas) e 157 arquivos em
  `client/src/areas/` (98 `.tsx`, 59 `.ts`), estilos em
  `client/src/theme.css` e `client/src/estilos/` (minimalista),
  servidor com 5 ações tipadas (`getSimulationState`,
  `saveSimulationState`, `resetSimulationState`,
  `generateGoalPlan`, `assistantChat`) em `server/src/areas/`,
  contratos em `conexao-futura.ts` e, a partir desta leva,
  adaptador desativado em `lakebase-adaptador.ts`.
- **Banco desenhado:** SQL PostgreSQL em `banco-de-dados/` —
  arquivo único e módulos 01–13 com o mesmo conteúdo executável,
  65 tabelas, 2 views (`perfil_publico`, `ranking_mes`), 90
  índices e 6 funções de escrita atômica. Nenhum SQL foi executado.
- **Pacotes declarados** (`package.json`): React 19.2.5, TanStack
  Query 5.100.10, Drizzle ORM 0.45.2, Zod 4.4.3, Recharts 2.15.3,
  lucide-react, Tailwind CSS 4.1.13, TypeScript 5.6.3, Bun 1.3.10.
  Nenhuma dependência instalada ou atualizada nesta leva.
  Dependência futura declarada e não instalada: driver `pg`.
- **TypeScript:** `strict`, `noImplicitAny`, `noUnusedLocals`,
  `noUnusedParameters`, `noUncheckedIndexedAccess`,
  `verbatimModuleSyntax` e `forceConsistentCasingInFileNames`
  ligados em `tsconfig.base.json`.
- **Acessível para leitura:** código-fonte do cliente e do
  servidor, SQL, documentos da raiz e de `docs/`, testes
  existentes (preservados, não executados), capturas já existentes
  em `docs/imagens/`. **Fora do escopo:** banco conectado,
  repositório remoto, contas externas, aparelho físico e qualquer
  execução — ausência intencional desta etapa, não defeito.
- **Gerados/excluídos:** `client/dist-cvm/`, `.space-build/`,
  `audits/`, `node_modules/`, `app.db` e capturas locais são saída
  gerada ou dado da simulação e ficam fora do ZIP; `.env` real,
  segredos, dumps e caches também, pelo `.gitignore`.
- **Arquitetura antiga localizada:** seções históricas deste
  documento e de `docs/ALTERACOES.md` ainda falam em variante
  pendente e SQL em sintaxe analítica. Impacto: nenhum no código,
  porque o cabeçalho de atualização e a seção do Lakebase mandam;
  ajuste feito nesta leva foi registrar a supersessão de forma
  explícita no parecer final, sem apagar o histórico. Migrações da
  simulação (`drizzle/0001`, `0002`) preservadas.

### 2. Módulos e ações (matriz)

Matriz completa em `docs/MATRIZ.csv`: 41 linhas de ação, IDs
estáveis FL-001 a FL-032, com perfil, tela, arquivo e função,
serviço, origem/destino dos dados, regra esperada, implementação
encontrada, dados atuais, integração futura e pendência. Nesta
leva entraram primeiro acesso/login/recuperação (FL-023),
assinatura e pagamento (FL-024), afiliados (FL-025),
personalização e combinado do check-in (FL-026), notificações
(FL-027), mensagens/moderação (FL-028), ranking/selos (FL-029),
busca/etiquetas (FL-030), exportar/excluir conta (FL-031) e
administração futura (FL-032); FL-002 e FL-005 foram corrigidos
para as decisões vigentes (combinado padrão 2, mínimo 1, máximo
livre, aviso a partir de 3; baú com escolha entre cinco módulos).
Classificação separada por ação está nas colunas da matriz:
implementado na simulação, parcial (prévia rotulada), ausente com
contrato ou simulado de propósito; dados atuais são estado único,
arquivo da pessoa ou exemplo semeado; integração futura é
adaptador implementado e desativado, só contrato, implementação
pendente ou não aplicável. Nenhuma ação relevante ficou sem
classificação; código sem caminho de uso aparente segue registrado
nas levas anteriores (exports pré-existentes) e não foi removido
nesta leva estática, por poder ser uso dinâmico ou contrato.

### 3. TypeScript e integridade (leitura)

- Nenhum `TODO`/`FIXME`, `any`, `console.`, `ts-ignore`,
  `dangerouslySetInnerHTML`, `eval`, link externo ou encurtado,
  botão com handler vazio de efeito ou função vazia escondendo
  comportamento foi encontrado nos fontes próprios. `window.scrollTo`
  só existe na função única de rolagem; `localStorage` só guarda
  cópia de segurança do estado na abertura, sem sobrescrever.
- 23 supressões `eslint-disable-next-line react-hooks/exhaustive-deps`
  continuam registradas (AUD-009): revisar uma a uma exige leva com
  teste, fora dos limites desta etapa. Classificação: P3, proposto.
- Dinheiro no SQL é centavos inteiros; no cliente, finanças usam
  número de centavos pela régua da área. Datas de dia são texto
  `YYYY-MM-DD` no fuso da pessoa nas regras e `DATE` no SQL;
  instante é `TIMESTAMPTZ`. O adaptador valida dia, mês, centavos
  inteiros e chaves obrigatórias antes de gravar.
- Promessas e efeitos foram lidos nos pontos de salvamento:
  conflito entre abas é devolvido e nunca sobrescrito em silêncio
  (`server/src/areas/simulacao.ts`); salvamento corrompido tem tela
  própria sem apagar por cima. Sem execução, respostas fora de
  ordem e limpeza de recursos ficam como leitura, não como fato
  observado.

### 4. Backend e separação da simulação

- Ponto de entrada: `server/src/actions.ts` montando 5 ações por
  área. Três são da simulação e somem no real; duas já são desenho
  de servidor (`generateGoalPlan`, `assistantChat`, com schema
  validado e só com dados enviados pelo cliente).
- Dependências exclusivas do Muse e alternativa portátil: tabela
  em `docs/ARQUITETURA.md` (estado único → tabelas por área;
  inferência → serviço de IA no servidor com limite de custo;
  pessoas/exemplos/relógio/cenários → usuários reais e relógio no
  fuso; prévia de conectar/assinar/notificar → OAuth, webhook e
  push; importação por arquivo já real fica e ganha OAuth).
- Contratos existentes são as 5 ações; contratos propostos de API
  por módulo estão na matriz, nas fichas passo a passo e na tabela
  de operações críticas, com permissão, parâmetros, erros, efeitos
  e tabelas. Hospedagem própria exigida no real: API, banco,
  arquivos, fila de moderação e agendamentos com deduplicação.

### 5. Lakebase: adaptador, modelagem, concorrência e índices

- **Adaptador implementado e desativado** (AUD2-020, alterado no
  código): `server/src/areas/lakebase-adaptador.ts` implementa os
  oito repositórios com contrato definido, consultas
  parametrizadas, mapeamento de resultado, erro controlado sem
  segredo, transação curta com ROLLBACK e devolução da conexão,
  pool reutilizável com limites/tempos configuráveis, TLS
  `verify-full` por padrão, esquema validado como identificador
  simples e driver `pg` carregado sob demanda só após ativação
  explícita. Importar o módulo não cria cliente nem lê ambiente.
  No modo simulado, a criação para com erro claro antes de carregar
  driver. Nunca sucesso fictício, nunca queda silenciosa para mock.
- **Correções inequívocas no SQL** (módulo e arquivo único sempre
  juntos, mesmo conteúdo executável):
  - AUD2-001 (P1, alterado): `free_unlocks` não aceitava
    `daily_focus`; o Foco do dia entrou no conjunto do baú do
    gratuito em 20/12/2026 e o CHECK ficou para trás. Comentários
    corrigidos de "ordem fixa" para escolha da pessoa.
  - AUD2-002 (P1, alterado): `definir_foco_do_dia` zerava
    `done/done_at` em qualquer conflito, então repetir a mesma
    escolha desmarcava um foco já cumprido. Agora só zera quando
    o item muda.
  - AUD2-003 (P2, alterado): `lancar_pontos` tratava só a
    unicidade da chave de idempotência; colisão na segunda
    unicidade (usuário, motivo, dia, origem) estouraria erro.
    Agora devolve o lançamento existente.
  - AUD2-004 (P2, alterado): leitura do check existente em
    `registrar_check_in` ganhou filtro de dono, defesa em
    profundidade além da conferência prévia.
- **Propostas que dependem de decisão** (P1, proposto, DDL em
  `docs/BANCO.md`): AUD2-010 `auth_identities` e tokens de
  recuperação (provedor de login pendente); AUD2-011
  `payment_events` como registro único do webhook (provedor de
  pagamento pendente); AUD2-012 comissão única por pagamento e
  nível, porque a unicidade atual por assinatura impede a comissão
  da renovação. Não entraram no SQL executável nesta leva porque a
  decisão comercial/provedor não existe e os testes preservados
  travam a contagem atual; entram como migração incremental quando
  a decisão fechar.
- **Atomicidade e duplicidade:** check + ponto + fechamento,
  evento de pagamento + assinatura + comissão e atividade
  importada + check/ponto são descritos como transação única nas
  fichas de `docs/FLUXOS.md`, com chave de negócio, estado pendente
  e ponto da mensagem final. Duplo toque, reenvio, dois aparelhos
  e webhook repetido são barrados por unicidade do banco e
  `ON CONFLICT`, não por "consultar e depois inserir". Bloqueio é
  pontual de linha; nenhum serviço externo dentro de transação.
- **Índices e custo:** tabela de operações críticas em
  `docs/BANCO.md` com filtro, transação, unicidade, índice e
  justificativa. Leituras do adaptador têm janela e teto; nenhum
  `SELECT *` de tabela inteira no caminho novo (retorno de linha
  gravada usa `RETURNING *` da própria linha). Cache, se um dia
  existir, mantém isolamento por usuário.

### 6. Segurança, privacidade e operação (leitura defensiva)

- Limites de confiança: cliente nunca é autoridade sobre dono,
  ponto, comissão ou assinatura; servidor confere sessão e dono em
  cada operação; perfil público só pela view, sem finanças, metas
  nem hábitos. O que hoje depende só da interface (modo Completo,
  áreas bloqueadas) é prévia da simulação e está rotulado; no real,
  a liberação vem da assinatura confirmada no servidor.
- Varredura de padrões de segredo nos fontes e documentos: nenhum
  segredo encontrado; `.env.example` só tem nomes e valores seguros
  do modo simulado; `.gitignore` exclui ambiente real, banco da
  simulação, builds e capturas. Nenhum valor foi reproduzido.
- Dependências declaradas conferidas por leitura do
  `package.json`; lockfile existente preservado, sem atualização
  automática. Lockfile do driver futuro fica pendente da instalação
  no servidor real.
- LGPD: coleta, finalidade, retenção, exclusão, exportação e
  compartilhamento mapeados em FL-031 e nos contratos; política e
  prazos continuam pendentes de revisão jurídica (AUD2-013, P1,
  pendente de decisão). Nenhuma certificação jurídica é emitida.
- Operação recomendada registrada em `docs/CONEXAO_FUTURA.md`:
  configuração por ambiente, segredos fora do cliente, log sem
  dado sensível, monitoramento, trilha de ação crítica, backup e
  restauração no ambiente real. Nada disso está configurado hoje,
  porque não há ambiente real nesta etapa.

### 7. Experiência de uso e responsividade (pelo código)

- Tarefas principais reconstruídas das rotas e textos: Hoje (Dia
  de hoje × Painel), Juntos, Praça, Ferramentas e Eu, com "+" central
  e Eu na bolinha do topo; área bloqueada no Simples aparece
  visível com cadeado e prévia, sem beco sem saída; voltar repõe
  posição e clicar não rola a tela. Decisões de navegação aprovadas
  foram preservadas; nenhuma mudança visual nesta leva.
- Formulários e estados: lista de opções termina em "adicionar uma
  nova"; carregamento, erro, salvamento corrompido e conflito têm
  tela/saída própria; sessão expirada e indisponibilidade são
  estados do aplicativo real, descritos nas fichas FL-023/FL-001.
- Estilos lidos: escala única de fonte, alvo de toque de 44px,
  foco de teclado visível, `prefers-reduced-motion`, modo claro e
  escuro, minimalista como layout sobre a mesma informação
  nascendo desligado. Contraste e toque não foram remedidos em
  aparelho nesta revisão; limites da análise por leitura estão
  declarados. Gargalos visíveis no código: estado único carrega as
  áreas juntas (carregamento sob demanda já adia aba não aberta) e
  foto dentro do estado, limite conhecido do protótipo.

### 8. Achados priorizados desta leva

| ID | Prioridade | Módulo/fluxo | Evidência | Classificação |
|---|---|---|---|---|
| AUD2-001 | P1 | Baús do gratuito (FL-005) | CHECK de `free_unlocks` sem `daily_focus` × `areas/acesso.ts` com cinco módulos | Alterado no código (SQL) |
| AUD2-002 | P1 | Foco do dia (FL-019) | `definir_foco_do_dia` zerava `done` em qualquer conflito | Alterado no código (SQL) |
| AUD2-003 | P2 | Pontos (FL-001) | Segunda unicidade de `point_entries` sem tratamento em `lancar_pontos` | Alterado no código (SQL) |
| AUD2-004 | P2 | Check-in (FL-001) | Leitura do check existente sem filtro de dono | Alterado no código (SQL) |
| AUD2-010 | P1 | Login (FL-023) | `users` sem identidade de autenticação; provedor não escolhido | Proposto / pendente de decisão |
| AUD2-011 | P1 | Pagamento (FL-024) | Sem registro único de evento de webhook; provedor não escolhido | Proposto / pendente de decisão |
| AUD2-012 | P1 | Afiliados (FL-025) | Unicidade por assinatura impede comissão de renovação | Proposto / pendente de decisão |
| AUD2-013 | P1 | Privacidade (FL-031) | Política LGPD, retenção e prazos sem revisão jurídica | Pendente de decisão |
| AUD2-014 | P2 | Administração (FL-032) | Sem tela/perfil administrativo desenhado | Pendente de decisão |
| AUD2-020 | P1 | Conexão futura (FL-022) | Só contrato existia; adaptador concreto faltava | Alterado no código (desativado) |
| AUD-009 | P3 | Efeitos React | 23 supressões de dependência sem motivo ao lado | Proposto, leva com teste |

Nenhum P0 foi encontrado por leitura: nenhuma exposição grave de
segredo e nenhum caminho de perda de dados do usuário real, porque
não há usuário real nem banco conectado nesta etapa. Segunda
leitura dos arquivos alterados e referências foi feita de forma
documental: nomes de variáveis, imports, tipos, tabelas, colunas e
documentos cruzados; instruções antigas de banco pendente ficaram
só como histórico marcado.

### 9. Entregas desta leva

- `docs/FLUXOS.md` com índice por módulo/perfil, mapa de navegação,
  diagramas Mermaid, fichas FL-001 a FL-032 e fichas passo a passo
  das gravações críticas (check/ponto/fechamento, pagamento e
  comissão, Strava, login e isolamento).
- `docs/GUIA_VISUAL.pdf` regenerado sem abrir o aplicativo, a
  partir das capturas já existentes e de esquemas estáticos
  identificados como representação ilustrativa; fonte editável em
  `docs/GUIA_VISUAL-fonte.md` e imagens em `docs/imagens/`.
- ZIP versionado do pacote completo com manifesto SHA-256, sem
  segredo, sem banco da simulação, sem build e sem captura local;
  nada conectado ao GitHub e nada enviado a ninguém. O envio é
  decisão do Maurício.
- `README.md` na raiz, `docs/ARQUITETURA.md`, `docs/BANCO.md`,
  `docs/CONEXAO_FUTURA.md`, `docs/MATRIZ.csv` e
  `docs/ALTERACOES.md` atualizados na mesma leva.

### 10. Parecer final

1. **Cobertura:** 157 arquivos de áreas do cliente, 5 ações de
   servidor, contratos e adaptador desativado, 65 tabelas, 2 views,
   90 índices, 6 funções transacionais, 41 ações na matriz e 32
   fluxos numerados. Fora do escopo: execução, banco real, contas
   externas, GitHub e aparelho físico, por limite expresso do
   prompt.
2. **Maior impacto:** para o usuário, nada muda na tela nesta leva;
   para o desenvolvedor, o adaptador concreto e as quatro correções
   de SQL removem armadilhas reais de duplicidade e de regra
   divergente. Pendentes de maior impacto são login, pagamento,
   comissão por renovação e LGPD, todos dependentes de decisão.
3. **Lote/camadas/autorização só no cliente:** nenhum fluxo
   interativo desenhado depende de processamento em lote, tabela
   intermediária ou fila global. Autorização só no cliente existe
   apenas como prévia rotulada da simulação (modo e bloqueios) e o
   caminho real está contratado no servidor. Consultas repetidas
   evitáveis foram tratadas com janela, teto e índice por operação.
4. **Proteções:** gravação parcial é barrada por transação curta;
   duplicidade de ponto, check, foco, baú, notificação, parabéns,
   importação e evento de pagamento é barrada por unicidade do
   banco e chave de idempotência; acesso entre contas é barrado
   por filtro de dono e view pública restrita. Qualificação:
   evidência de código e SQL lidos; pagamento/comissão/login são
   proposta enquanto o provedor não for escolhido.
5. **Onde termina a simulação:** no estado único e no inventário
   de simulação; a futura conexão está preparada em
   `conexao-futura.ts`, `lakebase-adaptador.ts`, `.env.example`,
   SQL por módulos e `docs/CONEXAO_FUTURA.md`, tudo desativado.
   Separados: configuração de ambiente (variáveis nomeadas),
   código pendente (API por módulo, login, webhook, push),
   decisões de negócio (provedores, preços, percentuais, LGPD) e
   dependências exclusivas do Muse (tabela em
   `docs/ARQUITETURA.md`).
6. **Organização para o desenvolvedor:** código, SQL, documentos,
   PDF e ZIP versionado estão organizados para revisão. Pendências
   em ordem: provedor de login e `auth_identities`; provedor de
   pagamento, `payment_events` e comissão por pagamento; política
   LGPD; instalar driver e ligar API por módulo no ambiente real;
   push/moderação/administração; revisão das supressões de efeito
   em leva com teste. Entrega para revisão não é aprovação para
   produção.

Revisão estática do código. Nenhum teste foi realizado. Nenhuma
conexão foi iniciada. O acesso real ao Lakebase ficou reservado
para uma etapa futura.
