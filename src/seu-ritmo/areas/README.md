# Código separado por áreas — mapa para o sócio

Direção permanente: **tudo já pensando no aplicativo futuro,
com separação detalhada por áreas, para transformar em
aplicativo sem uma parte afetar a outra**. O documento de
entrega completo (o que aproveitar, o que refazer, ordem de
construção, limites) está em `ENTREGA-AO-SOCIO.md`, na raiz do
projeto, junto de `FLUXOS.md` (caminho completo de cada ação,
com a simulação marcada como fora da exportação),
`GLOSSARIO.md` (tela × código × tabela), `MAPA-DE-MODULOS.md`
(contrato de cada arquivo: serve para, recebe, devolve, conversa
com — itens 1 e 4 aprovados pelo Maurício em 20/12/2026, noite) e
`O-QUE-NAO-PODE-MUDAR.md` (decisões dele que são regra do
produto, num documento só). Este mapa guarda só onde cada coisa
mora hoje, em uma linha por área.

Estado em 20/12/2026 (auditoria completa + fatiamento da noite,
aprovado pelo Maurício): o `App.tsx` caiu de ~42,6 mil para 834
linhas (abertura + `Sim` ligando os módulos), `ferramentas.tsx`
de 5.580 para 552 e `hoje.tsx` de 4.222 para ~830. As ações do
App moram em `areas/app-*.ts(x)` (núcleo, avisos, rotina,
compartilhar, atividades, sociais, foco, voz, assistente, modo/
menu, topo, abas, menu inferior e sobreposições), cada módulo
recebendo estado/refs/callbacks por objeto tipado e devolvendo
as ações dele; o `Sim` só liga na ordem de dependência. Todo o
resto mora em `client/src/areas/`, um arquivo por área ou
subárea, cada um com o cabeçalho dizendo o que é dono, o que é
simulação e em que tabela vira. Fatiamento sem mudar visual nem
comportamento: conteúdo idêntico, só mudou de arquivo (conferido
linha a linha contra os originais). Bateria de testes completa
fica para depois das próximas alterações do Maurício, a pedido
dele; Banco decidido em 21/12/2026: Lakebase/Postgres transacional, sem Delta no aplicativo.

## Regras do corte (valem para toda área)

1. **Área nova ou alterada nasce em `areas/`**; o App só liga
   estado e navegação.
2. **Sem ciclo de tela:** peça de tela recebe dados e callbacks
   por props; nenhuma área importa o App de volta. Import entre
   áreas é de tipo, régua ou peça compartilhada.
3. **Tipo compartilhado mora na área dona**; o estado único
   (`SimState`, em `areas/estado.ts`) importa o tipo de lá.
4. **Régua separada de crédito:** constante e regra (quanto
   vale, degrau, marco) moram na área; quem grava no estado é
   quem orquestra (hoje o `Sim`), porque uma ação de uma área
   alimenta outra (marcar hábito credita ponto, missão e
   corrente). No aplicativo real, isso vira serviço de eventos:
   a área emite "hábito feito" e recompensas, missões e corrente
   escutam — nenhuma escreve na tabela da outra.
5. **Estado antigo sempre abre:** campo novo entra opcional
   com padrão na leitura (`stateVersion` dentro do estado);
   opção removida do catálogo é descartada na leitura e o
   espaço completa com o padrão.
6. **Foto não mora dentro do estado no aplicativo real:**
   aqui a foto de postagem é reduzida no cliente e guardada
   no estado único; lá, vira arquivo próprio com chave no
   registro da postagem.
7. **Simulação marcada:** arquivo/constante com "exemplo",
   "seed" ou "simulação" no nome ou no cabeçalho, e selo
   "prévia do app real"/"Em breve" na tela. Inventário completo
   em `areas/simulacao.ts`. Em especial, o modo "Simulação"
   (pílula no cartão da chama, na Hoje; `settings.liveSimulation`),
   que ao clicar liga/desliga as respostas das pessoas
   fictícias, só existe rodando neste protótipo, aqui no Muse:
   não vai existir no aplicativo real e não deve ser refletida
   nem recriada a partir do arquivo de exportação.
8. **Cada corte é conferido igual:** compila (cliente e
   servidor, `noUnusedLocals` ligado), abre igual,
   comportamento idêntico, estado salvo anterior continua
   abrindo. Corte que muda comportamento não é corte, é
   recurso — e recurso se decide com o Maurício.

## Modos Simples e Completo

