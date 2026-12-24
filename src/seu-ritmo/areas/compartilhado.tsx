/* Peças pequenas compartilhadas entre áreas: avatar, interruptor, tracinhos do hábito, confirmação de excluir, topo padrão e tutorial. Sem regra de negócio própria; recebe dados e callbacks por props. A régua dos congelamentos mora em areas/congelamentos.tsx. */
import { personalizationSectionIsPaid } from "./acesso";
import {
  abrirPreviaBloqueada,
  previaPorNome,
  type PreviaBloqueadaId,
} from "./previa-bloqueada";
import { PorQueFazer } from "./por-que-fazer";
import { preserveScrollDuring } from "./rolagem";
import { useMinimalistLayout } from "./minimalista-contexto";
import {
type SimState
} from "./estado";
import {
ICONS,
type Habit,
type IconKey,
type WeekTickState
} from "./habitos-tipos";
import {
ArrowLeft,
ChevronRight,
GraduationCap,
Lock,
Plus,
SlidersHorizontal,
Sparkles,
Trash2,
X,
type LucideIcon
} from "lucide-react";
import {
createContext,
useContext,
useEffect,
useState,
type ReactNode
} from "react";
import {
createPortal
} from "react-dom";

/* ---------- peças pequenas ---------- */

/* PADRÃO DE TODAS AS ÁREAS (decisão de 19/12/2026, à
   noite; atualizado na madrugada de 20/12/2026): 1) explicação
   SIMPLES no topo, sem dado atual — nada de cumprido ou não
   agora, sem contagem do momento na explicação; 2) botão de
   adicionar logo abaixo da explicação simples; 3) os itens da
   área. Sem link "Ver explicação detalhada" e sem explicação
   detalhada retraída no final: o detalhe mora no Saiba mais da
   área (botãozinho no canto do topo), que tem duas abinhas —
   Explicação detalhada e Como usar, passo a passo.
   BotaoAdicionarTopo é esse botão do passo 2, largura toda,
   levando direto ao formulário daquela área. Área nova
   nasce nesse padrão. */
export function BotaoAdicionarTopo({ label, ariaLabel, onClick }: {
  label: string;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="btn-primary mt-4 flex w-full items-center justify-center gap-1.5 rounded-full py-3.5 text-base font-extrabold"
    >
      <Plus size={16} strokeWidth={3} aria-hidden /> {label}
    </button>
  );
}

/* ---------- Personalizar com destino exato ----------
   Decisão de 19/12/2026: em todo lugar que dá para
   personalizar, botão de personalizar levando direto à seção
   correspondente da Personalização (âncora), nunca ao início
   obrigando a procurar. Quem abre é o App (contexto, como o
   das etiquetas); a seção mora em eu-configuracoes.tsx, com
   id personalizacao-<seção>. Etiquetas, painéis/cartões e
   opções do + são personalização paga: no Simples o botão
   aparece bloqueado, sem sumir; tocar abre a prévia
   interativa da área (previa-bloqueada.tsx), sem entrar
   nela. Aparência,
   combinado da chama e atalhos são grátis nos dois modos
   (régua em areas/acesso.ts) */
export type PersonalizacaoSection =
  | "chama"
  | "etiquetas"
  | "do-seu-jeito"
  | "cartoes"
  | "atalhos"
  | "opcoes-mais";

export const PersonalizarContext = createContext<{
  open: (section: PersonalizacaoSection) => void;
  simpleMode: boolean;
} | null>(null);

