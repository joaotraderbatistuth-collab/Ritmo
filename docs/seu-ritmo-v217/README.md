# Seu Ritmo — simulação e preparação para o aplicativo real

Protótipo interativo do Seu Ritmo (rastreador de hábitos com rede
social de incentivo, gamificação de jornada longa e modos Simples
grátis × Completo pago em escala), feito no Muse para aprovar
fluxo e telas com o sócio. **Não é o aplicativo real**: pessoas,
exemplos, relógio e cenários são simulação e saem na exportação.

Decisão técnica fechada em 21/12/2026: código-fonte futuro no
**GitHub**, dados no **Databricks Lakebase** — o Postgres dentro do
Databricks, na camada transacional. Não é Delta: Delta é análise em
lote/big data e fica, se um dia for preciso, como sincronização para
relatórios pesados, fora do aplicativo. Nada de código em lote nem
em camadas/pipeline: cada ação da pessoa grava direto na tabela,
linha por linha, numa operação atômica e rápida, com índices nas
colunas e filtros principais.

## Arquitetura

- **Hoje (simulação):** cliente React + TypeScript
  (`client/src/App.tsx` abrindo e orquestrando, 157 arquivos de
  áreas em `client/src/areas/`), servidor com 5 ações tipadas por
  área (`server/src/areas/`) e um registro único versionado de
  estado. Mapa de módulos em `client/src/areas/README.md` e
  `MAPA-DE-MODULOS.md`.
- **Amanhã (aplicativo real):** interface → backend TypeScript com
  autenticação, autorização por dono e regras de negócio → tabelas
  do Lakebase → resposta à interface. O navegador nunca recebe
  credencial do banco nem executa SQL. Adaptador concreto preparado
  e desativado em `server/src/areas/lakebase-adaptador.ts`, atrás
  dos contratos de `server/src/areas/conexao-futura.ts`; ativação em
  `docs/CONEXAO_FUTURA.md`.

## Pré-requisitos e versões declaradas

React 19.2.5, TanStack Query 5.100.10, Drizzle ORM 0.45.2, Zod
4.4.3, Recharts 2.15.3, lucide-react, Tailwind CSS 4.1.13,
TypeScript 5.6.3 (strict, `noUncheckedIndexedAccess`,
`verbatimModuleSyntax`) e Bun 1.3.10, conforme `package.json`.
Dependência futura declarada e **não instalada** nesta etapa:
driver Postgres `pg` (node-postgres), para o servidor real, com
registro no lockfile de lá.

## Estrutura de pastas

| Pasta/arquivo | O que é |
|---|---|
| `client/src/` | Interface: `App.tsx`, áreas por módulo, tema e estilos |
| `server/src/` | Ações do servidor por área, contratos e adaptador desativado |
| `banco-de-dados/` | SQL PostgreSQL do Lakebase: arquivo único e módulos 01–13 |
| `docs/` | Auditoria, alterações, matriz, fluxos, arquitetura, banco, conexão futura e guia visual |
| `tests/` | Testes de regra existentes, preservados |
| `scripts/gerar-pacote.ts` | Receita dos pacotes de exportação |
| `.env.example` | Configuração de exemplo sem segredo; padrão é simulação |
| `FLUXOS.md`, `GLOSSARIO.md`, `ENTREGA-AO-SOCIO.md`, `O-QUE-NAO-PODE-MUDAR.md`, `REGISTRO-de-alteracoes.md` | Documentos vivos do projeto |
| `PENDENCIAS-PARA-O-DEV.md` | Pendências e pedidos de orientação ao desenvolvedor; vai junto dos pacotes de exportação |

Nos pacotes de exportação gerados por `scripts/gerar-pacote.ts`,
este README vai dentro do pacote de código
(`02-TypeScript-codigo/README.md`), a
`PENDENCIAS-PARA-O-DEV.md` vai na raiz do pacote completo, no
pacote de documentos e solta ao lado dos ZIPs, e a pasta `docs/`
vai no pacote de documentos (`03-documentos-visual/docs/`). O
gerador para sem gerar pacote se entrar segredo (nome de arquivo
ou conteúdo) ou se sumir o aviso do modo "Simulação" dos
documentos de exportação.

**Modo "Simulação" — só do protótipo, aqui no Muse:** a pílula
"Simulação" no cartão da chama, na Hoje
(`settings.liveSimulation`), que ao clicar liga/desliga as
respostas das pessoas fictícias, não vai existir no aplicativo
real e não deve ser refletida nem recriada a partir do arquivo
de exportação. Comunidades, Marketplace, mensagens privadas e
Juntos são interação entre pessoas reais no aplicativo real.

## Modo simulado

O padrão é explícito e sem credencial: `DATA_PROVIDER=mock` e
`DATABRICKS_ENABLED=false` (ver `.env.example`). Nesse modo nenhum
cliente de banco é criado, nenhum driver é carregado e nenhuma rede
é usada para dados. Configuração contraditória ou incompleta para
com erro claro e nunca cai em silêncio para dado simulado fingindo
ser banco.

## Futura integração com o Lakebase

Passo a passo, variáveis, arquivos e pendências em
`docs/CONEXAO_FUTURA.md`. Resumo: instalar o driver declarado no
servidor real, preencher as variáveis `LAKEBASE_*` no ambiente do
servidor (nunca no cliente), rodar o SQL na ordem dos módulos e
trocar o estado único pelas tabelas por área, domínio a domínio.

## Documentação da auditoria

- `docs/AUDITORIA.md` — parecer, achados priorizados e cobertura.
- `docs/ALTERACOES.md` — o que mudou, motivo e como desfazer.
- `docs/MATRIZ.csv` — uma linha por ação relevante, com IDs `FL-`.
- `docs/FLUXOS.md` — mapa, diagramas e fichas por fluxo.
- `docs/ARQUITETURA.md`, `docs/BANCO.md`, `docs/CONEXAO_FUTURA.md`.
- `docs/GUIA_VISUAL.pdf` e fonte editável `docs/GUIA_VISUAL-fonte.md`.

Revisão estática do código. Nenhum teste foi realizado. Nenhuma
conexão foi iniciada. O acesso real ao Lakebase ficou reservado
para uma etapa futura.