O modo mora em `settings.appMode` no estado único
(`"simples"` padrão) e a leitura é `isSimpleMode(state)` em
`areas/estado.ts`. O botão de alternância fica no topo de tudo.
Cada área deriva o modo do estado e esconde o que é do Completo
sem apagar dado. No aplicativo real, o Completo é assinatura
paga confirmada no servidor; aqui é prévia sem cobrança.
Liberação progressiva do gratuito (em cada baú a pessoa
escolhe entre os módulos que faltam — área de baús, Foco do
dia, Atividades, Revisão do dia e Sua Vida em Semanas — o
que faz mais sentido para ela; baú surpresa de domingo,
pontos em dobro) e a régua aparência grátis × organizar
pago moram em
`areas/acesso.ts` (auditoria de 20/12/2026); `estado.ts`
reexporta para quem já importava de lá. Tema claro/escuro e
escala de ícones moram em `areas/tema.ts`.

## Mapa dos arquivos

### Fundação e contratos

| Arquivo | O que é dono |
|---|---|
| `areas/estado.ts` | `SimState` (índice de todos os campos); reexporta a régua de acesso |
| `areas/acesso.ts` | Régua única Simples × Completo: baús do gratuito na ordem, semana em dobro, aparência grátis × organizar pago |
| `areas/previa-bloqueada.tsx` (moldura e explicação) + `previa-demos.tsx` (demonstrações) | Prévia interativa de área bloqueada no Simples: tocar num bloqueado abre demonstração prática simulada da área (ato no próprio lugar, exemplos criados para a prévia, nada grava) com abinha de explicação (base, o que dá para fazer, possibilidades), fechar volta ao mesmo lugar sem rolar e botão Conhecer o Completo pousa na área na prévia paga; sem endpoint próprio, no real vira a tela de demonstração/venda de cada módulo |
| `areas/tema.ts` | Aparência claro/escuro, paleta semântica com contraste testado e escala única de ícone/círculo |
| `areas/minimalista-estado.ts` + `minimalista-contexto.tsx` + `minimalista-cabecalhos.ts` + `minimalista-hoje.tsx` e `client/src/estilos/minimalista-*.css` | Modo minimalista aprovado em 20/12/2026: mesma informação em todas as telas, cartão como cartão e lista como lista, só o layout mais simples, fiel à prévia aprovada e bem clean (refeito em 20/12/2026, à noite): fundo da página, cartão transparente só com a borda fina na cor viva, ícone sem caixinha, botão transparente com borda e texto na cor — padrão de cores da matriz de Eisenhower no clean virando o normal. A matriz fica clean também no modo normal, só a bordinha na cor (vermelho, laranja, amarelo e cinza, sempre), sem barra grande colorida. Nasce desligado (21/12/2026: ensina no modo normal e a pessoa escolhe o minimalista depois) (`settings.minimalistLayout`), o botãozinho de liga/desliga mora depois dos atalhos, no final da Hoje (saiu da Personalização e do Eu em 20/12/2026, à noite), escrito Ativar modo minimalista; ao ativar, aparece ali mesmo o botãozinho Competição e ranking para desligar/desativar também, sem pergunta; desligar volta ao visual colorido sem mudar dado nenhum. Grátis nos dois modos; no real é coluna booleana de `user_settings`, sem endpoint próprio |
| `areas/modelo-dados.ts` | Mapa campo do estado → tabela futura, relação e privacidade (todos os campos cobertos) |
| `areas/conexoes.ts` | Pontos de conexão: banco, login, fotos, Strava, Google Agenda/Sheets, push, pagamento, moderação, IA, afiliados — modo atual × contrato real |
| `areas/simulacao.ts` | Inventário do que é fictício, onde mora e o que entra no lugar — a simulação é separada e sai inteira na exportação para o sócio |
| `areas/simulacao-cenarios.tsx` | SIMULAÇÃO: cenários de teste do protótipo (Eu → Geral → Simulação) para chegar nas regras difíceis sem jogar semanas; nenhuma regra do produto mora aqui; fora da exportação |
| `areas/simulacao-estado.ts` | SIMULAÇÃO: leitura segura do estado salvo (`parseState`), reexporta o padrão |
| `areas/simulacao-estado-padrao.ts` | SIMULAÇÃO: estado inicial de exemplo (`DEFAULT_STATE`), separado em 21/12/2026 |
| `areas/formatacao.ts` | Dinheiro, datas, durações, rótulos curtos |
| `areas/formularios.ts` | Limites de campo vindos do schema das ações do servidor |
| `areas/compartilhado.tsx` | Peças pequenas: avatar, interruptor, tracinhos, confirmar excluir, topo padrão das áreas (`TabHero`) e botão/janela de tutorial detalhado |
| `areas/congelamentos.tsx` | Congelamentos da corrente: régua (2/mês + 1 guardado por baú aberto; amigo mandar é em breve, sem envio implementado), crédito/gasto e a peça discreta e clicável em Hábitos |
| `areas/tutoriais.tsx` | Conteúdo dos tutoriais detalhados de cada área/ferramenta (o botãozinho no canto do topo abre); área nova nasce com o tutorial dela aqui |
| `areas/lista-minimalista.tsx` | Botãozinho cartão x lista minimalista e a linha da lista (caixa, iconezinho, nome, tracinhos), usados por Hoje, Hábitos, Tarefas, Metas, Quadros, Ferramentas e Comunidades; preferência em `settings.areaViews` → `user_settings` no real, sem endpoint próprio |
| `areas/carregamento-sob-demanda.tsx` | Desempenho de abertura: Hoje imediata, outras abas e telas sobrepostas só avaliam o módulo na primeira abertura, com pré-carga no toque/foco e moldura que reserva altura (rolagem não pula); limite do arquivo único e desenho de pedaços do aplicativo real documentados no cabeçalho |
| `areas/acessibilidade.tsx` | Leitor de tela/teclado nas telas principais: anúncio invisível da aba aberta, foco entra na tela sobreposta e volta a quem abriu (sem rolar), Escape fecha; atalho "Pular para o conteúdo" no App e interruptor com papel switch em `compartilhado.tsx` |
| `areas/rolagem.ts` | Mecanismo único de rolagem: clicar dentro da mesma tela não sobe ao topo e o botão selecionado fica travado no lugar (âncora no último botão tocado, mesmo sem foco no celular, tempos 150/420 ms; interruptor compartilhado ancorado nele mesmo, com Ligado/Desligado escrito) em Hoje, Juntos, Praça, Ferramentas internas, Eu, Metas e lista simples; aba/ferramenta nova abre do topo, voltar repõe a posição e revelar formulário longe do botão continua levando até ele |
| `areas/navegacao-e-voz.ts` | Abas/partes e entendimento do comando de voz |
| `areas/atalhos-criacao.ts` | Opções do botão "+" personalizáveis |

