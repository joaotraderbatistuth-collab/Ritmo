<!-- Gerado conferindo o código em 20/12/2026 (noite): cabeçalho,
     exportações, assinaturas e imports de cada arquivo. Ao criar,
     renomear ou mudar o contrato de um módulo, atualizar este mapa
     na mesma leva (regra em O-QUE-NAO-PODE-MUDAR.md). -->

# Seu Ritmo — mapa de módulos com contrato

Item 1 aprovado pelo Maurício em 20/12/2026 (noite): **cada arquivo
dizendo para que serve, o que recebe, o que devolve e com quem
conversa**, para quem for programar ler só o módulo dele, sem
precisar descer arquivo gigante perdendo o contexto do topo — que é
justamente o que o fatiamento em módulos veio evitar. Só
estrutura/documentação: nenhum arquivo de tela, visual ou
comportamento mudou para este mapa existir. Os módulos marcados
SIMULAÇÃO são ferramenta do protótipo: o modo "Simulação" não deve
ser refletida nem recriada a partir do arquivo de exportação.

São 164 arquivos de código (151 em
`client/src/areas/`, mais fundação do cliente, servidor, testes e o
script do pacote), mais `client/src/theme.css` e o SQL em
`banco-de-dados/`, no fim. O resumo de uma linha por área continua
em `client/src/areas/README.md`; aqui o contrato é arquivo por
arquivo, conferido no código (cabeçalho, exportações, assinaturas e
imports reais — não é descrição de memória).

## Como ler o contrato de cada arquivo

- **Serve para** — o que o arquivo é dono. Se a mudança não é
  disso, o arquivo não é o lugar dela.
- **Recebe** — a entrada tipada: props da tela, objeto de entrada
  da fábrica (`criar...({ ... })`, montado pelo `Sim` no
  `App.tsx`) ou parâmetros das funções exportadas. Tela nenhuma
  busca dado sozinha nem grava direto: recebe dado e callback por
  props.
- **Devolve** — o que quem importa pode usar: tela desenhada,
  objeto de ações, régua calculada, tipo ou constante. O que não
  está aqui é interno e pode mudar sem avisar ninguém.
- **Conversa com** — imports reais do projeto (quem ele chama) e
  quem importa ele (quem quebra se o contrato mudar). Pacote de
  fora (React, lucide etc.) fica de fora da lista.
- **Não pode** — só onde há trava específica do arquivo; as regras
  gerais que valem para todos estão em
  `O-QUE-NAO-PODE-MUDAR.md` e nas regras do corte do
  `areas/README.md` (sem ciclo de tela, tipo mora na área dona,
  régua separada de quem credita, estado antigo sempre abre).

Regra de manutenção deste mapa: arquivo novo, renomeado ou com
contrato mudado atualiza a entrada dele aqui **na mesma leva**,
junto de `areas/README.md`, `FLUXOS.md` e
`REGISTRO-de-alteracoes.md`. Mapa defasado é pior que mapa nenhum:
quem programa confia nele.

## Fundação do cliente

#### `client/src/api.ts` · 21 linhas · lógica

- **Serve para:** Cliente tipado das ações do servidor: o tipo vem direto de `server/src/actions.ts`, sem código gerado.
- **Recebe:** Chamadas `api.<ação>(argumentos)` das áreas.
- **Devolve:** `api` (proxy tipado que faz POST em `./actions`) e os tipos `ApiRequest`/`ApiResponse`.
- **Conversa com:** importa `server/actions.ts`; é importado por `App.tsx`, `app-acoes-assistente.ts`, `metas-formulario.tsx`.

#### `client/src/App.tsx` · 835 linhas · tela

- **Serve para:** Seu Ritmo — simulação simplificada. O App só liga estado e navegação: cada área mora em client/src/areas/ (mapa em areas/README.md, documento de entrega em ENTREGA-AO-SOCIO.md na raiz do projeto).
- **Recebe:** `App()`.
- **Devolve:** `App` (tela).
- **Conversa com:** importa `api.ts`, `acessibilidade.tsx`, `app-abas.tsx`, `app-acoes-assistente.ts`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-foco.ts`, `app-acoes-modo-menu.ts`, `app-acoes-rotina.ts`, `app-acoes-sociais.ts` e mais 25; é importado por `main.tsx`.
- **Não pode:** ganhar regra de área — o App só liga estado e navegação; área nova nasce em `areas/`.

#### `client/src/globals.d.ts` · 6 linhas · lógica

- **Serve para:** Declarações de tipo para importar arquivos de imagem no cliente.
- **Recebe:** Nada em tempo de execução.
- **Devolve:** Tipos ambientes para `*.jpg` e afins.
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/main.tsx` · 29 linhas · tela

- **Serve para:** Ponto de entrada do cliente: monta o React na página e liga o provedor de consultas do servidor.
- **Recebe:** Nada de outra área — lê o elemento raiz do `client/index.html`.
- **Devolve:** A árvore do aplicativo montada (`App`).
- **Conversa com:** importa `App.tsx`, `theme.css`; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

## Orquestração do App (módulos app-*)

#### `client/src/areas/app-abas.tsx` · 417 linhas · orquestração do App

- **Serve para:** Abas principais: Hoje, Juntos, Praça (Comunidades), Ferramentas e Eu, cada uma com suas ações ligadas ao estado único, mais o rodapé da simulação.
- **Recebe:** `AppAbas(AppAbasProps (95 campos, índice no arquivo dono))`.
- **Devolve:** `AppAbasProps` (tipo); `AppAbas` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `atividades-tipos.ts`, `carregamento-sob-demanda.tsx`, `compartilhado.tsx`, `estado.ts`, `foco.ts`, `habitos-formulario.tsx`, `habitos-tipos.tsx`, `hoje-catalogo.ts`, `hoje.tsx` e mais 4; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-assistente.ts` · 682 linhas · orquestração do App

- **Serve para:** Conversa do assistente pessoal: responder à pergunta dele clicando ou escrevendo, comando de ação executa aqui mesmo sem IA, pergunta sobre os dados responde com os dados, conversa livre com IA e lista de conversas salvas.
- **Recebe:** `criarAcoesAssistente(CriarAcoesAssistenteEntrada (29 campos, índice no arquivo dono))`.
- **Devolve:** `CriarAcoesAssistenteEntrada` (tipo); `criarAcoesAssistente` → objeto { openAssistantTarget, sendAssistantMessage, newAssistantConversation, selectAssistantConversation, deleteAssistantConversation }.
- **Conversa com:** importa `api.ts`, `assistente-logica.ts`, `assistente-tipos.ts`, `assistente.ts`, `estado.ts`, `foco-do-dia-regras.ts`, `foco.ts`, `formatacao.ts`, `metas-tipos.ts`, `moedas.tsx` e mais 3; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-atividades.ts` · 382 linhas · orquestração do App

- **Serve para:** Atividades ligadas ao resto: atividade de hoje marca hábito correspondente, avança meta e fecha cartão do quadro; prêmio de prova do Strava; sincronizar e conectar/desconectar o Strava.
- **Recebe:** `useAcoesAtividades(UseAcoesAtividadesEntrada { markHabitDone, stateRef, syncDayWithHabits, commit, openShareDraft, state, showSimNotice })`.
- **Devolve:** `UseAcoesAtividadesEntrada` (tipo); `useAcoesAtividades` → objeto { registerActivity, shareActivity, syncStravaNow, toggleStravaConnection }.
- **Conversa com:** importa `atividades-regras.ts`, `atividades-tipos.ts`, `desafios-regras.ts`, `estado.ts`, `habitos-tipos.tsx`, `moedas.tsx`, `navegacao-e-voz.ts`, `pessoas.tsx`, `quadros-regras.tsx`, `recompensas.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-compartilhar.ts` · 188 linhas · orquestração do App

- **Serve para:** Compartilhar vitória: publicar no Juntos marcando e pontuando, compartilhar hábito, passo do plano da meta virando rotina e cartão concluído virando conquista. Compartilhar nunca publica direto: passa pelo rascunho editável.
- **Recebe:** `criarAcoesCompartilhar(CriarAcoesCompartilharEntrada { stateRef, markHabitDone, syncDayWithHabits, scheduleWinCheer, showSimNotice, openShareDraft, addHabitFromHome, commit })`.
- **Devolve:** `CriarAcoesCompartilharEntrada` (tipo); `criarAcoesCompartilhar` → objeto { publishWin, shareHabitWin, addPlanStepToRoutine, shareCardWin }.
- **Conversa com:** importa `estado.ts`, `habitos-formulario.tsx`, `habitos-tipos.tsx`, `metas-tipos.ts`, `moedas.tsx`, `pessoas.tsx`, `quadros-regras.tsx`, `recompensas.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-foco.ts` · 384 linhas · orquestração do App

- **Serve para:** Destino de voz, baús do gratuito e Foco rápido: timer que conta em qualquer aba, foco total com aviso antes do ciclo, ciclo vinculado a tarefa/hábito/Foco do dia e a pergunta do fim do ciclo.
- **Recebe:** `useAcoesFoco(UseAcoesFocoEntrada (33 campos, índice no arquivo dono))`.
- **Devolve:** `UseAcoesFocoEntrada` (tipo); `useAcoesFoco` → objeto { goVoiceTarget, openFreeChest, openSurpriseChest, goReview, focusTimer, focusRemainingSec, focusMonth, focusToday, handleStartFocus, confirmFocusTotalPrompt, handlePauseFocus, handleResumeFocus, … (+3) }.
- **Conversa com:** importa `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `foco-total.ts`, `foco.ts`, `formatacao.ts`, `navegacao-e-voz.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-modo-menu.ts` · 308 linhas · orquestração do App

- **Serve para:** Alternar Simples/Completo sem apagar progresso, Conhecer o Completo a partir da prévia bloqueada pousando na área, fechar áreas pelo menu inferior e as ações do botão de adicionar escolhidas na Personalização.
- **Recebe:** `criarAcoesModoEMenu(CriarAcoesModoEMenuEntrada (45 campos, índice no arquivo dono))`.
- **Devolve:** `CriarAcoesModoEMenuEntrada` (tipo); `criarAcoesModoEMenu` → objeto { setAppMode, conhecerCompletoDaPrevia, closeAllAreas, quickAddSelected, quickAddActions }.
- **Conversa com:** importa `atalhos-criacao.ts`, `compartilhado.tsx`, `estado.ts`, `navegacao-e-voz.ts`, `previa-bloqueada.tsx`, `ranking.tsx`; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-rotina.ts` · 402 linhas · orquestração do App

- **Serve para:** Rotina: tarefa do dia (check conclui o cartão, fonte única), Foco do dia, editar/criar hábito e ícone, metas maiores com plano e etiquetas, exclusões com desfazer e resgatar missão.
- **Recebe:** `criarAcoesRotina(CriarAcoesRotinaEntrada { stateRef, commit, toggleHabit, showSimNotice, openShareDraft })`.
- **Devolve:** `CriarAcoesRotinaEntrada` (tipo); `criarAcoesRotina` → objeto { toggleTask, toggleDailyFocus, selectDailyFocus, shareDailyFocusWin, editHabit, addHabitFromHome, createCustomIcon, saveBigGoal, toggleGoalPlanStep, setGoalLabels, setHabitLabels, deleteHabit, … (+7) }.
- **Conversa com:** importa `estado.ts`, `foco-do-dia-regras.ts`, `habitos-formulario.tsx`, `habitos-tipos.tsx`, `metas-regras.ts`, `metas-tipos.ts`, `moedas.tsx`, `quadros-regras.tsx`, `recompensas.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-acoes-sociais.ts` · 373 linhas · orquestração do App

- **Serve para:** Social: parabéns e comentários, elogios de perfil, depoimentos, conexão, bloquear/denunciar, mensagem privada e a simulação viva liga/desliga. No real, grava nas tabelas sociais (areas/juntos.tsx), bloqueio vale para os dois lados e denúncia entra na fila de moderação.
- **Recebe:** `useAcoesSociais(UseAcoesSociaisEntrada { state, commit, schedulePostReply, stateRef, schedulePrivateReply, setPrivatePersonId, setInboxOpen, setProfileId, dismissPrivateNotice, setPrivateOpen, replyTimersRef, setTypingPersonId, showSimNotice })`.
- **Devolve:** `UseAcoesSociaisEntrada` (tipo); `useAcoesSociais` → objeto { cheer, toggleCompliment, writeTestimonial, deleteTestimonial, toggleClose, requestConnection, cancelConnection, disconnectFriend, toggleBlockPerson, submitSafetyReport, sendPrivateMessage, markPrivateRead, … (+2) }.
- **Conversa com:** importa `estado.ts`, `moedas.tsx`, `recompensas.ts`, `seguranca.tsx`, `simulacao-interacao.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-assistente-abertura.ts` · 39 linhas · orquestração do App

- **Serve para:** Entrar no assistente é sempre conversa nova, tela nova: a anterior fica salva na lista e a nova nasce com a abertura pelo que está pendente hoje. Já estando dentro, não reinicia nada.
- **Recebe:** `criarAberturaAssistente(CriarAberturaAssistenteEntrada { assistantOpen, setAssistantOpen, stateRef, commit })`.
- **Devolve:** `CriarAberturaAssistenteEntrada` (tipo); `criarAberturaAssistente` → objeto { openAssistant }.
- **Conversa com:** importa `assistente-logica.ts`, `assistente-tipos.ts`, `estado.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-assistente-avisos.ts` · 255 linhas · orquestração do App

- **Serve para:** Assistente pessoal, central de comunicação: aviso ocasional entra como mensagem não lida uma vez por chave, cobrança ao longo do dia e lembrete da Revisão no horário programado, sem spam e sem duplicar.
- **Recebe:** `useAvisosAssistente(UseAvisosAssistenteEntrada { state, doneCount, focusTimer, assistantOpen, stateRef, commit, showAssistantNotice, setReviewNotice })`.
- **Devolve:** `UseAvisosAssistenteEntrada` (tipo); `useAvisosAssistente` → objeto { appendAssistantMessages }.
- **Conversa com:** importa `assistente-logica.ts`, `assistente-tipos.ts`, `estado.ts`, `foco-do-dia-regras.ts`, `foco-total.ts`, `foco.ts`, `revisao-regras.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-avisos.ts` · 96 linhas · orquestração do App

- **Serve para:** Avisos passageiros da tela: aviso da simulação, pop-up do baú aberto, notificação de mensagem privada, cobrança do assistente e quem está digitando. Foco total automático silencia todos durante o ciclo.
- **Recebe:** `useAvisosApp(UseAvisosAppEntrada { focusTotalSilencingNow, stateRef })`.
- **Devolve:** `UseAvisosAppEntrada` (tipo); `useAvisosApp` → objeto { simNotice, setSimNotice, showSimNotice, chestPopup, dismissChestPopup, showChestPopup, privateNotice, showPrivateNotice, assistantNotice, showAssistantNotice, dismissAssistantNotice, dismissPrivateNotice, … (+3) }.
- **Conversa com:** importa `estado.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-menu-inferior.tsx` · 309 linhas · orquestração do App

- **Serve para:** Menu inferior sempre fixo por cima de tudo: duas abas de cada lado, botão de adicionar laranja no centro com submenu das opções escolhidas, estilos em camadas e clássico da Personalização.
- **Recebe:** `AppMenuInferior(AppMenuInferiorProps { quickAddOpen, setQuickAddOpen, quickAddSelected, closeAllAreas, quickAddActions, state, tab, setTabNonce, setTab, setToolOrigin, setToolView, setJuntosPart })`.
- **Devolve:** `AppMenuInferiorProps` (tipo); `AppMenuInferior` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `carregamento-sob-demanda.tsx`, `compartilhado.tsx`, `estado.ts`, `navegacao-e-voz.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-nucleo.ts` · 460 linhas · orquestração do App

- **Serve para:** Núcleo do dia: commit (todo ganho passa por aqui, com aviso de pontos e resgates automáticos de missão/passe/desafio/baú), fechar o dia, sincronizar dia com hábitos e marcar/desmarcar hábito creditando meta ligada.
- **Recebe:** `useNucleoApp(UseNucleoAppEntrada { focusTotalSilencingNow, stateRef, showSimNotice, assistantOpen, undoTimerRef, setUndoToast, setState, setCelebrating })`.
- **Devolve:** `UseNucleoAppEntrada` (tipo); `useNucleoApp` → objeto { gainToast, setGainToast, closeGain, setCloseGain, showGainToast, pendingVoiceConfirmRef, commit, closeDay, syncDayWithHabits, markHabitDone, toggleHabit }.
- **Conversa com:** importa `assistente-tipos.ts`, `comunidades-formulario.tsx`, `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `gamificacao.tsx`, `moedas.tsx`, `pessoas-reconhecimento.tsx`, `recompensas.ts`, `selos.tsx`; é importado por `App.tsx`.

#### `client/src/areas/app-revisao-passo.ts` · 144 linhas · orquestração do App

- **Serve para:** Próximo passo da Revisão do dia na Hoje: o passo escrito na revisão de ontem guia o dia, o de hoje aparece como passo de amanhã, com ação direta (criar tarefa, marcar hábito, incentivar).
- **Recebe:** `montarProximoPassoRevisao(MontarProximoPassoRevisaoEntrada { state, doneCount, commit, showSimNotice, goJuntos, openTool, tab, toggleHabit, cheeredCount })`.
- **Devolve:** `MontarProximoPassoRevisaoEntrada` (tipo); `montarProximoPassoRevisao` → objeto { nextStep }.
- **Conversa com:** importa `desafios-regras.ts`, `estado.ts`, `navegacao-e-voz.ts`, `quadros-regras.tsx`, `revisao-regras.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-sobreposicoes.tsx` · 1033 linhas · orquestração do App

- **Serve para:** Telas e avisos sobrepostos: Ranking, Hábitos, chama, Metas, evolução, voz, notificações, foco total, celebrações, busca, mensagens, Personalização, Ajuda, perfis, tutorial e conversa do assistente.
- **Recebe:** `AppSobreposicoes(AppSobreposicoesProps (140 campos, índice no arquivo dono))`.
- **Devolve:** `AppSobreposicoesProps` (tipo); `AppSobreposicoes` (tela).
- **Conversa com:** importa `assistente-tipos.ts`, `carregamento-sob-demanda.tsx`, `compartilhado.tsx`, `congelamentos.tsx`, `estado.ts`, `foco-total-aviso.tsx`, `foco-total.ts`, `foco.ts`, `gamificacao.tsx`, `habitos-formulario.tsx` e mais 9; é importado por `App.tsx`.

#### `client/src/areas/app-topo.tsx` · 287 linhas · orquestração do App

- **Serve para:** Topo do app: alternador Simples/Completo fininho, assistente de voz integrado, bolinha do Eu e faixa de conflito de salvamento entre telas.
- **Recebe:** `AppTopo(AppTopoProps (19 campos, índice no arquivo dono))`.
- **Devolve:** `AppTopoProps` (tipo); `AppTopo` (tela).
- **Conversa com:** importa `carregamento-sob-demanda.tsx`, `compartilhado.tsx`, `estado.ts`, `navegacao-e-voz.ts`; é importado por `App.tsx`.

#### `client/src/areas/app-voz-comandos.ts` · 1302 linhas · orquestração do App

- **Serve para:** Comandos de voz: entende e executa qualquer coisa do app falando — lançar, marcar, criar, mover, resumir, cobrar — com confirmação para dinheiro e apagar. O entendimento mora em areas/navegacao-e-voz.ts; aqui só executa chamando as ações das áreas.
- **Recebe:** `criarExecutorDeVoz(CriarExecutorDeVozEntrada (32 campos, índice no arquivo dono))`.
- **Devolve:** `CriarExecutorDeVozEntrada` (tipo); `criarExecutorDeVoz` → objeto { executeVoiceCommand }.
- **Conversa com:** importa `assistente-logica.ts`, `assistente.ts`, `atividades-regras.ts`, `atividades-tipos.ts`, `compartilhado.tsx`, `comunidades-exemplos.ts`, `comunidades-tipos.ts`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts` e mais 13; é importado por `App.tsx`.

## Hoje e Painel interativo

#### `client/src/areas/blocos-ordenaveis.tsx` · 224 linhas · tela

- **Serve para:** Blocos internos ordenáveis (20/12/2026, depois; ampliado na mesma data a pedido do Maurício — Foco rápido e Foco do dia não tinham, e ele mandou ver onde mais dava): onde fizer sentido mover — calendário em cima ou embaixo em Tarefas, gráfico no início ou frase embaixo na Revisão, resumo/registrar/lista em Atividades, módulos das Finanças,…
- **Recebe:** `sanitizeToolBlockOrder(saved: ToolBlockOrder | undefined; tool: string; defaultIds: readonly string[])`; `sanitizeToolBlockOrders(raw: unknown)`; `blocosOrdenaveisProps(state: S; setState: (s: S) => void; tool: string; defaultIds: readonly string[])`; `BlocosOrdenaveis(props { toolLabel, blocks, order, onOrderChange, nextOrder, headerRight })`.
- **Devolve:** `ToolBlockOrder` (tipo); `sanitizeToolBlockOrder` → `string[]`; `sanitizeToolBlockOrders` → `ToolBlockOrder`; `blocosOrdenaveisProps` → objeto { order, onOrderChange }; `OrdenavelBlock` (tipo); `BlocosOrdenaveis` (tela).
- **Conversa com:** importa `rolagem.ts`; é importado por `diario-revisao.tsx`, `eu.tsx`, `evolucao.tsx`, `ferramentas-atividades.tsx`, `ferramentas-financas.tsx`, `ferramentas-foco.tsx`, `ferramentas-tarefas.tsx`, `ferramentas.tsx`, `foco-do-dia.tsx`, `simulacao-estado.ts` e mais 2.

#### `client/src/areas/hoje-bloco-cartoes.tsx` · 177 linhas · tela

