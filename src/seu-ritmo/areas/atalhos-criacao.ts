/* Botão "+": opções de criação personalizáveis e leitura segura da escolha salva. É preferência de tela (`user_settings` no aplicativo real). */
import {
BookOpen,
Flag,
Footprints,
Medal,
MessagesSquare,
Repeat,
Target,
Trophy,
Wallet,
type LucideIcon
} from "lucide-react";

/* ---------- opções do submenu do "+" (personalizáveis) ---------- */

/* tudo o que o "+" pode abrir hoje; na Personalização a pessoa
   escolhe quais dessas opções aparecem ali e em que ordem — só
   dentro do que já existe, sem inventar opção nova */
export type QuickAddId =
  | "habito"
  | "postagem"
  | "tarefa"
  | "atividade"
  | "meta"
  | "desafio"
  | "lancamento"
  | "comunidades"
  | "revisao";

export const QUICK_ADD_OPTIONS: {
  id: QuickAddId;
  label: string;
  aria?: string;
  icon: LucideIcon;
}[] = [
  { id: "habito", label: "Hábito", aria: "Criar um novo hábito", icon: Repeat },
  { id: "postagem", label: "Conquista", aria: "Compartilhar uma conquista: o que eu fiz hoje", icon: Medal },
  { id: "tarefa", label: "Tarefa", aria: "Criar uma nova tarefa", icon: Flag },
  { id: "atividade", label: "Atividade", aria: "Registrar uma nova atividade", icon: Footprints },
  { id: "meta", label: "Meta maior", aria: "Criar uma meta maior: 21 dias, 90 dias ou 1 ano", icon: Target },
  { id: "desafio", label: "Desafio", aria: "Criar um desafio por tempo e atividade, no Juntos", icon: Trophy },
  {
    id: "lancamento",
    label: "Gasto/entrada",
    aria: "Adicionar lançamento financeiro: gasto ou entrada",
    icon: Wallet,
  },
  {
    id: "comunidades",
    label: "Comunidade",
    aria: "Criar uma nova comunidade",
    icon: MessagesSquare,
  },
  { id: "revisao", label: "Revisão do dia", aria: "Fazer a revisão do dia", icon: BookOpen },
];

export const DEFAULT_QUICK_ADD: QuickAddId[] = QUICK_ADD_OPTIONS.map((o) => o.id);

/* a escolha da pessoa, na ordem dela, sem repetir e só com opções
   que existem; sem escolha salva (ou vazia), valem todas */
export function sanitizeQuickAddOptions(value: unknown): QuickAddId[] {
  if (!Array.isArray(value)) return [...DEFAULT_QUICK_ADD];
  const valid = new Set(QUICK_ADD_OPTIONS.map((o) => o.id));
  const chosen: QuickAddId[] = [];
  for (const item of value) {
    if (
      typeof item === "string" &&
      valid.has(item as QuickAddId) &&
      !chosen.includes(item as QuickAddId)
    ) {
      chosen.push(item as QuickAddId);
    }
  }
  return chosen.length > 0 ? chosen : [...DEFAULT_QUICK_ADD];
}

/* sinal do "+": qual criação abrir direto, sem cair na área.
   O nonce faz cada toque valer, mesmo repetindo a mesma opção;
   quem recebe consome o sinal para não reabrir ao voltar à aba. */
export type QuickCreateSignal = { kind: QuickAddId; nonce: number };

/* traz o formulário de criação para o topo da tela (abaixo da
   barra fixa) e, quando faz sentido, já deixa o cursor no
   primeiro campo — a pessoa cai direto na criação */
export function revealCreateForm(id: string, focusId?: string) {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "auto" });
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  }, 90);
}


