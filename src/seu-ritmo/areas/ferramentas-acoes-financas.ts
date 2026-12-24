/* Ferramentas → ações de Finanças: abrir novo lançamento/edição, categoria nova, meta de gasto por categoria, salvar lançamento (recorrente vale daqui pra frente) e excluir ocorrência ou série. Submódulo extraído de ferramentas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; estado do formulário continua em Ferramentas e chega por um objeto de entrada tipado. */
import { revealCreateForm } from "./atalhos-criacao";
import type { SimState } from "./estado";
import { financeTotals, recurringFirstDate } from "./financas-regras";
import type { FinEntry } from "./financas-tipos";
import { formatBrazilianReal, formatSignedBrazilianReal, simulationDateLabel } from "./formatacao";
import type { Dispatch, SetStateAction } from "react";

export interface CriarAcoesFinancasEntrada {
  setEditingId: Dispatch<SetStateAction<string | null>>;
  setFinAmount: Dispatch<SetStateAction<string>>;
  setFinDesc: Dispatch<SetStateAction<string>>;
  setFinType: Dispatch<SetStateAction<"in" | "out">>;
  setFinCategory: Dispatch<SetStateAction<string>>;
  state: SimState;
  setNewCatOpen: Dispatch<SetStateAction<boolean>>;
  setNewCat: Dispatch<SetStateAction<string>>;
  setFinError: Dispatch<SetStateAction<string>>;
  setFinLabels: Dispatch<SetStateAction<string[]>>;
  setFinAllLabels: Dispatch<SetStateAction<string[]>>;
  setFinRecurring: Dispatch<SetStateAction<boolean>>;
  setFinRecurDay: Dispatch<SetStateAction<string>>;
  setFinOpen: Dispatch<SetStateAction<boolean>>;
  newCat: string;
  setState: (s: SimState) => void;
  setBudgetEditCategory: Dispatch<SetStateAction<string | null>>;
  setBudgetValue: Dispatch<SetStateAction<string>>;
  setBudgetError: Dispatch<SetStateAction<string>>;
  budgetEditCategory: string | null;
  budgetValue: string;
  setFinNotice: Dispatch<SetStateAction<string | null>>;
  finAmount: string;
  finDesc: string;
  finCategory: string;
  finRecurDay: string;
  finRecurring: boolean;
  editingId: string | null;
  finAllLabels: string[];
  finType: "in" | "out";
  finLabels: string[];
  setDeletingEntryId: Dispatch<SetStateAction<string | null>>;
}

