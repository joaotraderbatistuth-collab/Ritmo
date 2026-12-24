# Seu Ritmo — documento de entrega para programar o aplicativo real

Para o sócio/amigo que vai transformar esta simulação em
aplicativo. Escrito em 19/12/2026, depois da adequação de
separação por áreas pedida pelo Maurício (sem mudar visual nem
comportamento), e atualizado em 20/12/2026 nas auditorias
aprovadas por ele: documentação no padrão atual (Saiba mais
por área), documento de fluxos linha a linha, glossário de
nomes, testes das regras críticas, telas grandes fatiadas
onde deu sem risco, cenários de teste da simulação, fonte
padronizada no aplicativo inteiro (Juntos, Ferramentas e
Praça conferidos área por área) e a regra de que clicar não
sobe ao topo.

## 1. O que você está recebendo, sem rodeio

Um **protótipo funcional muito detalhado**, não um aplicativo
pronto para publicar.

- As telas, regras, fluxos e textos estão completos e
  testados na simulação: botões respondem, dados salvam, áreas
  conversam entre si. Não há botão sem destino escondido (ver
  seção 8, revisão de pontos sem saída).
- A **fundação é de simulação**: uma pessoa só, sem login,
  dados num registro único, pessoas e interações fictícias,
  integrações em prévia rotulada. Essa parte deve ser
  **refeita do jeito certo**, não remendada.
- O valor para você: não precisa inventar o produto. Boa parte
  da lógica de tela e das regras pode ser aproveitada ou
  portada; o desenho de dados e os contratos de integração já
  estão mapeados nos arquivos citados abaixo.

Se a expectativa for "pegar o código e publicar", vai dar
problema. Se for "planta completa + modelo funcionando", é
exatamente isso.

## 2. Onde fica cada coisa

- `client/src/App.tsx` — só abertura (ler o estado salvo) e o
  `Sim`, que liga os módulos `app-*` de `areas/` (ações por
  grupo e pedaços de tela) e grava no estado único. 860 linhas
  hoje (fatiamento de 20/12/2026 à noite e levas seguintes).
- `client/src/areas/` — cada área num arquivo (Hoje, Hábitos,
  Metas, Tarefas/Quadros, Finanças, Atividades, Juntos,
  Comunidades, Marketplace, Ranking, Planta/Baús/Selos,
  Assistente/Voz, Eu/Perfil/Personalização, conectores etc.).
  Mapa completo em `client/src/areas/README.md`; cada arquivo
  tem cabeçalho dizendo o que é dono e em que tabela vira.
- `client/src/areas/modelo-dados.ts` — **o desenho do banco**:
  cada campo do estado atual, a tabela futura, as relações e
  quem pode ler. Todos os campos estão cobertos.
- `client/src/areas/conexoes.ts` — **os pontos de conexão**:
  banco, login, fotos, Strava, Google Agenda/Sheets, push,
  pagamento, moderação, IA e afiliados; o que é prévia hoje e
  qual é o contrato real.
- `client/src/areas/simulacao.ts` — **o que é fictício** e como
  sai sem desmontar o resto.
- `server/src/areas/` — ações do servidor separadas por área
  (`simulacao.ts`, `metas.ts`, `assistente.ts`) e os contratos de
  conexão futura preparados e desativados (`conexao-futura.ts`);
  `server/src/actions.ts` só monta o mapa.
- `DATA-PLAN.md` — regras que a tela promete e fontes dos
  dados de exemplo. Leia antes de mudar qualquer regra.
- `FLUXOS.md` — o caminho completo de cada ação (toque →
  confere → grava → mostra), com as partes que são só
  simulação marcadas. Leia junto deste documento.
- `MAPA-DE-MODULOS.md` — contrato de cada arquivo (para que
  serve, o que recebe, o que devolve e com quem conversa),
  conferido no código; leia só o módulo em que for mexer.
- `O-QUE-NAO-PODE-MUDAR.md` — as decisões do Maurício que são
  regra do produto, num documento só; divergiu sem decisão
  registrada, é bug, não melhoria.
- `GLOSSARIO.md` — nome da tela × nome no código × tabela
  futura, para não se perder entre português e inglês.
- `PENDENCIAS-PARA-O-DEV.md` — pendências e pedidos de
  orientação ao desenvolvedor (login, pagamento, comissão de
  afiliado na renovação, LGPD, administração, trocas na saída
  do Muse e ativação do Lakebase), para responder item a
  item; vai na raiz do pacote completo, no pacote de
  documentos e solta ao lado dos ZIPs. O `README.md` do
  projeto vai dentro do pacote de código.
- `tests/regras-criticas.test.ts` — testes automáticos das
  regras caras (pontos, baú surpresa, congelamento, liberação
  progressiva, estado antigo). Rodar com `bun test`. Ficam no
  aplicativo real.
- **Simulação separada e fora da exportação:** estado único,
  relógio da simulação, pessoas fictícias, dados de exemplo e
  cenários de teste (`areas/simulacao*.ts(x)`) são ferramenta
  do protótipo e **saem** ao programar o real — inventário
  peça por peça em `areas/simulacao.ts`. O que fica é o
  comportamento: telas, textos, regras e fluxos.
- **O modo "Simulação" é só do protótipo, aqui no Muse:** a
  pílula "Simulação" no cartão da chama, na Hoje
  (`settings.liveSimulation`), que ao clicar liga/desliga as
  respostas das pessoas fictícias, só existe rodando aqui.
  Essa função **não vai existir no aplicativo real** e não
  deve ser refletida nem recriada a partir do arquivo de
  exportação — nem o botão, nem o modo, nem o campo
  `liveSimulation`, nem respostas automáticas de pessoas
  inventadas. No aplicativo real, quem responde é gente de
  verdade. (Esclarecimento do Maurício, 20/12/2026.)
- **Interação humana é gente de verdade no aplicativo real:**
  **Comunidades, Marketplace, mensagens privadas e Juntos** são
  áreas de interação entre pessoas reais no aplicativo real —
  **não são simulação e não saem na exportação**. O que é
  fictício hoje é só o conteúdo de exemplo (pessoas, postagens,
  produtos e respostas inventadas para o protótipo, inventário
  em `areas/simulacao.ts`); as telas, regras, fluxos e tabelas
  dessas quatro áreas ficam e passam a ligar contas reais, com
  login, moderação e privacidade conforme os contratos em
  `areas/conexoes.ts` e o desenho em `areas/modelo-dados.ts`.

