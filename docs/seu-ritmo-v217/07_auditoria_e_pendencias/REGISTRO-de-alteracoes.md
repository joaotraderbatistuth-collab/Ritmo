# Seu Ritmo — registro vivo de alterações (para gerar patch quando o Maurício pedir)

> **Regra permanente (pedido do Maurício em 18/12/2026, 10h12):** toda alteração feita
> no protótipo Seu Ritmo depois de um pacote enviado/gerado entra neste registro na
> hora, com data/hora, o que mudou e a versão do espaço. Quando ele pedir o patch,
> gera-se o pacote a partir daqui — sem precisar reconstruir de memória.
> Este arquivo é a fonte única do changelog pós-pacote. Nada é enviado a ninguém sem
> ele pedir.

## Marco zero

- **Pacote completo v46** — gerado em 18/12/2026 às **7h35** (America/Sao_Paulo),
  `Seu-Ritmo-pacote-completo.zip` nesta pasta (prompt + PDF visual + `codigo/`).
  É a versão que quem já instalou tem. Tudo abaixo é **depois** dela.

## Análise retroativa — o que foi feito depois do zip (18/12/2026)

| Hora (BRT) | Versão | Alteração |
|---|---|---|
| 8h32–8h37 | v47 | **Tarefas com duas datas**: prazo para realizar + prazo fatal, "restam X dias", na inicial e nos quadros, sem poluir; prazo fatal guia a ordem (principalmente urgentes/importantes e importantes/não urgentes) e gera alerta quando perto; voz entende "cria tarefa para amanhã, prazo fatal sexta". |
| 8h38–8h48 | v48 | **Comentar depois do Parabéns** continua aberto (inicial e Juntos). **Perfil de terceiro clicável** em toda parte. **"Conectar para incentivar"** antes da estrelinha de amigo próximo (estrelinha vira marcação depois). **Três qualidades novas** (Atleta de verdade, Parceiro de treino, Escuta e acolhe) fechando **oito**. **Tarefas da inicial** ordenadas por cor (vermelhas → laranjas → amarelas → cinzas) e, dentro da cor, pelo prazo fatal; feita fica no dia e sai no seguinte, não feita continua. |
| 8h56–8h58 | v49 | **Saldo total com gasto de hoje embaixo** (só o gasto do dia, em negativo) na Hoje, Finanças, Ferramentas e Eu; resultado do mês separado. |
| 9h07–9h09 | v50 | **Mensagem privada entre perfis**: botão "Enviar mensagem privada" no perfil, sistema simples sem virar chat (pensado para trocar WhatsApp). |
| 9h23–9h28 | v51 | **Área de mensagens privadas**: notificação no topo mostrando a mensagem, sem resposta flutuante; toque abre área só de privadas (nomes à esquerda, conversa ao lado); sininho vira Notificações; "Ver conversa" no perfil; busca/voz conhecem a área. |
| 10h09– | v52 (em andamento às 10h12) | **Matriz de Eisenhower em lista**: quadrantes um embaixo do outro, cabeçalhos coloridos — Fazer imediatamente (vermelho), Agendar (laranja), Delegar (amarelo), Descartar (cinza) — com os cartões abaixo de cada título. |

Detalhe de cada item, em linguagem para a pessoa que instalou:
`patch-2026-12-18/ATUALIZACOES-depois-do-zip.md`.

## Depois do patch das 10h12 — v53 a v67 (18/12/2026, até ~13h19 BRT)

> Atualizado em 18/12/2026 à tarde, a partir das entregas confirmadas no chat.
> Agrupado por tema; o mapeamento item a item por versão (v53–v67) não foi
> conferido versão a versão — conferir na árvore da versão congelada ao gerar
> o patch. Versão viva ao fechar este registro: **v67**.

- **Matriz em lista fechada** (v52) e nomes novos valendo na inicial, busca e voz.
- **Menu de baixo sempre fixo**, nunca desaparece, inclusive em Metas, Hábitos,
  assistente e perfis; barra com mais respiro.
- **Hoje:** só a chama como placar (selo/broto fora dali), brotinho discreto no
  bloco de hábitos com "clique para ver o progresso"; blocos recolhíveis;
  **todos os blocos movimentáveis, exceto o bloco da chama + cartões** (fixo);
  bloco Metas antes do de Afiliados; cores finais do "Quem já fez hoje";
  botão Parabéns em bolinha laranja no canto do cartão, coração branco, com
  Comentar e Conectar discretos ao lado.
- **Cartões/widgets da Hoje:** personalização de 9 para **54 opções** cobrindo o
  aplicativo inteiro (inclui percentual de metas cumpridas, progresso e prazo
  restante), cada um com resumo real e toque levando à área; na personalização,
  **arrastar para reorganizar** (inteiro/metade), sem precisar excluir e re-adicionar.
- **Atalhos rápidos** embaixo: cartão de Afiliados recolhível com ganhos (ganho
  real em destaque, exemplo menor embaixo) e seis atalhos menores, três por
  linha, personalizáveis; atalho esticado de ponta a ponta do Assistente
  pessoal; Personalizar abre já na seção de atalhos. Troca de Tarefas por
  Atividades nos atalhos foi pedida e **cancelada por ele** — não aplicada.
- **Assistente:** nome único **"Assistente pessoal"** (com "(falar)" onde é voz) —
  sem "Jarvis", porque o aplicativo será externo; conversa agrupada por
  Hoje/Ontem/Antes recolhidos, sugestões atrás de botãozinho.
- **Juntos:** topo explicando conquistas/colaboração/incentivo; interesses de
  conexão no perfil alimentando filtro; parabéns faltantes separados de quem
  ainda não fez; **Jogos** depois de Desafios (duelo de quiz, expira em 24h;
  Clássico, Relâmpago, Tema surpresa, Revanche).
- **Comunidades/Marketplace:** categorias com cor nos dois (Marketplace Serviço
  verde, Produto azul, Empresa dourado, Outros cinza; assuntos do fórum com
  cor/ícone, vários por post, criar novo na hora); selo discreto "Exemplo" nos
  anúncios de exemplo; na descrição, **Fórum em verde e Marketplace em laranja**.
- **Eu em três abas** (Conquistas/Geral/Configurações), abrindo em Conquistas;
  Afiliados embaixo dos selos, com percentuais sugeridos 40%/10%/5% e exemplo
  em reais; selos ampliados para **24** (Incentivar/Fazer/Comunidade, bronze/
  prata/ouro, desbloqueio conforme a planta cresce).
- **Atividades como alma do aplicativo:** não só esporte — leitura, curso,
  certificação, desenvolvimento pessoal, carreira e saúde; atividade ligada
  marca hábito, avança meta e fecha cartão; **compartilhar conquista nunca
  ligado por padrão**; "Sincronizar agora" do Strava na simulação.
- **Etiquetas universais em tudo:** opcionais, cinco básicas + criar novas,
  visíveis ao criar/editar meta, tarefa, hábito, quadro e atividade, busca por
  etiqueta; **Personalizar etiquetas** dentro do Personalizar (criar, renomear,
  cor, ícone, ordem, excluir, alcançando o que já está etiquetado).
- **Auditorias aplicadas em pacotes A–F** (confiança nos números, Hoje mais
  leve, Juntos sem poluição, Marketplace/Afiliados com saída, assistente com um
  nome, Quadros enxutos) e sugestões da auditoria completa da tarde aplicadas:
  nome **Ranking**, título só "Tarefas", voltar para a origem do atalho, etc.
- **Ícones:** meta com alvo, tarefa com bandeirinha. Planta: "Floresta madura"
  virou **"Floresta densa"**.
- **Tutorial em dois níveis:** simples de 6 passos (integração, Hoje, menu, "+",
  topo, Juntos, Comunidades) e, no fim, "Quer aprender mais?" para o avançado
  de 10 passos (metas 21/90/1 ano → hábitos → tarefas → matriz → quadros como
  CRM → atividades/Strava → corrente/elos/congelamentos → perguntas frequentes);
  **"Ver tutorial"** discreto, pequenininho com bordinha arredondada, no cartão
  da chama; rever também em Eu > Configurações.

## Estado dos pacotes

- **Patch 18/12/2026** — montado em `patch-2026-12-18/` a pedido do Maurício
  (10h11): prompt de atualização + lista de alterações + código da última versão
  estável (v51). A matriz em lista (v52, em andamento) entra descrita no prompt;
  quando fechar, ou gera-se um patch 2 só com ela, ou refaz-se este incluindo o
  código dela — decisão dele. **Defasado**: não cobre nada da seção v53–v67 acima.
- **Pacote completo** continua o das 7h35 (v46) e está defasado em relação a
  tudo acima. Para quem ainda não instalou: só refazer quando ele disser
  "congela", uma vez só, com código, PDF visual, prompt/entrevista e mensagem
  atualizados. **Patch novo só quando ele pedir** (regra dele) — este registro
  já está fechado até a v67 para gerar na hora.

## Fluxo para gerar o patch quando ele pedir

1. **Congelar a referência**: anotar a versão viva do espaço
   (`~/workspace/space-versions/seu-ritmo-simulacao-simplificada/live`) e confirmar
   que não há edição em andamento; se houver, ou espera fechar, ou o item entra só
   descrito no prompt, sinalizado como em andamento (como foi com a matriz).
2. **Fechar a lista**: tudo neste registro desde o último pacote/patch vira a lista
   de alterações, em linguagem simples, agrupada por tema, com o que a pessoa vai
   ver de diferente. Nada de jargão de código.
3. **Montar a pasta do patch** em `seu-ritmo-entrega/patch-AAAA-MM-DD/` com:
   - `ATUALIZACOES-depois-do-zip.md` — a lista;
   - `PROMPT-de-atualizacao-patch.md` — prompt para o assistente da pessoa aplicar
     **sem reinstalar, sem refazer entrevista e sem apagar dados/personalizações**,
     identidade visual fixa, testar cada item e resumir o que mudou;
   - `MENSAGEM-patch-para-enviar.md` — mensagem pronta no formato dele (zip com três
     itens, atualizar sem perder dados, cores fixas, simples);
   - `codigo/` — código da versão estável congelada (árvore da versão em
     `space-versions/.../vNN/tree`, completada com `space.json`, `icon.webp`,
     `bun.lock`, `DATA-PLAN.md`, `INSTALACAO.md`, `README.md` e `drizzle/meta/`
     do pacote; **sem** `node_modules`, `app.db`, `audits`, `.space-build*`,
     `server/dist`).
4. **Zipar** como `Seu-Ritmo-patch-atualizacao.zip` (prompt + lista + `codigo/`),
   conferir a listagem do zip e gerar `MANIFESTO-SHA256.txt` do patch.
5. **Entregar no chat**: lista resumida + zip + mensagem pronta. **Não enviar a
   ninguém** — quem envia é o Maurício.
6. **Atualizar este registro**: marcar até qual versão o patch cobre; alterações
   seguintes começam uma nova seção "depois do patch de AAAA-MM-DD".

## Como manter o registro vivo daqui em diante

- Cada pedido de alteração no Seu Ritmo que for aplicado ganha uma linha na tabela
  (hora BRT, versão resultante, o que mudou em uma frase) **na entrega**, sem
  esperar ele pedir patch.
- Alteração pedida e ainda em andamento entra marcada como tal e é fechada quando a
  versão subir.
- Se ele disser "congela", fecha-se o ciclo: gera-se patch (para quem já instalou)
  e/ou pacote completo novo (para quem vai instalar), e o marco zero passa a ser
  esse pacote.
- Ressalvas permanentes do protótipo: código leva dados de exemplo (o prompt manda
  substituir pelos dados da entrevista) e capturas do PDF mostram o nome dele;
  fotos/contas/servidor ficam para a programação de verdade.

## Novo marco — pacote completo refeito em 18/12/2026 (tarde, BRT)

- A pedido do Maurício (15h20 BRT), o **pacote completo foi refeito** a partir do
  código vivo **v74** (inclui tudo até os blocos recolhidos com resumo e nomes
  coloridos expandindo ao tocar em qualquer parte): `Seu-Ritmo-pacote-completo.zip`
  (2.036.159 bytes, SHA-256
  `9a8495edc4c7191e375869a61427383e216e2c843152de1375dd85c35fb8e127`) e
  `Seu-Ritmo-codigo-fonte.zip` refeito junto. Manifesto atualizado.
- **Simulação mantida no pacote e ligada como padrão** (`liveSimulation: true`
  no código); prompt e mensagem mandam avisar na entrada que está ligada e que
  desliga no botãozinho "Simulação" do cartão da chama.
- **Entrevista inicial encurtada** no prompt/mensagem: 7 perguntas rápidas
  (nome; hábito; meta curto prazo; meta médio/longo; atividade para rastrear;
  tarefa para agendar; finanças se quiser), puláveis.
- Prompt reescrito fiel ao estado atual (54 widgets, etiquetas em tudo, Jogos,
  Marketplace/Afiliados, tutorial em dois níveis com posicionamento, frase do
  dia, blocos recolhidos com resumo, calendário abaixo da matriz, conexões
  simuladas, Floresta densa, Ranking). PDF visual mantido o anterior — o prompt
  diz que, em divergência, o código manda.
- Nada enviado a ninguém. Alterações futuras entram em nova seção pós-este pacote.

## Atualização do pacote em 18/12/2026 (15h23 BRT) — lista de arquivos no prompt

- A pedido do Maurício, o `PROMPT-para-enviar-junto.md` dentro do zip ganhou a
  seção "Arquivos dentro do zip (o que cada um faz)", explicando prompt, PDF
  visual, `codigo/INSTALACAO.md`, `README.md`, `space.json`, `DATA-PLAN.md`,
  `AGENTS.md`, dependências/configuração, `icon.webp`, parte visual
  (`client/`), `App.tsx`, as 7 fotos da simulação em `client/src/assets/`,
  servidor (`server/src/`) e `drizzle/`. Entrevista curta de 7 perguntas e
  demais instruções mantidas.
- Pacote completo regerado: `Seu-Ritmo-pacote-completo.zip` (2.036.773 bytes,
  SHA-256 `b673a7835dba9ac063d8f26eec7377779b6305333257d23486866ff6a4b77665`).
  Código-fonte zip inalterado. Manifesto atualizado.
- Prompt de envio para a pessoa ficou simples: mandar o zip e pedir para
  instalar seguindo as instruções do `PROMPT-para-enviar-junto.md` dentro dele.
- Nada enviado a ninguém.

## Depois do pacote das 15h23 de 18/12/2026 — zip defasado, patch só quando ele pedir

- Auditoria UX (pontos sem saída, repetições, confusões), nada aplicado sem
  aprovação item a item. Item 1 (entradas repetidas): ele mandou não mexer agora.
  Item 11 (escrever ligada/desligada no botão Simulação): ignorado por ordem dele.
- **Itens 2 a 7 aplicados** (entrega ~15h35 BRT): "dia fechado" uma vez só e botão
  verde em estado feito; contagens com legenda colada; tarefa de amanhã fora de
  "Tarefas de hoje" ou com motivo escrito; no hábito "Combinado:" e meta ligada
  "Meta maior:"; nomes arrumados (quiz = duelo, Ranking é a página e Liga só
  nomeia a temporada, "+" com título e rótulos claros); Marketplace/Afiliados com
  um botão honesto de prévia e voltar para a aba de origem.