export function PersonalizarButton({
  section,
  ariaLabel,
  label = "Personalizar",
  className = "flex min-h-11 shrink-0 items-center gap-0.5 pl-2 text-sm font-medium text-[var(--accent)]",
}: {
  section: PersonalizacaoSection;
  ariaLabel: string;
  label?: string;
  className?: string;
}) {
  const personalizar = useContext(PersonalizarContext);
  if (!personalizar) return null;
  if (personalizar.simpleMode && personalizationSectionIsPaid(section)) {
    const previa: PreviaBloqueadaId =
      section === "etiquetas"
        ? "etiquetas"
        : section === "cartoes"
          ? "paineis-inicial"
          : "opcoes-mais";
    return (
      <button
        type="button"
        onClick={() => abrirPreviaBloqueada(previa)}
        aria-label={`${label} bloqueado: somente na versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área.`}
        className={`${className} flex-wrap text-left text-[var(--dim)]`}
      >
        <SlidersHorizontal size={16} aria-hidden className="opacity-45" /> {label}
        <TextoBloqueado />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => personalizar.open(section)}
      className={className}
    >
      <SlidersHorizontal size={16} aria-hidden /> {label}{" "}
      <ChevronRight size={16} aria-hidden />
    </button>
  );
}

/* Onde o texto fala que algo é personalizável, a própria
   palavra é link clicável direto para o cartão correspondente
   da Personalização (decisão de 19/12/2026, à noite) — não só
   o botão Personalizar ao lado. Dentro do Saiba mais detalhado,
   clicar fecha a janela antes, para a Personalização não
   abrir atrás dela. Sem contexto, volta a ser texto forte
   comum; seção paga no Simples vira texto forte com o
   cadeadinho de bloqueado; tocar abre a prévia interativa
   da área, sem entrar nela */
export function PersonalizavelLink({
  section,
  ariaLabel,
  children,
}: {
  section: PersonalizacaoSection;
  ariaLabel: string;
  children: ReactNode;
}) {
  const personalizar = useContext(PersonalizarContext);
  if (!personalizar) {
    return <strong className="text-[var(--text)]">{children}</strong>;
  }
  if (personalizar.simpleMode && personalizationSectionIsPaid(section)) {
    const previa: PreviaBloqueadaId =
      section === "etiquetas"
        ? "etiquetas"
        : section === "cartoes"
          ? "paineis-inicial"
          : "opcoes-mais";
    return (
      <button
        type="button"
        onClick={() => abrirPreviaBloqueada(previa)}
        aria-label={`${ariaLabel} Bloqueado no Modo Simples: toque para ver a prévia interativa, sem entrar na área.`}
        className="inline-flex min-h-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 align-middle text-left"
      >
        <strong className="text-[var(--text)]">{children}</strong>
        <TextoBloqueado />
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("fechar-tutorial-area"));
        personalizar.open(section);
      }}
      className="inline min-h-0 px-0.5 font-bold text-[var(--accent)] underline decoration-[var(--accent)]/60 underline-offset-2"
    >
      {children}
    </button>
  );
}

/* selo do que ainda é prévia, sem venda/cobrança de verdade */
/* ---------- Saiba mais detalhado da área ----------
   Padrão permanente do Maurício (19/12/2026; abinhas em
   20/12/2026): todo topo de área/ferramenta tem explicação
   rápida de como usa e um botãozinho Saiba mais no canto; ao
   clicar, abre o Saiba mais bem detalhado daquela área, com duas
   abinhas com papéis separados (reescritas em 20/12/2026):
   Explicação detalhada explica o porquê — o que é, para que
   serve, as regras, sem nenhum "toque em"; Como usar é só o
   passo a passo de botões, na ordem de mexer, sem repetir o
   porquê. Sem link
   "Ver explicação detalhada" no topo e sem detalhada retraída
   no final da área: tudo mora aqui. O conteúdo de cada
   tutorial mora em areas/tutoriais.tsx; aqui fica só o botão
   e a janela que ele abre, um desenho só para o aplicativo
   inteiro */
export interface AreaTutorial {
  title: string;
  intro: string;
  /* desenho/quadro opcional logo depois da introdução (ex.: os
     quatro quadrantes coloridos da matriz de Eisenhower) */
  extra?: ReactNode;
  /* aba Explicação detalhada: só o porquê — o que é, para que
     serve, as regras, os pontos. Nada de "toque em..." */
  steps: { heading: string; body: ReactNode }[];
  /* aba Como usar: só o passo a passo de botões — cada item
     começa pelo toque e diz o que preencher/escolher, na ordem
     de mexer, sem repetir o porquê da detalhada */
  comoUsar?: { heading: string; body: ReactNode }[];
}