### Orquestração do aplicativo (módulos `app-*`, 20/12/2026 à noite)

O `App.tsx` ficou com o componente `Sim` ligando estado e
navegação; cada grupo de ações e cada pedaço de tela mora no
seu módulo, com conteúdo idêntico ao de antes do fatiamento:

| Arquivo | O que é dono |
|---|---|
| `areas/app-avisos.ts` | Avisos, comemoração, notificações e baús surpresa |
| `areas/app-nucleo.ts` | Estado, gravação, histórico, planta/pontos e derivados do dia |
| `areas/simulacao-respostas.ts` | SIMULAÇÃO: respostas das pessoas fictícias (só protótipo) |
| `areas/simulacao-virada-dia.ts` | SIMULAÇÃO: virada do dia e lembretes (só protótipo) |
| `areas/app-acoes-rotina.ts` | Hábitos, tarefas, Foco do dia e revisão |
| `areas/app-acoes-compartilhar.ts` | Compartilhar vitória e criar a partir da vitória |
| `areas/app-acoes-atividades.ts` | Atividades, finanças e sincronização |
| `areas/app-acoes-sociais.ts` | Juntos, amigos, mensagens e Praça |
| `areas/app-acoes-foco.ts` | Foco rápido, Foco total e lembrete da Revisão |
| `areas/app-assistente-abertura.ts` | Abertura e fechamento do assistente |
| `areas/app-voz-comandos.ts` | Comandos de voz |
| `areas/app-revisao-passo.ts` | Passo a passo da Revisão do dia |
| `areas/app-assistente-avisos.ts` | Cobrança do assistente (fim do dia, Foco do dia) |
| `areas/app-acoes-assistente.ts` | Ações do assistente e lançamentos por voz |
| `areas/app-acoes-modo-menu.ts` | Modo Simples/Completo, menu "+" e voltar |
| `areas/app-topo.tsx` | Topo, bolinha do Eu e aviso de novidade |
| `areas/aviso-atualizacao.tsx` | Recado de abertura (Natal, Ano Novo e atualização até 28/12; some sozinho depois) |
| `areas/limpar-exemplos.ts` | Tira exemplos da demonstração ao carregar o estado |
| `areas/notificacoes-reais.ts` | Notificações de verdade (web push) em Eu → Geral |
| `areas/app-abas.tsx` | Despacho das cinco abas |
| `areas/app-menu-inferior.tsx` | Menu inferior e botão "+" |
| `areas/app-sobreposicoes.tsx` | Telas sobrepostas (formulários, foco, ajuda) |

### Áreas do produto

