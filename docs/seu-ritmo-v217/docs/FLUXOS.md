# Seu Ritmo — fluxos com IDs estáveis

Índice da auditoria estática, atualizado em 21/12/2026 na auditoria completa do prompt integral (Lakebase/Postgres transacional, sem lote e sem camadas). Cada fluxo
tem um ID estável (`FL-001` em diante), usado também em
`docs/MATRIZ.csv`, em `docs/AUDITORIA.md` e no PDF visual. O caminho
detalhado passo a passo (gatilho → confere → grava → mostra, com
caminhos alternativos, voltar, cancelar e repetir) está em
`FLUXOS.md` na raiz do projeto, na seção indicada em cada ficha;
aqui fica o mapa, os diagramas e a ficha resumida de cada fluxo, para
não duplicar o documento detalhado nem deixar os dois divergirem.

Legenda de cada ficha: **perfil** (Simples, Completo ou os dois),
**entrada** (onde a pessoa toca), **dados hoje** (estado único da
simulação, salvo pelas ações do servidor), **operação futura** (API
por módulo sobre as tabelas indicadas, com o usuário autenticado
conferido no servidor) e **simulação** (o que sai no aplicativo
real). Revisão por leitura: nenhum fluxo foi executado nesta revisão.

## Mapa de navegação

```mermaid
flowchart TD
  Hoje["Hoje<br/>Dia de hoje × Painel interativo"]
  Juntos["Juntos<br/>Vitórias, Desafios, Jogos"]
  Praca["Praça<br/>Comunidades e Marketplace"]
  Ferramentas["Ferramentas<br/>Tarefas, Finanças, Quadros, Atividades,<br/>Foco, Revisão, Vida em Semanas"]
  Eu["Eu (bolinha do topo)<br/>Perfil, Geral, Conquistas, Personalização"]
  Mais["+ central<br/>criar hábito, tarefa, meta, lançamento..."]
  Hoje --- Juntos --- Praca --- Ferramentas
  Hoje --> Eu
  Hoje --> Mais
  Ferramentas --> Eu
```

No Simples, área só paga aparece visível bloqueada e tocar abre a
prévia interativa da área, sem liberar uso e sem gravar; fechar volta
ao mesmo lugar, sem rolar. No Completo, tudo abre direto. Alternar de
modo nunca apaga progresso.

## Decisão central: marcar, fechar o dia e pontuar sem duplicar

```mermaid
flowchart TD
  Toque["Pessoa marca hábito, tarefa ou foco"] --> JaFeito{"Já feito hoje?"}
  JaFeito -->|"sim, tocar de novo"| Desmarca["Desmarca o item;<br/>ponto já creditado não volta nem repete"]
  JaFeito -->|"não"| Grava["Grava o fato na área dona"]
  Grava --> Ponto["Ponto uma vez só, com chave de<br/>idempotência do fato gerador"]
  Ponto --> Combinado{"Fechou o combinado do dia?"}
  Combinado -->|"sim"| Fecha["Fecha o dia: chama, corrente,<br/>missão e celebração uma vez por dia"]
  Combinado -->|"não"| Mostra["Atualiza tracinhos e listas"]
  Fecha --> Mostra
```

## Fichas

### FL-001 — Marcar um hábito como feito

- Perfil: os dois modos. Entrada: Hoje, Hábitos, painel de
  cumprimento da semana ou atividade ligada. Detalhado: `FLUXOS.md`
  seção 1. Arquivos: `areas/metas-habitos.tsx`,
  `areas/habitos-calendario.tsx`, crédito em `areas/recompensas.ts`,
  régua em `areas/moedas.tsx`.
- Dados hoje: estado único. Operação futura: `habits` + `check_ins`
  (um por hábito/dia) + `point_entries` com chave de idempotência.
  Repetir o toque desmarca; remarcar não pontua de novo.

### FL-002 — Fechar o dia e a chama

- Perfil: os dois. Entrada: automático ao alcançar o combinado
  (padrão 2, mínimo 1, máximo quantos a pessoa quiser; a partir de 3 a tela avisa que começa a ficar muito hábito). Detalhado: seção 2.
  Arquivos: `areas/gamificacao.tsx`, `areas/chama-explicacao.tsx`.
