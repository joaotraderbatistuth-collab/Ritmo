/* Área: social seguro — bloquear, denunciar, moderação e
   anti-golpe no Marketplace.
   Nasceu separada por áreas (bastidores para o sócio): aqui
   moram os tipos, os motivos de denúncia e as peças de tela;
   quem guarda no estado é o App (blockedPeople/safetyReports
   dentro do estado único versionado). Na programação do
   aplicativo de verdade, denúncia vira fila de moderação no
   servidor e bloqueio vale para os dois lados. */
import { useState } from "react";
import {
Ban,
Check,
Flag,
ShieldCheck,
TriangleAlert,
X,
} from "lucide-react";

export type ReportTargetKind = "pessoa" | "anuncio" | "postagem" | "topico";

export interface SafetyReport {
  id: string;
  targetKind: ReportTargetKind;
  targetId: string;
  targetLabel: string;
  reason: string;
  detail?: string;
  /* dia da simulação em que a denúncia foi feita (YYYY-MM-DD) */
  dateKey: string;
  status: "recebida" | "em análise" | "resolvida";
}

export const REPORT_REASONS: Record<ReportTargetKind, string[]> = {
  pessoa: [
    "Assédio ou xingamento",
    "Spam ou propaganda repetida",
    "Tentativa de golpe",
    "Perfil falso ou se passando por outra pessoa",
    "Conteúdo ofensivo",
    "Outro motivo",
  ],
  anuncio: [
    "Tentativa de golpe (pediu Pix adiantado, link estranho…)",
    "Produto ou serviço proibido",
    "Preço ou descrição enganosa",
    "Spam ou anúncio repetido",
    "Outro motivo",
  ],
  postagem: [
    "Assédio ou xingamento",
    "Spam ou propaganda repetida",
    "Conteúdo ofensivo",
    "Outro motivo",
  ],
  topico: [
    "Assédio ou xingamento",
    "Spam ou propaganda repetida",
    "Conteúdo ofensivo",
    "Outro motivo",
  ],
};

export const REPORT_KIND_LABEL: Record<ReportTargetKind, string> = {
  pessoa: "Pessoa",
  anuncio: "Anúncio do Marketplace",
  postagem: "Postagem",
  topico: "Tópico da comunidade",
};

/* dicas curtas anti-golpe, mostradas no Marketplace e nas
   Ajuda e segurança, no Eu, aba Geral */
export const ANTI_SCAM_TIPS: string[] = [
  "Nunca pague adiantado para quem você não conhece — nem Pix, nem sinal.",
  "Desconfie de preço bom demais e de pressa para fechar agora.",
  "Não clique em link de pagamento enviado por mensagem; combine tudo dentro do aplicativo.",
  "Para produto, encontre em lugar público e confira antes de pagar.",
  "Se pedirem código de verificação ou senha, é golpe: encerre e denuncie.",
];

/* folha de denúncia: motivo (um toque) + detalhe opcional.
   Denunciar não avisa a outra pessoa. */
