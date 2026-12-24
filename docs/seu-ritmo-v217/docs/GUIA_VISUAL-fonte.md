# Seu Ritmo — guia visual (fonte editável)

Fonte do `docs/GUIA_VISUAL.pdf`. Atualizado em 21/12/2026 na
auditoria completa do prompt integral (Lakebase/Postgres
transacional, adaptador desativado, fluxos FL-001 a FL-032), usando somente capturas já existentes
(`docs/imagens/hoje-celular.png` e `docs/imagens/hoje-desktop.png`,
dados de simulação) e esquemas estáticos baseados nos componentes e
estilos do projeto. Nenhuma captura nova foi gerada abrindo o
aplicativo nesta revisão, e nenhuma conexão externa foi iniciada.

## Capa

- Título: Seu Ritmo — guia visual para o desenvolvedor.
- Versão: auditoria completa de 21/12/2026 (prompt integral).
- Aviso: protótipo/simulação no Muse; fonte futura no GitHub, dados
  futuros no Databricks, conexão preparada e desativada.

## Páginas do PDF

1. Capa e como ler (IDs `FL-001` em diante, de `docs/FLUXOS.md`).
2. Arquitetura de hoje (simulação) × arquitetura futura (API por
   módulo até o Lakebase/Postgres), diferenciando o caminho atual
   do caminho futuro, com o adaptador desativado no meio.
3. Mapa de módulos do cliente e do servidor.
4. Banco de dados: módulos do SQL, relacionamentos principais e
   regras que não podem mudar.
5. Fluxo central marcar → pontuar sem duplicar → fechar o dia e
   ação crítica de pagamento atravessando as tabelas, com as
   decisões que podem interrompê-la.
6. Tela Hoje no celular e no desktop (capturas existentes, dados de
   simulação), com legenda dos elementos e IDs de fluxo.
7. Guia de estilo extraído de `client/src/theme.css` e
   `client/src/areas/tema.ts`.
8. Pendências priorizadas e limites honestos da revisão estática,
   com a declaração de nenhum teste e nenhuma conexão.

## Guia de estilo (extraído do projeto)

Fonte: `client/src/theme.css` (variáveis semânticas e escala única de
fonte) e `client/src/areas/tema.ts` (paleta e escala de
ícone/círculo). Identidade: fundo quase preto azulado, verde
vivo/teal principal, amarelo/dourado secundário; modo claro com a
mesma identidade, escolha na Personalização, grátis nos dois modos.

| Papel | Escuro | Claro |
|---|---|---|
| Fundo `--bg` | `#050a0e` | `#eef6f1` |
| Superfície `--surface` | `#0a1511` | `#ffffff` |
| Superfície 2 `--surface-2` | `#14261d` | `#e2efe6` |
| Texto `--text` | `#f2f7f4` | `#10231a` |
| Apoio `--dim` | `#b7ccbe` | `#40584a` |
| Borda `--border` | `#2b4a39` | `#b9d2c2` |
| Destaque `--accent` | `#00dc82` | `#007a4d` |
| Verde `--green` | `#2fe08c` | `#007a4d` |
| Dourado `--gold` | `#ffc21c` | `#8a5a00` |
| Laranja `--orange` | `#ffa02e` | `#9a4a00` |
| Rosa `--pink` | `#ff7ab6` | `#b4236b` |
| Azul `--blue` | `#7fb8e8` | `#175f8a` |
| Roxo `--purple` | `#b388ff` | `#6542b8` |
| Ciano `--cyan` | `#5ec8d8` | `#0b6b7a` |
| Perigo `--danger` | `#ff9a8a` | `#b42318` |

- **Tipografia:** fonte do sistema (`system-ui`), escala única em
  degraus (`text-2xs` selo, `text-xs` legenda, `text-sm` apoio,
  `text-base` corpo e botões, `text-lg` título de seção, `text-xl`
  título de parte da aba, `text-2xl` título de aba, `text-3xl`/`4xl`
  número grande, `text-5xl` celebração). Nenhum tamanho avulso fora da
  escala; aparelho bem estreito desce a escala inteira um degrau;
  "Texto maior" sobe a escala inteira um degrau.
- **Componentes e estados:** botão principal verde degradê para teal
  com texto escuro; cartão com raio de 24px; menu de baixo reto em
  vidro degradê com "+" central dourado na mesma linha e aba ativa em
  verde sem levantar; área bloqueada no Simples visível, com cadeado
  e prévia interativa ao tocar; check de hábito/tarefa/Foco do dia no
  mesmo tamanho, à direita, com ícone do Foco mudando ao selecionar;
  lista simples (caixa, iconezinho, nome, tracinhos) como padrão das
  listas; alvo de toque mínimo de 44px e foco de teclado visível nos
  dois modos; modo minimalista como layout sobre a mesma informação
  (cor só em ícone/borda), nascendo desligado e escolhido depois,
  com "Quer menos distração?" em laranja no fim da Hoje.
- **Ícones:** lucide-react, escala única de ícone/círculo em
  `areas/tema.ts`. **Imagens:** fotos de postagem das pessoas
  fictícias em `client/src/assets/post-*.jpg` são simulação e saem no
  real; foto da pessoa vira arquivo próprio com chave na linha.
- **Restrições e ausentes:** nenhuma fonte externa é carregada;
  capturas de outras telas além da Hoje não entraram nesta leva
  porque esta revisão não abriu o aplicativo para gerar captura nova
  — o caminho detalhado de cada tela está em `FLUXOS.md` e
  `docs/FLUXOS.md`, com os IDs de fluxo.