| Arquivo | O que é dono |
|---|---|
| `areas/hoje.tsx` (estado e ligação) + `hoje-tela.tsx` (desenho) + `hoje-paineis-nos.tsx` (nós dos painéis) + `hoje-bloco-corrente.tsx` + `hoje-bloco-habitos.tsx` + `hoje-bloco-tarefas.tsx` + `hoje-bloco-cartoes.tsx` + `hoje-bloco-revisao.tsx` + `hoje-bloco-metas.tsx` + `hoje-blocos-movimento.tsx` + `hoje-componentes.tsx` + `hoje-blocos.ts` + `hoje-catalogo.ts` | Aba Hoje (Dia × Painel) fatiada em 20/12/2026 à noite com conteúdo idêntico: cada bloco do Dia é um componente, o Painel ganha os nós de um módulo só e a tela desenha; catálogo dono do acesso de cada cartão/atalho no Simples (grátis, baú ou Completo) |
| `areas/habitos-tipos.tsx` + `metas-habitos.tsx` (telas Hábitos e Metas; reexporta o resto) + `metas-regras.ts` (faixas/prazo/cor/ligações) + `metas-formulario.tsx` + `habitos-formulario.tsx` + `habitos-calendario.tsx` + `metas-tipos.ts` | Hábitos, tracinhos, calendários, metas maiores 21/90/365 e formulários — fatiado em 20/12/2026 com conteúdo idêntico, só mudou de arquivo |
| `areas/perto-de-completar-semana.tsx` | Painel Cumprimento de hábitos do Painel interativo (só Completo), fixado no início de partida, integrado à explicação simples como um bloco só e sempre aberto (trocável na Personalização; os outros painéis ficam minimizados embaixo): percentual grande explicado na tela (marcações combinadas da semana já feitas), bloquinhos 2 por 2 sempre (mesmo ímpar) ou lista, cada hábito com o percentual que falta (sem tracinhos), barra, conta da semana, feitos hoje/dá para marcar/fecharam e check próprio para marcar/desmarcar hoje ali mesmo, sem parte de baixo repetindo; leitura de `habits`/`check_ins` da semana + o check-in de sempre, sem endpoint novo |
| `areas/paineis-detalhados.tsx` (índice e tipos) + `paineis-pecas.tsx` + `paineis-habitos-tarefas.tsx` + `paineis-revisao-metas.tsx` + `paineis-saldo-social.tsx` | Detalhe completo de cada Painel do Painel interativo ao expandir (Cumprimento de hábitos com o percentual sozinho, tarefas e matriz com a representação 2×2 mantida, revisão com gráfico, metas só percentual, atividades e semana juntos com a Semana em números dentro, financeiro com a categoria que mais pesou): números importantes, barras, lista curta do que está em jogo e ação ali mesmo (marcar, concluir, incentivar, abrir a meta), com botão para a área completa; só leitura das fontes de cada área + ações de sempre, sem endpoint novo |
| `areas/blocos-ordenaveis.tsx` | Blocos internos ordenáveis onde faz sentido mover (Tarefas: matriz × calendário; Revisão: frase × registrar × gráfico/histórico; Atividades: resumo × registrar × ligado × lista; Finanças: resumo × gráfico × metas de gasto × recorrentes × lançamentos; Foco rápido: relógio × hoje/mês × sessões; Foco do dia: hoje × escolher × histórico; Minha evolução: planta × trilha × pontos × missões × baús; Sua Vida em Semanas: contadores × fases × quadro × reflexão; Eu → Geral e Conquistas: as seções de cada aba), ordem salva em `settings.toolBlockOrder`, explicação de cima fixa, bloco fora da tela guarda o lugar; onde a ordem é o sentido (Hábitos, Metas por prazo, etapas dos Quadros, Ranking, Praça) não força |
| `areas/quadros-regras.tsx` | Tarefas/quadros: cartão, etapas, matriz, prazo para realizar e prazo fatal |
| `areas/tarefas-concluidas.tsx` + `tarefas-concluidas-regras.ts` | Página própria das tarefas concluídas (link em Tarefas, 20/12/2026): filtro por mês, etiqueta, classificação e área/quadro; regras puras testadas |
| `areas/financas-tipos.ts` + `financas-regras.ts` | Finanças: lançamento, recorrentes, saldo × mês |
| `areas/atividades-tipos.ts` + `atividades-regras.ts` + `atividades.tsx` | Atividades: réguas puras separadas do gráfico (quem só precisa da régua não puxa a biblioteca de gráfico na abertura), resumos, evolução e gráfico |
| `areas/foco-do-dia-regras.ts` + `foco-do-dia.tsx` | Foco do dia: uma coisa importante ligada a tarefa/hábito existente, linha fina abaixo do card principal da Hoje com check à direita no tamanho do check dos hábitos, seleção pelo card (nunca na lista simples), convite opcional a mais um foco após cumprir, fechamento na Revisão do dia (compartilhar no Juntos editando antes ou manter para amanhã), cobrança do assistente no fim do dia; no Simples bloqueado até ser escolhido num baú, tabela futura `daily_focuses` |
| `areas/foco.ts` + `ferramentas-foco.tsx` | Foco rápido (baseado na técnica Pomodoro), tela extraída na auditoria, e a trava de não concluir antes do tempo; a técnica é explicada em `TUTORIAL_POMODORO` (tutoriais.tsx), no estilo do Entender a matriz de Eisenhower |
| `areas/foco-total.ts` + `foco-total-aviso.tsx` | Foco total no Pomodoro: aviso antes de começar com a lista manual do celular (Não Perturbe, notificações, internet, aplicativos, celular longe), automático × manual na Personalização (`settings.focusTotalMode`); no automático os avisos internos silenciam durante o ciclo. A simulação não controla o aparelho — ponto de conexão documentado na entrega |
| `areas/revisao-regras.ts` + `diario-revisao.tsx` | Revisão do dia: três níveis e quatro campos opcionais (vale repetir / não repetir / o que devo fazer para amanhã / anotações gerais), histórico na mesma ordem |
| `areas/frase-revisao.ts` | Frase/reflexão do topo da Revisão do dia, escolhida pelo dia anterior registrado (revisão, foco e hábitos), sempre com autor citado e ponte com os dados da pessoa |
| `areas/vida-em-quadrinhos.tsx` + `respiracao.tsx` | Sua Vida em Semanas (quadro sem explicação longa embaixo) e a respiração guiada depois dele: inspira 4, segura 4, expira 6, gráfico da onda e afirmação positiva trocando a cada ciclo, sem dado gravado |
| `areas/ferramentas.tsx` (estado local e despacho) + `ferramentas-menu.tsx` + `ferramentas-tarefas.tsx` + `ferramentas-financas.tsx` + `ferramentas-acoes-financas.ts` + `ferramentas-quadros.tsx` + `ferramentas-quadro-detalhe.tsx` + `ferramentas-acoes-quadros.tsx` + `ferramentas-atividades.tsx` + `ferramentas-ordem.ts` | Aba Ferramentas fatiada em 20/12/2026 à noite com conteúdo idêntico: cada sub-tela é um componente e cada grupo de ações uma fábrica; a ordem das ferramentas (Assistente movível, sem ferramenta fixa) é módulo puro testado em `ferramentas-ordem.ts` |
| `areas/juntos.tsx` + `juntos-pessoas.tsx` (índice) + `juntos-incentivos.tsx` + `juntos-cartoes.tsx` + `juntos-perfil.tsx` + `pessoas.tsx` + `pessoas-reconhecimento.tsx` | Juntos/Vitórias, pessoa, postagem, elogios, perfil público — pessoas fatiado em incentivos, cartões e perfil em 20/12/2026 à noite |
| `areas/simulacao-interacao.ts` | SIMULAÇÃO: ritmo e respostas das pessoas fictícias — só respondem ao que a pessoa faz, uma vez e com contexto, sem mensagem espontânea; some no aplicativo real |
| `areas/desafios-regras.ts` + `desafios.tsx` (ligação) + `desafios-lista.tsx` + `desafios-formulario.tsx` | Desafios entre amigos, com campos personalizáveis ao criar (meta total/distância, regularidade, de cada vez); lista e formulário separados em 20/12/2026 à noite |
| `areas/jogos.tsx` + `verdadeiro-ou-mito.tsx` | Jogos: duelo de quiz e Verdadeiro ou Mito (cartas de saúde/treino/hábitos para arrastar, explicação depois de cada resposta, sozinho ou com amigo) |
| `areas/comunidades.tsx` (Praça e despacho) + `comunidades-lista.tsx` + `comunidades-detalhe.tsx` + `comunidades-topico.tsx` + `comunidades-pecas.tsx` + `comunidades-formulario.tsx` + `comunidades-tipos.ts` + `comunidades-exemplos.ts` + `categorias.tsx` | Praça: Comunidades/fórum e categorias, fatiada em lista, detalhe e tópico em 20/12/2026 à noite |
| `areas/marketplace.tsx` + `marketplace-regras.ts` | Marketplace |
| `areas/etiquetas.tsx` | Etiquetas universais |
| `areas/gamificacao.tsx` + `moedas.tsx` + `recompensas.ts` | Planta, chama, pontos/missões/baús/liga/passe (réguas) e quem credita |
| `areas/ranking.tsx` + `evolucao.tsx` + `selos.tsx` + `chama-explicacao.tsx` | Ranking, página da chama e Minha evolução (planta) no estilo de explicação do Meu Ritmo, sistema de selos |
| `areas/mensagens.tsx` | Mensagens privadas e caixa de avisos |
| `areas/assistente.ts` + `assistente-tipos.ts` + `assistente-logica.ts` (índice) + `assistente-abertura-resumo.ts` + `assistente-respostas.ts` + `assistente-cobranca.ts` + `assistente-conversa.tsx` + `voz.tsx` | Assistente: três funções, lógica fatiada em abertura/resumo, respostas e cobrança (20/12/2026 à noite), conversa e voz |
| `areas/busca.tsx` + `tutorial.tsx` + `ajuda.tsx` | Busca rápida, tutorial, glossário e mapa |
| `areas/eu.tsx` + `eu-perfil.tsx` + `eu-configuracoes.tsx` + `eu-personalizacao.tsx` + `eu-conta-backup.tsx` + `eu-resumos.tsx` | Aba Eu: Perfil, Geral, Conquistas, Personalização (abre nos dois modos; aparência grátis, organizar bloqueado no Simples), conta/conexões/backup, resumos, afiliados |
| `areas/conectores.ts` | Conectores: exemplos da prévia e importação real por arquivo (.ics/CSV) |
| `areas/seguranca.tsx` | Bloquear, denunciar, moderação, anti-golpe |