- Operação futura: `check_ins`, `streaks`, `point_entries`,
  `missions_progress`. Simulação: elogio de pessoa fictícia pelo dia
  fechado; no real, elogio vem de gente.

### FL-003 — Virada do dia e da semana

- Perfil: os dois. Detalhado: seção 3. Operação futura: relógio no
  fuso da pessoa, cota de congelamento, passe e recorrentes por
  janela. Simulação: botões de avançar dia/semana, fora do real.

### FL-004 — Congelamento da corrente

- Perfil: os dois. Entrada: pergunta na manhã seguinte ao dia que
  escapou; nada é gasto sozinho. Detalhado: seção 4. Arquivos:
  `areas/congelamentos.tsx`. Operação futura: `streak_freezes` (cota
  do mês primeiro, depois o guardado) e `freeze_transfers` com chave
  de idempotência quando o envio entre amigos existir.

### FL-005 — Planta sobe de nível e o baú do gratuito

- Perfil: Simples (liberação progressiva) e Completo. Detalhado:
  seção 5. Arquivos: `areas/acesso.ts`, `areas/evolucao.tsx`.
  Operação futura: `free_unlocks` com escolha da pessoa entre área de baús, Foco do dia, Atividades, Revisão do dia e Sua Vida em Semanas (cinco baús, de Broto a Árvore jovem; o que sobrar fica para os próximos); `chests` com chave do marco.

### FL-006 — Baú surpresa de domingo

- Perfil: Simples. Detalhado: seção 6. Operação futura: `chests` +
  janela de pontos em dobro em `free_unlocks`, uma vez só.

### FL-007 — Baú de recompensa (Completo)

- Perfil: Completo. Detalhado: seção 7. Operação futura: `chests`
  com retrato da recompensa guardado mesmo se a semana desfizer.

### FL-008 — Concluir tarefa e cartão de quadro

- Perfil: os dois, com Quadros no Completo. Entrada: Tarefas, matriz
  ou quadro; concluir num lugar move nos outros, reabrir idem.
  Detalhado: seção 8. Arquivos: `areas/quadros-regras.tsx`,
  `areas/tarefas-concluidas.tsx`. Operação futura: `cards` como fonte
  única, prazo fatal nunca antes do realizar.

### FL-009 — Registrar atividade

- Perfil: os dois, com liberação progressiva no Simples. Detalhado:
  seção 9. Arquivos: `areas/atividades.tsx`,
  `areas/atividades-regras.ts`, `areas/conectores.ts`. Operação
  futura: `activities` com referência externa única por usuário e
  origem; Strava por OAuth/webhook, manual já funciona.

### FL-010 — Foco rápido (Pomodoro)

- Perfil: os dois. Entrada: Ferramentas → Foco rápido; aviso de Foco
  total antes do ciclo, vínculo com tarefa/hábito/Foco do dia
  opcional e perguntado, nunca obrigatório. Detalhado: seção 10.
  Arquivos: `areas/foco.ts`, `areas/ferramentas-foco.tsx`,
  `areas/foco-total.ts`. Operação futura: `focus_sessions`; só vira
  sessão quando zera, parar antes não grava; Não Perturbe do
  aparelho é ponto de conexão, a simulação não controla o celular.

### FL-011 — Meta maior e passo de meta

- Perfil: os dois. Entrada: Metas (21/90/365 dias) e formulário com
  plano prático. Detalhado: seção 11. Arquivos:
  `areas/metas-formulario.tsx`, `areas/metas-regras.ts`, servidor
  `server/src/areas/metas.ts`. Operação futura: `goals`,
  `goal_steps`, `goal_habits`; meta diária vira ritual, sem faixas de
  dias.

### FL-012 — Revisão do dia

- Perfil: os dois, com liberação progressiva no Simples. Entrada:
  Ferramentas → Revisão; frase com autor no topo ligada ao dia
  anterior; campos opcionais na ordem vale repetir, não repetir, o
  que devo fazer para amanhã, anotações gerais. Detalhado: seções 12
  e 18.2. Arquivos: `areas/diario-revisao.tsx`,
  `areas/revisao-regras.ts`, `areas/frase-revisao.ts`. Operação
  futura: `daily_reviews` uma por dia; lembrete programável (padrão
  19h30) vira push do servidor, só se a revisão do dia não existir.