export function AreaTutorialButton({
  tutorial,
  label = "Saiba mais",
  ariaLabel,
  icon: Icon = GraduationCap,
  variant = "corner",
}: {
  tutorial: AreaTutorial;
  label?: string;
  ariaLabel?: string;
  icon?: LucideIcon;
  /* corner: botãozinho no canto do topo · chip: botão largo
     dentro do topo (ex.: entender a matriz de Eisenhower) */
  variant?: "corner" | "chip";
}) {
  const [open, setOpen] = useState(false);
  const [aba, setAba] = useState<"detalhada" | "como-usar">("detalhada");
  useEffect(() => {
    if (!open) return;
    setAba("detalhada");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClose = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("fechar-tutorial-area", onClose);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("fechar-tutorial-area", onClose);
    };
  }, [open ]);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={ariaLabel ?? `${tutorial.title}. Abrir.`}
        onClick={() => setOpen(true)}
        className={
          variant === "corner"
            ? "absolute right-3 top-3 z-10 flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--accent)]/45 bg-[var(--accent-soft)]/80 px-3 text-xs font-extrabold text-[var(--accent)]"
            : "mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--text)] ring-1 ring-[var(--border)]"
        }
      >
        <Icon size={variant === "corner" ? 15 : 18} aria-hidden /> {label}
        {variant === "chip" && <ChevronRight size={16} aria-hidden className="text-[var(--dim)]" />}
      </button>
      {/* a janela vai para o corpo da página (portal): dentro do
          topo ela ficaria presa no cartão, que recorta o excesso */}
      {open &&
        createPortal(
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={tutorial.title}
          onClick={() => setOpen(false)}
        >
          <div
            className="anim-rise max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] border border-[var(--border)] bg-[var(--bg)] px-5 pb-safe-offset-8 pt-4 sm:rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 -mx-5 flex items-start gap-3 bg-[var(--bg)] px-5 pb-3 pt-1">
              <span
                aria-hidden
                className="logo-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              >
                <GraduationCap size={22} />
              </span>
              <h2
                className="min-w-0 flex-1 text-xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {tutorial.title}
              </h2>
              <button
                type="button"
                aria-label="Fechar Saiba mais"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)]"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            {/* duas abinhas: Explicação detalhada e Como usar */}
            <div
              className="grid grid-cols-2 gap-1.5 rounded-full bg-[var(--surface)] p-1.5"
              role="tablist"
              aria-label={tutorial.title}
            >
              {(
                [
                  { key: "detalhada", label: "Explicação detalhada" },
                  { key: "como-usar", label: "Como usar" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={aba === tab.key}
                  aria-label={`Aba ${tab.label} do Saiba mais`}
                  onClick={() => setAba(tab.key)}
                  className={`min-h-11 rounded-full px-2 text-sm font-extrabold transition-colors ${
                    aba === tab.key
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "text-[var(--dim)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {aba === "detalhada" ? (
              <>
                <p className="mt-4 text-base leading-snug text-[var(--dim)]">{tutorial.intro}</p>
                <p className="mt-2 text-sm font-bold text-[var(--accent)]">
                  Aqui é o porquê: o que é e as regras. Para mexer, toque na
                  abinha Como usar.
                </p>
                {tutorial.extra}
              </>
            ) : (
              <p className="mt-4 text-base leading-snug text-[var(--dim)]">
                <span className="font-bold text-[var(--accent)]">
                  Aqui é o passo a passo de botões:
                </span>{" "}
                siga na ordem, um toque de cada vez. O porquê de cada coisa
                fica na abinha Explicação detalhada.
              </p>
            )}
            <ol className="mt-4 space-y-3">
              {(aba === "detalhada" ? tutorial.steps : (tutorial.comoUsar ?? tutorial.steps)).map((step, i) => (
                <li
                  key={step.heading}
                  className="flex gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
                >
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-extrabold text-[var(--accent)]"
                  >
                    {aba === "como-usar" ? i + 1 : "?"}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-bold">{step.heading.replace(/^\d+\.\s*/, "")}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                      {step.body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-primary mt-5 flex w-full items-center justify-center rounded-full py-3.5 text-base font-extrabold"
            >
              Entendi, voltar
            </button>
          </div>
        </div>,
        document.body,
        )}
    </>
  );
}

/* ---------- topo padrão das áreas ----------
   Decisão de 19/12/2026: os topos das abas e das ferramentas
   no mesmo estilo — título centralizado, explicação rápida
   de como usa logo na entrada e o botãozinho Saiba mais
   detalhado no canto. A Hoje mantém o cartão da chama como
   topo dela (com o Saiba mais no canto). Um componente só,
   para o padrão não divergir de área para área. Estilo do
   resumo (19/12/2026, à noite): uma moldurinha em volta da
   explicação resumida, do mesmo tamanho em todas as áreas,
   na cor da área — verde onde a área é verde, dourado onde
   é dourado (Ranking, Marketplace) — sem enfeite que pareça
   calendário */
export function TabHero({
  icon: Icon,
  title,
  subtitle,
  why,
  pill,
  badge,
  gold = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  tutorial,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: ReactNode;
  /* "por que fazer" da ferramenta, abrindo a explicação */
  why?: string;
  pill?: string;
  badge?: ReactNode;
  gold?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  tutorial?: AreaTutorial;
  children?: ReactNode;
}) {
  /* modo minimalista (20/12/2026): o topo mantém título,
     explicação, "por que fazer" e botões exatamente como
     estavam; só perde o brilho degradê de fundo e o ícone
     grande colorido vira ícone na cor sobre superfície
     neutra, com a cor morando na borda fina */
  const minimalistLayout = useMinimalistLayout();
  return (
    <section
      aria-label={title}
      className={`relative overflow-hidden rounded-[28px] border bg-[var(--surface)] px-5 py-5 text-center ${gold ? "border-[var(--gold)]/40" : "border-[var(--accent)]/35"}`}
      style={
        minimalistLayout
          ? undefined
          : {
              background: gold
                ? "radial-gradient(320px 170px at 50% 0%, rgba(255,170,40,0.13), transparent 72%), var(--surface)"
                : "radial-gradient(320px 170px at 50% 0%, rgba(0,220,130,0.11), transparent 72%), var(--surface)",
            }
      }
    >
      {LeftIcon && (
        <span
          aria-hidden
          className={`absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl ${gold ? "bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}
        >
          <LeftIcon size={18} />
        </span>
      )}
      {RightIcon && !tutorial && (
        <span aria-hidden className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]">
          <RightIcon size={18} />
        </span>
      )}
      {tutorial && <AreaTutorialButton tutorial={tutorial} />}
      <div className="relative">
        <span
          aria-hidden
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${minimalistLayout ? `${gold ? "text-[var(--gold)]" : "text-[var(--accent)]"}` : `text-white shadow-lg ${gold ? "bg-gradient-to-br from-[#ffb300] to-[#ff7a1a] shadow-orange-500/25" : "logo-tile shadow-emerald-500/25"}`}`}
        >
          <Icon size={26} strokeWidth={2.1} />
        </span>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <h1 className="text-2xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </h1>
          {badge}
        </div>
        {/* a explicação resumida dentro da moldurinha na cor da
            área, mesmo tamanho em todas: é o resumo, separado
            do título, sem parecer calendário */}
        <div
          className={`mx-auto mt-3 max-w-md rounded-2xl border px-4 py-3 ${minimalistLayout ? "border-transparent bg-transparent px-1" : gold ? "border-[var(--gold)]/45 bg-[var(--gold-soft)]/35" : "border-[var(--accent)]/40 bg-[var(--accent-soft)]/45"}`}
        >
          {why && <PorQueFazer text={why} gold={gold} />}
          <p className={`text-sm leading-snug text-[var(--dim)] ${why ? "mt-2" : ""}`}>{subtitle}</p>
        </div>
        {pill && (
          <p className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${gold ? "bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}>
            {pill}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

/* voltar das subáreas (ferramenta aberta): pílula discreta
   acima do topo padrão, como em Metas — quem apresenta a área
   é o TabHero logo abaixo */
export function BackPill({ onBack, label = "Voltar" }: { onBack: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onBack}
      aria-label={label}
      className="flex h-11 items-center gap-1 rounded-full bg-[var(--surface)] pl-2.5 pr-3.5 text-base font-semibold"
    >
      <ArrowLeft size={18} aria-hidden /> {label}
    </button>
  );
}

/* Sem selo "Em breve" no aplicativo (20/12/2026, pedido do
   Maurício): área paga no Simples é só o bloqueado uniforme
   abaixo; no Completo ela abre, sem selo de espera. */

/* Área paga no Modo Simples (20/12/2026, pedidos do Maurício):
   TODA área paga aparece BLOQUEADA, sem sumir da tela — ícone
   clarinho/apagado, cadeadinho e o escrito "Bloqueado ·
   somente versão paga". Tocar NÃO entra na área: abre a
   prévia interativa dela (previa-bloqueada.tsx), com ato
   prático simulado e abinha de explicação; fechar volta para
   onde estava. Vale para Marketplace, Desafios, Jogos,
   Quadros, Foco rápido, Assistente, Ranking, Painel
   interativo, Conquistas, Personalização e qualquer área só
   do Completo. */
export function TextoBloqueado({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-extrabold leading-tight text-[var(--gold)] ${className}`}
    >
      <Lock size={12} strokeWidth={3} aria-hidden />
      Bloqueado · somente versão paga
    </span>
  );
}

