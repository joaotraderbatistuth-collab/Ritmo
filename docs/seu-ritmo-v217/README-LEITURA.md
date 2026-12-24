# Seu Ritmo — comece por aqui (atualizado em 21/12/2026, auditoria completa do Lakebase)

Pacotes de exportação para o amigo/sócio. Nada foi enviado a ninguém;
o envio é decisão do Maurício.

São quatro pacotes com o mesmo conteúdo: **SQL** (só o banco),
**TypeScript** (só o código), **documentos/visual** (documentos e PDF) e
o **completo**, com os três juntos, cada um na sua pasta separada dentro
do zip (`01-SQL-banco-de-dados/`, `02-TypeScript-codigo/` e
`03-documentos-visual/`). Quem mandar os três separados não precisa do
completo. Cada pacote traz o próprio `MANIFESTO-SHA256.txt`.

## Ordem de leitura
1. `INSTALACAO.md` — o que tem nos pacotes e como conferir.
2. `PENDENCIAS-PARA-O-DEV.md` — pendências e pedidos de orientação ao desenvolvedor, para responder item a item (login, pagamento, comissão na renovação, LGPD, administração, saída do Muse, Lakebase).
3. `03-documentos-visual/ENTREGA-AO-SOCIO.md` — o que aproveitar, o que refazer, regras que não mudam.
4. `03-documentos-visual/O-QUE-NAO-PODE-MUDAR.md` — as decisões do Maurício que são regra do produto, num documento só; divergiu sem decisão registrada, é bug.
5. `03-documentos-visual/MAPA-DE-MODULOS.md` — contrato de cada arquivo: para que serve, o que recebe, o que devolve e com quem conversa.
6. `03-documentos-visual/FLUXOS.md` — caminho completo de cada ação (Simples/Completo, Foco do dia, prévia interativa das bloqueadas, demonstração).
7. `03-documentos-visual/Seu-Ritmo-visual.pdf` — telas reais atuais.
8. `01-SQL-banco-de-dados/banco-de-dados/` — SQL único e por módulos por área + `BANCO-DE-DADOS.md`.
9. `03-documentos-visual/GLOSSARIO.md` — tela × código × tabela.
10. `03-documentos-visual/docs/AUDITORIA.md` — auditoria estática do prompt menor, ponto a ponto (achado, problema, possibilidades, recomendação e corrigido), com `ALTERACOES.md`, `MATRIZ.csv`, `FLUXOS.md` com IDs, `ARQUITETURA.md`, `BANCO.md` e `CONEXAO_FUTURA.md` na mesma pasta. `RELATORIO-TESTES-AUDITORIA.md` é o registro histórico das levas com teste; nesta leva nenhum teste foi realizado e nenhuma conexão externa foi iniciada.
11. `02-TypeScript-codigo/` — `README.md` do projeto e o código-fonte separado por áreas; mapa em `client/src/areas/README.md`, modelo de dados em `client/src/areas/modelo-dados.ts`, pontos de conexão em `client/src/areas/conexoes.ts`, simulação isolada em `client/src/areas/simulacao.ts` (fora do aplicativo real).

## Hospedagem decidida
- **GitHub**: código-fonte.
- **Lakebase** (o Postgres dentro do Databricks, camada transacional): banco de dados/informações do aplicativo, decisão fechada em 21/12/2026. O SQL entregue já está em PostgreSQL: tabelas como abas de planilha, gravação direta linha por linha, transações ACID, chaves e unicidades impostas pelo banco, `ON CONFLICT` contra duplicação simultânea e índices nos filtros principais.
- **Não é Delta, não é lote, não é camadas/pipeline.** Delta é análise em lote (big data); se um dia forem precisos relatórios pesados, sincroniza-se o Lakebase para Delta depois, sem mexer no aplicativo.
- A linguagem do banco é **SQL** PostgreSQL, não CQL — CQL é do Cassandra, não é tradução do SQL para português.
- A conexão continua preparada e desativada nesta simulação; nenhum teste real em banco foi feito. Ativação em `docs/CONEXAO_FUTURA.md`.

## Regras que não mudam
A lista completa, num documento só, está em
`O-QUE-NAO-PODE-MUDAR.md` (item 4 aprovado em 20/12/2026, noite);
o contrato de cada arquivo está em `MAPA-DE-MODULOS.md` (item 1 da
mesma aprovação). Resumo:
Perfil público nunca expõe finanças, metas nem hábitos. Simples grátis
× Completo pago em escala, alternar nunca apaga progresso. Área paga
aparece bloqueada no Simples e tocar abre prévia interativa, sem liberar uso.

**O modo "Simulação" é só do protótipo, rodando aqui no Muse:** a
pílula "Simulação" no cartão da chama, na Hoje (`settings.liveSimulation`),
que ao clicar liga/desliga as respostas das pessoas fictícias, não vai
existir no aplicativo real e não deve ser refletida nem recriada a partir
do arquivo de exportação — nem o botão, nem o modo, nem o campo
`liveSimulation`, nem respostas automáticas. Comunidades, Marketplace,
mensagens privadas e Juntos são interação entre pessoas reais no
aplicativo real. (Esclarecimento do Maurício, 20/12/2026.)
