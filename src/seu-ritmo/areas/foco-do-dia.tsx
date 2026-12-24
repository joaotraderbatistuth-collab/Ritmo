/* Foco do dia — ferramenta e linha dentro do card inicial da Hoje
   (20/12/2026, pedido do Maurício): uma coisa importante por
   dia, ligada a tarefa ou hábito que já existe. Na Hoje
   mora dentro do card inicial da Hoje,
   com check à direita; sem foco escolhido, a linha convida a
   escolher. Aqui na ferramenta a pessoa escolhe/troca, marca,
   define o horário da cobrança do assistente no fim do dia e
   vê o histórico. Regras em areas/foco-do-dia-regras.ts.
   No Simples é bloqueado até ser escolhido num baú do
   gratuito (decisão do Maurício em 20/12/2026, à noite):
   linha da Hoje e botãozinho dos cards aparecem com cadeado
   e escrito Bloqueado, e tocar abre a prévia interativa,
   sem entrar nem selecionar. No Completo, liberado. */
import { useState } from "react";
import {
Check,
ChevronRight,
Crosshair,
Flag,
Lock,
Play,
Repeat,
Target,
Timer,
Trash2,
} from "lucide-react";
import { BackPill, TabHero } from "./compartilhado";
import { POR_QUE_FAZER } from "./por-que-fazer";
import {
  BlocosOrdenaveis,
  blocosOrdenaveisProps,
} from "./blocos-ordenaveis";
import { freeModuleOpen, type SimState } from "./estado";
import { abrirPreviaBloqueada } from "./previa-bloqueada";
import {
DAILY_FOCUS_CHARGE_TIMES,
DAILY_FOCUS_KIND_LABEL,
DEFAULT_DAILY_FOCUS_CHARGE_TIME,
dailyFocusForDate,
removeDailyFocus,
resolveDailyFocus,
upsertDailyFocus,
type DailyFocus,
type DailyFocusKind,
} from "./foco-do-dia-regras";
import { preserveScrollDuring } from "./rolagem";
import { TUTORIAL_FOCO_DIA } from "./tutoriais";

const KIND_ICON: Record<DailyFocusKind, typeof Flag> = {
  tarefa: Flag,
  meta: Target,
  habito: Repeat,
};

/* Padrão de cores do Foco do dia (Maurício, 20/12/2026):
   hábito sempre verde, tarefa sempre laranja — nas abas de
   escolha, nos ícones da lista, no botão do card e no
   iconezinho da linha da Hoje. Meta é legado (não entra mais
   na escolha) e mantém o dourado. */
const KIND_STYLE: Record<
  DailyFocusKind,
  {
    text: string;
    lineText: string;
    soft: string;
    fill: string;
    border: string;
    /* check na cor do tipo (Maurício, 20/12/2026): hábito
       verde, tarefa laranja — no card inicial, nome e check
       na cor e descrição em branco (refino na mesma data);
       o botão de check segue a cor, pendente (só a borda) e
       feito (preenchido) */
    checkPending: string;
    checkDone: string;
  }
> = {
  tarefa: {
    text: "text-[var(--orange)]",
    lineText: "text-[var(--orange-fill)]",
    soft: "bg-[var(--orange-soft)] text-[var(--orange)]",
    fill: "bg-[var(--orange-fill)] text-[#2b1502]",
    border: "border-[var(--orange-fill)]/45",
    checkPending: "border-[var(--orange-fill)] text-transparent",
    checkDone:
      "border-[var(--orange-fill)] bg-[var(--orange-fill)] text-[#2b1502] shadow-[0_6px_18px_rgba(255,160,46,0.35)]",
  },
  habito: {
    text: "text-[var(--green)]",
    lineText: "text-[var(--green-fill)]",
    soft: "bg-[var(--green-soft)] text-[var(--green)]",
    fill: "bg-[var(--green-fill)] text-[#10240f]",
    border: "border-[var(--green-fill)]/45",
    checkPending: "border-[var(--green-fill)] text-transparent",
    checkDone:
      "border-[var(--green-fill)] bg-[var(--green-fill)] text-[#10240f] shadow-[0_6px_18px_rgba(47,224,140,0.30)]",
  },
  meta: {
    text: "text-[var(--gold)]",
    lineText: "text-[var(--gold-fill)]",
    soft: "bg-[var(--gold-soft)] text-[var(--gold)]",
    fill: "bg-[var(--gold-fill)] text-[#2b1f02]",
    border: "border-[var(--gold-fill)]/45",
    checkPending: "border-[var(--gold-fill)] text-transparent",
    checkDone:
      "border-[var(--gold-fill)] bg-[var(--gold-fill)] text-[#2b1f02] shadow-[0_6px_18px_rgba(255,194,28,0.30)]",
  },
};