### FL-013 — Incentivar e elogiar (Juntos)

- Perfil: os dois. Entrada: Vitórias do Juntos, parabéns de um toque,
  comentar depois continua disponível, compartilhar só editando
  antes, nunca direto. Detalhado: seção 13. Arquivos:
  `areas/juntos.tsx`, `areas/juntos-pessoas.tsx`. Operação futura:
  `posts`, `cheers`, `compliments`, `point_entries`. Simulação:
  pessoas fictícias respondem uma vez e com contexto; no real, gente
  de verdade pelo servidor.

### FL-014 — Desafios, jogos, comunidades e Marketplace

- Perfil: Completo, com prévia interativa no Simples. Detalhado:
  seção 14. Arquivos: `areas/desafios.tsx`, `areas/jogos.tsx`,
  `areas/comunidades.tsx`, `areas/marketplace.tsx`. Operação futura:
  tabelas dos módulos 08 e 09 do SQL; anúncio de exemplo leva selo e
  some no real; tópico de comunidade nunca divulga Marketplace.

### FL-015 — Finanças

- Perfil: Completo, com prévia no Simples. Entrada: Ferramentas →
  Finanças; lançamento manual, por voz, recorrente ou importado, sem
  duplicar na importação. Detalhado: seção 15. Arquivos:
  `areas/financas-regras.ts`, `areas/conectores.ts`. Operação futura:
  `finance_entries` em centavos inteiros, sempre privado, nunca no
  perfil público nem na retrospectiva compartilhável.

### FL-016 — Modos Simples e Completo

- Perfil: os dois. Entrada: botão de alternância no topo e prévia
  interativa das bloqueadas. Detalhado: seção 16. Arquivos:
  `areas/acesso.ts`, `areas/previa-bloqueada.tsx`. Operação futura:
  assinatura confirmada no servidor por webhook de pagamento; o
  cliente nunca liga o Completo sozinho.

### FL-017 — Saiba mais de cada área

- Perfil: os dois. Entrada: botão Saiba mais no topo de cada área,
  com abinhas Explicação detalhada e Como usar. Detalhado: seção 17.
  Arquivos: `areas/tutoriais.tsx`, `areas/compartilhado.tsx`.

### FL-018 — Assistente e voz

- Perfil: os dois. Entrada: Ferramentas → Assistente e comandos de
  voz. Detalhado: seção 18. Arquivos: `areas/assistente-logica.ts`,
  `areas/assistente-conversa.tsx`, `areas/voz.tsx`, servidor
  `server/src/areas/assistente.ts`. Operação futura: serviço no
  servidor lendo agregados do usuário, intenções tipadas cobrar,
  lançar e resumir, lançando pela área dona e nunca afirmando que
  executou o que não executou.

### FL-019 — Foco do dia

- Perfil: os dois, grátis. Entrada: linha fina abaixo do card
  principal da Hoje e Ferramentas → Foco do dia; uma coisa importante
  ligada a tarefa ou hábito pendente que já existe, meta não entra,
  não obrigatório todo dia, seleção pelo card e nunca na lista
  simples, check à direita no tamanho do check dos hábitos.
  Detalhado: seção 18.1. Arquivos: `areas/foco-do-dia.tsx`,
  `areas/foco-do-dia-regras.ts`. Operação futura: `daily_focuses` uma
  linha por dia; cobrança no horário combinado só se ainda pendente;
  cumprido oferece compartilhar no Juntos editando antes, pendente
  pergunta se mantém para amanhã na Revisão.

### FL-020 — Backup, estado antigo e cenários de teste

- Perfil: os dois. Entrada: Eu → Geral → Minha conta. Detalhado:
  seção 19. Arquivos: `areas/eu-conta-backup.tsx`,
  `areas/simulacao-estado.ts`, `areas/simulacao-cenarios.tsx`.
  Operação futura: exportação dos dados da pessoa e exclusão de conta
  de verdade; cenários de teste somem no real, testes de regra ficam.

### FL-021 — Painéis, menu de baixo, fonte e rolagem

