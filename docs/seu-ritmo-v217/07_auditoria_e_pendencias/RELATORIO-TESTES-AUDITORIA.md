# Seu Ritmo — relatório da auditoria completa e dos testes

Data: 20/12/2026. Pedido do Maurício: executar tudo que a
auditoria sugeriu e tudo que ele sugeriu, testar e só então
relatar. Este relatório é o depois dos testes; achados dos
testes estão incluídos. Nada foi enviado ao amigo/sócio.

## O que foi feito

### Auditoria principal (10 pontos)

1. **Clicar não sobe ao topo** — mecanismo único em
   `client/src/areas/rolagem.ts`, ancorado no botão clicado,
   aplicado em Hoje, Ferramentas internas, Eu, Metas e lista
   simples. Antes só Juntos, Praça e Metas/Hábitos seguravam.
2. **Subida intencional preservada** — trocar de aba e abrir
   ferramenta abrem do topo; **voltar** de ferramenta repõe a
   posição de onde a pessoa saiu (pilha de rolagem), inclusive
   Personalização em overlay e subferramenta (quadro → quadros).
3. **Dois mecanismos viraram um** — tempos únicos de reposição
   (150/420 ms), sem `scrollTo` inventado por área.
4. **Arquivos grandes fatiados onde deu sem risco** —
   `hoje-componentes.tsx`, `eu-personalizacao.tsx`,
   `eu-conta-backup.tsx`, `ferramentas-foco.tsx`. App,
   Ferramentas e Hoje continuam grandes porque orquestram
   estado compartilhado da simulação; limite registrado no
   mapa de módulos, com o próximo corte sendo a API por módulo
   do aplicativo real.
5. **Abreviações compartilhadas renomeadas** — ações
   `getSimulationState`/`saveSimulationState`/
   `resetSimulationState`, formatadores e funções de voz sem
   abreviação. Campos persistidos (`simDate`, `desc`) mantidos
   para não exigir migração, mapeados em `modelo-dados.ts`.
6. **Estado único/fotos mantidos no protótipo**, já mapeados
   para tabelas por área; teste de cobertura garante que todo
   campo do estado tem dono no modelo de dados.
7. **Backend enxuto e honesto** — conexões declaradas sem
   fingir integração; simulação separada e fora da exportação.
8. **Testes de rolagem/clique** — estruturais, em
   `tests/auditoria.test.ts`, para não regredir em silêncio.
9. **Documentação varrida** — FLUXOS, ENTREGA-AO-SOCIO,
   GLOSSARIO, DATA-PLAN, mapa de módulos, modelo de dados,
   tutorial, ajuda/glossário da tela, busca e assistente
   atualizados na mesma leva.
10. **Capturas antigas fora da exportação** — `audits/` não
    entra no pacote; histórico preservado no projeto.

### Auditoria complementar (6 itens)

1. **Uniformização** — escala única de ícone/círculo em
   `areas/tema.ts`, com teste que varre todas as áreas;
   módulos separados: acesso grátis/baú/pago (`acesso.ts`),
   cores/tema (`tema.ts`), Personalização × Conta/Backup.
2. **Exportação regenerada de uma vez** — código, fluxos,
   glossário, testes, este relatório, PDF visual, instalação
   detalhada e manifesto SHA-256 (ver seção do pacote).
3. **Extras de sênior** — contraste testado por cálculo WCAG,
   foco de teclado visível, nome pessoal sem padrão fixo no
   código, contexto do assistente mínimo (tetos, sem motivo
   da meta, sem nome de planilha, sem texto da revisão),
   testes de backup válido/inválido, nome muito longo e
   listas vazias. Desempenho: o aplicativo ainda carrega as
   áreas juntas nesta simulação; code splitting fica como
   sugestão abaixo, para não arriscar navegação/rolagem.
4. **Modo claro** — botão na Personalização → Do seu jeito,
   grátis nos dois modos, nada novo na tela inicial; cores
   semânticas centralizadas em variáveis, cor da pessoa
   continua dado dela; estado antigo abre no escuro.
5. **Simples × Completo corrigidos** — botão Personalizar e
   cartão pago da Hoje não somem mais: aparecem bloqueados;
   Personalização abre nos dois modos; régua escrita de
   aparência grátis × organizar pago em `acesso.ts`.
6. **Teste de funcionalidades** — executado no probe em
   dados de teste da auditoria (sandbox), sem tocar nos dados
   reais: escolher foco, marcar/desmarcar sincronizando,
   tirar foco, trocar Simples × Completo conferindo a linha,
   modo claro/escuro, Revisão. Registros de teste foram
   desfeitos na própria tela.