### Servidor

| Arquivo | O que é dono |
|---|---|
| `server/src/actions.ts` | Só monta o mapa de ações que o cliente chama |
| `server/src/areas/simulacao.ts` | `getSimulationState`/`saveSimulationState`/`resetSimulationState` — somem no real, viram API por módulo |
| `server/src/areas/metas.ts` | `generateGoalPlan` |
| `server/src/areas/assistente.ts` | `assistantChat` |
| `server/src/areas/conexao-futura.ts` | Contratos de conexão futura com o Databricks, preparados e desativados (auditoria estática do prompt menor): interfaces por domínio, provedor único `mock` por padrão, erro claro sem segredo; banco decidido: Lakebase/Postgres transacional (21/12/2026); adaptador concreto entra no ambiente real atrás destes contratos, ver `docs/CONEXAO_FUTURA.md` |
| `server/src/schema.ts` | Registro único da simulação; tabelas futuras em `areas/modelo-dados.ts` |

## Ainda grande, de propósito registrado

Nenhum arquivo de produto passa de ~1,4 mil linhas depois do
fatiamento de 20/12/2026 à noite. O maior é
`simulacao-estado.ts` (~1,6 mil, leitura do estado salvo), que é
simulação e sai na exportação; o estado inicial de exemplo saiu
para `simulacao-estado-padrao.ts` na auditoria de 21/12/2026. `App.tsx` (~0,8 mil), `ferramentas.tsx` (~0,6 mil)
e `hoje.tsx` (~0,8 mil) viraram ligação de estado e despacho;
o conteúdo mora nos submódulos do mapa acima, idêntico ao de
antes (conferido linha a linha e por compilação; bateria
completa fica para depois das próximas alterações, por decisão
do Maurício). No aplicativo real cada área vira módulo de API
próprio e o acoplamento de simulação some.