## 3. O que aproveitar como está (ou portando quase igual)

- **Regras de produto e réguas**: pontos e tetos
  (`areas/moedas.tsx`), planta e chama
  (`areas/gamificacao.tsx`), modos Simples/Completo e
  liberação progressiva do gratuito (`areas/estado.ts`),
  congelamento da corrente, prazos de tarefa
  (`areas/quadros-regras.tsx`), foco sem concluir antes do
  tempo (`areas/foco.ts`), selos (`areas/selos.tsx`).
- **Lógica de tela e componentes** das áreas, adaptando a
  origem do dado: hoje leem do estado único e chamam
  callbacks; no real, leem da API do módulo.
- **Importação por arquivo já real**: `.ics` do Google Agenda
  e CSV do Google Sheets, com deduplicação
  (`areas/conectores.ts`). Isso funciona de verdade hoje.
- **Assistente**: conversa e plano de meta já rodam no
  servidor com schema validado (`server/src/areas/`); a
  lógica de cobrança/resumo (`areas/assistente-logica.ts`)
  porta direto.
- **Lista minimalista** (`areas/lista-minimalista.tsx`):
  botãozinho cartão x lista e a linha da lista, um módulo só
  para Hoje, Hábitos, Tarefas, Metas, Quadros, Ferramentas e
  Comunidades. A preferência por área
  (`settings.areaViews`) vira `user_settings` no real, sem
  endpoint próprio. O acesso de cada cartão/atalho da Hoje
  no Simples (grátis, baú ou Completo) mora no catálogo
  (`areas/hoje-catalogo.ts`) e porta como regra de leitura.
- **Textos, tutorial, glossário** (`areas/tutorial.tsx`,
  `areas/ajuda.tsx`) e a escala de fontes/cores
  (`client/src/theme.css`).

## 4. O que substituir/refazer (não tente aproveitar)

- **Estado único** (`SimState` + `getSimulationState`/`saveSimulationState`): vira
  tabelas por área + API por módulo. O cliente nunca manda o
  estado inteiro no real.
- **Pessoas, postagens, comunidades, anúncios e respostas
  automáticas de exemplo**: somem (inventário em
  `areas/simulacao.ts`). Conta nova nasce vazia.
- **Relógio da simulação** (`simDate`, avançar dia/semana):
  vira relógio real no fuso da pessoa.
- **Modo "Simulação"** (pílula no cartão da chama, na Hoje;
  `settings.liveSimulation`): some inteiro, sem substituto.
  Só roda neste protótipo, aqui no Muse, para as pessoas
  fictícias responderem; não deve ser refletida nem recriada
  a partir do arquivo de exportação.
- **Foto dentro do estado** (base64 reduzida): vira arquivo
  em armazenamento próprio, chave na linha.
- **"Conectar/assinar/ativar" da prévia**: viram OAuth,
  webhook de pagamento e push de verdade (contratos em
  `areas/conexoes.ts`). Nada disso cobra ou envia hoje, e a
  tela diz isso onde a pessoa decide.
- **Componentes grandes** (`Sim`, `Ferramentas`, `Hoje`):
  reescrever sobre a API do módulo; a fronteira de área já
  está no arquivo, então dá para fazer um de cada vez.
  Metas-Hábitos já foi fatiado (20/12/2026, conteúdo idêntico,
  só mudou de arquivo): réguas em `areas/metas-regras.ts`,
  formulários em `areas/metas-formulario.tsx` e
  `areas/habitos-formulario.tsx`, calendários em
  `areas/habitos-calendario.tsx`; as telas ficaram em
  `areas/metas-habitos.tsx`, que reexporta tudo para quem já
  importava de lá. `Ferramentas` continua um componente só
  porque as sub-telas compartilham muito estado local —
  extrair seria reescrever com dezenas de props, com risco de
  mudar comportamento; o mapa das sub-telas está no
  `areas/README.md`. `Hoje` não foi mexida por decisão do
  Maurício.

## 5. Dados: como montar o banco

Siga `areas/modelo-dados.ts` entidade por entidade. Resumo
das decisões que não podem mudar:

- Toda linha de pessoa tem `user_id`; **finanças, metas e
  hábitos nunca aparecem no perfil público**.
- **Ponto é lançamento** (`point_entries`, ação × bônus
  separados); planta, liga, passe e ranking são somas por
  janela. Bônus não desbloqueia passe; apagar a chama zera os
  dias seguidos, não os pontos do mês.
- Unicidade anti-duplicação onde a simulação usa listas de
  chaves (hábito pontuado hoje, passo de meta, elogio,
  importação): vira índice único no banco.
- Dia é data no fuso da pessoa; dinheiro é centavos inteiros;
  foto é chave de arquivo.
- Excluir conta apaga/anonimiza tudo, inclusive arquivos;
  denúncia/bloqueio sobrevivem anonimizados para moderação.

## 6. Regras que não podem mudar sem decidir com o Maurício

(Lista completa e consolidada em `O-QUE-NAO-PODE-MUDAR.md`;
detalhe e motivo no `DATA-PLAN.md`. Abaixo, o resumo desta
entrega.)

- Começa no **Simples gratuito**; Completo é pago, com bônus
  e descontos. Alternar nunca apaga progresso; no Simples,
  recompensa não resgata nem avisa, mas o progresso fica e
  credita ao entrar no Completo.
- **Liberação progressiva do gratuito**: subir de estágio da
  planta rende um baú e, ao abrir, a pessoa escolhe entre os
  módulos que ainda faltam — área de baús, Foco do dia,
  Atividades, Revisão do dia e Sua Vida em Semanas — o que faz
  mais sentido para ela; o que sobrar fica para os próximos
  baús, sem ordem fixa. A explicação mora no painel de baús
  embaixo na Hoje do Simples. Ranking, Marketplace e
  afiliados continuam só no Completo, fora da escolha. Baú
  surpresa uma vez só, no domingo do Galhinho, pontos de ação
  em dobro por 7 dias.