- Perfil: os dois, Painel interativo no Completo. Detalhado: seção
  20. Arquivos: `areas/hoje.tsx`, `areas/paineis-detalhados.tsx`,
  `areas/rolagem.ts`, `client/src/theme.css`. Clicar dentro da mesma
  tela não sobe ao topo; aba nova abre do topo; voltar repõe a
  posição.

### FL-022 — Conexão futura com o banco (preparada e desativada)

- Perfil: desenvolvedor, fora da tela da pessoa. Entrada: nenhum
  botão; é o ponto de encaixe do servidor. Arquivos:
  `server/src/areas/conexao-futura.ts`,
  `server/src/areas/lakebase-adaptador.ts` (adaptador concreto
  implementado e desativado), `.env.example`,
  `docs/CONEXAO_FUTURA.md`. Hoje: modo simulado explícito, nenhum
  cliente criado, nenhuma conexão aberta, nenhuma ação importa o
  adaptador. Banco já decidido em 21/12/2026: Lakebase/Postgres
  transacional, sem Delta, sem lote e sem camadas. Futuro: instalar
  o driver declarado, ativar no servidor real e trocar o estado
  único pelas tabelas por área, domínio a domínio, gravando direto
  linha por linha, sem cair em dado simulado fingindo ser banco.

### FL-023 — Primeiro acesso, cadastro, login e recuperação

- Perfil: novo usuário. Entrada futura: abertura do aplicativo
  real. Hoje a simulação entra direto, sem conta. Arquivos:
  `areas/eu-conta-backup.tsx`, `areas/conexoes.ts`.
- Operação futura: identidade conferida no servidor, sessão ligada
  ao `users.id`, cada leitura e escrita filtrada pelo dono.
  Identificador enviado pela tela nunca é prova de identidade.
  Recuperação com token de validade curta, uso único e só o
  resumo (hash) guardado. Provedor de login é decisão pendente
  (AUD2-010); tabela proposta em `docs/BANCO.md`.

### FL-024 — Assinatura do Completo e pagamento

- Perfil: Simples assinando, Completo gerenciando. Hoje é prévia
  rotulada, sem cobrança. Arquivos: `areas/acesso.ts`,
  `areas/conexoes.ts`.
- Operação futura: checkout no provedor, confirmação por evento
  autenticado (assinatura do webhook conferida no servidor),
  registro único do evento, assinatura atualizada na mesma
  transação e só então o Completo libera. Retorno visual do
  checkout, sozinho, nunca libera. Cancelamento e estorno mudam o
  estado sem apagar histórico; estorno reverte a comissão ligada.
  Provedor, preços e prazos são decisão pendente (AUD2-011).

### FL-025 — Afiliados: indicação, venda e comissão

- Perfil: Completo. Hoje é prévia. Arquivos: `areas/conexoes.ts`,
  `banco-de-dados/11-afiliados.sql`.
- Operação futura: código único do afiliado, vínculo de quem
  indicou, comissão calculada no servidor a partir do pagamento
  confirmado, uma por pagamento e nível, com reversão preservando
  o histórico. Percentuais registrados no SQL são sugestão a
  ajustar com o sócio, não regra fechada. A unicidade atual por
  assinatura não cobre renovação: ver AUD2-012 em `docs/BANCO.md`.

### FL-026 — Personalização e combinado do check-in

- Perfil: os dois. Entrada: Eu → Personalização e Eu → Perfil.
  Arquivos: `areas/eu-personalizacao.tsx`,
  `areas/minimalista-estado.ts`, `areas/estado.ts`.
- Regras: nasce no modo normal e a pessoa escolhe o minimalista
  depois ("Quer menos distração?" em laranja no fim da Hoje);
  claro/escuro, texto maior e competição são grátis nos dois
  modos; combinado do check-in padrão 2, mínimo 1, máximo quantos
  quiser, com aviso a partir de 3. Operação futura:
  `user_settings`, com `salvar_preferencias_de_tela` já no
  adaptador desativado.

### FL-027 — Notificações, lembretes e cobrança

- Perfil: os dois. Entrada: notificação no topo; tocar abre direto
  a área certa. Arquivos: `areas/app-assistente-avisos.ts`,
  `areas/app-avisos.ts`.
