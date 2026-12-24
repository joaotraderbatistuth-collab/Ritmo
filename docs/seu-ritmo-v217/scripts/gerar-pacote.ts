/* Pacote de exportação para o sócio — script único versionado
   (auditoria aprovada, 20/12/2026; pacotes separados pedidos
   pelo Maurício na noite de 20/12/2026). Antes o pacote era
   montado na mão a cada auditoria e defasava entre levas;
   agora é um comando só, sempre com a mesma receita:

     bun scripts/gerar-pacote.ts --saida <pasta> --pdf <visual.pdf>

   Gera em <pasta> quatro pacotes com o mesmo conteúdo:
   - Seu-Ritmo-pacote-SQL.zip — só o banco de dados (SQL único
     e por módulos por área + BANCO-DE-DADOS.md);
   - Seu-Ritmo-pacote-TypeScript.zip — só o código-fonte
     separado por áreas, servidor, migrações, testes e este
     script;
   - Seu-Ritmo-pacote-documentos-visual.zip — documentos,
     prompt/mensagem de envio e o PDF visual;
   - Seu-Ritmo-pacote-completo.zip — os três juntos, cada um
     na sua pasta separada dentro do zip
     (01-SQL-banco-de-dados/, 02-TypeScript-codigo/,
     03-documentos-visual/), mais README-LEITURA.md,
     PENDENCIAS-PARA-O-DEV.md, INSTALACAO.md e o manifesto na
     raiz. O README.md da raiz do projeto vai dentro do pacote
     de código (02-TypeScript-codigo/README.md), que é onde o
     desenvolvedor abre primeiro.
   Cada pacote leva o próprio MANIFESTO-SHA256.txt. Soltos na
   saída, para conferir sem abrir zip: o PDF visual, o
   manifesto do completo, a ENTREGA-AO-SOCIO.md e a
   PENDENCIAS-PARA-O-DEV.md (lista de pendências e pedidos de
   orientação ao desenvolvedor, 21/12/2026).
   Nada é enviado a ninguém: o envio é decisão do Maurício.

   Receita fixa (lista branca). Fora sempre: banco da
   simulação (app.db), dependências (node_modules), builds
   (.space-build*, client/dist*), capturas de auditoria
   (audits/), qualquer dado pessoal e qualquer segredo: nome
   de arquivo de segredo (.env que não seja o .env.example,
   chave, credencial) ou conteúdo com cara de segredo (chave
   privada, token conhecido) para o pacote inteiro, sem gerar
   zip nenhum (trava contra segredo, 21/12/2026). O modo "Simulação"
   (pílula no cartão da chama, na Hoje; settings.liveSimulation)
   só existe rodando no protótipo, aqui no Muse: não vai
   existir no aplicativo real e não deve ser refletida nem
   recriada a partir do arquivo de exportação — o script
   confere que esse aviso está nos documentos de exportação
   e para, sem gerar pacote, se ele sumir de algum. O PDF
   visual vem de fora (--pdf) porque as capturas nascem da
   auditoria na
   tela; sem --pdf o script para e diz o que falta, em vez de
   empacotar captura velha fingindo ser atual. */
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve } from "node:path";
import { deflateRawSync } from "node:zlib";

const raiz = resolve(import.meta.dir, "..");

function arg(nome: string): string | null {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
}

const saidaArg = arg("--saida");
const pdfArg = arg("--pdf");
if (!saidaArg || !pdfArg) {
  console.error(
    "Uso: bun scripts/gerar-pacote.ts --saida <pasta> --pdf <Seu-Ritmo-visual.pdf>",
  );
  process.exit(1);
}
const saida = resolve(saidaArg);
const pdf = resolve(pdfArg);
if (!existsSync(pdf)) {
  console.error(`PDF visual não encontrado: ${pdf}`);
  process.exit(1);
}

