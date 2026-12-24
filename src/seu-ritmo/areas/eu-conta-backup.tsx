/* Eu — Minha conta: conectores e backup (exportar/importar). Separado de eu-configuracoes.tsx na auditoria de 20/12/2026, sem mudar visual nem comportamento; a régua de cada conector mora em areas/conectores.ts. */
import { contaReal, irParaAssinatura } from "./conta-real";
import {
rawStateIsIntact
} from "./compartilhado";
import {
type SheetImportRow,
exampleCalendarEvents,
exampleSheetRows,
mergeConnectorEvents,
parseIcsEvents,
parseSheetCsv,
sheetRowId,
upcomingConnectorEvents
} from "./conectores";
import { type AppMode, isSimpleMode, type SimState } from "./estado";
import {
type FinEntry
} from "./financas-tipos";
import {
shortDateLabel
} from "./quadros-regras";
import {
parseState
} from "./simulacao-estado";
import {
Activity,
Bell,
CalendarDays,
ChevronRight,
Plug,
RefreshCw,
Table2,
Upload,
Wallet
} from "lucide-react";
import {
useRef,
useState
} from "react";

/* Conectores e backup da conta, no Eu, aba Geral, em Minha conta
   (Personalização fora do Geral, a pedido do Maurício;
   Afiliados ganhou entrada própria no Geral em 20/12/2026;
   área de conectores pedida em 18/12/2026:
   Google Agenda, Google Sheets e Strava, com atalho também na
   Personalização). É prévia do aplicativo de verdade: conectar
   traz exemplo rotulado e o caminho real já funciona por arquivo
   (.ics do Google Agenda, CSV do Google Sheets); aqui nada sai do
   aparelho nem é cobrado, e o backup exporta/importa tudo. A
   régua de cada conector mora em areas/conectores.ts. */