/* linha de área paga bloqueada: ícone clarinho, nome apagado,
   cadeadinho e o escrito; tocar abre a prévia interativa */
export function AreaPagaBloqueada({
  icon: Icon,
  name,
  info,
  color,
}: {
  icon: LucideIcon;
  name: string;
  info?: string;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => abrirPreviaBloqueada(previaPorNome(name))}
      aria-label={`${name} bloqueado: somente na versão paga, o Completo. Toque para ver a prévia interativa, sem entrar na área.`}
      className="flex min-h-11 w-full items-center gap-3 rounded-3xl border border-[var(--gold)]/30 bg-[var(--gold-soft)]/25 px-4 py-3 text-left"
    >
      <span
        aria-hidden
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] opacity-45"
        style={{ color: color ?? "var(--dim)" }}
      >
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-extrabold leading-snug text-[var(--dim)]">
          {name}
        </span>
        {info && (
          <span className="block text-sm leading-snug text-[var(--dim)] opacity-80">
            {info}
          </span>
        )}
        <TextoBloqueado className="mt-0.5" />
      </span>
      <Lock size={18} aria-hidden className="shrink-0 text-[var(--gold)] opacity-80" />
    </button>
  );
}

export function HabitIcon({ icon, size = 22 }: { icon: IconKey; size?: number }) {
  const Icon = ICONS[icon] ?? Sparkles;
  return <Icon size={size} strokeWidth={2.2} aria-hidden />;
}