Testes em `tests/` (raiz do projeto, `bun test`):
`regras-criticas.test.ts` (pontos e tetos, baú surpresa,
congelamento, liberação progressiva, planta e baús, estado
antigo, cenários) e `auditoria.test.ts` (rolagem única,
acesso, tema/contraste, escala de ícones, Revisão, Foco do
dia, backup válido/inválido, nome longo, contexto mínimo do
assistente).

## O que o sócio recebe, em uma frase por camada

- **Tela:** áreas em `client/src/areas/`, App só ligando
  estado e navegação.
- **Estado:** um registro único versionado hoje; no
  aplicativo, tabelas por área conforme
  `areas/modelo-dados.ts`, fotos como arquivos próprios.
- **Servidor:** ações tipadas separadas por área em
  `server/src/areas/`; no aplicativo, uma API por módulo,
  denúncia como fila de moderação e bloqueio valendo para os
  dois lados.
- **Simulação:** isolada e inventariada em
  `areas/simulacao.ts`; sai sem desmontar o resto.
- **Conexões:** contratos em `areas/conexoes.ts`, sem fingir
  que integração real existe aqui.

Saiba mais com duas abinhas (madrugada de 20/12/2026; botão e janela chamam "Saiba mais", tutorial inicial é separado): saiu o link Ver explicação detalhada de todas as áreas e saiu a explicação detalhada retraída no final de cada uma — o detalhe mora só no tutorial da área, com abinhas Explicação detalhada (intro, extra visual e passos) e Como usar (passo a passo detalhado de mexer: etiquetas, categorias, vincular hábito a meta, tarefa a quadro etc.). Desafios, Jogos e Chama ganharam tutorial próprio com as duas abinhas; Entender a técnica Pomodoro e Entender a matriz de Eisenhower continuam como botões chip, também com as duas abinhas.

## Índice completo de arquivos