### Pedidos do Maurício na mesma leva

- **Revisão do dia** com terceiro campo opcional "o que devo
  fazer para amanhã" e, embaixo, "anotações gerais" — ordem:
  vale repetir → não repetir → para amanhã → anotações
  gerais, no formulário, no histórico, no tutorial e nos
  fluxos.
- **Marketplace sem "em breve"** nos dois modos, informação
  antiga limpa (conferido por busca no código; o único "em
  breve" restante é o envio de congelamento entre amigos,
  recurso futuro declarado sem botão).
- **Hábito compartilhado sem check na frente** — só
  "Compartilhado" em verdinho (visto na captura do Simples).
- **Botão lista/card das Tarefas laranja**, no padrão do card;
  Hábitos continua verde.
- **Foco do dia (novo)** — ferramenta em módulo separado
  (`foco-do-dia-regras.ts` + `foco-do-dia.tsx`), padrão das
  áreas com explicação no topo e Saiba mais em duas abinhas.
  Uma coisa importante por dia, **só tarefa ou hábito
  pendente** que já existe (meta não entra na escolha), lista
  simples clicando na linha para selecionar, sem botão
  expandido por item. Linha fina abaixo do card principal da
  Hoje, check à direita, convite para escolher quando vazio.
  Marcar sincroniza tarefa/hábito nos dois lados. Horário de
  cobrança configurável (padrão 18:00); assistente cobra no
  fim do dia no aviso, na abertura da conversa e aceita "já
  fiz" marcando junto. Integrado em tutorial, glossário da
  tela, busca, voz ("foco do dia"), assistente, fluxos,
  glossário de nomes, modelo de dados (`daily_focuses`) e
  exportação. Grátis nos dois modos.

## Testes executados

- `bun run typecheck` — cliente e servidor limpos.
- `bun test` — **94 testes, 311 verificações, todos verdes**
  (`tests/regras-criticas.test.ts` +
  `tests/auditoria.test.ts`): rolagem única, acesso/baús,
  tema/contraste/escala de ícones, Revisão, Foco do dia
  (um por dia, resolução pelo item dono, cobrança só no
  horário e se pendente, leitura segura), backup
  válido/inválido, nome longo, contexto mínimo.
- **Auditoria visual** (celular e desktop): sem erro de
  console, sem imagem quebrada, sem rolagem horizontal no
  celular. Achado corrigido: texto do convite do Foco do dia
  truncado no celular virou "escolha a mais importante".
- **Probe funcional** com capturas: convite na Hoje → abrir
  ferramenta → escolher tarefa pendente clicando na linha →
  linha fina com check à direita → marcar (tarefa conclui
  junto) → desmarcar → tirar foco → Simples com linha e
  áreas pagas bloqueadas → Personalização com modo claro
  legível → voltar ao escuro → Revisão do dia. Sem erro de
  console em nenhum passo.

## Limites honestos

- Cobrança do fim do dia foi testada por regra (horário +
  pendência) e pelo caminho do assistente; o disparo real às
  18:00 com o aplicativo fechado exige notificação do
  aparelho, que é ponto de conexão do aplicativo real — aqui
  ela acontece com o aplicativo aberto, como os outros avisos.
- Code splitting/desempenho de abertura não foi aplicado:
  carregar áreas sob demanda mexeria em navegação e rolagem
  recém-unificadas; fica sugerido abaixo com o caminho seguro.
- App/Ferramentas/Hoje seguem grandes pelo acoplamento da
  simulação; fatiar mais sem mudar comportamento não deu com
  segurança nesta leva.

## Sugestões de melhoria do restante (para aprovar, nada feito)

1. **Desempenho de abertura** — carregar áreas fora da abertura
   sob demanda (code splitting por aba/ferramenta), medindo
   antes/depois no celular e conferindo rolagem e retorno de
   ferramenta. Maior ganho percebido para quem abre todo dia.