- **Hoje em dois painéis**: Dia de hoje (chama, hábitos,
  tarefas e atalhos, para fazer) e Painel interativo
  (explicação genérica separada em cima e os Painéis logo
  abaixo, Cumprimento de hábitos primeiro, todos minimizáveis
  e reordenáveis; detalhe completo ao tocar). No Simples não
  tem Painel nem painéis: o cartão dos baús do gratuito fica
  na tela inicial, abaixo dos atalhos.
- **Tracinhos** da sequência do hábito nos dois modos: verde
  semana completa, vermelho falhou, laranja clarinho semana
  em curso.
- **Padrão de todas as áreas** (19/12/2026, noite; tutorial
  em duas abinhas na madrugada de 20/12/2026, papéis
  reescritos no mesmo dia): toda área/ferramenta abre com
  explicação simples no topo, **sem dado atual**; botão de
  adicionar logo abaixo dela, onde há o que adicionar (sem
  botão de adicionar acima da explicação); e os itens. **Sem**
  link "Ver explicação detalhada" e **sem** explicação
  detalhada no final da área: o detalhe mora no tutorial da
  área, aberto pelo botãozinho no canto do topo, com duas
  abinhas de papéis separados — **Explicação detalhada**
  explica o porquê (o que é, para que serve, as regras, sem
  nenhum "toque em") e **Como usar** é só o passo a passo de
  botões, na ordem de mexer, sem repetir o porquê. Conteúdo em
  `areas/tutoriais.tsx`; botão e janela em
  `compartilhado.tsx` (`TabHero`, `AreaTutorialButton`). Em
  Metas não há quadrinho "Como funciona". "Entender a técnica
  Pomodoro" e "Entender a matriz de Eisenhower" continuam como
  botões chip, também com as duas abinhas. A última chama da
  sequência é maior, em destaque, com selo "chama final" e
  "topo da jornada"; Minha evolução (broto) abre com o mesmo
  topo padronizado.
- **Corrente explicada simples** (19/12/2026, noite): uma
  regra só — para fazer o check-in, cumprir a quantidade de
  hábitos que a pessoa se programou, combinado
  personalizável. No tutorial de Hábitos, exemplos em cards
  com a semana desenhada: terça e quinta (tem que fazer terça
  e quinta), 3 vezes na semana (não importa o dia) e 7 vezes
  na semana (todo dia). Cada elo da corrente equivale a uma
  semana cumprida com a meta estabelecida. Tutorial, glossário e
  assistente explicam igual; dentro de cada hábito, a linha
  "Corrente: fecha a semana cumprindo…" (`habitChainRule`;
  hoje o formulário guarda só as vezes por semana — no real,
  com dias escolhidos, a mesma linha nomeia os dias).
- **Chama e check-in**: o padrão começa com **3 hábitos
  escolhidos pela pessoa** por dia; fechar esses hábitos é
  o **check-in do dia**. O número é personalizável, **mínimo
  2 e sem máximo** — a explicação diz o padrão, que é
  personalizável e o mínimo, sem falar em máximo; acima de 3
  a tela pede certeza (3 já é bastante, subir dificulta
  manter a chama). A página da chama é **só explicativa, sem
  status de hoje**, com a sequência das chamas mantida.
- **Hábitos é só corrente e hábitos**: saiu de lá a parte
  da chama e do congelamento; explicação simples no topo,
  botão **Adicionar hábito** logo abaixo dela levando direto
  ao formulário e os hábitos. O card "Perto de completar a
  semana" (o que falta em cada hábito, com "Fiz hoje"
  marcando ali mesmo e toque que abre Hábitos) mora no
  Painel interativo da Hoje, antes dos widgets. O detalhe mora no tutorial da área, nas
  duas abinhas — nada de explicação detalhada no final.
  Calendário: no modo detalhado o iconezinho some (cada
  hábito tem Mostrar calendário); no modo simples ele
  aparece desativado e ativa/desativa o calendário.
  Criar nova meta não sobe ao topo: fica no início do
  formulário.
- **Congelamento**: 2 por mês, renovados na virada, e +1
  guardado a cada baú aberto, sem vencer (régua em
  `areas/congelamentos.tsx`; quantos a pessoa tem fica na
  página da chama, em **resumo curto visível com detalhes
  recolhidos atrás de Saber mais**, não expandido por
  padrão). Nada gasto sozinho; no dia seguinte a pessoa escolhe
  usar (gasta primeiro o do mês) ou recomeçar. Amigo mandar
  um para o outro é em breve, regras a definir: hoje só
  menção na tela, sem envio implementado; no real, vira
  `freeze_transfers` no servidor.
- **Foco rápido**: não conclui antes do tempo; parar antes é
  cancelar sem registro. **Foco total** (20/12/2026): aviso
  antes de começar com a lista manual do celular (Não
  Perturbe, notificações, internet, aplicativos, celular
  longe); Personalização escolhe automático (avisos internos
  silenciados durante o ciclo — implementado) ou tudo manual.
  **Ponto de conexão do aplicativo real:** ligar/desligar Não
  Perturbe/modo Foco, notificações do aparelho e internet ao
  iniciar/terminar o ciclo exige permissão e API do sistema do
  celular (Android: acesso a Não Perturbe; iOS: Focus/
  Screen Time com entitlement) — a simulação não faz isso e o
  texto na tela diz esse limite; a lista manual é o caminho
  até essa conexão existir.
- **Planta nunca encolhe**; selos numa área única; Ranking é
  só competição (planta/baús moram em Conquistas).
- **Perfil público** nunca mostra finanças, metas nem
  hábitos. Incentivo é gesto de um toque, sem feed infinito.
- **Assistente** nunca inventa número nem afirma que executou
  o que não executou; lançar emite para a área dona.
- Toda lista de opções termina com **"adicionar uma nova"**,
  e a opção incluída fica salva para uso futuro.
- Estado/dado antigo sempre abre: campo novo opcional com
  padrão; opção removida do catálogo completa com o padrão.

## 7. Ordem recomendada para construir o real

1. **Fundação**: conta/login, banco com as tabelas de
   `modelo-dados.ts`, API por módulo com conferência de dono,
   arquivos/fotos. Sem tela nova: ligar as telas existentes
   módulo a módulo, começando por Hábitos + Hoje.