- **Chama em três lugares** (pedido dele no meio da auditoria): topo de Conquistas
  no Eu, abaixo do nome no perfil das pessoas e no perfil público dele.
- **Itens 8, 9, 10 e 12 aplicados** (entrega 15h38 BRT): selo "Eu" embaixo das
  iniciais no topo, lupa/sino só no ícone, "Editar blocos" (inclusive tutorial);
  explicação do Juntos curta mas presente (Vitórias/Desafios/Jogos em duas linhas)
  e nomes junto das iniciais em quem já fez hoje; resumos recolhidos no celular em
  duas linhas com preço/comentários sem corte e respiro acima do menu; bastidores
  com selo "prévia do app real" em Conexões, estado salvo com versão de formato,
  teto folgado e fotos reduzidas antes de guardar (caminho de exportação no plano
  de dados).
- **Consequência:** o `Seu-Ritmo-pacote-completo.zip` das 15h23 (SHA b673a783…)
  **não contém** os itens 2–10 e 12 nem a chama nos três lugares. Refazer pacote
  ou gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém.

## Continuação em 18/12/2026 (16h06–16h38 BRT) — depois dos itens 8–12

- **Juntos (16h06 BRT):** cartão de incentivos retirado a pedido dele; no lugar,
  cartão "Compartilhe seu ganho", com atalhos dos hábitos feitos e botão principal.
- **Hoje (16h11 BRT):** ao marcar hábito, botão simples Compartilhar embaixo do
  hábito, publicando direto nas Vitórias.
- **Comunidades + Compartilhar (16h17 BRT):** comunidades em cartões quadrados,
  dois por linha, tópicos dentro como estavam; Compartilhar menor, dentro do
  cartão do hábito.
- **Compartilhar + Atividades (16h23 BRT):** Compartilhar centralizado no cartão;
  título "Atividades" no cartão de distância/corrida.
- **Compartilhar + Saldo total (16h26 BRT):** correção dele — Compartilhar dentro
  do cartão, embaixo como última informação e centralizado; setinha de clique
  padronizada nos cartões da Hoje, incluindo o Saldo total.
- **Quatro pedidos (16h38 BRT):** 1) botão excluir sempre visível, com confirmação
  no próprio cartão e Desfazer — hábitos, tarefas, metas, passos do plano,
  atividades, duelo de quiz, desafio encerrado e conversa privada (o que já tinha
  excluir continua); 2) Metas separadas por prazo com cor — curto verde, médio
  dourado, longo roxo — e tocar numa meta abre a página detalhada só dela, com
  plano, hábitos/tarefas ligados, editar e excluir; 3) Atividades reorganizada —
  resumo semana/mês, registrar rápido em botõezinhos, botão principal, ligado ao
  ritmo de hoje, evolução, lista com filtro e grupos Hoje/Esta semana/Anteriores,
  Strava compacto no fim; 4) Juntos — cartão Compartilhe seu ganho com campo de
  digitar já aberto, botõezinhos de hábitos/conquistas, "adicionar uma nova",
  frase e foto opcionais, publicando dali mesmo.
- **Auditoria (pedida 16h36 BRT):** auditoria aprofundada e completa, com
  sugestões bem explicadas, rodando depois dessas entregas — nada dela aplicado
  sem aprovação dele.
- **Consequência:** o pacote das 15h23 ficou ainda mais defasado. Refazer pacote
  ou gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém.

## Continuação em 18/12/2026 (17h08–17h12 BRT) — depois dos quatro pedidos

- **Chama com nome próprio (17h08 BRT):** chama desvinculada da planta, com
  12 nomes de constância — Faísca, Fazedor, Constante, Persistente,
  Disciplinado, Imparável, Guardião da Chama, Mestre do Foco, Lenda da
  Constância, Mito da Constância, Deus do Foco e Deus da Constância. Planta
  segue Semente → Floresta Amazônica. Check-in explicado na tela: só entrar
  não conta; cumprir o combinado de hábitos do dia confirma sozinho; tarefa
  não influencia a chama (decisão dele). Congelamentos e consequência de
  faltar explicados no histórico das chamas.
- **Hoje só com check (17h12 BRT):** botões de apagar hábito/tarefa saíram da
  Hoje; ali é só marcar. Apagar continua nas áreas de cadastro (Hábitos e
  matriz/Quadros), com a mesma confirmação.
- **Auditoria (pedida 16h36 BRT):** ainda não entregue até 17h12 BRT;
  retomada em 18/12/2026 no fim da tarde, só leitura, sugestões explicadas
  item a item, nada aplicado sem aprovação dele.
- **Consequência:** o pacote das 15h23 segue defasado também dessas duas
  alterações. Refazer pacote ou gerar patch **só quando ele pedir/congelar**
  — nada enviado a ninguém.
- **Auditoria entregue (17h20 BRT):** auditoria aprofundada concluída sem
  alterar o protótipo. Achado principal: excesso de informação competindo
  com o check-in; na captura móvel nenhum hábito aparece na primeira tela e
  o estado do check-in se repete três vezes. Inconsistência concreta:
  "Excluir meta" ainda aparece na Hoje, contra a regra "Hoje só check".
  Sugestões em 8 pacotes aguardando aprovação item a item — atenção: os
  pacotes 1 e 2 mexem em topo/Hoje, que ele já mandou não enxugar; nada
  aplicado.

## Continuação em 18/12/2026 (17h25–17h36 BRT) — depois da auditoria entregue

- **Cartão da chama (17h28 BRT):** nome da chama (ex.: Fazedor) na própria
  chama, sem rótulo separado; saiu a informação repetida de check-in feito
  dali e a contagem do botão de fazer check-in (botão mantido, rola para os
  hábitos). "Excluir meta" saiu da Hoje — Hoje é só check, apagar é nas áreas
  de cadastro.
- **Auditoria — decisões dele (17h31–17h34 BRT):** Hoje mais curta: não mexer
  na Hoje. Conta nova vazia: não agora. Menos nomes: com o tempo as pessoas
  acostumam; glossário curto e mapa de navegação aprovados e aplicados.
  Gamificação mantida (não tirar), com peso maior no que depende da pessoa —
  check-in, hábitos e atividades, não tarefas: "ela não compete com ninguém,
  ela compete com ela mesma".
- **Aplicado e entregue (17h36 BRT):** social seguro (denunciar e bloquear em
  perfis, postagens, comentários, tópicos, mensagens privadas e anúncios;
  aviso "Compra segura" anti-golpe no Marketplace; dicas e explicação de
  moderação nas Configurações); glossário curto e mapa de navegação nas
  Configurações, acháveis pela busca rápida; pesos novos — check-in/fechar o
  dia 10→20, hábito 5→8, atividade com prova Strava 7→15 e manual 2→6,
  tarefa continua 3, degraus de divisão/passe recalibrados; código começando
  a separar por áreas em client/src/areas/ sem mudar comportamento. Hoje não
  mexida e conta nova vazia não feita, como ele pediu. Aguardando teste dele.
- **Consequência:** o pacote das 15h23 segue defasado também dessas
  alterações. Refazer pacote ou gerar patch **só quando ele pedir/congelar**
  — nada enviado a ninguém.

## Continuação em 18/12/2026 (18h03–18h21 BRT) — Eu em 4 abas e auditoria aplicada

- **Eu em 4 abas (18h03–18h09 BRT):** Geral tinha ficado grande e confuso;
  ele pediu aba Perfil separada, só com o que é de perfil, e Geral só com o
  geral. Depois pediu abas maiores, divididas em quatro áreas certinhas.
  Entregue e depois corrigido na auditoria abaixo: Perfil, Geral, Conquistas
  e Personalização.
- **Auditoria profunda (pedida 18h11 BRT, entregue 18h12 BRT, só leitura):**
  forte = chama placar único, check-in de um toque, gamificação competindo
  consigo mesmo, social seguro, glossário/mapa, tecnicamente limpo.
  Preocupa = (1) Hoje longa/nove blocos, (2) "Check-in 3/3" acima de quatro
  hábitos parecendo contradição, (3) Eu em grade abrindo em Conquistas,
  (4) moedas demais, (5) bastidores num arquivo só/estado único.
  Ele esclareceu o check-in: a pessoa determina quantos hábitos fecham o dia
  (um, dois, três...), o que passa é bônus.
- **Decisões dele (18h15–18h17 BRT):** item 1 ignorado (não enxugar a Hoje);
  item 2 aceito, botar a frase; item 3: Eu em **linha única** dividida pelos
  quatro, bem aproveitada/espaçada, **abrindo em Perfil**; item 4 aceito sem
  tirar nada do que existe (só ordem de vitrine); item 5 aprovado, feito de
  forma bem detalhada para o sócio transformar em aplicativo sem uma parte
  afetar a outra. Regra dele: aplicar repensando já em transformar isso num
  aplicativo futuro.
- **Aplicado e entregue (18h21 BRT):** frase "3 do combinado feitos, o resto
  é bônus" colada no contador do check-in (número acompanha o combinado);
  Eu em linha única, quatro quartos iguais (Perfil, Geral, Conquistas,
  Personalização), abrindo sempre em Perfil; moedas reunidas em Conquistas
  (liga/divisão, passe, missões e baús numa seção, selos logo abaixo; na
  frente só chama, corrente e planta; sem cartão/atalho de moeda na Hoje,
  sem cartão de Ranking no Geral, sem Selos em Ferramentas — busca e voz
  continuam achando pelo nome); bastidores com separação detalhada por áreas
  (formatação, moedas e catálogo da Hoje saíram nesta passada, somando a
  categorias, gamificação, segurança e ajuda; mapa em
  client/src/areas/README.md com onde cada área mora, dados dela, tabela no
  aplicativo real e ordem de continuação, sem mudar comportamento).
  Aguardando julgamento dele na tela.
- **Consequência:** o pacote das 15h23 segue defasado também dessas
  alterações. Refazer pacote ou gerar patch **só quando ele pedir/congelar**
  — nada enviado a ninguém.

## Continuação em 18/12/2026 (18h23–18h40 BRT) — assistente pessoal e de voz

- **Dúvida dele (18h23 BRT):** não tinha gostado do assistente virtual e
  cogitou tirar, pedindo ajuda para pensar numa utilidade boa.
- **Direção aprovada por ele:** principal do assistente no chat é cobrar
  com contexto, lançar sem navegar e resumir a semana; conversa livre
  continua respondendo. Botõezinhos de quebra-gelo na frente com as
  ações principais, tudo que der para facilitar clicando deve ser clicável,
  de forma intuitiva e fácil de usar.
- **Aplicado e entregue (18h35 BRT):** assistente do chat refeito nessa
  direção, com opções clicáveis.
- **Correção dele (18h36–18h39 BRT):** ele falava do chat, não do
  assistente de voz do topo. O do topo fica como era antes: fala a
  pergunta ("O que você quer fazer?") e só depois abre o microfone para a
  pessoa falar, com as opções de lançamento de sempre e sem botões de
  cobrar/lançar/resumir. Os botões dentro do chat ficaram grandes demais.
- **Aplicado e entregue (18h40 BRT):** topo restaurado como antes;
  funções cobrar/lançar/resumir e quebra-gelos só dentro do chat do
  assistente pessoal, com botões menores e compactos. Aguardando julgamento
  dele na tela.
- **Consequência:** o pacote das 15h23 segue defasado também dessas
  alterações. Refazer pacote ou gerar patch **só quando ele pedir/congelar**
  — nada enviado a ninguém.

## Continuação em 18/12/2026 (18h40–20h04 BRT) — assistente em chat, Sua Vida em Semanas, Ranking/selos, conectores e última auditoria

- **Assistente pessoal em formato de chat (18h40–18h50 BRT):** ele achou a
  versão anterior confusa e com botões grandes demais ocupando a tela.
  Correção dele: conversa ocupando a tela maior; botõezinhos pequenos em
  cima com ações pré-programadas; respostas sugeridas dinâmicas embaixo,
  conforme a pergunta (sem "não, obrigado" genérico); botão de falar
  pequeno embaixo; conversas salvas do lado, estilo ChatGPT, sem a nova
  apagar a anterior. O chat não é fixo nas três funções: conversa como IA
  normal, respondendo com base nos dados do aplicativo (tarefa de hoje,
  missão, metas de curto prazo) e cobrando ao longo do dia. Limite dito a
  ele: cobrança com notificação chega com o aplicativo aberto ou ao voltar;
  fechado, vira notificação do aparelho só no aplicativo de verdade.
  Assistente de voz do topo segue como antes (fala a pergunta e abre o
  microfone). Aguardando julgamento dele na tela.
- **Sua Vida em Semanas — ferramenta nova (pedida ~18h52 BRT):** adaptada do
  espaço "Minha Vida em Quadrinhos/Quadrados" dele, na identidade visual do
  Seu Ritmo. Pessoa informa a idade; cada quadrinho é uma semana, cada
  linha um ano, horizonte de 100 anos; quadrinho só preenche quando a
  semana completa, automático, sem a pessoa fazer nada. Explicação dentro
  da área (cada quadrado = uma semana, cada linha = um ano), momento de
  reflexão e espaço reservado para meditação guiada que ele grava depois.
  Na Hoje: bloco fixo, não editável, como última coisa do primeiro painel,
  depois dos cartões (km/matriz); ali só a frase e o gráficozinho, sem
  explicação (explicação só dentro da área). Frase em branco, dias vividos
  em vermelho e restantes em verde, acima do gráfico. Tocar no gráfico vai
  para Sua Vida em Semanas; tocar na chama continua indo para o Ranking,
  sem texto "clique na chama". Ferramentas continua com número par sem
  contar o assistente: entrou Sua Vida em Semanas e Selos saiu da grade
  (selo é conquista, não ferramenta) — ele confirmou que faz sentido.
- **Posição no ranking junto da chama (decisão dele, ~19h07 BRT):** sem
  escrever "clique para ir ao ranking"; a posição aparece junto dos dias
  seguidos (ex.: "2º lugar no ranking · 13 dias seguidos"), abaixo do nome
  da chama (Fazedor), para a pessoa entender que ali é ranking. Ele pediu
  para pensar junto; ficou a posição pequena em cima à esquerda na chama
  sem competir com o nome, e depois a posição junto dos dias seguidos.
- **Selos mantidos e padronizados (~19h10–19h25 BRT):** ele cogitou tirar
  os selos por excesso; explicado que selo é medalha por comportamento
  repetido (24, famílias Incentivar/Fazer/Comunidade, bronze/prata/ouro,
  desbloqueando conforme a planta cresce) e baú é prêmio raro de marco —
  decidiu manter. "Conquistas" de marco/comum/rara dentro do Ranking eram
  os mesmos selos com outro nome: padronizado tudo como **selo** (Ranking,
  Conquistas do Eu e perfil público), com área única de todos os selos em
  Conquistas do Eu. Chama × planta esclarecido: chama é check-in diário
  fechando o combinado que a pessoa programou; planta é constância
  acumulada e não volta atrás quando a chama apaga.