2. **Foco do dia, próximos passos naturais** — sugerir o foco
   de amanhã a partir do campo "o que devo fazer para amanhã"
   da Revisão (um toque para virar foco, sem duplicar);
   estatística simples no histórico ("foco feito 5 dos últimos
   7 dias"); e, no aplicativo real, notificação do aparelho no
   horário combinado mesmo com o aplicativo fechado.
3. **Assistente** — comando de voz para escolher o foco
   ("meu foco hoje é a tarefa X") reusando o reconhecimento de
   tarefa/hábito que já existe; hoje a voz só abre a ferramenta.
4. **Acessibilidade** — passar leitor de tela de verdade nas
   telas principais (Hoje, Foco do dia, Personalização) e
   conferir ordem de foco; contraste e alvo de toque já estão
   testados por cálculo e regra.
5. **Exportação contínua** — gerar o pacote por script único
   versionado (código + docs + PDF + manifesto) para nunca
   defasar; hoje a regeneração é manual, ainda que conferida.
6. **Backend do real** — começar pelas tabelas de maior valor
   (`users`, `habits`, `check_ins`, `daily_focuses`,
   `point_entries`) com login e sincronização, mantendo o
   protótipo como referência de comportamento.
7. **Limpeza futura** — quando o real existir, aposentar
   campos legados (`made_easier`/`worked_well`, tipo "meta"
   do foco salvo antigo) numa migração única documentada.

## Pacote regenerado

Em `~/workspace/your_files/seu-ritmo-entrega/`:
`Seu-Ritmo-pacote-completo.zip`, `Seu-Ritmo-codigo-fonte.zip`,
`Seu-Ritmo-visual.pdf`, `MANIFESTO-SHA256.txt` e a pasta
`pacote-2026-12-20/` com o conteúdo aberto para conferência.
Inclui código atual, FLUXOS, GLOSSARIO, ENTREGA-AO-SOCIO,
DATA-PLAN, testes, este relatório e instalação detalhada.
Fora do pacote: `audits/`, `app.db`, `node_modules/`,
`.space-build/`, builds e qualquer dado pessoal.
**Nada foi enviado a ninguém.**

## Adendo — Foco do dia × Revisão (20/12/2026, tarde)

Implementado e testado: Revisão mostra foco cumprido/não
cumprido (compartilhar no Juntos editando antes; manter para
amanhã), check no tamanho dos hábitos, seleção pelo card
(nunca na lista simples) e convite opcional a mais um foco
após cumprir, com a linha mostrando só o novo foco.
Testes novos em `tests/auditoria.test.ts` cobrem as regras
puras e as ligações estruturais. Nada enviado a ninguém.

## Auditoria completa de consolidação (20/12/2026, fim do dia)

Pedido: consolidar todos os módulos novos, reler linha por
linha, testar funcionalidades sem poluir dados, uniformizar,
separar em módulos, atualizar fluxos/documentos/PDF/pacote e
relatar achado × corrigido × sugestão. Nada enviado a ninguém.

### Conferido e funcionando (tela + teste)

- Juntos: explicação genérica primeiro, detalhe de cada parte
  embaixo na cor dela; Simples só Vitórias no detalhe.
- Tarefas: Reordenar blocos à esquerda e ícones de
  visualização à direita na mesma linha; mover matriz ×
  calendário funciona, ordem salva, tela não pula; cores da
  matriz distintas (vermelho vívido, laranja normal, amarelo
  claro).
- Revisão: lembrete cai direto no registrar (Energia/Humor/
  planejado), sem ir para cima; explicação simples no topo.
- Painel interativo: painel fixado integrado à explicação,
  sempre aberto; troca na Personalização.
- Menu inferior: ícones das quatro abas iguais e um
  pouquinho maiores, bem distribuídos; "+" mantido e alinhado.
- Foco do dia, Foco total, modo claro, Simples × Completo,
  blocos ordenáveis nas demais áreas: regras cobertas pelos
  testes automáticos e pela leitura dos módulos.
- `bun test`: **126 testes, 558 verificações, todos verdes**
  (5 novos nesta consolidação: blocos nas áreas combinadas,
  Juntos genérico primeiro, cores finais da matriz, menu
  inferior e mapa de módulos cobrindo todos os arquivos).
- Typecheck cliente e servidor limpos; auditoria visual sem
  erro de console, sem imagem quebrada e sem rolagem
  horizontal no celular.

### Achado e corrigido nesta consolidação

1. Mapa de módulos incompleto: `areas/frase-revisao.ts` não
   estava no `areas/README.md` — entrou, com teste que falha
   se algum arquivo de área ficar fora do mapa.
2. Documentos defasados das levas do dia: FLUXOS,
   ENTREGA-AO-SOCIO, DATA-PLAN e GLOSSARIO ganharam a seção
   de consolidação (Juntos genérico, menu, cores finais da
   matriz valendo sobre menções anteriores, lista completa
   dos blocos ordenáveis, painel fixado, registrar direto).
3. DATA-PLAN tinha o parágrafo "Painel Metas só metas"
   duplicado — removida a cópia.
4. Pacote de exportação estava defasado (gerado antes das
   levas da tarde/noite) e incluía artefatos de build
   (`server/dist`, `.tsbuildinfo`) — regenerado limpo, com
   PDF visual atual, instalação detalhada e manifesto
   SHA-256 novo. Fora do pacote: `audits/`, `app.db`,
   `node_modules/`, builds e dados pessoais.

### Sugestões para aprovar (nada feito)

1. Desempenho de abertura com carregamento sob demanda por
   aba/ferramenta, medindo antes/depois (segue a maior
   sugestão técnica).
2. Gerar o pacote por script único versionado, para nunca
   defasar entre levas.
3. Leitor de tela de verdade nas telas principais (Hoje,
   Foco do dia, Personalização).
4. No aplicativo real: notificação do aparelho para Foco do
   dia/Revisão com o aplicativo fechado e ponto de conexão
   do Foco total com Não Perturbe do sistema.

### Sugestões aprovadas e aplicadas (20/12/2026, noite)

O Maurício aprovou as quatro, na forma segura, sem arriscar
navegação, rolagem ou comportamento consolidado:

1. **Desempenho de abertura — parte segura aplicada, limite
   registrado.** Hoje abre imediata; Juntos, Praça,
   Ferramentas, Eu e as telas sobrepostas (Ranking, Metas,
   Hábitos, Personalização, assistente etc.) só avaliam o
   módulo na primeira abertura, com pré-carga no toque/foco
   do botão que leva até lá e moldura que reserva altura
   para a rolagem não pular (`areas/carregamento-sob-demanda.tsx`).
   As réguas de Atividades saíram do arquivo do gráfico
   (`areas/atividades-regras.ts`): quem só precisa da régua
   não puxa a biblioteca de gráfico na abertura. Fotos de
   postagem/capa carregam só perto da tela. Medido: o
   empacotador da plataforma gera arquivo único (2.202.243
   bytes antes, 2.224.163 depois — os módulos novos), então
   aqui o ganho é adiar a avaliação dos módulos pesados,
   não reduzir download; dividir o download em pedaços por
   aba é desenho do aplicativo real, com o mapa de corte
   pronto neste mesmo módulo. Conferido na tela: Praça,
   Ferramentas → Foco do dia → Voltar, Juntos e Eu abrem do
   topo, sem piscar e sem mudar a rolagem.
2. **Pacote por script único versionado:**
   `scripts/gerar-pacote.ts` gera pacote completo, só
   código, PDF visual, instalação e manifesto SHA-256 com
   receita fixa e trava contra banco/build/dependências/
   capturas. Executado e conferido (manifesto válido);
   nada enviado a ninguém.
3. **Leitor de tela nas telas principais:** anúncio
   invisível da aba aberta, atalho "Pular para o conteúdo"
   (só aparece no foco do teclado), Hoje/Foco do dia/
   Personalização com marco nomeado, Personalização
   sobreposta recebe o foco, Escape volta e o foco retorna
   a quem abriu sem rolar a página
   (`areas/acessibilidade.tsx`), interruptores com papel
   switch e estado ligado/desligado. Visual idêntico.
4. **Aparelho no aplicativo real, documentado sem fingir:**
   contratos completos em `areas/conexoes.ts` —
   notificação com o aplicativo fechado para cobrança do
   Foco do dia (só se não estiver feito) e lembrete da
   Revisão (só se não existir), no fuso da pessoa, sem
   duplicar, toque abrindo a tela certa; Foco total com
   Não Perturbe restaurando o estado anterior, com o
   limite do iOS dito na cara.

Na mesma leva, pedido do Maurício: o botão **Participar**
sobre a capa das Comunidades saiu do verde vivo para
dourado com sombra e anel claro — separa de qualquer capa,
continua bem visível e usa a cor secundária da casa; o da
lista minimalista acompanhou. Dentro da comunidade, o
botão largo continua verde primário.

**132 testes verdes** (126 + 6 novos travando os quatro
pontos e o botão dourado).

## Card inicial do Simples próximo do Completo (20/12/2026, noite)

Ranking bloqueado com cadeado na mesma pílula/lugar do
Completo, broto desenhado no estágio real com o nome dele
(sem "Cultivando bons hábitos"), tempo vivido bloqueado no
mesmo formato até o baú abrir e pílula Simulação nos dois
modos. Teste estrutural novo travando a regra.

**133 testes verdes** (132 + 1 novo).

## Hoje do Simples com alternador (20/12/2026, noite)

Dia de hoje maior e selecionado e Painel interativo menor,
bloqueado com cadeado e escrito Bloqueado, sem clique, no
Simples; cadeadinho de Sua Vida em Semanas na frente do
nome, pertinho dele, com tracinhos nas cores das épocas da
vida apagados com transparência e sem preenchimento.
Teste estrutural novo travando a regra.

**134 testes verdes** (133 + 1 novo).

## Atalhos do Simples: só 8 (20/12/2026, noite)

4 liberados mais úteis (Metas, Hábitos, Tarefas e Finanças
de partida) e 4 bloqueados escritos Bloqueado com cadeado
(Marketplace, Afiliados, Ranking e Desafios). Teste novo
travando lista, ordem e corte em 4+4.

**135 testes verdes** (134 + 1 novo).

## Prévia interativa de área bloqueada (20/12/2026, noite)

Tocar num bloqueado do Simples abre prévia interativa (ato prático
simulado + abinha de explicação, fechar volta ao mesmo lugar, Conhecer o
Completo pousa na área na prévia paga), em todo lugar onde o bloqueado
aparece. Módulo único `areas/previa-bloqueada.tsx`. Conferido na tela
nesta auditoria: Ranking bloqueado → incentivar na prévia → Explicação →
Voltar, sem erro de console e sem rolar ao topo.

**136 testes verdes** (135 + 1 novo).

## Auditoria completa pedida pelo Maurício (20/12/2026, noite)

Pedido: rodar atualização e auditoria completa e atualizar todos os
arquivos necessários, mesmo ainda havendo alterações futuras dele.
Escopo executado: reler os módulos novos, funcionalidade tela por tela
Simples e Completo, clicar não sobe ao topo, uniformização,
inconsistências, Simples × Completo, prévia interativa das bloqueadas,
Foco do dia, modo claro, módulos separados por área em arquivo próprio,
sem abreviações novas, links resumidos/quebrados, botões sem caminho e
código resumido, testes de todas as funcionalidades cobertas, e
atualizar na mesma leva documentos, fluxos, glossário, tutorial/ajuda,
PDF visual, SQL único e módulos, pacotes separados
SQL/TypeScript/documentos-visual e pacote completo com pastas
separadas, manifesto conferido. Nada enviado ao sócio. A demonstração
pública é sincronizada depois pelo agente principal.

### Conferido e funcionando

- **Testes e tipos:** `bun test` 136 testes, 669 verificações, todos
  verdes; `bun run typecheck` cliente e servidor limpos.
- **Tela (probe, celular):** Hoje no Completo, troca para o Simples
  (alternador Dia de hoje maior/selecionado, Painel menor bloqueado,
  Ranking e Sua Vida em Semanas bloqueados no card), prévia do Ranking
  com ato prático (incentivar), abinha Explicação e Voltar ao mesmo
  lugar, Ferramentas com Foco do dia. Sem erro de console, sem imagem
  quebrada, sem rolagem horizontal no celular. O aviso da Revisão do dia
  cobria o topo até ser fechado — é o lembrete programado funcionando,
  com fechar próprio, não botão sem saída.
- **Clicar não sobe ao topo:** mecanismo único em `areas/rolagem.ts`;
  `scrollIntoView` fora dele é só revelar formulário/seção longe do
  botão (atalhos de criação, explicação detalhada, foco), e `scrollTo`
  do App é troca de aba/ferramenta abrindo do topo, como decidido.
- **Uniformização:** escala única de fontes/ícones, sem tamanho avulso
  novo (`text-[...]` só cor semântica; `fontSize` só degrau da escala ou
  desenho de gráfico/avatar proporcional).
- **Simples × Completo e prévia:** régua única em `areas/acesso.ts`,
  prévia em módulo próprio, tutorial/ajuda/busca/assistente dizendo a
  mesma coisa (conferido por busca).
- **Foco do dia e modo claro:** regras testadas e tela conferida nas
  levas do dia; nada regrediu nesta auditoria.
- **Links:** o aplicativo não tem link externo nem link resumido/
  encurtado — o único `href` é o atalho interno de acessibilidade
  `#conteudo-principal`. Documentos não têm link markdown quebrado; os
  caminhos de arquivo citados existem (só padrões com `*` são
  intencionais). URLs em `DATA-PLAN.md` são proveniência de pesquisa,
  não link do produto.
- **Botões sem caminho:** nenhum `onClick` vazio nem `href="#"`; botão
  desabilitado só onde a regra pede (campo vazio, incentivo já dado na
  prévia), sempre com saída visível.
- **Código resumido/abreviações novas:** nada novo resumido; os únicos
  nomes curtos são legados já mapeados (`simDate`, `desc`, classe
  `btn-primary` da identidade visual) — mantidos para não exigir
  migração, registrados no modelo de dados.
- **SQL:** único e 12 módulos com o mesmo conteúdo executável (910
  linhas, 65 tabelas, 2 views); só afiliados/sistema trocam de ordem,
  sem dependência. Detalhe e decisão pendente da variante do Databricks
  no `BANCO-DE-DADOS.md`.

### Achado → problema → possibilidades → recomendação → corrigido

1. **Prompt e mensagem de envio defasados (19/12).** Problema: descreviam
   o Simples antigo (Eu só Perfil e Geral, sem prévia, sem Foco do dia,
   sem modo claro, sem SQL/GitHub/Databricks) e citavam arquivos que não
   existem no pacote (`DEPENDENCIAS.md`, `.env.example`,
   `codigo/INSTALACAO.md`). Possibilidades: reescrever tudo ou atualizar
   os trechos defasados mantendo o resto fiel. Recomendação e corrigido:
   atualização cirúrgica para 20/12, estrutura de pastas nova, Simples
   atual, prévia, Foco do dia/Foco total, Revisão com 4 campos, Saiba
   mais no lugar do link antigo e hospedagem GitHub/Databricks.
2. **Registro de alterações parado em 19/12.** Problema: o arquivo que
   gera patch/pacote não tinha nada de 20/12. Corrigido: seção de
   20/12 com o dia inteiro e esta auditoria (abaixo, no registro).
3. **Relatório sem a prévia e contagem antiga.** Problema: relatório
   terminava em 135 testes, sem a seção da prévia (136). Corrigido.
4. **Script de pacote não gerava os pacotes separados.** Problema: só
   completo e código-fonte; os três separados tinham sido montados na
   mão e defasariam. Possibilidades: manter manual ou ensinar o script.
   Recomendação e corrigido: script gera os quatro pacotes (SQL,
   TypeScript, documentos/visual e completo com as três pastas
   separadas dentro), cada um com manifesto próprio, mesma receita e
   trava de proibidos. O antigo `Seu-Ritmo-codigo-fonte.zip` sai de cena
   (o pacote TypeScript é o sucessor dele) para não confundir com um
   quinto arquivo.
5. **Contagem de testes do INSTALACAO lia a primeira menção do
   relatório (94).** Problema: pacote afirmaria número velho.
   Corrigido: lê a última menção (a atual), com teste travando.
6. **"Sem clique" defasado depois da prévia.** Problema: glossário e
   comentário da régua de acesso ainda diziam bloqueado sem clique.
   Corrigido nos dois; menções históricas em seções antigas valem como
   registro da época e são substituídas pela seção da prévia.
7. **Mapa de módulos com tamanhos velhos.** Problema: App/Ferramentas/
   Hoje citados menores que o real. Corrigido com os tamanhos atuais.
8. **Carregadores das áreas ainda no App.** Problema: pedido de módulos
   individualizados — o mapa de carregamento sob demanda morava no
   arquivo do App. Possibilidades: fatiar telas grandes inteiras
   (risco de comportamento) ou separar as peças puras/coesas.
   Recomendação e corrigido: carregadores separados para
   `areas/carregamento-sob-demanda.tsx`, conteúdo idêntico, App só
   importa; teste estrutural atualizado para o lugar novo. As telas
   grandes que orquestram estado compartilhado (App/`Sim`,
   Ferramentas, Hoje) continuam registradas no mapa: cada área já tem
   arquivo próprio (97 arquivos em `areas/`, servidor em 3 módulos por
   área) e fatiar a orquestração sem mudar comportamento não deu com
   segurança — no aplicativo real cada área vira módulo de API próprio
   e esse acoplamento some. **Pendência explícita, não atendida nesta
   leva:** App/`Sim` (~7,8 mil linhas), Ferramentas (~5,6 mil) e Hoje
   (~4,2 mil) continuam arquivos grandes de orquestração; não se afirma
   separação total deles. O que está garantido e conferido é cada área
   do produto em arquivo próprio, com o mapa arquivo por arquivo
   abaixo; fatiar a orquestração é a sugestão 2, para aprovar.
9. **PDF visual e pacotes defasados das correções.** Corrigido: PDF
   regenerado das capturas atuais e os quatro pacotes regerados pelo
   script, com manifesto conferido (ver seção do pacote).

### Sugestões para aprovar (nada feito)

1. Confirmar com o sócio a variante do Databricks (Delta ×
   transacional) antes de codificar o banco — decisão registrada no
   `BANCO-DE-DADOS.md`, sem conversão no pacote até lá.
2. Fatiar a orquestração de Ferramentas/Hoje quando o aplicativo real
   nascer (API por módulo), não no protótipo, para não arriscar
   rolagem/navegação consolidadas.
3. Vídeos de tutorial (meta/hábito) com imagens reais: quando o
   Maurício aprovar, entram como ajuda visual sem mudar fluxo.

### Mapa de módulos arquivo por arquivo (20/12/2026, noite)

103 arquivos: App, 97 em `client/src/areas/` (incluindo o mapa
`README.md` delas) e 5 do servidor. Linhas na data desta auditoria;
o papel de cada um está em `client/src/areas/README.md`.

| Arquivo | Linhas |
|---|---|
| `client/src/App.tsx` | 7835 |
| `client/src/areas/README.md` | 192 |
| `client/src/areas/acessibilidade.tsx` | 59 |
| `client/src/areas/acesso.ts` | 173 |
| `client/src/areas/ajuda.tsx` | 209 |
| `client/src/areas/assistente-conversa.tsx` | 956 |
| `client/src/areas/assistente-logica.ts` | 1650 |
| `client/src/areas/assistente-tipos.ts` | 223 |
| `client/src/areas/assistente.ts` | 362 |
| `client/src/areas/atalhos-criacao.ts` | 93 |
| `client/src/areas/atividades-regras.ts` | 257 |
| `client/src/areas/atividades-tipos.ts` | 70 |
| `client/src/areas/atividades.tsx` | 336 |
| `client/src/areas/blocos-ordenaveis.tsx` | 223 |
| `client/src/areas/busca.tsx` | 491 |
| `client/src/areas/carregamento-sob-demanda.tsx` | 130 |
| `client/src/areas/categorias.tsx` | 128 |
| `client/src/areas/chama-explicacao.tsx` | 133 |
| `client/src/areas/compartilhado.tsx` | 815 |
| `client/src/areas/comunidades-exemplos.ts` | 277 |
| `client/src/areas/comunidades-formulario.tsx` | 439 |
| `client/src/areas/comunidades-tipos.ts` | 73 |
| `client/src/areas/comunidades.tsx` | 2322 |
| `client/src/areas/conectores.ts` | 556 |
| `client/src/areas/conexoes.ts` | 152 |
| `client/src/areas/congelamentos.tsx` | 121 |
| `client/src/areas/desafios-regras.ts` | 469 |
| `client/src/areas/desafios.tsx` | 1586 |
| `client/src/areas/diario-revisao.tsx` | 1113 |
| `client/src/areas/estado.ts` | 561 |
| `client/src/areas/etiquetas.tsx` | 571 |
| `client/src/areas/eu-configuracoes.tsx` | 438 |
| `client/src/areas/eu-conta-backup.tsx` | 900 |
| `client/src/areas/eu-perfil.tsx` | 1362 |
| `client/src/areas/eu-personalizacao.tsx` | 1416 |
| `client/src/areas/eu-resumos.tsx` | 733 |
| `client/src/areas/eu.tsx` | 1303 |
| `client/src/areas/evolucao.tsx` | 593 |
| `client/src/areas/ferramentas-foco.tsx` | 690 |
| `client/src/areas/ferramentas-ordem.ts` | 74 |
| `client/src/areas/ferramentas.tsx` | 5580 |
| `client/src/areas/financas-regras.ts` | 381 |
| `client/src/areas/financas-tipos.ts` | 28 |
| `client/src/areas/foco-do-dia-regras.ts` | 296 |
| `client/src/areas/foco-do-dia.tsx` | 749 |
| `client/src/areas/foco-total-aviso.tsx` | 202 |
| `client/src/areas/foco-total.ts` | 86 |
| `client/src/areas/foco.ts` | 188 |
| `client/src/areas/formatacao.ts` | 76 |
| `client/src/areas/formularios.ts` | 8 |
| `client/src/areas/frase-revisao.ts` | 223 |
| `client/src/areas/gamificacao.tsx` | 538 |
| `client/src/areas/habitos-calendario.tsx` | 575 |
| `client/src/areas/habitos-formulario.tsx` | 463 |
| `client/src/areas/habitos-tipos.tsx` | 117 |
| `client/src/areas/hoje-blocos.ts` | 180 |
| `client/src/areas/hoje-catalogo.ts` | 520 |
| `client/src/areas/hoje-componentes.tsx` | 433 |
| `client/src/areas/hoje.tsx` | 4222 |
| `client/src/areas/jogos.tsx` | 749 |
| `client/src/areas/juntos-pessoas.tsx` | 1733 |
| `client/src/areas/juntos.tsx` | 1235 |
| `client/src/areas/lista-minimalista.tsx` | 226 |
| `client/src/areas/marketplace-regras.ts` | 176 |
| `client/src/areas/marketplace.tsx` | 976 |
| `client/src/areas/mensagens.tsx` | 788 |
| `client/src/areas/metas-formulario.tsx` | 666 |
| `client/src/areas/metas-habitos.tsx` | 1950 |
| `client/src/areas/metas-regras.ts` | 160 |
| `client/src/areas/metas-tipos.ts` | 44 |
| `client/src/areas/modelo-dados.ts` | 263 |
| `client/src/areas/moedas.tsx` | 258 |
| `client/src/areas/navegacao-e-voz.ts` | 354 |
| `client/src/areas/paineis-detalhados.tsx` | 1747 |
| `client/src/areas/perto-de-completar-semana.tsx` | 456 |
| `client/src/areas/pessoas-reconhecimento.tsx` | 203 |
| `client/src/areas/pessoas.tsx` | 224 |
| `client/src/areas/previa-bloqueada.tsx` | 1625 |
| `client/src/areas/quadros-regras.tsx` | 367 |
| `client/src/areas/ranking.tsx` | 1202 |
| `client/src/areas/recompensas.ts` | 189 |
| `client/src/areas/respiracao.tsx` | 225 |
| `client/src/areas/revisao-regras.ts` | 177 |
| `client/src/areas/rolagem.ts` | 151 |
| `client/src/areas/seguranca.tsx` | 435 |
| `client/src/areas/selos.tsx` | 498 |
| `client/src/areas/simulacao-cenarios.tsx` | 137 |
| `client/src/areas/simulacao-estado.ts` | 1807 |
| `client/src/areas/simulacao-interacao.ts` | 301 |
| `client/src/areas/simulacao.ts` | 95 |
| `client/src/areas/tarefas-concluidas-regras.ts` | 137 |
| `client/src/areas/tarefas-concluidas.tsx` | 303 |
| `client/src/areas/tema.ts` | 117 |
| `client/src/areas/tutoriais.tsx` | 970 |
| `client/src/areas/tutorial.tsx` | 862 |
| `client/src/areas/verdadeiro-ou-mito.tsx` | 891 |
| `client/src/areas/vida-em-quadrinhos.tsx` | 996 |
| `client/src/areas/voz.tsx` | 890 |
| `server/src/actions.ts` | 16 |
| `server/src/areas/assistente.ts` | 41 |
| `server/src/areas/metas.ts` | 107 |
| `server/src/areas/simulacao.ts` | 80 |
| `server/src/schema.ts` | 14 |
### Pacotes regenerados nesta auditoria

Em `~/workspace/your_files/seu-ritmo-entrega/`, gerados pelo script
único a partir do PDF visual atual: `Seu-Ritmo-pacote-SQL.zip`,
`Seu-Ritmo-pacote-TypeScript.zip`,
`Seu-Ritmo-pacote-documentos-visual.zip` e
`Seu-Ritmo-pacote-completo.zip` (três pastas separadas dentro:
`01-SQL-banco-de-dados/`, `02-TypeScript-codigo/`,
`03-documentos-visual/`), cada um com `MANIFESTO-SHA256.txt` próprio e
conferido, mais PDF, manifesto do completo e entrega soltos para
conferência. Fora dos pacotes: `audits/`, `app.db`, `node_modules/`,
builds e dados pessoais. **Nada foi enviado a ninguém.**

## Auditoria estática do prompt menor (20/12/2026, noite) — sem testes nesta leva

Depois das levas com teste registradas acima, o Maurício mandou
executar o prompt de auditoria completa na versão menor. Essa leva
foi estática por desenho do prompt: leitura e edição de arquivos,
documentação, diagramas, PDF e pacotes. Nenhum teste foi realizado
nesta leva, os arquivos de `tests/` foram preservados sem alteração e
nenhuma conexão externa foi iniciada. O relatório ponto a ponto
(achado, problema, possibilidades, recomendação e corrigido, IDs
AUD-001 em diante) está em `docs/AUDITORIA.md`, com alterações em
`docs/ALTERACOES.md`. A contagem de testes verdes citada nas seções
anteriores é registro histórico daquelas levas, não resultado desta.

## Adendo — 20/12/2026, noite: fatiamento sem bateria nova

Os arquivos grandes foram fatiados (App 7.835 → 834 linhas,
Ferramentas 5.580 → 552, Hoje 4.222 → 824, e outros sete) com
conteúdo idêntico, compilação limpa do cliente e do servidor e
revisão pós-corte cuidadosa. A bateria completa **não foi rodada**
nesta leva, por decisão do Maurício: ela roda depois das próximas
alterações dele. Lakebase × Delta continua pendente de confirmação.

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
