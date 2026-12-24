/* Área: finanças — tipo do lançamento. No aplicativo real: `finance_entries` e `recurring_series`, sempre privados do dono. */
export interface FinEntry {
  id: string;
  desc: string;
  amount: number;
  type: "in" | "out";
  category: string;
  when: string;
  /* dia do lançamento (YYYY-MM-DD), para o "hoje/ontem" acompanhar o
     tempo da simulação quando ela avança */
  date?: string;
  /* recorrente mensal: repete todo mês no recurDay, gerado sozinho
     nas viradas de dia/mês da simulação, sem lançamento manual */
  recurring?: boolean;
  recurDay?: number;
  /* série da recorrência (id do lançamento original) */
  recurId?: string;
  /* ocorrência excluída com "só esta": some da lista e dos totais,
     mas mantém a série viva para gerar os próximos meses */
  labels?: string[];
  skipped?: boolean;
  /* ocorrência gerada automaticamente pela recorrência */
  auto?: boolean;
}

/* etapa do quadro: as três de sempre (todo/doing/done) mais as que a
   pessoa criar em cada quadro. "done" continua sendo a etapa final
   que conclui tarefa e alimenta a missão. */