function dateLabel(date: string, today: string): string {
  if (date === today) return "Hoje";
  const parsed = new Date(`${date}T12:00:00`);
  return parsed.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

/* Check do Foco do dia exatamente no tamanho do check dos
   hábitos (pedido do Maurício em 20/12/2026): círculo h-7 w-7,
   Check 16 com traço 3.2, borda de 2 — igual ao card e à lista
   de hábitos. A área de toque em volta continua confortável
   (o botão ocupa a altura da linha), mas o círculo desenhado
   é o mesmo dos hábitos, nem maior nem menor. */
export function DailyFocusCheckButton({
  done,
  title,
  kind,
  onToggleDone,
}: {
  done: boolean;
  title: string;
  kind: DailyFocusKind;
  onToggleDone: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={
        done
          ? `Desmarcar o foco do dia, ${title}`
          : `Marcar o foco do dia como feito, ${title}`
      }
      onClick={(event) => preserveScrollDuring(onToggleDone, event.currentTarget)}
      className="flex min-h-11 w-11 shrink-0 items-center justify-center"
    >
      <span
        aria-hidden
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
          done ? KIND_STYLE[kind].checkDone : KIND_STYLE[kind].checkPending
        }`}
      >
        <Check size={16} strokeWidth={3.2} />
      </span>
    </button>
  );
}

/* Botãozinho "Foco do dia" do card/expandido de hábito ou
   tarefa (correção do Maurício em 20/12/2026): selecionar
   dali mesmo, sem abrir a ferramenta. Na lista simples ele
   NÃO aparece, para não poluir — quem chama só renderiza no
   modo card. Já sendo o foco, fica dourado e tocar de novo
   tira o foco. */
export function DailyFocusSelectButton({
  title,
  kind,
  selected,
  onSelect,
  locked = false,
}: {
  title: string;
  kind: "tarefa" | "habito";
  selected: boolean;
  onSelect: () => void;
  /* Simples antes do baú do Foco do dia abrir: aparece
     bloqueado com cadeado, sem sumir; tocar abre a prévia
     interativa, sem selecionar (20/12/2026, à noite) */
  locked?: boolean;
}) {
  if (locked) {
    return (
      <button
        type="button"
        aria-label={`Foco do dia bloqueado no Modo Simples: ele libera quando você escolher ele num baú do gratuito, embaixo na Hoje. Toque para ver a prévia interativa, sem selecionar ${title} como foco.`}
        onClick={() => abrirPreviaBloqueada("foco-do-dia")}
        className="flex h-9 min-h-0 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-3 text-sm font-bold text-[var(--dim)]"
      >
        <Crosshair size={14} aria-hidden className="opacity-60" />
        Foco do dia
        <Lock size={12} strokeWidth={2.6} aria-hidden className="text-[var(--gold)]" />
        <span className="text-xs font-extrabold text-[var(--gold)]">Bloqueado</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={
        selected
          ? `${title} já é o foco do dia. Toque para tirar o foco de hoje.`
          : `Selecionar ${title} como foco do dia`
      }
      onClick={(event) => preserveScrollDuring(onSelect, event.currentTarget)}
      className={`flex h-9 min-h-0 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-sm font-bold ${
        selected ? KIND_STYLE[kind].fill : KIND_STYLE[kind].soft
      }`}
    >
      {/* ícone muda ao selecionar (20/12/2026, à noite): no
          minimalista o preenchimento sai e o ícone igual nos
          dois estados não dizia nada — selecionado é o check,
          não selecionado é a mira */}
      {selected ? (
        <Check size={14} strokeWidth={3.2} aria-hidden />
      ) : (
        <Crosshair size={14} aria-hidden />
      )}
      {selected ? "É o foco de hoje" : "Foco do dia"}
    </button>
  );
}

/* Linkzinho "Focar agora" (20/12/2026): abre o Foco rápido
   da técnica Pomodoro já ligado a esta tarefa ou hábito, para
   matar a pendência num ciclo. No fim do ciclo o aplicativo
   pergunta se a pessoa concluiu o foco ou precisa de mais uma
   sessão — nada é marcado sozinho. Na cor do tipo: hábito
   verde, tarefa laranja. Refino do Maurício na mesma data: a
   pílula preenchida ficou grande e quebrava a fluidez do card,
   então virou texto pequeno sublinhado, integrado à linha de
   apoio do foco — a área de toque continua confortável pelo
   respiro invisível em volta (after), sem ocupar layout. */
export function DailyFocusNowButton({
  title,
  kind,
  onFocusNow,
}: {
  title: string;
  kind: DailyFocusKind;
  onFocusNow: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onFocusNow}
      aria-label={`Focar agora em ${title}: abrir o Foco rápido da técnica Pomodoro já ligado a esta pendência. No fim do ciclo, o aplicativo pergunta se você concluiu o foco ou precisa de mais uma sessão.`}
      className={`relative flex min-h-0 shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold underline decoration-current/40 underline-offset-4 after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-[''] ${KIND_STYLE[kind].text}`}
    >
      <Timer size={14} aria-hidden />
      Focar agora
    </button>
  );
}

/* Linha do Foco do dia dentro do card inicial da Hoje
   (Maurício, 20/12/2026): parte do mesmo card, sem
   card/pílula separada — só um tracinho separando do resto
   do card (a frase motivacional saiu daqui e mora na
   Revisão do dia, ligada ao dia anterior).
   Convite para escolher quando não há foco; com foco, nome +
   tipo (iconezinho verde para hábito, laranja para tarefa) e o
   check à direita, no tamanho do check dos hábitos, para marcar
   sem sair da tela. Tocar no nome abre a ferramenta; tocar no
   check nunca rola a tela. */
export function DailyFocusLine({
  state,
  onOpen,
  onToggleDone,
  onFocusNow,
}: {
  state: SimState;
  onOpen: () => void;
  onToggleDone: () => void;
  onFocusNow: () => void;
}) {
  /* Simples antes do baú abrir: a linha fica no mesmo lugar
     do card inicial, bloqueada com cadeado e escrito
     Bloqueado (padrão da Hoje, sem "somente versão paga"
     porque libera ao ser escolhido num baú do gratuito);
     tocar abre a prévia interativa, sem entrar nem
     selecionar (decisão do Maurício em 20/12/2026, à noite) */
  if (!freeModuleOpen(state, "foco")) {
    return (
      <button
        type="button"
        onClick={() => abrirPreviaBloqueada("foco-do-dia")}
        aria-label="Foco do dia bloqueado no Modo Simples, escrito Bloqueado depois do cadeado: ele libera quando você escolher ele num baú do gratuito, embaixo nos baús da Hoje — em cada baú você escolhe entre os módulos que faltam o que faz mais sentido para você. Toque para ver a prévia interativa, sem entrar na área."
        className="mt-2.5 flex min-h-11 w-full items-center gap-2 border-t border-[var(--border)]/60 pt-2.5 text-left"
      >
        <Crosshair size={16} className="shrink-0 text-[var(--gold-fill)] opacity-60" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--dim)]">
          Foco do dia
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <Lock size={14} strokeWidth={2.6} className="shrink-0 text-[var(--gold)]" aria-hidden />
          <span className="text-xs font-extrabold leading-tight text-[var(--gold)]">
            Bloqueado
          </span>
        </span>
      </button>
    );
  }
  const focus = dailyFocusForDate(state.dailyFocuses, state.simDate);
  if (!focus) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Foco do dia: nenhum foco escolhido hoje, e não é obrigatório ter um todo dia. Toque só se hoje tem uma coisa que você precisa mesmo fazer e quer ver logo de primeira, escolhendo uma tarefa ou hábito que já existe; o assistente cobra no fim do dia."
        className="mt-2.5 flex min-h-11 w-full items-center gap-2 border-t border-[var(--border)]/60 pt-2.5 text-left"
      >
        <Crosshair size={16} className="shrink-0 text-[var(--gold-fill)]" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--text)]">
          Foco do dia: escolha a mais importante
        </span>
        <ChevronRight size={16} className="shrink-0 text-[var(--dim)]" aria-hidden />
      </button>
    );
  }
  const resolved = resolveDailyFocus(state, focus);
  const Icon = KIND_ICON[focus.kind];
  const kindStyle = KIND_STYLE[focus.kind];
  return (
    <>
    <div className={`mt-2.5 flex w-full items-center gap-2 border-t ${kindStyle.border} pt-2`}>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Foco do dia: ${resolved.title}, ${resolved.kindLabel.toLowerCase()} ligada, ${resolved.done ? "feito" : "ainda não feito"}. Toque para abrir a ferramenta Foco do dia.`}
          className="flex min-h-0 w-full items-center gap-2 text-left"
        >
          <Crosshair size={16} className={`shrink-0 ${kindStyle.lineText}`} aria-hidden />
          {/* refino de cor (Maurício, 20/12/2026): não é tudo na
              cor — só o nome e o check vão de verde (hábito) ou
              laranja (tarefa); a descrição ("Foco do dia:" e o
              tipo) fica em branco (var(--text): branco no escuro,
              legível no claro) */}
          <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--text)]">
            Foco do dia:{" "}
            <span className={`${kindStyle.lineText} ${resolved.done ? "line-through opacity-70" : ""}`}>
              {resolved.title}
            </span>
          </span>
        </button>
        {/* linha de apoio discreta: tipo e, com foco pendente, o
            linkzinho "Focar agora" logo depois do pontinho —
            integrado ao texto, sem pílula nem linha extra
            (refino do Maurício em 20/12/2026) */}
        <div className="mt-0.5 flex items-center gap-1.5 pl-6">
          <span className="flex shrink-0 items-center gap-1 text-2xs font-bold text-[var(--text)]">
            <Icon size={12} aria-hidden />
            {resolved.kindLabel}
          </span>
          {!resolved.done && (
            <>
              <span aria-hidden className="text-2xs text-[var(--dim)]">
                ·
              </span>
              <DailyFocusNowButton title={resolved.title} kind={focus.kind} onFocusNow={onFocusNow} />
            </>
          )}
        </div>
      </div>
      <DailyFocusCheckButton done={resolved.done} title={resolved.title} kind={focus.kind} onToggleDone={onToggleDone} />
    </div>
    {/* foco cumprido: convite curto e opcional embaixo da
        linha, sem obrigação e sem trocar sozinho. Ignorar
        mantém o foco cumprido como está; tocar abre a área de
        selecionar novo foco entre tarefas e hábitos pendentes,
        e aí a linha passa a mostrar só o novo foco — o
        cumprido continua riscado onde foi feito. A frase vai
        em branco, sem repetir o laranja/verde de cima. */}
    {resolved.done && (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Foco do dia cumprido. Quer escolher mais um foco para hoje? Toque para selecionar entre tarefas e hábitos pendentes. Se ignorar, o foco cumprido permanece."
        className="mx-auto mt-1 flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-[var(--text)] underline decoration-current/50 underline-offset-4"
      >
        <Crosshair size={14} aria-hidden />
        Quer escolher mais um foco para hoje?
      </button>
    )}
    </>
  );
}

