/* Testes do modo minimalista (20/12/2026, aprovado pelo
   Maurício depois da prévia da tela inicial; padrão virado
   em 21/12/2026): nasce desligado — ensina no modo normal
   e a pessoa escolhe o minimalista depois —, salvamento
   antigo sem o campo abre no normal, ligar é escolha
   explícita que fica salva, e
   ranking/competição continua sendo decisão separada — tela
   limpa sem sair do jogo. Também confere que o desenho mora
   nos arquivos pequenos próprios e que nenhum caminho ficou
   sem ligação: estado, classe na raiz, Personalização e os
   cabeçalhos de matriz/quadros usam a regra única. */
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  MINIMALIST_LAYOUT_CLASS_NAME,
  minimalistLayoutEnabled,
  sanitizeMinimalistLayout,
} from "../../src/seu-ritmo/areas/minimalista-estado";
import { coloredHeaderStyle } from "../../src/seu-ritmo/areas/minimalista-cabecalhos";
import { QUADRANTS } from "../../src/seu-ritmo/areas/quadros-regras";
import { parseState } from "../../src/seu-ritmo/areas/simulacao-estado";
import { DEFAULT_STATE } from "./estado-exemplo";

/* no repositório Ritmo o app mora em src/seu-ritmo/ (no protótipo era client/src/) */
const rootDir = join(import.meta.dir, "..", "..");
const readProjectFile = (name: string) =>
  readFileSync(join(rootDir, name.replace(/^client\/src\//, "src/seu-ritmo/")), "utf8");

describe("modo minimalista: nasce desligado, ligar depois é escolha salva", () => {
  test("padrão do aplicativo inteiro é o modo normal", () => {
    expect(DEFAULT_STATE.settings.minimalistLayout).toBe(false);
    expect(DEFAULT_STATE.tutorialSeen).toBe(false);
    expect(minimalistLayoutEnabled({})).toBe(false);
    expect(minimalistLayoutEnabled({ minimalistLayout: undefined })).toBe(
      false,
    );
  });

  test("só o ligado explícito entra no minimalista", () => {
    expect(sanitizeMinimalistLayout(false)).toBe(false);
    expect(sanitizeMinimalistLayout(true)).toBe(true);
    expect(sanitizeMinimalistLayout("sim")).toBe(false);
    expect(sanitizeMinimalistLayout(null)).toBe(false);
    expect(minimalistLayoutEnabled({ minimalistLayout: false })).toBe(false);
    expect(minimalistLayoutEnabled({ minimalistLayout: true })).toBe(true);
  });

  test("salvamento antigo sem o campo abre no modo normal", () => {
    const saved = JSON.parse(JSON.stringify(DEFAULT_STATE)) as {
      settings: Record<string, unknown>;
    };
    delete saved.settings.minimalistLayout;
    const restored = parseState(JSON.stringify(saved));
    expect(restored.settings.minimalistLayout).toBe(false);
  });

  test("desligado salvo continua desligado ao reabrir", () => {
    const saved = JSON.parse(JSON.stringify(DEFAULT_STATE)) as {
      settings: Record<string, unknown>;
    };
    saved.settings.minimalistLayout = false;
    const restored = parseState(JSON.stringify(saved));
    expect(restored.settings.minimalistLayout).toBe(false);
  });

  test("competição é escolha separada do visual", () => {
    const saved = JSON.parse(JSON.stringify(DEFAULT_STATE)) as {
      settings: Record<string, unknown>;
    };
    saved.settings.minimalistLayout = true;
    saved.settings.competition = true;
    const restored = parseState(JSON.stringify(saved));
    expect(restored.settings.minimalistLayout).toBe(true);
    expect(restored.settings.competition).toBe(true);
  });
});

describe("modo minimalista: cabeçalho colorido vira só borda na cor", () => {
  test("minimalista: fundo neutro, texto comum, borda na cor da área", () => {
    const style = coloredHeaderStyle({
      minimalistLayout: true,
      color: "#ffc21c",
      onColor: "#2b1f02",
    });
    expect(style.background).toBe("transparent");
    expect(style.color).toBe("var(--text)");
    expect(style.borderBottom).toBe("2px solid #ffc21c");
  });

  test("modo normal também clean: só a bordinha na cor, sem barra grande", () => {
    const style = coloredHeaderStyle({
      minimalistLayout: false,
      color: "#ffc21c",
      onColor: "#2b1f02",
    });
    expect(style.background).toBe("transparent");
    expect(style.color).toBe("var(--text)");
    expect(style.borderBottom).toBe("2px solid #ffc21c");
  });
});

describe("modo minimalista: nenhum caminho sem ligação", () => {
  test("classe única liga na raiz e os estilos pequenos existem", () => {
    expect(MINIMALIST_LAYOUT_CLASS_NAME).toBe("layout-minimalista");
    const app = readProjectFile("client/src/App.tsx");
    expect(app).toContain("MINIMALIST_LAYOUT_CLASS_NAME");
    expect(app).toContain("MinimalistLayoutProvider");
    const theme = readProjectFile("client/src/theme.css");
    expect(theme).toContain("estilos/minimalista-variaveis.css");
    expect(theme).toContain("estilos/minimalista-superficies.css");
    expect(theme).toContain("estilos/minimalista-menu-e-botoes.css");
    for (const file of [
      "client/src/estilos/minimalista-variaveis.css",
      "client/src/estilos/minimalista-superficies.css",
      "client/src/estilos/minimalista-menu-e-botoes.css",
    ]) {
      expect(readProjectFile(file)).toContain("layout-minimalista");
    }
  });

  test("botãozinho mora no final da Hoje, fora da Personalização e do Eu", () => {
    const hoje = readProjectFile("client/src/areas/minimalista-hoje.tsx");
    expect(hoje).toContain("Ativar modo minimalista");
    expect(hoje).toContain("Quer menos distração?");
    /* texto em laranja, para chamar atenção (21/12/2026) */
    expect(hoje).toContain("text-[var(--orange)]");
    expect(
      readProjectFile("client/src/areas/hoje-tela.tsx"),
    ).toContain("MinimalistaHoje");
    expect(
      readProjectFile("client/src/areas/eu-personalizacao.tsx"),
    ).not.toContain("MinimalistaPersonalizacao");
    expect(readProjectFile("client/src/areas/eu.tsx")).not.toContain(
      "MinimalistaAtalhoEu",
    );
  });

  test("matriz e quadros usam a regra única de cabeçalho", () => {
    for (const file of [
      "client/src/areas/ferramentas-tarefas.tsx",
      "client/src/areas/ferramentas-quadro-detalhe.tsx",
    ]) {
      expect(readProjectFile(file)).toContain("coloredHeaderStyle");
    }
    /* seção da matriz transparente com borda na cor cheia do
       quadrante nos dois modos: vermelho, laranja, amarelo e
       cinza, sempre */
    const tasks = readProjectFile(
      "client/src/areas/ferramentas-tarefas.tsx",
    );
    expect(tasks).toContain('background: "transparent",');
    expect(tasks).toContain("borderColor: q.color,");
    expect(QUADRANTS.map((quadrant) => quadrant.color)).toEqual([
      "#ff0000",
      "#ff8c00",
      "#ffe873",
      "#9aa3a8",
    ]);
  });
});

describe("modo minimalista: botãozinho depois dos atalhos, no final da Hoje", () => {
  test("ao ativar, mostra ali mesmo o botãozinho de competição e ranking", () => {
    const hoje = readProjectFile("client/src/areas/minimalista-hoje.tsx");
    /* não é pergunta: é o botãozinho de desligar/desativar
       também, ali mesmo (correção de 20/12/2026, à noite) */
    expect(hoje).toContain('label="Competição e ranking"');
    expect(hoje).not.toContain("Quer também ficar sem competição?");
    expect(hoje).toContain(
      "onPatchSettings({ competition: value })",
    );
    /* estado escrito, para a ativação nunca parecer que não
       aconteceu (correção de 20/12/2026, à noite) */
    expect(hoje).toContain("Ligado agora");
    expect(hoje).toContain("Desligado agora: toque para ligar");
    /* posição exata: depois dos atalhos, no final da Hoje —
       o botãozinho é o último bloco da tela da Hoje */
    const tela = readProjectFile("client/src/areas/hoje-tela.tsx");
    expect(tela.indexOf("<MinimalistaHoje")).toBeGreaterThan(
      tela.indexOf("Personalizar atalhos"),
    );
  });
});

describe("Foco do dia em todos os cartões pendentes no modo card", () => {
  test("Hábitos, Tarefas, Hoje, quadros e painéis têm o botão no cartão", () => {
    for (const file of [
      "client/src/areas/habitos-tela.tsx",
      "client/src/areas/ferramentas-tarefas.tsx",
      "client/src/areas/ferramentas-quadro-detalhe.tsx",
      "client/src/areas/hoje.tsx",
      "client/src/areas/hoje-bloco-tarefas.tsx",
      "client/src/areas/paineis-habitos-tarefas.tsx",
    ]) {
      expect(readProjectFile(file)).toContain("DailyFocusSelectButton");
    }
    /* rodapé do cartão de hábito quebra linha: o botão nunca
       fica cortado fora do cartão pendente */
    expect(readProjectFile("client/src/areas/habitos-tela.tsx")).toContain(
      "flex flex-wrap items-center gap-0.5 border-t",
    );
    /* lista simples continua sem o botão, para não poluir */
    expect(
      readProjectFile("client/src/areas/lista-minimalista.tsx"),
    ).not.toContain("DailyFocusSelectButton");
  });
});

describe("botão selecionado fica travado no lugar (20/12/2026, noite)", () => {
  test("rolagem lembra o último botão tocado como âncora padrão", () => {
    const rolagem = readProjectFile("client/src/areas/rolagem.ts");
    expect(rolagem).toContain("lastInteractedElement");
    expect(rolagem).toContain("pointerdown");
    expect(rolagem).toContain("document.scrollingElement");
    expect(rolagem).toContain("anchorLabel");
  });

  test("interruptor compartilhado não rola a tela e escreve o estado", () => {
    const compartilhado = readProjectFile(
      "client/src/areas/compartilhado.tsx",
    );
    expect(compartilhado).toContain(
      "preserveScrollDuring(() => onChange(!value), event.currentTarget)",
    );
    expect(compartilhado).toContain('value ? "Ligado" : "Desligado"');
  });
});

describe("menu inferior: só o atual, sem voltar ao anterior", () => {
  test("Personalização não oferece o menu anterior e o menu não tem o desenho antigo", () => {
    expect(
      readProjectFile("client/src/areas/eu-personalizacao.tsx"),
    ).not.toContain("Clássico · padrão anterior");
    const menu = readProjectFile("client/src/areas/app-menu-inferior.tsx");
    expect(menu).not.toContain("bottomMenuStyle");
    expect(menu).toContain("bottom-menu-layered");
    expect(
      readProjectFile("client/src/areas/simulacao-estado.ts"),
    ).toContain('bottomMenuStyle: "camadas"');
  });

  test("modo claro: cartões da Hoje usam base do tema, escuro intacto", () => {
    const theme = readProjectFile("client/src/theme.css");
    expect(theme).toContain("--card-flame-base: #0a1420");
    expect(theme).toContain("--card-flame-base: #fff6ea");
    expect(theme).toContain("html.theme-light:not(.layout-minimalista) .btn-primary");
    for (const file of [
      "client/src/areas/hoje-bloco-corrente.tsx",
      "client/src/areas/hoje-bloco-habitos.tsx",
      "client/src/areas/hoje-bloco-tarefas.tsx",
      "client/src/areas/hoje-blocos-movimento.tsx",
    ]) {
      expect(readProjectFile(file)).not.toMatch(/#0a1420|#0d1622|#060d0a|#0a1511/);
    }
  });
});

describe("minimalista fiel à prévia aprovada: bem clean", () => {
  test("cartão transparente só com borda, botão transparente, cores vivas", () => {
    const superficies = readProjectFile(
      "client/src/estilos/minimalista-superficies.css",
    );
    expect(superficies).toContain('bg-[var(--surface)]');
    expect(superficies).toContain("background-color: transparent !important");
    expect(superficies).toContain("html.layout-minimalista .btn-primary");
    /* fundo suave casa com a classe real bg-[var(--accent-soft)] */
    expect(superficies).toContain('[class*="-soft)"]');
    const variaveis = readProjectFile(
      "client/src/estilos/minimalista-variaveis.css",
    );
    /* paleta viva da prévia, não apagada */
    expect(variaveis).toContain("--green: #2fe08c");
    expect(variaveis).toContain("--gold: #ffc21c");
    expect(variaveis).toContain("--bg: #050a0e");
    const menu = readProjectFile(
      "client/src/estilos/minimalista-menu-e-botoes.css",
    );
    expect(menu).toContain("background: var(--bg)");
    expect(menu).toContain("border: 1.5px solid var(--accent)");
  });
});

describe("modo minimalista: página de tela cheia não fica transparente", () => {
  test("raiz fixa/grudada protegida e miolo da página cheia clean", () => {
    const superficies = readProjectFile(
      "client/src/estilos/minimalista-superficies.css",
    );
    /* a raiz fixa/grudada nunca fica transparente: era o que
       apagava o fundo de Hábitos e sobrepunha o texto ao rolar */
    expect(superficies).toContain(":not(.fixed):not(.sticky)");
    expect(superficies).toContain("html.layout-minimalista .sticky");
    expect(superficies).toContain("html.layout-minimalista .pagina-cheia");
    expect(superficies).toContain(
      '.pagina-cheia [class*="bg-[var(--surface)]"]',
    );
    /* toda página de tela cheia carrega a marca pagina-cheia */
    for (const file of [
      "client/src/areas/habitos-tela.tsx",
      "client/src/areas/metas-tela.tsx",
      "client/src/areas/ranking.tsx",
      "client/src/areas/evolucao.tsx",
      "client/src/areas/eu-perfil.tsx",
      "client/src/areas/mensagens.tsx",
      "client/src/areas/assistente-conversa.tsx",
      "client/src/areas/voz.tsx",
      "client/src/areas/app-sobreposicoes.tsx",
    ]) {
      expect(readProjectFile(file)).toContain("pagina-cheia fixed inset-0");
    }
  });
});

describe("modo minimalista: revisão linha por linha, sem erro bobo", () => {
  test("selecionado, tracinhos, progresso e anel continuam significando", () => {
    const superficies = readProjectFile(
      "client/src/estilos/minimalista-superficies.css",
    );
    /* tracinhos e bolinhas de cor mantêm o preenchimento */
    expect(superficies).toContain(':not([class*="h-1.5"])');
    /* anel de selecionado volta como contorno na cor */
    expect(superficies).toContain('[class*="ring-2"]:not(:focus-visible)');
    /* pílula selecionada com borda mais grossa */
    expect(superficies).toContain(
      'button[aria-pressed="true"][class*="-fill)]"]',
    );
    /* barra de progresso mantém trecho e trilho */
    expect(superficies).toContain(':has(> [style*="width:"])');
    /* ícone do Foco do dia muda ao selecionar */
    const foco = readProjectFile("client/src/areas/foco-do-dia.tsx");
    expect(foco).toContain("É o foco de hoje");
    expect(foco).toContain("<Check size={14} strokeWidth={3.2} aria-hidden />");
    expect(foco).not.toContain("text-white underline");
  });
});
