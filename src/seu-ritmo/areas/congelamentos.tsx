/* Área: congelamentos da chama — só a régua (quantos a pessoa
   tem, de onde vieram, como ganha mais e como um é gasto).
   A explicação mora na página da chama (resumo curto, detalhes
   no Saber mais); Hábitos é só corrente e hábitos (decisão de
   19/12/2026, à noite).

   Como ganha, hoje: 2 por mês, renovados na virada do mês, e
   +1 guardado a cada baú aberto (baú do gratuito e baú surpresa
   no Simples; baú de recompensa no Completo) — o guardado não
   vence no fim do mês. Ao usar, gasta primeiro o do mês, para
   preservar o guardado. Nada é gasto sozinho: se um dia
   escapar, a manhã seguinte pergunta (a pergunta mora no App,
   que orquestra a virada do dia; aqui mora a régua).

   Em breve, um amigo poderá mandar um congelamento para o
   outro — as regras desse envio entre amigos ainda serão
   definidas pelo Maurício, então por enquanto a tela só
   menciona como em breve, sem botão de enviar nem de receber.
   No aplicativo real, isso vira transferência no servidor
   (tabela freeze_transfers, ver areas/modelo-dados.ts): quem
   manda perde um guardado, quem recebe ganha um guardado, com
   unicidade para o mesmo envio não creditar duas vezes. */
import type { SimState } from "./estado";

/* cota mensal: todo mês a pessoa começa com estes, e os que
   sobram do mês não acumulam para o seguinte */
export const MONTHLY_STREAK_FREEZES = 2;

/* congelamentos da cota deste mês que ainda restam */
export function monthlyFreezesLeft(
  state: SimState,
  monthKey: string = state.simDate.slice(0, 7),
): number {
  const usedThisMonth =
    state.streakFreezeMonth === monthKey ? (state.streakFreezesUsed ?? 0) : 0;
  return Math.max(0, MONTHLY_STREAK_FREEZES - usedThisMonth);
}

/* congelamentos guardados, ganhos abrindo baús: não vencem no
   fim do mês e ficam esperando uma falha futura */
export function bonusFreezes(state: SimState): number {
  const bonus = state.streakFreezesBonus ?? 0;
  return Number.isFinite(bonus) ? Math.max(0, Math.floor(bonus)) : 0;
}

/* total que a pessoa tem agora: cota do mês + guardados de baú */
export function streakFreezesLeft(state: SimState): number {
  return monthlyFreezesLeft(state) + bonusFreezes(state);
}

/* total disponível já contando a virada para outro mês (a cota
   renova, os guardados de baú continuam) — é a conta da
   pergunta da manhã seguinte, quando o mês pode ter virado */
export function freezesAvailableInMonth(
  state: SimState,
  monthKey: string,
): number {
  return monthlyFreezesLeft(state, monthKey) + bonusFreezes(state);
}

/* de onde vieram os que a pessoa tem, numa frase curta para
   acompanhar o total em qualquer tela */
export function freezesBreakdownLabel(state: SimState): string {
  const monthly = monthlyFreezesLeft(state);
  const bonus = bonusFreezes(state);
  const monthlyPart =
    monthly === 1 ? "1 do mês" : `${monthly} do mês`;
  if (bonus === 0) return `${monthlyPart}, nenhum guardado de baú ainda`;
  const bonusPart =
    bonus === 1
      ? "1 guardado de baú"
      : `${bonus} guardados de baús`;
  return `${monthlyPart} + ${bonusPart}`;
}

/* abrir um baú guarda +1 congelamento extra, em qualquer modo:
   baú do gratuito e baú surpresa de domingo no Simples, baú de
   recompensa no Completo. Quem chama é quem abre o baú (o App
   orquestra); aqui só entra o crédito, uma vez por baú, porque
   cada baú abre uma vez só */
export function grantChestFreeze(state: SimState): SimState {
  return { ...state, streakFreezesBonus: bonusFreezes(state) + 1 };
}

/* gastar um congelamento para cobrir o dia que escapou: gasta
   primeiro o da cota do mês (que venceria na virada) e só
   depois o guardado de baú. Sem nenhum disponível, devolve o
   estado como está — quem pergunta já conferiu o total */
export function consumeStreakFreeze(
  state: SimState,
  missedDate: string,
): SimState {
  const monthKey = state.simDate.slice(0, 7);
  if (monthlyFreezesLeft(state, monthKey) > 0) {
    const usedThisMonth =
      state.streakFreezeMonth === monthKey
        ? (state.streakFreezesUsed ?? 0)
        : 0;
    return {
      ...state,
      streakFreezeMonth: monthKey,
      streakFreezesUsed: usedThisMonth + 1,
      streakFrozenDate: missedDate,
      streakFreezePending: null,
    };
  }
  if (bonusFreezes(state) > 0) {
    return {
      ...state,
      streakFreezeMonth: monthKey,
      streakFreezesUsed:
        state.streakFreezeMonth === monthKey
          ? (state.streakFreezesUsed ?? 0)
          : 0,
      streakFreezesBonus: bonusFreezes(state) - 1,
      streakFrozenDate: missedDate,
      streakFreezePending: null,
    };
  }
  return state;
}
