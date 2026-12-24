/* Área: conectores — Google Agenda, Google Sheets e Strava.
   A régua mora aqui (o que cada conector traz e como o arquivo
   que a pessoa joga é lido); quem grava no estado único é o App,
   como nas outras áreas. Nesta simulação a conexão é prévia do
   aplicativo de verdade: conectar traz compromissos e gastos de
   exemplo, rotulados, e o caminho real já funciona por arquivo —
   .ics exportado do Google Agenda e CSV baixado do Google
   Sheets entram de verdade, com deduplicação. No aplicativo
   real, cada conector liga por OAuth na conta da pessoa e
   sincroniza sozinho; compromisso vira tabela `calendar_events`,
   lançamento importado continua em `finances` com a origem
   marcada, e a conexão guarda conta, última sincronização e
   permissões por conector. */
import { addDaysKey } from "./formatacao";

/* compromisso vindo do Google Agenda (exemplo da prévia ou
   arquivo .ics que a pessoa importou) */
export interface ConnectorEvent {
  id: string;
  title: string;
  /* dia do compromisso (YYYY-MM-DD) */
  date: string;
  /* hora "HH:MM", ou null quando é o dia todo */
  time: string | null;
  /* agenda de origem: Pessoal, Trabalho, Família… */
  calendar: string;
  place?: string | null;
  source: "google-exemplo" | "google-arquivo";
}

/* linha de planilha de gastos pronta para virar lançamento nas
   Finanças */
export interface SheetImportRow {
  desc: string;
  amount: number;
  type: "in" | "out";
  category: string;
  /* dia do lançamento (YYYY-MM-DD) */
  date: string;
  /* identidade fixa quando a linha é de exemplo: importar o
     exemplo em outro dia não duplica, mesmo com a data mudando */
  id?: string;
}

function hashKey(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
}

/* compromissos de exemplo da prévia do Google Agenda, sempre
   relativos ao dia da simulação para nunca nascerem vencidos */
export function exampleCalendarEvents(simDate: string): ConnectorEvent[] {
  return [
    {
      id: "google-exemplo-reuniao",
      title: "Reunião com a equipe",
      date: addDaysKey(simDate, 1),
      time: "10:00",
      calendar: "Trabalho",
      source: "google-exemplo",
    },
    {
      id: "google-exemplo-dentista",
      title: "Dentista",
      date: addDaysKey(simDate, 2),
      time: "14:30",
      calendar: "Pessoal",
      source: "google-exemplo",
    },
    {
      id: "google-exemplo-aniversario",
      title: "Aniversário em família",
      date: addDaysKey(simDate, 4),
      time: null,
      calendar: "Família",
      source: "google-exemplo",
    },
    {
      id: "google-exemplo-corrida",
      title: "Corrida com a turma",
      date: addDaysKey(simDate, 6),
      time: "07:00",
      calendar: "Pessoal",
      source: "google-exemplo",
    },
  ];
}

/* próximos compromissos (de hoje em diante), em ordem */
export function upcomingConnectorEvents(
  events: ConnectorEvent[] | undefined,
  simDate: string,
): ConnectorEvent[] {
  return [...(events ?? [])]
    .filter((event) => event.date >= simDate)
    .sort((a, b) =>
      `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`),
    );
}

/* junta compromissos novos sem repetir os que já estão */
export function mergeConnectorEvents(
  existing: ConnectorEvent[] | undefined,
  incoming: ConnectorEvent[],
): { events: ConnectorEvent[]; added: number } {
  const byId = new Map<string, ConnectorEvent>();
  for (const event of existing ?? []) byId.set(event.id, event);
  let added = 0;
  for (const event of incoming) {
    if (!byId.has(event.id)) added += 1;
    byId.set(event.id, event);
  }
  const events = [...byId.values()]
    .sort((a, b) =>
      `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`),
    )
    .slice(-300);
  return { events, added };
}

/* leitura segura do campo salvo: estado antigo abre sem ele */
export function sanitizeConnectorEvents(raw: unknown): ConnectorEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (event): event is ConnectorEvent =>
        Boolean(event) &&
        typeof event === "object" &&
        typeof (event as ConnectorEvent).id === "string" &&
        typeof (event as ConnectorEvent).title === "string" &&
        typeof (event as ConnectorEvent).date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test((event as ConnectorEvent).date),
    )
    .map((event) => ({
      id: event.id,
      title: event.title.slice(0, 120),
      date: event.date,
      time:
        typeof event.time === "string" && /^\d{2}:\d{2}$/.test(event.time)
          ? event.time
          : null,
      calendar:
        typeof event.calendar === "string" && event.calendar.trim()
          ? event.calendar.slice(0, 40)
          : "Google Agenda",
      place:
        typeof event.place === "string" && event.place.trim()
          ? event.place.slice(0, 80)
          : null,
      source:
        event.source === "google-exemplo"
          ? ("google-exemplo" as const)
          : ("google-arquivo" as const),
    }))
    .slice(-300);
}