- **Baú mensal e congelamento (decisões dele, ~19h15–19h20 BRT):** baú
  semanal com congelamento inflacionaria; decisão: baú **mensal** — cumpriu
  as metas do mês, ganha um congelamento; começa com dois. Congelamento
  não usa sozinho: no dia seguinte ao da falha aparece "você falhou ontem,
  quer usar um congelamento? Você tem X restantes" e a pessoa escolhe.
  Entregue junto do pacote abaixo o congelamento perguntando; conferir na
  tela se o baú mensal entrou como regra visível ou ficou só decisão.
- **Ranking sem chama (decisão dele, ~19h22 BRT):** chama apagada zera os
  dias seguidos, mas pontos do mês e posição continuam — logo, no Ranking
  não vai nada sobre chama. Explicação do Ranking (o que pontua e o que
  tem mais peso) fica no **final** da área, não no início.
- **Entregue (~19h30 BRT):** congelamento perguntando no dia seguinte,
  Sua Vida em Semanas sem explicação na Hoje e fixa por último do painel,
  Ranking sem chama com explicação no final e selos padronizados na área
  única. Aguardando julgamento dele na tela.
- **Conectores (pedidos ~19h32 BRT, entregues ~19h45 BRT):** área de
  conectores em Eu → Geral → Minha conta, com atalho na Personalização
  mostrando quantos conectados. Google Agenda, Google Sheets (planilha de
  gastos puxando lançamentos para as Finanças) e Strava (conectar,
  desconectar, sincronizar, última sincronização). Importação por arquivo
  funciona de verdade (agenda .ics e planilha baixada, sem duplicar);
  conectar direto na conta é prévia rotulada — ligação real entra na
  programação de verdade com o sócio. Busca, voz, glossário, mapa e
  assistente conhecem os conectores. Na mesma entrega: expandir/recolher
  dentro do cartão, na ponta superior direita, cartões da Hoje mais
  próximos, sem espaços desnecessários.
- **Ponto de parada (19h38 BRT):** ele disse estar "viciado em melhorar
  esse aplicativo, não consigo parar" e pediu uma última auditoria depois
  das atualizações, com resultado detalhado (entrega anterior superficial
  demais para ele).
- **Última auditoria (entregue ~19h50 BRT, só leitura):** verificado certo
  — Hoje sem overflow, Fazedor/13 dias/2º no ranking, vida fixa por último
  só com frase e gráfico, conectores com prévia rotulada e importação real
  por arquivo, congelamento perguntando, Ranking sem chama com explicação
  no final, selos em área única. Achados: (1) documentação velha em três
  lugares; (2) glossário prometendo que conectores "entram sozinhos";
  (3) limites de importação (valor negativo, evento repetido, exemplo
  reimportado); (4) tabela de pesos fora de ordem nos bônus; (5) grade de
  52 semanas/ano terminando ~18 semanas antes dos 100 anos reais;
  (6) contraste, textos e alvos pequenos no celular.
- **Correções da auditoria aprovadas e aplicadas (entregues 20h04 BRT):**
  documentação antiga apagada, só o que vale hoje; glossário corrigido
  (primeiro conecta uma vez, depois puxa sozinho); importação corrigida
  (negativo sempre gasto, extrato reconhecido, data impossível não quebra,
  exemplo não duplica, evento repetido entra inteiro com ocorrências e
  exceções); tabela de pesos separada em "Todo dia, do maior para o menor"
  (check-in +20 até incentivar +2) e "Bônus, de vez em quando", com bônus
  não desbloqueando o passe; grade corrigida para semanas reais (52 ou 53
  por ano, total de 5.218 semanas até os 100 anos); contraste e tamanhos
  uniformizados (piso de fonte maior, texto de apoio e bordas mais claros,
  quadrinhos futuros mais visíveis, barra de baixo reajustada). Não
  testado: importar arquivo pelo aparelho dele e conexão real com Google.
- **Área do broto, planta e baús reorganizada (pedidos ~20h21–20h22 BRT,
  entregue ~20h26 BRT):** ele achou confusa a área aberta ao tocar no broto
  na Hoje e perguntou o que são broto/galhos. Aprovou a sugestão de separar:
  planta e baús juntos em Conquistas do Eu ("Sua planta e seus baús", linha
  Baús abrindo direto na seção de baús), Ranking só competição (Grupo,
  Amigos e Passe), sem a seção "Rumo ao próximo baú" na aba Passe. Minha
  evolução abre explicando os estágios (Semente → Broto → Mudinha → Galhinho
  → Ramo → Árvore… → Floresta Amazônica), que sobem com pontos de hábitos,
  check-in, atividades, foco e missões, planta nunca encolhe se a chama
  apagar, subir de estágio desbloqueia selos e do Ramo em diante cada
  estágio rende um baú. Ordem da área: sua planta hoje, 1 · Trilha da planta
  (selo "rende baú" do Ramo em diante), 2 · Como a planta cresce (tabela de
  pontos), 3 · Missões da semana, 4 · Baús e recompensas (dois caminhos:
  virar Ramo ou além, ou 12 semanas seguidas de corrente num hábito; cupons
  em Minhas recompensas). Glossário e documentação atualizados.
- **Geral enxuto (pedido ~20h24 BRT, mesma entrega):** Personalização e
  Afiliados saíram da aba Geral do Eu, porque já têm lugar próprio
  (Personalização na aba própria do Eu; Afiliados no cartão do fim da Hoje).
  Minha conta no Geral ficou só com Conectores e Backup; busca e assistente
  apontando para os lugares certos. Aguardando julgamento dele na tela.
- **Consequência:** o pacote das 15h23 ficou ainda mais defasado. Refazer
  pacote ou gerar patch **só quando ele pedir/congelar** — nada enviado a
  ninguém. Registro atualizado na noite de 18/12/2026, depois da entrega
  das 20h26, sem nova rodada de sugestões (ponto de parada dele).

- **Pomodoro/Foco rápido (pedido ~20h42 BRT, entregue ~20h44 BRT):** não
  permite concluir antes do tempo; botão Concluir saiu, só pausar ou
  cancelar sem registrar, ciclo só conta (minutos, pontos e missão)
  quando o timer zera. Aguardando julgamento dele na tela.
- **Modos Simples e Completo (decisão ~20h54–20h57 BRT, entregue
  ~21h11 BRT):** ele mostrou o aplicativo à esposa Paula, que achou
  complexo demais para mexer, e ele concordou. Aprovou, depois de ouvir
  a ideia antes de criar: botão segmentado no topo de tudo alternando
  "Simples grátis" e "Completo prévia", começando no Simples. Simples
  pensado como versão free de entrada: Hoje só com chama, hábitos do
  dia e tarefas; Juntos só Vitórias; Comunidades só Fórum (Marketplace
  fica no Completo); Ferramentas só Hábitos, Tarefas, Metas e Finanças;
  Eu só Perfil e Geral — sem Ranking, planta, baús, selos, afiliados,
  desafios, jogos, Marketplace, Atividades, Quadros, Foco, Revisão,
  Vida em Semanas, Personalização e etiquetas. Completo pensado como
  versão paga: volta tudo, incluindo bônus e descontos; na simulação é
  prévia tocável sem cobrança, assinar em Eu → Geral → Minha conta
  ativa o Completo e cancelar volta ao Simples. Alternar não apaga
  progresso; recompensas do Simples ficam guardadas e creditam no
  Completo. Aguardando julgamento dele (e da Paula) na tela.
- **Tracinhos no lugar da corrente (pedido ~21h16 BRT, entregue
  ~21h20 BRT):** ele gostou mais dos tracinhos do Simples que das
  argolas da corrente do Completo e mandou manter nos dois modos:
  um tracinho por semana embaixo do nome do hábito — verde semana
  completa, vermelho falhou, laranja semana em curso — visual mais
  clean; no calendário do hábito, número limpo com tracinho colorido
  embaixo dele. Textos de elo (tutorial, glossário, Hábitos, busca,
  voz) atualizados para tracinhos.
- **Quadros/matriz (pedido ~21h17 BRT, mesma entrega das 21h20 BRT):**
  botões de avançar/voltar dos Quadros menores e discretos no canto do
  cartão (cor da etapa só no texto e na seta, sem faixa larga tomando
  a tela); na matriz, Mover/Excluir e destinos do Mover também menores
  e discretos. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 ainda mais defasado. Refazer pacote
  ou gerar patch **só quando ele pedir/congelar** — nada enviado a
  ninguém. Registro atualizado na noite de 18/12/2026, depois da
  entrega das 21h20, sem nova rodada de sugestões.

- **Hábitos: hábito antes do calendário (pedido ~21h26 BRT, entregue
  ~21h38 BRT):** no modo Completo, cada hábito vem primeiro e o calendário
  dele logo abaixo, com botão Minimizar em cada um (Mostrar calendário para
  voltar; o botão Calendário no topo mostra/minimiza todos). Aguardando
  julgamento dele na tela.
- **Hoje completa enxuta (pedidos ~21h28–21h32 BRT, entregue ~21h38 BRT):**
  ele aprovou enxugar a Hoje da versão Completa. Card principal da chama só
  até a frase do dia, sem os dois botões de ir para hábitos/tarefas, com
  Sua Vida em Semanas logo abaixo da frase; depois hábitos, tarefas e os
  quatro cartões personalizáveis (Personalização dos cartões como estava,
  padrão 4, sem mexer). Saíram da Hoje completa: Revisão do dia, Quem já
  fez hoje, Movimento nas comunidades, Movimento no Marketplace, Próximo
  passo, Afiliados e Atalhos — áreas continuam nas abas/Ferramentas/Eu e
  nada foi apagado do estado salvo. **Atenção na conferência dele:** a
  sugestão aprovada incluía deixar Metas na Hoje, mas a entrega também
  tirou o bloco de Metas da Hoje completa; em 18/12 às 21h56 BRT ele
  decidiu: Metas fica fora da Hoje completa, do jeito entregue. Isso substitui, para a Hoje completa, as decisões
  anteriores de manter cartão de Afiliados e atalhos na Hoje.
- **Reorganizar blocos perto do topo (pedidos ~21h39–21h40 BRT, entregue
  ~21h42 BRT):** botão "Editar blocos" virou "Reorganizar blocos", com
  ícone de subir/descer, numa faixa fina logo acima do primeiro cartão;
  cabeçalho mais enxuto e margens menores aproximaram o cartão da chama do
  topo nos modos Completo e Simples; tutorial e descrição acompanham o
  novo nome. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 ainda mais defasado. Refazer pacote ou
  gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém.
  Registro atualizado na noite de 18/12/2026, depois da entrega das
  21h42, sem nova rodada de sugestões.

- **Posição no ranking e atalhos embaixo dos blocos (pedidos ~22h05–22h19 BRT, entregue ~22h23 BRT):** na Hoje completa, a posição no ranking (ex.: "2º no ranking") fica acima da chama, lendo antes do nome e dos dias seguidos, e tocar nela continua abrindo o Ranking. Embaixo dos blocos entraram quatro atalhos personalizáveis — padrão Metas, Quadros, Atividades e Revisão do dia, sem repetir o que já está na Hoje — trocáveis na Personalização (seção "Atalhos embaixo dos blocos", troca sem repetir) e fixos embaixo, fora do Reorganizar blocos. No Simples nada muda: sem posição no ranking e sem atalhos. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 ainda mais defasado. Refazer pacote ou gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém. Registro atualizado na noite de 18/12/2026, depois da entrega das 22h23, sem nova rodada de sugestões.

- **Sequência do cartão da chama (pedidos ~22h31–22h38 BRT, entregue
  ~22h41 BRT):** ele corrigiu a ordem anterior (posição acima da chama):
  no cartão da chama da Hoje completa fica primeiro a chama com o nome
  (ex.: Fazedor), no meio a posição (ex.: 2º no ranking) e por último
  os dias seguidos (ex.: 13 dias) — linhas do menor para o maior, sem
  desenho de pirâmide e sem mudar o layout, só a sequência. Tutorial
  atualizado para a mesma sequência; tocar na chama continua abrindo o
  Ranking. Aguardando julgamento dele na tela.
- **Mais atalhos e exemplos de metas (pedidos ~22h42–22h44 BRT,
  entregue ~22h48 BRT):** na Personalização, a seção de atalhos embaixo
  dos blocos termina com o botão "Mais atalhos" — acrescenta um de cada
  vez além dos quatro de partida (até todas as áreas), cada um trocável
  como antes e o acrescentado pode ser tirado, sem ficar abaixo dos
  quatro; os extras aparecem na Hoje completa. Exemplos de curto,
  médio e longo prazo trocados, sem repetir entre os prazos e sem café
  nem banho gelado: curto com alongar ao acordar e dormir antes das
  23h, médio com correr 5 km e guardar um valor fixo, longo com
  meia-maratona e 12 livros no ano; explicação em Metas com exemplos
  próprios. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 ainda mais defasado. Refazer pacote ou
  gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém.
  Registro atualizado na noite de 18/12/2026, depois da entrega das
  22h48, sem nova rodada de sugestões.

- **Tracinho da semana em curso mais claro (pedidos ~23h02 e ~23h04 BRT,
  entregues ~23h03 e ~23h05 BRT):** o tracinho laranja da semana em
  curso (o último, ainda carregando) clareou duas vezes a pedido dele,
  de #ff9a3d para #ffb02e e depois para #ffd23e (quase amarelo), valendo
  no tracinho da sequência de cada hábito, no tracinho de hoje no
  calendário, na legenda e na explicação; bolinha do Eu e chama sem
  mudança. Aguardando julgamento dele na tela.
- **Baús liberando módulos no gratuito (ideia e regras ~23h05–23h10 BRT,
  entregue ~23h13 BRT):** no Simples/gratuito, subir de estágio da planta
  rende um baú na Hoje, logo abaixo da chama, liberando um módulo de
  cada vez com aviso "Você desbloqueou…": área de baús ao virar Broto,
  Atividades ao virar Mudinha e Revisão do dia ao virar Galhinho;
  módulo desbloqueado entra em Ferramentas, no "+", na busca, na voz e
  no assistente. Ranking, Marketplace e afiliados continuam só no
  Completo pago. Baú surpresa: aparece num domingo, sem aviso prévio,
  uma vez só, com pontos em dobro por 7 dias. **Divergência a conferir
  com ele:** ele pediu a surpresa no segundo nível para facilitar
  liberar a Revisão do dia, mas a entrega colocou a surpresa no Broto,
  antes de Atividades, para Atividades liberar logo — aguardando ele
  decidir se corrige para depois de Atividades (mirando a Revisão) ou
  deixa como entregue. Para testar a surpresa: avançar os dias em
  Eu → Geral até um domingo.
- **Consequência:** zip das 15h23 ainda mais defasado. Refazer pacote ou
  gerar patch **só quando ele pedir/congelar** — nada enviado a ninguém.
  Registro atualizado na noite de 18/12/2026, depois da entrega das
  23h13, sem nova rodada de sugestões.