2. **Núcleo**: hábitos/check-ins/corrente/congelamento,
   tarefas/quadros, metas, pontos (`point_entries`), planta,
   modos Simples/Completo sem pagamento ainda (flag no
   servidor).
3. **Dinheiro e corpo**: finanças, atividades manuais, foco,
   revisão, Sua Vida em Semanas, etiquetas.
4. **Social**: perfil público, postagens, incentivar/elogiar,
   amigos, mensagens, bloquear/denunciar com fila de
   moderação **antes** de abrir para gente de verdade.
5. **Comunidades e Marketplace**, desafios e jogos, ranking
   por temporada, selos gravados.
6. **Integrações**: Strava e Google (OAuth + webhook),
   mantendo a importação por arquivo que já funciona.
7. **Assinatura e afiliados**: pagamento com webhook,
   Completo ligado pelo servidor, comissão calculada no
   servidor.
8. **Push e assistente completo**: cobrança agendada no
   servidor, intenções tipadas, limite de custo por usuário.

Em cada passo: a simulação continua sendo a referência de
comportamento; divergiu, ou é decisão registrada com o
Maurício, ou é bug.

## 8. Revisão de pontos sem saída (19/12/2026; refeita na auditoria completa de 20/12/2026)

Varredura completa de backend/ações, botões e fluxos,
integrações simuladas e código morto:

**Na auditoria completa de 20/12/2026** (código, backend,
botões, fonte, rolagem e exportação):

- Fonte padronizada no aplicativo inteiro: escala única e
  papéis fixos de título (aba/página, parte da aba, seção,
  cartão, corpo, apoio, legenda, selo) conferidos em Juntos,
  Ferramentas, Praça e nas demais áreas; nenhum tamanho
  avulso fora da escala (`client/src/theme.css`).
- Clicar não sobe ao topo: troca de parte dentro da mesma
  tela, página de meta/comunidade/tópico, painel
  expandindo/minimizando e ajuste na Personalização guardam
  e repõem a posição (`areas/rolagem.ts`); só trocar de aba
  ou abrir ferramenta abre do topo.
- Módulos fatiados sem mudar comportamento: formulário e
  peças de comunidade saíram de `comunidades.tsx` para
  `areas/comunidades-formulario.tsx` (com reexportação) e a
  ordem das Ferramentas virou módulo puro testado
  (`areas/ferramentas-ordem.ts`). `Ferramentas` e `Hoje`
  seguem grandes pelo motivo registrado na seção 4.
- Código morto removido (variável não usada na copa da
  planta, import duplicado nos testes), comentários velhos
  do combinado corrigidos (mínimo 2, sem máximo) e o mapa de
  exportação conferido campo a campo: todo campo do estado
  tem dono em `areas/modelo-dados.ts` (teste automático).
- Backend: as cinco ações seguem separadas por área
  (`server/src/areas/`), com schema validado e erro tratado
  na tela; nenhum ponto de conexão fingindo funcionar —
  contratos em `areas/conexoes.ts`.

**Encontrado e corrigido antes, sem mudar visual/comportamento:**

- Código morto na Hoje: três cálculos (posição no ranking,
  pontos do passe, missões cumpridas) eram computados e nunca
  exibidos — removidos, junto de parâmetros não usados no
  calendário do hábito. O compilador agora roda com
  `noUnusedLocals` sem erro, o que impede esse tipo de sobra
  de voltar sem ser visto.
- Botão de expandir bloco recolhido da Hoje dependia do clique
  da seção ao redor; ganhou ação própria (mesmo resultado,
  mais robusto para teclado/leitor de tela).
- Imports mortos e duplicados gerados pelo corte foram
  removidos; cliente e servidor compilam limpos.

**Conferido e sem beco:**

- Nenhum botão sem ação, nenhum link morto, nenhum
  `TODO`/atalho escondendo comportamento no código do
  cliente e do servidor.
- Ações do servidor: as cinco têm destino e tratamento de
  erro na tela (conflito de salvamento avisa e a pessoa
  escolhe; assistente/plano de meta mostram falha sem travar).
