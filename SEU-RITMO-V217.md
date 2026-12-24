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

## Parte social de verdade (segunda leva)

Juntos, Praça, Marketplace, mensagens privadas, desafios e jogos agora ligam **pessoas reais**:

| O quê | Como funciona |
|---|---|
| Conexões | "Adicionar pessoas" procura pelo nome quem já tem conta e manda o pedido; a outra pessoa aceita no Juntos. "Convidar" compartilha o link de cadastro com o código de indicação. |
| Vitórias, parabéns, comentários | A vitória compartilhada vai para as conexões; parabéns (um por pessoa), comentários, elogios e depoimentos chegam para quem recebeu. |
| Praça | Comunidades, membros, tópicos, comentários, curtidas e enquete são de todo mundo. |
| Marketplace | Anúncios reais; "Tenho interesse" manda mensagem privada automática para quem anunciou. |
| Mensagens privadas | Entre pessoas reais, com lido/não lido e aviso no celular. |
| Desafios entre amigos | Quem cria convida as conexões; cada pessoa grava só o próprio progresso, medido no próprio aparelho. |
| Jogos (quiz e Verdadeiro ou Mito) | O amigo recebe as mesmas perguntas/cartas; os pontos do resultado entram quando os dois jogam. Nada de placar inventado. |
| Bloquear e denunciar | O bloqueio vale para os dois lados: a pessoa some de tudo e não manda mensagem. A denúncia vai para a fila de moderação do painel. |

Como funciona por dentro: as telas do protótipo não mudaram. `src/seu-ritmo/areas/social-ponte.ts` compara o estado
com o que o servidor já sabe e manda operações curtas para `/api/seu-ritmo-social`
(`src/lib/seu-ritmo-social-db.ts`), que confere o dono de tudo pelo login, grava linha por linha
(`ON CONFLICT` contra duplicação) e devolve a visão social da pessoa. Tabelas `sr_*` em
`src/lib/social-schema.ts`, criadas sozinhas pelo `schema-sync`. Sincroniza ao abrir, logo depois de cada ação,
a cada 25 s com o app aberto e ao voltar para ele.

A virada do dia não inventa mais nada sobre os outros: ninguém ganha ponto, aceita conexão ou avança em desafio sozinho.

## Painel administrativo

- Nova aba **Seu Ritmo**: contas no app novo, quantas no Simples e no Completo, quem usou nos últimos 7 dias,
  conexões, vitórias, comunidades, anúncios, mensagens e denúncias abertas, além das listas de comunidades e anúncios com o botão **Remover**.
- **Moderação**: fila de denúncias do Seu Ritmo, com o conteúdo denunciado à vista e as ações remover/restaurar conteúdo,
  silenciar/liberar autor (o silenciado não publica nem manda mensagem), "Marcar em análise" e "Resolver".
  Quem denunciou vê o andamento no app. O Feed antigo continua logo abaixo.
- **Números**: a atividade e o uso por recurso agora contam o app novo (Seu Ritmo, Juntos, Praça, Mensagens, Marketplace).
- No app, admins veem o atalho **Painel administrativo** em Eu → Geral → Assinatura e sessão.

## Ainda não é real (pendências do pacote, seção 1)

- **Conectores** Google Agenda, Google Sheets e Strava continuam como prévia rotulada do
  protótipo; a importação por arquivo (.ics/CSV) já é real.
- Comissão de afiliado na renovação (1.3), textos LGPD formais (1.4) e o banco no Lakebase:
  hoje o app grava no Postgres da Netlify, como o resto do Ritmo.