Conferência rápida de que nenhum módulo ficou fora do mapa
(acrescentado em 20/12/2026 à noite, depois do fatiamento):

- `areas/acessibilidade.tsx`
- `areas/acesso.ts`
- `areas/ajuda.tsx`
- `areas/app-abas.tsx`
- `areas/app-acoes-assistente.ts`
- `areas/app-acoes-atividades.ts`
- `areas/app-acoes-compartilhar.ts`
- `areas/app-acoes-foco.ts`
- `areas/app-acoes-modo-menu.ts`
- `areas/app-acoes-rotina.ts`
- `areas/app-acoes-sociais.ts`
- `areas/app-assistente-abertura.ts`
- `areas/app-assistente-avisos.ts`
- `areas/app-avisos.ts`
- `areas/app-menu-inferior.tsx`
- `areas/app-nucleo.ts`
- `areas/app-revisao-passo.ts`
- `areas/app-sobreposicoes.tsx`
- `areas/aviso-atualizacao.tsx`
- `areas/limpar-exemplos.ts`
- `areas/notificacoes-reais.ts`
- `areas/app-topo.tsx`
- `areas/app-voz-comandos.ts`
- `areas/assistente-abertura-resumo.ts`
- `areas/assistente-cobranca.ts`
- `areas/assistente-conversa.tsx`
- `areas/assistente-logica.ts`
- `areas/assistente-respostas.ts`
- `areas/assistente-tipos.ts`
- `areas/assistente.ts`
- `areas/atalhos-criacao.ts`
- `areas/atividades-regras.ts`
- `areas/atividades-tipos.ts`
- `areas/atividades.tsx`
- `areas/blocos-ordenaveis.tsx`
- `areas/busca.tsx`
- `areas/carregamento-sob-demanda.tsx`
- `areas/categorias.tsx`
- `areas/chama-explicacao.tsx`
- `areas/compartilhado.tsx`
- `areas/comunidades-detalhe.tsx`
- `areas/comunidades-exemplos.ts`
- `areas/comunidades-formulario.tsx`
- `areas/comunidades-lista.tsx`
- `areas/comunidades-pecas.tsx`
- `areas/comunidades-tipos.ts`
- `areas/comunidades-topico.tsx`
- `areas/comunidades.tsx`
- `areas/conectores.ts`
- `areas/conexoes.ts`
- `areas/congelamentos.tsx`
- `areas/desafios-formulario.tsx`
- `areas/desafios-lista.tsx`
- `areas/desafios-regras.ts`
- `areas/desafios.tsx`
- `areas/diario-revisao.tsx`
- `areas/estado.ts`
- `areas/etiquetas.tsx`
- `areas/eu-configuracoes.tsx`
- `areas/eu-conta-backup.tsx`
- `areas/eu-perfil.tsx`
- `areas/eu-personalizacao.tsx`
- `areas/eu-resumos.tsx`
- `areas/eu.tsx`
- `areas/evolucao.tsx`
- `areas/ferramentas-acoes-financas.ts`
- `areas/ferramentas-acoes-quadros.tsx`
- `areas/ferramentas-atividades.tsx`
- `areas/ferramentas-financas.tsx`
- `areas/ferramentas-foco.tsx`
- `areas/ferramentas-menu.tsx`
- `areas/ferramentas-ordem.ts`
- `areas/ferramentas-quadro-detalhe.tsx`
- `areas/ferramentas-quadros.tsx`
- `areas/ferramentas-tarefas.tsx`
- `areas/ferramentas.tsx`
- `areas/financas-regras.ts`
- `areas/financas-tipos.ts`
- `areas/foco-do-dia-regras.ts`
- `areas/foco-do-dia.tsx`
- `areas/foco-total-aviso.tsx`
- `areas/foco-total.ts`
- `areas/foco.ts`
- `areas/formatacao.ts`
- `areas/formularios.ts`
- `areas/frase-revisao.ts`
- `areas/gamificacao.tsx`
- `areas/habitos-calendario.tsx`
- `areas/habitos-formulario.tsx`
- `areas/habitos-tela.tsx`
- `areas/habitos-tipos.tsx`
- `areas/hoje-bloco-cartoes.tsx`
- `areas/hoje-bloco-corrente.tsx`
- `areas/hoje-bloco-habitos.tsx`
- `areas/hoje-bloco-metas.tsx`
- `areas/hoje-bloco-revisao.tsx`
- `areas/hoje-bloco-tarefas.tsx`
- `areas/hoje-blocos-movimento.tsx`
- `areas/hoje-blocos.ts`
- `areas/hoje-catalogo.ts`
- `areas/hoje-componentes.tsx`
- `areas/hoje-paineis-nos.tsx`
- `areas/hoje-tela.tsx`
- `areas/hoje.tsx`
- `areas/jogos.tsx`
- `areas/juntos-cartoes.tsx`
- `areas/juntos-incentivos.tsx`
- `areas/juntos-perfil.tsx`
- `areas/juntos-pessoas.tsx`
- `areas/juntos.tsx`
- `areas/lista-minimalista.tsx`
- `areas/marketplace-regras.ts`
- `areas/marketplace.tsx`
- `areas/mensagens.tsx`
- `areas/minimalista-cabecalhos.ts`
- `areas/minimalista-contexto.tsx`
- `areas/minimalista-estado.ts`
- `areas/minimalista-hoje.tsx`
- `areas/metas-formulario.tsx`
- `areas/metas-habitos.tsx`
- `areas/metas-regras.ts`
- `areas/metas-tela.tsx`
- `areas/metas-tipos.ts`
- `areas/modelo-dados.ts`
- `areas/moedas.tsx`
- `areas/navegacao-e-voz.ts`
- `areas/paineis-detalhados.tsx`
- `areas/paineis-habitos-tarefas.tsx`
- `areas/paineis-pecas.tsx`
- `areas/paineis-revisao-metas.tsx`
- `areas/paineis-saldo-social.tsx`
- `areas/perto-de-completar-semana.tsx`
- `areas/pessoas-reconhecimento.tsx`
- `areas/pessoas.tsx`
- `areas/previa-bloqueada.tsx`
- `areas/por-que-fazer.tsx`
- `areas/previa-demos.tsx`
- `areas/quadros-regras.tsx`
- `areas/ranking.tsx`
- `areas/recompensas.ts`
- `areas/respiracao.tsx`
- `areas/revisao-regras.ts`
- `areas/rolagem.ts`
- `areas/seguranca.tsx`
- `areas/selos.tsx`
- `areas/simulacao-cenarios.tsx`
- `areas/simulacao-estado.ts`
- `areas/simulacao-interacao.ts`
- `areas/simulacao-respostas.ts`
- `areas/simulacao-virada-dia.ts`
- `areas/simulacao.ts`
- `areas/tarefas-concluidas-regras.ts`
- `areas/tarefas-concluidas.tsx`
- `areas/tema.ts`
- `areas/tutoriais.tsx`
- `areas/tutorial.tsx`
- `areas/verdadeiro-ou-mito.tsx`
- `areas/vida-em-quadrinhos.tsx`
- `areas/voz.tsx`