/* trava do modo "Simulação" (esclarecimento do Maurício,
   20/12/2026): a pílula que liga/desliga as respostas das
   pessoas fictícias só existe rodando no protótipo, aqui no
   Muse; não vai existir no aplicativo real e não deve ser
   refletida nem recriada a partir do arquivo de exportação.
   Se o aviso sumir de qualquer documento de exportação, o
   pacote não sai — para ninguém programar a função achando
   que ela é do produto. */
const AVISO_MODO_SIMULACAO =
  "não deve ser refletida nem recriada a partir do arquivo de exportação";
const DOCUMENTOS_COM_AVISO = [
  "README.md",
  "PENDENCIAS-PARA-O-DEV.md",
  "ENTREGA-AO-SOCIO.md",
  "MAPA-DE-MODULOS.md",
  "O-QUE-NAO-PODE-MUDAR.md",
  "FLUXOS.md",
  "README-LEITURA.md",
  "PROMPT-para-enviar-junto.md",
  "MENSAGEM-para-enviar.md",
  "client/src/areas/simulacao.ts",
  "client/src/areas/README.md",
];
const semAviso = DOCUMENTOS_COM_AVISO.filter((nome) => {
  const caminho = join(raiz, nome);
  if (!existsSync(caminho)) return true;
  const texto = readFileSync(caminho, "utf8").replace(/\s+/g, " ");
  return !texto.includes(AVISO_MODO_SIMULACAO);
});
if (semAviso.length > 0) {
  console.error(
    `Aviso do modo "Simulação" ausente em: ${semAviso.join(", ")}. ` +
      `Pacote não gerado: a função só roda no protótipo, aqui no Muse, ` +
      `e ${AVISO_MODO_SIMULACAO}.`,
  );
  process.exit(1);
}

/* listas brancas: o que o sócio recebe, por pacote */
const CODIGO: string[] = [
  "README.md",
  ".env.example",
  ".gitignore",
  "client/src",
  "client/index.html",
  "client/build.mjs",
  "client/tsconfig.json",
  "server/src",
  "server/tsconfig.json",
  "drizzle",
  "tests",
  "scripts",
  "AGENTS.md",
  "bun.lock",
  "bunfig.toml",
  "icon.webp",
  "package.json",
  "space.json",
  "tsconfig.base.json",
];
const DOCUMENTOS = [
  "docs",
  "README-LEITURA.md",
  "PENDENCIAS-PARA-O-DEV.md",
  "ENTREGA-AO-SOCIO.md",
  "MAPA-DE-MODULOS.md",
  "O-QUE-NAO-PODE-MUDAR.md",
  "FLUXOS.md",
  "GLOSSARIO.md",
  "RELATORIO-TESTES-AUDITORIA.md",
  "DATA-PLAN.md",
  "PROMPT-para-enviar-junto.md",
  "MENSAGEM-para-enviar.md",
  "REGISTRO-de-alteracoes.md",
];
const BANCO = ["banco-de-dados"];
/* nunca entra, mesmo se um dia cair dentro da lista branca:
   dado da simulação, build, captura e segredo pelo nome do
   arquivo (.env.example é o único .env permitido: é exemplo
   sem segredo nenhum, conferido na trava de conteúdo abaixo) */
const PROIBIDO = [
  /(^|\/)node_modules(\/|$)/,
  /(^|\/)app\.db/,
  /(^|\/)audits(\/|$)/,
  /(^|\/)\.space-build/,
  /(^|\/)\.harness(\/|$)/,
  /(^|\/)dist(-cvm)?(\/|$)/,
  /(^|\/)\.env(\..+)?$/,
  /\.(pem|key|p12|pfx)$/,
  /(^|\/)(credentials?|secrets?|id_rsa|id_ed25519)(\.|_|-|$)/,
];
const PERMITIDO_MESMO_PROIBIDO = /(^|\/)\.env\.example$/;
/* trava contra segredo pelo conteúdo: chave privada ou token
   conhecido em arquivo de texto para o pacote inteiro. Os
   padrões são escritos de um jeito que este próprio script,
   que vai dentro do pacote, não dispara a trava em si mesmo */