/* arquivo .ics exportado do Google Agenda: lê título, dia, hora
   e lugar de cada compromisso, incluindo evento repetido
   (RRULE diária, semanal, mensal ou anual, com INTERVAL, COUNT
   e UNTIL) e as exceções (EXDATE e ocorrência remarcada). Sem
   fim declarado, a repetição entra até 2 anos do início, para
   não encher a agenda para sempre. */
export function parseIcsEvents(text: string): ConnectorEvent[] {
  const unfolded = text.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "");
  const blocks = unfolded.split(/BEGIN:VEVENT/i).slice(1);
  const unescape = (value: string) =>
    value
      .replace(/\\n/gi, " ")
      .replace(/\\,/g, ",")
      .replace(/\\;/g, ";")
      .replace(/\\\\/g, "\\")
      .trim();
  interface RawEvent {
    uid: string;
    title: string;
    place: string | null;
    start: { date: string; time: string | null };
    rrule: string | null;
    exdates: Set<string>;
    recurrenceId: string | null;
  }
  const raw: RawEvent[] = [];
  for (const block of blocks) {
    const body = block.split(/END:VEVENT/i)[0] ?? "";
    const field = (name: string): string | null => {
      const match = body.match(
        new RegExp(`^${name}(?:;[^:\\n]*)?:(.*)$`, "im"),
      );
      return match?.[1]?.trim() ?? null;
    };
    const fields = (name: string): string[] =>
      [...body.matchAll(new RegExp(`^${name}(?:;[^:\\n]*)?:(.*)$`, "gim"))].map(
        (match) => (match[1] ?? "").trim(),
      );
    const title = field("SUMMARY");
    const start = field("DTSTART");
    if (!title || !start) continue;
    const parsed = parseIcsDate(start);
    if (!parsed) continue;
    const exdates = new Set<string>();
    for (const line of fields("EXDATE")) {
      for (const value of line.split(",")) {
        const ex = parseIcsDate(value.trim());
        if (ex) exdates.add(`${ex.date} ${ex.time ?? ""}`);
      }
    }
    const recurrenceRaw = field("RECURRENCE-ID");
    const recurrence = recurrenceRaw ? parseIcsDate(recurrenceRaw) : null;
    const place = field("LOCATION");
    raw.push({
      uid: field("UID") ?? "",
      title: unescape(title).slice(0, 120),
      place: place ? unescape(place).slice(0, 80) : null,
      start: parsed,
      rrule: field("RRULE"),
      exdates,
      recurrenceId: recurrence ? `${recurrence.date} ${recurrence.time ?? ""}` : null,
    });
  }
  /* ocorrência remarcada: a data original sai da repetição e só
     a nova entra */
  const movedOriginals = new Map<string, Set<string>>();
  for (const event of raw) {
    if (event.recurrenceId && event.uid) {
      const set = movedOriginals.get(event.uid) ?? new Set<string>();
      set.add(event.recurrenceId);
      movedOriginals.set(event.uid, set);
    }
  }
  const byId = new Map<string, ConnectorEvent>();
  for (const event of raw) {
    const skip = new Set([
      ...event.exdates,
      ...(event.uid ? (movedOriginals.get(event.uid) ?? []) : []),
    ]);
    const occurrences = event.rrule
      ? expandRrule(event.start, event.rrule)
      : [event.start];
    for (const occurrence of occurrences) {
      if (!event.recurrenceId && skip.has(`${occurrence.date} ${occurrence.time ?? ""}`)) {
        continue;
      }
      const id = `google-arquivo-${hashKey(`${event.title}|${occurrence.date}|${occurrence.time ?? ""}`)}`;
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          title: event.title,
          date: occurrence.date,
          time: occurrence.time,
          calendar: "Google Agenda",
          place: event.place,
          source: "google-arquivo",
        });
      }
      if (byId.size >= 300) break;
    }
    if (byId.size >= 300) break;
  }
  return [...byId.values()].sort((a, b) =>
    `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`),
  );
}

/* repete o compromisso conforme a regra do arquivo: diária,
   semanal, mensal ou anual, respeitando intervalo, quantidade
   (COUNT) e data final (UNTIL) */