- Integrações simuladas estão **rotuladas onde a pessoa
  decide** ("prévia do app real", "Em breve", "nesta
  simulação", "nada foi cobrado") e têm ponto de troca claro
  em `areas/conexoes.ts`.

**Permanece como limite externo (não é beco, é fronteira):**

- Login multiusuário, banco externo, push com o aplicativo
  fechado, pagamento real, moderação de verdade e OAuth
  (Strava/Google) **não existem nesta plataforma** e não foram
  fingidos: estão isolados, documentados e com contrato
  pronto para ligar fora daqui.
- Pessoas/respostas fictícias e relógio da simulação são o
  mecanismo do protótipo; saem conforme
  `areas/simulacao.ts`.

## 9. Segurança e privacidade — cuidados mínimos

- Token de integração e chave de pagamento só no servidor,
  cifrados; nunca no cliente nem no repositório.
- Toda consulta filtra por dono no servidor; id vindo do
  cliente não prova propriedade.
- Foto: validar tipo/tamanho no servidor, remover metadados
  de localização, URL assinada para o que é privado.
- Push sem dado sensível; finanças nunca em notificação,
  perfil público ou compartilhamento automático.
- Denúncia anônima para o denunciado; bloqueio bilateral;
  anti-golpe visível no Marketplace.
- Dado do assistente não vira treino nem vai para terceiro
  sem base legal (LGPD); excluir conta apaga de verdade.
- Preço, renovação e cancelamento da assinatura claros antes
  de cobrar; "pagou" só vale vindo do webhook.

## 10. Como conferir que nada quebrou no corte

- `bun test`: testes das regras críticas (pontos e tetos,
  baú surpresa, congelamento, liberação progressiva, planta e
  baús, estado antigo, cenários da simulação) — todos verdes.
  Régua que mudar de propósito muda o teste na mesma leva.
- `bun x tsc --noEmit -p client/tsconfig.json` e
  `-p server/tsconfig.json`: limpos.
- Abrir a simulação: mesmo visual, mesmos fluxos, estado
  salvo anterior continua abrindo (o formato do estado não
  mudou nesta adequação).
- Backup exportar/importar continua funcionando; importar
  `.ics`/CSV continua entrando de verdade.

## 11. Leva de 20/12/2026 (madrugada)

- Painel Financeiro mostra a categoria que mais pesou no mês;
  fonte/tamanho padronizados no aplicativo inteiro (escala
  única em `theme.css`, papéis fixos por tipo de título);
  painéis finais: 6 (Cumprimento de hábitos com o percentual
  sozinho, Tarefas e matriz com a matriz 2×2 mantida, Revisão
  do dia, Metas, Atividades e semana com a Semana em números
  dentro, Financeiro do mês). Painel Desafios fora do catálogo.
- Sua Vida em Semanas sem explicação longa embaixo do quadro,
  com respiração guiada e afirmações positivas depois dele
  (`areas/respiracao.tsx`, sem dado gravado).
- Desafios com campos personalizáveis ao criar: meta total
  (distância da corrida), regularidade e de cada vez, com o
  plano calculando a meta (`desafios-regras.ts`, testado).
- Jogos ganha Verdadeiro ou Mito (`areas/verdadeiro-ou-mito.tsx`):
  cartas de saúde/treino/hábitos para arrastar, explicação
  depois de cada resposta, sozinho ou com amigo no mesmo
  baralho; tabelas futuras `truth_myth_games`/`truth_myth_cards`.
- Painel Sua vida em semanas como sétimo painel do Painel
  interativo: vividas, restantes, percentual, botão do quadro
  e botão da respiração guiada.
- Auditoria completa de código/backend nesta leva: sem linha
  abreviada escondendo comportamento, sem botão sem ação, sem
  conexão quebrada fingindo funcionar; mapa de exportação
  campo a campo com teste de cobertura. `bun test`: 55 verdes.
- Cumprimento de hábitos: os já cumpridos da semana ficam no
  final do painel, destacados em verde com selo "Fechou" —
  a corrida no mesmo destaque, sem ficar xoxa.
- Modo Simples: **toda área paga aparece bloqueada**, sem
  sumir — ícone clarinho, cadeadinho, escrito "Bloqueado ·
  somente versão paga", não clicável (Praça/Marketplace,
  Juntos/Desafios/Jogos, Ferramentas/Assistente/Quadros/Foco,
  Hoje/Ranking/Painel interativo/atalhos pagos,
  Eu/Conquistas e resultados da busca; a Personalização abre nos dois modos, com aparência grátis e organizar bloqueado no Simples).
  Brindes de baú do gratuito (Atividades, Revisão, Sua Vida em
  Semanas) seguem explicados na seção dos baús.
- Salvamento: um por vez com mudanças agrupadas, novas
  tentativas automáticas e faixa vermelha só após falhar de
  verdade (com "Tentar salvar agora"); pacote grande encolhe
  tirando as maiores fotos do envio em vez de nunca salvar.
- Desafios: ao criar escolhe-se **só a atividade** — correr,
  ciclismo, caminhada, natação, treino e força, movimento
  qualquer — ou cria-se uma nova; sem nome fixo tipo "corrida
  20 km" (nome opcional da pessoa, meta só na etapa Do seu
  jeito). Ciclismo/caminhada medem distância registrada,
  natação/treino medem tempo.
- Jogos abre na **tela de escolha**: Quiz ou Verdadeiro ou
  Mito, com "Trocar de jogo" para voltar. Verdadeiro ou Mito
  mostra o número real de cartas da categoria (10 misturado,
  8 numa categoria só).
- `bun test`: 58 verdes; typecheck cliente e servidor limpos.

## Atualização da auditoria completa (20/12/2026, leva final aprovada)

Tudo que a auditoria sugeriu e o Maurício aprovou entrou,
incluindo o que ele pediu depois: modo claro, Revisão do dia
com "o que devo fazer para amanhã" + anotações gerais e a
ferramenta **Foco do dia** (uma coisa importante ligada a
tarefa/hábito existente, linha fina abaixo do card
principal da Hoje com check à direita, assistente cobrando no
fim do dia; grátis nos dois modos; tabela futura
`daily_focuses`).

- Rolagem unificada (`areas/rolagem.ts`): clicar dentro da
  mesma tela não sobe ao topo em nenhuma área; voltar de
  ferramenta repõe a posição. Teste estrutural protege.
- Acesso centralizado (`areas/acesso.ts`) e tema centralizado
  (`areas/tema.ts` + variáveis em `theme.css`): modo claro na
  Personalização, grátis nos dois modos; organizar
  (etiquetas/painéis/opções do +) continua pago e aparece
  bloqueado no Simples, sem sumir.
- Arquivos grandes fatiados em 20/12/2026 à noite, com
  conteúdo idêntico e sem mudar visual nem comportamento:
  `App.tsx` (7.835 → 834 linhas, módulos `app-*`),
  `ferramentas.tsx` (5.580 → 552) e `hoje.tsx` (4.222 → 824),
  além de Comunidades, Painéis, Prévia, Desafios, Metas/Hábitos,
  Juntos/pessoas e lógica do assistente. Nenhum arquivo de
  produto passa de ~1,4 mil linhas; o maior é
  `simulacao-estado.ts`, que é simulação e sai na exportação.
  No real, cada área vira módulo de API próprio.
- Abreviações compartilhadas renomeadas (ações
  `getSimulationState`/`saveSimulationState`/
  `resetSimulationState`, formatadores e funções de voz);
  campos persistidos (`simDate`, `desc`) mantidos para não
  exigir migração — o mapeamento para o banco está em
  `modelo-dados.ts`.
- Testes: `bun test` roda regras críticas + auditoria
  (rolagem, acesso, contraste, escala de ícones, Revisão,
  Foco do dia, backup, contexto mínimo do assistente).
- Pacote regenerado nesta leva: código, FLUXOS, GLOSSARIO,
  testes, relatório de testes, PDF visual atualizado,
  instalação detalhada e manifesto SHA-256. Capturas antigas
  (`audits/`) ficam fora do pacote, sem apagar histórico.
  Nada foi enviado a ninguém: o envio é decisão do Maurício.

## Foco do dia × Revisão (20/12/2026, tarde)

- Revisão do dia mostra se o foco foi cumprido: cumprido
  compartilha a vitória no Juntos pelo editar existente
  (nunca publica direto); não cumprido pergunta se mantém
  como foco de amanhã, com ação de manter.
- Check do foco no tamanho exato do check dos hábitos
  (h-7 w-7), mesmo lugar na linha fina da Hoje.