- **Serve para:** Hoje → bloco dos painéis de baixo do Painel interativo: minimizado mostra a informação importante, tocar expande o detalhe completo, com reordenar pelas barrinhas.
- **Recebe:** `BlocoCartoesHoje(BlocoCartoesHojeProps { otherHomeCardIds, onMinimizeAllPanels, reorganizingWidgets, setReorganizingWidgets, state, onToggleHomeCardExpanded, homeCardSummaries, painelAcoes, homeCardNodes, onMoveHomeCard })`.
- **Devolve:** `BlocoCartoesHojeProps` (tipo); `BlocoCartoesHoje` (tela).
- **Conversa com:** importa `estado.ts`, `hoje-catalogo.ts`, `paineis-detalhados.tsx`, `rolagem.ts`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-bloco-corrente.tsx` · 296 linhas · tela

- **Serve para:** Hoje → bloco da chama (corrente): círculo da chama com dias seguidos, ranking e planta lado a lado, tempo de vida e Foco do dia integrado ao card inicial.
- **Recebe:** `BlocoCorrente(BlocoCorrenteProps (15 campos, índice no arquivo dono))`.
- **Devolve:** `BlocoCorrenteProps` (tipo); `BlocoCorrente` (tela).
- **Conversa com:** importa `estado.ts`, `foco-do-dia.tsx`, `gamificacao.tsx`, `previa-bloqueada.tsx`, `vida-em-quadrinhos.tsx`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-bloco-habitos.tsx` · 252 linhas · tela

- **Serve para:** Hoje → bloco Hábitos de hoje: lista simples (padrão) ou cardzinho, marcados descem para Feitos recolhível, compartilhar no feito. As linhas de hábito (lista e cartão) continuam em hoje.tsx e chegam por props.
- **Recebe:** `BlocoHabitosHoje(BlocoHabitosHojeProps (17 campos, índice no arquivo dono))`.
- **Devolve:** `BlocoHabitosHojeProps` (tipo); `BlocoHabitosHoje` (tela).
- **Conversa com:** importa `estado.ts`, `habitos-formulario.tsx`, `habitos-tipos.tsx`, `hoje-componentes.tsx`, `metas-habitos.tsx`, `rolagem.ts`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-bloco-metas.tsx` · 166 linhas · tela

- **Serve para:** Hoje → bloco Metas na tela inicial: percentual dos checks do plano de cada meta maior, toque abre a página da meta. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props.
- **Recebe:** `BlocoMetasHoje(BlocoMetasHojeProps { state, onGoGoals })`.
- **Devolve:** `BlocoMetasHojeProps` (tipo); `BlocoMetasHoje` (tela).
- **Conversa com:** importa `estado.ts`, `metas-habitos.tsx`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-bloco-revisao.tsx` · 190 linhas · tela

- **Serve para:** Hoje → bloco Revisão do dia na tela inicial: passo opcional depois de fechar o dia, com os últimos 7 dias e a sequência de revisões.
- **Recebe:** `BlocoRevisaoHoje(BlocoRevisaoHojeProps { state, todayReview, onGoReview })`.
- **Devolve:** `BlocoRevisaoHojeProps` (tipo); `BlocoRevisaoHoje` (tela).
- **Conversa com:** importa `estado.ts`, `formatacao.ts`, `moedas.tsx`, `revisao-regras.ts`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-bloco-tarefas.tsx` · 363 linhas · tela

- **Serve para:** Hoje → bloco Tarefas de hoje: tarefas do dia pela matriz de Eisenhower, lista simples ou cartão, feita fica visível e riscada até o fim do dia.
- **Recebe:** `BlocoTarefasHoje(BlocoTarefasHojeProps { state, doneTasksOpen, simpleMode, onSetHomeTasksView, onToggleTask, onSelectDailyFocus, setDoneTasksOpen, onAddTask, onGoTarefas })`.
- **Devolve:** `BlocoTarefasHojeProps` (tipo); `BlocoTarefasHoje` (tela).
- **Conversa com:** importa `estado.ts`, `etiquetas.tsx`, `foco-do-dia-regras.ts`, `foco-do-dia.tsx`, `formatacao.ts`, `hoje-componentes.tsx`, `quadros-regras.tsx`, `rolagem.ts`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-blocos-movimento.tsx` · 476 linhas · tela

- **Serve para:** Hoje → bloco Próximo: o compromisso ou passo seguinte em destaque na tela inicial. Submódulo extraído de hoje.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra estado, ordem dos blocos e navegação continua sendo Hoje, que passa dados e callbacks por props.
- **Recebe:** `BlocoProximoHoje(BlocoProximoHojeProps { nextStep })`; `BlocoConquistasHoje(BlocoConquistasHojeProps { onGoJuntos, state, onOpenProfile, onCheer, onConnectFriend, onOpenPrivateMessages })`; `BlocoComunidadesHoje(BlocoComunidadesHojeProps { onGoComunidades, movedTopics, state, onOpenCommunityTopic })`; `BlocoMarketplaceHoje(BlocoMarketplaceHojeProps { onGoMarketplace, movedListings, sellerName })`; `BlocoAfiliadosHoje(BlocoAfiliadosHojeProps { onGoAfiliados, state })`; `BlocoAtalhosHoje(BlocoAtalhosHojeProps (16 campos, índice no arquivo dono))`.
- **Devolve:** `BlocoProximoHojeProps` (tipo); `BlocoProximoHoje` (tela); `BlocoConquistasHojeProps` (tipo); `BlocoConquistasHoje` (tela); `BlocoComunidadesHojeProps` (tipo); `BlocoComunidadesHoje` (tela); `BlocoMarketplaceHojeProps` (tipo); `BlocoMarketplaceHoje` (tela); `BlocoAfiliadosHojeProps` (tipo); `BlocoAfiliadosHoje` (tela); `BlocoAtalhosHojeProps` (tipo); `BlocoAtalhosHoje` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades-tipos.ts`, `comunidades.tsx`, `estado.ts`, `eu-resumos.tsx`, `evolucao.tsx`, `hoje-catalogo.ts`, `hoje-componentes.tsx`, `juntos-pessoas.tsx`, `marketplace-regras.ts`; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-blocos.ts` · 181 linhas · lógica

- **Serve para:** Área: Hoje — blocos da tela inicial, ordem salva e rolagem automática ao arrastar. É só preferência de tela; os números vêm das outras áreas.
- **Recebe:** `sanitizeHomeOrder(raw: unknown)`; `useEdgeAutoScroll(active: boolean; getClientY: () => number | null; onTick: () => void)`.
- **Devolve:** `HomeBlockId` (tipo); `HOME_BLOCK_LABELS`; `DEFAULT_HOME_ORDER`; `PINNED_HOME_BLOCKS`; `HOME_VISIBLE_BLOCKS`; `sanitizeHomeOrder` → `HomeBlockId[]`; `useEdgeAutoScroll`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `estado.ts`, `ferramentas.tsx`, `hoje-tela.tsx`, `hoje.tsx`, `simulacao-estado.ts`.

#### `client/src/areas/hoje-catalogo.ts` · 521 linhas · lógica

- **Serve para:** Área: Hoje (catálogo) — quais cartões e atalhos podem morar na tela inicial, disposições e leitura segura do que a pessoa escolheu. Separado do App.tsx na reorganização por áreas (bastidores para o sócio): o catálogo não conhece o estado; a tela da Hoje (ainda no App) recebe os números de cada área e monta os cartões.
- **Recebe:** `sanitizePinnedHomePanel(value: unknown; activeIds: readonly HomeCardId[])`; `sanitizeHomeCardLayout(value: unknown)`; `sanitizeHomeCardSizes(value: unknown)`; `homeCardSizesFor(props { homeCardLayout, homeCardSizes })`; `sanitizeHomeCards(value: unknown; count; allowed: ReadonlySet<HomeCardId>)`; `sanitizeHomeShortcuts(value: unknown)`; e mais 1 entrada(s) exportada(s).
- **Devolve:** `HomeCardId` (tipo); `HOME_CARD_OPTIONS`; `HOME_CARD_GROUPS`; `HOME_CARD_ACCESS`; `DEFAULT_HOME_CARDS`; `DEFAULT_PINNED_HOME_PANEL`; `sanitizePinnedHomePanel` → `HomeCardId`; `HomeCardSize` (tipo); `HomeCardLayout` (tipo); `HOME_CARD_LAYOUTS`; `sanitizeHomeCardLayout` → `HomeCardLayout`; `sanitizeHomeCardSizes` → `HomeCardSize[]`; e mais 12 exportação(ões).
- **Conversa com:** importa `acesso.ts`; é importado por `app-abas.tsx`, `estado.ts`, `eu-personalizacao.tsx`, `hoje-bloco-cartoes.tsx`, `hoje-blocos-movimento.tsx`, `hoje-paineis-nos.tsx`, `hoje-tela.tsx`, `hoje.tsx`, `paineis-detalhados.tsx`, `paineis-pecas.tsx` e mais 3.

#### `client/src/areas/hoje-componentes.tsx` · 423 linhas · tela

- **Serve para:** Hoje — componentes de topo: pílula de compartilhar, cartão de painel, botão de exibição, movimento e cartão dos baús do gratuito. A tela Hoje mora em areas/hoje.tsx e importa daqui; fatiado na auditoria de 20/12/2026 sem mudar visual nem comportamento.
- **Recebe:** `HabitSharePill(props { habitName, shared, onShare })`; `HomeCardWidget(props { icon, label, value, sub, aria, color, onClick })`; `HomeViewSwitchButton(props { listMode, label, simpleMode, onToggle, tone })`; `HomeMovementSection(props { icon, title, explanation, color, soft, seeAllLabel, ariaLabel, onClick, first, children })`; `FreeChestCard(props { state, onOpenChest, id, onOpenSurpriseChest, onGoDailyFocus, onGoAtividades, onGoReview, onGoVida })` — painel de baús embaixo na Hoje: explicação da escolha e botão Escolher em cada módulo que falta quando há baú esperando.
- **Devolve:** `HabitSharePill` (tela); `HomeCardWidget` (tela); `HomeViewSwitchButton` (tela); `HomeMovementSection` (tela); `FreeChestCard` (tela).
- **Conversa com:** importa `estado.ts`, `gamificacao.tsx`, `moedas.tsx`, `quadros-regras.tsx`; é importado por `hoje-bloco-habitos.tsx`, `hoje-bloco-tarefas.tsx`, `hoje-blocos-movimento.tsx`, `hoje-paineis-nos.tsx`, `hoje-tela.tsx`, `hoje.tsx`.

#### `client/src/areas/hoje-paineis-nos.tsx` · 904 linhas · tela

- **Serve para:** Hoje → nós dos painéis/cartões: ações dos painéis detalhados, resumo de uma linha de cada painel minimizado e o nó de cada cartão/painel do catálogo, com os números reais da mesma fonte de cada área.
- **Recebe:** `montarNosDosPaineis(NosDosPaineisEntrada (49 campos, índice no arquivo dono))`.
- **Devolve:** `NosDosPaineisEntrada` (tipo); `montarNosDosPaineis` → objeto { painelAcoes, homeCardSummaries, homeCardNodes }.
- **Conversa com:** importa `atividades-regras.ts`, `atividades-tipos.ts`, `compartilhado.tsx`, `conectores.ts`, `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `etiquetas.tsx`, `eu-resumos.tsx`, `financas-regras.ts` e mais 10; é importado por `hoje.tsx`.

#### `client/src/areas/hoje-tela.tsx` · 780 linhas · tela

- **Serve para:** Hoje → tela: alternador Dia de hoje × Painel interativo (no Simples, Painel menor bloqueado com cadeado), lista de blocos com recolher/expandir e Reorganizar, painel fixado integrado à explicação e atalhos do rodapé.
- **Recebe:** `HojeTela(HojeTelaProps (36 campos, índice no arquivo dono))`.
- **Devolve:** `HojeTelaProps` (tipo); `HojeTela` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades-tipos.ts`, `comunidades.tsx`, `estado.ts`, `hoje-blocos.ts`, `hoje-catalogo.ts`, `hoje-componentes.tsx`, `marketplace-regras.ts`, `paineis-detalhados.tsx`, `pessoas.tsx` e mais 3; é importado por `hoje.tsx`.

#### `client/src/areas/hoje.tsx` · 813 linhas · tela

- **Serve para:** Aba Hoje separada em dois painéis (decisão do Maurício em 20/12/2026, no estilo da foto sugerida): Dia de hoje — chama simples e compacta em cima, hábitos, tarefas e atalhos, para fazer; Painel interativo — explicação simples em cima com o painel fixado integrado a ela num bloco só (de partida o Cumprimento de hábitos, trocável na Personalização) e os…
- **Recebe:** `Hoje(props { state, doneCount, onToggleHabit, id, onShareHabit, onCheer, message, onConnectFriend, onGoJuntos, onGoDesafios, onGoComunidades, onGoMarketplace, … (+84) })`.
- **Devolve:** `Hoje` (tela); `FreeChestCard` de `./hoje-componentes` (reexportado); `HabitSharePill` de `./hoje-componentes` (reexportado); `HomeCardWidget` de `./hoje-componentes` (reexportado); `HomeMovementSection` de `./hoje-componentes` (reexportado); `HomeViewSwitchButton` de `./hoje-componentes` (reexportado).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `foco-do-dia.tsx`, `formatacao.ts`, `gamificacao.tsx`, `habitos-formulario.tsx`, `habitos-tipos.tsx` e mais 15; é importado por `app-abas.tsx`.

#### `client/src/areas/paineis-detalhados.tsx` · 113 linhas · tela

- **Serve para:** Painéis detalhados do Painel interativo (20/12/2026): o Maurício achou os painéis simplesinhos — minimizado mostra a informação importante na barrinha e, ao tocar, abre aqui o detalhe de verdade de cada um, no mesmo espírito do painel Cumprimento de hábitos: números que importam, barra quando ajuda, a lista curta do que está em jogo e a ação ali mesmo…
- **Recebe:** `PainelDetalhado(props { id, state, acoes, cio, integrado })`.
- **Devolve:** `PainelDetalhado` (tela); `PainelAcoes` de `./paineis-pecas` (reexportado).
- **Conversa com:** importa `estado.ts`, `hoje-catalogo.ts`, `paineis-habitos-tarefas.tsx`, `paineis-pecas.tsx`, `paineis-revisao-metas.tsx`, `paineis-saldo-social.tsx`, `perto-de-completar-semana.tsx`; é importado por `hoje-bloco-cartoes.tsx`, `hoje-tela.tsx`.

#### `client/src/areas/paineis-habitos-tarefas.tsx` · 495 linhas · tela

- **Serve para:** Painel interativo → detalhe do painel constanciachama: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa.
- **Recebe:** `PainelConstanciaChama(PainelConstanciaChamaProps { state, integrado, open, acoes })`; `PainelHabitos(PainelHabitosProps { state, integrado, open, acoes })`; `PainelTarefas(PainelTarefasProps { openCards, allCards, state, integrado, open, acoes })`; `PainelPrazoFatal(PainelPrazoFatalProps { openCards, state, integrado, open, acoes })`.
- **Devolve:** `PainelConstanciaChamaProps` (tipo); `PainelConstanciaChama` (tela); `PainelHabitosProps` (tipo); `PainelHabitos` (tela); `PainelTarefasProps` (tipo); `PainelTarefas` (tela); `PainelPrazoFatalProps` (tipo); `PainelPrazoFatal` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `congelamentos.tsx`, `estado.ts`, `gamificacao.tsx`, `paineis-pecas.tsx`, `quadros-regras.tsx`; é importado por `paineis-detalhados.tsx`.

#### `client/src/areas/paineis-pecas.tsx` · 179 linhas · tela

- **Serve para:** Painel interativo → peças dos painéis detalhados: moldura do painel, números, barra, ação de marcar e nota vazia, iguais em todos os painéis. Submódulo extraído de paineis-detalhados.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props.
- **Recebe:** `Shell(props { icon, title, subtitle, color, soft, openLabel, onOpen, integrado, children })`; `Stats(props { items, value, label, color })`; `Bar(props { pct, color, label })`; `CheckAction(props { done, doneLabel, todoLabel, ariaLabel, onClick })`; `EmptyNote(props { children })`.
- **Devolve:** `Shell` (tela); `Stats` (tela); `Bar` (tela); `CheckAction` (tela); `EmptyNote` (tela); `PainelAcoes` (tipo).
- **Conversa com:** importa `hoje-catalogo.ts`; é importado por `paineis-detalhados.tsx`, `paineis-habitos-tarefas.tsx`, `paineis-revisao-metas.tsx`, `paineis-saldo-social.tsx`.

#### `client/src/areas/paineis-revisao-metas.tsx` · 531 linhas · tela

- **Serve para:** Painel interativo → detalhe do painel revisao: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa. Só leitura das fontes da área + ações de sempre, sem endpoint novo.
- **Recebe:** `PainelRevisao(PainelRevisaoProps { state, integrado, open })`; `PainelMetas(PainelMetasProps { state, integrado, open, acoes })`; `PainelFoco(PainelFocoProps { state, acoes, integrado, open })`; `PainelCorrida(PainelCorridaProps { state, integrado, open })`.
- **Devolve:** `PainelRevisaoProps` (tipo); `PainelRevisao` (tela); `PainelMetasProps` (tipo); `PainelMetas` (tela); `PainelFocoProps` (tipo); `PainelFoco` (tela); `PainelCorridaProps` (tipo); `PainelCorrida` (tela).
- **Conversa com:** importa `estado.ts`, `formatacao.ts`, `metas-regras.ts`, `moedas.tsx`, `paineis-pecas.tsx`, `revisao-regras.ts`; é importado por `paineis-detalhados.tsx`.

#### `client/src/areas/paineis-saldo-social.tsx` · 567 linhas · tela

- **Serve para:** Painel interativo → detalhe do painel saldo: números importantes, barras, lista curta do que está em jogo e ação ali mesmo, com botão para a área completa. Só leitura das fontes da área + ações de sempre, sem endpoint novo.
- **Recebe:** `PainelSaldo(PainelSaldoProps { state, integrado, open })`; `PainelPlanta(PainelPlantaProps { state, integrado, open })`; `PainelVitorias(PainelVitoriasProps { state, integrado, open, acoes })`; `PainelDesafios(PainelDesafiosProps { state, integrado, open })`; `PainelComunidades(PainelComunidadesProps { state, integrado, open })`; `PainelVidaSemanas(PainelVidaSemanasProps { state, integrado, open, acoes })`.
- **Devolve:** `PainelSaldoProps` (tipo); `PainelSaldo` (tela); `PainelPlantaProps` (tipo); `PainelPlanta` (tela); `PainelVitoriasProps` (tipo); `PainelVitorias` (tela); `PainelDesafiosProps` (tipo); `PainelDesafios` (tela); `PainelComunidadesProps` (tipo); `PainelComunidades` (tela); `PainelVidaSemanasProps` (tipo); `PainelVidaSemanas` (tela).
- **Conversa com:** importa `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `formatacao.ts`, `gamificacao.tsx`, `paineis-pecas.tsx`, `vida-em-quadrinhos.tsx`; é importado por `paineis-detalhados.tsx`.

#### `client/src/areas/perto-de-completar-semana.tsx` · 457 linhas · tela

- **Serve para:** Painel "Cumprimento de hábitos" (no Painel interativo da Hoje, só no Completo — mudou da área Hábitos para cá em 20/12/2026 e, no mesmo dia, ganhou nome próprio, saiu de cima da explicação e virou o painel fixado no início, movível, expandido detalhado no padrão — só ele) — módulo próprio, como tudo que nasce no aplicativo (diretriz de 19/12/2026).
- **Recebe:** `PertoDeCompletarSemana(props { integrado, habits, weekPoints, listMode, onSetListMode, list, onToggleHabit, habitId, onOpenHabits })`.
- **Devolve:** `PertoDeCompletarSemana` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `habitos-tipos.tsx`, `lista-minimalista.tsx`; é importado por `hoje-paineis-nos.tsx`, `paineis-detalhados.tsx`.

## Hábitos, metas e corrente

#### `client/src/areas/chama-explicacao.tsx` · 134 linhas · tela

- **Serve para:** Ranking, página da chama e Minha evolução (planta) no estilo de explicação do Meu Ritmo, sistema de selos
- **Recebe:** `CabecalhoBonito(props { cor, icone, children })`; `PassoDidatico(props { cor, numero, icone, titulo, children })`; `ExemploSemana(props { titulo, apoio, feitos })`.
- **Devolve:** `CorCabecalho` (tipo); `CabecalhoBonito` (tela); `PassoDidatico` (tela); `ExemploSemana` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `evolucao.tsx`, `ranking.tsx`.

#### `client/src/areas/congelamentos.tsx` · 122 linhas · tela

- **Serve para:** Área: congelamentos da chama — só a régua (quantos a pessoa tem, de onde vieram, como ganha mais e como um é gasto). A explicação mora na página da chama (resumo curto, detalhes no Saber mais); Hábitos é só corrente e hábitos (decisão de 19/12/2026, à noite).
- **Recebe:** `monthlyFreezesLeft(state: SimState; monthKey: string)`; `bonusFreezes(state: SimState)`; `streakFreezesLeft(state: SimState)`; `freezesAvailableInMonth(state: SimState; monthKey: string)`; `freezesBreakdownLabel(state: SimState)`; `grantChestFreeze(state: SimState)`; e mais 1 entrada(s) exportada(s).
- **Devolve:** `MONTHLY_STREAK_FREEZES`; `monthlyFreezesLeft` → `number`; `bonusFreezes` → `number`; `streakFreezesLeft` → `number`; `freezesAvailableInMonth` → `number`; `freezesBreakdownLabel` → `string`; `grantChestFreeze` → objeto { ...spread, streakFreezesBonus }; `consumeStreakFreeze` → `SimState`.
- **Conversa com:** importa `estado.ts`; é importado por `app-acoes-foco.ts`, `app-nucleo.ts`, `app-sobreposicoes.tsx`, `assistente-abertura-resumo.ts`, `busca.tsx`, `eu-configuracoes.tsx`, `evolucao.tsx`, `hoje-paineis-nos.tsx`, `paineis-habitos-tarefas.tsx`, `paineis-saldo-social.tsx` e mais 3.

#### `client/src/areas/habitos-calendario.tsx` · 576 linhas · tela

- **Serve para:** Área: hábitos — calendário do mês de cada hábito e calendário geral de prazos, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, derivam de `check_ins` e dos prazos das tarefas.
- **Recebe:** `mondayOf(key: string)`; `habitWeekState(habit: Habit; weekMonday: string; simDate: string)`; `habitDayDone(habit: Habit; dayKey: string; simDate: string)`; `monthWeeks(simDate: string)`; `monthLabel(simDate: string)`; `habitDayState(habit: Habit; dayKey: string; simDate: string)`; e mais 2 entrada(s) exportada(s).
- **Devolve:** `mondayOf` → `string`; `habitWeekState` → `"done" | "broken" | "current" | "future" | "before"`; `habitDayDone` → `boolean`; `monthWeeks` → `string[][]`; `monthLabel` → `string`; `WEEKDAY_LETTERS`; `DayTickState` (tipo); `habitDayState` → `DayTickState`; `DAY_TICK_COLORS`; `DAY_STATE_LABEL`; `HabitMonthCalendar` (tela); `GeneralCalKind` (tipo); e mais 3 exportação(ões).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `formatacao.ts`, `habitos-tipos.tsx`, `quadros-regras.tsx`; é importado por `habitos-tela.tsx`, `metas-habitos.tsx`.

#### `client/src/areas/habitos-formulario.tsx` · 464 linhas · tela

- **Serve para:** Área: hábitos — formulário de criar/editar hábito e a meta criada na hora, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, lê/escreve na API de hábitos.
- **Recebe:** `resolveNewGoal(bigGoals: BigGoal[]; NewHabitInput { name, meta, icon, iconLabel, bigGoalId, newGoal, weekTarget, labels, allLabels }; simDate: string)`; `HabitForm(props { idPrefix, Simples, hideLabels, allLabels, customIcons, onCreateCustomIcon, name, bigGoals, initialBigGoalId, initial, simDate, onAdd, … (+4) })`.
- **Devolve:** `NewHabitInput` (tipo); `resolveNewGoal` → objeto { bigGoals, goalId, goalName }; `HabitForm` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `etiquetas.tsx`, `formatacao.ts`, `habitos-tipos.tsx`, `metas-regras.ts`, `metas-tipos.ts`; é importado por `app-abas.tsx`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-sobreposicoes.tsx`, `habitos-tela.tsx`, `hoje-bloco-habitos.tsx`, `hoje.tsx`, `metas-habitos.tsx`.