- **Baú surpresa corrigido (decisão dele na manhã de 19/12/2026,
  entregue ~06h46 BRT):** ele escolheu corrigir a divergência acima.
  O baú surpresa não aparece mais no Broto; surge uma vez só no
  domingo do segundo nível da trilha (Mudinha, com Atividades já
  aberta e a Revisão do dia ainda fechada), com pontos em dobro por
  7 dias para facilitar liberar a Revisão do dia. Aviso ao abrir,
  rótulo do botão, contexto do assistente e DATA-PLAN atualizados
  junto. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 de 18/12 ainda mais defasado.
  Refazer pacote ou gerar patch **só quando ele pedir/congelar** —
  nada enviado a ninguém. Registro atualizado na manhã de
  19/12/2026, depois da entrega das 06h46, sem nova rodada de
  sugestões.

- **Adequação modular para exportação (manhã de 19/12/2026):** código
  separado por áreas em `client/src/areas/`, arquivo principal de
  ~42,6 mil para ~6,5 mil linhas, 88 campos mapeados em
  `areas/modelo-dados.ts`, simulação isolada em `areas/simulacao.ts`,
  pontos de conexão em `areas/conexoes.ts`, documento técnico
  `ENTREGA-AO-SOCIO.md` criado (cópia enviada só ao Maurício para ler).
  Sem mudar visual nem comportamento. Nenhum zip/patch refeito.
- **Baú pop-up no Simples (pedido ~17h09 BRT, entregue ~17h12 BRT):**
  aviso de baú aberto virou pop-up temporário — some em 8 segundos, no
  "Entendi", no X ou tocando fora, e não volta ao atualizar; módulo
  desbloqueado continua guardado. Aguardando julgamento dele.
- **Final da Hoje do Simples + último brinde + lista minimalista +
  tarefa concluída (pedidos ~17h33–17h49 BRT, entregue ~17h54 BRT):**
  Hoje do Simples fecha com cartões personalizáveis, depois atalhos e
  Meus baús por último, só com o já liberado; Sua Vida em Semanas é o
  último brinde de baú (área de baús → Atividades → Revisão do dia →
  Sua Vida em Semanas; depois, resto pago); lista minimalista só no
  Completo, botão de exibição ao lado do recolher (caixa → iconezinho
  → nome, tracinhos embaixo) na Hoje e em Hábitos, matriz de Tarefas,
  Metas, Quadros, Ferramentas e Comunidades, em módulo próprio
  documentado; tarefa concluída vai ao final de todas, toda em cinza,
  só o texto riscado, visível por padrão, com "Recolher tarefas
  concluídas" embaixo. Aguardando julgamento dele na tela.
- **Consequência:** zip das 15h23 de 18/12 ainda mais defasado.
  Pendente ele dizer se quer só o código atual em zip ou o pacote
  completo refeito. Refazer pacote ou gerar patch **só quando ele
  pedir/congelar** — nada enviado a ninguém. Registro atualizado na
  tarde de 19/12/2026, depois da entrega das 17h54.

- **Noite de 19/12/2026, depois das 17h54 (pedidos ~18h03–19h04 BRT,
  última entrega ~19h05 BRT, aguardando julgamento dele na tela):**
  Calendário voltou para a direita, lado a lado com o broto à esquerda
  (a linha centralizada ficou grande e ele rejeitou); Matriz segue
  centralizada no cabeçalho das Tarefas de hoje, com iconezinho dos
  quatro quadrantes coloridos. **Lista minimalista deixou de ser só
  do Completo: vale desde o grátis/Simples**, mesma regra em todas as
  listas compatíveis (só o essencial, iconezinho e tracinhos mantidos)
  — substitui o registro das 17h54. Ferramentas no Simples mantém o
  botão Organizar fixo e alterna lista/bloco só com o já liberado, com
  explicação embaixo das áreas que os baús desbloqueiam, ordem e o que
  a planta precisa virar. Botão Personalizar onde der, caindo direto
  na seção correspondente da Personalização. Topos das abas
  padronizados (título centralizado com decoração, explicação curta,
  botões simples); Juntos explica Vitórias, Desafios e Jogos cada um
  na sua cor, abinhas em pastel correspondente; Metas abre no topo
  padrão explicando meta maior × hábito (passo repetido), prazos nas
  cores (21 dias verde, 90 dourado, 1 ano roxo) e Meus planos × Como
  funciona no seletor pastel.
- **Praça (nome aprovado por ele em 19/12):** a aba Comunidades virou
  **Praça**, com iconezinho de praça, porque abriga Comunidades e
  Marketplace sem um morar dentro do outro. **Ordem final que ele
  aprovou e mandou restaurar depois de duas reorganizações erradas:**
  em cima a parte bonita explicando o que é a Praça, composta de
  Comunidades (verde) e Marketplace (laranja), com o card de escolher
  logo embaixo dentro dela; depois a explicação da área escolhida,
  que alterna ao trocar; embaixo dessa explicação, dois botões bem
  simples para alternar. Clicar neles só alterna ali mesmo, **sem a
  tela subir para o topo** — era só isso que ele queria corrigir.
  Não reorganizar essa ordem sem pedido expresso dele. Botões do card
  inicial mais finos, sem perder informação. Marketplace tem botão
  lista/blocos e topo próprio falando só dele.
- **Sugestão não aprovada:** lista minimalista nas Finanças foi
  sugerida pelo Jarvis em 19/12 e ele não respondeu — não fazer sem
  ele pedir.
- **Consequência:** zip das 15h23 de 18/12 ainda mais defasado.
  Pendente ele dizer se quer só o código atual em zip ou o pacote
  completo refeito. Refazer pacote ou gerar patch **só quando ele
  pedir/congelar** — nada enviado a ninguém. Registro atualizado na
  noite de 19/12/2026, depois da entrega das 19h05.

- **Noite de 19/12/2026, depois das 19h05 (pedidos ~19h17–20h38 BRT,
  última entrega ~20h39 BRT, aguardando julgamento dele na tela):**
  padrão de topo em todas as áreas/ferramentas ainda não padronizadas —
  explicação rápida de como usa na entrada e botãozinho de tutorial
  detalhado no canto, abrindo o tutorial completo daquela área (Quadros
  explica quadro/etapas; Tarefas só cita a matriz de Eisenhower, com
  botão para a explicação detalhada, agora com exemplos do dia a dia nos
  quatro quadrantes e o Eliminar prático: apagar sem culpa, recusar,
  parar de fazer). Painéis de widgets saíram do Modo Simples (Hoje do
  Simples: chama, hábitos, tarefas, atalhos e Meus baús no final; no
  Completo o painel continua com a escolha guardada). Quadros do
  Completo: botão "← Voltar para…" de volta embaixo do cartão, na cor
  da etapa anterior, avançar à direita e Mais mantido; na lista
  minimalista, setinhas com o nome da etapa ao lado para avançar/voltar.
  Topo de Hábitos reorganizado com bloco "Para a chama ficar acesa":
  pelo menos 3 hábitos/dia no padrão, personalizável com mínimo de 2 e
  sem máximo, progresso de hoje e legenda dos tracinhos (numa linha só
  no card de hábitos do dia, botão de trocar descido) antes da lista.
  Plano de metas da IA sempre prático por tipo: meta diária/repetida
  vira ritual do dia (ambiente, sem notificações, Pomodoro, fazer,
  marcar), meta curta plano simples e direto, só meta de progresso
  ganha marcos — sem faixas de dias no ritual. Regra do botão de trocar
  exibição: sempre colado no que ele troca, visível na troca, e clicar
  não sobe para o topo (vale também para abrir "Meus congelamentos");
  no modo lista de Hábitos, iconezinho de calendário ao lado do botão
  de trocar. Congelamentos visíveis num ponto discreto e clicável
  dentro de Hábitos, sem poluir o card inicial da Hoje: quantos tem e
  como ganha (2 todo mês, +1 por baú; amigo mandar é ideia para mais
  frente, regras ainda serão boladas); nada gasto automaticamente — no
  dia seguinte, no primeiro acesso, pergunta se usa para salvar o dia
  anterior ou começa chama nova. Simulação de interação calma: sem
  enxurrada artificial, ele interage primeiro e a resposta vem uma vez,
  lógica e ligada ao contexto. Ferramentas do Seu Ritmo no modo mais
  completo em linhas largas iguais ao print do Meu Ritmo (iconezinho,
  título, explicação simples e setinha, sem informação a mais); no
  simples, só o nome da ferramenta; Organizar segue nas duas exibições.
  Tudo em módulos separados, pensando na exportação, sem abreviar
  código e sem backend faltando sem conexão documentada (regra dele
  reafirmada ~19h57 BRT).
- **Meu Ritmo (espaço pessoal, fora deste pacote):** virou a versão
  completa individual com layout exatamente igual ao Seu Ritmo Completo
  (topo, cartão da chama, cards, blocos e menus de baixo), tirando só a
  interação coletiva (Juntos e Praça deram lugar a Hábitos e Tarefas);
  Google Agenda e Strava somente leitura, botão Atualizar e toda manhã
  às 6h31; corrida de 19/12 de 10,02 km lida do Strava. Primeira
  entrega ficou com layout diferente, ele corrigiu e a refeita foi
  entregue ~20h23 BRT aguardando ele conferir lado a lado.
- **Consequência:** zip das 15h23 de 18/12 ainda mais defasado.
  Pendente ele dizer se quer só o código atual em zip ou o pacote
  completo refeito. Refazer pacote ou gerar patch **só quando ele
  pedir/congelar** — nada enviado a ninguém. Registro atualizado na
  noite de 19/12/2026, depois da entrega das 20h39.


## Pacote completo refeito — noite de 19/12/2026 (~21h BRT, pedido do Maurício)

- **Este pacote substitui o zip defasado de 18/12** (15h23) e encerra a
  pendência "só código ou pacote completo": é o **pacote completo**,
  refeito com o código atual separado por áreas, PDF visual atualizado
  da tela de hoje, `ENTREGA-AO-SOCIO.md` atualizado, prompt de
  execução/instalação (Muse e, fora daqui, Claude Code/cloud ou
  similar), mensagem de envio, manifesto SHA-256 e este registro.
  Dentro de `codigo/`: instruções de instalação/execução, dependências,
  `.env.example` sem segredos, modelo de dados e pontos de
  conexão/backend documentados. **Nada enviado a ninguém** — entrega é
  ao Maurício, no chat, com o prompt para ele enviar junto do zip.
- Estado do aplicativo neste pacote: tudo o que está registrado acima
  até a entrega das ~20h39 de 19/12/2026 (topos padrão com tutorial,
  Praça na ordem aprovada, lista minimalista nos dois modos,
  congelamentos em Hábitos com pergunta no dia seguinte, simulação
  calma, Ferramentas em linhas largas/só nome, regra da chama
  3/dia mínimo 2, plano de meta prático por tipo). O aplicativo não
  foi alterado para gerar este pacote.
- A partir daqui, alteração nova volta a entrar neste registro na hora,
  como manda a regra permanente de 18/12/2026.
- **Correção da mesma noite, antes de fechar o zip (~21h06 BRT):**
  nas Ferramentas no modo simplificado, os iconezinhos estavam todos
  verdes — agora ficam nas **cores originais de cada ferramenta, as
  mesmas do modo completo/estendido, e o texto fica branco**. Entrou
  neste pacote (código, DATA-PLAN, prompt, PDF e este registro
  atualizados e zip refeito depois da correção).

## Leva da noite de 19/12/2026 — Revisão simples, Ferramentas com três formas, pacote refeito

- **Escala da Revisão trocada:** saiu "Foco & Clareza" (subjetivo
  demais para marcar); entrou **"Consegui fazer o que planejei
  hoje"**, de 1 a 5 ("quase nada do que planejei" → "tudo o que
  planejei"), mantendo Energia e Humor. Onde o espaço é curto,
  aparece "Planejado". Foco rápido (Pomodoro) não mudou. Registro
  antigo migra sem perder histórico.
- **Revisão do dia em uma tela só, sem entrevista de perguntas:**
  marcar os três níveis e três campos de texto separados, todos com
  **(opcional)** escrito: 1) "O que fiz hoje que vale a pena repetir
  e torna as outras coisas mais fáceis"; 2) "O que fiz hoje que não
  devo repetir"; 3) "Descrição geral do dia". Texto antigo da
  entrevista não se perde: aparece nos mesmos títulos e, ao editar,
  junta no campo novo.
- **Sem ferramenta Diário:** ela chegou a ser cogitada e foi tirada
  como se nunca tivesse existido. O histórico mora **dentro da
  própria Revisão, embaixo**, com gráfico da variação dos níveis e
  dois modos: **curtinho** (só os números marcados, com setinha para
  detalhar cada dia) e **detalhado** (comentários já à mostra).
  Editar um dia do histórico carrega o registro no formulário.
- **Ferramentas sem Comunidades e com três formas:** Comunidades
  saiu da lista de Ferramentas (mora na Praça). Ferramentas é o
  **único lugar com três formas de visualização** — lista detalhada
  (linhas largas), lista só com nome e **quadradinhos como ícones, 3
  por linha** — seletor de três botões ao lado do Organizar, que
  funciona nas três formas e nos dois modos, sem rolar a tela. O
  resto do aplicativo fica com duas formas.
- **Padrão de troca de visualização:** em todo lugar, botões **um do
  lado do outro (segmentado)**, para a pessoa ver que existem os dois
  modos e clicar no que quiser; o **selecionado fica com cor
  diferente**. Ferramentas com os três lado a lado.
- **Tarefas de hoje sem explicação abaixo do título:** saiu a
  contagem/explicação; ficam só os botões de trocar a visualização e,
  abaixo, as tarefas.
- **Pacote refeito depois desta leva** (pedido dele): código atual,
  PDF visual com as telas novas, prompt de instalação atualizado com
  todas estas decisões, documento de entrega, manifesto SHA-256 e
  este registro. Nada enviado a ninguém.

## Explicação da corrente — noite de 19/12/2026, pacote refeito

- **A corrente ganhou explicação escrita em três lugares** (pedido do
  Maurício: só a legenda das cores não bastava): no **topo de Hábitos**
  (bloco "A corrente de cada hábito", depois da regra da chama), no
  **tutorial de Hábitos** (passo próprio, com exemplo: Correr 3x fecha
  segunda, quarta e sexta ou quaisquer três dias; fez só 2, a semana
  fura e recomeça sem culpa) e **dentro de cada hábito** (linha
  "Corrente: fecha a semana cumprindo N vezes, nos dias que você
  escolher", no cartão de Hábitos, da Hoje e da página da meta; na
  lista minimalista, só no rótulo acessível). A regra: cada hábito tem
  sua corrente, um tracinho por semana, e a semana só fecha cumprindo
  o combinado daquele hábito — vezes por semana em quaisquer dias, ou
  nos dias certos combinados (terça e quinta, por exemplo). Hoje o
  formulário guarda só as vezes por semana; no aplicativo real, com
  dias escolhidos, a mesma linha nomeia os dias. Glossário e assistente
  explicam igual.