## Auditoria completa de 21/12/2026 — Lakebase/Postgres

Banco decidido pelo Maurício com a orientação do amigo: Lakebase
(o Postgres dentro do Databricks, camada transacional), não Delta;
nada de lote nem camadas/pipeline; gravação direta nas tabelas,
linha por linha, atômica, com `ON CONFLICT` e índices nos filtros
principais. SQL convertido para PostgreSQL (módulos 01 a 13, o
último com os padrões transacionais), backend só aceitando
Lakebase, rolagem de tela nova na função única `scrollPageToTop`,
estado inicial de exemplo separado em
`simulacao-estado-padrao.ts` e bateria completa verde (165 testes).
Detalhe ponto a ponto em `RELATORIO-TESTES-AUDITORIA.md` e
`banco-de-dados/BANCO-DE-DADOS.md`. Nada enviado ao sócio.

## Aplicativo real (repositório Ritmo, v217)

Peças acrescentadas ao ligar o protótipo à conta real, sem mudar
visual nem regra de produto:

- `areas/area-segura.tsx` — faixa do topo na área segura do aparelho (substitui o `SafeAreaTopScrim` do Muse).
- `areas/conta-real.ts` — conta logada e régua do Completo vinda da assinatura no servidor (`/api/auth`).
- `areas/conta-real-secao.tsx` — Eu → Geral → Assinatura e sessão (entra no lugar da seção Simulação).
- `api.ts` — cliente das rotas `/api/seu-ritmo` (estado da conta) e `/api/seu-ritmo-ia` (plano da meta e assistente).
- `areas/social-contrato.ts` — contrato da parte social real (operações e visão social que o servidor devolve).
- `areas/social-ponte.ts` — compara o estado com o que o servidor já conhece e tira as operações; põe a resposta do servidor de volta no estado.
- `areas/limpar-exemplos.ts` — ao carregar, tira do estado os exemplos da demonstração e dos conectores de prévia; o que a pessoa criou fica.
- `areas/notificacoes-reais.ts` — liga, desliga e testa as notificações de verdade do aparelho (web push em /api/push).
- `areas/social-sincronia.ts` — quando sincronizar (abrir, depois de cada mudança, a cada 25 s e ao voltar ao app).
- `areas/jogos-regras.ts` — régua de pontos do quiz e do Verdadeiro ou Mito, usada pelas telas e pela parte social real.