#### `client/src/areas/habitos-tela.tsx` · 651 linhas · tela

- **Serve para:** Área de Hábitos: o dia a dia, separada das Metas — lista simples ou cartão, marcar com um toque, calendário do mês, corrente e adicionar novo no fim. Submódulo extraído de metas-habitos.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta.
- **Recebe:** `Habits(props { state, doneCount, onClose, onToggleHabit, id, onSetAreaView, area, view, onAddHabit, input, onEditHabit, habitId, … (+13) })`.
- **Devolve:** `Habits` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `foco-do-dia-regras.ts`, `foco-do-dia.tsx`, `habitos-calendario.tsx`, `habitos-formulario.tsx`, `habitos-tipos.tsx`, `lista-minimalista.tsx`, `tutoriais.tsx`; é importado por `metas-habitos.tsx`.

#### `client/src/areas/habitos-tipos.tsx` · 118 linhas · tipos

- **Serve para:** Área: hábitos — ícones, tipo do hábito e tracinhos da sequência. No aplicativo real vira tabelas `habits` e `check_ins`; quem grava é o serviço de hábitos, e recompensas escutam o evento "hábito feito".
- **Recebe:** `habitMetaText(meta: string)`; `habitMetaLabel(habit: Pick<Habit, "meta" | "bigGoalId">)`; `habitChainRule(habit: Pick<Habit, "weekTarget">)`.
- **Devolve:** `IconKey` (tipo); `ICONS`; `ICON_OPTIONS`; `WeekTickState` (tipo); `Habit` (tipo); `habitMetaText` → `string`; `habitMetaLabel` → `string`; `habitChainRule` → `string`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-voz-comandos.ts`, `atividades-regras.ts`, `atividades.tsx`, `busca.tsx`, `compartilhado.tsx` e mais 21.

#### `client/src/areas/metas-formulario.tsx` · 667 linhas · tela

- **Serve para:** Área: metas maiores — formulário de criar/editar meta e a linha do hábito ligado, separados da tela no fatiamento de 20/12/2026, sem mudar comportamento. No real, lê/escreve na API de metas.
- **Recebe:** `BigGoalForm(props { Simples, hideLabels, initial, simDate, allLabels, habits, initialHabitIds, onSave, input, onCancel, existe, onDelete })`; `GoalHabitRow(props { habit, onToggle, id, simpleMode })`.
- **Devolve:** `BigGoalForm` (tela); `GoalHabitRow` (tela).
- **Conversa com:** importa `api.ts`, `compartilhado.tsx`, `etiquetas.tsx`, `formatacao.ts`, `formularios.ts`, `habitos-tipos.tsx`, `metas-regras.ts`, `metas-tipos.ts`; é importado por `metas-habitos.tsx`, `metas-tela.tsx`.

#### `client/src/areas/metas-habitos.tsx` · 51 linhas · tela

- **Serve para:** Áreas: metas maiores e hábitos — as telas (Hábitos e Metas). Réguas em metas-regras.ts, formulários em metas-formulario.tsx e habitos-formulario.tsx, calendários em habitos-calendario.tsx (fatiamento de 20/12/2026, sem mudar comportamento; quem importava daqui continua importando daqui).
- **Recebe:** nada exportado — efeito de abertura/teste (ver Serve para).
- **Devolve:** `BigGoalInput` de `./metas-regras` (reexportado); `GoalHorizon` de `./metas-regras` (reexportado); `HORIZONS` de `./metas-regras` (reexportado); `NO_HORIZON_STYLE` de `./metas-regras` (reexportado); `daysUntil` de `./metas-regras` (reexportado); `deadlineLabel` de `./metas-regras` (reexportado); `goalColor` de `./metas-regras` (reexportado); `goalConstancy` de `./metas-regras` (reexportado); `horizonOf` de `./metas-regras` (reexportado); `horizonStyle` de `./metas-regras` (reexportado); `linkedHabits` de `./metas-regras` (reexportado); `linkedTasks` de `./metas-regras` (reexportado); e mais 22 exportação(ões).
- **Conversa com:** importa `habitos-calendario.tsx`, `habitos-formulario.tsx`, `habitos-tela.tsx`, `metas-formulario.tsx`, `metas-regras.ts`, `metas-tela.tsx`; é importado por `assistente-abertura-resumo.ts`, `ferramentas-tarefas.tsx`, `hoje-bloco-habitos.tsx`, `hoje-bloco-metas.tsx`.

#### `client/src/areas/metas-regras.ts` · 161 linhas · régua/regra

- **Serve para:** Área: metas maiores — réguas (faixas 21/90/365, prazo, cor, ligação com hábitos e tarefas) separadas da tela no fatiamento de 20/12/2026, sem mudar comportamento.
- **Recebe:** `daysUntil(deadline: string; simDate: string)`; `horizonOf(goal: BigGoal; simDate: string)`; `horizonStyle(goal: BigGoal; simDate: string)`; `goalColor(goal: BigGoal; simDate: string)`; `linkedHabits(state: SimState; goal: BigGoal)`; `linkedTasks(state: SimState; goal: BigGoal)`; e mais 2 entrada(s) exportada(s).
- **Devolve:** `GoalHorizon` (tipo); `HORIZONS`; `daysUntil` → `number`; `horizonOf` → `GoalHorizon | null`; `NO_HORIZON_STYLE`; `horizonStyle`; `goalColor`; `linkedHabits` → `Habit[]`; `linkedTasks` → `{ board: Board; card: BoardCard }[]`; `goalConstancy` → objeto { done, target, pct, semanas }; `deadlineLabel` → `string | null`; `BigGoalInput` (tipo).
- **Conversa com:** importa `estado.ts`, `habitos-tipos.tsx`, `metas-tipos.ts`, `quadros-regras.tsx`; é importado por `app-acoes-rotina.ts`, `app-sobreposicoes.tsx`, `habitos-formulario.tsx`, `metas-formulario.tsx`, `metas-habitos.tsx`, `metas-tela.tsx`, `paineis-revisao-metas.tsx`.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/metas-tela.tsx` · 1188 linhas · tela

- **Serve para:** Área de Metas: planos maiores de curto, médio e longo prazo, cada prazo com sua cor, plano com passos, página detalhada da meta e celebração ao concluir.
- **Recebe:** `Goals(props { state, doneCount, onClose, onToggleHabit, id, onSetAreaView, area, view, onSaveBigGoal, input, onDeleteBigGoal, goalId, … (+21) })`.
- **Devolve:** `Goals` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `habitos-tipos.tsx`, `lista-minimalista.tsx`, `metas-formulario.tsx`, `metas-regras.ts`, `metas-tipos.ts`, `moedas.tsx`, `rolagem.ts` e mais 1; é importado por `metas-habitos.tsx`.

#### `client/src/areas/metas-tipos.ts` · 45 linhas · tipos

- **Serve para:** Área: metas maiores — tipo da meta (21/90/365 dias). No aplicativo real: `goals` e `goal_steps`.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `GoalPlanKind` (tipo); `GOAL_PLAN_LABELS`; `BigGoal` (tipo).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-acoes-assistente.ts`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `estado.ts`, `habitos-formulario.tsx`, `metas-formulario.tsx`, `metas-regras.ts`, `metas-tela.tsx` e mais 1.

## Ferramentas: tarefas, quadros, finanças, atividades, foco e revisão

#### `client/src/areas/atividades-regras.ts` · 258 linhas · régua/regra

- **Serve para:** Área: atividades — réguas puras (detalhe, ícone, tipo ligado, resumos e evolução em números), sem tela e sem biblioteca de gráfico.
- **Recebe:** `activityDetail(activity: ActivityRecord)`; `activityIconKey(type: string)`; `physicalActivityTypeForHabit(habit: Habit)`; `activityDateShort(key: string)`; `activitySummaries(activities: ActivityRecord[]; simDate: string)`; `activityTypesByUse(activities: ActivityRecord[])`; e mais 2 entrada(s) exportada(s).
- **Devolve:** `activityDetail` → `string`; `activityIconKey` → `IconKey`; `physicalActivityTypeForHabit` → `string | null`; `activityDateShort` → `string`; `activitySummaries` → objeto { week, month }; `EvolutionGranularity` (tipo); `EvolutionMetric` (tipo); `EvolutionPoint` (tipo); `activityTypesByUse` → `string[]`; `mondayKeyOf` → `string`; `activityEvolution` → objeto { metric, points }.
- **Conversa com:** importa `atividades-tipos.ts`, `formatacao.ts`, `habitos-tipos.tsx`, `navegacao-e-voz.ts`; é importado por `app-acoes-atividades.ts`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-respostas.ts`, `atividades.tsx`, `desafios-regras.ts`, `desafios.tsx`, `eu-resumos.tsx`, `eu.tsx`, `hoje-paineis-nos.tsx` e mais 1.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/atividades-tipos.ts` · 71 linhas · tipos

- **Serve para:** Área: atividades — tipos e catálogo. STRAVA_SEED_ACTIVITIES é SIMULAÇÃO (atividades reais do Maurício semeadas uma vez, rotuladas no DATA-PLAN); no aplicativo real some e entra a sincronização do Strava no servidor (tabela `activities`).
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `ActivityRecord` (tipo); `NewActivityInput` (tipo); `DEFAULT_ACTIVITY_TYPES`; `LIFE_ACTIVITY_TYPES`; `STRAVA_SEED_ACTIVITIES`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-abas.tsx`, `app-acoes-atividades.ts`, `app-voz-comandos.ts`, `atividades-regras.ts`, `atividades.tsx`, `estado.ts`, `ferramentas-atividades.tsx`, `ferramentas.tsx`, `hoje-paineis-nos.tsx`, `simulacao-estado.ts`.

#### `client/src/areas/atividades.tsx` · 337 linhas · tela

- **Serve para:** Área: atividades — resumos, evolução e gráfico. No aplicativo real: `activities` + integração Strava no servidor (OAuth e webhook), com a atividade manual continuando valendo menos que a com prova.
- **Recebe:** `formatEvolutionValue(value: number; metric: EvolutionMetric)`; `ActivityEvolutionChart(props { activities, simDate })`.
- **Devolve:** `formatEvolutionValue` → `string`; `ActivityEvolutionChart` (tela); `activityDateShort` de `./atividades-regras` (reexportado); `activityDetail` de `./atividades-regras` (reexportado); `activityEvolution` de `./atividades-regras` (reexportado); `activityIconKey` de `./atividades-regras` (reexportado); `activitySummaries` de `./atividades-regras` (reexportado); `activityTypesByUse` de `./atividades-regras` (reexportado); `mondayKeyOf` de `./atividades-regras` (reexportado); `physicalActivityTypeForHabit` de `./atividades-regras` (reexportado); `EvolutionGranularity` de `./atividades-regras` (reexportado); `EvolutionMetric` de `./atividades-regras` (reexportado); e mais 1 exportação(ões).
- **Conversa com:** importa `atividades-regras.ts`, `atividades-tipos.ts`, `formatacao.ts`, `habitos-tipos.tsx`; é importado por `ferramentas-atividades.tsx`, `ferramentas.tsx`.

#### `client/src/areas/categorias.tsx` · 129 linhas · tela

- **Serve para:** Área: categorias coloridas do fórum e do Marketplace. Separado do App.tsx na reorganização por áreas (bastidores para o sócio): cor e ícone de cada assunto/categoria, sem depender do estado da simulação.
- **Recebe:** `customTagStyle(label: string)`; `forumSubjectStyle(label: string)`; `CategoryTag(props { label, tagStyle })`; `SubjectTags(props { subjects })`.
- **Devolve:** `CategoryTagStyle` (tipo); `GENERIC_TAG_STYLE`; `CUSTOM_TAG_STYLES`; `customTagStyle` → `CategoryTagStyle`; `FORUM_SUBJECT_STYLES`; `DEFAULT_FORUM_SUBJECTS`; `forumSubjectStyle` → `CategoryTagStyle`; `SEED_TOPIC_SUBJECTS`; `CategoryTag` (tela); `SubjectTags` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `comunidades-detalhe.tsx`, `comunidades-tipos.ts`, `comunidades-topico.tsx`, `etiquetas.tsx`, `jogos.tsx`, `marketplace-regras.ts`, `marketplace.tsx`, `simulacao-estado.ts`.

#### `client/src/areas/diario-revisao.tsx` · 1114 linhas · tela

- **Serve para:** Ferramentas → Revisão do dia — no topo, a frase de reflexão ligada ao dia anterior (saiu do card inicial da Hoje em 20/12/2026; regras em areas/frase-revisao.ts, autor sempre citado) e a tela única (três níveis + quatro campos de texto opcionais: vale repetir, não repetir, o que devo fazer para amanhã e anotações gerais, sem entrevista) e, embaixo, o…
- **Recebe:** `BackHeader(props { title, hint, onBack })`; `ReviewScale(props { label, icon, color, lowLabel, highLabel, value, onChange, v })`; `ReviewDashboard(props { reviews, simDate })`; `reviewWorthRepeating(r: ReviewEntry)`; `DiarioRevisao(props { state, setState, s, onBack, focusRegisterNonce, cumprido, onShareDailyFocus, onOpenDailyFocus })`.
- **Devolve:** `BackHeader` (tela); `ReviewScale` (tela); `REVIEW_SERIES`; `ReviewDashboard` (tela); `reviewWorthRepeating` → `string`; `DiarioRevisao` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `desafios-regras.ts`, `estado.ts`, `etiquetas.tsx`, `foco-do-dia-regras.ts`, `frase-revisao.ts`, `moedas.tsx`, `recompensas.ts` e mais 3; é importado por `ferramentas-quadro-detalhe.tsx`, `ferramentas.tsx`.

#### `client/src/areas/etiquetas.tsx` · 572 linhas · tela

- **Serve para:** Área: etiquetas universais — lista, estilos, leitura segura e editor. SEED_*_LABELS é SIMULAÇÃO. No aplicativo real: `labels` e `label_assignments` (polimórfico por tipo de item).
- **Recebe:** `labelChoiceStyle(LabelStyleChoice { color, icon })`; `labelStyle(label: string; choices: Record<string, LabelStyleChoice>)`; `effectiveLabelChoice(label: string; choices: Record<string, LabelStyleChoice>)`; `sanitizeLabelStyles(value: unknown)`; `sanitizeLabels(value: unknown)`; `habitLabels(habit: Habit)`; e mais 7 entrada(s) exportada(s).
- **Devolve:** `DEFAULT_LABELS`; `LABEL_STYLES`; `LabelColorKey` (tipo); `LabelIconKey` (tipo); `LabelStyleChoice` (tipo); `LABEL_COLORS`; `LABEL_ICONS`; `labelChoiceStyle` → objeto { color, soft, icon }; `labelStyle` → `CategoryTagStyle`; `effectiveLabelChoice` → objeto { color, icon }; `sanitizeLabelStyles` → `Record<string, LabelStyleChoice>`; `LabelStylesContext` (de `createContext(...)`); e mais 11 exportação(ões).
- **Conversa com:** importa `categorias.tsx`, `compartilhado.tsx`, `estado.ts`, `habitos-tipos.tsx`, `quadros-regras.tsx`; é importado por `App.tsx`, `busca.tsx`, `comunidades-detalhe.tsx`, `desafios-lista.tsx`, `diario-revisao.tsx`, `estado.ts`, `eu-perfil.tsx`, `ferramentas-atividades.tsx`, `ferramentas-financas.tsx`, `ferramentas-quadro-detalhe.tsx` e mais 13.

#### `client/src/areas/ferramentas-acoes-financas.ts` · 256 linhas · lógica

- **Serve para:** Ferramentas → ações de Finanças: abrir novo lançamento/edição, categoria nova, meta de gasto por categoria, salvar lançamento (recorrente vale daqui pra frente) e excluir ocorrência ou série.
- **Recebe:** `criarAcoesFinancas(CriarAcoesFinancasEntrada (32 campos, índice no arquivo dono))`.
- **Devolve:** `CriarAcoesFinancasEntrada` (tipo); `criarAcoesFinancas` → objeto { openNewEntry, openEditEntry, addCategory, openBudgetEditor, saveBudget, removeBudget, saveEntry, deleteEntry, deleteRecurringEntry }.
- **Conversa com:** importa `atalhos-criacao.ts`, `estado.ts`, `financas-regras.ts`, `financas-tipos.ts`, `formatacao.ts`; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-acoes-quadros.tsx` · 920 linhas · tela

- **Serve para:** Ferramentas → ações de Quadros e Tarefas: criar quadro (inclusive a partir da tarefa/cartão), cartão novo já nasce tarefa da matriz, mover/arrastar, prioridade, etiquetas, agenda, etapas editáveis e excluir quadro sem apagar tarefa sem avisar.
- **Recebe:** `criarAcoesQuadros(CriarAcoesQuadrosEntrada (80 campos, índice no arquivo dono))`.
- **Devolve:** `CriarAcoesQuadrosEntrada` (tipo); `criarAcoesQuadros` → objeto { matrixTasks, todayOpenTasks, updateCardDragPosition, createBoard, createBoardForTask, createBoardForCard, updateBoard, addCard, moveCard, dateTimeFields, createTask, toggleTaskCard, … (+18) }.
- **Conversa com:** importa `estado.ts`, `formatacao.ts`, `moedas.tsx`, `navegacao-e-voz.ts`, `quadros-regras.tsx`, `recompensas.ts`; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-atividades.tsx` · 758 linhas · tela

- **Serve para:** Ferramentas → Atividades: registrar corrida/treino, resumos da semana e do mês, evolução e ligação com hábito, meta e quadro (o crédito quem faz é o App, ao receber o registro).
- **Recebe:** `FerramentasAtividades(FerramentasAtividadesProps (39 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasAtividadesProps` (tipo); `FerramentasAtividades` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `atividades-tipos.ts`, `atividades.tsx`, `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `formatacao.ts`, `habitos-tipos.tsx`, `moedas.tsx` e mais 3; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-financas.tsx` · 728 linhas · tela