const SEGREDO_NO_CONTEUDO = [
  /BEGIN [A-Z ]*PRIVATE KEY/,
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /sk-[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
];
const BINARIO = /\.(jpg|jpeg|png|webp|gif|pdf|zip)$/i;

function listar(arquivo: string, acc: string[] = []): string[] {
  const st = statSync(arquivo);
  if (st.isDirectory()) {
    for (const nome of readdirSync(arquivo).sort()) {
      listar(join(arquivo, nome), acc);
    }
  } else {
    acc.push(arquivo);
  }
  return acc;
}

const hoje = new Date().toLocaleDateString("pt-BR", {
  timeZone: "America/Sao_Paulo",
});

/* contagem de testes declarada no INSTALACAO: lê o relatório,
   para o pacote nunca afirmar número que não foi conferido */
const relatorio = readFileSync(join(raiz, "RELATORIO-TESTES-AUDITORIA.md"), "utf8");
const testes =
  [...relatorio.matchAll(/(\d+)\s+testes verdes/g)].at(-1)?.[1] ?? null;

const instalacao = `# Seu Ritmo — instalação e entrega (${hoje})

Pacotes gerados pelo script único versionado
(\`02-TypeScript-codigo/scripts/gerar-pacote.ts\`), sempre com
a mesma receita. Nada foi enviado a ninguém: o envio é
decisão do Maurício.

## Os quatro pacotes (mesmo conteúdo)

- \`Seu-Ritmo-pacote-SQL.zip\` — só o banco de dados.
- \`Seu-Ritmo-pacote-TypeScript.zip\` — só o código-fonte.
- \`Seu-Ritmo-pacote-documentos-visual.zip\` — documentos,
  prompt/mensagem de envio e PDF visual.
- \`Seu-Ritmo-pacote-completo.zip\` — os três juntos, cada um
  na sua pasta separada dentro do zip:
  \`01-SQL-banco-de-dados/\`, \`02-TypeScript-codigo/\` e
  \`03-documentos-visual/\`, mais \`README-LEITURA.md\`,
  \`PENDENCIAS-PARA-O-DEV.md\` (pendências e pedidos de
  orientação ao desenvolvedor: responder item a item), este
  \`INSTALACAO.md\` e o \`MANIFESTO-SHA256.txt\` na raiz.
  Quem mandar os três separados não precisa do completo.

## Conteúdo de cada pasta

- \`01-SQL-banco-de-dados/banco-de-dados/\` — SQL único
  (\`seu-ritmo-banco-de-dados.sql\`) e o mesmo SQL separado
  por módulos por área (01 a 13, o último com os padrões
  transacionais) + \`BANCO-DE-DADOS.md\`.
  Rode um ou outro, nunca os dois. Fonte no GitHub, dados no
  Lakebase (o Postgres dentro do Databricks, camada
  transacional — decisão de 21/12/2026); é SQL PostgreSQL, não
  CQL (CQL é do Cassandra). Nada de Delta, lote ou camadas no
  aplicativo: gravação direta nas tabelas, linha por linha.
- \`02-TypeScript-codigo/\` — \`README.md\` do projeto (comece
  por ele) e o código-fonte atual, separado por
  áreas em \`client/src/areas/\` (mapa em
  \`client/src/areas/README.md\`), servidor em
  \`server/src/areas/\` (inclusive os contratos de conexão futura
  preparados e desativados), migrações em \`drizzle/\`, testes
  preservados em \`tests/\`, \`.env.example\` seguro, \`.gitignore\`
  e o script que gera estes pacotes em \`scripts/\`.
- \`03-documentos-visual/\` — \`PENDENCIAS-PARA-O-DEV.md\`
  (decisões e orientações pedidas ao desenvolvedor, com o
  defeito conhecido da comissão de afiliado na renovação),
  \`ENTREGA-AO-SOCIO.md\` (o que
  aproveitar e o que refazer), \`O-QUE-NAO-PODE-MUDAR.md\`
  (decisões do Maurício que são regra do produto, num documento
  só), \`MAPA-DE-MODULOS.md\` (contrato de cada arquivo: para que
  serve, o que recebe, o que devolve e com quem conversa),
  \`FLUXOS.md\` (caminho completo de cada ação),
  \`GLOSSARIO.md\` (tela × código × tabela),
  \`RELATORIO-TESTES-AUDITORIA.md\` (registro histórico das
  levas com teste${testes ? `; última contagem registrada: ${testes} testes verdes` : ""}),
  \`docs/\` (auditoria estática do prompt menor: AUDITORIA,
  ALTERACOES, MATRIZ, FLUXOS com IDs, ARQUITETURA, BANCO,
  CONEXAO_FUTURA e fonte do guia visual),
  \`DATA-PLAN.md\`, \`REGISTRO-de-alteracoes.md\`,
  \`PROMPT-para-enviar-junto.md\`, \`MENSAGEM-para-enviar.md\` e
  \`Seu-Ritmo-visual.pdf\` (capturas reais atuais).
- \`MANIFESTO-SHA256.txt\` — integridade de cada arquivo de
  cada pacote (confira com
  \`sha256sum -c Seu-Ritmo/MANIFESTO-SHA256.txt\` na pasta onde
  descompactou o completo; os separados trazem o próprio).

Fora dos pacotes: capturas de auditoria, banco da simulação,
dependências instaladas, builds e dados pessoais.

**Modo "Simulação" — só do protótipo, aqui no Muse:** a
pílula "Simulação" no cartão da chama, na Hoje
(\`settings.liveSimulation\`), que ao clicar liga/desliga as
respostas das pessoas fictícias, só existe rodando no
protótipo. Essa função **não vai existir no aplicativo real**
e não deve ser refletida nem recriada a partir do arquivo de
exportação — nem o botão, nem o modo, nem o campo
\`liveSimulation\`, nem respostas automáticas. Comunidades,
Marketplace, mensagens privadas e Juntos são interação entre
pessoas reais no aplicativo real.

## Conferir o protótipo

Pré-requisito: Bun. Dentro de \`02-TypeScript-codigo/\`,
instale as dependências declaradas no \`package.json\`, rode a
checagem de tipos do cliente e do servidor e a suíte de
testes (\`bun test\`). O protótipo roda no ambiente Muse; as
ações do servidor (\`getSimulationState\`,
\`saveSimulationState\`, \`resetSimulationState\`,
\`generateGoalPlan\`, \`assistantChat\`) são o contrato que vira
endpoint por módulo no real.

## Gerar os pacotes de novo

\`bun scripts/gerar-pacote.ts --saida <pasta> --pdf <visual.pdf>\`
— o PDF visual vem das capturas atuais da auditoria; o resto
é receita fixa do script.

## Virar aplicativo real

Seguir \`03-documentos-visual/ENTREGA-AO-SOCIO.md\`,
\`03-documentos-visual/O-QUE-NAO-PODE-MUDAR.md\` (regra do produto:
divergiu sem decisão registrada, é bug),
\`03-documentos-visual/MAPA-DE-MODULOS.md\` (contrato de cada
arquivo) e o desenho
de banco em \`client/src/areas/modelo-dados.ts\`; pontos de
conexão (login, banco, fotos, Strava/Google, notificação do
aparelho com o aplicativo fechado, Foco total com Não
Perturbe, pagamento, moderação, IA, afiliados) em
\`client/src/areas/conexoes.ts\`; peças de simulação que saem
inteiras em \`client/src/areas/simulacao.ts\`.
`;

/* monta a árvore do completo numa pasta temporária da saída:
   três pastas separadas (SQL, TypeScript, documentos/visual)
   e, na raiz, README-LEITURA e INSTALACAO */
const trabalho = join(saida, ".pacote-trabalho");
const arvore = join(trabalho, "Seu-Ritmo");
const pastaBanco = join(arvore, "01-SQL-banco-de-dados");
const pastaCodigo = join(arvore, "02-TypeScript-codigo");
const pastaDocumentos = join(arvore, "03-documentos-visual");
rmSync(trabalho, { recursive: true, force: true });
mkdirSync(pastaBanco, { recursive: true });
mkdirSync(pastaCodigo, { recursive: true });
mkdirSync(pastaDocumentos, { recursive: true });

function copiarPara(itens: string[], destino: string) {
  for (const item of itens) {
    const origem = join(raiz, item);
    if (!existsSync(origem)) {
      console.error(`Item da receita não existe: ${item}`);
      process.exit(1);
    }
    cpSync(origem, join(destino, item), { recursive: true });
  }
}
copiarPara(BANCO, pastaBanco);
copiarPara(CODIGO, pastaCodigo);
copiarPara(DOCUMENTOS, pastaDocumentos);
cpSync(pdf, join(pastaDocumentos, "Seu-Ritmo-visual.pdf"));
cpSync(join(raiz, "README-LEITURA.md"), join(arvore, "README-LEITURA.md"));
cpSync(
  join(raiz, "PENDENCIAS-PARA-O-DEV.md"),
  join(arvore, "PENDENCIAS-PARA-O-DEV.md"),
);
writeFileSync(join(arvore, "INSTALACAO.md"), instalacao);

/* trava: nada proibido pode ter entrado, nem segredo pelo
   nome do arquivo nem pelo conteúdo */
const arquivos = listar(arvore)
  .map((f) => relative(trabalho, f))
  .sort();
const vazados = arquivos.filter(
  (f) =>
    !PERMITIDO_MESMO_PROIBIDO.test(f) &&
    PROIBIDO.some((re) => re.test(f)),
);
if (vazados.length > 0) {
  console.error(`Arquivos proibidos no pacote: ${vazados.join(", ")}`);
  process.exit(1);
}
const comSegredo = arquivos.filter((f) => {
  if (BINARIO.test(f)) return false;
  const texto = readFileSync(join(trabalho, f), "utf8");
  return SEGREDO_NO_CONTEUDO.some((re) => re.test(texto));
});
if (comSegredo.length > 0) {
  console.error(
    `Conteúdo com cara de segredo no pacote: ${comSegredo.join(", ")}. ` +
      `Pacote não gerado: tire o segredo da origem e gere de novo.`,
  );
  process.exit(1);
}

/* manifesto: sha256 de tudo, menos ele mesmo */
function manifestoDe(nomes: string[], ler: (nome: string) => Buffer): string {
  return (
    nomes
      .map((nome) => {
        const hash = createHash("sha256").update(ler(nome)).digest("hex");
        return `${hash}  ${nome}`;
      })
      .join("\n") + "\n"
  );
}
const manifesto = manifestoDe(arquivos, (nome) =>
  readFileSync(join(trabalho, nome)),
);
writeFileSync(join(arvore, "MANIFESTO-SHA256.txt"), manifesto);

/* zip próprio (deflate), sem depender de ferramenta externa;
   ordem e data fixas por arquivo para o pacote ser conferível */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zipar(entradas: { nome: string; dados: Buffer }[]): Buffer {
  const partes: Buffer[] = [];
  const central: Buffer[] = [];
  let deslocamento = 0;
  for (const { nome, dados } of entradas) {
    const nomeBuf = Buffer.from(nome, "utf8");
    const comprimido = deflateRawSync(dados, { level: 9 });
    const crc = crc32(dados);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); /* nomes em UTF-8 */
    local.writeUInt16LE(8, 8); /* deflate */
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12); /* 1980-01-01: data fixa */
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comprimido.length, 18);
    local.writeUInt32LE(dados.length, 22);
    local.writeUInt16LE(nomeBuf.length, 26);
    partes.push(local, nomeBuf, comprimido);
    const cab = Buffer.alloc(46);
    cab.writeUInt32LE(0x02014b50, 0);
    cab.writeUInt16LE(20, 4);
    cab.writeUInt16LE(20, 6);
    cab.writeUInt16LE(0x0800, 8);
    cab.writeUInt16LE(8, 10);
    cab.writeUInt16LE(0, 12);
    cab.writeUInt16LE(0x21, 14);
    cab.writeUInt32LE(crc, 16);
    cab.writeUInt32LE(comprimido.length, 20);
    cab.writeUInt32LE(dados.length, 24);
    cab.writeUInt16LE(nomeBuf.length, 28);
    cab.writeUInt32LE(deslocamento, 42);
    central.push(cab, nomeBuf);
    deslocamento += local.length + nomeBuf.length + comprimido.length;
  }
  const fim = Buffer.alloc(22);
  const centralBuf = Buffer.concat(central);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(entradas.length, 8);
  fim.writeUInt16LE(entradas.length, 10);
  fim.writeUInt32LE(centralBuf.length, 12);
  fim.writeUInt32LE(deslocamento, 16);
  return Buffer.concat([...partes, centralBuf, fim]);
}

