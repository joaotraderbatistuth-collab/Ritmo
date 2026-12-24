/* Acesso — módulo único do que é grátis, do que o baú libera
   e do que é só do Completo (auditoria completa aprovada em
   20/12/2026). Antes a régua morava espalhada entre estado.ts
   e hoje-catalogo.ts; agora toda área lê daqui, para Simples
   × Completo nunca divergir de tela para tela.
   Régua escrita (decisão da auditoria):
   - Aparência é grátis nos dois modos: modo claro/escuro,
     texto maior e visual do menu inferior ficam na
     Personalização e abrem também no Simples.
   - Personalização paga é organizar o aplicativo: etiquetas,
     painéis/cartões da Hoje e opções do botão +. No Simples
     essas seções aparecem bloqueadas, sem sumir; tocar abre a
     prévia interativa da área, sem entrar nem liberar o uso.
   - Área paga no Simples nunca some: ícone clarinho,
     cadeadinho e "Bloqueado · somente versão paga"; tocar abre
     a prévia interativa (`areas/previa-bloqueada.tsx`).
   - Baú do gratuito: subir de estágio rende um baú e, ao
     abrir, a pessoa ESCOLHE entre os módulos que ainda
     faltam — área de baús, Foco do dia, Atividades, Revisão
     do dia e Sua Vida em Semanas. O que sobrar ela escolhe
     nos próximos baús, conforme o que faz mais sentido para
     ela (decisão do Maurício em 20/12/2026, à noite; o Foco
     do dia entrou no conjunto na mesma leva: bloqueado no
     grátis até ser escolhido num baú). Ranking, Marketplace
     e afiliados continuam só no Completo, fora da escolha.
   No aplicativo real, Completo é assinatura confirmada no
   servidor (webhook de pagamento); aqui é prévia sem cobrança. */
import { LEVELS, levelIndexFor } from "./gamificacao";

export type AppMode = "simples" | "completo";
export type FreeUnlockId = "baus" | "foco" | "atividades" | "revisao" | "vida";
export type HomeAccess = "gratis" | "foco" | "atividades" | "revisao" | "completo";

/* Forma mínima que a régua lê; o estado inteiro mora em
   areas/estado.ts e satisfaz esta forma. */
export interface AccessState {
  settings: { appMode?: AppMode };
  freeUnlocksOpened?: FreeUnlockId[];
  doublePointsUntil?: string | null;
  surpriseChestOpened?: boolean;
  points: number;
  simDate: string;
}

/* leitura única do modo: qualquer valor que não seja o
   Completo explícito vale como Simples, para estado antigo ou
   backup importado nunca abrir direto na tela complexa */
export function isSimpleMode(state: AccessState): boolean {
  return state.settings.appMode !== "completo";
}

/* conjunto de módulos que o baú do gratuito pode entregar:
   nenhum tem estágio fixo — quem decide a ordem é a pessoa,
   escolhendo um a cada baú aberto */
export const FREE_UNLOCKS: {
  id: FreeUnlockId;
  title: string;
  inside: string;
  detail: string;
  unlockedMessage: string;
}[] = [
  {
    id: "baus",
    title: "Área de baús",
    inside: "a área de baús",
    detail:
      "Seus baús de constância moram aqui: cada nível novo pode trazer um baú com um módulo novo do aplicativo.",
    unlockedMessage:
      "Você desbloqueou a área de baús! É nela que os próximos baús chegam — e em cada um você escolhe entre os módulos que ainda faltam.",
  },
  {
    id: "foco",
    title: "Foco do dia",
    inside: "o Foco do dia",
    detail:
      "A uma coisa que hoje precisa mesmo sair, logo de primeira no card inicial da Hoje, ligada a uma tarefa ou hábito que já existe. Não é obrigatório todo dia — e o assistente cobra no fim do dia se ainda não estiver feito.",
    unlockedMessage:
      "Você desbloqueou o Foco do dia! Ele já está dentro do card inicial da Hoje e em Ferramentas — escolha a uma coisa importante do dia, ligada a uma tarefa ou hábito que já existe.",
  },
  {
    id: "atividades",
    title: "Atividades",
    inside: "Atividades",
    detail:
      "Corrida, treino, caminhada e Strava: registrar a atividade marca o hábito, avança a meta e fecha o cartão.",
    unlockedMessage:
      "Você desbloqueou Atividades! Ela já está em Ferramentas — corrida, treino e Strava num lugar só.",
  },
  {
    id: "revisao",
    title: "Revisão do dia",
    inside: "a aba Revisão do dia",
    detail:
      "Dois minutinhos no fim do dia: energia, humor, se fez o que planejou e os campos do dia, numa tela só, com histórico embaixo.",
    unlockedMessage:
      "Você desbloqueou a aba Revisão do dia! Ela já está em Ferramentas, para fechar o dia em dois minutinhos.",
  },
  {
    id: "vida",
    title: "Sua Vida em Semanas",
    inside: "Sua Vida em Semanas",
    detail:
      "Sua vida em quadradinhos: cada um é uma semana, cada linha é um ano, com os dias vividos e os que ainda vêm até os 100 anos.",
    unlockedMessage:
      "Você desbloqueou Sua Vida em Semanas! Ela já está em Ferramentas e no cartão da chama.",
  },
];

