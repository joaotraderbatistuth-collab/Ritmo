# Seu Ritmo — arquitetura

Estado em 21/12/2026, auditoria completa do prompt integral. Revisão
estática do código. Nenhum teste foi realizado. Nenhuma conexão foi
iniciada. O acesso real ao Lakebase ficou reservado para uma etapa
futura.

## Hoje: simulação no Muse

```mermaid
flowchart LR
  subgraph Cliente["Cliente React + TypeScript"]
    App["App.tsx<br/>abertura + orquestração"]
    Areas["client/src/areas/<br/>157 arquivos por área/subárea"]
    App --> Areas
  end
  subgraph Servidor["Servidor — ações tipadas por área"]
    Sim["areas/simulacao.ts<br/>ler / salvar / reiniciar estado"]
    Metas["areas/metas.ts<br/>generateGoalPlan"]
    Assistente["areas/assistente.ts<br/>assistantChat"]
    Futura["areas/conexao-futura.ts<br/>contratos preparados, desativados"]
    Adaptador["areas/lakebase-adaptador.ts<br/>adaptador concreto, desativado"]
  end
  Estado[("Registro único versionado<br/>da simulação")]
  Areas -->|"api.ts tipado"| Sim
  Areas --> Metas
  Areas --> Assistente
  Sim --> Estado
  Futura -.->|"não é chamado hoje"| Sim
```

- **Cliente:** `App.tsx` só abre (lê o estado salvo, trata
  carregamento, erro e salvamento corrompido sem sobrescrever) e
  orquestra as áreas no componente `Sim`, porque uma ação de uma área
  alimenta outra (marcar hábito credita ponto, missão e corrente).
  Cada área mora no seu arquivo em `client/src/areas/`, com cabeçalho
  dizendo o que é dono, o que é simulação e em que tabela vira. Mapa
  completo em `client/src/areas/README.md`.
- **Regra de corte:** peça de tela recebe dados e callbacks por props;
  nenhuma área importa o App de volta; import entre áreas é de tipo,
  régua ou peça compartilhada; régua (quanto vale, degrau, marco)
  mora na área dona e quem grava é quem orquestra. No aplicativo
  real, isso vira serviço de eventos: a área emite o fato e
  recompensas, missões e corrente escutam, sem escrever na tabela da
  outra.
- **Servidor atual:** 5 ações tipadas separadas por área, montadas em
  `server/src/actions.ts`. Três são da simulação e somem no real
  (`getSimulationState`, `saveSimulationState` com conflito entre
  abas devolvido e nunca sobrescrito em silêncio,
  `resetSimulationState`); duas já são desenho de servidor de verdade
  (`generateGoalPlan` e `assistantChat`, com schema validado e só com
  os dados que o cliente manda).
- **Estado:** um registro único versionado (`SimState`, índice em
  `areas/estado.ts`), com campo novo opcional e padrão na leitura,
  para estado antigo sempre abrir. Foto de postagem mora reduzida
  dentro do estado no protótipo; no real vira arquivo próprio com
  chave na linha, nunca base64 em tabela.

## Amanhã: aplicativo real (GitHub + Databricks)

```mermaid
flowchart LR
  Cliente["Cliente<br/>telas e regras de apresentação"]
  API["API própria por módulo<br/>autenticação, autorização por dono,<br/>ponto/comissão/assinatura no servidor"]
  Banco[("Lakebase/Postgres transacional<br/>gravação direta linha por linha<br/>sem Delta, sem lote, sem camadas")]
  Arquivos[("Arquivos<br/>fotos com chave na linha")]
  Externos["Strava / Google / pagamento / push<br/>OAuth e webhook no servidor"]
  Cliente -->|"nunca direto no banco"| API
  API --> Banco
  API --> Arquivos
  API --> Externos
```

- **Limites:** o cliente nunca conecta direto no banco, nunca manda o
  identificador de outra pessoa sem conferência de dono e nunca
  calcula ponto, comissão ou assinatura no aparelho. Toda consulta
  filtra pelo usuário autenticado no servidor; tabela filha sem
  `user_id` só é lida juntando com a tabela dona.
- **Contratos existentes:** as 5 ações atuais (acima) e os contratos
  de integração em `client/src/areas/conexoes.ts` (banco, login,
  fotos, Strava, Google Agenda/Sheets, push, Foco total, pagamento,
  moderação, IA, afiliados), cada um com modo atual, contrato real,
  tabelas e cuidado de segurança.
- **Contratos e adaptador preparados:** interfaces de repositório
  por domínio e escolha de provedor em
  `server/src/areas/conexao-futura.ts` e adaptador concreto
  desativado em `server/src/areas/lakebase-adaptador.ts` (consultas
  parametrizadas, transação curta, pool configurável, driver
  carregado sob demanda), com ativação em
  `docs/CONEXAO_FUTURA.md`. O banco já está decidido (Lakebase/
  Postgres transacional, 21/12/2026); falta instalar o driver
  declarado no servidor real e ligar a API por módulo.
- **Contratos de API propostos:** método, rota, permissão,
  parâmetros, erros e tabelas de cada operação futura estão na
  matriz (`docs/MATRIZ.csv`), nas fichas passo a passo
  (`docs/FLUXOS.md`) e na tabela de operações críticas
  (`docs/BANCO.md`). Contratos existentes hoje são só as 5 ações
  da simulação/servidor; rota REST definitiva é desenho do
  desenvolvedor sobre esses contratos, sem mudar regra de negócio.
- **Dependências exclusivas do Muse e alternativa portátil:**

  | Hoje no Muse | Arquivo | No aplicativo real |
  |---|---|---|
  | Estado único salvo por ação | `server/src/areas/simulacao.ts`, `server/src/schema.ts` | Tabelas por área atrás de API própria |
  | Inferência do assistente e do plano de meta | `server/src/areas/assistente.ts`, `metas.ts` | Serviço de IA no servidor, com limite de custo por usuário |
  | Pessoas, exemplos, relógio e cenários da simulação | inventário em `areas/simulacao.ts` | Usuários reais, relógio no fuso da pessoa; cenários somem |
  | Conectar/assinar/notificar como prévia rotulada | telas do Eu e `areas/conexoes.ts` | OAuth, webhook de pagamento e push do servidor |
  | Importação por arquivo já real | `areas/conectores.ts` | Fica, e ganha OAuth com sincronização |

- **Hospedagem própria exigida no real:** API, banco, arquivos,
  fila de moderação, agendamento de push e cobrança do Foco do dia e
  do lembrete da Revisão, com deduplicação por tipo/dia/usuário e
  texto sem dado sensível na tela bloqueada.
- **Módulos grandes:** fatiados em 20/12/2026 à noite
  (`App.tsx` 7.835 → 834 linhas com módulos `app-*`,
  `ferramentas.tsx` 5.580 → 552, `hoje.tsx` 4.222 → 824, além de
  Comunidades, Painéis, Prévia, Desafios, Metas/Hábitos,
  Juntos/pessoas e lógica do assistente), com conteúdo idêntico,
  compilação limpa e revisão pós-corte; bateria completa fica
  para depois das próximas alterações do Maurício. O maior
  arquivo restante é `simulacao-estado.ts` (~1,6 mil linhas,
  leitura do estado salvo; o exemplo saiu para
  `simulacao-estado-padrao.ts` em 21/12/2026), simulação que sai
  na exportação.