- Selecionar como foco pelo card de hábito/tarefa (Hoje,
  Hábitos, matriz, Quadros); lista simples continua sem.
- Foco cumprido convida, opcionalmente, a escolher mais um;
  escolhendo, a linha mostra só o novo e o cumprido fica
  riscado onde foi feito. Ignorar não muda nada.
- Regras em `areas/foco-do-dia-regras.ts`
  (`dailyFocusReview`, `keepDailyFocusForNextDay`,
  `selectDailyFocusTarget`), testes em
  `tests/auditoria.test.ts`. Nada enviado a ninguém.


## Leva de 20/12/2026 (depois) — matriz, Painel, Revisão, registrar direto, blocos ordenáveis e botão +

- Matriz de Eisenhower: laranja do Agendar bem mais forte
  (`#ff6a00`) e amarelo do Delegar bem mais vívido (`#ffe600`)
  nos iconezinhos das tarefas, definição única em
  `areas/quadros-regras.tsx` (`QUADRANTS`), valendo onde os
  iconezinhos aparecerem.
- Painel interativo: o painel fixado no início mora integrado
  à explicação simples, como um bloco só e sempre aberto (de
  partida o Cumprimento de hábitos); detalhes de
  fixado/minimizar só no Saiba mais. Embaixo, os outros
  painéis minimizados. Na Personalização, "Fixar no início"
  troca o fixado: o escolhido se adapta à explicação e o
  anterior volta para os minimizados; desligar o fixado passa
  o lugar ao próximo ativo. Estado:
  `settings.homePinnedPanel`, migração `homeLayoutVersion` 15.
- Revisão do dia: explicação simples no topo — só o que é, o
  que marcar em Energia/Humor/Consegui fazer o que planejei
  hoje (cada palavra na cor dela, com exemplozinho) e os
  campos opcionais, inclusive Anotações gerais para descrever
  o dia; embaixo a frase/reflexão e depois o restante.
- Registrar direto: clicou em registrar, cai direto na parte
  de registrar, sem ir para cima (Atividades em qualquer
  botão, Revisão por lembrete/botão +/histórico, lançamento
  das Finanças). Abrir a área pelo menu continua do topo.
- Blocos internos ordenáveis onde faz sentido, ordem salva
  (`settings.toolBlockOrder`, `areas/blocos-ordenaveis.tsx`):
  Tarefas (matriz × calendário), Revisão (frase × registrar ×
  gráfico/histórico), Atividades e Finanças. Explicação de
  cima fixa; onde não faz sentido, não força.
- Botão central "+" do menu inferior alinhado pelo centro com
  os botões menores, sem mudar o tamanho.
- Recalibração das cores da matriz (20/12/2026, depois): o
  laranja forte anterior confundia com o vermelho. Agora, na
  definição única `QUADRANTS` (`areas/quadros-regras.tsx`):
  vermelho bem vívido `#ff0000` (Fazer imediatamente, e o mesmo
  vermelho na etapa A fazer e no selo de prazo fatal), laranja
  normal `#ff8c00` (Agendar, afastado do vermelho) e amarelo bem
  mais claro `#ffe873` (Delegar).
- Em Tarefas, "Reordenar blocos" mora na mesma linha dos
  ícones de alternar visualização da matriz: ele à esquerda,
  os ícones à direita (`headerRight` em
  `areas/blocos-ordenaveis.tsx`).

## Leva de 20/12/2026 (depois, foco) — ordenar cards do Foco e onde mais dava

- Foco rápido ganhou "Reordenar blocos": relógio do ciclo,
  hoje/mês e sessões recentes trocam de lugar pelas
  setinhas, ordem salva (`settings.toolBlockOrder`,
  chave `foco-rapido`). Explicação e pergunta do vínculo
  ficam fixas acima (a pergunta continua a primeira ao
  abrir); "Focar agora" cai direto no relógio, onde ele
  estiver.
- Foco do dia ganhou o mesmo: foco de hoje,
  escolher/trocar e histórico (chave `foco-do-dia`);
  explicação com a parte do Pomodoro fixa acima; sem
  histórico o bloco some sem perder o lugar na ordem.
- Conferidos os outros lugares, entrou onde fazia sentido
  e ainda não tinha: Minha evolução (planta, trilha, como
  cresce, missões, baús — títulos sem número fixo, porque a
  ordem agora é da pessoa), Sua Vida em Semanas
  (contadores, fases, quadro, reflexão; Ajustes no fim) e
  Eu nas abas Geral (meu ritmo, plano, afiliados, leitura,
  resumo rápido, semana/mês, conta, simulação, ajuda) e
  Conquistas (chama, planta e baús, liga, selos). Seção só
  do Simples ou só do Completo guarda o lugar ao trocar de
  modo.
- Ficou sem, por a ordem ser o próprio sentido ou já ter
  ordenação: Hábitos (lista única), Metas (ordem por
  prazo), Quadros (etapas do fluxo; cartão já arrasta),
  Ranking (posição é o dado), Juntos (feed com preferência
  própria), Praça (ordem Comunidades × Marketplace aprovada
  e não se mexe), Marketplace/Comunidades (lista com busca
  e filtro), Assistente (conversa), Eu → Perfil
  (identidade) e Personalização (grupos de ajuste), Hoje →
  Dia de hoje (fluxo de fazer; o Painel já reordena) e
  Ferramentas (menu já organiza).

## Auditoria completa de consolidação (20/12/2026, fim do dia)

Consolidação linha por linha dos módulos novos das levas do
dia, com testes e pacote regenerado (nada enviado a ninguém):

- Juntos com explicação genérica primeiro e detalhe de cada
  parte embaixo, na cor dela; no Simples, genérica + só
  Vitórias.
- Menu inferior com ícones das quatro abas um pouquinho
  maiores, todos iguais e bem distribuídos; "+" com tamanho
  e posição mantidos, alinhado pelo centro.
- Cores finais da matriz: vermelho bem vívido `#ff0000`,
  laranja normal `#ff8c00`, amarelo bem mais claro `#ffe873`
  (definição única em `areas/quadros-regras.tsx`; menções a
  laranja forte/amarelo vívido em seções anteriores foram
  substituídas por esta recalibração).