/* Semanas seguidas na sequência atual (tracinhos verdes desde o último vermelho) */
export function chainRun(habit: Habit): number {
  let run = 0;
  for (let i = habit.chain.length - 1; i >= 0; i--) {
    if (habit.chain[i] !== "done") break;
    run++;
  }
  return run;
}

export function ticksCaption(habit: Habit): string {
  const run = chainRun(habit);
  if (habit.weekDone >= habit.weekTarget) {
    const total = run + 1;
    return `Semana completa · ${total} ${total === 1 ? "semana seguida" : "semanas seguidas"}`;
  }
  if (run === 0 && habit.chain[habit.chain.length - 1] === "broken") return "Recomeçando a corrente";
  if (run > 0) return `${run} ${run === 1 ? "semana seguida" : "semanas seguidas"}`;
  return "Primeira semana em curso";
}

/* Um tracinho da sequência: barrinha arredondada, a mesma nos
   dois modos. Verde = semana completa; vermelho = semana que
   falhou; laranja bem clarinho, quase amarelo (#ffd23e,
   pedido do Maurício em 18/12/2026) = semana atual, em curso —
   o último tracinho, o que ainda está carregando. */
export function WeekTick({ state }: { state: WeekTickState | "current" | "closed" }) {
  const color =
    state === "done" || state === "closed"
      ? "var(--green)"
      : state === "broken"
        ? "#ff6b6b"
        : "#ffd23e";
  return (
    <span
      aria-hidden
      className={`h-1.5 w-4 shrink-0 rounded-full ${state === "closed" ? "anim-pop" : ""}`}
      style={{ background: color }}
    />
  );
}

