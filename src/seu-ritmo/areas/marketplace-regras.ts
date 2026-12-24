/* Área: Marketplace — tipos, categorias e regras do anúncio. seedMarketplaceListings é SIMULAÇÃO. No aplicativo real: `listings` e `listing_interests`, com anti-golpe e moderação no servidor. */
import {
GENERIC_TAG_STYLE,
customTagStyle,
type CategoryTagStyle
} from "./categorias";
import {
Apple,
Dumbbell,
Footprints,
Heart,
Package,
Sparkles,
Store,
Wrench
} from "lucide-react";

/* ---------- Marketplace (dentro de Comunidades, ao lado do fórum) ----------
   Venda mora aqui, conversa mora no fórum: anúncio não entra em
   tópico e tópico não vira vitrine (decisão do Maurício). Quatro
   tipos, cada um com sua cor no cartão: serviço (verde), produto
   (azul), empresa parceira/patrocinadora (dourado) e outros
   (cinza genérico, para troca, doação e o que não encaixa). */
export type MarketplaceKind = "servico" | "produto" | "empresa" | "outros";

export interface MarketplaceListing {
  id: string;
  kind: MarketplaceKind;
  title: string;
  description: string;
  /* preço como a pessoa escreveu, ex.: "R$ 120/mês", "R$ 650" */
  priceLabel: string;
  category: string;
  /* "me", id de um amigo ou "empresa" (empresa parceira) */
  sellerId: string;
  /* nome da empresa, quando sellerId é "empresa" */
  sellerName?: string;
  /* anúncio de exemplo da simulação, para sentir o fluxo */
  example?: boolean;
  labels?: string[];
}

export const MARKETPLACE_KINDS: {
  key: MarketplaceKind;
  label: string;
  plural: string;
  tagStyle: CategoryTagStyle;
}[] = [
  {
    key: "servico",
    label: "Serviço",
    plural: "Serviços",
    tagStyle: { color: "var(--green)", soft: "var(--green-soft)", icon: Wrench },
  },
  {
    key: "produto",
    label: "Produto",
    plural: "Produtos",
    tagStyle: { color: "var(--blue)", soft: "var(--blue-soft)", icon: Package },
  },
  {
    key: "empresa",
    label: "Empresa parceira",
    plural: "Empresas",
    tagStyle: { color: "var(--gold)", soft: "var(--gold-soft)", icon: Store },
  },
  {
    key: "outros",
    label: "Outros",
    plural: "Outros",
    tagStyle: GENERIC_TAG_STYLE,
  },
];

export function marketplaceKindInfo(kind: MarketplaceKind) {
  return (
    MARKETPLACE_KINDS.find((item) => item.key === kind) ?? {
      key: "outros" as MarketplaceKind,
      label: "Outros",
      plural: "Outros",
      tagStyle: GENERIC_TAG_STYLE,
    }
  );
}

export const DEFAULT_MARKETPLACE_CATEGORIES = [
  "Saúde",
  "Treino",
  "Corrida",
  "Alimentação",
  "Equipamento",
  "Bem-estar",
  "Outros",
];

/* cor de cada categoria do anúncio, no mesmo espírito das tags
   do fórum: categoria criada pela pessoa ganha cor fixa da
   paleta e "Outros" fica no cinza genérico */
export const MARKETPLACE_CATEGORY_STYLES: Record<string, CategoryTagStyle> = {
  "Saúde": { color: "var(--pink)", soft: "var(--pink-soft)", icon: Heart },
  Treino: { color: "var(--green)", soft: "var(--green-soft)", icon: Dumbbell },
  Corrida: { color: "var(--orange)", soft: "var(--orange-soft)", icon: Footprints },
  "Alimentação": { color: "var(--gold)", soft: "var(--gold-soft)", icon: Apple },
  Equipamento: { color: "var(--blue)", soft: "var(--blue-soft)", icon: Package },
  "Bem-estar": { color: "var(--purple)", soft: "var(--purple-soft)", icon: Sparkles },
  Outros: GENERIC_TAG_STYLE,
};

export function marketplaceCategoryStyle(label: string): CategoryTagStyle {
  return MARKETPLACE_CATEGORY_STYLES[label] ?? customTagStyle(label);
}

/* anúncios de exemplo da simulação: um de cada tipo que o
   Maurício desenhou — serviço, produto, empresa parceira e
   outros (troca/doação), cada um na sua cor */
export function seedMarketplaceListings(): MarketplaceListing[] {
  return [
    {
      id: "mk-nutri",
      kind: "servico",
      title: "Acompanhamento de nutrição para corredores",
      description:
        "Plano alimentar pensado para quem treina: energia para o treino, recuperação e constância sem dieta maluca. Primeira conversa sem compromisso.",
      priceLabel: "R$ 180/mês",
      category: "Alimentação",
      sellerId: "mariana",
      example: true,
    },
    {
      id: "mk-personal",
      kind: "servico",
      title: "Treino personalizado em casa",
      description:
        "Treino montado para o seu ritmo e para o espaço que você tem em casa, com acompanhamento semanal e ajuste conforme a sua evolução.",
      priceLabel: "R$ 120/mês",
      category: "Treino",
      sellerId: "julia",
      example: true,
    },
    {
      id: "mk-garmin",
      kind: "produto",
      title: "Relógio Garmin usado, em ótimo estado",
      description:
        "Usei por um ano e troquei por um modelo mais novo. Bateria segurando bem, pulseira nova e caixa original. Ideal para quem está começando a correr.",
      priceLabel: "R$ 650",
      category: "Equipamento",
      sellerId: "carlos",
      example: true,
    },
    {
      id: "mk-empresa",
      kind: "empresa",
      title: "Ofertas da semana para a comunidade",
      description:
        "Produtos perto da validade com preço especial para quem usa o Seu Ritmo: a empresa divulga, evita desperdício e você economiza.",
      priceLabel: "até 40% off",
      category: "Alimentação",
      sellerId: "empresa",
      sellerName: "Mercado parceiro (exemplo)",
      example: true,
    },
    {
      id: "mk-outros-exemplo",
      kind: "outros",
      title: "Tênis de corrida para trocar ou doar",
      description:
        "Comprei um número menor do que devia e usei poucas vezes. Troco por um número maior ou doo para quem está começando a correr.",
      priceLabel: "Troca / doação",
      category: "Outros",
      sellerId: "sofia",
      example: true,
    },
  ];
}