- Operação futura: `notifications` com chave de deduplicação
  (tipo + dia + alvo), lembrete da Revisão no horário programado
  (padrão 19h30) só se a revisão do dia não existir, cobrança do
  Foco do dia só se ainda pendente. Push com aplicativo fechado é
  ponto de conexão; texto sem dado sensível na tela bloqueada.

### FL-028 — Mensagens, bloqueio e denúncia

- Perfil: Completo. Arquivos: `areas/mensagens.tsx`,
  `areas/seguranca.tsx`. Hoje, pessoas fictícias da simulação.
- Operação futura: `messages`, `blocks` e `reports`; denúncia fora
  do alcance de usuário comum, bloqueio corta contato nos dois
  sentidos. Fila de moderação humana é operação a definir.

### FL-029 — Ranking, selos e competição desligável

- Perfil: Completo; desligar vale nos dois. Arquivos:
  `areas/ranking.tsx`, `areas/selos.tsx`.
- Operação futura: soma de pontos de ação por janela calculada no
  servidor no fuso da pessoa (nunca `CURRENT_DATE` cru), só conta
  ativa e quem não desativou o ranking. Desligar some com a
  posição, sem apagar pontos.

### FL-030 — Busca, etiquetas e categorias

- Perfil: os dois, com etiqueta como personalização paga.
  Arquivos: `areas/busca.tsx`, `areas/etiquetas.tsx`,
  `areas/categorias.tsx`. Lista de opções sempre termina em
  "adicionar uma nova" e a opção incluída entra para uso futuro.
  Operação futura: `labels` e `label_assignments`, privados.

### FL-031 — Exportar dados e excluir conta

- Perfil: os dois. Entrada: Eu → Geral → Minha conta. Arquivo:
  `areas/eu-conta-backup.tsx`. Exportar backup já funciona por
  arquivo; arquivo inválido não altera nada.
- Operação futura: exportação completa dos dados da pessoa e
  exclusão que apaga ou anonimiza tudo, inclusive arquivos, numa
  transação na ordem de dependência; denúncia e bloqueio
  sobrevivem anonimizados pelo prazo da política de privacidade
  (AUD2-013, revisão LGPD pendente).

### FL-032 — Administração (futuro)

- Perfil: administrador, fora da tela da pessoa. Hoje não existe
  tela administrativa. Operação futura: perfil separado, trilha de
  ações críticas e nenhum acesso a finanças, metas ou hábitos da
  pessoa. Escopo é decisão pendente (AUD2-014).

## Fichas passo a passo das gravações críticas

Leitura do código e do SQL, sem executar fluxo nenhum. "Hoje" é a
simulação; "futuro" é a operação no backend sobre o Lakebase.

### FL-001/FL-002 — Marcar hábito, pontuar e fechar o dia

| Passo | Ação ou evento | Resposta da interface | Arquivo e função | Regra | Dados hoje | Operação futura | Desvio |
|---|---|---|---|---|---|---|---|
| 1 | Pessoa toca o check do hábito | Check muda na hora (otimista) | `areas/hoje-bloco-habitos.tsx`, `areas/metas-habitos.tsx` | Só hábito pendente do dia | Estado único | `registrar_check_in` confere dono e grava uma linha | Já feito: tocar desmarca, sem ponto novo |
| 2 | Fato registrado | Tracinhos e listas atualizam | `areas/recompensas.ts`, `areas/moedas.tsx` | Ponto uma vez por fato, com teto diário | Estado único | `lancar_pontos` com chave motivo+dia+origem, na mesma transação do check | Repetir a chamada devolve o lançamento existente |
| 3 | Combinado alcançado | Chama, celebração e missão | `areas/gamificacao.tsx` | Padrão 2, mínimo 1; fechar uma vez por dia | Estado único | `streaks` + ponto de fechamento com chave do dia, mesma transação | Erro no servidor: desfaz tudo e a tela reconcilia o check |
| 4 | Pessoa volta ou cancela | Nada pendente fica | `areas/rolagem.ts` | Voltar repõe posição, sem rolar | Memória da tela | Nenhuma escrita | Perder conexão antes da confirmação: mensagem de tentar de novo, sem sucesso fingido |

