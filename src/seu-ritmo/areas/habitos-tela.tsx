/* Área de Hábitos: o dia a dia, separada das Metas — lista simples ou cartão, marcar com um toque, calendário do mês, corrente e adicionar novo no fim. Submódulo extraído de metas-habitos.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { DeleteConfirm, HabitIcon, HabitTicks, PersonalizavelLink, TabHero, ticksCaption } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import { areaListMode, freeUnlockOpened, isSimpleMode, type ListViewArea, type SimState } from "./estado";
import { LabelChips, habitLabels } from "./etiquetas";
import { DailyFocusSelectButton } from "./foco-do-dia";
import { dailyFocusForDate } from "./foco-do-dia-regras";
import { HabitMonthCalendar } from "./habitos-calendario";
import { HabitForm, type NewHabitInput } from "./habitos-formulario";
import { habitChainRule, habitMetaLabel } from "./habitos-tipos";
import { MinimalRow, ViewModeToggle, toggleKeepingButtonInPlace } from "./lista-minimalista";
import { TUTORIAL_HABITOS } from "./tutoriais";
import { ArrowLeft, CalendarDays, Check, Heart, ListChecks, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { Fragment, useEffect, useState } from "react";


/* Exemplo visual da corrente: a semana desenhada, dia a dia,
   para a explicação ser vista e não só lida (decisão de
   19/12/2026, à noite). Cor só onde diferencia: feito verde,
   dia certo com anel, resto apagado */

/* Área de Hábitos: o dia a dia, separada das Metas. Aberta ao tocar
   no bloco Hábitos da tela inicial. Lista simples, marcar com um
   toque e adicionar um novo no fim. */
