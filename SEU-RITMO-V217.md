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

1. Nada de migração nova: a tabela `app_states` é criada sozinha por `schema-sync.ts`.
2. Opcional: `ANTHROPIC_API_KEY` nas variáveis da Netlify liga o assistente e o plano da meta
   com IA. Sem ela, o plano sai por regra fixa e o assistente responde com os dados do aparelho.
3. Push na `main` → deploy automático.

## Ainda não é real (pendências do pacote, seção 1)

- **Parte social** (Juntos, Praça, Comunidades, Marketplace, mensagens, desafios entre amigos):
  as telas estão lá, mas ainda gravam só no estado de cada pessoa. Ligar pessoas de verdade
  exige rotas e tabelas por área, com moderação (pendência 1.5).
- **Conectores** Google Agenda, Google Sheets e Strava continuam como prévia rotulada do
  protótipo; a importação por arquivo (.ics/CSV) já é real.
- Comissão de afiliado na renovação (1.3), textos LGPD formais (1.4) e o banco no Lakebase:
  hoje o app grava no Postgres da Netlify, como o resto do Ritmo.
