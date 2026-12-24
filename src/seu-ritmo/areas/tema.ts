/* Tema — módulo único de aparência, cores semânticas e
   escala de ícones/círculos (auditoria completa aprovada em
   20/12/2026). Os valores que a tela usa moram como variáveis
   CSS em client/src/theme.css (--bg, --surface, --text,
   --dim, --border, --accent, --gold e as suaves); este módulo
   guarda a escolha da pessoa, a escala aprovada e a paleta
   semântica para teste de contraste. Cor de dado escolhido
   pela pessoa (etiqueta, categoria, etapa do quadro) continua
   sendo dado dela, não tema.
   Aparência é grátis nos dois modos (ver areas/acesso.ts):
   o botão fica na Personalização, sem nada novo na tela
   inicial. Estado antigo sem o campo abre no escuro, que é
   o visual de sempre. */

export type Appearance = "escuro" | "claro";

export function sanitizeAppearance(value: unknown): Appearance {
  return value === "claro" ? "claro" : "escuro";
}

export function appearanceClassName(appearance: Appearance): string {
  return appearance === "claro" ? "theme-light" : "theme-dark";
}

/* Escala única de ícone (px). Papéis: micro = selo/cadeadinho;
   pequeno = legenda e setinha; base = botão e linha; médio =
   cartão; grande = cabeçalho de seção; destaque = topo de
   área; ilustração = chama/planta/baú e estado vazio.
   Exceção registrada: os botões Comunidades/Marketplace da
   Praça usam o degrau pequeno de propósito (pedido do
   Maurício em 20/12/2026), sem sair da escala. */
export const ICON_SIZES = {
  micro: 12,
  small: 14,
  base: 16,
  medium: 18,
  large: 20,
  extraLarge: 22,
  hero: 24,
  display: 28,
  illustration: 32,
} as const;

export const APPROVED_ICON_SIZES = [
  12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48,
  52, 54, 56, 60, 62, 64, 68, 72, 76, 80, 84, 92,
] as const;

/* Círculos e quadradinhos de ícone (px): check = círculo de marcar dentro de botão de 44; pequeno = selo de
   linha; base = linha/cartão; toque = alvo mínimo de 44;
   grande = cabeçalho; topo = círculo do TabHero. */
export const ICON_CIRCLE_SIZES = {
  check: 28,
  small: 32,
  base: 36,
  medium: 40,
  touch: 44,
  large: 48,
  hero: 56,
  display: 64,
} as const;

/* Paleta semântica dos dois modos, espelho das variáveis de
   theme.css para o teste de contraste conferir sem abrir o
   navegador. Se mudar aqui, mude lá junto. */
export const THEME_PALETTES = {
  escuro: {
    background: "#050a0e",
    surface: "#0a1511",
    surfaceRaised: "#14261d",
    text: "#f2f7f4",
    dim: "#b7ccbe",
    border: "#2b4a39",
    accent: "#00dc82",
    accentSoft: "#06301f",
    onAccent: "#032117",
    green: "#2fe08c",
    gold: "#ffc21c",
    goldSoft: "#33270a",
    danger: "#ff9a8a",
  },
  claro: {
    background: "#eef6f1",
    surface: "#ffffff",
    surfaceRaised: "#e2efe6",
    text: "#10231a",
    dim: "#40584a",
    border: "#b9d2c2",
    accent: "#007a4d",
    accentSoft: "#d7f3e3",
    onAccent: "#ffffff",
    green: "#007a4d",
    gold: "#8a5a00",
    goldSoft: "#fff0c2",
    danger: "#b42318",
  },
} as const;

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [red = 0, green = 0, blue = 0] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/* contraste WCAG entre duas cores hexadecimais */
export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}