- Blocos ordenáveis em Tarefas, Revisão, Atividades,
  Finanças, Foco rápido, Foco do dia, Minha evolução, Sua
  Vida em Semanas e Eu (Geral e Conquistas); em Tarefas,
  Reordenar blocos e ícones de visualização na mesma linha.
- Painel fixado integrado à explicação, troca na
  Personalização; registrar cai direto no ponto pedido;
  clicar não sobe ao topo; Revisão com explicação simples;
  Foco do dia, Foco total, modo claro e Simples × Completo
  conferidos na tela e por teste automático.
- Mapa de módulos completado (`areas/frase-revisao.ts`
  entrou no `areas/README.md`); glossário ganhou blocos
  ordenáveis, painel fixado e menu inferior; relatório em
  `RELATORIO-TESTES-AUDITORIA.md`.

## Sugestões da auditoria aplicadas (20/12/2026, noite)

Aprovadas pelo Maurício na forma segura, sem mudar visual
nem comportamento consolidado (exceto o botão Participar,
pedido na mesma leva):

- **Desempenho de abertura:** Hoje imediata; Juntos, Praça,
  Ferramentas, Eu e telas sobrepostas só avaliam o módulo
  na primeira abertura (`areas/carregamento-sob-demanda.tsx`,
  pré-carga no toque/foco, altura reservada para a rolagem
  não pular). Réguas de Atividades separadas do gráfico
  (`areas/atividades-regras.ts`) e fotos preguiçosas.
  **Limite medido:** o empacotador desta plataforma gera
  arquivo único (2.202.243 → 2.224.163 bytes), então aqui o
  ganho é adiar a avaliação dos módulos pesados, não o
  download. **No aplicativo real:** cada aba/ferramenta
  vira pedaço próprio baixado sob demanda, cortando
  exatamente neste mapa; a Hoje (primeira tela) continua
  imediata e a pré-carga por intenção continua valendo.
- **Pacote por script único:** `scripts/gerar-pacote.ts`
  (versionado, vai dentro do pacote) gera pacote completo,
  só código, PDF visual, `INSTALACAO.md` e manifesto
  SHA-256, com receita fixa e trava contra banco, builds,
  dependências e capturas. Um comando, nunca defasa.
- **Leitor de tela:** anúncio da aba, pular ao conteúdo,
  marcos nomeados em Hoje/Foco do dia/Personalização, foco
  do diálogo sem rolar, Escape volta, interruptor switch
  (`areas/acessibilidade.tsx`). No real, mesmo contrato
  com VoiceOver/TalkBack.
- **Aparelho:** contratos completos em `areas/conexoes.ts`
  — push com o aplicativo fechado (cobrança do Foco do dia
  só se não feito, lembrete da Revisão só se não existir,
  fuso da pessoa, sem duplicar, toque na tela certa) e
  Foco total com Não Perturbe restaurando o estado
  anterior (limite do iOS documentado). A simulação não
  finge nenhum dos dois.
- **Participar das Comunidades:** dourado sobre a capa e
  na lista minimalista (o verde vivo brigava com a capa);
  dentro da comunidade continua o verde largo primário.

## Card inicial do Simples próximo do Completo (20/12/2026, noite)

Pedido do Maurício, sem mudar o Completo nem o consolidado:
o card inicial do Simples ficou o mais próximo possível do
Completo no compatível — mesma estrutura, tamanhos e ordem
(`client/src/areas/hoje.tsx`, bloco `corrente`).

- Ranking no Simples: bloqueado na mesma pílula, lugar e
  formato do Completo, ícone clarinho, nome apagado e
  cadeado no lugar da setinha, não clicável.
- Broto no Simples: desenho real da planta no estágio
  atual (`PlantIcon`, `areas/gamificacao.tsx`) com o nome
  do estágio; saiu o texto substituto "Cultivando bons
  hábitos". Minha evolução continua só no Completo.
- Sua Vida em Semanas no Simples, antes do baú: mesmo
  lugar, tamanho e formato, bloqueada com cadeado e
  barrinha apagada, sem dizer "somente versão paga" (vem
  ao ser escolhida num baú do gratuito).
- Pílula Simulação visível nos dois modos, como no
  Completo; chama, Tutorial e Foco do dia já eram iguais.
- Assistente e tutorial inicial com os textos atualizados;
  teste estrutural novo. 133 testes verdes.

## Hoje do Simples com alternador igual ao Completo (20/12/2026, noite)

Pedido do Maurício (`client/src/areas/hoje.tsx`): na Hoje
do Simples, os dois botões igual ao Completo — Dia de hoje
um pouco maior (1,65fr × 1fr, fonte/altura maiores) e
selecionado; Painel interativo menor, bloqueado com
cadeado e escrito Bloqueado, sem clique para usar (elemento
não clicável com rótulo de leitor de tela; painéis só no
Completo, escolha salva preservada). No card inicial, o
cadeadinho de Sua Vida em Semanas bloqueada fica na frente
do nome, antes dele e pertinho; os tracinhos embaixo
seguem nas cores de cada época da vida
(`lifePhaseColorForAge`), apagados com transparência e sem
preenchimento de progresso enquanto o baú não abre.
Ajuda, tutorial, assistente e aviso de modo acompanham;
teste estrutural novo. 134 testes verdes.

## Atalhos do Simples: só 8 (20/12/2026, noite)

`SIMPLE_HOME_BLOCKED_SHORTCUTS` em `areas/hoje-catalogo.ts`
define os 4 bloqueados do Simples — Ranking, Marketplace,
Desafios e Afiliados (ordem consolidada do catálogo;
Marketplace, Afiliados, Ranking e Desafios no pedido) —
renderizados na Hoje escritos Bloqueado, visível, com
cadeado e sem clique. Liberados cortados em 4 na Hoje e na
Personalização do Simples (badge "8 atalhos", sem Mais
atalhos no Simples; escolha do Completo preservada).
Total no Simples: 8 atalhos. Teste novo; 135 testes verdes.

Correção (20/12/2026, noite): em Sua Vida em Semanas
bloqueada no Simples, o **iconezinho dela** (Grid2x2 ciano,
o mesmo das Ferramentas) fica na frente do **nome
completo**, e o **cadeado depois que termina de escrever
tudo, no fim do nome**, pertinho — vale sobre a posição
registrada acima. Tracinhos seguem nas cores das épocas
da vida, apagados com transparência, sem preenchimento.