- **Pacote refeito depois desta alteração** (pedido dele): código
  atual, PDF visual com as telas de Hábitos novas, prompt de instalação
  atualizado com a regra da corrente, documento de entrega, manifesto
  SHA-256 e este registro. Nada enviado a ninguém.

## Ordem de Hábitos, página unificada da chama e toques da Hoje — noite de 19/12/2026, pacote refeito

- **Hábitos reordenado** (pedido do Maurício): 1) explicação da
  corrente, 2) os hábitos com as correntes deles, 3) a chama depois da
  lista — a corrente é da semana, a chama é do dia, misturar confundia.
- **Chama curta em Hábitos, sem entrar em detalhes:** bloco "Para a
  chama ficar acesa" só com a regra em poucas linhas (marcar pelo menos
  X hábitos no dia para a chama contar; padrão 3, mínimo 2, sem máximo,
  personalizável), o hoje em uma linha, o link "Personalizar quantos
  hábitos fecham o dia" levando direto ao cartão respectivo da
  Personalização (cartão novo "Hábitos para fechar o dia",
  `personalizacao-chama`, nos dois modos, mesmo seletor do Eu → Perfil →
  Meus hábitos) e o link **"Entenda melhor clicando aqui"** levando à
  página unificada da chama. Congelamentos continuam no ponto discreto
  dentro de Hábitos, junto da chama.
- **Página unificada da chama** ("Sua chama", antes Histórico das
  chamas): explicação de como funciona (regra, personalizar com link
  direto, progresso de hoje, check-in automático, congelamentos e a
  diferença chama × corrente) junto da **sequência das chamas, com
  nomes e evolução**, da Faísca ao Deus da Constância, numa página só,
  nos dois modos. Busca e voz conhecem a página pelo nome novo.
- **Hoje com toques separados no cartão da chama:** clicar na **chama**
  leva à página unificada dela; clicar na **posição do ranking** leva
  ao **Ranking**, com área de toque maior (pílula de 44px, texto maior)
  para clicar em cada um com facilidade, sem pegar o outro.
- **Pacote refeito depois desta leva** (pedido dele): código atual,
  prompt de instalação atualizado com a ordem de Hábitos, a chama curta
  com os dois links, a página unificada e os toques separados da Hoje,
  manifesto SHA-256 e este registro. PDF visual continua o da leva
  anterior. Nada enviado a ninguém.

## Página da chama visual, pílula do ranking menor e menu inferior — noite de 19/12/2026, pacote refeito

- **Página "Sua chama" sem texto corrido** (pedido do Maurício: o
  blocão de texto estava grande e ruim de ler): agora abre com o
  **cabeçalho no padrão bonitinho das áreas** (TabHero dourado, título
  centralizado, explicação curtinha, pílula com nome/nível/dias
  seguidos e a chama da pessoa grande, com o status de hoje) e a
  explicação virou **didática visual em 3 passos numerados com
  ícone**: 1) marque X hábitos hoje (padrão/mínimo/sem máximo,
  bolinhas do progresso de hoje e o link "Personalizar quantos
  hábitos fecham o dia" direto ao cartão da Personalização); 2) o dia
  fecha sozinho (só abrir o app não conta, check-in confirma sem
  botão extra, +1 dia); 3) escapou um dia? (nada gasto sozinho, você
  escolhe usar congelamento ou recomeçar, com a pílula de quantos
  congelamentos tem). Embaixo, cartão **Chama × Corrente** lado a
  lado (× Planta no Completo), para não confundir, e a **sequência
  das chamas mantida como estava**, da Faísca ao Deus da Constância.
- **Posição no ranking um pouquinho menor** na Hoje (pílula de 40px,
  texto menor): a de 44px ficou grande demais; continua botão
  separado da chama, fácil de clicar sem pegar o outro.
- **Menu inferior corrigido a partir da página da chama** (bug
  relatado por ele: nenhum botão do menu de baixo funcionava lá,
  inclusive o Hoje): a página tinha ficado fora da lista de áreas que
  o menu fecha (`closeAllAreas`); agora tocar em qualquer aba — ou
  numa opção do "+" — sai dela e cai direto na aba escolhida, como
  nas outras áreas. Conferido na tela: abriu a chama, saiu pelo Hoje
  e pelo Ferramentas.
- **Pacote refeito depois desta leva** (pedido dele): código atual,
  prompt de instalação atualizado com a página da chama visual, a
  pílula menor e o menu inferior funcionando dela, manifesto SHA-256
  e este registro. PDF visual continua o da leva anterior. Nada
  enviado a ninguém.

## Minha evolução no mesmo padrão visual — noite de 19/12/2026, pacote refeito

- **Minha evolução (planta/broto) padronizada com a página da chama**
  (pedido do Maurício): **capinha/cabeçalho bonito no padrão das
  áreas** — título centralizado, explicação curtinha, pílula com
  estágio e pontos e a planta da pessoa grande dentro, com a barra
  de progresso e quantos pontos faltam para o próximo estágio. O
  textão "Broto, Galhinho, Ramo… o que é isso?" virou **3 blocos
  curtos com ícone**: estágio é nível (Semente → … → Floresta
  Amazônica, sobe com pontos); a planta nunca encolhe; subir rende
  selos e, do Ramo em diante, baú. Atalhos para as seções mantidos;
  intros da trilha e de como cresce curtinhas; baús explicados nos
  **dois caminhos lado a lado** (1 · pela planta, 2 · pela corrente)
  com o chip do +1 congelamento guardado. Trilha, pontos, missões,
  baús e recompensas como estavam. Conferido na tela, inclusive sair
  pelo menu inferior.
- **Pacote refeito depois desta leva** (pedido dele): código atual
  com a chama visual, a pílula do ranking menor, o menu inferior
  corrigido e a Minha evolução padronizada; prompt de instalação
  atualizado, manifesto SHA-256 e este registro. PDF visual continua
  o da leva anterior. Nada enviado a ninguém.

## Chama mais didática e congelamento detalhado — noite de 19/12/2026, pacote refeito

- **Página "Sua chama" ainda mais clara** (pedido do Maurício: ainda
  estava confusa): subtítulo direto ("a chama conta quantos dias
  seguidos você cumpriu seu combinado"), passos reescritos em
  linguagem simples — 1) faça X dos seus hábitos hoje (quaisquer X,
  não precisa fazer todos); 2) fechou o número, o dia conta e soma
  +1; 3) e se um dia escapar? — e um **exemplo visual da semana**
  (seg/ter/qua fechou, qui escapou, sex o app pergunta).
- **Congelamento detalhado, "sem mistério"**: dia de folga guardado,
  nada gasto sozinho; ontem escapou (chama em risco, ainda não
  apagou); hoje o aplicativo pergunta se quer usar um congelamento
  para salvar o dia anterior, mostrando quantos tem; **duas escolhas
  lado a lado** — usar 1 (ontem protegido, chama continua de onde
  estava, gasta primeiro o do mês) × não usar (chama apaga, guarda os
  congelamentos, começa chama nova do dia 1; planta, pontos e selos
  ficam, sem culpa) — e como ganha (2 todo mês, +1 guardado a cada
  baú, amigo mandar em breve; sem nenhum, não há escolha).
- **Estudos e Material de estudo cancelados por decisão dele, como se
  nunca tivessem existido**: não há ferramenta Estudos nas
  Ferramentas nem biblioteca no fórum; a Praça e o fórum voltaram ao
  que eram, sem resto no código, na busca, no glossário nem no
  tutorial.
- **Pacote refeito depois desta leva** (pedido dele): código atual,
  prompt de instalação atualizado com a chama didática e o
  congelamento detalhado, manifesto SHA-256 e este registro. PDF
  visual continua o da leva anterior. Nada enviado a ninguém.

## Chama, Hábitos e corrente — noite de 19/12/2026, pacote refeito

- **Primeiro passo da chama explicado melhor**: o padrão começa com
  **3 hábitos escolhidos pela pessoa** por dia (quaisquer 3 dos que
  ela se propôs, sem precisar fazer todos); o número é
  personalizável, **mínimo 2 e máximo 100**, com chips
  padrão/mínimo/máximo/seu combinado. Onde mostra o mínimo ao
  personalizar, mostra também o máximo, sem contagem de quantos a
  pessoa cumpriu nessa parte. Fechar os hábitos que se propôs é o
  **check-in do dia** — palavra usada na explicação.
- **Página da chama só explicativa**: nada de cumpriu ou não hoje,
  sem status de hoje (sem faltam X, sem bolinhas de progresso).
  Sequência das chamas mantida, como ele gostou.
- **Congelamento na página da chama**: resumo curto visível,
  detalhes recolhidos por padrão; botão **Saber mais** expande
  (exemplo da semana, pergunta do dia seguinte, duas escolhas e
  como ganha), sem pular a tela.
- **Hábitos é só corrente e hábitos**: saiu de Hábitos a parte que
  falava da chama e do congelamento (sem bloco da chama, sem Meus
  congelamentos, sem dias seguidos na pílula; referências em
  tutorial, glossário, busca e assistente apontam para a página da
  chama).
- **Explicação da corrente simplificada**: nada de três coisas
  diferentes — uma regra só: para fazer o **check-in**, cumprir a
  quantidade de hábitos que a pessoa se programou, combinado
  **personalizável**. Exemplos em **cards** com a semana desenhada:
  terça e quinta (tem que fazer terça e quinta), 3 vezes na semana
  (não importa o dia) e 7 vezes na semana (todo dia). Embaixo:
  **cada elo da corrente equivale a uma semana cumprida com a meta
  estabelecida**. Tutorial, glossário e assistente explicam igual.
- **Calendário dos hábitos**: no modo detalhado (cartão) o
  iconezinho some (cada hábito tem Mostrar calendário); no modo
  simples (lista) ele aparece desativado, ativar mostra o
  calendário abaixo de cada hábito, desativar some, sem pular a
  tela.
- **Botão Adicionar hábito logo que a pessoa entra em Hábitos**,
  levando direto ao formulário. **Criar nova meta não sobe ao
  topo: fica no início do formulário.**
- **Pacote refeito depois desta leva** (pedido dele): código atual,
  prompt de instalação atualizado, manifesto SHA-256 e este
  registro. PDF visual continua o da leva anterior. Nada enviado a
  ninguém.

## 19/12/2026 — noite (chama e planta no estilo do Meu Ritmo + botão no topo)

- **Explicação da chama igual à do Meu Ritmo, adaptada ao Seu
  Ritmo** (pedido dele: a de lá ficou bem melhor): cartão da chama
  grande com a pílula do nome, os três números (dias seguidos,
  pontos, congelamentos com a origem — 2 por mês, +1 guardado a
  cada baú aberto) e a próxima chama; "Como a chama funciona" em
  passos numerados com ícone — 1 faça o check-in do dia (padrão
  3 hábitos escolhidos, personalizável, **mínimo de 2 e o máximo a
  pessoa escolhe a quantidade, sem dizer número máximo na
  explicação**, combinado atual e botão Personalizar esse número),
  exemplos em cartões e o elo da corrente, 2 repita amanhã,
  3 escapou um dia, você escolhe, 4 pontos fazem evoluir (junto
  com a planta só no Completo); congelamento em resumo curto com
  "Saber mais" recolhido; sequência das chamas no mesmo estilo.
  Página só explicativa, sem status de hoje. Peças em
  `areas/chama-explicacao.tsx`. **Meu Ritmo não foi mexido** — só
  lido como referência.
- **Planta/broto no mesmo estilo**: Minha evolução com cabeçalho
  verde, planta grande com pílula do nome, três números, próxima
  planta, passos numerados e seções em cartões com o mesmo
  cabeçalho. **Corrente não foi mexida** — já estava bem explicada.
- **Início de Hábitos**: ao criar um hábito, a pessoa determina a
  **periodicidade** dele — todo dia, tantas vezes na semana ou em
  dias específicos da semana — como por exemplo os cartões que já
  estavam lá.
- **Botão de adicionar no topo padronizado**: em todo lugar que dá
  para adicionar algo, botão no topo, antes da explicação, igual
  ao de Hábitos, levando direto ao formulário — Metas, Hábitos,
  Tarefas, Atividades, Finanças, Quadros, Praça (Criar comunidade
  ou Anunciar na prévia), comunidade aberta (Novo tópico), Juntos
  (Compartilhar conquista), Desafios e Jogos. Botões junto às
  listas continuam como atalho.
- **Pacote refeito depois desta leva** (pedido dele): código atual
  (com o novo `chama-explicacao.tsx`), prompt atualizado, manifesto
  SHA-256 e este registro. PDF visual continua o da leva anterior.
  Nada enviado a ninguém.

## 19/12/2026 — noite (broto padronizado, última chama e padrão de todas as áreas)

- **Broto/planta com topo padronizado**: Minha evolução abre com o
  mesmo topo das outras áreas (`TabHero`: título centralizado,
  explicação simples, pílula do estágio/pontos, link "Ver
  explicação detalhada" e botãozinho de tutorial no canto);
  depois o cartão da planta no mesmo desenho do cartão da chama
  (planta grande com o nome, os três números e a próxima planta)
  e a explicação detalhada em cartão próprio, "Como a evolução
  funciona", em passos numerados com exemplos (dia bom somando
  47 pontos, planta crescendo da Semente à Floresta Amazônica,
  planta nunca encolhe, selos e baú do Ramo em diante, missões e
  baús nos dois caminhos).
- **Última chama maior e em destaque**: no fim da sequência das
  chamas, a chama final aparece maior, centrada, com selo
  "chama final" e "topo da jornada".
- **Padrão de todas as áreas** (substitui o botão de adicionar no
  topo da leva anterior): toda ferramenta com explicação segue a
  mesma ordem — 1) explicação simples no topo, **sem dado atual**
  (nada de cumprido ou não agora; dado atual aparece embaixo,
  nos itens); 2) link **"Ver explicação detalhada"**, que desce
  direto para a detalhada e abre (nunca sobe para o topo);
  3) **botão de adicionar logo abaixo da explicação simples**,
  largura toda, onde há o que adicionar — sem botão de adicionar
  acima da explicação em Hábitos, Tarefas, Metas, Quadros e
  demais áreas; 4) os itens da área; 5) **explicação detalhada
  embaixo, sempre recolhida ao entrar**, com setinha; ao
  recarregar, volta recolhida. Peças em `compartilhado.tsx`
  (`LinkExplicacaoDetalhada`, `ExplicacaoDetalhadaReduzida`).
- **Hábitos na ordem nova**: explicação simples com o link,
  Adicionar hábito abaixo dela, os hábitos, a parte do **que
  falta fazer abaixo da lista** e a explicação detalhada no
  final, começando pela periodicidade (todo dia, tantas vezes na
  semana ou dias específicos — "como por exemplo" os cartões).
- **Metas sem quadrinho "Como funciona"**: explicação simples no
  topo com as cores dos prazos (21 dias verde, 90 dourado, 1 ano
  roxo), Adicionar meta depois dela, as metas e a detalhada
  reduzida embaixo.