mkdirSync(saida, { recursive: true });
const todos = [...arquivos, "Seu-Ritmo/MANIFESTO-SHA256.txt"].sort();
writeFileSync(
  join(saida, "Seu-Ritmo-pacote-completo.zip"),
  zipar(todos.map((nome) => ({ nome, dados: readFileSync(join(trabalho, nome)) }))),
);

/* pacotes separados: mesmo conteúdo da pasta correspondente
   do completo, com manifesto próprio dentro de cada um */
function pacoteSeparado(
  arquivoZip: string,
  pastaNoCompleto: string,
  raizDoZip: string,
): number {
  const prefixo = `Seu-Ritmo/${pastaNoCompleto}/`;
  const nomes = arquivos
    .filter((f) => f.startsWith(prefixo))
    .map((f) => `${raizDoZip}/${f.slice(prefixo.length)}`)
    .sort();
  const dados = new Map(
    nomes.map((nome) => [
      nome,
      readFileSync(join(trabalho, prefixo + nome.slice(raizDoZip.length + 1))),
    ]),
  );
  const manifestoProprio = manifestoDe(nomes, (nome) => dados.get(nome)!);
  const entradas = [
    ...nomes.map((nome) => ({ nome, dados: dados.get(nome)! })),
    {
      nome: `${raizDoZip}/MANIFESTO-SHA256.txt`,
      dados: Buffer.from(manifestoProprio, "utf8"),
    },
  ].sort((a, b) => a.nome.localeCompare(b.nome));
  writeFileSync(join(saida, arquivoZip), zipar(entradas));
  return entradas.length;
}
const totalBanco = pacoteSeparado(
  "Seu-Ritmo-pacote-SQL.zip",
  "01-SQL-banco-de-dados",
  "Seu-Ritmo-SQL",
);
const totalCodigo = pacoteSeparado(
  "Seu-Ritmo-pacote-TypeScript.zip",
  "02-TypeScript-codigo",
  "Seu-Ritmo-TypeScript",
);
const totalDocumentos = pacoteSeparado(
  "Seu-Ritmo-pacote-documentos-visual.zip",
  "03-documentos-visual",
  "Seu-Ritmo-documentos-visual",
);

cpSync(
  join(pastaDocumentos, "Seu-Ritmo-visual.pdf"),
  join(saida, "Seu-Ritmo-visual.pdf"),
);
writeFileSync(join(saida, "MANIFESTO-SHA256.txt"), manifesto);
cpSync(join(raiz, "ENTREGA-AO-SOCIO.md"), join(saida, "ENTREGA-AO-SOCIO.md"));
cpSync(
  join(raiz, "PENDENCIAS-PARA-O-DEV.md"),
  join(saida, "PENDENCIAS-PARA-O-DEV.md"),
);
rmSync(trabalho, { recursive: true, force: true });

console.log(
  `Pacotes gerados em ${saida}: completo com ${todos.length} arquivos ` +
    `(manifesto com ${arquivos.length} linhas), SQL com ${totalBanco}, ` +
    `TypeScript com ${totalCodigo} e documentos/visual com ${totalDocumentos}.`,
);