Correção (20/12/2026, noite): depois do cadeado de Sua
Vida em Semanas bloqueada no Simples vai escrito
**Bloqueado**, em dourado, no padrão da Hoje (Painel
interativo e atalhos bloqueados) — sem "somente versão
paga", porque ela libera no último baú do gratuito.
Tutorial e assistente acompanham.

## Prévia interativa de área bloqueada (20/12/2026, noite)

Pedido do Maurício: no Simples, tocar numa opção bloqueada
não entra na área nem libera o uso — abre uma **prévia
interativa** por cima, com **ato prático no próprio lugar**
(criar a tarefa no quadro, marcar o hábito no painel,
anunciar no Marketplace, arrastar a idade em Sua Vida em
Semanas...), exemplos simulados criados para a prévia (não
os exemplos atuais; nada grava no estado da pessoa) e
**abinha de explicação** com a base da área, o que dá para
fazer e as possibilidades. Fechar volta para onde a pessoa
estava, sem rolar ao topo (rolagem única, foco de volta em
quem abriu). Botão **Conhecer o Completo** liga a prévia do
Completo (sem cobrança nesta simulação) e pousa direto na
área experimentada; no aplicativo real, leva à assinatura.
Vale para Painel interativo, Ranking, Marketplace,
Afiliados, Desafios, Sua Vida em Semanas (que também libera
no último baú do gratuito, dito na prévia), Jogos, Quadros,
Foco rápido, Assistente, Conquistas, Etiquetas, Painéis da
tela inicial, Opções do botão +, Minha constância,
Retrospectiva, Evolução (inclusive tocar no broto do card)
e Selos — em todo lugar onde o bloqueado aparece (Hoje,
Juntos, Praça, Ferramentas, Eu, Personalização, busca e
botões Personalizar pagos). Módulo único
`areas/previa-bloqueada.tsx`; quem abre chama
`abrirPreviaBloqueada(id)` e o App monta o host uma vez.
Tutorial, ajuda e assistente acompanham. 136 testes verdes.

## Auditoria completa e pacotes separados (20/12/2026, noite)

Auditoria completa pedida pelo Maurício executada e relatada ponto a
ponto em `RELATORIO-TESTES-AUDITORIA.md` (achado, problema,
possibilidades, recomendação e corrigido, com mapa de módulos arquivo
por arquivo): módulos separados por área em arquivo próprio (97 em
`areas/`; carregadores sob demanda separados do App nesta leva, sem
mudar visual nem comportamento), sem link externo/resumido nem caminho
quebrado, nenhum botão sem saída, nenhum código resumido ou abreviação
nova, Simples × Completo, prévia interativa, Foco do dia e modo claro
conferidos na tela e nos testes (136 testes verdes, typecheck limpo).
Prompt/mensagem de envio, registro de alterações, glossário e mapa de
módulos atualizados na mesma leva. Pacotes: três separados (SQL,
TypeScript, documentos/visual) e o completo com as três pastas
separadas dentro (`01-SQL-banco-de-dados/`, `02-TypeScript-codigo/`,
`03-documentos-visual/`), gerados pelo script único, cada um com
manifesto SHA-256 conferido; PDF visual regenerado das capturas
atuais. SQL único e módulos com o mesmo conteúdo (65 tabelas, 2
views); variante do Databricks pendente de confirmação com o sócio.
Nada enviado a ninguém.

## Auditoria estática do prompt menor (20/12/2026, noite)

Revisão por leitura, sem teste e sem conexão externa nesta leva:
SQL endurecido (idempotência obrigatória, CHECK de domínio/faixa/
ordem, UNIQUE e FK completas, ranking só com conta ativa e ranking
ligado), conexão futura preparada e desativada com Lakebase
transacional × Delta analítico pendente de confirmação, e a camada
`docs/` com auditoria ponto a ponto, matriz, fluxos com IDs,
arquitetura, banco e conexão futura. Comece por `docs/AUDITORIA.md`
e `docs/CONEXAO_FUTURA.md` antes de codificar o banco. Nada foi
enviado a ninguém; o envio continua sendo decisão do Maurício.

## Mapa de módulos com contrato e lista do que não pode mudar (20/12/2026, noite)

Itens 1 e 4 propostos e aprovados pelo Maurício ("eu não quero
mexer nada de tela; mesmo se for algo só estrutural pra facilitar
pra ele, pode fazer"): só estrutura/documentação, sem mexer em
tela, visual ou comportamento.

- **`MAPA-DE-MODULOS.md`** (item 1): contrato de cada arquivo —
  para que serve, o que recebe, o que devolve e com quem conversa —
  conferido no código (cabeçalho, exportações, assinaturas e
  imports reais), agrupado por área, incluindo fundação do cliente,
  servidor, testes, script do pacote, `theme.css` e o SQL. Para
  quem programa ler só o módulo dele, sem descer arquivo grande
  perdendo o contexto do topo. Arquivo novo/renomeado/com contrato
  mudado atualiza o mapa na mesma leva.
- **`O-QUE-NAO-PODE-MUDAR.md`** (item 4): as decisões do Maurício
  que são regra do produto, num documento só — Simples × Completo
  em escala e baús, navegação/Praça, padrão de área e Saiba mais,
  Hoje/Painel, hábitos/corrente/chama/congelamento/planta, Foco do
  dia/Foco rápido/Foco total, metas, tarefas/Quadros (inclui só a
  bolinha marcar o check), Revisão, social com pessoas reais e
  perfil público, simulação fora da exportação, assistente,
  dados/banco/segurança e estrutura de código — mais o que ainda
  não é decisão (Lakebase × Delta, valores comerciais, amigo
  mandar congelamento, Foco total no aparelho) e o checklist antes
  de mudar qualquer item.
- Os dois entraram na ordem de leitura (`README-LEITURA.md`),
  nesta entrega, nos fluxos, no mapa resumido
  (`areas/README.md`), no prompt/mensagem de envio e na lista
  branca do script do pacote (`scripts/gerar-pacote.ts`), inclusive
  na trava do aviso do modo Simulação. Pacotes não regenerados e
  bateria completa não rodada nesta leva, por decisão do Maurício;
  nada enviado ao sócio.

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