/* Os tracinhos do hábito, embaixo do nome: histórico de semanas
   + o tracinho da semana atual (laranja em curso, verde quando
   completa), com a legenda e a contagem da semana. Um desenho
   só, igual no Simples e no Completo. Na lista minimalista da
   Hoje (onlyTicks), vão só os tracinhos, sem a legenda escrita
   — check, nome e tracinhos, sem outros detalhes. */
export function HabitTicks({
  habit,
  onlyTicks = false,
}: {
  habit: Habit;
  onlyTicks?: boolean;
}) {
  const closed = habit.weekDone >= habit.weekTarget;
  const ticks = habit.chain.slice(-10);
  const hidden = habit.chain.length - ticks.length;
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
      <span className="flex items-center gap-1" aria-hidden>
        {hidden > 0 && <span className="mr-0.5 text-xs font-semibold text-[var(--dim)]">+{hidden}</span>}
        {ticks.map((tick, i) => (
          <WeekTick key={i} state={tick} />
        ))}
        <WeekTick state={closed ? "closed" : "current"} />
      </span>
      {!onlyTicks && (
        <span className={`text-xs font-semibold ${closed ? "text-[var(--green)]" : "text-[var(--dim)]"}`}>
          {ticksCaption(habit)}
          <span className="font-medium text-[var(--dim)]">
            {" "}· {Math.min(habit.weekDone, habit.weekTarget)} de {habit.weekTarget} nesta semana
          </span>
        </span>
      )}
    </span>
  );
}

/* identidade da pessoa, do Eu, aba Perfil: nome e foto de perfil
   aparecem no topo, no Eu, no perfil público, nas comunidades e
   no Juntos — um lugar só para trocar */
export function myName(state: SimState): string {
  return state.settings.displayName?.trim() || "Você";
}
export function myFirstName(state: SimState): string {
  return myName(state).split(" ")[0] ?? myName(state);
}
export function myInitials(state: SimState): string {
  const parts = myName(state).split(" ").filter(Boolean);
  const first = parts[0]?.[0] ?? "V";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}
export function myPhoto(state: SimState): string | null {
  return state.settings.profilePhoto ?? null;
}

export function Avatar({
  initials,
  color,
  size = 48,
  photoUrl,
}: {
  initials: string;
  color: string;
  size?: number;
  /* foto da pessoa, quando houver; sem foto, iniciais coloridas */
  photoUrl?: string | null;
}) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt=""
        aria-hidden
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.34, fontFamily: "var(--font-display)" }}
    >
      {initials}
    </div>
  );
}