- **Pacote refeito depois desta leva** (pedido dele): código
  atual, prompt de instalação atualizado, manifesto SHA-256 e
  este registro — manifesto e prompt dentro e fora do zip
  conferidos idênticos. PDF visual continua o da leva anterior.
  Nada enviado a ninguém.

## 19/12/2026 — noite, depois do zip das 23h02 (zip NÃO refeito)

- **Lista simples como padrão, com tutorial**, explicações em
  moldurinha, **Minha constância** (nome do calendário dos hábitos;
  Calendário fica só para tarefas), parabéns pelo bônus embaixo do
  card de hábitos, Praça com botões fininhos, explicação do Ranking
  melhorada (como pontua e sobe de posição) e Simples recebendo as
  adaptações aplicáveis do Completo, sem mexer no layout da Hoje
  dele. Entregue às 23h36, aguardando julgamento dele na tela.
- **Praça**: botões de baixo (Comunidades/Marketplace) copiando o
  layout dos de cima, mesma posição, cores diferentes; ícones da
  Hoje padronizados no estilo de Hábitos/Tarefas. Entregue às
  23h41, aguardando julgamento dele na tela.
- **Finanças melhorada** nos dois modos: resumo do mês em
  linguagem simples no cartão do topo, gráfico de barras "Para
  onde foi o dinheiro" por categoria, metas de gasto por categoria
  com barra, aviso dourado a 80% e alerta vermelho ao passar, e
  seção Recorrentes com total mensal e próximo vencimento.
  Assistente e tutorial da área atualizados. Entregue às 23h47,
  aguardando julgamento dele na tela.
- **Zip defasado**: o pacote das 23h02 não inclui as três levas
  acima. Refazer só quando Maurício pedir, antes de qualquer
  envio ao sócio. Nada enviado a ninguém.

## 20/12/2026 — dia inteiro e auditoria completa da noite

Resumo do dia (detalhe em `RELATORIO-TESTES-AUDITORIA.md`, `FLUXOS.md`,
`ENTREGA-AO-SOCIO.md` e `DATA-PLAN.md`, todos atualizados na mesma leva):

- **Auditoria completa da manhã/tarde executada**: clicar não sobe ao
  topo (mecanismo único de rolagem), uniformização de fontes/ícones,
  Simples × Completo corrigidos, **modo claro** na Personalização
  (grátis nos dois modos), **Foco do dia** novo (só tarefa/hábito
  pendente, não obrigatório todo dia, linha fina na Hoje, fechamento na
  Revisão), **Foco total** no Pomodoro, Revisão com "o que devo fazer
  para amanhã" e anotações gerais, Marketplace sem "em breve", Saiba
  mais em duas abinhas, blocos ordenáveis, menu inferior novo.
- **Noite**: card inicial do Simples próximo do Completo, alternador da
  Hoje no Simples, atalhos do Simples só 8 (4+4), **prévia interativa
  de área bloqueada** (ato prático + abinha de explicação, fechar volta
  ao mesmo lugar), Participar dourado nas Comunidades, desempenho de
  abertura (áreas sob demanda), acessibilidade de leitor de tela e
  pacote por script único versionado.
- **Banco de dados**: SQL (Databricks/Delta) único e por módulos por
  área em `banco-de-dados/` — 65 tabelas e 2 views, perfil público sem
  finanças/metas/hábitos. Código-fonte no GitHub, dados no Databricks.
  SQL não é CQL. Decisão pendente: variante do Databricks (Delta ×
  transacional), registrada no `BANCO-DE-DADOS.md`.
- **Auditoria completa pedida na noite de 20/12** (ele ainda fará
  alterações depois): conferidos módulos separados por área em arquivo
  próprio (97 arquivos em `areas/`, servidor por área; carregadores sob
  demanda separados do App nesta leva, conteúdo idêntico), links (sem
  link externo/resumido no aplicativo, sem caminho quebrado nos
  documentos), botões sem caminho (nenhum), código resumido/abreviações
  novas (nenhum novo), Simples/Completo, prévia, Foco do dia e modo
  claro na tela e nos testes — **136 testes verdes**, typecheck limpo.
  Corrigidos: prompt/mensagem de envio (eram de 19/12), este registro
  (parado em 19/12), relatório sem a prévia, script gerando os **três
  pacotes separados (SQL, TypeScript, documentos/visual) e o completo
  com as três pastas separadas dentro**, contagem de testes do
  INSTALACAO, "sem clique" defasado no glossário/régua e tamanhos no
  mapa de módulos. PDF visual regenerado das capturas atuais e os
  quatro pacotes regerados com manifesto conferido. O antigo
  `Seu-Ritmo-codigo-fonte.zip` foi substituído pelo pacote TypeScript.
  **Nada enviado a ninguém**; demonstração pública sincronizada depois
  pelo agente principal.

## 20/12/2026, noite — auditoria estática do prompt menor

Executado o prompt de auditoria completa na versão menor guardada
como padrão, por leitura e edição de arquivos: nenhum teste foi
realizado nesta leva e nenhuma conexão externa foi iniciada. SQL
endurecido nos dois formatos (chaves de idempotência obrigatórias,
ranking só com conta ativa e ranking ligado, UNIQUE prometidas
declaradas, FK que faltavam, CHECK de domínio/faixa/ordem e
exatamente-um-dono), mapa de dados corrigido no Foco do dia (meta não
entra), conexão futura preparada e desativada
(`server/src/areas/conexao-futura.ts`, `.env.example`, `.gitignore`),
pasta `docs/` criada (auditoria ponto a ponto, alterações, matriz,
fluxos com IDs, arquitetura, banco, conexão futura e fonte do guia
visual), PDF visual atualizado das capturas já existentes e quatro
pacotes regenerados com manifestos. Relatório em
`docs/AUDITORIA.md`; nada enviado a ninguém e nada publicado.

## 20/12/2026, noite — fatiamento dos arquivos grandes + revisão cuidadosa

Pedido do Maurício: fatiar os três arquivos grandes em
módulos/submódulos e tudo que melhorar para exportar depois, sem
mudar visual nem comportamento; bateria completa só depois das
alterações que ele ainda vai fazer; Lakebase × Delta ele ainda vai
confirmar (os dois caminhos seguem documentados, sem decisão).

- `client/src/App.tsx`: 7.835 → 834 linhas (módulos `app-*` de
  ações e de tela em `areas/`).
- `client/src/areas/ferramentas.tsx`: 5.580 → 552 linhas
  (sub-telas e fábricas de ações próprias).
- `client/src/areas/hoje.tsx`: 4.222 → 824 linhas (blocos do Dia,
  nós dos painéis e tela próprios).
- Também fatiados, pelo mesmo motivo: `comunidades.tsx`
  (2.322 → 710), `metas-habitos.tsx`, `juntos-pessoas.tsx` e
  `assistente-logica.ts` (viraram índices de reexportação),
  `paineis-detalhados.tsx` (1.747 → 198), `previa-bloqueada.tsx`
  (1.625 → 512) e `desafios.tsx` (1.586 → 621). `areas/` passou a
  151 arquivos; o maior restante é `simulacao-estado.ts`
  (~1,8 mil linhas), que é simulação e sai na exportação.
- Método: cortes mecânicos com conteúdo idêntico, interfaces de
  entrada tipadas geradas dos tipos reais (sem `any`), conferência
  linha a linha contra os originais e compilação limpa do cliente
  e do servidor.
- Revisão pós-fatiamento, com calma: nenhum TODO/FIXME, `any`,
  `console.log`, handler vazio ou import quebrado; imports
  duplicados juntados; ciclo de tipo novo dos painéis eliminado;
  testes textuais apontando para os arquivos novos. Exports sem
  importador encontrados são pré-existentes e documentados
  (inventários/contratos), não regressão do corte — mantidos.
- **Bateria completa não rodada nesta leva**, por decisão do
  Maurício: roda depois das próximas alterações dele.
- **Lakebase × Delta continua pendente** de confirmação dele/do
  sócio; nada foi decidido nem conectado.
- Pacotes **não regenerados** nesta leva e nada enviado ao sócio;
  nenhuma exportação final declarada. Documentos, fluxos e mapa de
  módulos atualizados na mesma leva.

- **Interação humana explícita na exportação** (pedido do Maurício
  na mesma noite): `ENTREGA-AO-SOCIO.md` e o inventário
  `areas/simulacao.ts` deixam claro que Comunidades, Marketplace,
  mensagens privadas e Juntos serão **pessoas reais** no
  aplicativo real — não são simulação e não saem na exportação;
  fictício é só o conteúdo de exemplo do protótipo.
- **Modo "Simulação" só do protótipo** (esclarecimento do
  Maurício na mesma noite, 20/12/2026): a pílula "Simulação" no
  cartão da chama, na Hoje (`settings.liveSimulation`), que ao
  clicar liga/desliga as respostas das pessoas fictícias, só
  existe rodando aqui, neste protótipo no Muse. Essa função não
  vai existir no aplicativo real e não deve ser refletida nem
  recriada a partir do arquivo de exportação. Registrado em
  `ENTREGA-AO-SOCIO.md`, `FLUXOS.md`, `README-LEITURA.md`,
  `PROMPT-para-enviar-junto.md`, `MENSAGEM-para-enviar.md`
  (prompt/mensagem não mandam mais manter a simulação ligada),
  inventário `areas/simulacao.ts`, mapa `areas/README.md` e no
  `INSTALACAO.md` que o gerador escreve; `scripts/gerar-pacote.ts`
  ganhou trava que para sem gerar pacote se o aviso sumir de
  algum documento de exportação, com teste estrutural em
  `tests/auditoria.test.ts`. O botão continua funcionando aqui,
  sem mudança visual nem de comportamento; pacotes não
  regenerados e nada enviado ao sócio.

## 20/12/2026, noite — Quadros: só a bolinha marca o check

Pedido do Maurício: dentro do quadro, vendo as tarefas na lista
simples, clicar no nome marcava o check e a bolinha ficava colada
nos botões de movimentar o cartão entre etapas.

- Na lista simples do quadro aberto, o nome e o iconezinho do
  cartão viraram texto parado: tocar neles não marca nem reabre
  nada. Só a bolinha de check, sozinha no canto direito e um
  pouco maior, conclui/reabre o cartão.
- As setinhas de voltar/avançar de etapa (com o nome da etapa)
  desceram para embaixo do nome, do lado esquerdo e em outra
  linha — bem distantes da bolinha, para não bater no check sem
  querer ao mover o cartão.
- Mecanismo novo e reutilizável na linha da lista minimalista
  (`checkOnly` em `areas/lista-minimalista.tsx`); as outras áreas
  (Hoje, Hábitos, Tarefas, Metas etc.) continuam como estavam,
  porque o pedido foi só nos Quadros. No modo cartão do quadro
  nada mudou: lá o nome já não marcava e voltar/avançar já
  ficavam embaixo.
- `FLUXOS.md` (fluxo 8) atualizado na mesma leva; pacotes não
  regenerados e nada enviado ao sócio.

## 20/12/2026, noite — Itens 1 e 4: mapa de módulos com contrato e lista do que não pode mudar

Aprovado pelo Maurício: só estrutural/documentação para facilitar
para o sócio/programador, sem mexer em tela, visual ou
comportamento.

- **Item 1 — `MAPA-DE-MODULOS.md`** (novo, raiz): contrato de cada
  arquivo — para que serve, o que recebe (props/objeto de entrada/
  parâmetros tipados), o que devolve (tela, objeto de ações, régua,
  tipo/constante) e com quem conversa (imports reais e quem importa
  ele) — gerado conferindo cabeçalho, exportações, assinaturas e
  imports do código, agrupado por área; inclui fundação do cliente,
  servidor, testes, script do pacote, `theme.css`, SQL de
  `banco-de-dados/` e migrações da simulação. Conferência: nenhum
  arquivo de código fora do mapa. Regra de manutenção registrada no
  próprio mapa: arquivo novo/renomeado/com contrato mudado atualiza
  a entrada na mesma leva.
- **Item 4 — `O-QUE-NAO-PODE-MUDAR.md`** (novo, raiz): decisões do
  Maurício que são regra do produto, num documento só, reunidas da
  entrega, dos fluxos, do plano de dados e das decisões registradas
  (Simples × Completo em escala/baús, Praça, padrão de área/Saiba
  mais, Hoje/Painel, corrente/chama/congelamento/planta, Foco do
  dia/Foco total, metas, Quadros só a bolinha no check, Revisão,
  pessoas reais/perfil público, simulação fora, assistente,
  dados/banco/segurança, código em módulos), com força da lista
  (só muda com decisão dele registrada; divergiu sem registro é
  bug), o que ainda não é decisão (Lakebase × Delta, valores,
  amigo mandar congelamento, Foco total no aparelho, bateria/
  pacotes quando ele mandar) e checklist de mudança.
- Ligação na mesma leva: ordem de leitura do `README-LEITURA.md`,
  seção 2 e seção 6 da `ENTREGA-AO-SOCIO.md`, documentos irmãos do
  `FLUXOS.md`, topo do `client/src/areas/README.md`, prompt e
  mensagem de envio, glossário, plano de dados e
  `scripts/gerar-pacote.ts` (lista branca de documentos, texto do
  `INSTALACAO.md` gerado e trava do aviso do modo Simulação
  cobrindo os dois documentos novos).
- Nenhum arquivo de tela/comportamento alterado; pacotes não
  regenerados, bateria completa não rodada e nada enviado ao
  sócio, por decisão do Maurício.

## 20/12/2026, noite — Foco do dia bloqueado no grátis, entregue por baú

- Pedido do Maurício: "Foco do dia é bloqueado no grátis e é entregue
  por baú também" + acrescentar o Foco do dia na lista de
  baús/liberações embaixo, na Hoje do Simples.
- **Trilha nova dos baús do gratuito** (`areas/acesso.ts`, fonte
  única): área de baús (Broto) → **Foco do dia (Mudinha)** →
  Atividades (Galhinho) → Revisão do dia (Ramo) → Sua Vida em
  Semanas (Árvore jovem, último brinde). Atividades, Revisão e Sua
  Vida em Semanas desceram um estágio para o Foco do dia entrar
  como segundo baú, antes da Revisão (que fecha o ciclo do foco).
  Baú surpresa de domingo acompanhou: agora no Galhinho
  (Atividades aberta, Revisão ainda fechada), pontos em dobro
  para a Revisão liberar logo.
- **Bloqueado no Simples até o baú abrir, sem sumir:** linha do
  Foco do dia dentro do card inicial da Hoje com cadeado e escrito
  Bloqueado (padrão da Hoje, sem "somente versão paga" porque
  libera no baú); botãozinho "Foco do dia" dos cards de
  hábito/tarefa idem; tocar abre a **prévia interativa** nova do
  Foco do dia (escolher a uma coisa e marcar o check na prévia,
  nada grava; Conhecer o Completo pousa na ferramenta). Ferramenta
  fora do menu de Ferramentas e da busca até abrir, igual às
  outras áreas de baú; navegação (App, Ferramentas, voz,
  assistente) não entra escondido; selecionar/marcar tem segunda
  trava na ação; assistente **não cobra** foco bloqueado.
