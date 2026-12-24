/* Eu → Geral → Assinatura e sessão (aplicativo real).
   Entra no lugar da seção "Simulação" do protótipo, que não existe
   no aplicativo real (O-QUE-NAO-PODE-MUDAR, item 11): aqui a pessoa
   vê a própria conta, a situação do plano Completo (decidida pela
   assinatura no servidor) e sai da conta. Mesmo padrão visual das
   outras seções do Geral. */
import { CreditCard, LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { contaReal, irParaAssinatura } from "./conta-real";

function situacaoTexto(): string {
  const c = contaReal();
  if (c.admin) return "Administrador: Completo liberado.";
  if (c.situacao === "trial" && c.temCompleto) {
    return `Teste do Completo: ${c.diasRestantes} ${c.diasRestantes === 1 ? "dia restante" : "dias restantes"}. Depois, o Simples continua grátis.`;
  }
  if (c.temCompleto) {
    return c.diasRestantes > 3650
      ? "Completo liberado (acesso vitalício de fundador)."
      : `Completo ativo${c.diasRestantes > 0 ? ` — renova em ${c.diasRestantes} ${c.diasRestantes === 1 ? "dia" : "dias"}` : ""}.`;
  }
  return "Você está no Simples, gratuito. O Completo é o plano pago: libera tudo de uma vez, sem apagar nada do que você já fez.";
}

export function ContaRealSecao() {
  const c = contaReal();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    try {
      await fetch("/api/auth", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    } catch {
      // sem conexão: o cookie expira sozinho; a tela de entrar aparece do mesmo jeito
    }
    window.location.href = "/login";
  }

  return (
    <section aria-label="Assinatura e sessão" className="mt-6 rounded-3xl bg-[var(--surface)] px-4 py-4">
      <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        Assinatura e sessão
      </h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {c.nome ? `${c.nome} · ` : ""}
        {c.email}
      </p>
      <p className="mt-2.5 text-base">{situacaoTexto()}</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {!c.temCompleto || c.situacao === "trial" ? (
          <button
            type="button"
            onClick={irParaAssinatura}
            aria-label="Assinar o Completo: abre a página de pagamento"
            className="btn-primary flex min-h-11 items-center gap-2 rounded-full px-5 py-3 text-base font-bold"
          >
            <CreditCard size={16} aria-hidden /> Assinar o Completo
          </button>
        ) : null}
        {c.admin ? (
          <a
            href="/admin"
            aria-label="Abrir o painel administrativo: números, moderação, vendas e usuários"
            className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-5 py-3 text-base font-semibold text-[var(--accent)]"
          >
            <ShieldCheck size={16} aria-hidden /> Painel administrativo
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => void sair()}
          disabled={saindo}
          aria-label="Sair da conta neste aparelho"
          className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-5 py-3 text-base font-semibold"
        >
          <LogOut size={16} aria-hidden /> {saindo ? "Saindo…" : "Sair da conta"}
        </button>
      </div>
    </section>
  );
}