export function ContaConexoesBackup({
  state,
  setState,
  onToggleStrava,
  onSyncStrava,
  onGoFinancas,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onToggleStrava: () => string;
  onSyncStrava: () => string;
  onGoFinancas: () => void;
  /* assinar ativa o Completo; cancelar volta ao Simples */
  onSetAppMode?: (mode: AppMode) => void;
}) {
  const simpleMode = isSimpleMode(state);
  const [backupNote, setBackupNote] = useState<string | null>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  /* conectores simulados (Google Agenda, Google Sheets, Strava,
     notificações e pagamento): o fluxo
     do aplicativo de verdade, sem sair do aparelho e sem cobrança */
  const connections = state.connections ?? {
    notifications: false,
    calendar: false,
    payment: false,
    plan: null,
    paymentMethod: null,
    sheets: false,
    sheetsName: null,
    sheetsLastImport: null,
    calendarLastSync: null,
    stravaLastSync: null,
  };
  const patchConnections = (
    partial: Partial<NonNullable<SimState["connections"]>>,
  ) => setState({ ...state, connections: { ...connections, ...partial } });
  const [testNotice, setTestNotice] = useState(false);
  const [calendarNote, setCalendarNote] = useState<string | null>(null);
  const [sheetsNote, setSheetsNote] = useState<string | null>(null);
  const [stravaNote, setStravaNote] = useState<string | null>(null);
  const [paymentNote, setPaymentNote] = useState<string | null>(null);
  const icsRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const agendaTasks = state.boards
    .flatMap((board) => board.cards)
    .filter((card) => card.col !== "done" && card.inAgenda && card.scheduledDate)
    .sort((a, b) =>
      `${a.scheduledDate} ${a.scheduledTime ?? ""}`.localeCompare(
        `${b.scheduledDate} ${b.scheduledTime ?? ""}`,
      ),
    );
  /* Google Agenda: compromissos que já entraram (exemplo da
     prévia ou arquivo .ics) e os próximos, em ordem */
  const upcomingEvents = upcomingConnectorEvents(
    state.calendarEvents,
    state.simDate,
  );
  const syncGoogleCalendar = (connecting: boolean) => {
    const merged = mergeConnectorEvents(
      state.calendarEvents,
      exampleCalendarEvents(state.simDate),
    );
    const upcoming = upcomingConnectorEvents(merged.events, state.simDate);
    setState({
      ...state,
      calendarEvents: merged.events,
      connections: {
        ...connections,
        calendar: true,
        calendarLastSync: state.simDate,
      },
    });
    setCalendarNote(
      connecting
        ? simpleMode
            ? `Google Agenda conectado nesta simulação: ${upcoming.length} ${upcoming.length === 1 ? "compromisso de exemplo entrou" : "compromissos de exemplo entraram"} aqui embaixo, e o assistente cobra no dia. No aplicativo de verdade, entram os compromissos da sua conta.`
            : `Google Agenda conectado nesta simulação: ${upcoming.length} ${upcoming.length === 1 ? "compromisso de exemplo entrou" : "compromissos de exemplo entraram"} aqui embaixo e no cartão Agenda da Hoje. No aplicativo de verdade, entram os compromissos da sua conta e o assistente cobra no dia.`
        : merged.added > 0
          ? `Google Agenda sincronizado: ${merged.added} ${merged.added === 1 ? "compromisso novo entrou" : "compromissos novos entraram"}.`
          : "Google Agenda sincronizado: nenhum compromisso novo por enquanto.",
    );
  };
  /* Google Sheets: lançamentos que já vieram da planilha e a
     importação com deduplicação (importar de novo não duplica) */
  const importedFinances = state.finances.filter((entry) =>
    entry.id.startsWith("sheets-"),
  );
  const importSheetRows = (rows: SheetImportRow[], sheetName: string) => {
    if (rows.length === 0) {
      setSheetsNote(
        "Não achei lançamento nessa planilha. Ela precisa das colunas data, descrição e valor (categoria e tipo são opcionais) — no Google Sheets, Arquivo, Baixar, CSV.",
      );
      return;
    }
    const existingIds = new Set(state.finances.map((entry) => entry.id));
    /* sem duplicar nem dentro do mesmo arquivo: linha repetida na
       planilha entra uma vez só */
    const seenInFile = new Set<string>();
    const fresh = rows.filter((row) => {
      const id = sheetRowId(row);
      if (existingIds.has(id) || seenInFile.has(id)) return false;
      seenInFile.add(id);
      return true;
    });
    const newCategories = [...new Set(fresh.map((row) => row.category))].filter(
      (category) => !state.categories.includes(category),
    );
    const entries: FinEntry[] = fresh.map((row) => ({
      id: sheetRowId(row),
      desc: row.desc,
      amount: row.amount,
      type: row.type,
      category: row.category,
      when: shortDateLabel(row.date),
      date: row.date,
    }));
    setState({
      ...state,
      finances: [...entries, ...state.finances],
      categories: [...state.categories, ...newCategories].slice(0, 30),
      connections: {
        ...connections,
        sheets: true,
        sheetsName: sheetName,
        sheetsLastImport: state.simDate,
      },
    });
    setSheetsNote(
      fresh.length > 0
        ? `${fresh.length} ${fresh.length === 1 ? "lançamento da planilha entrou" : "lançamentos da planilha entraram"} nas Finanças${rows.length - fresh.length > 0 ? ` · ${rows.length - fresh.length} já ${rows.length - fresh.length === 1 ? "estava" : "estavam"} lá, sem duplicar` : ""}.`
        : "Essa planilha já estava importada: nenhum lançamento novo, sem duplicar nada.",
    );
  };
  /* Strava: atividades que já vieram dele */
  const stravaActivities = state.activities.filter(
    (activity) => activity.source === "strava",
  );
  const lastStravaActivity = [...stravaActivities].sort((a, b) =>
    b.date.localeCompare(a.date),
  )[0];
  const statusPill = (on: boolean, onLabel: string, offLabel: string) => (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${
        on
          ? "bg-[var(--green-soft)] text-[var(--green)]"
          : "bg-[var(--surface-2)] text-[var(--dim)]"
      }`}
    >
      {on ? onLabel : offLabel}
    </span>
  );
  const connectBtn =
    "btn-primary flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-extrabold";
  const disconnectBtn =
    "flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--dim)]";
  const secondaryBtn =
    "flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--accent)]";

  return (
    <>
      {/* conectores: Google Agenda, Google Sheets e Strava, do
          jeito que vão funcionar no aplicativo de verdade — aqui
          é prévia para aprovar o fluxo com o sócio: conectar traz
          exemplo rotulado e importar arquivo (.ics, CSV) já entra
          de verdade, sem sair do aparelho */}
      <section
        aria-label="Conectores"
        className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          <Plug size={20} className="text-[var(--accent)]" aria-hidden />
          Conectores
          <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--gold)]">
            prévia do app real
          </span>
        </h2>
        <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
          {simpleMode
            ? "Ligue o Google Agenda e o Google Sheets e o Seu Ritmo"
            : "Ligue o Google Agenda, o Google Sheets e o Strava e o Seu Ritmo"}
          puxa sozinho: compromisso entra na agenda, gasto da planilha entra
          nas Finanças e treino marca hábito, meta e quadro. Nesta simulação
          conectar traz exemplo rotulado — e importar o arquivo já funciona
          de verdade.
        </p>
        <div className="mt-2 divide-y divide-[var(--border)]">
          {/* Google Agenda */}
          <div className="flex gap-3 py-3.5">
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
            >
              <CalendarDays size={20} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold">Google Agenda</p>
                {statusPill(connections.calendar, "Conectado", "Não conectado")}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                {simpleMode
                  ? "Seus compromissos entram aqui, e o"
                  : "Seus compromissos entram aqui e no cartão Agenda da Hoje, e o"}
                assistente cobra no dia. Suas tarefas com data marcada
                continuam aparecendo junto.
                {connections.calendar && connections.calendarLastSync
                  ? ` Última sincronização: ${shortDateLabel(connections.calendarLastSync)}.`
                  : ""}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {connections.calendar ? (
                  <>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Sincronizar o Google Agenda agora nesta simulação"
                      onClick={() => syncGoogleCalendar(false)}
                    >
                      <RefreshCw size={16} aria-hidden /> Sincronizar agora
                    </button>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Importar compromissos de um arquivo do Google Agenda"
                      onClick={() => icsRef.current?.click()}
                    >
                      <Upload size={16} aria-hidden /> Importar arquivo .ics
                    </button>
                    <button
                      type="button"
                      className={disconnectBtn}
                      aria-label="Desconectar o Google Agenda nesta simulação"
                      onClick={() => {
                        setState({
                          ...state,
                          calendarEvents: (state.calendarEvents ?? []).filter(
                            (event) => event.source !== "google-exemplo",
                          ),
                          connections: { ...connections, calendar: false },
                        });
                        setCalendarNote(
                          "Google Agenda desconectado nesta simulação. Os compromissos de exemplo saíram; os que você importou por arquivo ficam.",
                        );
                      }}
                    >
                      Desconectar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className={connectBtn}
                      aria-label="Conectar o Google Agenda nesta simulação"
                      onClick={() => syncGoogleCalendar(true)}
                    >
                      Conectar Google Agenda
                    </button>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Importar compromissos de um arquivo do Google Agenda"
                      onClick={() => icsRef.current?.click()}
                    >
                      <Upload size={16} aria-hidden /> Importar arquivo .ics
                    </button>
                  </>
                )}
              </div>
              <input
                ref={icsRef}
                type="file"
                accept=".ics,text/calendar"
                className="sr-only"
                aria-label="Escolher o arquivo .ics exportado do Google Agenda"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const events = parseIcsEvents(await file.text());
                  if (events.length === 0) {
                    setCalendarNote(
                      "Não achei compromisso nesse arquivo. No Google Agenda, exporte a agenda em Configurações e jogue o arquivo .ics aqui.",
                    );
                    return;
                  }
                  const merged = mergeConnectorEvents(
                    state.calendarEvents,
                    events,
                  );
                  const upcoming = upcomingConnectorEvents(
                    merged.events,
                    state.simDate,
                  );
                  setState({
                    ...state,
                    calendarEvents: merged.events,
                    connections: {
                      ...connections,
                      calendar: true,
                      calendarLastSync: state.simDate,
                    },
                  });
                  setCalendarNote(
                    merged.added > 0
                      ? simpleMode
                        ? `${merged.added} ${merged.added === 1 ? "compromisso importado" : "compromissos importados"} do arquivo · ${upcoming.length} pela frente aqui embaixo, e o assistente cobra no dia.`
                        : `${merged.added} ${merged.added === 1 ? "compromisso importado" : "compromissos importados"} do arquivo · ${upcoming.length} pela frente aqui embaixo e no cartão Agenda da Hoje.`
                      : "Esses compromissos já estavam aqui: nenhum novo, sem duplicar.",
                  );
                }}
              />
              {upcomingEvents.length > 0 && (
                <ul className="mt-3 space-y-1.5" aria-label="Próximos compromissos do Google Agenda">
                  {upcomingEvents.slice(0, 3).map((event) => (
                    <li
                      key={event.id}
                      className="rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5 text-sm leading-snug"
                    >
                      <span className="font-semibold">{event.title}</span>
                      <span className="text-[var(--dim)]">
                        {" · "}
                        {shortDateLabel(event.date)}
                        {event.time ? ` · ${event.time}` : " · dia todo"}
                        {` · ${event.calendar}`}
                        {event.place ? ` · ${event.place}` : ""}
                      </span>
                      {event.source === "google-exemplo" && (
                        <span className="ml-1.5 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-2xs font-extrabold text-[var(--gold)]">
                          Exemplo
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {connections.calendar && agendaTasks.length > 0 && (
                <p className="mt-2.5 text-sm text-[var(--dim)]">
                  E mais {agendaTasks.length}{" "}
                  {agendaTasks.length === 1
                    ? "tarefa sua com data marcada"
                    : "tarefas suas com data marcada"}
                  , na mesma agenda.
                </p>
              )}
              {calendarNote && (
                <p role="status" className="mt-2.5 text-sm font-medium text-[var(--green)]">
                  {calendarNote}
                </p>
              )}
            </div>
          </div>

          {/* Google Sheets */}
          <div className="flex gap-3 py-3.5">
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
            >
              <Table2 size={20} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold">Google Sheets</p>
                {statusPill(Boolean(connections.sheets), "Conectado", "Não conectado")}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                Joga sua planilha de gastos e os lançamentos entram nas
                Finanças, sem digitar um por um. Colunas: data, descrição e
                valor (categoria e tipo são opcionais). Valor negativo é
                sempre gasto; se a planilha usa negativo para gasto,
                positivo sem tipo é entrada, como num extrato; se é só
                valor positivo, positivo sem tipo conta como gasto.
                {connections.sheets && connections.sheetsName
                  ? ` Planilha ligada: ${connections.sheetsName}.`
                  : ""}
                {importedFinances.length > 0
                  ? ` ${importedFinances.length} ${importedFinances.length === 1 ? "lançamento já veio" : "lançamentos já vieram"} da planilha${connections.sheetsLastImport ? ` · última importação ${shortDateLabel(connections.sheetsLastImport)}` : ""}.`
                  : ""}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {connections.sheets ? (
                  <>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Importar os gastos da planilha ligada para as Finanças"
                      onClick={() =>
                        importSheetRows(
                          exampleSheetRows(state.simDate),
                          connections.sheetsName ?? "Gastos do mês (Exemplo)",
                        )
                      }
                    >
                      <RefreshCw size={16} aria-hidden /> Importar gastos da planilha
                    </button>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Importar uma planilha de gastos em arquivo CSV"
                      onClick={() => csvRef.current?.click()}
                    >
                      <Upload size={16} aria-hidden /> Importar arquivo CSV
                    </button>
                    <button
                      type="button"
                      className={disconnectBtn}
                      aria-label="Desconectar o Google Sheets nesta simulação"
                      onClick={() => {
                        patchConnections({ sheets: false });
                        setSheetsNote(
                          "Google Sheets desconectado nesta simulação. Os lançamentos que já entraram ficam nas Finanças.",
                        );
                      }}
                    >
                      Desconectar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className={connectBtn}
                      aria-label="Conectar o Google Sheets nesta simulação"
                      onClick={() => {
                        patchConnections({
                          sheets: true,
                          sheetsName: "Gastos do mês (Exemplo)",
                        });
                        setSheetsNote(
                          "Google Sheets conectado nesta simulação, com a planilha de exemplo “Gastos do mês”. Toque em Importar gastos da planilha para ver os lançamentos entrarem nas Finanças. No aplicativo de verdade, você escolhe a sua planilha na sua conta.",
                        );
                      }}
                    >
                      Conectar Google Sheets
                    </button>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Importar uma planilha de gastos em arquivo CSV"
                      onClick={() => csvRef.current?.click()}
                    >
                      <Upload size={16} aria-hidden /> Importar arquivo CSV
                    </button>
                  </>
                )}
              </div>
              <input
                ref={csvRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                aria-label="Escolher o arquivo CSV da planilha de gastos"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  importSheetRows(
                    parseSheetCsv(await file.text(), state.simDate),
                    file.name.replace(/\.csv$/i, ""),
                  );
                }}
              />
              {sheetsNote && (
                <>
                  <p role="status" className="mt-2.5 text-sm font-medium text-[var(--green)]">
                    {sheetsNote}
                  </p>
                  {importedFinances.length > 0 && (
                    <button
                      type="button"
                      className={`${secondaryBtn} mt-2`}
                      aria-label="Ver os lançamentos importados nas Finanças"
                      onClick={onGoFinancas}
                    >
                      Ver nas Finanças <ChevronRight size={16} aria-hidden />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Strava: Atividades ficam no Completo */}
          {!simpleMode && (
          <>
          <div className="flex gap-3 py-3.5">
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
            >
              <Activity size={20} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold">Strava</p>
                {statusPill(state.stravaConnected, "Conectado", "Não conectado")}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                Depois de conectado, treino que o Strava registra entra
                sozinho e marca hábito, meta ligada e cartão do quadro, com
                pontos de prova.
                {stravaActivities.length > 0
                  ? ` ${stravaActivities.length} ${stravaActivities.length === 1 ? "atividade já veio" : "atividades já vieram"} do Strava${lastStravaActivity ? ` · última: “${lastStravaActivity.title}”, ${shortDateLabel(lastStravaActivity.date)}` : ""}.`
                  : ""}
                {connections.stravaLastSync
                  ? ` Última sincronização: ${shortDateLabel(connections.stravaLastSync)}.`
                  : ""}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {state.stravaConnected ? (
                  <>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Sincronizar o Strava agora"
                      onClick={() => setStravaNote(onSyncStrava())}
                    >
                      <RefreshCw size={16} aria-hidden /> Sincronizar agora
                    </button>
                    <button
                      type="button"
                      className={disconnectBtn}
                      aria-label="Desconectar o Strava nesta simulação"
                      onClick={() => setStravaNote(onToggleStrava())}
                    >
                      Desconectar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className={connectBtn}
                    aria-label="Conectar o Strava nesta simulação"
                    onClick={() => setStravaNote(onToggleStrava())}
                  >
                    Conectar Strava
                  </button>
                )}
              </div>
              {stravaNote && (
                <p role="status" className="mt-2.5 text-sm font-medium text-[var(--green)]">
                  {stravaNote}
                </p>
              )}
            </div>
          </div>
          </>
          )}

          {/* notificações no aparelho */}
          <div className="flex gap-3 py-3.5">
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
            >
              <Bell size={20} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold">Notificações</p>
                {statusPill(connections.notifications, "Ativadas", "Desativadas")}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                Avisos no aparelho: o assistente cobrando ao longo do
                dia se o dia estiver aberto, incentivos, mensagens
                privadas e comentários. Nesta simulação a cobrança
                chega com o aplicativo aberto ou ao voltar para ele;
                no aplicativo de verdade, também com ele fechado.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {connections.notifications ? (
                  <>
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label="Enviar um aviso de teste das notificações nesta simulação"
                      onClick={() => setTestNotice(true)}
                    >
                      Enviar aviso de teste
                    </button>
                    <button
                      type="button"
                      className={disconnectBtn}
                      aria-label="Desativar as notificações nesta simulação"
                      onClick={() => {
                        patchConnections({ notifications: false });
                        setTestNotice(false);
                      }}
                    >
                      Desativar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className={connectBtn}
                    aria-label="Ativar as notificações nesta simulação"
                      onClick={() => {
                        patchConnections({ notifications: true });
                        try {
                          if ("Notification" in window && Notification.permission === "default") {
                            void Notification.requestPermission();
                          }
                        } catch {
                          // sem permissão aqui: o aviso continua na tela
                        }
                      }}
                  >
                    Ativar notificações
                  </button>
                )}
              </div>
              {connections.notifications && testNotice && (
                <div
                  role="status"
                  className="anim-pop mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3"
                >
                  <p className="text-xs font-bold text-[var(--dim)]">
                    Seu Ritmo · agora
                  </p>
                  <p className="mt-0.5 text-sm leading-snug">
                    Sua chama está acesa. Faltam poucos hábitos para fechar
                    o dia no seu ritmo.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* pagamento da assinatura */}
          <div className="flex gap-3 py-3.5">
            <span
              aria-hidden
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]"
            >
              <Wallet size={20} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-base font-semibold">Pagamento</p>
                {statusPill(
                  contaReal().temCompleto,
                  contaReal().situacao === "trial" ? "Completo · teste" : "Completo ativo",
                  "Simples · grátis",
                )}
              </div>
              <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                O Modo Simples é gratuito. O Modo Completo é o plano pago:
                libera Ranking, planta, baús, selos, desafios, jogos,
                Marketplace, afiliados, bônus e descontos. Preço, renovação
                e cancelamento aparecem antes de cobrar, na página de
                assinatura.
              </p>
              {contaReal().temCompleto && contaReal().situacao !== "trial" ? (
                <p className="mt-2.5 text-sm leading-snug">
                  {contaReal().diasRestantes > 3650
                    ? "Acesso vitalício de fundador."
                    : contaReal().diasRestantes > 0
                      ? `Completo ativo, renova em ${contaReal().diasRestantes} ${contaReal().diasRestantes === 1 ? "dia" : "dias"}.`
                      : "Completo ativo."}
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={connectBtn}
                    aria-label="Assinar o Modo Completo: abre a página de pagamento"
                    onClick={() => {
                      setPaymentNote("Abrindo a assinatura do Completo…");
                      irParaAssinatura();
                    }}
                  >
                    Assinar o Completo
                  </button>
                </div>
              )}
              {paymentNote && (
                <p role="status" className="mt-2.5 text-sm font-medium text-[var(--green)]">
                  {paymentNote}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* backup: exportar e importar, para nunca perder o caminho */}
      <section
        aria-label="Backup dos seus dados"
        className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Backup dos seus dados
        </h2>
        <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
          {simpleMode
            ? "Exporte uma cópia de tudo (hábitos, dias seguidos, tarefas e o resto) e importe de volta quando quiser — por exemplo, ao trocar de aparelho."
            : "Exporte uma cópia de tudo (hábitos, corrente, planta, tarefas e o resto) e importe de volta quando quiser — por exemplo, ao trocar de aparelho."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            aria-label="Exportar backup: baixar uma cópia dos meus dados"
            onClick={() => {
              const blob = new Blob([JSON.stringify(state)], {
                type: "application/json",
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `seu-ritmo-backup-${state.simDate}.json`;
              a.click();
              URL.revokeObjectURL(url);
              setBackupNote("Backup exportado. Guarde o arquivo num lugar seguro.");
            }}
            className="btn-primary flex min-h-11 items-center rounded-full px-5 py-2.5 text-base font-extrabold"
          >
            Exportar backup
          </button>
          <input
            ref={backupRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Importar backup: escolher o arquivo exportado"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              const text = await file.text();
              if (!rawStateIsIntact(text)) {
                setBackupNote(
                  "Esse arquivo não parece um backup do Seu Ritmo — nada foi alterado.",
                );
                return;
              }
              setState(parseState(text));
              setBackupNote("Backup importado: seus dados voltaram como estavam no arquivo.");
            }}
          />
          <button
            type="button"
            aria-label="Importar backup de um arquivo exportado antes"
            onClick={() => backupRef.current?.click()}
            className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-5 py-2.5 text-base font-bold text-[var(--accent)]"
          >
            Importar backup
          </button>
        </div>
        {backupNote && (
          <p role="status" className="mt-2.5 text-sm font-medium text-[var(--green)]">
            {backupNote}
          </p>
        )}
      </section>
    </>
  );
}