- **Na lista de baús da Hoje** (cartão Meus baús, embaixo dos
  atalhos) o Foco do dia aparece na trilha, com "Baú ao virar
  Mudinha" antes de abrir e botão Abrir depois — igual aos outros
  módulos. A explicação "O que os baús desbloqueiam" em
  Ferramentas também lista ele, com ícone próprio.
- Textos atualizados na mesma leva: glossário/Ajuda, Saiba mais do
  Foco do dia, tutorial, topo Simples/Completo, Eu → plano, busca,
  voz, assistente (contexto e recados da trilha), cenário de teste
  do baú surpresa e documentos (FLUXOS, O-QUE-NAO-PODE-MUDAR,
  DATA-PLAN, ENTREGA-AO-SOCIO, PROMPT-para-enviar-junto, GLOSSARIO,
  banco-de-dados/BANCO-DE-DADOS, areas/README, modelo-dados).
  Entradas antigas deste registro ficam como história.
- Testes: trilha, bloqueio do foco, próximo baú, baú surpresa no
  Galhinho e cobrança bloqueada travados em `tests/`. Restam 2
  falhas anteriores a esta leva (scrollTo antigo fora do módulo
  de rolagem; teste do id `conteudo-principal` que mudou de
  arquivo no fatiamento) — bateria completa continua para quando
  o Maurício mandar. Pacotes não regenerados, nada enviado.

## 20/12/2026, noite — Baú com escolha livre (ajuste da leva acima)

- Decisão do Maurício, logo depois da leva acima: **ao abrir cada
  baú, a pessoa escolhe entre os módulos que ainda faltam**
  (incluindo o Foco do dia) o que faz mais sentido para ela; **o
  que sobrar ela escolhe nos próximos baús**. Sem ordem fixa —
  a ordem Broto→Mudinha→Galhinho→Ramo→Árvore jovem da leva acima
  virou só os estágios que rendem baú (cinco baús para os cinco
  módulos: área de baús, Foco do dia, Atividades, Revisão do dia
  e Sua Vida em Semanas). **Ranking, Marketplace e Afiliados
  continuam só no pago, fora da escolha.**
- **Explicação no painel de baús embaixo na Hoje/Home do
  Simples**, sempre visível enquanto faltar módulo: cada baú, a
  pessoa escolhe entre os módulos que faltam o que faz mais
  sentido para ela; o que sobrar fica para os próximos — e que
  Ranking, Marketplace e afiliados não entram nessa escolha.
  Com baú esperando, cada módulo que falta ganha botão
  **Escolher** ali mesmo; o pop-up de abertura diz o que sobrou
  para os próximos baús.
- Régua em `areas/acesso.ts`: `FREE_UNLOCKS` é o conjunto da
  escolha (sem estágio fixo por módulo), `FREE_CHEST_LEVEL_INDEXES`
  são os estágios que rendem baú, `remainingFreeUnlocks` /
  `nextFreeChest` / `freeChestWaiting` dizem o que falta e
  quando o próximo baú chega. Baú surpresa: domingo no Galhinho,
  ainda havendo módulo para escolher.
- Textos e documentos refeitos no modelo de escolha na mesma
  leva (Hoje, Ferramentas, prévia, glossário, tutorial, voz,
  assistente, FLUXOS, O-QUE-NAO-PODE-MUDAR, DATA-PLAN, ENTREGA,
  PROMPT, GLOSSARIO, BANCO-DE-DADOS, mapa de módulos). A entrada
  anterior fica como história da mesma noite.
- Testes: escolha livre travada (qualquer módulo no primeiro
  baú, sobra para os próximos, conjunto sem Ranking/Marketplace/
  afiliados). Pacotes não regenerados, nada enviado.

## 20/12/2026, noite — Ferramentas bloqueadas no mesmo padrão

- Pedido do Maurício: no Simples gratuito, as ferramentas
  bloqueadas (Assistente pessoal, Quadros, Foco rápido e
  Afiliados) não ficam mais numa seção separada embaixo, com
  outro formato ("No Completo, a versão paga", com título e
  texto), porque quebrava a leitura. Agora elas entram **na
  mesma lista/grade das liberadas, no mesmo padrão visual** —
  quadradinhos, lista só com nome ou cartões, conforme a forma
  escolhida — só apagadinhas, com cadeado e **"Bloqueado ·
  toque para ver a prévia"** (nos quadradinhos, "Toque para ver
  a prévia" embaixo do nome). Menos informação, leitura natural.
- Tocar numa bloqueada continua abrindo a **prévia interativa**
  da área (`previa-bloqueada.tsx`), sem entrar nem liberar o
  uso; fechar volta para o mesmo lugar. Bloqueada não se
  organiza (sem arrastar nem setas no Organizar) e não mostra
  selo de mensagens não lidas.
- As de baú ainda não escolhidas (Foco do dia, Atividades,
  Revisão do dia, Sua Vida em Semanas) entram na mesma
  lista/grade, bloqueadas igual, com o escrito "Bloqueado ·
  libera no baú" — e ganharam prévia interativa própria
  (Atividades e Revisão não tinham). A explicação dos baús
  continua logo abaixo, como estava.
- Regra registrada em `O-QUE-NAO-PODE-MUDAR.md` e no mapa de
  módulos, na mesma leva. Pacotes não regenerados, nada enviado.

## 20/12/2026, noite — "Por que fazer" em todas as ferramentas

- Pedido do Maurício: no começo da explicação de cada
  ferramenta, uma explicaçãozinha rápida de **por que fazer**
  — o rótulo destacado em cor diferente (dourado na
  moldurinha verde, verde na dourada) e duas ou três linhas
  de como a ferramenta ajuda a pessoa, para ela entender por
  que é importante fazer, antes do como funciona. Exemplo
  dele, na Revisão do dia: ter um mapa de como você estava
  quando tomou certas decisões e visualizar em gráfico o
  humor e o que fez num dia e no outro.
- Vale para Ferramentas (a aba), Assistente pessoal,
  Finanças, Tarefas, Metas, Hábitos, Atividades, Quadros,
  Foco do dia, Foco rápido, Revisão do dia, Sua Vida em
  Semanas e Afiliados. Textos em fonte única
  (`areas/por-que-fazer.tsx`); o topo padrão (`TabHero`)
  ganhou a prop `why` e abre a moldurinha com ela.
- **Reflete no Simples no que é compatível** (lembrete dele
  na mesma leva): as ferramentas liberadas do Simples mostram
  o mesmo "por que fazer", e as bloqueadas mostram o mesmo
  texto no começo da prévia interativa que abre ao tocar —
  a pessoa entende o benefício antes de experimentar.
- **Prévia do modo minimalista: fora do projeto** (correção
  dele na mesma noite). A ideia — mesma informação, layout
  bem mais simplificado, cor só na borda e nos ícones, sem
  barras grandes coloridas, com botão de ativar — foi
  demonstrada numa prévia simples e separada, fora do
  projeto, só para ele ver e julgar. **Não foi incorporada**:
  sem módulo, sem entrada na Personalização, sem entrar na
  exportação e sem aplicar no aplicativo. Se ele aprovar, o
  modo de verdade nasce depois, área por área.
- Pacotes não regenerados, nada enviado.

## 20/12/2026, noite — Modo minimalista aplicado no aplicativo inteiro

- O Maurício viu a prévia separada da tela inicial, gostou
  do estilo e mandou aplicar: "pode aplicar... para todo o
  site, lembrando que você só vai alterar o layout, o resto
  vai manter tudo igual, as informações. Modo card mudar
  para card, para lista tudo como está. Exatamente de
  informação, porém no modo minimalista, esse layout mais
  simples, menos cor, menos poluição visual". Construído
  módulo a módulo, em arquivos pequenos, sem reduzir código
  e sem abreviação, com revisão de backend/caminho faltando
  na mesma leva.
- **O que mudou é só o desenho**: superfícies neutras, cor
  só no ícone, na borda fina e no detalhe pequeno; sem
  barra grande colorida (matriz e etapas dos quadros
  ficaram só com a borda na cor, como ele imaginou), sem
  brilho degradê de fundo, sem sombra colorida e sem halo
  desfocado. Título, explicação, "por que fazer", número,
  botão, ordem das telas e das abas: tudo igual. Cartão
  continua cartão e lista continua lista, com a mesma
  informação nos dois.
- **Nasce ligado para todo o aplicativo**, inclusive
  salvamento antigo sem o campo novo
  (`settings.minimalistLayout`). Na Personalização, em "Do
  seu jeito", logo abaixo da Aparência, ficam os dois
  botões juntos: **Modo minimalista** (desligar volta ao
  visual colorido anterior, sem perder nada) e **Manter
  ranking e competição** (escolha separada, como ele pediu:
  tela limpa sem sair do jogo; é o mesmo campo das
  Configurações, sempre de acordo). Grátis no Simples e no
  Completo, e vale também no modo claro. No Eu, logo abaixo
  das abas dele, um atalho pequeno escrito "Modo
  minimalista" leva direto para esses botões, com a seção
  destacada ao chegar — a tela inicial/Hoje não ganhou nada,
  para não poluir.
- Módulos novos, pequenos e por assunto:
  `areas/minimalista-estado.ts` (regra e classe única),
  `areas/minimalista-contexto.tsx` (componentes
  compartilhados perguntam o modo),
  `areas/minimalista-cabecalhos.ts` (barra grande vira só
  borda na cor), `areas/minimalista-personalizacao.tsx`
  (os dois botões) e `client/src/estilos/minimalista-
  variaveis.css`, `minimalista-superficies.css` e
  `minimalista-menu-e-botoes.css`. Topo de área, cartão da
  Hoje, cabeçalho de bloco, menu inferior e "+" leem o
  contexto; o resto acalma pelas variáveis semânticas.
- **Backend revisado**: nenhum endpoint novo e nenhum
  caminho sem ligação — a escolha é preferência da pessoa,
  coluna booleana de `user_settings` no aplicativo real,
  pelo mesmo ponto de conexão das outras preferências
  (como a aparência claro/escuro). Nada de dado muda ao
  ligar/desligar; foto, gráfico, chama e barra de
  progresso continuam conteúdo, só mais quietos.
- Testes novos em `tests/minimalista.test.ts` (padrão
  ligado, salvamento antigo, desligado salvo, competição
  separada, cabeçalho só com borda e ligação completa).
  Pacotes não regenerados, nada enviado.

## 20/12/2026, noite — Correção: Foco do dia em todos os cartões pendentes

- Pedido do Maurício: ao entrar em Hábitos, o botão de Foco
  do dia não aparecia em todos os cartões; deve aparecer em
  **todos os cartões de hábito pendente no modo card** — e a
  mesma correção nas Tarefas, em todos os cartões de tarefa
  pendente no modo card.
- O rodapé do cartão de hábito agora quebra linha quando
  aperta, para o botão nunca ficar cortado fora do cartão
  disputando espaço com calendário, meta ligada, editar e
  excluir. Nos quadros, o botão da tarefa pendente passou a
  respeitar o cadeado do Simples igual aos outros lugares.
  Os cartões pendentes dos painéis de hábitos e tarefas
  também ganharam o botão, ligado à mesma ação de selecionar
  o foco. Lista simples continua sem o botão, para não
  poluir, e item já feito continua sem entrar como foco novo
  (só o foco já escolhido aparece, para poder tirar).

## 20/12/2026, noite — Botão selecionado fica travado no lugar; ativação do minimalista visível

- Pedido do Maurício: padrão de sempre que selecionar um
  botão, a tela ficar parada no menu onde o botão foi
  selecionado — ele tocou no botão do modo minimalista e a
  tela rolou para o início; e o botão pareceu não
  entrar/ativar.
- Causa achada na tela: o modo minimalista já nascia ligado,
  então o toque desligava (o contrário do que ele queria), e
  a troca mudava as alturas acima do botão sem âncora nele,
  fazendo a tela andar junto. No celular, tocar num botão
  nem sempre foca ele, então a captura de rolagem sem
  elemento explícito ficava sem âncora.
- Correção em `areas/rolagem.ts` (módulo único): o módulo
  lembra o último botão tocado (toque e clique, antes de
  qualquer troca de estado) e usa ele como âncora padrão de
  toda captura; a rolagem da página inteira entra nomeada; se
  a troca remontar o botão, a âncora se reencontra pelo nome
  acessível. Tempos de reposição continuam 150/420 ms.
- Interruptor compartilhado (`areas/compartilhado.tsx`):
  selecionar nunca rola a tela (ancorado nele mesmo) e o
  estado vai escrito embaixo — **Ligado/Desligado** — em
  todos os interruptores do aplicativo.