- **Serve para:** Ferramentas → Finanças: saldo, gasto de hoje, resumo do mês, gasto por categoria com meta de gasto, recorrentes e lançamentos. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; formulário e estado local continuam em Ferramentas e chegam por props.
- **Recebe:** `FerramentasFinancas(FerramentasFinancasProps (54 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasFinancasProps` (tipo); `FerramentasFinancas` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `financas-regras.ts`, `financas-tipos.ts`, `formatacao.ts`, `navegacao-e-voz.ts`, `revisao-regras.ts` e mais 2; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-foco.tsx` · 685 linhas · tela

- **Serve para:** Ferramentas → Foco rápido (Pomodoro): timer, durações, hoje/mês e sessões recentes. Separado de ferramentas.tsx na auditoria de 20/12/2026; o timer mora no estado e continua contando ao trocar de aba (regras em areas/foco.ts).
- **Recebe:** `FerramentasFoco(props { state, setState, s, onBack, focusDuration, setFocusDuration, minutes, focusRemainingSec, focusNotice, kind, text, onStartFocus, … (+7) })`.
- **Devolve:** `FerramentasFoco` (tela).
- **Conversa com:** importa `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `foco-total.ts`, `foco.ts`, `formatacao.ts`, `rolagem.ts`, `tutoriais.tsx`; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-menu.tsx` · 848 linhas · tela

- **Serve para:** Ferramentas → menu (grade/linhas de ferramentas): tela inicial da aba, com a ordem que a pessoa organizou, bloqueios do Simples no mesmo padrão visual das liberadas (mesma lista/grade, apagadinhos com cadeado e "toque para ver a prévia", sem seção separada) e baús.
- **Recebe:** `FerramentasMenu(FerramentasMenuProps (23 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasMenuProps` (tipo); `FerramentasMenu` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `ferramentas-ordem.ts`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `foco.ts`, `formatacao.ts`, `gamificacao.tsx`, `lista-minimalista.tsx`, `navegacao-e-voz.ts` e mais 4; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-ordem.ts` · 75 linhas · lógica

- **Serve para:** Ferramentas — ordem das ferramentas no menu, módulo puro separado de ferramentas.tsx na auditoria de 20/12/2026. Regra: nenhuma ferramenta é fixa — o Assistente também muda de posição (20/12/2026); sem ordem salva, nasce primeiro, como antes.
- **Recebe:** `orderToolsBySavedOrder(tools: T[]; toolOrder: string[])`; `orderSimpleTools(tools: T[]; simpleDefaultKeys: string[]; toolOrder: string[])`; `mergeToolOrder(allKeys: string[]; toolOrder: string[]; visibleKeys: string[])`.
- **Devolve:** `ToolWithKey` (tipo); `orderToolsBySavedOrder` → `T[]`; `orderSimpleTools` → `T[]`; `mergeToolOrder` → `string[]`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `ferramentas-menu.tsx`, `tests/regras-criticas.test.ts`.

#### `client/src/areas/ferramentas-quadro-detalhe.tsx` · 1061 linhas · tela

- **Serve para:** Ferramentas → quadro aberto: etapas empilhadas com cabeçalho colorido, cartões com arrastar, prioridade da matriz, etiquetas, agenda, etapas editáveis e excluir quadro.
- **Recebe:** `FerramentasQuadroDetalhe(FerramentasQuadroDetalheProps (90 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasQuadroDetalheProps` (tipo); `FerramentasQuadroDetalhe` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `compartilhado.tsx`, `diario-revisao.tsx`, `estado.ts`, `etiquetas.tsx`, `foco-do-dia-regras.ts`, `foco-do-dia.tsx`, `lista-minimalista.tsx`, `moedas.tsx`, `navegacao-e-voz.ts` e mais 2; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-quadros.tsx` · 233 linhas · tela

- **Serve para:** Ferramentas → Quadros (lista): um quadro para cada coisa da vida, criar quadro e abrir o quadro escolhido. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; estado local continua em Ferramentas e chega por props.
- **Recebe:** `FerramentasQuadros(FerramentasQuadrosProps (21 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasQuadrosProps` (tipo); `FerramentasQuadros` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `lista-minimalista.tsx`, `navegacao-e-voz.ts`, `quadros-regras.tsx`, `tutoriais.tsx`; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas-tarefas.tsx` · 705 linhas · tela

- **Serve para:** Ferramentas → Tarefas: matriz de Eisenhower com todos os cartões classificados de todos os quadros, calendário de prazos, criar/editar tarefa com as duas datas e etiquetas.
- **Recebe:** `FerramentasTarefas(FerramentasTarefasProps (49 campos, índice no arquivo dono))`.
- **Devolve:** `FerramentasTarefasProps` (tipo); `FerramentasTarefas` (tela).
- **Conversa com:** importa `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `foco-do-dia-regras.ts`, `foco-do-dia.tsx`, `lista-minimalista.tsx`, `metas-habitos.tsx`, `navegacao-e-voz.ts`, `quadros-regras.tsx` e mais 2; é importado por `ferramentas.tsx`.

#### `client/src/areas/ferramentas.tsx` · 553 linhas · tela

- **Serve para:** Aba Ferramentas — finanças, quadros/tarefas/matriz, atividades, foco, revisão, diário, Sua Vida em Semanas e Afiliados como ferramenta (20/12/2026: abre o mesmo programa do Eu → Geral; Comunidades mora na Praça, fora daqui).
- **Recebe:** `Ferramentas(props { state, setState, s, view, setView, v, boardId, setBoardId, id, focusDuration, setFocusDuration, minutes, … (+35) })`.
- **Devolve:** `Ferramentas` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `atividades-tipos.ts`, `atividades.tsx`, `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `diario-revisao.tsx`, `estado.ts`, `ferramentas-acoes-financas.ts`, `ferramentas-acoes-quadros.tsx`, `ferramentas-atividades.tsx` e mais 15; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/financas-regras.ts` · 382 linhas · régua/regra

- **Serve para:** Área: finanças — recorrentes, saldo atual × resultado do mês e próximos vencimentos. No aplicativo real: `finance_entries` e `recurring_series`; importação de planilha marca a origem.
- **Recebe:** `generateRecurringEntries(finances: FinEntry[]; fromKey: string; toKey: string)`; `simulationReferenceDate(key: string)`; `financeEntryDateKey(entry: FinEntry; simDate: string)`; `financeTotals(finances: FinEntry[]; simDate: string)`; `upcomingRecurring(finances: FinEntry[]; simDate: string; maxDays: number)`; `recurringFirstDate(simDate: string; recurDay: number)`; e mais 5 entrada(s) exportada(s).
- **Devolve:** `generateRecurringEntries` → `FinEntry[]`; `simulationReferenceDate` → `Date`; `financeEntryDateKey` → `string | null`; `FinanceTotals` (tipo); `financeTotals` → objeto { saldoAtual, entradasMes, saidasMes, resultadoMes, gastoHoje, monthLabel }; `UpcomingRecurring` (tipo); `upcomingRecurring` → `UpcomingRecurring[]`; `recurringFirstDate` → objeto { date, future }; `recurringDueText` → `string`; `CategorySpending` (tipo); `monthCategorySpending` → `CategorySpending[]`; `MonthSummary` (tipo); e mais 4 exportação(ões).
- **Conversa com:** importa `financas-tipos.ts`, `formatacao.ts`; é importado por `app-acoes-foco.ts`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-cobranca.ts`, `assistente-respostas.ts`, `eu-resumos.tsx`, `eu.tsx`, `ferramentas-acoes-financas.ts`, `ferramentas-financas.tsx`, `ferramentas-foco.tsx` e mais 9.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/financas-tipos.ts` · 29 linhas · tipos

- **Serve para:** Área: finanças — tipo do lançamento. No aplicativo real: `finance_entries` e `recurring_series`, sempre privados do dono.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `FinEntry` (tipo).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-voz-comandos.ts`, `estado.ts`, `eu-conta-backup.tsx`, `ferramentas-acoes-financas.ts`, `ferramentas-financas.tsx`, `financas-regras.ts`.

#### `client/src/areas/foco-do-dia-regras.ts` · 297 linhas · régua/regra

- **Serve para:** Foco do dia — regras (20/12/2026, pedido do Maurício): uma coisa importante por dia, ligada a uma tarefa ou hábito pendente que já existe — meta não entra na escolha (decisão do Maurício na mesma leva: foco do dia é coisa de hoje).
- **Recebe:** `dailyFocusForDate(focuses: DailyFocus[] | undefined; date: string)`; `upsertDailyFocus(focuses: DailyFocus[] | undefined; DailyFocus { date, kind, targetId, title, done, chargeTime })`; `removeDailyFocus(focuses: DailyFocus[] | undefined; date: string)`; `setDailyFocusDone(focuses: DailyFocus[] | undefined; date: string; done: boolean)`; `resolveDailyFocus(DailyFocusSource { boards, bigGoals, habits }; DailyFocus { date, kind, targetId, title, done, chargeTime })`; `dailyFocusChargeDue(DailyFocusSource { boards, bigGoals, habits }; focuses: DailyFocus[] | undefined; date: string; nowHour: number; nowMinute)`; e mais 4 entrada(s) exportada(s).
- **Devolve:** `DailyFocusKind` (tipo); `DailyFocus` (tipo); `DAILY_FOCUS_KIND_LABEL`; `DEFAULT_DAILY_FOCUS_CHARGE_TIME`; `DAILY_FOCUS_CHARGE_TIMES`; `dailyFocusForDate` → `DailyFocus | null`; `upsertDailyFocus` → `DailyFocus[]`; `removeDailyFocus` → `DailyFocus[]`; `setDailyFocusDone` → `DailyFocus[]`; `DailyFocusSource` (tipo); `ResolvedDailyFocus` (tipo); `resolveDailyFocus` → objeto { focus, title, kindLabel, done, exists, detail }; e mais 7 exportação(ões).
- **Conversa com:** importa `acesso.ts`, `formatacao.ts`; é importado por `app-acoes-assistente.ts`, `app-acoes-foco.ts`, `app-acoes-rotina.ts`, `app-assistente-avisos.ts`, `assistente-abertura-resumo.ts`, `assistente-cobranca.ts`, `diario-revisao.tsx`, `estado.ts`, `ferramentas-foco.tsx`, `ferramentas-menu.tsx` e mais 9.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/foco-do-dia.tsx` · 750 linhas · tela

- **Serve para:** Foco do dia — ferramenta e linha dentro do card inicial da Hoje (20/12/2026, pedido do Maurício): uma coisa importante por dia, ligada a tarefa ou hábito que já existe. No Simples, bloqueado com cadeado até ser escolhido num baú do gratuito (linha e botãozinho dos cards abrem a prévia).
- **Recebe:** `DailyFocusCheckButton(props { done, title, kind, onToggleDone })`; `DailyFocusSelectButton(props { title, kind, selected, onSelect, locked })`; `DailyFocusNowButton(props { title, kind, onFocusNow })`; `DailyFocusLine(props { state, onOpen, onToggleDone, onFocusNow })`; `FocoDoDia(props { state, setState, s, onBack, onToggleDone, onFocusNow })`.
- **Devolve:** `DailyFocusCheckButton` (tela); `DailyFocusSelectButton` (tela); `DailyFocusNowButton` (tela); `DailyFocusLine` (tela); `FocoDoDia` (tela).
- **Conversa com:** importa `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `foco-do-dia-regras.ts`, `previa-bloqueada.tsx`, `rolagem.ts`, `tutoriais.tsx`; é importado por `ferramentas-quadro-detalhe.tsx`, `ferramentas-tarefas.tsx`, `ferramentas.tsx`, `habitos-tela.tsx`, `hoje-bloco-corrente.tsx`, `hoje-bloco-tarefas.tsx`, `hoje.tsx`.

#### `client/src/areas/foco-total-aviso.tsx` · 203 linhas · tela

- **Serve para:** Área: foco total no Pomodoro — a lista do que desligar no celular e o aviso antes de começar o ciclo (regras e texto honesto em areas/foco-total.ts). A mesma lista aparece no aviso, marcável item a item, e na Personalização, só para ler.
- **Recebe:** `FocusTotalChecklist(props { checkable })`; `FocusTotalPrompt(props { minutes, linkTitle, mode, onConfirm, onCancel })`.
- **Devolve:** `FocusTotalChecklist` (tela); `FocusTotalPrompt` (tela).
- **Conversa com:** importa `foco-total.ts`; é importado por `app-sobreposicoes.tsx`, `eu-personalizacao.tsx`.

#### `client/src/areas/foco-total.ts` · 87 linhas · lógica

- **Serve para:** Área: foco total no Pomodoro (Foco rápido) — regras. Pedido do Maurício (20/12/2026): ao ativar o Pomodoro, a pessoa entra em foco total, sem notificação chamando: o que der para desativar automático, desativa; o que não der, o aplicativo avisa antes de começar, com a lista do que ela pode fazer no celular para desativar.
- **Recebe:** `focusTotalMode(state: SimState)`; `focusTotalSilences(state: SimState)`.
- **Devolve:** `FocusTotalMode` (tipo); `focusTotalMode` → `FocusTotalMode`; `focusTotalSilences` → `boolean`; `FocusTotalStep` (tipo); `FOCUS_TOTAL_CHECKLIST`; `FOCUS_TOTAL_VOICE_NOTICE`.
- **Conversa com:** importa `estado.ts`; é importado por `App.tsx`, `app-acoes-foco.ts`, `app-assistente-avisos.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `eu-personalizacao.tsx`, `ferramentas-foco.tsx`, `foco-total-aviso.tsx`, `tests/auditoria.test.ts`.

#### `client/src/areas/foco.ts` · 189 linhas · lógica

- **Serve para:** Área: foco rápido (Pomodoro) — sessão, timer e regras. seedFocusSessions é SIMULAÇÃO. Regra que não muda: não conclui antes do tempo; parar antes é cancelar sem registro.
- **Recebe:** `seedFocusSessions()`; `focusMonthStats(sessions: FocusSession[]; ref: Date)`; `focusDayStats(sessions: FocusSession[]; simDate: string)`; `focusStarted(base: SimState; minutes: number; dailyFocus: FocusDailyLink | null)`; `focusPaused(base: SimState)`; `focusResumed(base: SimState)`; e mais 1 entrada(s) exportada(s).
- **Devolve:** `FocusSession` (tipo); `FocusDailyLink` (tipo); `FocusTimer` (tipo); `FOCUS_DURATIONS`; `seedFocusSessions` → `FocusSession[]`; `focusMonthStats` → objeto { count, minutes }; `focusDayStats` → objeto { count, minutes }; `focusStarted` → objeto { ...spread, focusTimer }; `focusPaused` → objeto { ...spread, focusTimer }; `focusResumed` → objeto { ...spread, focusTimer }; `focusCompleted` → objeto { next, session, points, dailyFocus }.
- **Conversa com:** importa `estado.ts`, `formatacao.ts`, `moedas.tsx`, `recompensas.ts`; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-assistente.ts`, `app-acoes-foco.ts`, `app-assistente-avisos.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-respostas.ts`, `estado.ts` e mais 7.

#### `client/src/areas/frase-revisao.ts` · 224 linhas · lógica

- **Serve para:** Frase/reflexão da Revisão do dia (20/12/2026, pedido do Maurício): saiu do card inicial da Hoje e mora aqui, ligada a como foi o dia da pessoa.
- **Recebe:** `reviewReflection(ReflectionSource { reviews, dailyFocuses, habits }; date: string; simDate: string)`.
- **Devolve:** `ReflectionTheme` (tipo); `REFLECTION_QUOTES`; `ReviewReflection` (tipo); `ReflectionSource` (tipo); `reviewReflection` → objeto { quote, author, theme, heading, bridge, basedOnDate }.
- **Conversa com:** importa `foco-do-dia-regras.ts`, `formatacao.ts`, `revisao-regras.ts`; é importado por `diario-revisao.tsx`, `tests/auditoria.test.ts`.

#### `client/src/areas/quadros-regras.tsx` · 368 linhas · régua/regra

- **Serve para:** Área: tarefas e quadros — cartão, quadro, etapas, matriz (quadrantes), prazo para realizar e prazo fatal. No aplicativo real: `boards`, `board_stages`, `cards`.
- **Recebe:** `quadrantFlags(key: QuadrantKey)`; `ensureQuadrant(BoardCard { id, title, col, quadrant, urgent, important, dueToday, doneDate, scheduledDate, scheduledTime, inAgenda, fatalDeadline, bigGoalId, labels })`; `flagsLabel(key: QuadrantKey)`; `formatTimeLabel(time: string)`; `scheduledLabel(BoardCard { id, title, col, quadrant, urgent, important, dueToday, doneDate, scheduledDate, scheduledTime, inAgenda, fatalDeadline, bigGoalId, labels }; simDate: string)`; `fatalDays(BoardCard { id, title, col, quadrant, urgent, important, dueToday, doneDate, scheduledDate, scheduledTime, inAgenda, fatalDeadline, bigGoalId, labels }; simDate: string)`; e mais 13 entrada(s) exportada(s).
- **Devolve:** `ColKey` (tipo); `BoardStage` (tipo); `QuadrantKey` (tipo); `DEFAULT_QUADRANT`; `QUADRANTS`; `quadrantFlags` → objeto { urgent, important }; `ensureQuadrant` → objeto { ...spread, quadrant, ...spread }; `flagsLabel` → `string`; `formatTimeLabel` → `string | null`; `scheduledLabel` → `string | null`; `fatalDays` → `number | null`; `shortDateLabel` → `string`; e mais 18 exportação(ões).
- **Conversa com:** importa `formatacao.ts`, `navegacao-e-voz.ts`; é importado por `app-abas.tsx`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-revisao-passo.ts`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-cobranca.ts`, `assistente-respostas.ts`, `busca.tsx` e mais 24.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/respiracao.tsx` · 226 linhas · tela

- **Serve para:** Respiração guiada — módulo próprio (20/12/2026), usado depois do quadro da Sua Vida em Semanas: 1 minuto de inspira 4, segura 4, expira devagar 6, com o gráfico da onda da respiração, o orbe expandindo e encolhendo no ritmo e uma afirmação positiva trocando a cada ciclo.
- **Recebe:** `BreathingPause()`.
- **Devolve:** `BreathingPause` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `vida-em-quadrinhos.tsx`.

#### `client/src/areas/revisao-regras.ts` · 178 linhas · régua/regra

- **Serve para:** Área: diário e revisão do dia — tipo, rascunho e leitura. seedReviews é SIMULAÇÃO. No aplicativo real: `daily_reviews`.
- **Recebe:** `reviewReminderMinutes(time: string | undefined)`; `reviewReminderDue(props { enabled, time, hasReviewToday, alreadyShownToday, nowMinutes })`; `reviewDateLabel(key: string; refKey: string)`; `blankReview(date: string)`; `seedReviews()`.
- **Devolve:** `REVIEW_PLANNED_LABEL`; `REVIEW_PLANNED_SHORT`; `DEFAULT_REVIEW_REMINDER_TIME`; `reviewReminderMinutes` → `number`; `reviewReminderDue` → `boolean`; `ReviewEntry` (tipo); `reviewDateLabel` → `string`; `ReviewDraft` (tipo); `blankReview` → objeto { date, energy, mood, planned, worthRepeating, madeEasier, dontRepeat, workedWell, nextStep, notes }; `seedReviews` → `ReviewEntry[]`.
- **Conversa com:** importa `formatacao.ts`; é importado por `app-assistente-avisos.ts`, `app-revisao-passo.ts`, `app-voz-comandos.ts`, `assistente-conversa.tsx`, `assistente-respostas.ts`, `busca.tsx`, `diario-revisao.tsx`, `estado.ts`, `ferramentas-financas.tsx`, `ferramentas-menu.tsx` e mais 6.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/tarefas-concluidas-regras.ts` · 138 linhas · régua/regra

- **Serve para:** Área: tarefas concluídas — regras puras da página própria (decisão de 20/12/2026: concluída não fica mais listada na tela de Tarefas, para a lista não virar mil itens; mora numa página separada, aberta pelo link "Clique aqui para ver as tarefas concluídas", com filtro por mês, etiqueta, classificação da matriz e área/quadro).
- **Recebe:** `doneTaskMonthKey(card: BoardCard)`; `doneTaskMonthLabel(monthKey: string)`; `doneTaskDateLabel(card: BoardCard)`; `filterDoneTasks(tasks: DoneTask[]; DoneTaskFilters { month, label, quadrant, area })`; `doneTaskFilterOptions(tasks: DoneTask[])`.
- **Devolve:** `DoneTask` (tipo); `DoneTaskFilters` (tipo); `DONE_TASK_FILTERS_ALL`; `doneTaskMonthKey` → `string`; `doneTaskMonthLabel` → `string`; `doneTaskDateLabel` → `string`; `filterDoneTasks` → `DoneTask[]`; `DoneTaskFilterOption` (tipo); `doneTaskFilterOptions` → objeto { months, labels, quadrants, areas }.
- **Conversa com:** importa `quadros-regras.tsx`; é importado por `tarefas-concluidas.tsx`, `tests/regras-criticas.test.ts`.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/tarefas-concluidas.tsx` · 304 linhas · tela

- **Serve para:** Área: página das tarefas concluídas (decisão de 20/12/2026). A tela de Tarefas não lista mais as concluídas — com o tempo seriam mil itens empurrando o que falta fazer.
- **Recebe:** `TarefasConcluidas(props { doneTasks, simDate, simpleMode, Tarefas, listMode, onBack, onReopen, boardId, card, onDelete, confirmDeleteCardId, setConfirmDeleteCardId, … (+1) })`.
- **Devolve:** `TarefasConcluidas` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `etiquetas.tsx`, `lista-minimalista.tsx`, `quadros-regras.tsx`, `tarefas-concluidas-regras.ts`, `tutoriais.tsx`; é importado por `ferramentas.tsx`.

#### `client/src/areas/vida-em-quadrinhos.tsx` · 997 linhas · tela

- **Serve para:** Área: Sua Vida em Semanas (Ferramentas). Adaptada do espaço "Sua Vida em Semanas" do Maurício para a identidade clean do Seu Ritmo, mantendo a ideia do projeto: preencher a quantidade de vida da pessoa — cada quadradinho é uma semana, cada linha é um ano, as fases da vida têm cor própria e os contadores mostram dias vividos e dias pela frente.
- **Recebe:** `sanitizeLifeSquares(raw: unknown)`; `lifeSquaresStats(LifeSquaresSettings { birthDate, exact, lifeYears, adolescenciaStart, faculdadeStart, juventudeStart, trabalhoStart, aposentadoriaStart }; todayISO: string; forceYears: number)`; `lifePhaseColorForAge(settings: LifeSquaresSettings | null; age: number)`; `formatLifeNumber(n: number)`; `VidaEmQuadrinhos(props { settings, todayISO, onSave, onClear, blockOrder, onBlockOrderChange, nextOrder })`.
- **Devolve:** `LifeSquaresSettings` (tipo); `LIFE_SQUARES_CUTS`; `LifeSquaresStats` (tipo); `sanitizeLifeSquares` → objeto { birthDate, exact, lifeYears, adolescenciaStart, faculdadeStart, juventudeStart, trabalhoStart, aposentadoriaStart }; `lifeSquaresStats` → objeto { ageYears, ageMonths, ageDays, daysLived, totalDays, daysRemaining, weeksLived, totalWeeks, weeksRemaining, currentWeekIndex, percentLived, endDate }; `lifePhaseColorForAge` → `string`; `formatLifeNumber` → `string`; `VidaEmQuadrinhos` (tela).
- **Conversa com:** importa `blocos-ordenaveis.tsx`, `respiracao.tsx`; é importado por `estado.ts`, `ferramentas-menu.tsx`, `ferramentas.tsx`, `hoje-bloco-corrente.tsx`, `hoje-paineis-nos.tsx`, `hoje.tsx`, `paineis-saldo-social.tsx`, `simulacao-estado.ts`.

## Juntos e social (pessoas reais no aplicativo real)

#### `client/src/areas/desafios-formulario.tsx` · 766 linhas · tela

- **Serve para:** Desafios → formulário de novo desafio: jeito de criar (missão por tempo/atividade ou desafio com amigos), duração, atividade, meta, regularidade e chamar amigos, com campos personalizáveis terminando em adicionar um novo.
- **Recebe:** `DesafiosFormulario(DesafiosFormularioProps (56 campos, índice no arquivo dono))`.
- **Devolve:** `DesafiosFormularioProps` (tipo); `DesafiosFormulario` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `desafios-regras.ts`, `estado.ts`, `juntos-pessoas.tsx`; é importado por `desafios.tsx`.

#### `client/src/areas/desafios-lista.tsx` · 250 linhas · tela

- **Serve para:** Desafios → lista: nenhum rolando, rolando agora com progresso de cada participante, resgatar bônus, compartilhar vitória e desafios encerrados. Submódulo extraído de desafios.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam em desafios.tsx e chegam por props.
- **Recebe:** `DesafiosLista(DesafiosListaProps { active, formOpen, setFormOpen, state, justClaimed, participantRow, registerCustomDay, shareChallengeWin, setState, past, claimBonus })`.
- **Devolve:** `DesafiosListaProps` (tipo); `DesafiosLista` (tela).
- **Conversa com:** importa `desafios-regras.ts`, `estado.ts`, `etiquetas.tsx`, `rolagem.ts`; é importado por `desafios.tsx`.

#### `client/src/areas/desafios-regras.ts` · 470 linhas · régua/regra

- **Serve para:** Área: desafios entre amigos — regras, períodos, métricas e progresso. seedChallenges é SIMULAÇÃO. No aplicativo real: `challenges` e `challenge_participants`; o progresso lê a métrica da área dona por serviço, sem escrever nela.
- **Recebe:** `questTargetFor(metric: (typeof CHALLENGE_METRICS)[number]; period: ChallengePeriod; periodDays: number)`; `challengeMetricDef(metric: ChallengeMetric)`; `challengePeriodDef(period: ChallengePeriod)`; `challengePeriodEnd(period: ChallengePeriod; start: string; periodDays: number)`; `challengeBonusForDays(days: number)`; `customMetricTarget(period: ChallengePeriod; periodDays: number)`; e mais 18 entrada(s) exportada(s).
- **Devolve:** `ChallengeParticipant` (tipo); `ChallengePeriod` (tipo); `ChallengeMetric` (tipo); `FriendChallenge` (tipo); `CHALLENGE_PERIODS`; `CHALLENGE_METRICS`; `questTargetFor` → `number`; `CHALLENGE_ACTIVITY_METRICS` (de `CHALLENGE_METRICS.filter(...)`); `challengeMetricDef`; `challengePeriodDef`; `challengePeriodEnd` → `string`; `challengeBonusForDays` → `number`; e mais 21 exportação(ões).
- **Conversa com:** importa `atividades-regras.ts`, `estado.ts`, `formatacao.ts`; é importado por `app-acoes-atividades.ts`, `app-acoes-foco.ts`, `app-nucleo.ts`, `app-revisao-passo.ts`, `app-voz-comandos.ts`, `assistente-cobranca.ts`, `assistente-respostas.ts`, `desafios-formulario.tsx`, `desafios-lista.tsx`, `desafios.tsx` e mais 10.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/desafios.tsx` · 621 linhas · tela

- **Serve para:** Desafios entre amigos — tela dentro do Juntos. Regras em areas/desafios-regras.ts.
- **Recebe:** `ChallengesSection(props { state, setState, s, onCheer, id, message, onOpenProfile, Desafio, createNonce, onCreateConsumed })`.
- **Devolve:** `ChallengesSection` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `atividades-regras.ts`, `compartilhado.tsx`, `desafios-formulario.tsx`, `desafios-lista.tsx`, `desafios-regras.ts`, `estado.ts`, `pessoas.tsx`, `recompensas.ts`, `tutoriais.tsx`; é importado por `juntos.tsx`.

#### `client/src/areas/jogos.tsx` · 750 linhas · tela

- **Serve para:** Jogos — duelo de quiz entre pessoas e Verdadeiro ou Mito (areas/verdadeiro-ou-mito.tsx). QUIZ_BANK é conteúdo de exemplo da simulação; no aplicativo real vira conteúdo versionado no servidor (`quiz_duels`).
- **Recebe:** `quizHash(text: string)`; `buildQuizQuestions(theme: string; difficulty: QuizDifficulty; seed: string)`; `JogosSection(props { state, setState, s, onOpenProfile, id })`.
- **Devolve:** `QuizDifficulty` (tipo); `QuizMode` (tipo); `QuizQuestion` (tipo); `QuizChallenge` (tipo); `QUIZ_BANK`; `QUIZ_THEMES` (de `Object.keys(...)`); `QUIZ_DIFFICULTIES`; `quizHash` → `number`; `buildQuizQuestions` → `QuizQuestion[]`; `JogosSection` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `categorias.tsx`, `compartilhado.tsx`, `estado.ts`, `tutoriais.tsx`, `verdadeiro-ou-mito.tsx`; é importado por `estado.ts`, `juntos.tsx`, `simulacao-estado.ts`, `verdadeiro-ou-mito.tsx`.

#### `client/src/areas/juntos-cartoes.tsx` · 464 linhas · tela

- **Serve para:** Juntos → cartões de pessoa e de postagem própria, chip de pessoa e leitura de foto escolhida reduzida no cliente (no real, foto vira arquivo próprio com chave no registro).
- **Recebe:** `FriendCard(props { friend, onCheer, id, message, onConnect, compact, onOpenProfile, onPrivate, friends, myInitials, myPhoto, Simples, … (+1) })`; `OwnPostCard(props { post, state, onDelete, id, onSetLabels, postId, selected, allLabels, compact, onOpenProfile })`; `PeopleChip(props { active, onClick, ariaLabel, children })`; `fileToPhotoDataUrl(file: File)`.
- **Devolve:** `FriendCard` (tela); `OwnPostCard` (tela); `PeopleChip` (tela); `fileToPhotoDataUrl` → `Promise<string | null>`.
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `gamificacao.tsx`, `juntos-incentivos.tsx`, `pessoas.tsx`; é importado por `juntos-pessoas.tsx`.

#### `client/src/areas/juntos-incentivos.tsx` · 391 linhas · tela

- **Serve para:** Juntos → incentivos recebidos e controles de parabéns/comentário: um toque por tipo, comentário continua aberto depois do parabéns. Submódulo extraído de juntos-pessoas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta.
- **Recebe:** `ReceivedCheers(props { friend, friends, onOpenProfile, id })`; `CheerControls(props { friend, onCheer, id, message, onConnect, compact, onPrivate, hoje, detailsOpen, onToggleDetails, myInitials, myPhoto, … (+2) })`.
- **Devolve:** `ReceivedCheers` (tela); `CheerControls` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `moedas.tsx`, `pessoas-reconhecimento.tsx`, `pessoas.tsx`; é importado por `juntos-cartoes.tsx`, `juntos-pessoas.tsx`.

#### `client/src/areas/juntos-perfil.tsx` · 831 linhas · tela

- **Serve para:** Juntos → perfil de uma pessoa: conquistas, elogios, depoimentos, conectar, bloquear/denunciar e mensagem privada. Perfil público nunca mostra finanças, metas nem hábitos.
- **Recebe:** `TestimonialsSection(props { state, testimonials, personName, perfil, onWrite, text, onDelete, id, onOpenProfile })`; `PersonProfile(props { friend, onBack, onRequestConnection, id, onCancelConnection, onDisconnect, onToggleClose, onCompliment, friendId, typeKey, state, onSendPrivate, … (+12) })`.
- **Devolve:** `TestimonialsSection` (tela); `PersonProfile` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades.tsx`, `estado.ts`, `gamificacao.tsx`, `moedas.tsx`, `pessoas-reconhecimento.tsx`, `pessoas.tsx`, `seguranca.tsx`; é importado por `juntos-pessoas.tsx`.

#### `client/src/areas/juntos-pessoas.tsx` · 6 linhas · tela

- **Serve para:** Juntos — peças de pessoa e postagem: elogios recebidos, incentivar, cartão da pessoa, perfil público e depoimentos. Perfil público nunca mostra finanças, metas nem hábitos.
- **Recebe:** nada exportado — efeito de abertura/teste (ver Serve para).
- **Devolve:** `ReceivedCheers` de `./juntos-incentivos` (reexportado); `CheerControls` de `./juntos-incentivos` (reexportado); `FriendCard` de `./juntos-cartoes` (reexportado); `OwnPostCard` de `./juntos-cartoes` (reexportado); `PeopleChip` de `./juntos-cartoes` (reexportado); `fileToPhotoDataUrl` de `./juntos-cartoes` (reexportado); `TestimonialsSection` de `./juntos-perfil` (reexportado); `PersonProfile` de `./juntos-perfil` (reexportado).
- **Conversa com:** importa `juntos-cartoes.tsx`, `juntos-incentivos.tsx`, `juntos-perfil.tsx`; é importado por `comunidades-formulario.tsx`, `comunidades.tsx`, `desafios-formulario.tsx`, `eu-configuracoes.tsx`, `eu-perfil.tsx`, `hoje-blocos-movimento.tsx`, `juntos.tsx`.

#### `client/src/areas/juntos.tsx` · 1190 linhas · tela

- **Serve para:** Aba Juntos — Vitórias, Desafios e Jogos. No Simples, Vitórias abre e Desafios/Jogos aparecem bloqueados como versão paga, sem sumir (20/12/2026).
- **Recebe:** `Juntos(props { state, onCheer, id, message, onConnectFriend, onGoHoje, setState, s, partes, part, onPartChange, menu, … (+18) })`.
- **Devolve:** `Juntos` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `compartilhado.tsx`, `comunidades.tsx`, `desafios-regras.ts`, `desafios.tsx`, `estado.ts`, `evolucao.tsx`, `habitos-tipos.tsx`, `jogos.tsx`, `juntos-pessoas.tsx` e mais 6; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/mensagens.tsx` · 789 linhas · tela

- **Serve para:** Mensagens privadas e caixa de avisos. No aplicativo real: `messages` e `notifications`, com bloqueio valendo para os dois lados.
- **Recebe:** `PrivateMessagesArea(props { state, initialPersonId, onClose, onOpenPersonProfile, id, onSendPrivate, personId, text, onMarkPrivateRead, onDeleteConversation, typingPersonId, onSelectPerson })`; `MessagesInbox(props { state, onClose, onOpenProfile, onOpenPersonProfile, id, onOpenTopic, communityId, topicId, onGoJuntos, onOpenAssistant, null, onOpenPrivate, … (+1) })`.
- **Devolve:** `PrivateMessagesArea` (tela); `MessagesInbox` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades.tsx`, `estado.ts`, `pessoas-reconhecimento.tsx`, `pessoas.tsx`; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/pessoas-reconhecimento.tsx` · 204 linhas · tela

- **Serve para:** Área: pessoas — preferências de ordenação, elogios e selos de perfil. SEED_COMPLIMENTS é SIMULAÇÃO. No aplicativo real: `compliments`, `friendships` e `user_badges`.
- **Recebe:** `withSeedCompliments(friends: Friend[])`; `complimentTotal(friend: Friend)`; `profileBadges(friend: Friend)`.
- **Devolve:** `PeopleFirst` (tipo); `PeoplePrefs` (tipo); `DEFAULT_PEOPLE_PREFS`; `WIN_TYPE_LABELS`; `CHEER_PHRASES`; `COMPLIMENT_TYPES`; `SEED_COMPLIMENTS`; `withSeedCompliments` → `Friend[]`; `complimentTotal` → `number`; `COMPLIMENT_BADGES`; `ProfileBadge` (tipo); `profileBadges` → objeto { badges, nextComplimentBadge }.
- **Conversa com:** importa `gamificacao.tsx`, `habitos-tipos.tsx`, `pessoas.tsx`, `selos.tsx`; é importado por `app-nucleo.ts`, `assistente-respostas.ts`, `estado.ts`, `eu-perfil.tsx`, `eu-resumos.tsx`, `eu.tsx`, `evolucao.tsx`, `hoje-paineis-nos.tsx`, `juntos-incentivos.tsx`, `juntos-perfil.tsx` e mais 5.

#### `client/src/areas/pessoas.tsx` · 225 linhas · tela

- **Serve para:** Área: pessoas e vitrine social — tipos de pessoa, postagem, mensagem privada e depoimento. As sementes SEED_* são SIMULAÇÃO: no aplicativo real somem e entram usuários, `posts`, `messages` e `testimonials` de verdade.
- **Recebe:** `friendInterests(Friend (31 campos, índice no arquivo dono))`; `interestIcon(label: string)`; `friendPostPhoto(Friend (31 campos, índice no arquivo dono))`.
- **Devolve:** `ReceivedCheer` (tipo); `Friend` (tipo); `PERSON_INTERESTS`; `SEED_INTERESTS`; `friendInterests` → `string[]`; `interestIcon` → `LucideIcon`; `POST_PHOTOS`; `friendPostPhoto` → `{ src: string; position: string } | null`; `PrivateMessage` (tipo); `SEED_PRIVATE_MESSAGES`; `Testimonial` (tipo); `SEED_TESTIMONIALS`; e mais 2 exportação(ões).
- **Conversa com:** importa `habitos-tipos.tsx`, `navegacao-e-voz.ts`, `assets/post-ana-corrida.jpg`, `assets/post-carlos-leitura.jpg`, `assets/post-julia-treino.jpg`, `assets/post-mariana-caminhada.jpg`, `assets/post-pedro-meditacao.jpg`, `assets/post-rafael-leitura.jpg`, `assets/post-sofia-diario.jpg`; é importado por `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-sobreposicoes.tsx`, `desafios.tsx`, `estado.ts`, `eu-configuracoes.tsx`, `eu-resumos.tsx`, `evolucao.tsx`, `hoje-tela.tsx`, `juntos-cartoes.tsx` e mais 8.

#### `client/src/areas/seguranca.tsx` · 436 linhas · tela

- **Serve para:** Área: social seguro — bloquear, denunciar, moderação e anti-golpe no Marketplace. Nasceu separada por áreas (bastidores para o sócio): aqui moram os tipos, os motivos de denúncia e as peças de tela; quem guarda no estado é o App (blockedPeople/safetyReports dentro do estado único versionado).
- **Recebe:** `ReportSheet(props { targetKind, targetLabel, onClose, onSubmit, reason, detail })`; `BlockConfirmSheet(props { personName, onClose, onConfirm })`; `MarketplaceSafetyTip()`; `SafetySettingsSection(props { blockedPeople, id, name, reports, onUnblock, onOpenProfile })`.
- **Devolve:** `ReportTargetKind` (tipo); `SafetyReport` (tipo); `REPORT_REASONS`; `REPORT_KIND_LABEL`; `ANTI_SCAM_TIPS`; `ReportSheet` (tela); `BlockConfirmSheet` (tela); `MarketplaceSafetyTip` (tela); `SafetySettingsSection` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-acoes-sociais.ts`, `app-sobreposicoes.tsx`, `estado.ts`, `eu-configuracoes.tsx`, `juntos-perfil.tsx`, `marketplace.tsx`.

#### `client/src/areas/verdadeiro-ou-mito.tsx` · 892 linhas · tela

- **Serve para:** Jogos — Verdadeiro ou Mito: cartas de saúde, treino e hábitos para arrastar (direita = verdadeiro, esquerda = mito), com a explicação logo depois de cada resposta, para aprender jogando.
- **Recebe:** `truthMythRoundSize(category: TruthMythCategory)`; `buildTruthMythDeck(category: TruthMythCategory; seed: string; count: number)`; `truthMythPoints(myScore: number; opponentScore: number | null)`; `VerdadeiroOuMitoSection(props { state, setState, s })`.
- **Devolve:** `TruthMythCategory` (tipo); `TruthMythCard` (tipo); `TruthMythGame` (tipo); `TRUTH_MYTH_CATEGORIES`; `TRUTH_MYTH_CARDS`; `TRUTH_MYTH_ROUND_SIZE`; `truthMythRoundSize` → `number`; `buildTruthMythDeck` → `TruthMythCard[]`; `truthMythPoints` → `number`; `VerdadeiroOuMitoSection` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `jogos.tsx`; é importado por `estado.ts`, `jogos.tsx`, `simulacao-estado.ts`, `tests/regras-criticas.test.ts`.

## Praça: Comunidades e Marketplace (pessoas reais no aplicativo real)

#### `client/src/areas/comunidades-detalhe.tsx` · 863 linhas · tela

- **Serve para:** Praça → dentro da comunidade: capa, membros, etiquetas, enquete, tópicos, criar tópico/enquete, participar/sair, editar e excluir comunidade. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props.
- **Recebe:** `ComunidadeDetalhe(ComunidadeDetalheProps (58 campos, índice no arquivo dono))`.
- **Devolve:** `ComunidadeDetalheProps` (tipo); `ComunidadeDetalhe` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `categorias.tsx`, `compartilhado.tsx`, `comunidades-formulario.tsx`, `comunidades-tipos.ts`, `estado.ts`, `etiquetas.tsx`, `gamificacao.tsx`, `lista-minimalista.tsx`; é importado por `comunidades.tsx`.

#### `client/src/areas/comunidades-exemplos.ts` · 278 linhas · lógica

- **Serve para:** SIMULAÇÃO: comunidades, tópicos e enquetes de exemplo do fórum. No aplicativo real este arquivo some; o conteúdo vem de `communities`/`topics`/`comments`/`polls`.
- **Recebe:** `seedCommunities()`.
- **Devolve:** `DEFAULT_COMMUNITY_CATEGORIES`; `COMMUNITY_COLORS`; `COMMUNITY_NAME_IDEAS`; `seedCommunities` → `Community[]`.
- **Conversa com:** importa `comunidades-tipos.ts`; é importado por `app-voz-comandos.ts`, `comunidades-formulario.tsx`, `comunidades-lista.tsx`, `simulacao-estado.ts`.

#### `client/src/areas/comunidades-formulario.tsx` · 440 linhas · tela

- **Serve para:** Praça — formulário e peças de comunidade: autor, iconezinho, pilha de membros e o formulário de criar/editar comunidade. Separado de comunidades.tsx na auditoria de 20/12/2026, com conteúdo idêntico: a tela da Praça importa daqui e reexporta para quem já importava de comunidades.tsx.
- **Recebe:** `communityAuthor(state: SimState; authorId: string)`; `CommunityTile(props { community, size })`; `MemberStack(props { state, memberIds, onOpenProfile, id })`; `CommunityForm(props { title, submitLabel, categories, initial, showIdeas, onSubmit, values, onCancel })`.
- **Devolve:** `PeopleQuickFilter` (tipo); `communityAuthor` → objeto { name, initials, color, isMe }; `CommunityTile` (tela); `MemberStack` (tela); `CommunityFormValues` (tipo); `COMMUNITY_ICON_OPTIONS`; `CommunityForm` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades-exemplos.ts`, `comunidades-tipos.ts`, `estado.ts`, `habitos-tipos.tsx`, `juntos-pessoas.tsx`, `quadros-regras.tsx`; é importado por `app-nucleo.ts`, `comunidades-detalhe.tsx`, `comunidades-lista.tsx`, `comunidades-topico.tsx`, `comunidades.tsx`.

#### `client/src/areas/comunidades-lista.tsx` · 451 linhas · tela

- **Serve para:** Praça → lista de comunidades: busca, minhas comunidades e outras, lista simples ou cartão, criar comunidade e alternar Fórum × Marketplace. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props.
- **Recebe:** `ComunidadesLista(ComunidadesListaProps (21 campos, índice no arquivo dono))`.
- **Devolve:** `ComunidadesListaProps` (tipo); `ComunidadesLista` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `compartilhado.tsx`, `comunidades-exemplos.ts`, `comunidades-formulario.tsx`, `comunidades-pecas.tsx`, `comunidades-tipos.ts`, `estado.ts`, `lista-minimalista.tsx`, `marketplace.tsx`, `navegacao-e-voz.ts` e mais 2; é importado por `comunidades.tsx`.

#### `client/src/areas/comunidades-pecas.tsx` · 82 linhas · tela

- **Serve para:** Praça → peças: filtro de comunidades e botões de troca Comunidades × Marketplace, um desenho só em cima e embaixo. Submódulo extraído de comunidades.tsx em 20/12/2026, conteúdo idêntico.
- **Recebe:** `BotoesTrocaPraca(props { part, simpleMode, communitiesCount, listingsCount, onSwitch, next, o, embaixo })`.
- **Devolve:** `CommunityFilter` (tipo); `BotoesTrocaPraca` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `navegacao-e-voz.ts`, `previa-bloqueada.tsx`; é importado por `comunidades-lista.tsx`, `comunidades.tsx`.

#### `client/src/areas/comunidades-tipos.ts` · 74 linhas · tipos

- **Serve para:** Área: comunidades — tipos do fórum (tópico, comentário, enquete, comunidade). No aplicativo real: `communities`, `topics`, `comments`, `polls`.
- **Recebe:** `topicSubjects(CommunityTopic { id, title, body, subjects, image, authorId, whenLabel, likes, likedByMe, comments })`.
- **Devolve:** `CommunityComment` (tipo); `CommunityTopic` (tipo); `CommunityPoll` (tipo); `Community` (tipo); `topicSubjects` → `string[]`.
- **Conversa com:** importa `categorias.tsx`, `habitos-tipos.tsx`; é importado por `app-voz-comandos.ts`, `busca.tsx`, `comunidades-detalhe.tsx`, `comunidades-exemplos.ts`, `comunidades-formulario.tsx`, `comunidades-lista.tsx`, `comunidades-topico.tsx`, `comunidades.tsx`, `estado.ts`, `hoje-blocos-movimento.tsx` e mais 2.

#### `client/src/areas/comunidades-topico.tsx` · 391 linhas · tela

- **Serve para:** Praça → dentro do tópico (o fórum): título, assuntos, enquete, comentários com foto, curtir, responder e excluir o próprio comentário/tópico. Submódulo extraído de comunidades.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado e handlers continuam no arquivo de origem e chegam por props.
- **Recebe:** `ComunidadeTopico(ComunidadeTopicoProps (23 campos, índice no arquivo dono))`.
- **Devolve:** `ComunidadeTopicoProps` (tipo); `ComunidadeTopico` (tela).
- **Conversa com:** importa `categorias.tsx`, `compartilhado.tsx`, `comunidades-formulario.tsx`, `comunidades-tipos.ts`, `estado.ts`; é importado por `comunidades.tsx`.

#### `client/src/areas/comunidades.tsx` · 627 linhas · tela

- **Serve para:** Comunidades — fórum: lista, formulário de comunidade e tela das comunidades. Categorias em areas/categorias.tsx; segurança em areas/seguranca.tsx.
- **Recebe:** `Comunidades(props { state, setState, s, onOpenProfile, id, lado, part, onPartChange, nav, communityId, topicId, nonce, … (+4) })`.
- **Devolve:** `Comunidades` (tela); `COMMUNITY_ICON_OPTIONS` de `./comunidades-formulario` (reexportado); `CommunityForm` de `./comunidades-formulario` (reexportado); `CommunityTile` de `./comunidades-formulario` (reexportado); `MemberStack` de `./comunidades-formulario` (reexportado); `communityAuthor` de `./comunidades-formulario` (reexportado); `CommunityFormValues` de `./comunidades-formulario` (reexportado); `PeopleQuickFilter` de `./comunidades-formulario` (reexportado); `CommunityFilter` de `./comunidades-pecas` (reexportado).
- **Conversa com:** importa `atalhos-criacao.ts`, `comunidades-detalhe.tsx`, `comunidades-formulario.tsx`, `comunidades-lista.tsx`, `comunidades-pecas.tsx`, `comunidades-tipos.ts`, `comunidades-topico.tsx`, `estado.ts`, `juntos-pessoas.tsx`, `lista-minimalista.tsx` e mais 2; é importado por `hoje-blocos-movimento.tsx`, `hoje-tela.tsx`, `juntos-perfil.tsx`, `juntos.tsx`, `marketplace.tsx`, `mensagens.tsx`.

#### `client/src/areas/marketplace-regras.ts` · 177 linhas · régua/regra

- **Serve para:** Área: Marketplace — tipos, categorias e regras do anúncio. seedMarketplaceListings é SIMULAÇÃO. No aplicativo real: `listings` e `listing_interests`, com anti-golpe e moderação no servidor.
- **Recebe:** `marketplaceKindInfo(kind: MarketplaceKind)`; `marketplaceCategoryStyle(label: string)`; `seedMarketplaceListings()`.
- **Devolve:** `MarketplaceKind` (tipo); `MarketplaceListing` (tipo); `MARKETPLACE_KINDS`; `marketplaceKindInfo`; `DEFAULT_MARKETPLACE_CATEGORIES`; `MARKETPLACE_CATEGORY_STYLES`; `marketplaceCategoryStyle` → `CategoryTagStyle`; `seedMarketplaceListings` → `MarketplaceListing[]`.
- **Conversa com:** importa `categorias.tsx`; é importado por `busca.tsx`, `estado.ts`, `hoje-blocos-movimento.tsx`, `hoje-tela.tsx`, `hoje.tsx`, `marketplace.tsx`, `simulacao-estado.ts`.
- **Não pode:** desenhar tela nem gravar dado — régua pura; quem grava/credita é quem orquestra (hoje o `Sim`, no real o serviço da área dona).

#### `client/src/areas/marketplace.tsx` · 977 linhas · tela

- **Serve para:** Marketplace — a parte de venda de Comunidades: anúncios, interesses e contato. Só no Completo. No aplicativo real: `listings`, `listing_interests`, denúncia e bloqueio valendo no servidor.
- **Recebe:** `MarketplaceSection(props { state, setState, s, onOpenProfile, id, o, openFormSignal })`.
- **Devolve:** `MarketplaceSection` (tela).
- **Conversa com:** importa `atalhos-criacao.ts`, `atividades-regras.ts`, `categorias.tsx`, `compartilhado.tsx`, `comunidades.tsx`, `estado.ts`, `etiquetas.tsx`, `lista-minimalista.tsx`, `marketplace-regras.ts`, `navegacao-e-voz.ts` e mais 1; é importado por `comunidades-lista.tsx`.

## Planta, pontos, baús, ranking e selos

#### `client/src/areas/evolucao.tsx` · 594 linhas · tela

- **Serve para:** Minha evolução — planta/broto com o topo padronizado igual ao das outras áreas (TabHero com explicação rápida e tutorial no canto, pedido do Maurício em 19/12/2026, à noite: o topo do broto não estava legal), cartão da planta no mesmo desenho do cartão da chama e explicação detalhada em cartão próprio ("Como a evolução funciona", passos numerados com…
- **Recebe:** `Evolution(props { state, setState, s, initialSection, onClose, onClaimMission, id, onOpenChest, chest, onGo, tab, tool })`; `sortFriendsByPreferences(friends: Friend[]; prefs: PeoplePrefs)`.
- **Devolve:** `Evolution` (tela); `sortFriendsByPreferences` → `Friend[]`.
- **Conversa com:** importa `blocos-ordenaveis.tsx`, `chama-explicacao.tsx`, `compartilhado.tsx`, `congelamentos.tsx`, `estado.ts`, `gamificacao.tsx`, `moedas.tsx`, `navegacao-e-voz.ts`, `pessoas-reconhecimento.tsx`, `pessoas.tsx` e mais 2; é importado por `hoje-blocos-movimento.tsx`, `juntos.tsx`.

#### `client/src/areas/gamificacao.tsx` · 539 linhas · tela

- **Serve para:** Área: gamificação — planta (Semente → Floresta Amazônica) e chama da constância (Faísca → Deus da Constância). Separado do App.tsx na reorganização por áreas (bastidores para o sócio): níveis, nomes e desenhos, sem depender do estado da simulação.
- **Recebe:** `levelIndexFor(points: number)`; `levelInfo(points: number)`; `leveledUpName(prevPoints: number; nextPoints: number)`; `PlantIcon(props { level, size, dim })`; `flameName(index: number)`; `RhythmFlame(props { level, size, dim, pulse, color })`.
- **Devolve:** `PlantLevel` (tipo); `LEVELS`; `levelIndexFor` → `number`; `levelInfo` → objeto { index, level, next, missing, progressPct }; `leveledUpName` → `string | null`; `PlantIcon` (tela); `FLAME_NAMES`; `flameName` → `string`; `FLAME_STYLES`; `FLAME_SPARKS`; `FLAME_DESCRIPTIONS`; `RhythmFlame` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `acesso.ts`, `app-nucleo.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-respostas.ts`, `comunidades-detalhe.tsx`, `eu-perfil.tsx`, `eu-resumos.tsx` e mais 17.

#### `client/src/areas/moedas.tsx` · 259 linhas · tela

- **Serve para:** Área: moedas — pontos, missões da semana, liga/divisão, passe do mês e baús.
- **Recebe:** `focusPointsFor(minutes: number)`; `PointsTable()`; `ChestIcon(props { open, size })`; `divisionIndexFor(points: number)`.
- **Devolve:** `MissionId` (tipo); `MissionState` (tipo); `POINTS`; `DAILY_POINT_CAPS`; `focusPointsFor` → `number`; `STREAK_MILESTONE_BONUS`; `WEEKLY_MISSIONS`; `PointsTable` (tela); `CHEST_MIN_LEVEL_INDEX`; `CHEST_CHAIN_WEEKS`; `ChestReward` (tipo); `RewardChest` (tipo); e mais 5 exportação(ões).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-acoes-assistente.ts`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-acoes-sociais.ts`, `app-nucleo.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-respostas.ts` e mais 20.

#### `client/src/areas/ranking.tsx` · 1203 linhas · tela

- **Serve para:** Ranking — grupo, amigos e passe do mês; e a página unificada da chama (como funciona + sequência, nomes e evolução). Ranking é só competição: planta e baús moram em Conquistas.
- **Recebe:** `RankAvatar(props { row, size })`; `PositionBadge(props { position })`; `marcoSelos(state: SimState)`; `Ranking(props { state, initialTab, onOpenProfile, id, onClose, onClaimPass, step, bonus, onSetCompetition, value })`; `HistoricoChamas(props { state, onClose, onGoEvolution })`.
- **Devolve:** `RankRow` (tipo); `RankAvatar` (tela); `PositionBadge` (tela); `MarcoSelo` (tipo); `marcoSelos` → `MarcoSelo[]`; `RankingTab` (tipo); `Ranking` (tela); `HistoricoChamas` (tela).
- **Conversa com:** importa `chama-explicacao.tsx`, `compartilhado.tsx`, `congelamentos.tsx`, `estado.ts`, `financas-regras.ts`, `gamificacao.tsx`, `lista-minimalista.tsx`, `moedas.tsx`, `tutoriais.tsx`; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-assistente.ts`, `app-acoes-modo-menu.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `assistente-respostas.ts`, `eu-perfil.tsx`, `eu.tsx`.

#### `client/src/areas/recompensas.ts` · 190 linhas · lógica

- **Serve para:** Área: recompensas — crédito de pontos, missões, baús e corrente longa. Réguas (quanto vale) moram em areas/moedas.tsx; aqui fica quem credita. No aplicativo real vira serviço de eventos: a área emite o fato e recompensas escutam, sem escrever na tabela da outra.
- **Recebe:** `bumpMission(state: SimState; id: MissionId; delta)`; `awardTaskCompletion(base: SimState; card: BoardCard)`; `taskAwardedToday(state: SimState; card: BoardCard)`; `applyGain(base: SimState; delta: number; kind: "acao" | "bonus")`; `awardedTodayCount(state: SimState; prefix: string)`; `longestChainRun(state: SimState)`; e mais 4 entrada(s) exportada(s).
- **Devolve:** `bumpMission` → objeto { ...spread, progress }; `awardTaskCompletion` → `SimState`; `taskAwardedToday` → `boolean`; `applyGain` → objeto { ...spread, points, weekPoints, monthPoints, actionPoints, passPoints }; `awardedTodayCount` → `number`; `longestChainRun` → `number`; `currentChainRun` → objeto { run, habitName }; `nextChestInfo` → objeto { level, missingPoints, chainRun, chainHabitName, chainTarget }; `rewardChests` → `RewardChest[]`; `unopenedChests` → `RewardChest[]`.
- **Conversa com:** importa `estado.ts`, `gamificacao.tsx`, `moedas.tsx`, `quadros-regras.tsx`; é importado por `app-acoes-assistente.ts`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-rotina.ts`, `app-acoes-sociais.ts`, `app-nucleo.ts`, `app-sobreposicoes.tsx`, `app-voz-comandos.ts`, `desafios.tsx`, `diario-revisao.tsx` e mais 6.

#### `client/src/areas/selos.tsx` · 499 linhas · tela

- **Serve para:** Sistema de selos — regras, três níveis e medalhão. Tudo que reconhece um feito se chama selo e mora numa área única. No aplicativo real: `badges` e `user_badges`.
- **Recebe:** `myBadges(state: SimState)`; `BadgeMedallion(props { badge, size })`.
- **Devolve:** `BADGE_TIERS`; `BadgeCategory` (tipo); `BADGE_CATEGORIES`; `MyBadge` (tipo); `myBadges` → `MyBadge[]`; `BadgeMedallion` (tela).
- **Conversa com:** importa `desafios-regras.ts`, `estado.ts`, `gamificacao.tsx`, `pessoas-reconhecimento.tsx`; é importado por `app-nucleo.ts`, `assistente-respostas.ts`, `eu-perfil.tsx`, `eu-resumos.tsx`, `eu.tsx`, `pessoas-reconhecimento.tsx`.

## Assistente e voz

#### `client/src/areas/assistente-abertura-resumo.ts` · 723 linhas · lógica

- **Serve para:** Assistente pessoal → abertura da conversa, contexto dos dados da pessoa e resumos em blocos tocáveis (sem textão): semana, performar e sugestão do momento.
- **Recebe:** `assistantOpener(state: SimState; nowHour: number; nowMinute: number)`; `assistantDataContext(state: SimState)`; `assistantWeekSummary(state: SimState)`; `assistantSummary(state: SimState)`; `assistantSummaryBlocks(state: SimState)`; `assistantWeekBlocks(state: SimState)`; e mais 2 entrada(s) exportada(s).
- **Devolve:** `assistantOpener` → objeto { text, question, blocks }; `assistantDataContext` → `string`; `assistantWeekSummary` → `string`; `assistantSummary` → `string`; `assistantSummaryBlocks` → objeto { text, blocks }; `assistantWeekBlocks` → objeto { text, blocks }; `assistantPerformBlocks` → objeto { text, blocks }; `assistantSuggestion` → `string`; `AssistantReply` (tipo).
- **Conversa com:** importa `assistente-tipos.ts`, `assistente.ts`, `atividades-regras.ts`, `compartilhado.tsx`, `conectores.ts`, `congelamentos.tsx`, `estado.ts`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `foco.ts` e mais 6; é importado por `assistente-logica.ts`, `assistente-respostas.ts`.

#### `client/src/areas/assistente-cobranca.ts` · 422 linhas · lógica

- **Serve para:** Assistente pessoal → cobrança com contexto ao longo do dia: o que está pendente, atrasado ou perto de fechar, um aviso por vez sem spam. Submódulo extraído de assistente-logica.ts em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta.
- **Recebe:** `buildAssistantHeadsUp(state: SimState; doneCount: number; focusBusy: boolean; nowHour: number)`; `buildAssistantHeadsUpInner(state: SimState; doneCount: number; focusBusy: boolean; nowHour: number)`.
- **Devolve:** `buildAssistantHeadsUp` → objeto { ...spread, key }; `buildAssistantHeadsUpInner` → `AssistantHeadsUp | null`.
- **Conversa com:** importa `assistente-respostas.ts`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `foco-do-dia-regras.ts`, `formatacao.ts`, `quadros-regras.tsx`; é importado por `assistente-logica.ts`.

#### `client/src/areas/assistente-conversa.tsx` · 957 linhas · tela

- **Serve para:** Assistente pessoal — conversa estilo chat. A resposta vem da ação `assistantChat` no servidor, só com os dados que o cliente manda; comando de ação executa no motor do aplicativo, nunca finge que executou.
- **Recebe:** `AssistantChat(props { state, onClose, onSend, text, onNewConversation, onSelectConversation, id, onDeleteConversation, onOpenTarget, message })`.
- **Devolve:** `AssistantChat` (tela).
- **Conversa com:** importa `assistente-tipos.ts`, `assistente.ts`, `estado.ts`, `revisao-regras.ts`, `voz.tsx`; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/assistente-logica.ts` · 6 linhas · lógica

- **Serve para:** Assistente — abertura, contexto de dados, resumo, sugestão, respostas e avisos de cobrança. Lê de todas as áreas; não escreve em nenhuma (lançar emite para a área dona).
- **Recebe:** nada exportado — efeito de abertura/teste (ver Serve para).
- **Devolve:** `assistantOpener` de `./assistente-abertura-resumo` (reexportado); `AssistantReply` de `./assistente-abertura-resumo` (reexportado); `assistantDataContext` de `./assistente-abertura-resumo` (reexportado); `assistantWeekSummary` de `./assistente-abertura-resumo` (reexportado); `assistantSummary` de `./assistente-abertura-resumo` (reexportado); `assistantSummaryBlocks` de `./assistente-abertura-resumo` (reexportado); `assistantWeekBlocks` de `./assistente-abertura-resumo` (reexportado); `assistantPerformBlocks` de `./assistente-abertura-resumo` (reexportado); `assistantSuggestion` de `./assistente-abertura-resumo` (reexportado); `assistantAnswer` de `./assistente-respostas` (reexportado); `AssistantHeadsUp` de `./assistente-respostas` (reexportado); `buildAssistantHeadsUp` de `./assistente-cobranca` (reexportado); e mais 1 exportação(ões).
- **Conversa com:** importa `assistente-abertura-resumo.ts`, `assistente-cobranca.ts`, `assistente-respostas.ts`; é importado por `app-acoes-assistente.ts`, `app-assistente-abertura.ts`, `app-assistente-avisos.ts`, `app-voz-comandos.ts`, `tests/auditoria.test.ts`, `tests/regras-criticas.test.ts`.

#### `client/src/areas/assistente-respostas.ts` · 434 linhas · lógica

- **Serve para:** Assistente pessoal → resposta direta sobre os dados da pessoa (tarefas, finanças, hábitos, metas) sem precisar de IA, com ponte para a área certa. Submódulo extraído de assistente-logica.ts em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta.
- **Recebe:** `assistantAnswer(state: SimState; raw: string)`.
- **Devolve:** `assistantAnswer` → objeto { text }; `AssistantHeadsUp` (tipo).
- **Conversa com:** importa `assistente-abertura-resumo.ts`, `assistente-tipos.ts`, `assistente.ts`, `atividades-regras.ts`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `foco.ts`, `formatacao.ts`, `gamificacao.tsx` e mais 7; é importado por `assistente-cobranca.ts`, `assistente-logica.ts`.

#### `client/src/areas/assistente-tipos.ts` · 224 linhas · tipos

- **Serve para:** Área: assistente — tipos de aviso, pergunta, mensagem e conversa. No aplicativo real: `assistant_conversations` e `assistant_messages`, com o serviço de IA no servidor.
- **Recebe:** `assistantConversationTitle(messages: AssistantMessage[])`; `newAssistantConversationId()`; `syncAssistantConversations(state: SimState)`; `startFreshAssistantConversation(state: SimState; AssistantMessage (17 campos, índice no arquivo dono))`.
- **Devolve:** `AssistantActionKind` (tipo); `AssistantBlockTone` (tipo); `AssistantBlockTarget` (tipo); `AssistantBlockAction` (tipo); `AssistantBlock` (tipo); `AssistantNotice` (tipo); `AssistantQuestion` (tipo); `AssistantMessage` (tipo); `AssistantConversation` (tipo); `assistantConversationTitle` → `string`; `newAssistantConversationId` → `string`; `syncAssistantConversations` → objeto { ...spread, assistantMessages, assistantConversations }; e mais 1 exportação(ões).
- **Conversa com:** importa `estado.ts`; é importado por `app-acoes-assistente.ts`, `app-assistente-abertura.ts`, `app-assistente-avisos.ts`, `app-nucleo.ts`, `app-sobreposicoes.tsx`, `assistente-abertura-resumo.ts`, `assistente-conversa.tsx`, `assistente-respostas.ts`, `assistente.ts`, `estado.ts` e mais 2.

#### `client/src/areas/assistente.ts` · 363 linhas · lógica

- **Serve para:** Assistente pessoal — as três funções dele, e só elas (decisão do Maurício em 18/12/2026, no lugar de um assistente que só conversa sobre o aplicativo, coisa que a pessoa já faz tocando na tela): 1.
- **Recebe:** `isAssistantWeekSummaryAsk(normalized: string)`; `isAssistantCobrarAsk(normalized: string)`; `assistantCobrarSub(props { doneToday, goalTarget, todayClosed, pendingNames, urgentTaskTitle })`; `assistantWeekOneLiner(props { habits, name, weekDone, weekTarget, weekPoints, streak, activitiesWeekCount, activitiesWeekDistanceKm, focusWeekCount, pendingTodayNames, todayClosed, Simples, … (+1) })`; `assistantQuickReplies(props { questionKind, pendingHabitNames, awaitingConfirm, taskTitle, goalName, stepTitle, friendName, targetLabel, lastText, Simples, simpleMode })`; `assistantBlockTone(text: string)`; e mais 1 entrada(s) exportada(s).
- **Devolve:** `AssistantJob` (tipo); `ASSISTANT_TOP_CHIPS`; `ASSISTANT_LAUNCH_MODELS`; `isAssistantWeekSummaryAsk` → `boolean`; `isAssistantCobrarAsk` → `boolean`; `assistantCobrarSub` → `string`; `assistantWeekOneLiner` → `string`; `assistantQuickReplies` → `string[]`; `assistantBlockTone` → `AssistantBlockTone`; `ASSISTANT_BLOCK_TITLES`; `assistantTextBlocks` → `AssistantBlock[]`.
- **Conversa com:** importa `assistente-tipos.ts`, `formatacao.ts`; é importado por `app-acoes-assistente.ts`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-conversa.tsx`, `assistente-respostas.ts`, `tests/regras-criticas.test.ts`.

#### `client/src/areas/navegacao-e-voz.ts` · 355 linhas · lógica

- **Serve para:** Navegação (abas e partes) e entendimento do comando de voz — a parte que interpreta a frase antes de executar. No aplicativo real a interpretação continua no cliente ou vira intenção tipada no serviço do assistente; executar é sempre da área dona.
- **Recebe:** `normalizeVoice(raw: string)`; `capitalize(text: string)`; `parseVoiceAmount(text: string)`; `inferCategory(text: string; categories: string[])`; `financeDescription(raw: string; type: "in" | "out"; category: string)`; `matchHabit(habits: Habit[]; text: string)`; e mais 4 entrada(s) exportada(s).
- **Devolve:** `Tab` (tipo); `TAB_LABELS`; `ToolView` (tipo); `JuntosPart` (tipo); `ComunidadesPart` (tipo); `VoiceTarget` (tipo); `VoiceResult` (tipo); `normalizeVoice` → `string`; `capitalize` → `string`; `NUM_WORDS`; `parseVoiceAmount` → `number | null`; `inferCategory` → `string`; e mais 7 exportação(ões).
- **Conversa com:** importa `estado.ts`, `financas-regras.ts`, `formatacao.ts`, `habitos-tipos.tsx`, `quadros-regras.tsx`; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-assistente.ts`, `app-acoes-atividades.ts`, `app-acoes-foco.ts`, `app-acoes-modo-menu.ts`, `app-menu-inferior.tsx`, `app-revisao-passo.ts`, `app-sobreposicoes.tsx`, `app-topo.tsx` e mais 27.

#### `client/src/areas/voz.tsx` · 891 linhas · tela

- **Serve para:** Assistente de voz — botão flutuante, painel, reconhecimento de fala do aparelho e execução do comando interpretado. No aplicativo real o reconhecimento pode continuar no aparelho; a execução chama a API da área dona.
- **Recebe:** `getSpeechRecognitionConstructor()`; `detectLaunchKinds(raw: string)`; `isCompleteVoiceCommand(raw: string)`; `VoiceAssistant(props { Simples, simpleMode, openSignal, closeSignal, onCommand, raw, onGoTarget, target })`.
- **Devolve:** `SpeechRecognitionLike` (tipo); `SpeechResultEventLike` (tipo); `SpeechRecognitionCtor` (tipo); `getSpeechRecognitionConstructor` → `SpeechRecognitionCtor | null`; `LaunchKind` (tipo); `LAUNCH_OPTIONS`; `detectLaunchKinds` → `LaunchKind[]`; `isCompleteVoiceCommand` → `boolean`; `VoiceAssistant` (tela).
- **Conversa com:** importa `navegacao-e-voz.ts`; é importado por `app-sobreposicoes.tsx`, `assistente-conversa.tsx`.

## Eu, conta, personalização e conexões

#### `client/src/areas/conectores.ts` · 557 linhas · lógica

- **Serve para:** Área: conectores — Google Agenda, Google Sheets e Strava. A régua mora aqui (o que cada conector traz e como o arquivo que a pessoa joga é lido); quem grava no estado único é o App, como nas outras áreas.
- **Recebe:** `exampleCalendarEvents(simDate: string)`; `upcomingConnectorEvents(events: ConnectorEvent[] | undefined; simDate: string)`; `mergeConnectorEvents(existing: ConnectorEvent[] | undefined; incoming: ConnectorEvent[])`; `sanitizeConnectorEvents(raw: unknown)`; `parseIcsEvents(text: string)`; `exampleSheetRows(simDate: string)`; e mais 2 entrada(s) exportada(s).
- **Devolve:** `ConnectorEvent` (tipo); `SheetImportRow` (tipo); `exampleCalendarEvents` → `ConnectorEvent[]`; `upcomingConnectorEvents` → `ConnectorEvent[]`; `mergeConnectorEvents` → objeto { events, added }; `sanitizeConnectorEvents` → `ConnectorEvent[]`; `parseIcsEvents` → `ConnectorEvent[]`; `exampleSheetRows` → `SheetImportRow[]`; `sheetRowId` → `string`; `parseSheetCsv` → `SheetImportRow[]`.
- **Conversa com:** importa `formatacao.ts`; é importado por `assistente-abertura-resumo.ts`, `estado.ts`, `eu-conta-backup.tsx`, `hoje-paineis-nos.tsx`, `simulacao-estado.ts`.

#### `client/src/areas/conexoes.ts` · 153 linhas · lógica

- **Serve para:** Pontos de conexão — onde cada serviço externo entra, o que já funciona nesta simulação e o que só existe no aplicativo real. Regra: nada aqui finge funcionar.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `ModoDaConexao` (tipo); `PontoDeConexao` (tipo); `PONTOS_DE_CONEXAO`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/eu-configuracoes.tsx` · 417 linhas · tela

- **Serve para:** Eu — Perfil/Geral e Personalização: conta, conectores, backup, ajuda e segurança. Conectores em areas/conectores.ts; no real, OAuth por conector no servidor.
- **Recebe:** `PerfilEHabitos(props { Simples, state, setState, s })`; `AjudaSeguranca(props { state, setState, s, onBack, veio, backLabel })`.
- **Devolve:** `PerfilEHabitos` (tela); `AjudaSeguranca` (tela); `ContaConexoesBackup` de `./eu-conta-backup` (reexportado); `Personalizacao` de `./eu-personalizacao` (reexportado).
- **Conversa com:** importa `ajuda.tsx`, `compartilhado.tsx`, `congelamentos.tsx`, `estado.ts`, `eu-conta-backup.tsx`, `eu-personalizacao.tsx`, `juntos-pessoas.tsx`, `pessoas.tsx`, `rolagem.ts`, `seguranca.tsx`; é importado por `eu.tsx`.

#### `client/src/areas/eu-conta-backup.tsx` · 895 linhas · tela

- **Serve para:** Eu — Minha conta: conectores e backup (exportar/importar). Separado de eu-configuracoes.tsx na auditoria de 20/12/2026, sem mudar visual nem comportamento; a régua de cada conector mora em areas/conectores.ts.
- **Recebe:** `ContaConexoesBackup(props { state, setState, s, onToggleStrava, onSyncStrava, onGoFinancas, onSetAppMode, mode })`.
- **Devolve:** `ContaConexoesBackup` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `conectores.ts`, `estado.ts`, `financas-tipos.ts`, `quadros-regras.tsx`, `simulacao-estado.ts`; é importado por `eu-configuracoes.tsx`.

#### `client/src/areas/eu-perfil.tsx` · 1363 linhas · tela

- **Serve para:** Eu — perfil público próprio, área única de selos e personalização de etiquetas.
- **Recebe:** `MyPublicProfile(props { state, onClose, onOpenProfile, id })`; `SelosArea(props { state, onBack })`; `LabelPreview(props { name, choice })`; `LabelColorPicker(props { labelName, value, onChange, color, buttonClass })`; `LabelIconPicker(props { labelName, choice, onChange, icon, buttonClass })`; `PersonalizarEtiquetas(props { state, setState, s, etiquetas, focused })`.
- **Devolve:** `MyPublicProfile` (tela); `SelosArea` (tela); `LabelPreview` (tela); `LabelColorPicker` (tela); `LabelIconPicker` (tela); `PersonalizarEtiquetas` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `estado.ts`, `etiquetas.tsx`, `gamificacao.tsx`, `juntos-pessoas.tsx`, `moedas.tsx`, `pessoas-reconhecimento.tsx`, `ranking.tsx`, `selos.tsx`; é importado por `eu-personalizacao.tsx`, `eu.tsx`.

#### `client/src/areas/eu-personalizacao.tsx` · 1378 linhas · tela

- **Serve para:** Eu — Personalização: combinado da chama, etiquetas, aparência e Do seu jeito, painéis, atalhos e opções do +. Separado de eu-configuracoes.tsx na auditoria de 20/12/2026, sem mudar visual nem comportamento; aparência é grátis nos dois modos e a régua mora em areas/acesso.ts.
- **Recebe:** `SeletorCombinadoChama(props { state, setState, s })`; `Personalizacao(props { state, setState, s, onBack, onReplayTutorial, veio, backLabel, onOpenConectores, estava, focusSection, dialogo })`.
- **Devolve:** `SeletorCombinadoChama` (tela); `Personalizacao` (tela).
- **Conversa com:** importa `acessibilidade.tsx`, `atalhos-criacao.ts`, `compartilhado.tsx`, `estado.ts`, `eu-perfil.tsx`, `foco-total-aviso.tsx`, `foco-total.ts`, `hoje-catalogo.ts`, `navegacao-e-voz.ts`, `rolagem.ts`; é importado por `eu-configuracoes.tsx`.

#### `client/src/areas/eu-resumos.tsx` · 734 linhas · tela

- **Serve para:** Eu — resumo da semana, retrospectiva do mês e programa de afiliados. Afiliados só no Completo; no real, comissão e saque são do servidor/pagamento.
- **Recebe:** `ResumoSemana(props { state, setState, s, onGoJuntos })`; `RetrospectivaMes(props { state, setState, s, onGoJuntos })`; `affiliateCode(state: SimState)`; `AfiliadosArea(props { state, setState, s, onBack, veio, backLabel })`.
- **Devolve:** `ResumoSemana` (tela); `RetrospectivaMes` (tela); `AFFILIATE_LEVELS`; `affiliateCode` → `string`; `AfiliadosArea` (tela).
- **Conversa com:** importa `atividades-regras.ts`, `compartilhado.tsx`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `foco.ts`, `formatacao.ts`, `gamificacao.tsx`, `habitos-tipos.tsx`, `navegacao-e-voz.ts` e mais 4; é importado por `eu.tsx`, `hoje-blocos-movimento.tsx`, `hoje-paineis-nos.tsx`.

#### `client/src/areas/eu.tsx` · 1291 linhas · tela

- **Serve para:** Aba Eu — Perfil, Geral, Conquistas e Personalização em linha única, abrindo em Perfil. No Simples, Conquistas aparece bloqueada e a Personalização abre para aparência e ajustes grátis, com as seções pagas bloqueadas dentro dela.
- **Recebe:** `Eu(props { onSetAppMode, mode, state, setState, s, onGoEvolution, section, onCreateCustomIcon, name, onGoAtividades, onGoFinancas, onGoFoco, … (+23) })`.
- **Devolve:** `Eu` (tela).
- **Conversa com:** importa `atividades-regras.ts`, `blocos-ordenaveis.tsx`, `compartilhado.tsx`, `estado.ts`, `eu-configuracoes.tsx`, `eu-perfil.tsx`, `eu-resumos.tsx`, `financas-regras.ts`, `foco.ts`, `formatacao.ts` e mais 11; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

## Fundação compartilhada das áreas

#### `client/src/areas/acessibilidade.tsx` · 60 linhas · tela

- **Serve para:** Acessibilidade de leitor de tela e teclado nas telas principais (auditoria aprovada, 20/12/2026) — sem mudar visual nem comportamento de toque: - anúncio discreto da aba aberta (região viva invisível); - foco entra na tela sobreposta ao abrir e volta para quem abriu ao fechar, sem rolar a página (preventScroll, para não brigar com a rolagem consolidada); -…
- **Recebe:** `AnuncioDeTela(props { texto })`; `useFocoDeDialogo(onFechar: () => void; ativo)`.
- **Devolve:** `AnuncioDeTela` (tela); `useFocoDeDialogo`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `eu-personalizacao.tsx`.

#### `client/src/areas/acesso.ts` · 174 linhas · lógica

- **Serve para:** Acesso — módulo único do que é grátis, do que o baú libera e do que é só do Completo (auditoria completa aprovada em 20/12/2026). Antes a régua morava espalhada entre estado.ts e hoje-catalogo.ts; agora toda área lê daqui, para Simples × Completo nunca divergir de tela para tela.
- **Recebe:** `isSimpleMode(AccessState { settings, freeUnlocksOpened, doublePointsUntil, surpriseChestOpened, points, simDate })`; `freeUnlockOpened(AccessState { settings, freeUnlocksOpened, doublePointsUntil, surpriseChestOpened, points, simDate }; id: FreeUnlockId)`; `freeModuleOpen(AccessState { settings, freeUnlocksOpened, doublePointsUntil, surpriseChestOpened, points, simDate }; id: FreeUnlockId)`; `nextFreeUnlock(AccessState { settings, freeUnlocksOpened, doublePointsUntil, surpriseChestOpened, points, simDate })`; `isSundayKey(key: string)`; `surpriseChestAvailable(AccessState { settings, freeUnlocksOpened, doublePointsUntil, surpriseChestOpened, points, simDate })`; e mais 4 entrada(s) exportada(s).
- **Devolve:** `AppMode` (tipo); `FreeUnlockId` (tipo); `HomeAccess` (tipo); `AccessState` (tipo); `isSimpleMode` → `boolean`; `FREE_UNLOCKS`; `freeUnlockOpened` → `boolean`; `freeModuleOpen` → `boolean`; `nextFreeUnlock`; `isSundayKey` → `boolean`; `surpriseChestAvailable` → `boolean`; `doublePointsActive` → `boolean`; e mais 5 exportação(ões).
- **Conversa com:** importa `gamificacao.tsx`; é importado por `compartilhado.tsx`, `estado.ts`, `hoje-catalogo.ts`, `tests/auditoria.test.ts`.

#### `client/src/areas/ajuda.tsx` · 210 linhas · tela

- **Serve para:** Área: ajuda curta — glossário e mapa de navegação. Em vez de parágrafo explicando cada nome, um rótulo curto por termo, no lugar onde a pessoa procura (Ajuda e segurança, no Eu, e busca rápida).
- **Recebe:** `NavigationMapSection(props { simpleMode })`; `GlossarySection(props { simpleMode })`.
- **Devolve:** `NavigationMapSection` (tela); `GlossarySection` (tela).
- **Conversa com:** importa `compartilhado.tsx`; é importado por `eu-configuracoes.tsx`.

#### `client/src/areas/atalhos-criacao.ts` · 94 linhas · lógica

- **Serve para:** Botão "+": opções de criação personalizáveis e leitura segura da escolha salva. É preferência de tela (`user_settings` no aplicativo real).
- **Recebe:** `sanitizeQuickAddOptions(value: unknown)`; `revealCreateForm(id: string; focusId: string)`.
- **Devolve:** `QuickAddId` (tipo); `QUICK_ADD_OPTIONS`; `DEFAULT_QUICK_ADD` (de `QUICK_ADD_OPTIONS.map(...)`); `sanitizeQuickAddOptions` → `QuickAddId[]`; `QuickCreateSignal` (tipo); `revealCreateForm`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-modo-menu.ts`, `app-menu-inferior.tsx`, `comunidades-detalhe.tsx`, `comunidades-lista.tsx`, `comunidades.tsx`, `desafios.tsx`, `diario-revisao.tsx`, `estado.ts` e mais 11.

#### `client/src/areas/busca.tsx` · 492 linhas · tela

- **Serve para:** Busca rápida — índice de áreas e itens, direto ao lugar. Conhece o modo Simples/Completo e não oferece o que está escondido. No aplicativo real: busca por módulo no servidor, resultado com destino.
- **Recebe:** `QuickSearch(props { state, onClose, onGo, target })`.
- **Devolve:** `SearchTarget` (tipo); `SearchItem` (tipo); `QuickSearch` (tela).
- **Conversa com:** importa `compartilhado.tsx`, `comunidades-tipos.ts`, `congelamentos.tsx`, `estado.ts`, `etiquetas.tsx`, `formatacao.ts`, `habitos-tipos.tsx`, `marketplace-regras.ts`, `navegacao-e-voz.ts`, `previa-bloqueada.tsx` e mais 2; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `client/src/areas/carregamento-sob-demanda.tsx` · 131 linhas · tela

- **Serve para:** Desempenho de abertura (auditoria aprovada, 20/12/2026): a Hoje abre imediata; as outras abas e as telas sobrepostas (Ranking, Metas, Hábitos, Personalização, assistente etc.) só avaliam o módulo delas na primeira abertura, com pré-carga no toque/foco do botão que leva até lá — assim a troca não pisca nem mexe na rolagem consolidada.
- **Recebe:** `AreaSobDemanda(props { children, alturaMinima, rotulo })`; `precarregar(carregar: () => Promise<unknown>)`; `carregarJuntos()`; `carregarComunidades()`; `carregarFerramentas()`; `carregarEu()`.
- **Devolve:** `AreaSobDemanda` (tela); `precarregar` → `void`; `carregarJuntos`; `Juntos` (de `lazy(...)`); `carregarComunidades`; `Comunidades` (de `lazy(...)`); `carregarFerramentas`; `Ferramentas` (de `lazy(...)`); `carregarEu`; `Eu` (de `lazy(...)`); `Ranking` (de `lazy(...)`); `HistoricoChamas` (de `lazy(...)`); e mais 13 exportação(ões).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-abas.tsx`, `app-menu-inferior.tsx`, `app-sobreposicoes.tsx`, `app-topo.tsx`.

#### `client/src/areas/compartilhado.tsx` · 816 linhas · tela

- **Serve para:** Peças pequenas compartilhadas entre áreas: avatar, interruptor, tracinhos do hábito, confirmação de excluir, topo padrão e tutorial. Sem regra de negócio própria; recebe dados e callbacks por props.
- **Recebe:** `BotaoAdicionarTopo(props { label, ariaLabel, onClick })`; `PersonalizarButton(props { section, ariaLabel, label, className })`; `PersonalizavelLink(props { section, ariaLabel, children })`; `AreaTutorialButton(props { tutorial, label, ariaLabel, icon, corner, chip, variant })`; `TabHero(props { icon, title, subtitle, pill, badge, gold, leftIcon, rightIcon, tutorial, children })`; `BackPill(props { onBack, label })`; e mais 16 entrada(s) exportada(s).
- **Devolve:** `BotaoAdicionarTopo` (tela); `PersonalizacaoSection` (tipo); `PersonalizarContext` (de `createContext(...)`); `PersonalizarButton` (tela); `PersonalizavelLink` (tela); `AreaTutorial` (tipo); `AreaTutorialButton` (tela); `TabHero` (tela); `BackPill` (tela); `TextoBloqueado` (tela); `AreaPagaBloqueada` (tela); `HabitIcon` (tela); e mais 14 exportação(ões).
- **Conversa com:** importa `acesso.ts`, `estado.ts`, `habitos-tipos.tsx`, `previa-bloqueada.tsx`; é importado por `App.tsx`, `ajuda.tsx`, `app-abas.tsx`, `app-acoes-modo-menu.ts`, `app-menu-inferior.tsx`, `app-sobreposicoes.tsx`, `app-topo.tsx`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `busca.tsx` e mais 47.

#### `client/src/areas/estado.ts` · 562 linhas · lógica

- **Serve para:** Estado único da simulação — o índice de todos os campos. A régua de acesso (Simples × Completo, baús do gratuito e aparência grátis × personalização paga) mora em areas/acesso.ts e é reexportada aqui para quem já importava do estado.
- **Recebe:** `sanitizeGoalTarget(value: unknown)`; `areaListMode(SimState (92 campos, índice no arquivo dono); area: ListViewArea)`; `areaViewMode(SimState (92 campos, índice no arquivo dono); area: ListViewArea)`; `withAreaView(SimState (92 campos, índice no arquivo dono); area: ListViewArea; view: AreaViewMode)`.
- **Devolve:** `SIM_STATE_VERSION`; `DEFAULT_GOAL_TARGET`; `MIN_GOAL_TARGET`; `sanitizeGoalTarget` → `number`; `ListViewArea` (tipo); `SimState` (tipo); `AreaViewMode` (tipo); `areaListMode` → `boolean`; `areaViewMode` → `AreaViewMode`; `withAreaView` → objeto { ...spread, settings }; `FREE_UNLOCKS` de `./acesso` (reexportado); `doublePointsActive` de `./acesso` (reexportado); e mais 9 exportação(ões).
- **Conversa com:** importa `acesso.ts`, `assistente-tipos.ts`, `atalhos-criacao.ts`, `atividades-tipos.ts`, `comunidades-tipos.ts`, `conectores.ts`, `desafios-regras.ts`, `etiquetas.tsx`, `financas-tipos.ts`, `foco-do-dia-regras.ts` e mais 17; é importado por `App.tsx`, `app-abas.tsx`, `app-acoes-assistente.ts`, `app-acoes-atividades.ts`, `app-acoes-compartilhar.ts`, `app-acoes-foco.ts`, `app-acoes-modo-menu.ts`, `app-acoes-rotina.ts`, `app-acoes-sociais.ts`, `app-assistente-abertura.ts` e mais 82.
- **Não pode:** virar regra nova escondida — é o índice do estado único da simulação; no real, cada campo vira tabela da área dona (`modelo-dados.ts`).

#### `client/src/areas/formatacao.ts` · 77 linhas · lógica

- **Serve para:** Área: formatação e tempo — dinheiro, datas do dia da simulação, durações e rótulos curtos usados por todas as áreas. Separado do App.tsx na reorganização por áreas (bastidores para o sócio): funções puras, sem estado e sem tela; qualquer área importa daqui sem importar o App.
- **Recebe:** `formatBrazilianReal(value: number)`; `sessionCountLabel(count: number)`; `formatClock(totalSec: number)`; `focusDateLabel(iso: string; refKey: string)`; `dateKey(d: Date)`; `addDaysKey(key: string; days: number)`; e mais 6 entrada(s) exportada(s).
- **Devolve:** `formatBrazilianReal` → `string`; `sessionCountLabel` → `string`; `formatClock` → `string`; `focusDateLabel` → `string`; `dateKey` → `string`; `addDaysKey` → `string`; `isMondayKey` → `boolean`; `simulationDateLabel` → `string`; `formatKm` → `string`; `formatDurationSec` → `string`; `formatDurationShort` → `string`; `formatSignedBrazilianReal` → `string`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `app-acoes-assistente.ts`, `app-acoes-foco.ts`, `app-voz-comandos.ts`, `assistente-abertura-resumo.ts`, `assistente-cobranca.ts`, `assistente-respostas.ts`, `assistente.ts`, `atividades-regras.ts`, `atividades.tsx`, `busca.tsx` e mais 29.

#### `client/src/areas/formularios.ts` · 9 linhas · lógica

- **Serve para:** Limites dos campos de formulário vindos do schema das ações do servidor, para a tela e o servidor nunca discordarem (maxLength, min/max, required). No aplicativo real, cada módulo expõe os limites da sua API do mesmo jeito.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `FIELDS` (de `actionFields(...)`).
- **Conversa com:** importa `server/actions.ts`; é importado por `metas-formulario.tsx`.

#### `client/src/areas/lista-minimalista.tsx` · 262 linhas · tela

- **Serve para:** Lista minimalista — módulo próprio (diretriz de 19/12/2026: tudo que nasce, nasce em módulo separado por área, pensando no aplicativo real). Aqui moram os botões lado a lado cartão x lista e a linha da lista, usados pela Hoje, Hábitos, Tarefas, Metas, Quadros, Ferramentas, Comunidades e Marketplace — um desenho só, sem cada área reinventar o seu.
- **Recebe:** `ViewModeToggle(props { listMode, onToggle, label, detail, className, tone })`; `MinimalRow(props { name, icon, checked, check, checkTone, onClick, event, ariaLabel, nome, below, chevron, actions, … (+9) })`.
- **Devolve:** `toggleKeepingButtonInPlace`; `ViewModeToggle` (tela); `MinimalRow` (tela).
- **Conversa com:** importa `rolagem.ts`; é importado por `comunidades-detalhe.tsx`, `comunidades-lista.tsx`, `comunidades.tsx`, `ferramentas-menu.tsx`, `ferramentas-quadro-detalhe.tsx`, `ferramentas-quadros.tsx`, `ferramentas-tarefas.tsx`, `habitos-tela.tsx`, `marketplace.tsx`, `metas-tela.tsx` e mais 3.

#### `client/src/areas/modelo-dados.ts` · 264 linhas · lógica

- **Serve para:** Modelo de dados — mapa do estado único da simulação para o banco externo do aplicativo real. Hoje tudo mora num registro único versionado (`SimState`, em areas/estado.ts), salvo pela ação `saveSimulationState`.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `EntidadeDoModelo` (tipo); `MODELO_DE_DADOS`; `CAMPOS_MAPEADOS` (de `MODELO_DE_DADOS.flatMap(...)`).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `tests/regras-criticas.test.ts`.

#### `client/src/areas/por-que-fazer.tsx` · 63 linhas · tela

- **Serve para:** "Por que fazer" de cada ferramenta (20/12/2026, à noite): duas ou três linhas de como a ferramenta ajuda a pessoa, abrindo a explicação dela com o rótulo destacado em cor diferente. Fonte única da tela da ferramenta e da prévia bloqueada do Simples, para o texto ser o mesmo nos dois modos.
- **Recebe:** `PorQueFazer({ text, gold?, className? })`.
- **Devolve:** `POR_QUE_FAZER` (textos por ferramenta), `PorQueFazerKey` (tipo), `PorQueFazer` (peça).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `compartilhado.tsx`, `previa-bloqueada.tsx`, `assistente-conversa.tsx`, `eu-resumos.tsx` e as telas das ferramentas.
- **Não pode:** desenhar explicação de como usar nem gravar dado — só o porquê, curto; o como mora no topo e no Saiba mais de cada área.

#### `client/src/areas/previa-bloqueada.tsx` · 580 linhas · tela

- **Serve para:** Prévia interativa de área bloqueada (20/12/2026, pedido do Maurício): no Modo Simples, tocar numa opção bloqueada NÃO entra na área nem libera o uso — abre esta prévia por cima, com um ato prático da área feito ali mesmo (criar a tarefa no quadro, marcar o hábito no painel, anunciar no Marketplace...), exemplos simulados criados para a prévia (nada grava…
- **Recebe:** `abrirPreviaBloqueada(id: PreviaBloqueadaId)`; `previaPorNome(name: string)`; `PreviaBloqueadaHost(props { onConhecerCompleto, id })`.
- **Devolve:** `PreviaBloqueadaId` (tipo); `PREVIA_BLOQUEADA_EVENT`; `abrirPreviaBloqueada`; `previaPorNome` → `PreviaBloqueadaId`; `PreviaBloqueadaHost` (tela).
- **Conversa com:** importa `previa-demos.tsx`, `rolagem.ts`; é importado por `App.tsx`, `app-acoes-modo-menu.ts`, `busca.tsx`, `compartilhado.tsx`, `comunidades-pecas.tsx`, `eu.tsx`, `hoje-bloco-corrente.tsx`, `hoje-tela.tsx`, `juntos.tsx`.

#### `client/src/areas/previa-demos.tsx` · 1286 linhas · tela

- **Serve para:** Prévia interativa de área bloqueada no Simples → demonstrações práticas de cada área (Painel, Ranking, Marketplace, Afiliados, Desafios, Vida, Jogos, Quadros, Foco rápido, Assistente, Conquistas, Etiquetas, Painéis, opções do +, Constância, Retrospectiva, Evolução e Selos): ato simulado no próprio lugar, com exemplos criados para a prévia, nada grava.
- **Recebe:** `PrintDaArea(props { titulo, children })`; `Barra(props { pct, color })`; `Feito(props { texto })`; `LinhaCheck(props { nome, detalhe, feito, onToggle, color })`; `DemoPainel()`; `DemoRanking()`; e mais 16 entrada(s) exportada(s).
- **Devolve:** `PrintDaArea` (tela); `Barra` (tela); `Feito` (tela); `LinhaCheck` (tela); `DemoPainel` (tela); `DemoRanking` (tela); `DemoMarketplace` (tela); `DemoAfiliados` (tela); `DemoDesafios` (tela); `DemoVida` (tela); `DemoJogos` (tela); `DemoQuadros` (tela); e mais 10 exportação(ões).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `previa-bloqueada.tsx`.

#### `client/src/areas/rolagem.ts` · 276 linhas · lógica

- **Serve para:** Rolagem que fica onde a pessoa clicou — módulo único (auditoria completa aprovada em 20/12/2026). Regra geral: clicar dentro da mesma tela não sobe ao topo. Vale para Hoje (Dia × Painel, recolher/expandir e ajustar), Juntos, Praça, Ferramentas internas, Eu, Personalização, lista × cartão, calendários e abrir/voltar de página interna.
- **Recebe:** `captureScroll(anchorOrTarget: Element | EventTarget | null)`; `restoreScroll(CapturedScroll { positions, anchor, anchorId, anchorTop })`; `preserveScrollDuring(action: () => void; anchorOrTarget: Element | EventTarget | null)`; `toggleKeepingElementInPlace(element: Element; action: () => void)`.
- **Devolve:** `ScrollPosition` (tipo); `CapturedScroll` (tipo); `ScrollPositions` (tipo); `SCROLL_RESTORE_DELAYS_MS`; `captureScroll` → objeto { positions, anchor, anchorId, anchorTop }; `restoreScroll`; `preserveScrollDuring`; `toggleKeepingElementInPlace`; `scrollPageToTop` (única forma de abrir outra tela do topo, 21/12/2026 — nenhuma área chama `window.scrollTo` por conta própria).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `app-abas.tsx`, `blocos-ordenaveis.tsx`, `comunidades.tsx`, `desafios-lista.tsx`, `diario-revisao.tsx`, `eu-configuracoes.tsx`, `eu-personalizacao.tsx`, `eu.tsx`, `ferramentas-atividades.tsx` e mais 15.

#### `client/src/areas/tema.ts` · 118 linhas · lógica

- **Serve para:** Tema — módulo único de aparência, cores semânticas e escala de ícones/círculos (auditoria completa aprovada em 20/12/2026).
- **Recebe:** `sanitizeAppearance(value: unknown)`; `appearanceClassName(appearance: Appearance)`; `contrastRatio(foreground: string; background: string)`.
- **Devolve:** `Appearance` (tipo); `sanitizeAppearance` → `Appearance`; `appearanceClassName` → `string`; `ICON_SIZES`; `APPROVED_ICON_SIZES`; `ICON_CIRCLE_SIZES`; `THEME_PALETTES`; `contrastRatio` → `number`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `App.tsx`, `estado.ts`, `simulacao-estado.ts`, `tests/auditoria.test.ts`.

#### `client/src/areas/tutoriais.tsx` · 971 linhas · tela

- **Serve para:** Tutoriais de cada área/ferramenta, sempre em duas abinhas com papéis separados (decisão do Maurício, 20/12/2026): - steps = aba Explicação detalhada: só o porquê — o que a área é, para que serve, as regras, os pontos, a privacidade.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `TUTORIAL_JUNTOS`; `TUTORIAL_COMUNIDADES`; `TUTORIAL_MARKETPLACE`; `TUTORIAL_FERRAMENTAS`; `TUTORIAL_TAREFAS`; `TUTORIAL_EISENHOWER`; `TUTORIAL_QUADROS`; `TUTORIAL_FINANCAS`; `TUTORIAL_ATIVIDADES`; `TUTORIAL_FOCO`; `TUTORIAL_POMODORO`; `TUTORIAL_FOCO_DIA`; e mais 11 exportação(ões).
- **Conversa com:** importa `compartilhado.tsx`, `quadros-regras.tsx`; é importado por `comunidades-lista.tsx`, `desafios.tsx`, `diario-revisao.tsx`, `eu.tsx`, `evolucao.tsx`, `ferramentas-atividades.tsx`, `ferramentas-financas.tsx`, `ferramentas-foco.tsx`, `ferramentas-menu.tsx`, `ferramentas-quadros.tsx` e mais 10.

#### `client/src/areas/tutorial.tsx` · 863 linhas · tela

- **Serve para:** Tutorial em dois níveis e perguntas frequentes. Conteúdo versionado; no aplicativo real não guarda estado de negócio, só "já viu" por usuário.
- **Recebe:** `TutorialPrimeiroAcesso(props { onClose, simpleMode })`.
- **Devolve:** `TutorialStep` (tipo); `TUTORIAL_SIMPLES`; `TUTORIAL_MODO_SIMPLES`; `TUTORIAL_AVANCADO`; `TUTORIAL_FAQ`; `AreaGuide` (tipo); `GUIAS_POR_AREA`; `TutorialPrimeiroAcesso` (tela).
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

## Simulação (sai na exportação)

#### `client/src/areas/simulacao-cenarios.tsx` · 138 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO — cenários de teste do protótipo (20/12/2026). Atalhos para chegar nas regras difíceis de alcançar jogando (baú surpresa de domingo, baú esperando, pergunta do congelamento) sem avançar semanas na mão.
- **Recebe:** `CenariosSimulacao(props { state, setState, s })`.
- **Devolve:** `CenarioSimulacao` (tipo); `CENARIOS_SIMULACAO`; `CenariosSimulacao` (tela).
- **Conversa com:** importa `estado.ts`, `formatacao.ts`, `gamificacao.tsx`; é importado por `eu.tsx`, `tests/regras-criticas.test.ts`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao-estado.ts` · 1601 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO: leitura segura do estado salvo (parseState), reexportando o estado inicial de exemplo. No aplicativo real some: a leitura vira consulta às tabelas por área no Lakebase/Postgres.
- **Recebe:** `parseState(raw: string | null)`.
- **Devolve:** `DEFAULT_STATE` (reexportado de `simulacao-estado-padrao.ts`); `parseState` → `SimState`.
- **Conversa com:** importa `assistente-tipos.ts`, `atalhos-criacao.ts`, `atividades-tipos.ts`, `blocos-ordenaveis.tsx`, `categorias.tsx`, `comunidades-exemplos.ts`, `comunidades-tipos.ts`, `conectores.ts`, `desafios-regras.ts`, `estado.ts` e mais 18; é importado por `App.tsx`, `eu-conta-backup.tsx`, `eu.tsx`, `tests/auditoria.test.ts`, `tests/regras-criticas.test.ts`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao-estado-padrao.ts` · 250 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO: estado inicial de exemplo (`DEFAULT_STATE`), separado de `simulacao-estado.ts` na auditoria completa de 21/12/2026 para nenhum arquivo perder o contexto do topo. No aplicativo real some: a conta nova nasce vazia.
- **Recebe:** nada em tempo de execução — monta o exemplo a partir das sementes de cada área.
- **Devolve:** `DEFAULT_STATE`.
- **Conversa com:** importa as sementes das áreas donas; é importado por `simulacao-estado.ts`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao-interacao.ts` · 302 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO de interação — o ritmo e as respostas das pessoas fictícias. Regra do Maurício (19/12/2026): nada de enxurrada nem mensagem nada a ver chegando do nada.
- **Recebe:** `privateReplyText(friend: Friend; text: string; turn: number; InteractionContext { streak, todayClosed, doneCount, goalTarget, pendingHabitName })`; `postReplyText(kind: "cheer" | "comment"; turn: number; friend: Friend; myText: string)`; `winCheerText(props { title, phrase, goalName, streak })`; `communityFollowUpText(props { topicTitle, myLastComment, turn })`.
- **Devolve:** `PRIVATE_REPLY_TYPING_MS`; `POST_REPLY_DELAY_MS`; `WIN_CHEER_DELAY_MS`; `CONNECTION_ACCEPT_DELAY_MS`; `InteractionContext` (tipo); `privateReplyText` → `string`; `postReplyText` → `string`; `winCheerText` → `string`; `communityFollowUpText` → `string`.
- **Conversa com:** importa `navegacao-e-voz.ts`, `pessoas.tsx`; é importado por `app-acoes-sociais.ts`, `simulacao-respostas.ts`, `simulacao-virada-dia.ts`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao-respostas.ts` · 128 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO: respostas pequenas das pessoas fictícias — digitando, depois a mensagem; incentivo à vitória compartilhada. Só respondem ao que a pessoa faz, uma vez e com contexto.
- **Recebe:** `criarRespostasSimulacao(CriarRespostasSimulacaoEntrada { stateRef, replyTimersRef, setTypingPersonId, commit, showPrivateNotice, showSimNotice })`.
- **Devolve:** `CriarRespostasSimulacaoEntrada` (tipo); `criarRespostasSimulacao` → objeto { schedulePrivateReply, schedulePostReply, scheduleWinCheer }.
- **Conversa com:** importa `estado.ts`, `pessoas.tsx`, `simulacao-interacao.ts`; é importado por `App.tsx`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao-virada-dia.ts` · 410 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** SIMULAÇÃO: o tempo passa — virada de dia/semana, movimento social calmo, desafios avançando, proteção da corrente com pergunta na manhã seguinte e ranking/passe recomeçando.
- **Recebe:** `criarAcoesViradaDia(CriarAcoesViradaDiaEntrada { stateRef, commit, showSimNotice })`.
- **Devolve:** `CriarAcoesViradaDiaEntrada` (tipo); `criarAcoesViradaDia` → objeto { advanceDay, decideStreakFreeze, advanceWeek }.
- **Conversa com:** importa `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `financas-regras.ts`, `formatacao.ts`, `habitos-tipos.tsx`, `pessoas-reconhecimento.tsx`, `simulacao-interacao.ts`; é importado por `App.tsx`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `client/src/areas/simulacao.ts` · 118 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** Simulação — o que é fictício, onde mora e como sai. Esta simulação é um protótipo funcional para aprovar fluxo e telas com o sócio.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `PecaDeSimulacao` (tipo); `PECAS_DE_SIMULACAO`; `EH_SIMULACAO`.
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

## Servidor

#### `server/src/actions.ts` · 17 linhas · servidor

- **Serve para:** Ações do servidor, separadas por área em server/src/areas/. Este arquivo só monta o mapa que o cliente chama (api.ts). No aplicativo real, cada área vira um módulo de API próprio sobre as suas tabelas; os nomes aqui são o contrato atual.
- **Recebe:** nada em tempo de execução — só entrega tipo/constante para quem importa.
- **Devolve:** `Actions`.
- **Conversa com:** importa `server/areas/assistente.ts`, `server/areas/metas.ts`, `server/areas/simulacao.ts`; é importado por `api.ts`, `formularios.ts`.

#### `server/src/areas/assistente.ts` · 42 linhas · servidor

- **Serve para:** Servidor — assistente: conversa só com os dados que o cliente manda. No aplicativo real o serviço lê agregados do usuário no banco, com as intenções cobrar/lançar/resumir tipadas; lançar emite para a área dona, nunca escreve na tabela alheia.
- **Recebe:** `assistantChat` recebe { message, context, history, from, text }.
- **Devolve:** `assistantChat` devolve { — } — Answers in the assistant chat like a normal AI, grounded only in the app data context the client sends (habits, tasks, missions, goals and the rest of the day).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `server/actions.ts`.

#### `server/src/areas/conexao-futura.ts` · 337 linhas · servidor

- **Serve para:** Servidor — conexão futura com o Lakebase (Postgres dentro do Databricks, camada transacional; decisão de 21/12/2026), preparada e DESATIVADA. Hoje o aplicativo é uma simulação no Muse: um registro único versionado, lido e salvo pelas ações de server/src/areas/simulacao.ts. Nada de Delta, lote ou camadas: cada método vira escrita direta na tabela, linha por linha, com `ON CONFLICT`.
- **Recebe:** `readDataProviderConfiguration(environment: Record<string, string | undefined>)`; `createDataRepositories(DataProviderConfiguration { mode, databricksEnabled, databricksVariant, missingVariableNames })`.
- **Devolve:** `DataProviderMode` (tipo); `DatabricksVariant` (tipo); `DataProviderConfiguration` (tipo); `DataProviderConfigurationError` (classe); `LAKEBASE_VARIABLE_NAMES`; `readDataProviderConfiguration` → objeto { mode, databricksEnabled, databricksVariant, missingVariableNames }; `AuthenticatedUser` (tipo); `HabitCheckInInput` (tipo); `HabitsRepository` (tipo); `PointEntryInput` (tipo); `PointsRepository` (tipo); e mais 7 exportação(ões).
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `server/src/areas/metas.ts` · 108 linhas · servidor

- **Serve para:** Servidor — metas: plano prático da meta maior. No aplicativo real continua no servidor, com limite de custo por usuário e o plano gravado em goals/goal_steps.
- **Recebe:** `generateGoalPlan` recebe { name, horizon, why, habits }.
- **Devolve:** `generateGoalPlan` devolve { kind, intro, steps } — Creates a practical plan for a bigger goal: a daily ritual for repeated goals, a short direct plan for simple goals, or ordered milestones for progress goals.
- **Conversa com:** importa nenhum módulo do projeto; é importado por `server/actions.ts`.

#### `server/src/areas/simulacao.ts` · 81 linhas · SIMULAÇÃO — sai na exportação

- **Serve para:** Servidor — simulação: ler, salvar e reiniciar o estado único. No aplicativo real estas três ações somem: cada área tem a sua API sobre as suas tabelas (mapa em client/src/areas/modelo-dados.ts) e o cliente nunca manda o estado inteiro.
- **Recebe:** `getSimulationState` recebe { — }; `saveSimulationState` recebe { data, baseVersion }; `resetSimulationState` recebe { — }.
- **Devolve:** `getSimulationState` devolve { — } — Returns the saved simulation state as JSON, or null on first open; `saveSimulationState` devolve { ok, conflict, version } — Saves the current simulation state so the prototype remembers taps between opens; `resetSimulationState` devolve { — } — Clears the saved simulation state, back to the starting example data.
- **Conversa com:** importa `server/schema.ts`; é importado por `server/actions.ts`.
- **Não pode:** ir para o aplicativo real nem ser recriado a partir da exportação — é ferramenta do protótipo (inventário em `areas/simulacao.ts`). Nenhuma regra do produto mora aqui.

#### `server/src/schema.ts` · 15 linhas · servidor

- **Serve para:** Registro único da simulação (`sim_state`, JSON versionado). No aplicativo real some: cada área tem as suas tabelas (desenho em `areas/modelo-dados.ts`).
- **Recebe:** Nada — só declara a tabela.
- **Devolve:** `simState` (tabela Drizzle).
- **Conversa com:** importa nenhum módulo do projeto; é importado por `server/areas/simulacao.ts`.

## Testes e pacote

#### `scripts/gerar-pacote.ts` · 526 linhas · script de pacote

- **Serve para:** Script único que gera os quatro pacotes de exportação (SQL, TypeScript, documentos/visual e completo) com manifesto SHA-256, a trava do aviso do modo Simulação e a trava contra segredo (nome de arquivo e conteúdo; `.env.example` é o único `.env` permitido). O `README.md` do projeto vai no pacote de código e a `PENDENCIAS-PARA-O-DEV.md` vai na raiz do completo, no pacote de documentos e solta na saída. Nada é enviado a ninguém.
- **Recebe:** Linha de comando: `--saida <pasta>` e `--pdf <Seu-Ritmo-visual.pdf>` (sem PDF, para e avisa).
- **Devolve:** Os quatro zips + PDF, manifesto, `ENTREGA-AO-SOCIO.md` e `PENDENCIAS-PARA-O-DEV.md` soltos na pasta de saída.
- **Conversa com:** importa nenhum módulo do projeto; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `tests/auditoria.test.ts` · 1035 linhas · teste

- **Serve para:** Testes da auditoria completa aprovada em 20/12/2026: rolagem única, acesso grátis/baú/pago, tema claro/escuro e contraste, escala de ícones, Revisão com quatro campos, Foco do dia, backup válido/inválido, nomes longos, listas vazias e contexto mínimo do assistente.
- **Recebe:** nada exportado — efeito de abertura/teste (ver Serve para).
- **Conversa com:** importa `acesso.ts`, `assistente-logica.ts`, `foco-do-dia-regras.ts`, `foco-total.ts`, `frase-revisao.ts`, `hoje-catalogo.ts`, `revisao-regras.ts`, `rolagem.ts`, `simulacao-estado.ts`, `tema.ts`; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

#### `tests/regras-criticas.test.ts` · 1223 linhas · teste

- **Serve para:** Testes das regras críticas do Seu Ritmo (auditoria de 20/12/2026, ponto 5): pontos, baú surpresa, congelamento e liberação progressiva do gratuito — as regras que, se quebrarem, só aparecem semanas depois.
- **Recebe:** nada exportado — efeito de abertura/teste (ver Serve para).
- **Conversa com:** importa `assistente-logica.ts`, `assistente-tipos.ts`, `assistente.ts`, `blocos-ordenaveis.tsx`, `congelamentos.tsx`, `desafios-regras.ts`, `estado.ts`, `ferramentas-ordem.ts`, `financas-regras.ts`, `foco.ts` e mais 11; é importado por ninguém no projeto (ponto de entrada, teste ou contrato para o aplicativo real).

## Visual e banco (contrato resumido)

#### `client/src/theme.css` · 352 linhas · visual

- **Serve para:** escala única de fontes (degraus e papéis fixos de
  título), cores semânticas do escuro e do claro
  (`.theme-light`), texto maior (`.type-large`), menu inferior em
  camadas, animações com `prefers-reduced-motion` e foco de teclado
  visível. Identidade: fundo quase preto azulado, verde vivo/teal,
  dourado/laranja.
- **Recebe:** classes que o `App` liga conforme a Personalização
  (claro/escuro, texto maior, estilo do menu).
- **Devolve:** variáveis (`--bg`, `--surface`, `--text`,
  `--accent` etc.) e classes que todas as áreas consomem.
- **Conversa com:** importado uma vez na abertura do cliente;
  nenhuma área define cor/tamanho avulso fora daqui.
- **Não pode:** ganhar tamanho de fonte fora da escala
  (`text-[Npx]`, `fontSize` avulso) nem cor de área fora das
  variáveis semânticas — regra permanente do Maurício.

#### `banco-de-dados/*.sql` · SQL do aplicativo real

- **Serve para:** desenho do banco real em PostgreSQL no Lakebase
  (o Postgres dentro do Databricks, camada transacional; decisão
  de 21/12/2026) — arquivo único (`seu-ritmo-banco-de-dados.sql`)
  e o mesmo SQL por módulos numerados por área (01 usuários … 13
  padrões transacionais), mais `BANCO-DE-DADOS.md`. Rode um ou
  outro, nunca os dois.
- **Recebe:** o desenho de `areas/modelo-dados.ts` (campo →
  tabela, relação, privacidade) e as regras de
  `O-QUE-NAO-PODE-MUDAR.md` (dono em toda linha, perfil público
  sem finanças/metas/hábitos, ponto como lançamento).
- **Devolve:** 65 tabelas, 2 views, mais de 90 índices e 6 funções
  de escrita atômica, com CHECK/UNIQUE/FK impostos pelo Postgres e
  idempotência via `ON CONFLICT`. Nada de Delta, lote ou camadas
  no aplicativo; Delta só como sincronização futura para
  relatórios pesados.
- **Conversa com:** `areas/modelo-dados.ts`,
  `areas/conexoes.ts`, `server/src/areas/conexao-futura.ts` e
  `docs/BANCO.md`/`docs/CONEXAO_FUTURA.md`.
- **Não pode:** guardar senha em texto, foto em base64 na tabela
  nem dado de pessoa sem `user_id`/dono conferido no servidor.

#### `drizzle/*.sql` · migrações da simulação

- **Serve para:** criar a tabela única do protótipo
  (`sim_state`) nesta plataforma. Não é o banco do aplicativo real.
- **Recebe:** o schema de `server/src/schema.ts`.
- **Devolve:** a tabela onde o estado único da simulação persiste
  entre aberturas.
- **Conversa com:** `server/src/areas/simulacao.ts`.
- **Não pode:** ser confundida com o SQL de `banco-de-dados/` nem
  levar dado pessoal para o pacote (o script do pacote barra
  `app.db`).