interface FocusOption {
  kind: DailyFocusKind;
  targetId: string;
  title: string;
  detail: string;
  done: boolean;
}

export function FocoDoDia({
  state,
  setState,
  onBack,
  onToggleDone,
  onFocusNow,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  onToggleDone: () => void;
  onFocusNow: () => void;
}) {
  const [kind, setKind] = useState<"tarefa" | "habito">("tarefa");
  const [notice, setNotice] = useState<string | null>(null);
  const focus = dailyFocusForDate(state.dailyFocuses, state.simDate);
  const resolved = focus ? resolveDailyFocus(state, focus) : null;
  const history = (state.dailyFocuses ?? []).filter(
    (f) => f.date !== state.simDate,
  );

  const options: FocusOption[] =
    kind === "tarefa"
      ? state.boards
          .flatMap((b) => b.cards.map((c) => ({ board: b, card: c })))
          .filter(({ card }) => card.col !== "done")
          .map(({ board, card }) => ({
            kind,
            targetId: card.id,
            title: card.title,
            detail: board.name,
            done: false,
          }))
        : state.habits
            .filter((h) => !h.doneToday)
            .map((h) => ({
            kind,
            targetId: h.id,
            title: h.name,
              detail: h.meta,
              done: false,
            }));

  const choose = (option: FocusOption) => {
    const next: DailyFocus = {
      date: state.simDate,
      kind: option.kind,
      targetId: option.targetId,
      title: option.title,
      done: option.done,
      chargeTime: focus?.chargeTime ?? DEFAULT_DAILY_FOCUS_CHARGE_TIME,
    };
    setState({
      ...state,
      dailyFocuses: upsertDailyFocus(state.dailyFocuses, next),
    });
    setNotice(
      resolved?.done
        ? `Novo foco do dia: “${option.title}”. A linha da Hoje mostra só ele; o foco cumprido continua riscado onde foi feito. O assistente cobra às ${next.chargeTime} se ainda não estiver feito.`
        : `Foco do dia escolhido: “${option.title}”. O assistente cobra às ${next.chargeTime} se ainda não estiver feito.`,
    );
  };

  return (
    <main aria-label="Foco do dia" className="anim-rise pt-3">
      <BackPill onBack={onBack} />
      <div className="mt-3">
        <TabHero
          why={POR_QUE_FAZER["foco-do-dia"]}
          tutorial={TUTORIAL_FOCO_DIA}
          icon={Crosshair}
          leftIcon={Target}
          rightIcon={Flag}
          gold
          title="Foco do dia"
          subtitle="Não é obrigatório ter um todo dia. O Foco do dia é para aquele dia em que você precisa mesmo fazer uma coisa e quer que ela apareça logo de primeira: você marca uma tarefa ou hábito que já existe como foco — nada de lista nova —, ele fica dentro do card inicial da Hoje, com check à direita, e o assistente cobra no fim do dia se ainda não estiver feito. Se hoje não tem uma coisa assim, é só não escolher: nem todo dia precisa ter um foco do dia."
        >
          {/* Parte do Pomodoro dentro da própria explicação
              (Maurício, 20/12/2026): o que é a técnica, como ela
              ajuda a matar a pendência do foco e o botão com
              ícone para iniciar agora. Com foco pendente, o
              ciclo nasce ligado a ele (botão na cor do tipo:
              hábito verde, tarefa laranja); sem foco, abre o
              Foco rápido solto. No fim do ciclo ligado, o
              aplicativo pergunta se concluiu ou precisa de mais
              uma sessão — nada é marcado sozinho. */}
          <div className="mx-auto mt-3 max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 px-4 py-3 text-left">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]"
              >
                <Timer size={16} />
              </span>
              E o Pomodoro, como entra?
            </h2>
            <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
              A técnica Pomodoro troca a pendência inteira por um ciclo
              curto: 25 minutos de foco numa coisa só e 5 minutos de
              descanso — cada ciclo fechado é 1 Pomodoro completo. Aqui
              ela vira o Foco rápido: em vez de encarar a coisa toda,
              você encara só um ciclo. Com um foco do dia escolhido, o
              ciclo já nasce ligado a esta tarefa ou hábito; quando o
              tempo terminar, o aplicativo pergunta se você concluiu o
              foco ou precisa de mais uma sessão, sem marcar nada
              sozinho.
            </p>
            {/* botão pequeno e discreto, integrado ao texto
                (refino do Maurício em 20/12/2026: o botão largo
                de largura total atrapalhava a fluidez da
                explicação) — pílula baixa em cor suave do tipo
                (hábito verde, tarefa laranja; sem foco, dourado
                suave), frase de apoio ao lado, e respiro
                invisível em volta para o toque continuar fácil */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <button
                type="button"
                onClick={onFocusNow}
                aria-label={
                  resolved && focus && !resolved.done
                    ? `Iniciar agora o Pomodoro ligado ao foco do dia, ${resolved.title}: abrir o Foco rápido e começar o ciclo. No fim, o aplicativo pergunta se você concluiu o foco ou precisa de mais uma sessão.`
                    : "Iniciar agora o Pomodoro: abrir o Foco rápido e começar um ciclo de foco numa coisa só, com descanso depois."
                }
                className={`relative flex h-8 min-h-0 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-bold after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] ${
                  resolved && focus && !resolved.done
                    ? KIND_STYLE[focus.kind].soft
                    : "bg-[var(--gold-soft)] text-[var(--gold)]"
                }`}
              >
                <Play size={14} aria-hidden />
                Iniciar agora o Pomodoro
              </button>
              <p className="min-w-0 flex-1 text-sm leading-snug text-[var(--dim)]">
                {resolved && focus && !resolved.done
                  ? `Vai abrir já ligado ao seu foco: “${resolved.title}”.`
                  : resolved?.done
                    ? "Foco de hoje já cumprido: abre um ciclo novo, sem ligação."
                    : "Sem foco escolhido, abre o Foco rápido solto; escolhendo um abaixo, o ciclo já nasce ligado a ele."}
              </p>
            </div>
          </div>
        </TabHero>
      </div>

      {notice && (
        <p
          role="status"
          className="mt-4 rounded-2xl bg-[var(--green-soft)] px-4 py-3 text-base font-semibold text-[var(--green)]"
        >
          {notice}
        </p>
      )}

      {/* blocos ordenáveis do Foco do dia (20/12/2026,
          depois): hoje, escolher/trocar e histórico trocam
          de lugar com a ordem salva — escolher em cima para
          quem troca todo dia, histórico em cima para quem
          confere a sequência. A explicação (com a parte do
          Pomodoro) fica fixa acima; sem histórico, o bloco
          some da tela sem perder o lugar na ordem */}
      <BlocosOrdenaveis
        toolLabel="Foco do dia"
        {...blocosOrdenaveisProps(state, setState, "foco-do-dia", ["hoje", "escolher", "historico"])}
        blocks={[
          {
            id: "hoje",
            label: "Foco de hoje",
            node: (
              <>
      <section aria-label="Foco de hoje" className="mt-5 rounded-3xl bg-[var(--surface)] px-4 py-4">
        <h2 className="text-lg font-extrabold">Hoje</h2>
        {resolved && focus ? (
          <>
            <div className="mt-3 flex items-center gap-3">
              <span
                aria-hidden
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${KIND_STYLE[focus.kind].soft}`}
              >
                <Crosshair size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-base font-extrabold ${KIND_STYLE[focus.kind].text} ${
                    resolved.done ? "line-through opacity-70" : ""
                  }`}
                >
                  {resolved.title}
                </span>
                <span className="block text-sm text-[var(--dim)]">
                  {resolved.kindLabel} ligada · {resolved.detail}
                </span>
              </span>
              <DailyFocusCheckButton done={resolved.done} title={resolved.title} kind={focus.kind} onToggleDone={onToggleDone} />
            </div>
            {/* o botão do Pomodoro mora na explicação do topo
                ("Iniciar agora o Pomodoro"), sem repetir aqui */}
            <div className="mt-4">
              <p className="text-sm font-extrabold uppercase tracking-wide text-[var(--dim)]">
                Assistente cobra às
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Horário da cobrança do assistente no fim do dia">
                {DAILY_FOCUS_CHARGE_TIMES.map((time) => (
                  <button
                    key={time}
                    type="button"
                    aria-pressed={focus.chargeTime === time}
                    aria-label={`Cobrança do foco do dia às ${time}`}
                    onClick={(event) =>
                      preserveScrollDuring(
                        () =>
                          setState({
                            ...state,
                            dailyFocuses: upsertDailyFocus(state.dailyFocuses, {
                              ...focus,
                              chargeTime: time,
                            }),
                          }),
                        event.currentTarget,
                      )
                    }
                    className={`min-h-11 rounded-full px-4 text-sm font-bold ${
                      focus.chargeTime === time
                        ? KIND_STYLE[focus.kind].fill
                        : "bg-[var(--surface-2)] text-[var(--dim)]"
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-[var(--dim)]">
                Se o foco já estiver feito, o assistente não cobra. Marcar aqui
                marca também a tarefa ou o hábito ligado, nos dois lados.
              </p>
            </div>
            {resolved.done && (
              <button
                type="button"
                aria-label="Foco do dia cumprido. Quer escolher mais um foco para hoje? Toque para ir à seleção entre tarefas e hábitos pendentes. Se ignorar, o foco cumprido permanece."
                onClick={() =>
                  document
                    .getElementById("foco-do-dia-escolher")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="mt-4 flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-[var(--text)] underline decoration-[var(--dim)]/50 underline-offset-4"
              >
                <Crosshair size={14} aria-hidden />
                Quer escolher mais um foco para hoje?
              </button>
            )}
            <button
              type="button"
              aria-label="Tirar o foco de hoje"
              onClick={() => {
                setState({
                  ...state,
                  dailyFocuses: removeDailyFocus(state.dailyFocuses, state.simDate),
                });
                setNotice("Foco de hoje tirado. Escolha outro quando quiser.");
              }}
              className="mt-4 flex min-h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--danger)]"
            >
              <Trash2 size={16} aria-hidden /> Tirar o foco de hoje
            </button>
          </>
        ) : (
          <p className="mt-2 text-base text-[var(--dim)]">
            Nenhum foco escolhido hoje — e tudo bem: não é obrigatório ter
            um todo dia. Só escolha abaixo, entre tarefa ou hábito pendente
            que já existe, se hoje tem uma coisa que você precisa mesmo
            fazer e quer ver logo de primeira.
          </p>
        )}
      </section>
              </>
            ),
          },
          {
            id: "escolher",
            label: "Escolher o foco",
            node: (
              <>
      <section id="foco-do-dia-escolher" aria-label="Escolher o foco do dia" className="mt-5 scroll-mt-4">
        <h2 className="text-lg font-extrabold">
          {focus ? (resolved?.done ? "Escolher mais um foco" : "Trocar o foco") : "Escolher o foco"}
        </h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Só entram pendentes que já existem: tarefa aberta ou hábito
          ainda não feito hoje — meta não entra na escolha. Clicar na linha seleciona —
          lista simples, sem botão expandido por item. Trocar substitui o
          foco de hoje, sem apagar tarefa, meta nem hábito.
        </p>
        <div className="mt-3 flex gap-2" role="group" aria-label="Tipo do foco do dia">
          {(["tarefa", "habito"] as const).map((k) => {
            const Icon = KIND_ICON[k];
            const active = kind === k;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={active}
                aria-label={`Escolher foco entre ${DAILY_FOCUS_KIND_LABEL[k].toLowerCase()}s existentes`}
                onClick={(event) =>
                  preserveScrollDuring(() => setKind(k), event.currentTarget)
                }
                className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${
                  active ? KIND_STYLE[k].fill : KIND_STYLE[k].soft
                }`}
              >
                <Icon size={16} aria-hidden />
                {DAILY_FOCUS_KIND_LABEL[k]}s
              </button>
            );
          })}
        </div>
        {options.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-[var(--surface)] px-4 py-4 text-base text-[var(--dim)]">
            {kind === "tarefa"
              ? "Nenhuma tarefa pendente para ligar. Crie uma em Tarefas e volte aqui."
              : "Nenhum hábito pendente hoje. Todos feitos — ou crie um em Hábitos."}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)]/60 rounded-3xl bg-[var(--surface)] px-4" aria-label={`${DAILY_FOCUS_KIND_LABEL[kind]}s existentes para escolher como foco do dia`}>
            {options.map((option) => {
              const Icon = KIND_ICON[option.kind];
              const selected =
                focus?.kind === option.kind && focus.targetId === option.targetId;
              return (
                <li key={`${option.kind}:${option.targetId}`}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={
                      selected
                        ? `${option.title} já é o foco do dia`
                        : `Escolher ${option.title} como foco do dia`
                    }
                    onClick={(event) =>
                      preserveScrollDuring(() => choose(option), event.currentTarget)
                    }
                    className="flex min-h-11 w-full items-center gap-3 py-3 text-left"
                  >
                    <span
                      aria-hidden
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${KIND_STYLE[option.kind].soft}`}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-bold">
                        {option.title}
                      </span>
                      <span className="block truncate text-sm text-[var(--dim)]">
                        {option.detail}
                      </span>
                    </span>
                    {selected && (
                      <span className={`flex shrink-0 items-center gap-1 text-sm font-bold ${KIND_STYLE[option.kind].text}`}>
                        <Check size={16} strokeWidth={3} aria-hidden /> Foco
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
              </>
            ),
          },
          ...(history.length > 0 ? [
          {
            id: "historico",
            label: "Histórico",
            node: (
              <>
        <section aria-label="Histórico do foco do dia" className="mt-5">
          <h2 className="text-lg font-extrabold">Histórico</h2>
          <ul className="mt-3 divide-y divide-[var(--border)]/60 rounded-3xl bg-[var(--surface)] px-4">
            {history.slice(0, 14).map((item) => {
              const past = resolveDailyFocus(state, item);
              return (
                <li key={item.date} className="flex min-h-11 items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-base font-bold ${
                        past.done ? "text-[var(--dim)] line-through" : ""
                      }`}
                    >
                      {past.title}
                    </span>
                    <span className="block text-sm capitalize text-[var(--dim)]">
                      {dateLabel(item.date, state.simDate)} · {past.kindLabel} ·{" "}
                      {past.done ? "feito" : "não feito"}
                    </span>
                  </span>
                  {past.done && (
                    <Check size={18} strokeWidth={3} className="shrink-0 text-[var(--green)]" aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
              </>
            ),
          },
          ] : [])
        ]}
      />
    </main>
  );
}