export function ReportSheet({
  targetKind,
  targetLabel,
  onClose,
  onSubmit,
}: {
  targetKind: ReportTargetKind;
  targetLabel: string;
  onClose: () => void;
  onSubmit: (reason: string, detail: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const reasons = REPORT_REASONS[targetKind];
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label={`Denunciar ${targetLabel}`}
    >
      <div className="anim-rise max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-5 pb-safe-offset-36 pt-5">
        <div className="flex items-center justify-between gap-3">
          <p
            className="flex min-w-0 items-center gap-2 text-lg font-bold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Flag size={20} className="shrink-0 text-[var(--orange)]" aria-hidden />
            <span className="truncate">Denunciar</span>
          </p>
          <button
            type="button"
            aria-label="Fechar a denúncia sem enviar"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
          {REPORT_KIND_LABEL[targetKind]}:{" "}
          <strong className="text-[var(--text)]">{targetLabel}</strong>. A
          denúncia é sigilosa — a outra pessoa não fica sabendo que foi você —
          e entra na fila de moderação.
        </p>
        <div className="mt-4 space-y-2" role="radiogroup" aria-label="Motivo da denúncia">
          {reasons.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={reason === item}
              aria-label={`Motivo da denúncia: ${item}`}
              onClick={() => {
                setReason(item);
                setError(null);
              }}
              className={`flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-base font-semibold ${
                reason === item
                  ? "bg-[var(--gold-soft)] text-[var(--gold)] ring-1 ring-[var(--gold)]"
                  : "bg-[var(--surface-2)]"
              }`}
            >
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  reason === item ? "border-[var(--gold)]" : "border-[var(--dim)]"
                }`}
              >
                {reason === item && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--gold-fill)]" />
                )}
              </span>
              {item}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-sm font-bold" htmlFor="report-detail">
          Quer contar mais? (opcional)
        </label>
        <textarea
          id="report-detail"
          value={detail}
          onChange={(e) => setDetail(e.target.value.slice(0, 400))}
          rows={3}
          placeholder="Ex.: pediu Pix adiantado e mandou um link estranho"
          aria-label="Detalhe opcional da denúncia"
          className="mt-1.5 w-full rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)]"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-bold text-[var(--orange)]">
            {error}
          </p>
        )}
        <button
          type="button"
          aria-label={`Enviar denúncia de ${targetLabel} para a moderação`}
          onClick={() => {
            if (!reason) {
              setError("Escolha um motivo para a moderação saber o que olhar.");
              return;
            }
            onSubmit(reason, detail.trim());
          }}
          className="btn-primary mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-extrabold"
        >
          <Flag size={18} aria-hidden /> Enviar denúncia
        </button>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
          A moderação olha o conteúdo, pode remover, advertir ou suspender a
          conta em caso repetido, e você acompanha o andamento em
          Ajuda e segurança, no Eu, aba Geral.
        </p>
      </div>
    </div>
  );
}

/* confirmação de bloqueio, explicando o efeito antes */
export function BlockConfirmSheet({
  personName,
  onClose,
  onConfirm,
}: {
  personName: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const firstName = personName.split(" ")[0] ?? personName;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label={`Bloquear ${personName}`}
    >
      <div className="anim-rise w-full max-w-[430px] rounded-t-3xl bg-[var(--surface)] px-5 pb-safe-offset-36 pt-5">
        <p
          className="flex items-center gap-2 text-lg font-bold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <Ban size={20} className="shrink-0 text-[var(--danger)]" aria-hidden />
          Bloquear {firstName}?
        </p>
        <ul className="mt-3 space-y-2 text-base leading-relaxed text-[var(--dim)]">
          <li className="flex gap-2">
            <Check size={16} strokeWidth={3} className="mt-1 shrink-0 text-[var(--accent)]" aria-hidden />
            {firstName} sai das suas conexões e não consegue te mandar
            mensagem privada nem incentivo.
          </li>
          <li className="flex gap-2">
            <Check size={16} strokeWidth={3} className="mt-1 shrink-0 text-[var(--accent)]" aria-hidden />
            Você para de ver as postagens dela no Juntos.
          </li>
          <li className="flex gap-2">
            <Check size={16} strokeWidth={3} className="mt-1 shrink-0 text-[var(--accent)]" aria-hidden />
            Ela não é avisada do bloqueio, e você pode desbloquear quando
            quiser em Ajuda e segurança, no Eu, aba Geral.
          </li>
        </ul>
        <button
          type="button"
          aria-label={`Confirmar o bloqueio de ${personName}`}
          onClick={onConfirm}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ff5a4e] py-3.5 text-base font-extrabold text-white"
        >
          <Ban size={18} aria-hidden /> Bloquear {firstName}
        </button>
        <button
          type="button"
          aria-label="Cancelar o bloqueio"
          onClick={onClose}
          className="mt-2 flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--surface-2)] py-3 text-base font-bold"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* aviso anti-golpe do Marketplace: curto, no topo da área,
   recolhível para não virar parede de texto */
export function MarketplaceSafetyTip() {
  const [open, setOpen] = useState(false);
  return (
    <section
      aria-label="Compra segura no Marketplace"
      className="mt-4 rounded-3xl border border-[var(--gold)]/50 bg-[var(--gold-soft)] px-4 py-3.5"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={
          open
            ? "Recolher as dicas de compra segura do Marketplace"
            : "Ver as dicas de compra segura do Marketplace: nunca pague adiantado para quem não conhece"
        }
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center gap-2.5 text-left"
      >
        <ShieldCheck size={22} className="shrink-0 text-[var(--gold)]" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold leading-tight">
            Compra segura
          </span>
          <span className="block text-sm leading-snug text-[var(--dim)]">
            Nunca pague adiantado para quem você não conhece.
          </span>
        </span>
        <span className="shrink-0 text-sm font-extrabold text-[var(--gold)]">
          {open ? "Recolher" : "Ver dicas"}
        </span>
      </button>
      {open && (
        <ul className="mt-2 space-y-1.5">
          {ANTI_SCAM_TIPS.map((tip) => (
            <li key={tip} className="flex gap-2 text-sm leading-relaxed">
              <TriangleAlert size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
              {tip}
            </li>
          ))}
          <li className="pt-1 text-sm leading-relaxed text-[var(--dim)]">
            Viu algo estranho num anúncio? Toque em “Denunciar anúncio” no
            cartão: a moderação olha e pode tirar o anúncio do ar.
          </li>
        </ul>
      )}
    </section>
  );
}

/* seção Segurança de Ajuda e segurança (Eu, aba Geral): pessoas bloqueadas,
   minhas denúncias com andamento e como a moderação funciona */
export function SafetySettingsSection({
  blockedPeople,
  reports,
  onUnblock,
  onOpenProfile,
}: {
  blockedPeople: { id: string; name: string }[];
  reports: SafetyReport[];
  onUnblock: (id: string) => void;
  onOpenProfile?: (id: string) => void;
}) {
  return (
    <section
      aria-label="Segurança: bloqueios, denúncias e moderação"
      className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
    >
      <h2
        className="flex flex-wrap items-center gap-2 text-lg font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <ShieldCheck size={18} className="text-[var(--accent)]" aria-hidden />
        Segurança
        <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--gold)]">
          prévia do app real
        </span>
      </h2>
      <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
        Bloquear e denunciar funcionam de verdade nesta simulação e ficam
        salvos. No aplicativo de verdade, a denúncia entra na fila de
        moderação: a equipe olha o conteúdo, pode remover, advertir ou
        suspender a conta em caso repetido — e quem denunciou nunca é
        identificado para a outra pessoa.
      </p>

      <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
        Pessoas bloqueadas
      </h3>
      {blockedPeople.length === 0 ? (
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
          Ninguém bloqueado. Para bloquear, abra o perfil da pessoa e toque em
          “Bloquear” na parte de Segurança do perfil.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--border)]">
          {blockedPeople.map((person) => (
            <li key={person.id} className="flex items-center gap-2 py-2">
              <Ban size={16} className="shrink-0 text-[var(--danger)]" aria-hidden />
              {onOpenProfile ? (
                <button
                  type="button"
                  aria-label={`Ver perfil de ${person.name}, pessoa bloqueada`}
                  onClick={() => onOpenProfile(person.id)}
                  className="min-h-11 min-w-0 flex-1 truncate text-left text-base font-semibold"
                >
                  {person.name}
                </button>
              ) : (
                <span className="min-w-0 flex-1 truncate text-base font-semibold">
                  {person.name}
                </span>
              )}
              <button
                type="button"
                aria-label={`Desbloquear ${person.name}`}
                onClick={() => onUnblock(person.id)}
                className="flex min-h-11 shrink-0 items-center rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--accent)]"
              >
                Desbloquear
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
        Minhas denúncias
      </h3>
      {reports.length === 0 ? (
        <p className="mt-1.5 text-base leading-relaxed text-[var(--dim)]">
          Nenhuma denúncia enviada. Dá para denunciar pessoa no perfil dela e
          anúncio no cartão do Marketplace.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {[...reports].reverse().map((report) => (
            <li
              key={report.id}
              className="rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
            >
              <p className="flex flex-wrap items-center gap-2 text-base font-bold leading-snug">
                <Flag size={16} className="shrink-0 text-[var(--orange)]" aria-hidden />
                <span className="min-w-0">{report.targetLabel}</span>
                <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--gold)]">
                  {report.status}
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                {REPORT_KIND_LABEL[report.targetKind]} · {report.reason}
                {report.detail ? ` — “${report.detail}”` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-4 text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
        Anti-golpe no Marketplace
      </h3>
      <ul className="mt-2 space-y-1.5">
        {ANTI_SCAM_TIPS.map((tip) => (
          <li key={tip} className="flex gap-2 text-sm leading-relaxed">
            <TriangleAlert size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