Transação: check + ponto + fechamento começam e terminam juntos
(`withTransaction` no adaptador). A mensagem final só aparece
depois da confirmação do servidor; o toque otimista prevê
reconciliação em caso de erro.

### FL-024/FL-025 — Pagamento confirmado e comissão, sem duplicar

| Passo | Ação ou evento | Resposta | Arquivo e função | Regra | Dados hoje | Operação futura | Desvio |
|---|---|---|---|---|---|---|---|
| 1 | Pessoa assina no checkout | Tela de espera da confirmação | `areas/conexoes.ts` (contrato) | Retorno visual não libera | Prévia rotulada | Pedido criado com chave de idempotência do provedor | Repetir o pedido não gera outra cobrança |
| 2 | Provedor avisa o servidor | Nenhuma tela ainda | Webhook futuro no servidor | Assinatura do evento conferida antes de qualquer gravação | Nenhum | Evento gravado uma vez por (provedor, id do evento) | Evento repetido: devolve o registro existente e para |
| 3 | Evento válido e novo | Completo libera | `subscriptions` + `user_settings.app_mode` | Só evento confirmado muda o plano | Estado único | Mesma transação: evento, assinatura e modo | Falha local depois da cobrança: reconciliação pelo evento gravado, nunca nova cobrança |
| 4 | Comissão dos níveis | Afiliado vê pendente | `affiliate_commissions` | Uma por pagamento confirmado e nível, calculada no servidor | Prévia | Mesma transação do passo 3, ou transação própria ligada ao evento | Segunda notificação da mesma quitação: unicidade barra a segunda comissão |
| 5 | Estorno ou cancelamento | Acesso e comissão revertem | Webhook futuro | Histórico preservado, estado muda | Nenhum | Comissão vira `reversed`, assinatura muda de estado | Evento fora de ordem: estado final é o do evento mais recente do provedor, conferido no servidor |

Uma transação no PostgreSQL não desfaz cobrança já feita pelo
provedor: se a confirmação externa chegou e a gravação local
falhou, o evento gravado é a fonte da reconciliação e o
reprocessamento é idempotente. Percentuais, prazos e provedor não
foram inventados: são decisão pendente (AUD2-011/AUD2-012).

### FL-009 — Importar atividade do Strava sem duplicar

| Passo | Ação ou evento | Resposta | Arquivo e função | Regra | Dados hoje | Operação futura | Desvio |
|---|---|---|---|---|---|---|---|
| 1 | Pessoa conecta a conta | Prévia rotulada hoje | `areas/conectores.ts`, `areas/conexoes.ts` | OAuth no servidor, token cifrado, somente leitura | Exemplo semeado | `integrations` com token cifrado e escopos | Revogar acesso marca desconectado e para a sincronização |
| 2 | Atividade nova chega | Entra no histórico | Webhook/sincronização futura | Treino só conta sincronizado e concluído | Estado único | `activities` com referência externa única por usuário e origem | Mesma atividade de novo: unicidade devolve a existente, sem apagar legítima parecida |
| 3 | Atividade ligada a hábito/meta | Check e progresso avançam | `areas/atividades-regras.ts` | Prêmio de prova maior que o manual | Estado único | Check + ponto na mesma transação, chaves próprias | Falha parcial desfaz o conjunto; reimportar não pontua de novo |

### FL-023 — Login e isolamento entre contas

| Passo | Ação ou evento | Resposta | Arquivo e função | Regra | Dados hoje | Operação futura | Desvio |
|---|---|---|---|---|---|---|---|
| 1 | Pessoa entra | Sessão aberta | Contrato em `areas/conexoes.ts` | Credencial conferida no servidor | Sem conta | Identidade ligada a `users.id` | Credencial errada: erro genérico, sem dizer se o e-mail existe |
| 2 | Tela pede dados | Só os dela aparecem | API por módulo futura | Toda consulta filtra pelo usuário da sessão | Estado único | `user_id` da sessão em cada leitura/escrita; filha sem `user_id` junta com a dona | Id de outra pessoa no pedido: não encontrado, sem vazar existência |
| 3 | Sessão expira ou sai | Volta para a entrada | Servidor futuro | Sair invalida no servidor | Nenhum | Token revogado/expirado recusado | Repetir escrita após expirar: nada grava, tela pede entrar de novo |