function expandRrule(
  start: { date: string; time: string | null },
  rrule: string,
): { date: string; time: string | null }[] {
  const parts = new Map<string, string>();
  for (const piece of rrule.split(";")) {
    const [key, value] = piece.split("=");
    if (key && value) parts.set(key.trim().toUpperCase(), value.trim().toUpperCase());
  }
  const freq = parts.get("FREQ");
  if (freq !== "DAILY" && freq !== "WEEKLY" && freq !== "MONTHLY" && freq !== "YEARLY") {
    return [start];
  }
  const interval = Math.max(1, Number(parts.get("INTERVAL")) || 1);
  const count = Number(parts.get("COUNT")) || null;
  const untilRaw = parts.get("UNTIL");
  const until = untilRaw ? parseIcsDate(untilRaw) : null;
  const [y = 1970, m = 1, d = 1] = start.date.split("-").map(Number);
  const limit = new Date(Date.UTC(y + 2, m - 1, d));
  const occurrences: { date: string; time: string | null }[] = [];
  for (let i = 0; i < 400; i += 1) {
    let date: Date;
    if (freq === "DAILY") date = new Date(Date.UTC(y, m - 1, d + i * interval));
    else if (freq === "WEEKLY") date = new Date(Date.UTC(y, m - 1, d + i * 7 * interval));
    else if (freq === "MONTHLY") {
      /* dia 31 em mês curto cai no último dia do mês */
      const target = new Date(Date.UTC(y, m - 1 + i * interval, 1));
      const lastDay = new Date(
        Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
      ).getUTCDate();
      date = new Date(
        Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(d, lastDay)),
      );
    } else date = new Date(Date.UTC(y + i * interval, m - 1, d));
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateKey = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
    if (until && dateKey > until.date) break;
    if (!until && !count && date.getTime() > limit.getTime()) break;
    occurrences.push({ date: dateKey, time: start.time });
    if (count && occurrences.length >= count) break;
  }
  return occurrences.length > 0 ? occurrences : [start];
}

function parseIcsDate(
  value: string,
): { date: string; time: string | null } | null {
  const match = value
    .trim()
    .match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
  if (!match) return null;
  const [, year, month, day, hour, minute, , utc] = match;
  if (!year || !month || !day) return null;
  if (hour === undefined || minute === undefined) {
    return { date: `${year}-${month}-${day}`, time: null };
  }
  if (utc) {
    const instant = new Date(
      Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute),
      ),
    );
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      date: `${instant.getFullYear()}-${pad(instant.getMonth() + 1)}-${pad(instant.getDate())}`,
      time: `${pad(instant.getHours())}:${pad(instant.getMinutes())}`,
    };
  }
  return { date: `${year}-${month}-${day}`, time: `${hour}:${minute}` };
}

/* planilha de exemplo da prévia do Google Sheets, relativa ao
   dia da simulação */
export function exampleSheetRows(simDate: string): SheetImportRow[] {
  return [
    { id: "sheets-exemplo-salario", desc: "Salário (planilha)", amount: 4500, type: "in", category: "Trabalho", date: addDaysKey(simDate, -4) },
    { id: "sheets-exemplo-mercado", desc: "Mercado (planilha)", amount: 412.35, type: "out", category: "Alimentação", date: addDaysKey(simDate, -2) },
    { id: "sheets-exemplo-combustivel", desc: "Combustível (planilha)", amount: 200, type: "out", category: "Transporte", date: addDaysKey(simDate, -1) },
    { id: "sheets-exemplo-streaming", desc: "Streaming (planilha)", amount: 39.9, type: "out", category: "Lazer", date: simDate },
    { id: "sheets-exemplo-farmacia", desc: "Farmácia (planilha)", amount: 87.5, type: "out", category: "Saúde", date: simDate },
  ];
}

/* chave de deduplicação do lançamento importado: importar a
   mesma planilha de novo não duplica nada nas Finanças */
export function sheetRowId(row: SheetImportRow): string {
  if (row.id) return row.id;
  return `sheets-${hashKey(
    `${row.date}|${row.desc.trim().toLowerCase()}|${row.amount.toFixed(2)}|${row.type}`,
  )}`;
}

function normalizeHeader(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i] ?? "";
    if (quoted) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseSheetDate(value: string, fallbackDate: string): string | null {
  const clean = value.trim();
  /* data que não existe (31/02, mês 13) não entra como está:
     cai no dia da importação em vez de quebrar as Finanças */
  const realDate = (year: string, month: string, day: string): string | null => {
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    return date.getUTCFullYear() === Number(year) &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
      ? `${year}-${month}-${day}`
      : null;
  };
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return realDate(iso[1] ?? "", iso[2] ?? "", iso[3] ?? "");
  const br = clean.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?/);
  if (br) {
    const day = (br[1] ?? "").padStart(2, "0");
    const month = (br[2] ?? "").padStart(2, "0");
    const rawYear = br[3] ?? fallbackDate.slice(0, 4);
    const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
    return realDate(year, month, day);
  }
  return null;
}

