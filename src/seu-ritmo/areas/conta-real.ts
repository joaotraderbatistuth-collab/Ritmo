/* Conta real da pessoa logada (aplicativo real, fora do protótipo).
   Quem decide se o Completo está liberado é a assinatura confirmada
   no servidor (/api/auth → access.hasAccess: teste em dia,
   assinatura paga, fundador ou administrador), nunca uma escolha só
   do cliente. O Simples é grátis para qualquer conta.
   Preenchida uma vez na abertura (src/routes/app.tsx), antes do App. */

export interface ContaReal {
  userId: number | null;
  nome: string;
  email: string;
  /* Completo liberado pela assinatura/teste no servidor */
  temCompleto: boolean;
  /* situação da assinatura, só para texto na tela */
  situacao: "trial" | "active" | "canceled" | "expired" | "suspended" | "desconhecida";
  diasRestantes: number;
  admin: boolean;
  /* código de indicação da conta (link de convite e afiliados) */
  codigoIndicacao: string;
}

let atual: ContaReal = {
  userId: null,
  nome: "",
  email: "",
  temCompleto: false,
  situacao: "desconhecida",
  diasRestantes: 0,
  admin: false,
  codigoIndicacao: "",
};

export function definirContaReal(conta: ContaReal): void {
  atual = conta;
}

export function contaReal(): ContaReal {
  return atual;
}

/* página de assinatura do aplicativo real (Mercado Pago) */
export const CHECKOUT_URL = "/checkout";

export function irParaAssinatura(): void {
  window.location.href = CHECKOUT_URL;
}