export function Toggle({ label, hint, value, onChange }: { label: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  /* interruptor de verdade para o leitor de tela (20/12/2026):
     papel switch + ligado/desligado. Padrão travado da mesma
     noite: selecionar o interruptor nunca rola a tela — ele
     fica parado no menu onde foi selecionado, ancorado nele
     mesmo (areas/rolagem.ts), mesmo se a troca mudar alturas
     acima dele, como ligar/desligar o modo minimalista. O
     estado também vai escrito embaixo do interruptor
     (Ligado/Desligado), para a ativação nunca parecer que
     não aconteceu */
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={`${label}: ${value ? "ligado" : "desligado"}. ${hint}`}
      onClick={(event) =>
        preserveScrollDuring(() => onChange(!value), event.currentTarget)
      }
      className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
    >
      <span>
        <span className="block text-base font-medium">{label}</span>
        <span className="block text-sm text-[var(--dim)]">{hint}</span>
      </span>
      <span className="flex shrink-0 flex-col items-center gap-1">
        <span
          aria-hidden
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${value ? "bg-[var(--accent)]" : "bg-[var(--switch-off-track)]"}`}
        >
          <span
            className="absolute top-1 h-6 w-6 rounded-full bg-white shadow ring-1 ring-black/15 transition-all"
            style={{ left: value ? 26 : 4 }}
          />
        </span>
        <span
          aria-hidden
          className={`text-xs font-extrabold ${value ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}
        >
          {value ? "Ligado" : "Desligado"}
        </span>
      </span>
    </button>
  );
}

export const CONFETTI = [
  { left: "6%", delay: "0s", color: "#00dc82" },
  { left: "16%", delay: "0.15s", color: "#2fe08c" },
  { left: "28%", delay: "0.05s", color: "#ffc21c" },
  { left: "40%", delay: "0.25s", color: "#c96f4a" },
  { left: "52%", delay: "0.1s", color: "#00dc82" },
  { left: "63%", delay: "0.3s", color: "#eafff3" },
  { left: "74%", delay: "0s", color: "#2fe08c" },
  { left: "85%", delay: "0.2s", color: "#ffc21c" },
  { left: "93%", delay: "0.12s", color: "#00dc82" },
];

/* ---------- app ---------- */

/* confirmação de exclusão padrão do aplicativo inteiro: o botão
   Excluir fica sempre visível no item; tocar nele abre esta
   pergunta no próprio cartão, e depois de excluir aparece o
   Desfazer embaixo da tela */
export function DeleteConfirm({
  question,
  confirmLabel = "Sim, excluir",
  onConfirm,
  onCancel,
}: {
  question: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={question}
      className="anim-rise mt-2.5 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3.5"
    >
      <p className="text-sm leading-snug">{question}</p>
      <div className="mt-3 flex gap-2.5">
        <button
          type="button"
          onClick={onConfirm}
          aria-label={`${confirmLabel}: ${question}`}
          className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#ff5a4e] px-3 text-sm font-bold text-white"
        >
          <Trash2 size={16} aria-hidden /> {confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 flex-1 rounded-full bg-[var(--surface)] px-3 text-sm font-semibold"
        >
          Manter
        </button>
      </div>
    </div>
  );
}

/* horário em que a pessoa costuma marcar (mediana dos checks):
   o lembrete mira esse horário, não um genérico */
export function usualCheckInLabel(state: SimState): string | null {
  const times = [...(state.checkInTimes ?? [])].sort((a, b) => a - b);
  if (times.length < 3) return null;
  const median = times[Math.floor(times.length / 2)] ?? 0;
  const hh = String(Math.floor(median / 60)).padStart(2, "0");
  const mm = String(median % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/* o salvamento guardado está íntegro? Se não estiver, a gente NÃO
   abre zerado: guarda cópia do original e deixa a pessoa escolher */
export function rawStateIsIntact(raw: string | null): boolean {
  if (!raw) return true;
  try {
    const parsed = JSON.parse(raw) as Partial<SimState>;
    return Array.isArray(parsed.habits) && Array.isArray(parsed.friends);
  } catch {
    return false;
  }
}
