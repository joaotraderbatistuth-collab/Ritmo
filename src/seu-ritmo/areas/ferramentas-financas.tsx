/* Ferramentas → Finanças: saldo, gasto de hoje, resumo do mês, gasto por categoria com meta de gasto, recorrentes e lançamentos. Submódulo extraído de ferramentas.tsx em 20/12/2026, conteúdo idêntico; formulário e estado local continuam em Ferramentas e chegam por props. No aplicativo real, lê e grava em finance_entries/finance_budgets (areas/financas-regras.ts); perfil público nunca mostra finanças. */
import { revealCreateForm } from "./atalhos-criacao";
import { BlocosOrdenaveis } from "./blocos-ordenaveis";
import { BackPill, BotaoAdicionarTopo, TabHero, Toggle } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import type { SimState } from "./estado";
import { LabelEditor } from "./etiquetas";
import { recurringDueText, type BudgetStatus, type CategorySpending, type FinanceTotals, type MonthSummary, type UpcomingRecurring } from "./financas-regras";
import type { FinEntry } from "./financas-tipos";
import { formatBrazilianReal, formatSignedBrazilianReal } from "./formatacao";
import type { ToolView } from "./navegacao-e-voz";
import { reviewDateLabel } from "./revisao-regras";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_FINANCAS } from "./tutoriais";
import { AlertTriangle, Check, Heart, Pencil, Plus, Repeat, Target, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface FerramentasFinancasProps {
  setView: (v: ToolView) => void;
  finOpen: boolean;
  openNewEntry: () => void;
  finNotice: string | null;
  toolBlockOrder: (tool: string, defaults: readonly string[]) => string[];
  setToolBlockOrder: (tool: string, next: string[]) => void;
  totals: FinanceTotals;
  finSummary: MonthSummary;
  nextRecurring: UpcomingRecurring | null;
  categorySpending: CategorySpending[];
  categoryColors: string[];
  budgets: BudgetStatus[];
  state: SimState;
  budgetEditCategory: string | null;
  setBudgetEditCategory: Dispatch<SetStateAction<string | null>>;
  openBudgetEditor: (category: string) => void;
  budgetValue: string;
  setBudgetValue: Dispatch<SetStateAction<string>>;
  budgetError: string;
  saveBudget: () => void;
  removeBudget: (category: string) => void;
  recurring: { items: UpcomingRecurring[]; monthlyIn: number; monthlyOut: number; };
  editingId: string | null;
  finType: "in" | "out";
  setFinType: Dispatch<SetStateAction<"in" | "out">>;
  finAmount: string;
  setFinAmount: Dispatch<SetStateAction<string>>;
  finDesc: string;
  setFinDesc: Dispatch<SetStateAction<string>>;
  finCategory: string;
  setFinCategory: Dispatch<SetStateAction<string>>;
  newCatOpen: boolean;
  setNewCatOpen: Dispatch<SetStateAction<boolean>>;
  newCat: string;
  setNewCat: Dispatch<SetStateAction<string>>;
  addCategory: () => void;
  finAllLabels: string[];
  finLabels: string[];
  setFinLabels: Dispatch<SetStateAction<string[]>>;
  setFinAllLabels: Dispatch<SetStateAction<string[]>>;
  finRecurring: boolean;
  setFinRecurring: Dispatch<SetStateAction<boolean>>;
  finRecurDay: string;
  setFinRecurDay: Dispatch<SetStateAction<string>>;
  finError: string;
  saveEntry: () => void;
  setFinOpen: Dispatch<SetStateAction<boolean>>;
  setEditingId: Dispatch<SetStateAction<string | null>>;
  openEditEntry: (entry: FinEntry) => void;
  deletingEntryId: string | null;
  setDeletingEntryId: Dispatch<SetStateAction<string | null>>;
  deleteEntry: (id: string) => void;
  setFinanceLabels: (entryId: string, selected: string[], allLabels: string[]) => void;
  deleteRecurringEntry: (entry: FinEntry, mode: "only" | "stop") => void;
}

export function FerramentasFinancas({ setView, finOpen, openNewEntry, finNotice, toolBlockOrder, setToolBlockOrder, totals, finSummary, nextRecurring, categorySpending, categoryColors, budgets, state, budgetEditCategory, setBudgetEditCategory, openBudgetEditor, budgetValue, setBudgetValue, budgetError, saveBudget, removeBudget, recurring, editingId, finType, setFinType, finAmount, setFinAmount, finDesc, setFinDesc, finCategory, setFinCategory, newCatOpen, setNewCatOpen, newCat, setNewCat, addCategory, finAllLabels, finLabels, setFinLabels, setFinAllLabels, finRecurring, setFinRecurring, finRecurDay, setFinRecurDay, finError, saveEntry, setFinOpen, setEditingId, openEditEntry, deletingEntryId, setDeletingEntryId, deleteEntry, setFinanceLabels, deleteRecurringEntry }: FerramentasFinancasProps) {
    return (
      <main className="anim-rise pt-3">
        <BackPill onBack={() => setView("menu")} />
        <div className="mt-3">
          <TabHero
            why={POR_QUE_FAZER.financas}
            tutorial={TUTORIAL_FINANCAS}
            icon={Wallet}
            leftIcon={Heart}
            title="Finanças"
            subtitle="Seu dinheiro sem complicação: resumo do mês em cima, gráfico de para onde foi o dinheiro, metas de gasto por categoria e os recorrentes que repetem sozinhos, com aviso na véspera. Nunca aparece no perfil público."
          >
          </TabHero>
        </div>
        {!finOpen && (
          <BotaoAdicionarTopo
            label="Adicionar lançamento"
            ariaLabel="Adicionar lançamento: vai direto ao formulário de novo lançamento, gasto ou entrada"
            onClick={() => {
              openNewEntry();
              revealCreateForm("criar-lancamento", "fin-valor");
            }}
          />
        )}

          {finNotice && (
            <div role="status" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--green-soft)] px-4 py-3.5 text-[var(--green)]">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
              <p className="min-w-0 flex-1 text-base leading-snug">{finNotice}</p>
            </div>
          )}

        {/* blocos ordenáveis das Finanças (20/12/2026, depois):
            resumo, gráfico, metas de gasto, recorrentes e
            lançamentos trocam de lugar com a ordem salva;
            explicação e o botão Lançar de cima ficam fixos, e
            registrar/editar cai direto no formulário, onde o
            bloco estiver */}
        <BlocosOrdenaveis
          toolLabel="Finanças"
          order={toolBlockOrder("financas", ["resumo", "grafico", "metas-gasto", "recorrentes", "lancamentos"])}
          onOrderChange={(next) => setToolBlockOrder("financas", next)}
          blocks={[
            {
              id: "resumo",
              label: "Resumo do mês",
              node: (
                <>
        <section
          aria-label={`Saldo total ${formatBrazilianReal(totals.saldoAtual)}. Gasto de hoje: ${totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}. Resultado de ${totals.monthLabel}: entrou ${formatBrazilianReal(totals.entradasMes)}, saiu ${formatBrazilianReal(totals.saidasMes)}, resultado ${formatSignedBrazilianReal(totals.resultadoMes)}.`}
          className="mt-5 rounded-3xl bg-[var(--surface)] px-5 py-5 text-center"
        >
          <p className="text-sm font-medium text-[var(--dim)]">Saldo total</p>
          <p className={`mt-1 text-4xl font-extrabold ${totals.saldoAtual < 0 ? "text-[var(--danger)]" : ""}`} style={{ fontFamily: "var(--font-display)" }}>
            {formatBrazilianReal(totals.saldoAtual)}
          </p>
          <p className="mt-1.5 text-base text-[var(--dim)]">
            gasto hoje{" "}
            <span className={totals.gastoHoje > 0 ? "font-bold text-[var(--danger)]" : "font-bold"}>
              {totals.gastoHoje > 0 ? `−${formatBrazilianReal(totals.gastoHoje)}` : formatBrazilianReal(0)}
            </span>
          </p>
          <div className="mt-4 rounded-2xl bg-[var(--surface-2)] px-3 py-3">
            <p className="text-sm font-medium text-[var(--dim)]">
              Resultado de <span className="capitalize">{totals.monthLabel}</span>
            </p>
            <p
              className={`mt-0.5 text-2xl font-extrabold ${totals.resultadoMes < 0 ? "text-[var(--danger)]" : "text-[var(--green)]"}`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatSignedBrazilianReal(totals.resultadoMes)}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--green-soft)] px-3 py-3">
              <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--green)]">
                <TrendingUp size={16} aria-hidden /> Entrou no mês
              </p>
              <p className="mt-0.5 text-lg font-bold text-[var(--green)]">{formatBrazilianReal(totals.entradasMes)}</p>
            </div>
            <div className="rounded-2xl bg-[var(--surface-2)] px-3 py-3">
              <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--danger)]">
                <TrendingDown size={16} aria-hidden /> Saiu no mês
              </p>
              <p className="mt-0.5 text-lg font-bold text-[var(--danger)]">{formatBrazilianReal(totals.saidasMes)}</p>
            </div>
          </div>
            {/* resumo do mês em linguagem simples: quanto da renda já
                saiu, média por dia e onde mais gastou */}
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                <p className="text-base font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  {finSummary.spentShareOfIncome === null ? "—" : `${finSummary.spentShareOfIncome}%`}
                </p>
                <p className="mt-0.5 text-xs leading-tight text-[var(--dim)]">
                  do que entrou já saiu
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                <p className="text-base font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  {formatBrazilianReal(finSummary.avgOutPerDay)}
                </p>
                <p className="mt-0.5 text-xs leading-tight text-[var(--dim)]">
                  gasto médio por dia
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                <p className="text-base font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                  {finSummary.daysLeft} {finSummary.daysLeft === 1 ? "dia" : "dias"}
                </p>
                <p className="mt-0.5 text-xs leading-tight text-[var(--dim)]">
                  para fechar o mês
                </p>
              </div>
            </div>
            {finSummary.topCategory && (
              <p className="mt-3 text-sm text-[var(--dim)]">
                Maior gasto do mês:{" "}
                <span className="font-bold text-[var(--text)]">{finSummary.topCategory.category}</span>{" "}
                ({formatBrazilianReal(finSummary.topCategory.total)}, {finSummary.topCategory.share}% do que saiu).
              </p>
            )}
            {nextRecurring && (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-[var(--dim)]" role="status">
                <Repeat size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
                <span>
                  Próximo recorrente: {recurringDueText(nextRecurring)}
                </span>
              </p>
            )}
          </section>

                </>
              ),
            },
            {
              id: "grafico",
              label: "Para onde foi o dinheiro",
              node: (
                <>
          {/* para onde foi o dinheiro: gráfico simples de barras do
              gasto do mês por categoria, maior primeiro */}
          <section aria-label={`Para onde foi o dinheiro em ${totals.monthLabel}: gasto por categoria`} className="mt-6">
            <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Para onde foi o dinheiro
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Gasto de <span className="capitalize">{totals.monthLabel}</span> por categoria, do maior para o menor.
            </p>
            {categorySpending.length === 0 ? (
              <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-5 text-center text-base text-[var(--dim)]">
                Nenhum gasto lançado neste mês ainda. Quando lançar, o gráfico mostra aqui onde o dinheiro foi.
              </p>
            ) : (
              <ul className="mt-3 space-y-3 rounded-3xl bg-[var(--surface)] px-4 py-4">
                {categorySpending.map((item, index) => (
                  <li key={item.category}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-base font-semibold">{item.category}</span>
                      <span className="shrink-0 text-base font-bold">
                        {formatBrazilianReal(item.total)}{" "}
                        <span className="text-sm font-medium text-[var(--dim)]">· {item.share}%</span>
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface-2)]"
                      role="img"
                      aria-label={`${item.category}: ${formatBrazilianReal(item.total)} neste mês, ${item.share}% do gasto, em ${item.count} ${item.count === 1 ? "lançamento" : "lançamentos"}`}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, Math.round((item.total / (categorySpending[0]?.total ?? 1)) * 100))}%`,
                          background: categoryColors[index % categoryColors.length],
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
                </>
              ),
            },
            {
              id: "metas-gasto",
              label: "Metas de gasto",
              node: (
                <>
          {/* metas de gasto: limite mensal por categoria com barra do
              quanto já usou; avisa perto (80%) e quando passa */}
          <section aria-label="Metas de gasto do mês por categoria" className="mt-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              <Target size={20} className="text-[var(--accent)]" aria-hidden /> Metas de gasto
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Um limite por mês para a categoria que você quer segurar. A barra mostra quanto já usou e avisa quando chegar perto ou passar.
            </p>
            {budgets.some((b) => b.state === "passou") && (
              <p role="alert" className="mt-3 flex items-start gap-2.5 rounded-2xl bg-[var(--danger-fill)]/15 px-4 py-3.5 text-base leading-snug text-[#f0a08e]">
                <AlertTriangle size={20} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  Passou da meta em{" "}
                  {budgets.filter((b) => b.state === "passou").map((b) => `${b.category} (${formatBrazilianReal(-b.remaining)} acima)`).join(", ")}.
                </span>
              </p>
            )}
            <ul className="mt-3 space-y-2.5">
              {[...new Set([...state.categories, ...categorySpending.map((c) => c.category), ...budgets.map((b) => b.category)])].map((category) => {
                const budget = budgets.find((b) => b.category === category) ?? null;
                const spent = categorySpending.find((c) => c.category === category)?.total ?? 0;
                const editing = budgetEditCategory === category;
                return (
                  <li key={category} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-semibold">{category}</span>
                        <span className="block text-sm text-[var(--dim)]">
                          {budget
                            ? `${formatBrazilianReal(budget.spent)} de ${formatBrazilianReal(budget.limit)} neste mês · ${budget.usedShare}% da meta`
                            : spent > 0
                              ? `${formatBrazilianReal(spent)} neste mês · sem meta`
                              : "sem gasto neste mês · sem meta"}
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-expanded={editing}
                        aria-label={budget ? `Ajustar meta de gasto de ${category}, hoje ${formatBrazilianReal(budget.limit)} por mês` : `Definir meta de gasto para ${category}`}
                        onClick={() => (editing ? setBudgetEditCategory(null) : openBudgetEditor(category))}
                        className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3.5 py-2.5 text-sm font-bold text-[var(--accent)]"
                      >
                        <Pencil size={14} aria-hidden /> {budget ? "Ajustar" : "Definir meta"}
                      </button>
                    </div>
                    {budget && (
                      <>
                        <div
                          className="mt-2.5 h-3 overflow-hidden rounded-full bg-[var(--surface-2)]"
                          role="img"
                          aria-label={`Meta de ${category}: usou ${budget.usedShare}% de ${formatBrazilianReal(budget.limit)}${budget.state === "passou" ? `, passou ${formatBrazilianReal(-budget.remaining)}` : `, faltam ${formatBrazilianReal(budget.remaining)}`}`}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(3, budget.usedShare))}%`,
                              background: budget.state === "passou" ? "#e88a7a" : budget.state === "perto" ? "var(--gold)" : "var(--accent)",
                            }}
                          />
                        </div>
                        <p className={`mt-1.5 text-sm font-medium ${budget.state === "passou" ? "text-[var(--danger)]" : budget.state === "perto" ? "text-[var(--gold)]" : "text-[var(--dim)]"}`}>
                          {budget.state === "passou"
                            ? `Passou da meta: ${formatBrazilianReal(-budget.remaining)} acima do limite.`
                            : budget.state === "perto"
                              ? `Perto do limite: faltam só ${formatBrazilianReal(budget.remaining)} para o resto do mês.`
                              : `Dentro da meta: ainda pode gastar ${formatBrazilianReal(budget.remaining)}.`}
                        </p>
                      </>
                    )}
                    {editing && (
                      <div className="anim-rise mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5">
                        <label htmlFor={`meta-${category}`} className="block text-base font-semibold">
                          Limite mensal de {category} (R$)
                        </label>
                        <input
                          id={`meta-${category}`}
                          value={budgetValue}
                          onChange={(e) => setBudgetValue(e.target.value)}
                          inputMode="decimal"
                          placeholder="Ex.: 800"
                          className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-bold outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                        />
                        {budgetError && (
                          <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">{budgetError}</p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" onClick={saveBudget} className="flex-1 rounded-full bg-[var(--accent)] py-3 text-base font-bold text-[var(--on-accent)]">
                            Guardar meta
                          </button>
                          {budget && (
                            <button
                              type="button"
                              onClick={() => removeBudget(category)}
                              aria-label={`Remover meta de gasto de ${category}`}
                              className="flex-1 rounded-full bg-[var(--surface)] py-3 text-base font-semibold text-[var(--danger)]"
                            >
                              Tirar meta
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(event) => preserveScrollDuring(() => setBudgetEditCategory(null), event.currentTarget)}
                            className="flex-1 rounded-full bg-[var(--surface)] py-3 text-base font-semibold text-[var(--dim)]"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
                </>
              ),
            },
            {
              id: "recorrentes",
              label: "Recorrentes",
              node: (
                <>
          {/* recorrentes: tudo que entra/sai sozinho todo mês, com o
              próximo vencimento de cada um */}
          <section aria-label="Lançamentos recorrentes mensais" className="mt-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              <Repeat size={20} className="text-[var(--accent)]" aria-hidden /> Recorrentes
            </h2>
            {recurring.items.length === 0 ? (
              <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-5 text-center text-base leading-relaxed text-[var(--dim)]">
                Nenhum recorrente ainda. Ao lançar aluguel, assinatura ou salário, ligue “Recorrente todo mês” e ele repete sozinho, com aviso na véspera.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                  Todo mês, sozinho:{" "}
                  {recurring.monthlyIn > 0 && (
                    <>entra <span className="font-bold text-[var(--green)]">{formatBrazilianReal(recurring.monthlyIn)}</span></>
                  )}
                  {recurring.monthlyIn > 0 && recurring.monthlyOut > 0 && " e "}
                  {recurring.monthlyOut > 0 && (
                    <>sai <span className="font-bold text-[var(--danger)]">{formatBrazilianReal(recurring.monthlyOut)}</span></>
                  )}
                  . Próximo vencimento de cada um:
                </p>
                <ul className="mt-3 space-y-2.5">
                  {recurring.items.map((item) => (
                    <li
                      key={item.seriesId}
                      className="flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
                    >
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.type === "in" ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--surface-2)] text-[var(--danger)]"}`}>
                        {item.type === "in" ? <TrendingUp size={20} aria-hidden /> : <TrendingDown size={20} aria-hidden />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-semibold">{item.desc}</span>
                        <span className="block text-sm text-[var(--dim)]">
                          {item.category} · todo dia {item.recurDay} ·{" "}
                          {item.daysUntil <= 0 ? "vence hoje" : item.daysUntil === 1 ? "vence amanhã" : `em ${item.daysUntil} dias (${reviewDateLabel(item.dueDate, state.simDate).toLowerCase()})`}
                        </span>
                      </span>
                      <span className={`shrink-0 text-base font-bold ${item.type === "in" ? "text-[var(--green)]" : "text-[var(--danger)]"}`}>
                        {item.type === "in" ? "+" : "−"} {formatBrazilianReal(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
                </>
              ),
            },
            {
              id: "lancamentos",
              label: "Lançar e lançamentos",
              node: (
                <>
          {!finOpen ? (
            <button
              type="button"
              onClick={openNewEntry}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-lg font-extrabold text-[var(--on-accent)] shadow-[0_10px_30px_rgba(0,220,140,0.3)]"
              style={{ fontFamily: "var(--font-display)", paddingTop: 18, paddingBottom: 18 }}
            >
              <Plus size={22} strokeWidth={2.6} aria-hidden /> Lançar
            </button>
          ) : (
            <section id="criar-lancamento" aria-label={editingId ? "Editar lançamento" : "Novo lançamento"} className="mt-4 scroll-mt-32 rounded-3xl bg-[var(--surface)] px-4 py-4">
              <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                {editingId ? "Editar lançamento" : "Novo lançamento"}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Tipo do lançamento">
                <button
                  type="button"
                  aria-pressed={finType === "in"}
                  onClick={(event) => preserveScrollDuring(() => setFinType("in"), event.currentTarget)}
                  className={`flex items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold ${finType === "in" ? "bg-[var(--green-fill)] text-[#10240f]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
                >
                  <TrendingUp size={18} aria-hidden /> Entrou
                </button>
                <button
                  type="button"
                  aria-pressed={finType === "out"}
                  onClick={(event) => preserveScrollDuring(() => setFinType("out"), event.currentTarget)}
                  className={`flex items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold ${finType === "out" ? "bg-[var(--danger-fill)] text-[#2b0f08]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
                >
                  <TrendingDown size={18} aria-hidden /> Saiu
                </button>
              </div>
              <label htmlFor="fin-valor" className="mt-4 block text-base font-semibold">Valor (R$)</label>
              <input
                id="fin-valor"
                value={finAmount}
                onChange={(e) => setFinAmount(e.target.value)}
                inputMode="decimal"
                placeholder="0,00"
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3.5 text-xl font-bold outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
              />
              <label htmlFor="fin-desc" className="mt-4 block text-base font-semibold">
                O que foi? <span className="font-normal text-[var(--dim)]">(opcional)</span>
              </label>
              <input
                id="fin-desc"
                value={finDesc}
                onChange={(e) => setFinDesc(e.target.value)}
                maxLength={50}
                placeholder="Ex.: Mercado, salário, gasolina…"
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
              />
              <p className="mt-4 text-base font-semibold" id="fin-cat-label">Categoria</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="fin-cat-label">
                {state.categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={finCategory === cat}
                    onClick={(event) => preserveScrollDuring(() => setFinCategory(cat), event.currentTarget)}
                    className={`rounded-full px-4 py-2.5 text-base font-medium ${finCategory === cat ? "bg-[var(--accent)] font-bold text-[var(--on-accent)]" : "bg-[var(--surface-2)]"}`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  type="button"
                  aria-expanded={newCatOpen}
                  onClick={(event) => preserveScrollDuring(() => setNewCatOpen(!newCatOpen), event.currentTarget)}
                  className="flex items-center gap-1 rounded-full border border-dashed border-[var(--border)] px-4 py-2.5 text-base font-medium text-[var(--accent)]"
                >
                  <Plus size={16} aria-hidden /> Adicionar uma nova
                </button>
              </div>
              {newCatOpen && (
                <div className="mt-3 flex gap-2">
                  <label htmlFor="nova-categoria" className="sr-only">Nome da nova categoria</label>
                  <input
                    id="nova-categoria"
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    maxLength={30}
                    placeholder="Ex.: Estudos"
                    className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
                  />
                  <button type="button" onClick={addCategory} className="shrink-0 rounded-full bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--on-accent)]">
                    Adicionar
                  </button>
                </div>
              )}
              <p className="mt-4 text-base font-semibold">
                Etiquetas <span className="font-normal text-[var(--dim)]">(opcional, para achar na busca)</span>
              </p>
              <div className="mt-2">
                <LabelEditor
                  defaultOpen
                  allLabels={finAllLabels}
                  selected={finLabels}
                  itemLabel="o lançamento"
                  onChange={(selected, nextAll) => { setFinLabels(selected); setFinAllLabels(nextAll); }}
                />
              </div>
              <div className="mt-2 border-t border-[var(--border)]">
                <Toggle
                  label="Recorrente todo mês"
                  hint={
                    finType === "in"
                      ? "Ex.: salário. Entra sozinho nos próximos meses, sem lançar de novo."
                      : "Ex.: aluguel, assinatura. Sai sozinho nos próximos meses, sem lançar de novo."
                  }
                  value={finRecurring}
                  onChange={setFinRecurring}
                />
              </div>
              {finRecurring && (
                <div className="anim-rise">
                  <label htmlFor="fin-recur-dia" className="block text-base font-semibold">
                    Dia do mês
                  </label>
                  <input
                    id="fin-recur-dia"
                    type="number"
                    min={1}
                    max={31}
                    step={1}
                    inputMode="numeric"
                    value={finRecurDay}
                    onChange={(e) => setFinRecurDay(e.target.value)}
                    aria-label="Dia do mês em que a recorrência acontece, de 1 a 31"
                    className="mt-2 w-28 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base font-bold outline-none focus:border-[var(--accent)]"
                  />
                  <p className="mt-1.5 text-sm text-[var(--dim)]">
                    Frequência mensal: todo dia {finRecurDay || "…"} ele entra na lista e no saldo
                    sozinho, uma vez por mês.
                  </p>
                </div>
              )}
              {finError && (
                <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">{finError}</p>
              )}
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={saveEntry} className="flex-1 rounded-full bg-[var(--accent)] py-3.5 text-base font-bold text-[var(--on-accent)]">
                  {editingId ? "Guardar alterações" : "Lançar"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFinOpen(false);
                    setEditingId(null);
                  }}
                  className="flex-1 rounded-full bg-[var(--surface-2)] py-3.5 text-base font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </section>
          )}

          <section aria-label="Lançamentos recentes" className="mt-6">
            <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Lançamentos</h2>
            {state.finances.filter((f) => !f.skipped).length === 0 ? (
              <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-5 text-center text-base text-[var(--dim)]">
                Nenhum lançamento ainda. Toque em “+ Lançar” para registrar o primeiro.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {state.finances.filter((f) => !f.skipped).map((f) => (
                  <li
                    key={f.id}
                    className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] py-2 pl-4 pr-2"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditEntry(f)}
                        aria-label={`Editar lançamento ${f.desc}, ${f.type === "in" ? "entrou" : "saiu"} ${formatBrazilianReal(f.amount)}, categoria ${f.category}${f.recurring ? `, recorrente todo mês no dia ${f.recurDay}` : ""}`}
                        className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left"
                      >
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${f.type === "in" ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--surface-2)] text-[var(--danger)]"}`}>
                          {f.type === "in" ? <TrendingUp size={20} aria-hidden /> : <TrendingDown size={20} aria-hidden />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-base font-semibold">
                            <span className="truncate">{f.desc}</span>
                            {f.recurring && (
                              <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                                <Repeat size={12} aria-hidden /> mensal
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-sm text-[var(--dim)]">
                            {f.category} · {f.date ? reviewDateLabel(f.date, state.simDate).toLowerCase() : f.when}
                            {f.recurring ? ` · recorrente · todo dia ${f.recurDay}` : ""}
                            {f.date && f.date > state.simDate ? " · agendado, ainda não entrou no saldo" : ""}
                          </span>
                        </span>
                        <span className={`shrink-0 text-base font-bold ${f.type === "in" ? "text-[var(--green)]" : "text-[var(--danger)]"}`}>
                          {f.type === "in" ? "+" : "−"} {formatBrazilianReal(f.amount)}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={
                          f.recurring
                            ? `Excluir lançamento recorrente ${f.desc}: perguntar se é só esta ocorrência ou parar a recorrência`
                            : `Excluir lançamento ${f.desc}`
                        }
                        aria-expanded={f.recurring ? deletingEntryId === f.id : undefined}
                        onClick={() =>
                          f.recurring
                            ? setDeletingEntryId(deletingEntryId === f.id ? null : f.id)
                            : deleteEntry(f.id)
                        }
                        className="shrink-0 rounded-full bg-[var(--surface-2)] p-2.5 text-[var(--dim)]"
                      >
                        <Trash2 size={16} aria-hidden />
                      </button>
                    </div>
                    <div className="pb-2 pr-2 pt-1">
                      <LabelEditor
                        allLabels={state.labels}
                        selected={f.labels ?? []}
                        itemLabel={`o lançamento ${f.desc}`}
                        onChange={(selected, allLabels) =>
                          setFinanceLabels(f.id, selected, allLabels)
                        }
                      />
                    </div>
                    {f.recurring && deletingEntryId === f.id && (
                      <div
                        className="anim-rise mb-2 mr-2 mt-1 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5"
                        role="group"
                        aria-label={`Excluir ${f.desc}: só esta ocorrência ou parar a recorrência?`}
                      >
                        <p className="text-base font-semibold leading-snug">
                          Excluir “{f.desc}”: só esta ocorrência ou parar a recorrência?
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                          Só esta apaga este lançamento e a série continua todo mês no dia{" "}
                          {f.recurDay}. Parar apaga este e não gera mais nenhum — os anteriores
                          ficam no histórico.
                        </p>
                        <div className="mt-3 grid gap-2">
                          <button
                            type="button"
                            onClick={() => deleteRecurringEntry(f, "only")}
                            aria-label={`Excluir só esta ocorrência de ${f.desc} e manter a recorrência`}
                            className="rounded-full bg-[var(--accent)] py-3 text-base font-bold text-[var(--on-accent)]"
                          >
                            Só esta ocorrência
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRecurringEntry(f, "stop")}
                            aria-label={`Excluir esta ocorrência de ${f.desc} e parar a recorrência`}
                            className="rounded-full bg-[var(--danger-fill)] py-3 text-base font-bold text-[#2b0f08]"
                          >
                            Parar a recorrência
                          </button>
                          <button
                            type="button"
                            onClick={(event) => preserveScrollDuring(() => setDeletingEntryId(null), event.currentTarget)}
                            className="rounded-full bg-[var(--surface)] py-3 text-base font-semibold text-[var(--dim)]"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-[var(--dim)]">
              Toque para editar. Excluir recorrente pergunta: só esta ou parar a recorrência?
            </p>
          </section>
                </>
              ),
            },
          ]}
        />
      </main>
    );
}