export function criarAcoesFinancas({ setEditingId, setFinAmount, setFinDesc, setFinType, setFinCategory, state, setNewCatOpen, setNewCat, setFinError, setFinLabels, setFinAllLabels, setFinRecurring, setFinRecurDay, setFinOpen, newCat, setState, setBudgetEditCategory, setBudgetValue, setBudgetError, budgetEditCategory, budgetValue, setFinNotice, finAmount, finDesc, finCategory, finRecurDay, finRecurring, editingId, finAllLabels, finType, finLabels, setDeletingEntryId }: CriarAcoesFinancasEntrada) {
  function openNewEntry() {
    setEditingId(null);
    setFinAmount("");
    setFinDesc("");
    setFinType("out");
    setFinCategory(state.categories[0] ?? "Alimentação");
    setNewCatOpen(false);
    setNewCat("");
    setFinError("");
    setFinLabels([]);
    setFinAllLabels(state.labels);
    setFinRecurring(false);
    setFinRecurDay(String(Number(state.simDate.slice(8, 10))));
    setFinOpen(true);
  }

  function openEditEntry(entry: FinEntry) {
    setEditingId(entry.id);
    setFinAmount(entry.amount.toFixed(2).replace(".", ","));
    setFinDesc(entry.desc);
    setFinType(entry.type);
    setFinCategory(entry.category);
    setNewCatOpen(false);
    setNewCat("");
    setFinError("");
    setFinLabels(entry.labels ?? []);
    setFinAllLabels(state.labels);
    setFinRecurring(entry.recurring === true);
    setFinRecurDay(String(entry.recurDay ?? Number(state.simDate.slice(8, 10))));
    setFinOpen(true);
    /* clicou em editar/registrar: cai direto no formulário */
    revealCreateForm("criar-lancamento", "fin-valor");
  }

  function addCategory() {
    const name = newCat.trim();
    if (!name) {
      setFinError("Escreva o nome da nova categoria.");
      return;
    }
    if (!state.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setState({ ...state, categories: [...state.categories, name] });
    }
    setFinCategory(name);
    setNewCat("");
    setNewCatOpen(false);
    setFinError("");
  }

  /* meta de gasto mensal da categoria: definir, ajustar ou tirar.
     Valor vazio/zero não salva sem dizer por quê */
  function openBudgetEditor(category: string) {
    const current = state.financeBudgets?.[category];
    setBudgetEditCategory(category);
    setBudgetValue(current ? String(current).replace(".", ",") : "");
    setBudgetError("");
  }

  function saveBudget() {
    if (!budgetEditCategory) return;
    const raw = budgetValue.trim().replace(/\s/g, "");
    const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
    const limit = Number(normalized);
    if (!raw || !Number.isFinite(limit) || limit <= 0) {
      setBudgetError("Escreva um limite maior que zero, ex.: 800 ou 1.200,50.");
      return;
    }
    const rounded = Math.round(limit * 100) / 100;
    setState({
      ...state,
      financeBudgets: { ...(state.financeBudgets ?? {}), [budgetEditCategory]: rounded },
    });
    setBudgetEditCategory(null);
    setBudgetError("");
    setFinNotice(
      `Meta de gasto definida: ${budgetEditCategory} até ${formatBrazilianReal(rounded)} por mês. A barra avisa quando chegar perto e se passar.`,
    );
  }

  function removeBudget(category: string) {
    const next = { ...(state.financeBudgets ?? {}) };
    delete next[category];
    setState({ ...state, financeBudgets: next });
    setBudgetEditCategory(null);
    setBudgetError("");
    setFinNotice(`Meta de gasto de ${category} removida. Os lançamentos continuam iguais.`);
  }

  function saveEntry() {
    const raw = finAmount.trim().replace(/\s/g, "");
    const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
    const amount = Number(normalized);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFinError("Informe um valor maior que zero, ex.: 49,90.");
      return;
    }
    const desc = finDesc.trim() || finCategory;
    const recurDay = Number(finRecurDay);
    if (finRecurring && (!Number.isInteger(recurDay) || recurDay < 1 || recurDay > 31)) {
      setFinError("Informe o dia do mês da recorrência, de 1 a 31.");
      return;
    }
    if (editingId) {
      const edited = state.finances.find((f) => f.id === editingId);
      const seriesId = edited?.recurId ?? edited?.id;
      setState({
        ...state,
        labels: finAllLabels,
        finances: state.finances.map((f) => {
          const inSeries = seriesId !== undefined && (f.recurId ?? f.id) === seriesId;
          if (f.id === editingId) {
            return {
              ...f,
              desc,
              amount,
              type: finType,
              category: finCategory,
              labels: finLabels,
              recurring: finRecurring ? true : undefined,
              recurDay: finRecurring ? recurDay : undefined,
              recurId: finRecurring ? (f.recurId ?? f.id) : f.recurId,
            };
          }
          /* edição de recorrente vale para a série daqui pra frente;
             desligar a recorrência para de gerar nos próximos meses */
          if (inSeries && edited?.recurring) {
            if (!finRecurring) return { ...f, recurring: undefined, recurDay: undefined };
            if (!f.date || f.date >= state.simDate) {
              return { ...f, desc, amount, type: finType, category: finCategory, recurDay };
            }
          }
          return f;
        }),
      });
      setFinNotice(
        finRecurring
          ? `“${desc}” recorrente: repete todo mês no dia ${recurDay}, sem você lançar de novo.`
          : `“${desc}” atualizado.`,
      );
    } else {
      const entryId = `f-${Date.now()}`;
      /* mesma regra da voz: dia futuro neste mês registra a série
         sem lançar hoje; a primeira ocorrência entra no dia certo */
      const first = finRecurring
        ? recurringFirstDate(state.simDate, recurDay)
        : { date: state.simDate, future: false };
      const entry: FinEntry = {
        id: entryId,
        desc,
        amount,
        type: finType,
        category: finCategory,
        labels: finLabels,
        when: first.future ? first.date : "hoje",
        date: first.date,
        recurring: finRecurring ? true : undefined,
        recurDay: finRecurring ? recurDay : undefined,
        recurId: finRecurring ? entryId : undefined,
      };
      const finances = [entry, ...state.finances];
      setState({ ...state, labels: finAllLabels, finances });
      const novoTotals = financeTotals(finances, state.simDate);
      setFinNotice(
        finRecurring
          ? first.future
            ? `Recorrência registrada: ${formatBrazilianReal(amount)} (${desc}), todo mês no dia ${recurDay}, sem lançar hoje — a primeira ${finType === "in" ? "entrada" : "saída"} é em ${simulationDateLabel(first.date)}, com aviso na véspera. Saldo atual segue ${formatBrazilianReal(novoTotals.saldoAtual)}.`
            : `Lançado: ${finType === "in" ? "entrou" : "saiu"} ${formatBrazilianReal(amount)} (${desc}), recorrente todo mês no dia ${recurDay}. Saldo atual ${formatBrazilianReal(novoTotals.saldoAtual)}; ${novoTotals.monthLabel}: ${formatSignedBrazilianReal(novoTotals.resultadoMes)}.`
          : `Lançado: ${finType === "in" ? "entrou" : "saiu"} ${formatBrazilianReal(amount)} (${desc}). Saldo atual ${formatBrazilianReal(novoTotals.saldoAtual)}; ${novoTotals.monthLabel}: ${formatSignedBrazilianReal(novoTotals.resultadoMes)}.`,
      );
    }
    setFinOpen(false);
    setEditingId(null);
  }

  function deleteEntry(id: string) {
    setState({ ...state, finances: state.finances.filter((f) => f.id !== id) });
    if (editingId === id) {
      setFinOpen(false);
      setEditingId(null);
    }
  }

  /* excluir ocorrência recorrente: "só esta" apaga este lançamento e a
     série continua nos próximos meses; "parar a recorrência" apaga
     este e desliga a série, mantendo os lançamentos anteriores */
  function deleteRecurringEntry(entry: FinEntry, mode: "only" | "stop") {
    const seriesId = entry.recurId ?? entry.id;
    const finances =
      mode === "only"
        ? state.finances.map((f) => (f.id === entry.id ? { ...f, skipped: true } : f))
        : state.finances
            .filter((f) => f.id !== entry.id)
            .map((f) =>
              (f.recurId ?? f.id) === seriesId
                ? { ...f, recurring: undefined, recurDay: undefined, recurId: undefined, auto: undefined }
                : f,
            );
    setState({ ...state, finances });
    setDeletingEntryId(null);
    if (editingId === entry.id) {
      setFinOpen(false);
      setEditingId(null);
    }
    setFinNotice(
      mode === "stop"
        ? `Excluí esta ocorrência de “${entry.desc}” e parei a recorrência. Os lançamentos anteriores ficam no histórico, sem gerar novos.`
        : `Excluí só esta ocorrência de “${entry.desc}”. A recorrência continua todo mês no dia ${entry.recurDay ?? ""}, sem lançar de novo neste mês.`,
    );
  }
  return { openNewEntry, openEditEntry, addCategory, openBudgetEditor, saveBudget, removeBudget, saveEntry, deleteEntry, deleteRecurringEntry };
}