export function Habits(props: {
  state: SimState;
  doneCount: number;
  onClose: () => void;
  onToggleHabit: (id: string) => void;
  onSetAreaView: (area: ListViewArea, view: "cartao" | "lista") => void;
  onAddHabit: (input: NewHabitInput) => void;
  onEditHabit: (habitId: string, input: NewHabitInput) => void;
  onDeleteHabit: (habitId: string) => void;
  onSetHabitLabels: (habitId: string, selected: string[], allLabels: string[]) => void;
  onCreateCustomIcon: (label: string) => void;
  onOpenGoals: () => void;
  /* selecionar como Foco do dia pelo card do hábito; na lista
     simples não aparece, para não poluir */
  onSelectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  autoAdd?: boolean;
  /* atalho Calendário da Hoje: já abre com o calendário à mostra */
  autoCalendar?: boolean;
}) {
  const { state } = props;
  const simpleMode = isSimpleMode(state);
  /* dois modos de ver os hábitos (20/12/2026): lista bem
     simplesinha e fina, só o nome com um iconezinho
     pequeno na frente e o check à direita, sem etiqueta,
     ou cardzinho ainda limpo, com um pouquinho mais de
     informação — ícone, nome, uma linha da semana, a
     corrente em tracinhos com a leitura dela e o check à
     direita; calendário, meta ligada, editar e excluir
     ficam em ícones discretos no rodapé do cartão, e
     etiquetas só aparecem se houver. Vale nos dois modos
     do aplicativo, também no grátis */
  const listMode = areaListMode(state, "habitos");
  const [adding, setAdding] = useState(props.autoAdd ?? false);
  /* veio do "+": só o formulário de criar hábito na tela, sem a
     os tracinhos e a lista antes dele */
  const [addingAtTop, setAddingAtTop] = useState(props.autoAdd ?? false);
  /* abrir o formulário de novo hábito leva direto ao início
     dele (decisão de 19/12/2026, à noite), sem a pessoa
     procurar onde ele nasceu */
  useEffect(() => {
    if (!adding || addingAtTop) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById("habitos-novo-habito-form")
        ?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [adding, addingAtTop]);
  useEffect(() => {
    if (props.autoAdd) {
      document.getElementById("habitos-novo-habito")?.focus({ preventScroll: true });
    }
    // só na abertura vinda do "+"
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  /* primeiro o hábito, depois o calendário dele, logo abaixo na
     lista (decisão do Maurício em 18/12/2026) — nada de
     calendários empilhados longe dos hábitos. Cada calendário
     minimiza sozinho, para deixar à mostra só os que a pessoa
     quer ver; o ícone de calendário ao lado do botãozinho de
     trocar a exibição (visível também no modo lista) mostra ou minimiza
     todos de uma vez, e o atalho na Hoje já abre com todos à
     mostra. O calendário de tarefas e prazos mora em Tarefas,
     abaixo da matriz — calendários diferentes, lugares
     diferentes */
  const [openCalendarIds, setOpenCalendarIds] = useState<string[]>(() =>
    !simpleMode && props.autoCalendar ? state.habits.map((h) => h.id) : [],
  );
  /* calendário na lista simples (decisão de 19/12/2026, à
     noite): o iconezinho só aparece no modo simples (lista
     minimalista), começando desativado; ativar mostra o
     calendário logo abaixo de cada hábito, desativar some.
     No modo detalhado (cartão) o iconezinho some — lá cada
     hábito já tem o seu Mostrar calendário */
  const [listCalendarsOn, setListCalendarsOn] = useState(
    () => !simpleMode && !!props.autoCalendar,
  );
  /* a legenda e a explicação vão só no primeiro calendário aberto */
  const firstOpenCalendarId = state.habits.find((h) =>
    openCalendarIds.includes(h.id),
  )?.id;
  const toggleCalendar = (habitId: string) => {
    /* posição da rolagem antes da troca, para restaurar depois:
       minimizar/mostrar não pode jogar a pessoa para o topo */
    const scroller = document.getElementById("habitos-dialogo");
    const scrollTop = scroller?.scrollTop ?? 0;
    setOpenCalendarIds((open) =>
      open.includes(habitId)
        ? open.filter((id) => id !== habitId)
        : [...open, habitId],
    );
    /* sem foco programático na troca (Minimizar vira Mostrar e
       vice-versa): só restaura a posição da rolagem, para a
       lista não pular para o topo e a pessoa não perder onde
       estava */
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (scroller) scroller.scrollTop = scrollTop;
      });
    });
  };
  /* veio do atalho Calendário da Hoje: já desce para a lista,
     com o primeiro hábito e o calendário dele à mostra */
  useEffect(() => {
    if (!simpleMode && props.autoCalendar) {
      document
        .getElementById("habitos-lista")
        ?.scrollIntoView({ block: "start" });
    }
    // só na abertura vinda do atalho
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const newHabitForm = (
    <HabitForm
      idPrefix="habitos"
      hideLabels={simpleMode}
      allLabels={state.labels}
      simDate={state.simDate}
      customIcons={state.customHabitIcons}
      onCreateCustomIcon={props.onCreateCustomIcon}
      bigGoals={state.bigGoals}
      onAdd={(input) => {
        props.onAddHabit(input);
        setAdding(false);
        setAddingAtTop(false);
      }}
      onCancel={() => {
        setAdding(false);
        setAddingAtTop(false);
      }}
    />
  );
  return (
    <div
      id="habitos-dialogo"
      className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
      style={{ overflowAnchor: "none" }}
      role="dialog"
      aria-modal="true"
      aria-label="Hábitos: o dia a dia"
    >
      <div className="anim-rise mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Voltar"
            className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
          >
            <ArrowLeft size={18} aria-hidden /> Voltar
          </button>
          {/* quem apresenta a área é o topo padrão (TabHero)
              logo abaixo; aqui fica só o voltar. O botãozinho
              de trocar a exibição e o ícone de calendário moram
              logo acima da lista de hábitos, junto do título
              dela, para a pessoa ver a troca acontecendo e o
              calendário não sumir no modo lista (decisões de
              19/12/2026) */}
        </div>



        {adding && addingAtTop ? (
          <section aria-label="Criar um novo hábito" className="mt-4">
            <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
              Novo hábito
            </h3>
            {newHabitForm}
          </section>
        ) : (
          <>
        {/* topo padrão das áreas (TabHero) com a explicação
            SIMPLES da corrente e o link que desce direto para
            a explicação detalhada, no final da área. Ordem de
            Hábitos (decisão de 19/12/2026, à noite): 1)
            explicação simples no topo, com o link "Ver
            explicação detalhada"; 2) botão Adicionar hábito
            logo abaixo dela (só em Hábitos ele sai do topo;
            nas outras áreas o padrão continua); 3) os hábitos
            com as correntes deles; 4) explicação detalhada no
            final. Chama e congelamento não moram aqui */}
        <div className="mt-4">
          <TabHero
            why={POR_QUE_FAZER.habitos}
            tutorial={TUTORIAL_HABITOS}
            icon={ListChecks}
            leftIcon={Heart}
            title="Hábitos"
            subtitle={
              <>
                Hábito é o passo que você repete no dia a dia. Para fazer o{" "}
                <span className="font-bold text-[var(--text)]">check-in</span>,
                cumpra a quantidade de hábitos que você programou — esse
                combinado é{" "}
                <PersonalizavelLink
                  section="chama"
                  ariaLabel="Personalizável: abrir a Personalização direto no cartão Hábitos para fechar o dia, onde você muda quantos hábitos fecham o dia"
                >
                  personalizável
                </PersonalizavelLink>
                .
                Cada elo da corrente é uma semana cumprida — e um toque marca o
                hábito feito.
              </>
            }
          >
          </TabHero>
        </div>

        {/* Adicionar hábito logo abaixo da explicação simples,
            levando direto ao formulário de novo hábito */}
        {!adding && (
          <button
            type="button"
            onClick={() => {
              setAddingAtTop(false);
              setAdding(true);
            }}
            aria-label="Adicionar hábito: vai direto ao formulário de novo hábito"
            className="btn-primary mt-4 flex w-full items-center justify-center gap-1.5 rounded-full py-3.5 text-base font-extrabold"
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Adicionar hábito
          </button>
        )}



        {/* título da lista com o botãozinho de trocar a
            exibição ao lado, logo acima de onde os hábitos
            começam: tocar ali mostra a troca na hora, sem a
            lista ficar longe do botão (decisão de 19/12/2026) */}
        <div className="mt-5 flex scroll-mt-4 items-center justify-between gap-2">
          <h3 id="habitos-lista" className="min-w-0 flex-1 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Seus hábitos
          </h3>
          {/* iconezinho de calendário: só no modo simples
              (lista), desativado por padrão; ativar mostra o
              calendário abaixo de cada hábito, desativar
              some. No modo detalhado (cartão), ele não aparece */}
          {!simpleMode && listMode && (
            <button
              type="button"
              aria-pressed={listCalendarsOn}
              aria-label={
                listCalendarsOn
                  ? "Desativar Minha constância: esconde o mês logo abaixo de cada hábito"
                  : "Ativar Minha constância: mostra o mês logo abaixo de cada hábito, com o tracinho colorido embaixo de cada dia"
              }
              onClick={(event) =>
                toggleKeepingButtonInPlace(event.currentTarget, () =>
                  setListCalendarsOn((on) => !on),
                )
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <span
                aria-hidden
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  listCalendarsOn
                    ? "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                    : "bg-[var(--surface-2)] text-[var(--dim)]"
                }`}
              >
                <CalendarDays size={18} />
              </span>
            </button>
          )}
          <ViewModeToggle
            listMode={listMode}
            label="a lista de hábitos"
            detail="só o iconezinho pequeno, o nome e a caixa de marcar à direita, sem etiqueta nem outros detalhes"
            onToggle={() =>
              props.onSetAreaView("habitos", listMode ? "cartao" : "lista")
            }
          />
        </div>
        {listMode ? (
          <ul
            className="mt-1.5"
            aria-label="Seus hábitos em lista simples e fina: só o iconezinho pequeno, o nome e a caixa de marcar à direita de cada hábito, sem etiqueta"
          >
            {state.habits.map((h) =>
              editingId === h.id ? (
                <li key={h.id} id={`habitos-item-${h.id}`} className="scroll-mt-4 py-2">
                  <HabitForm
                    idPrefix={`habitos-editar-${h.id}`}
                    hideLabels={simpleMode}
                    allLabels={state.labels}
                    customIcons={state.customHabitIcons}
                    simDate={state.simDate}
                    onCreateCustomIcon={props.onCreateCustomIcon}
                    bigGoals={state.bigGoals}
                    initial={h}
                    onAdd={(input) => {
                      props.onEditHabit(h.id, input);
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                    onDelete={() => {
                      props.onDeleteHabit(h.id);
                      setEditingId(null);
                    }}
                  />
                </li>
              ) : (
                <Fragment key={h.id}>
                <MinimalRow
                  id={`habitos-item-${h.id}`}
                  name={h.name}
                  icon={<HabitIcon icon={h.icon} size={16} />}
                  checked={h.doneToday}
                  ariaLabel={`${h.doneToday ? "Desmarcar" : "Marcar"} ${h.name}. ${habitMetaLabel(h)}. ${habitChainRule(h)} ${h.weekDone} de ${h.weekTarget} nesta semana. Tracinhos da sequência: ${ticksCaption(h).toLowerCase()}.`}
                  onClick={() => props.onToggleHabit(h.id)}
                  actions={
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingId(h.id)}
                        aria-label={`Editar hábito ${h.name}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
                      >
                        <Pencil size={16} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteId(confirmDeleteId === h.id ? null : h.id)
                        }
                        aria-expanded={confirmDeleteId === h.id}
                        aria-label={`Excluir hábito ${h.name}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--danger)]"
                      >
                        <Trash2 size={16} aria-hidden />
                      </button>
                    </>
                  }
                />
                {/* calendário da lista simples, ativado pelo
                    iconezinho: logo abaixo do hábito, sem sair
                    da lista; desativar no ícone faz sumir */}
                {!simpleMode && listCalendarsOn && (
                  <li className="anim-rise pb-2">
                    <HabitMonthCalendar
                      habit={h}
                      simDate={state.simDate}
                      title={`Minha constância de ${h.name}`}
                      showLegend={h.id === state.habits[0]?.id}
                      hint={
                        h.id === state.habits[0]?.id
                          ? h.weekTarget >= 7
                            ? "Cada dia tem o número com um tracinho colorido embaixo: verde cumprido, vermelho escapou, laranja hoje, em curso — e a sequência continua verde depois do vermelho."
                            : `Cada dia tem o número com um tracinho colorido embaixo. Hábito de ${h.weekTarget}x na semana: cumpriu a programação, a semana inteira fica verde; se escapou, o domingo fica vermelho e a próxima semana continua.`
                          : undefined
                      }
                    />
                  </li>
                )}
                </Fragment>
              ),
            )}
          </ul>
        ) : (
        <ul className="mt-3 space-y-2">
          {state.habits.map((h) => (
            <li
              key={h.id}
              id={`habitos-item-${h.id}`}
              className="scroll-mt-4 rounded-3xl"
            >
              {editingId === h.id ? (
                <HabitForm
                  idPrefix={`habitos-editar-${h.id}`}
                  hideLabels={simpleMode}
                  allLabels={state.labels}
                  customIcons={state.customHabitIcons}
                  simDate={state.simDate}
                  onCreateCustomIcon={props.onCreateCustomIcon}
                  bigGoals={state.bigGoals}
                  initial={h}
                  onAdd={(input) => {
                    props.onEditHabit(h.id, input);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                  onDelete={() => {
                    props.onDeleteHabit(h.id);
                    setEditingId(null);
                  }}
                />
              ) : (
                /* cardzinho ainda limpo, com um pouquinho
                   mais de informação (20/12/2026): ícone,
                   nome, uma linha da semana, a corrente em
                   tracinhos com a leitura dela e o check à
                   direita, fácil de bater o dedo; o resto
                   mora em ícones discretos no rodapé */
                <div
                  className={`overflow-hidden rounded-[24px] border shadow-[0_12px_30px_rgba(0,0,0,0.30)] ${
                    h.doneToday
                      ? "border-[var(--green-fill)]/45"
                      : "border-[var(--border)]"
                  }`}
                  style={{
                    background: h.doneToday
                      ? "radial-gradient(260px 130px at 0% 0%, rgba(47,224,140,0.16), transparent 70%), var(--surface)"
                      : "radial-gradient(260px 130px at 0% 0%, rgba(0,220,130,0.08), transparent 70%), var(--surface)",
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={h.doneToday}
                    aria-label={`${h.doneToday ? "Desmarcar" : "Marcar"} ${h.name}. ${habitMetaLabel(h)} ${habitChainRule(h)} ${h.weekDone} de ${h.weekTarget} nesta semana. Tracinhos da sequência: ${ticksCaption(h).toLowerCase()}.`}
                    onClick={() => props.onToggleHabit(h.id)}
                    className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
                  >
                    <span
                      aria-hidden
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                        h.doneToday
                          ? "bg-[var(--green-fill)] text-[#10240f]"
                          : "bg-[var(--green-soft)] text-[var(--green)] ring-1 ring-[var(--green)]/20"
                      }`}
                    >
                      <HabitIcon icon={h.icon} size={24} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-base font-semibold leading-tight ${h.doneToday ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {h.name}
                      </span>
                      <span className="mt-0.5 block truncate text-sm leading-tight text-[var(--dim)]">
                        {h.weekTarget >= 7
                          ? "todo dia"
                          : `${h.weekTarget}x na semana`}{" "}
                        · {h.weekDone}/{h.weekTarget}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="[&>span]:mt-0">
                          <HabitTicks habit={h} onlyTicks />
                        </span>
                        <span className="text-xs font-semibold leading-tight text-[var(--dim)]">
                          {ticksCaption(h)}
                        </span>
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        h.doneToday
                          ? "bg-[var(--green-fill)] text-[#0b2417] shadow-[0_6px_18px_rgba(47,224,140,0.35)]"
                          : "border-2 border-[var(--dim)]/50 text-transparent"
                      }`}
                    >
                      <Check size={16} strokeWidth={3.2} />
                    </span>
                  </button>
                  {!simpleMode && habitLabels(h).length > 0 && (
                    <div className="px-4 pb-1 [&>span]:mt-0">
                      <LabelChips labels={habitLabels(h)} />
                    </div>
                  )}
                  {/* rodapé discreto do cartão: calendário, meta
                      ligada, editar e excluir em ícones */}
                  {/* rodapé quebra linha quando aperta: o botão
                      Foco do dia aparece em TODOS os cartões de
                      hábito pendente no modo card (correção do
                      Maurício em 20/12/2026) — nunca cortado
                      fora do cartão por calendário, meta, editar
                      e excluir disputando a mesma linha */}
                  <div className="flex flex-wrap items-center gap-0.5 border-t border-[var(--border)]/60 px-1.5 py-0.5">
                    {!simpleMode && (
                      <button
                        type="button"
                        id={`habitos-mostrar-calendario-${h.id}`}
                        aria-expanded={openCalendarIds.includes(h.id)}
                        aria-label={
                          openCalendarIds.includes(h.id)
                            ? `Minimizar Minha constância de ${h.name}`
                            : `Mostrar Minha constância de ${h.name}: o mês dele, com o tracinho colorido embaixo de cada dia`
                        }
                        onClick={() => toggleCalendar(h.id)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                          openCalendarIds.includes(h.id)
                            ? "text-[var(--accent)]"
                            : "text-[var(--dim)]"
                        }`}
                      >
                        <CalendarDays size={18} aria-hidden />
                      </button>
                    )}
                    {h.bigGoalId && (
                      <button
                        type="button"
                        onClick={props.onOpenGoals}
                        aria-label={`Meta ligada a ${h.name}: ${state.bigGoals.find((g) => g.id === h.bigGoalId)?.name ?? "ver em Metas"}. Abrir a área de Metas.`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--gold)]"
                      >
                        <Target size={18} aria-hidden />
                      </button>
                    )}
                    {(!h.doneToday ||
                      (dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                        dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === h.id)) && (
                      <DailyFocusSelectButton
                        title={h.name}
                        kind="habito"
                        locked={simpleMode && !freeUnlockOpened(state, "foco")}
                        selected={
                          dailyFocusForDate(state.dailyFocuses, state.simDate)?.kind === "habito" &&
                          dailyFocusForDate(state.dailyFocuses, state.simDate)?.targetId === h.id
                        }
                        onSelect={() => props.onSelectDailyFocus("habito", h.id)}
                      />
                    )}
                    <span aria-hidden className="min-w-0 flex-1" />
                    <button
                      type="button"
                      onClick={() => setEditingId(h.id)}
                      aria-label={`Editar hábito ${h.name}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
                    >
                      <Pencil size={16} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDeleteId(confirmDeleteId === h.id ? null : h.id)
                      }
                      aria-expanded={confirmDeleteId === h.id}
                      aria-label={`Excluir hábito ${h.name}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--danger)]"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                </div>
              )}
              {editingId !== h.id && confirmDeleteId === h.id && (
                <DeleteConfirm
                  question={
                      simpleMode
                        ? `Excluir o hábito “${h.name}”? Ele sai da sua lista.`
                        : `Excluir o hábito “${h.name}”? Ele sai da lista e da corrente. Os pontos já ganhos ficam.`
                    }
                  confirmLabel="Excluir hábito"
                  onConfirm={() => {
                    props.onDeleteHabit(h.id);
                    setConfirmDeleteId(null);
                  }}
                  onCancel={() => setConfirmDeleteId(null)}
                />
              )}
              {/* calendário logo abaixo do cartão, quando
                  aberto pelo iconezinho do rodapé */}
              {editingId !== h.id && !simpleMode && openCalendarIds.includes(h.id) && (
                <div className="anim-rise">
                  <HabitMonthCalendar
                    habit={h}
                    simDate={state.simDate}
                    title={`Minha constância de ${h.name}`}
                    showLegend={h.id === firstOpenCalendarId}
                    onMinimize={() => toggleCalendar(h.id)}
                    minimizeId={`habitos-minimizar-calendario-${h.id}`}
                    hint={
                      h.id === firstOpenCalendarId
                        ? h.weekTarget >= 7
                          ? "Cada dia tem o número com um tracinho colorido embaixo: verde cumprido, vermelho escapou, laranja hoje, em curso — e a sequência continua verde depois do vermelho."
                          : `Cada dia tem o número com um tracinho colorido embaixo. Hábito de ${h.weekTarget}x na semana: cumpriu a programação, a semana inteira fica verde; se escapou, o domingo fica vermelho e a próxima semana continua.`
                        : undefined
                    }
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
        )}
        {listMode &&
          confirmDeleteId &&
          (() => {
            const h = state.habits.find((item) => item.id === confirmDeleteId);
            if (!h || editingId === h.id) return null;
            return (
              <DeleteConfirm
                question={`Excluir o hábito “${h.name}”? Ele sai da lista e da corrente. Os pontos já ganhos ficam.`}
                confirmLabel="Excluir hábito"
                onConfirm={() => {
                  props.onDeleteHabit(h.id);
                  setConfirmDeleteId(null);
                }}
                onCancel={() => setConfirmDeleteId(null)}
              />
            );
          })()}
        {!adding ? (
          <button
            type="button"
            onClick={() => {
              setAddingAtTop(false);
              setAdding(true);
            }}
            aria-label="Adicionar um novo hábito"
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-3xl border border-dashed border-[var(--accent)]/50 py-3.5 text-base font-medium text-[var(--accent)]"
          >
            <Plus size={16} aria-hidden /> Adicionar um novo
          </button>
        ) : addingAtTop ? null : (
          <div id="habitos-novo-habito-form" className="scroll-mt-4">
            {newHabitForm}
          </div>
        )}


        {/* explicação DETALHADA no final da área (decisão de
            19/12/2026, à noite): o link "Ver explicação
            detalhada" do topo desce direto para cá. Uma regra
            só — cumprir a quantidade programada,
            personalizável —, três exemplos em cards, o que é
            cada elo e as cores dos tracinhos. Nada de três
            coisas diferentes */}


        {/* Hábitos é só corrente e hábitos (decisão de
            19/12/2026): chama e congelamento moram na página
            da chama, não aqui */}
          </>
        )}
      </div>
    </div>
  );
}