function parseSheetAmount(value: string): number | null {
  let clean = value.replace(/R\$/gi, "").replace(/\s/g, "").trim();
  if (!clean) return null;
  let negative = false;
  if (/^\(.*\)$/.test(clean)) {
    negative = true;
    clean = clean.slice(1, -1);
  }
  if (clean.startsWith("-")) {
    negative = true;
    clean = clean.slice(1);
  }
  if (clean.includes(",")) {
    clean = clean.replace(/\./g, "").replace(",", ".");
  }
  const amount = Number(clean);
  if (!Number.isFinite(amount) || amount === 0) return null;
  return negative ? -Math.abs(amount) : amount;
}

/* planilha de gastos em CSV (o arquivo que o Google Sheets baixa
   em Arquivo → Baixar → CSV): colunas data, descrição, valor,
   categoria e tipo, em português ou inglês, separadas por ; ou
   ,. O sinal manda: valor negativo é sempre gasto, mesmo com
   tipo "entrada" escrito. Se a planilha usa negativo para gasto,
   positivo sem tipo é entrada (extrato); se nenhum valor é
   negativo e não há tipo, positivo conta como gasto, porque a
   planilha é de gastos. Linha sem descrição ou sem valor é
   pulada. */
export function parseSheetCsv(
  text: string,
  fallbackDate: string,
): SheetImportRow[] {
  const lines = text
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length === 0) return [];
  const first = lines[0] ?? "";
  const delimiter =
    (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0)
      ? ";"
      : ",";
  const header = splitCsvLine(first, delimiter).map(normalizeHeader);
  const findColumn = (names: string[]) =>
    header.findIndex((cell) => names.includes(cell));
  const dateCol = findColumn(["data", "date", "dia", "vencimento"]);
  const descCol = findColumn([
    "descricao",
    "description",
    "historico",
    "lancamento",
    "nome",
    "gasto",
    "item",
  ]);
  const amountCol = findColumn(["valor", "amount", "preco", "total", "quantia"]);
  const categoryCol = findColumn(["categoria", "category", "grupo"]);
  const typeCol = findColumn(["tipo", "type", "entrada/saida", "natureza"]);
  const hasHeader = descCol >= 0 && amountCol >= 0;
  const columns = hasHeader
    ? { date: dateCol, desc: descCol, amount: amountCol, category: categoryCol, type: typeCol }
    : { date: 0, desc: 1, amount: 2, category: 3, type: 4 };
  interface RawRow {
    desc: string;
    rawAmount: number;
    typeText: string;
    category: string;
    date: string;
  }
  const rawRows: RawRow[] = [];
  for (const line of lines.slice(hasHeader ? 1 : 0)) {
    const cells = splitCsvLine(line, delimiter);
    const desc = (cells[columns.desc] ?? "").trim().slice(0, 80);
    const rawAmount = parseSheetAmount(cells[columns.amount] ?? "");
    if (!desc || rawAmount === null) continue;
    rawRows.push({
      desc,
      rawAmount,
      typeText:
        columns.type >= 0 ? normalizeHeader(cells[columns.type] ?? "") : "",
      category:
        columns.category >= 0
          ? (cells[columns.category] ?? "").trim().slice(0, 40)
          : "",
      date:
        (columns.date >= 0
          ? parseSheetDate(cells[columns.date] ?? "", fallbackDate)
          : null) ?? fallbackDate,
    });
    if (rawRows.length >= 500) break;
  }
  /* planilha que usa negativo para gasto: positivo sem tipo é
     entrada; planilha só de valores positivos: positivo sem
     tipo é gasto */
  const usesNegative = rawRows.some((row) => row.rawAmount < 0);
  return rawRows.map((row) => {
    const explicitIn =
      row.typeText.startsWith("entrada") ||
      row.typeText.startsWith("receita") ||
      row.typeText === "in" ||
      row.typeText === "+";
    const explicitOut =
      row.typeText.startsWith("saida") ||
      row.typeText.startsWith("gasto") ||
      row.typeText.startsWith("despesa") ||
      row.typeText === "out" ||
      row.typeText === "-";
    const type: "in" | "out" =
      row.rawAmount < 0
        ? "out"
        : explicitIn
          ? "in"
          : explicitOut
            ? "out"
            : usesNegative
              ? "in"
              : "out";
    return {
      desc: row.desc,
      amount: Math.round(Math.abs(row.rawAmount) * 100) / 100,
      type,
      category: row.category || "Outros",
      date: row.date,
    };
  });
}
