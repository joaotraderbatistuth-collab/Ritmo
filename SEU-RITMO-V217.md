# Seu Ritmo v217 no aplicativo real

O `/app` passa a ser o aplicativo **Seu Ritmo** do pacote `Seu_Ritmo_v217_20261221.zip`
(protótipo aprovado pelo Maurício), ligado à conta real. Telas, textos, regras e réguas são
as do protótipo; só mudou o que era do ambiente Muse ou da simulação.

## O que entrou

| Peça | Onde |
|---|---|
| App inteiro do protótipo (≈70 mil linhas, todas as áreas) | `src/seu-ritmo/` (era `client/src/`) |
| Rota do app, só no navegador, com login obrigatório | `src/routes/app.tsx` |
| Estado por conta (uma linha por pessoa, troca atômica por versão, sem sobrescrever outra aba) | `src/routes/api.seu-ritmo.ts`, `src/lib/app-state-db.ts`, tabela `app_states` |
| Plano da meta e assistente com IA (opcional) | `src/routes/api.seu-ritmo-ia.ts` |
| Importação, na primeira abertura, de hábitos, tarefas pendentes e finanças do Ritmo antigo | `src/lib/app-state-import.ts` |
| Exportação LGPD inclui o estado novo | `src/lib/data-export.ts` |
| Testes do protótipo (167 passando) | `tests/seu-ritmo/` (`npx bun test tests/seu-ritmo`) |
| Documentação, SQL do Lakebase e preparação do servidor do pacote, para consulta | `docs/seu-ritmo-v217/` |
| App antigo, intacto, para consulta | `/app-antigo` |

## O que mudou em relação ao protótipo (só o necessário)

- **Sem simulação** (regra 11): sem pílula "Simulação", sem pessoas, postagens, mensagens,
  anúncios, desafios, atividades e pontos de exemplo, sem "Simular amanhã" e sem cenários.
  Conta nova nasce vazia. Eu → Geral → "Simulação" virou **Assinatura e sessão** (situação do
  plano, assinar, sair da conta).
- **O dia vira pelo relógio do aparelho** (fuso da pessoa), com a mesma régua da virada:
  corrente, congelamento perguntado na manhã seguinte, semana, mês, passe e recorrentes.
- **Simples grátis × Completo pago**: o Completo só liga com acesso confirmado no servidor
  (teste em dia, assinatura paga, fundador ou admin). Sem acesso, tocar em Completo leva para
  `/checkout`. O servidor também devolve o modo para Simples ao salvar. O Simples não exige
  assinatura (antes, o Ritmo bloqueava tudo quando o teste vencia).
- Cliente do Muse (`@hatch/space-sdk`) trocado por chamadas às rotas acima; limites de campo e
  faixa da área segura reescritos sem o SDK.
- CSS: o app novo usa só `src/seu-ritmo/theme.css`; as outras páginas continuam com `styles.css`.

## Para publicar

1. Nada de migração nova. As tabelas `app_states` e `sr_*`, e os índices, são criados sozinhos pelo `schema-sync.ts`
   (só `CREATE ... IF NOT EXISTS`). Nenhuma tabela existente é alterada.
2. O cache do app instalado no celular subiu para `ritmo-v14`: quem já tem o app recebe a versão nova.
3. Opcional: `ANTHROPIC_API_KEY` nas variáveis da Netlify liga o assistente e o plano da meta com IA.
4. Push na `main` → deploy automático.

## Conferência geral (24/12/2026)

Rodada num Postgres local, simulando a produção: primeiro a versão que está no ar (`main`, commit 3790116), com 40 contas
usando hábitos, tarefas, finanças, Feed e indicações; depois a versão nova por cima do mesmo banco.

- **Quem já está lá não perde nada.** A impressão digital (contagem + hash do conteúdo) de todas as tabelas antigas ficou
  idêntica antes e depois da atualização e depois do teste de carga. As 40 contas entram com a mesma senha e encontram
  os próprios hábitos, tarefas e finanças no app novo; o app antigo segue em `/app-antigo`.
- **Comissões, pagamentos, checkout, login e migrações: nenhum arquivo mudou.** O app novo mostra as regras reais do
  programa (25% no 1º nível, 5%, 3% e 2%, plano de R$ 39,90), lidas do mesmo `commission-plan.ts` do servidor, usa o mesmo
  link `/?ref=CÓDIGO` e manda para o painel de afiliados de sempre (indicações, comissões, chave Pix e saque).
- **Rotas:** as 50 rotas (11 páginas e 39 APIs) respondem sem erro 500, com e sem login. Sem login, nenhuma API privada
  devolve dado. Usuário comum não abre o admin. Operação sobre conteúdo de outra pessoa é ignorada.
- **Teste vencido:** abre o app novo no Simples grátis. O servidor não deixa forçar o Completo. O app antigo continua
  exigindo assinatura, como antes.
- **Celular:** o app (Hoje, Juntos, Praça, Ferramentas e Eu, no Simples e no Completo) e as 15 abas do admin foram
  conferidos a 360 px e 390 px de largura. Nada vaza para os lados e não há erro de JavaScript.
- **Carga:** 400 pessoas com o app aberto ao mesmo tempo, em ritmo normal de uso (uma ação a cada 8 a 20 s e sincronização
  a cada 30 s), num único processo de teste: resposta mediana de 14 a 49 ms, 95% abaixo de 0,9 s, nenhum erro em 6.377
  requisições. O pior caso (200 pessoas disparando sem pausa) também não teve nenhum erro; o gargalo ali foi o processo
  único do teste, não o banco. Na Netlify, cada requisição roda em paralelo.
- **Ajustes que saíram da conferência:**
  - A sincronização que não traz novidade responde só "nada mudou", com impressão digital, em vez de mandar tudo de novo.
  - As consultas da sincronização rodam em paralelo, e entraram 7 índices.
  - A comunidade em que a pessoa não está chega resumida: os tópicos mais novos e poucos comentários.
  - Mensagem para uma pessoa que não existe recusa com um aviso claro.
- O limite de vagas de cadastro (`max_accounts`, hoje 50) continua valendo. Novas contas só entram quando vocês abrirem
  vagas no admin.

## Ainda não é real (pendências do pacote, seção 1)

- **Conectores** Google Agenda, Google Sheets e Strava continuam como prévia rotulada do
  protótipo; a importação por arquivo (.ics/CSV) já é real.
- Comissão de afiliado na renovação (1.3), textos LGPD formais (1.4) e o banco no Lakebase:
  hoje o app grava no Postgres da Netlify, como o resto do Ritmo.