/* estágios da planta que rendem baú no gratuito, um baú por
   estágio: Broto, Mudinha, Galhinho, Ramo e Árvore jovem —
   cinco baús para os cinco módulos, na ordem que a pessoa
   escolher */
export const FREE_CHEST_LEVEL_INDEXES = [1, 2, 3, 4, 5] as const;

export function freeUnlockOpened(
  state: AccessState,
  id: FreeUnlockId,
): boolean {
  return (state.freeUnlocksOpened ?? []).includes(id);
}

/* módulo utilizável agora: no Completo tudo abre; no Simples,
   Foco do dia, Atividades, Revisão e Sua Vida em Semanas só
   depois de escolhidos num baú */
export function freeModuleOpen(state: AccessState, id: FreeUnlockId): boolean {
  return !isSimpleMode(state) || freeUnlockOpened(state, id);
}

/* módulos que ainda faltam escolher nos próximos baús */
export function remainingFreeUnlocks(state: AccessState) {
  return FREE_UNLOCKS.filter((unlock) => !freeUnlockOpened(state, unlock.id));
}

/* próximo baú do gratuito: o estágio que o rende e os
   módulos entre os quais a pessoa vai poder escolher.
   null quando todos já foram escolhidos */
export function nextFreeChest(state: AccessState) {
  const remaining = remainingFreeUnlocks(state);
  if (remaining.length === 0) return null;
  const openedCount = FREE_UNLOCKS.length - remaining.length;
  const levelIndex = FREE_CHEST_LEVEL_INDEXES[openedCount];
  if (levelIndex === undefined) return null;
  return { levelIndex, remaining };
}

export function isSundayKey(key: string): boolean {
  return new Date(`${key}T12:00:00`).getDay() === 0;
}

/* baú surpresa de domingo: uma vez só, no Galhinho, ainda
   havendo módulo para escolher, no domingo — pontos em
   dobro para o próximo baú chegar logo */
export function surpriseChestAvailable(state: AccessState): boolean {
  return (
    isSimpleMode(state) &&
    levelIndexFor(state.points) === 3 &&
    remainingFreeUnlocks(state).length > 0 &&
    !state.surpriseChestOpened &&
    isSundayKey(state.simDate)
  );
}

export function doublePointsActive(state: AccessState): boolean {
  return Boolean(
    state.doublePointsUntil && state.doublePointsUntil >= state.simDate,
  );
}

/* baú já ganho pelo estágio e esperando a pessoa abrir e
   escolher um dos módulos que faltam */
export function freeChestWaiting(state: AccessState) {
  const next = nextFreeChest(state);
  if (!next) return null;
  const level = LEVELS[next.levelIndex];
  return level && state.points >= level.points ? next : null;
}

/* acesso de cartão/atalho da Hoje no Simples */
export function homeAccessAllowed(
  access: HomeAccess,
  unlocked: { foco: boolean; atividades: boolean; revisao: boolean },
): boolean {
  return (
    access === "gratis" ||
    (access === "foco" && unlocked.foco) ||
    (access === "atividades" && unlocked.atividades) ||
    (access === "revisao" && unlocked.revisao)
  );
}

/* Personalização: o que é aparência (grátis) × o que é
   organizar (pago). Uma lista só, para botão, seção e texto
   do assistente dizerem a mesma coisa. */
export const FREE_PERSONALIZATION_SECTIONS = [
  "chama",
  "do-seu-jeito",
  "atalhos",
] as const;
export const PAID_PERSONALIZATION_SECTIONS = [
  "etiquetas",
  "cartoes",
  "opcoes-mais",
] as const;

export function personalizationSectionIsPaid(section: string): boolean {
  return (PAID_PERSONALIZATION_SECTIONS as readonly string[]).includes(section);
}