- Modo minimalista: o texto do botão diz o estado atual
  ("Ligado agora: toque para desligar…" / "Desligado agora:
  toque para ligar e entrar no layout simples na hora, sem
  sair desta tela") e o atalho no Eu mostra
  "Modo minimalista: ligado/desligado". Ligar/desligar
  continua sem mudar dado nenhum; ranking/competição segue
  escolha separada. Backend revisado: nenhum caminho novo,
  a escolha continua preferência em `user_settings` no
  aplicativo real.
- Testes novos em `tests/minimalista.test.ts` (âncora do
  último botão tocado, interruptor travado com estado
  escrito, atalho com estado). Pacotes não regenerados,
  nada enviado.

### Complemento da mesma noite — botão do minimalista muda de lugar

- Pedido do Maurício logo em seguida: tirar o botão do modo
  minimalista de onde estava (Personalização e atalho no Eu)
  e colocar o botãozinho de liga e desliga depois dos
  atalhos, no finalzinho da Hoje, escrito **Ativar modo
  minimalista**, com o texto embaixo "Quer menos distração?
  Ative o modo minimalista, podendo ainda escolher se quer
  manter a parte de competição".
- Ao ativar, pergunta ali mesmo, na sequência, na própria
  Hoje: "Quer também ficar sem competição?", com **Sem
  competição** e **Manter competição**, e já ativa conforme
  a escolha (ranking/desafios/jogos somem sem apagar pontos
  nem posição, ou continuam com a tela limpa). Desligar o
  minimalista volta ao visual colorido e não mexe na
  competição, que continua reversível nas Configurações.
- Módulo novo pequeno `areas/minimalista-hoje.tsx` no lugar
  de `areas/minimalista-personalizacao.tsx` (removido, sem
  caminho morto: seção "minimalista" da Personalização e
  atalho do Eu saíram junto). A Hoje grava a preferência
  pelo caminho único com a rolagem travada no botão.
  Backend revisado: nenhum endpoint novo, as duas escolhas
  continuam colunas booleanas de `user_settings`.
- Testes de `tests/minimalista.test.ts` atualizados para o
  novo lugar e para a pergunta da competição. Pacotes não
  regenerados, nada enviado.

### Complemento da mesma noite — auditoria do modo claro

- Pedido do Maurício: auditar o modo claro (visualização,
  experiência e cores dos botões) e corrigir o que fosse
  claro, sem mudar o modo escuro.
- Achado principal, visto na tela: no claro **colorido**
  (sem minimalista), os cartões da Hoje continuavam com
  fundo escuro fixo (#0a1420, #0d1622, #060d0a, #0a1511)
  enquanto o texto já era o escuro do modo claro — nome da
  chama, hábitos e tarefas sumiam. O minimalista escondia o
  problema porque neutraliza os degradês. Correção: bases
  viram variáveis (`--card-flame-base`, `--card-tasks-base`,
  `--card-movement-base`, `--surface`) com o valor escuro
  idêntico ao de sempre e superfície clara tingida no claro.
- Botões no claro colorido: texto do botão principal e do
  quadradinho da marca volta a ser escuro sobre o verde vivo
  (branco não lia); minimalista claro e modo escuro intactos.
- Texto clarinho fixo vira cor semântica (broto/planta,
  pílula Dia de hoje, dias da chama, jogos, Verdadeiro ou
  Mito, selo de prazo vencido, respiração): no claro
  escurece e lê; no escuro fica a cor de sempre.
- Interruptor desligado ganha trilho visível no claro
  (`--switch-off-track`) e bolinha com anel; pílulas pretas
  do cartão da chama e selinhos do Painel interativo viram
  superfície do tema; trilhos de progresso idem.
- Backend: nada muda — só desenho, nenhuma preferência nova.
  Pacotes não regenerados, nada enviado.

### Complemento da mesma noite — sem voltar ao menu inferior anterior

- Pedido do Maurício (com correção dele em seguida: não é a
  bolinha de voltar): na Personalização, tirar a opção de
  voltar para o menu inferior anterior/antigo; deixar só o
  menu atual, reto e sofisticado, como única opção.
- Saiu a seção "Menu inferior" da Personalização e todo o
  desenho do menu antigo de `areas/app-menu-inferior.tsx`
  (cúpula, "+" levantado, ícones sem destaque), sem caminho
  morto. Salvamento antigo com o menu anterior abre no menu
  atual: a leitura força "camadas" e o campo fica só para
  não quebrar salvamento velho. Ordem das abas, "+" e
  submenu de adicionar idênticos. Backend: nada muda.
  Pacotes não regenerados, nada enviado.

### Complemento da mesma noite — minimalista fiel à prévia, bem clean; matriz clean sempre

- Reclamação do Maurício: ao ativar o minimalista mudava
  muito pouca coisa, nada parecido com a prévia aprovada
  (`previa-modo-minimalista.html`). Refeito fiel à prévia,
  bem clean: fundo é o fundo da página, cartão transparente
  só com a borda fina na cor, ícone sem caixinha, check sem
  preenchimento (borda e sinal na cor), botão principal e
  "+" transparentes com borda e texto na cor, menu inferior
  no fundo da página, chama só o ícone com borda laranja,
  barra de progresso fiozinho. As cores voltam a ser as
  vivas de sempre (a prévia não apaga cor nenhuma) — o
  padrão de cores da matriz de Eisenhower no clean, que ele
  gostou, vira o normal: cor viva só na borda, no ícone e
  no detalhe pequeno.
- Matriz clean também no modo normal, que não é o
  minimalista: só a bordinha na cor, sem barra grande
  colorida, nos dois modos (`areas/minimalista-cabecalhos.ts`
  vira regra única sempre; seção da matriz transparente com
  borda na cor cheia do quadrante). Cores da matriz sempre
  as mesmas nos dois modos: vermelho, laranja, amarelo e
  cinza.
- Janela sobreposta, aviso flutuante e foto mantêm fundo:
  transparente ali misturaria com o conteúdo atrás.
  Informação nenhuma some; só o preenchimento sai.
  Backend: nada muda. Pacotes não regenerados, nada enviado.

### Complemento da mesma noite — minimalista bugado em Hábitos: texto sobrepondo ao rolar

- Reclamação do Maurício: a aba de Hábitos no minimalista
  estava bugada, ao rolar a tela sobrepunha o texto; pediu
  conferir as outras abas e deixar mais minimalista, igual
  à referência aprovada.
- Causa única, valendo para várias telas: a regra que tira
  o preenchimento protegia quem está DENTRO do elemento
  fixo, mas não a raiz fixa/grudada. A página de tela cheia
  de Hábitos ficava transparente e a Hoje aparecia por
  trás, sobrepondo ao rolar. O mesmo acontecia em Metas,
  Ranking, página da chama, Minha evolução, perfil
  público, mensagens privadas, assistente, voz, selos,
  Personalização, Ajuda e segurança e perfil de amigo, e
  nos cabeçalhos grudados (topo do aplicativo, topo do
  Saiba mais e cartão grudado da Hoje).
- Correção em `client/src/estilos/minimalista-superficies.css`:
  raiz fixa/grudada nunca fica transparente
  (`:not(.fixed):not(.sticky)` em todas as regras),
  cabeçalho grudado com fundo sólido da página sem vidro
  desfocado, e página de tela cheia marcada com a classe
  `pagina-cheia` na raiz (fundo sólido tampando a tela de
  trás) com o minimalista valendo dentro dela igual ao
  resto — antes o miolo dessas páginas ficava com o cartão
  preenchido de sempre. Folha sobreposta aberta dentro da
  página continua sólida. Preenchimento suave escrito
  direto no elemento (caixinha do ícone, selo na cor da
  área) também sai, ficando a cor no texto e no ícone.
- Informação nenhuma muda; só o desenho. Backend: nada
  muda. Pacotes não regenerados, nada enviado.

- Correção do Maurício na mesma noite: ao ativar o modo
  minimalista, não é perguntar se quer manter a competição
  — é mostrar ali mesmo, na sequência, o botãozinho
  "Competição e ranking" para desligar/desativar também,
  se quiser. Saiu a pergunta com "Sem competição" /
  "Manter competição"; enquanto o minimalista estiver
  ligado, o botãozinho fica no final da Hoje para ligar e
  desligar a competição quando quiser, sem apagar pontos
  nem posição.

- Revisão linha por linha do minimalista na mesma noite
  (Maurício achando muito erro bobo; referência: layout bem
  minimalista dos aplicativos de produtividade atuais, como
  o modelo aprovado; ele ainda não decidiu se mantém):
  ícone do botão Foco do dia muda ao selecionar (check no
  selecionado, mira no não selecionado) e pílula selecionada
  com borda mais grossa; tracinhos de regularidade e
  bolinhas de cor voltam a ter a cor (estavam virando
  círculo oco cinza); anel de selecionado/atual/destaque
  volta como contorno na cor (era sombra e sumia); barra de
  progresso mantém trecho preenchido e trilho; iniciais do
  avatar legíveis sem preenchimento, também no claro;
  coração de incentivar e botão sobre foto não somem no
  claro nem na foto; botão destrutivo vermelho vira só
  borda e texto na cor de perigo; texto do foco cumprido
  legível no claro; topo de área sem caixinha no ícone e
  sem moldura na explicação, aba inferior sem círculo em
  volta do ícone e atalho da Hoje sem caixa — cor só no
  ícone, no texto pequeno e na borda do cartão principal.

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

## 21/12/2026 — Minimalista nasce desligado: ensina no modo normal

Decisão do Maurício, respondendo ao ponto da auditoria noturna
(o minimalista tinha nascido ligado por padrão sem decisão
registrada nesse sentido): **"Eu quero que ensine no modo normal
e a pessoa que escolhe o minimalista depois"**.

O que mudou, ponto a ponto:

1. **Padrão virado para o modo normal**: estado inicial
   (`simulacao-estado-padrao.ts`) nasce com
   `minimalistLayout: false`; o tutorial de primeiro acesso e o
   uso inicial são no visual normal, colorido.
2. **Leitura única** (`minimalista-estado.ts`): só o ligado
   explícito abre no minimalista. Conta nova, salvamento antigo
   sem o campo ou qualquer outro valor abre no modo normal.
   Quem já tinha escolhido o minimalista de propósito continua
   nele — a escolha salva não é reescrita.
3. **Escolha depois, no mesmo lugar**: botãozinho "Ativar modo
   minimalista" depois dos atalhos, no final da Hoje, com o
   texto agora dizendo "Depois de aprender no modo normal, ative
   o modo minimalista quando quiser"; ao ativar, o botãozinho
   Competição e ranking continua aparecendo ali mesmo, sem
   pergunta.
4. **Banco acompanhando**: `user_settings.minimalist_layout`
   passa a `DEFAULT FALSE` no SQL único e no módulo
   `01-usuarios.sql`, com o comentário da coluna atualizado.
5. **Testes e documentos na mesma leva**: `tests/minimalista.test.ts`
   trava o novo padrão (nasce desligado, sem campo abre no
   normal, ligado salvo continua ligado); glossário ganhou a
   linha do Modo minimalista separada da Lista minimalista
   (bateria completa: 165 testes verdes),
   `O-QUE-NAO-PODE-MUDAR.md` e o README das áreas registram a
   regra. Seções históricas que dizem "nasceu ligado" ficam como
   registro; vale esta seção.

## 21/12/2026 — Check-in nasce com dois hábitos; mínimo um

Decisão do Maurício na mesma leva do minimalista desligado:
**o check-in nasce com padrão de 2 hábitos; na Personalização,
a pessoa pode escolher 1 hábito só, se quiser. Texto: padrão
agora são dois, permite no mínimo um e no máximo quantos a
pessoa quiser. Ao mudar para três ou mais hábitos do check-in,
avisar que a partir de três começa a ficar muito hábito.**

O que mudou, ponto a ponto:

1. **Régua única** (`estado.ts`): `DEFAULT_GOAL_TARGET` de 3
   para 2, `MIN_GOAL_TARGET` de 2 para 1 e constante nova
   `GOAL_TARGET_MANY_FROM = 3` para o ponto do aviso. Conta
   nova nasce com 2; quem já tinha um número salvo continua
   com ele (1 salvo continua 1, não sobe sozinho).
2. **Seletor** (Personalização e Eu → Meus hábitos, mesmo
   desenho): atalhos de 1 a 7, botão − desce até 1, + sobe sem
   teto. Mudar para três ou mais não grava direto: aparece o
   aviso "A partir de 3 hábitos começa a ficar muito hábito
   para cumprir todo dia", com "Sim, quero N por dia" e
   "Manter N por dia".
3. **Textos atualizados onde dizia padrão 3/mínimo 2**:
   descrições da Personalização, de Meus hábitos e da página
   da chama, tutorial de primeiro acesso (agora "Check-in: 2
   hábitos fecham o dia"), Saiba mais da chama, glossário do
   aplicativo (termo Check-in, com link para personalizar) e
   documentos vivos (`GLOSSARIO.md`, `FLUXOS.md`,
   `O-QUE-NAO-PODE-MUDAR.md`) — sempre "padrão dois, mínimo um,
   máximo quantos você quiser".
4. **Banco acompanhando**: `user_settings.checkin_habit_count`
   passa a `DEFAULT 2` com `CHECK (checkin_habit_count >= 1)`
   no SQL único e no módulo `01-usuarios.sql`.
5. **Testes**: bateria completa com 166 testes verdes,
   travando padrão dois, mínimo um, sem máximo e o aviso a
   partir de três.

Na mesma leva, a pedido do Maurício, o texto "Quer menos
distração? Depois de aprender no modo normal, ative o modo
minimalista quando quiser…" do botãozinho no final da Hoje
ficou em **laranja** (`--orange`, que já muda entre escuro e
claro para continuar legível), cor diferente do resto, para
chamar mais atenção para a escolha.

## 21/12/2026 — auditoria completa do prompt integral (revisão estática)

Executado o prompt integral de auditoria completa, com calma e sem
pressa, nos limites dele: nenhum teste, nenhuma conexão, nenhum
script/build/lint do projeto pelo auditor, nenhuma dependência
instalada, nada publicado nem enviado; testes existentes
preservados. Corrigidos AUD2-001 a AUD2-004 no SQL (baú do Foco do
dia, repetir Foco sem desmarcar, ponto na segunda unicidade, check
com filtro de dono), adaptador concreto do Lakebase escrito e
desativado (`server/src/areas/lakebase-adaptador.ts`, driver `pg`
declarado e não instalado), matriz expandida para 41 ações, fluxos
FL-001 a FL-032 com fichas passo a passo, banco com operações
críticas e propostas (login, pagamento, comissão por renovação),
README na raiz, PDF visual regenerado das capturas existentes e
ZIP versionado com manifesto SHA-256. Pendentes de decisão:
provedor de login, provedor de pagamento, regras de afiliado,
política LGPD e administração. Detalhe em `docs/AUDITORIA.md` e
`docs/ALTERACOES.md`.

Revisão estática do código. Nenhum teste foi realizado. Nenhuma
conexão foi iniciada. O acesso real ao Lakebase ficou reservado
para uma etapa futura.

## 21/12/2026 — correções do pacote e lista de pendências para o dev

Depois da revisão final somente leitura (Prompt 02), o Maurício
mandou fazer as correções do pacote e gerar a lista de
pendências para o desenvolvedor, para ir junto do ZIP quando ele
mandar gerar. Feito, sem gerar o pacote de entrega nem enviar
nada a ninguém (a geração de conferência foi só em pasta
temporária):

1. **README dentro do ZIP**: o `README.md` do projeto entrou na
   receita do pacote de código (`02-TypeScript-codigo/README.md`
   no completo e na raiz do pacote TypeScript separado).
2. **Trava contra segredo** no `scripts/gerar-pacote.ts`: nome de
   arquivo de segredo (`.env` que não seja o `.env.example`,
   chave, credencial) ou conteúdo com cara de segredo (chave
   privada, token conhecido) para a geração inteira, sem zip
   nenhum. Provado com arquivo de teste dos dois jeitos.
3. **Documento coerente**: aviso do modo "Simulação" também no
   `README.md` e na lista de pendências (os dois entraram na
   trava de documentos com aviso), contagem do `App.tsx`
   corrigida na `ENTREGA-AO-SOCIO.md` (860 linhas hoje; o
   histórico 7.835 → 834 fica como registro da época), ordem de
   leitura do `README-LEITURA.md` com as pendências em segundo
   lugar e contrato do gerador atualizado no
   `MAPA-DE-MODULOS.md`.
4. **`PENDENCIAS-PARA-O-DEV.md`** criada na raiz: decisões com
   orientação pedida item a item (provedor de login, provedor
   de pagamento, comissão de afiliado na renovação — com o
   defeito conhecido do `UNIQUE (subscription_id, level)` que
   hoje impede a segunda comissão, LGPD, administração e
   moderação), trocas na saída do Muse (`@hatch/space-sdk`,
   `lucide-react` preso a arquivo local, `tailwindcss-safe-area`,
   `space.json`/`AGENTS.md`, estado único), ativação do Lakebase
   e o que já está decidido e não se reabre. Vai na raiz do
   pacote completo, no pacote de documentos e solta ao lado dos
   ZIPs, toda vez que o pacote for gerado.
5. **Testes**: 4 novos travando README no pacote, pendências nos
   três lugares, trava contra segredo e aviso nos dois
   documentos. Bateria completa com 170 testes verdes.
