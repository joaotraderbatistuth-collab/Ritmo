/* Jogos — Verdadeiro ou Mito: cartas de saúde, treino e hábitos
   para arrastar (direita = verdadeiro, esquerda = mito), com a
   explicação logo depois de cada resposta, para aprender jogando.
   Sozinho ou com um amigo: na simulação o amigo responde ao final
   (como no duelo de quiz); no aplicativo real ele responderia no
   aparelho dele, com o mesmo baralho. O banco de cartas é conteúdo
   de exemplo da simulação; no app real vira conteúdo versionado no
   servidor (`truth_myth_cards`) e as partidas, `truth_myth_games`. */
import {
Avatar,
} from "./compartilhado";
import {
type SimState
} from "./estado";
import {
quizHash
} from "./jogos";
import {
Check,
Flame,
HeartPulse,
Layers,
Lightbulb,
RotateCcw,
Sparkles,
Trash2,
X
} from "lucide-react";
import {
useEffect,
useRef,
useState
} from "react";

export type TruthMythCategory = "misturado" | "saude" | "treino" | "habitos";

export interface TruthMythCard {
  id: string;
  category: Exclude<TruthMythCategory, "misturado">;
  statement: string;
  isTrue: boolean;
  /* explicação curta que aparece depois da resposta: é aqui que
     a pessoa aprende, acerte ou erre */
  explanation: string;
}

export interface TruthMythGame {
  /* aplicativo real: pontos do resultado já creditados (duelo com amigo) */
  resultadoAplicado?: boolean;
  id: string;
  category: TruthMythCategory;
  /* ausente = jogou sozinho */
  opponentId?: string;
  opponentName?: string;
  cardIds: string[];
  myAnswers: boolean[];
  myScore: number;
  opponentScore: number | null;
  pointsWon: number;
  createdAt: number;
}

export const TRUTH_MYTH_CATEGORIES: {
  key: TruthMythCategory;
  label: string;
  hint: string;
}[] = [
  { key: "misturado", label: "Misturado", hint: "um pouco de tudo" },
  { key: "saude", label: "Saúde", hint: "corpo, sono e comida" },
  { key: "treino", label: "Treino", hint: "corrida e exercício" },
  { key: "habitos", label: "Hábitos", hint: "constância sem culpa" },
];

export const TRUTH_MYTH_CARDS: TruthMythCard[] = [
  /* ---------- saúde ---------- */
  {
    id: "saude-sede",
    category: "saude",
    statement: "Só beber água quando bate a sede é sempre suficiente.",
    isTrue: false,
    explanation:
      "A sede já é um sinal de que o corpo está pedindo água. No calor e no treino, beber aos poucos ao longo do dia mantém a hidratação sem depender só da sede.",
  },
  {
    id: "saude-sono",
    category: "saude",
    statement: "Dormir de 7 a 9 horas ajuda a memória e a energia do dia seguinte.",
    isTrue: true,
    explanation:
      "É durante o sono que o corpo se recupera e o cérebro organiza o que aprendeu. Dormir bem rende mais que qualquer atalho no dia seguinte.",
  },
  {
    id: "saude-suor",
    category: "saude",
    statement: "Suar muito elimina toxinas e emagrece de verdade.",
    isTrue: false,
    explanation:
      "O suor serve para esfriar o corpo. O peso que cai na balança depois de suar é água, e volta ao reidratar — quem limpa o corpo é fígado e rim.",
  },
  {
    id: "saude-protetor",
    category: "saude",
    statement: "Protetor solar só é preciso em dia de sol forte.",
    isTrue: false,
    explanation:
      "Os raios ultravioleta atravessam as nuvens. Em dia nublado, a pele continua recebendo radiação — principalmente em treino ao ar livre.",
  },
  {
    id: "saude-comer-noite",
    category: "saude",
    statement: "Comer à noite sempre engorda mais do que comer de dia.",
    isTrue: false,
    explanation:
      "O que mais pesa é o total do dia e a qualidade do que se come. Comer muito tarde pode atrapalhar o sono e a digestão, mas o relógio sozinho não engorda.",
  },
  {
    id: "saude-fibras",
    category: "saude",
    statement: "Fibras ajudam o intestino e aumentam a saciedade.",
    isTrue: true,
    explanation:
      "Frutas, verduras, feijão e grãos integrais têm fibras que alimentam o intestino e fazem a refeição segurar a fome por mais tempo.",
  },
  {
    id: "saude-detox",
    category: "saude",
    statement: "Suco detox limpa o fígado e desintoxica o corpo.",
    isTrue: false,
    explanation:
      "Quem desintoxica o corpo, todo dia, é o fígado com a ajuda dos rins. Suco pode ser gostoso e nutritivo, mas não faz esse trabalho por eles.",
  },
  {
    id: "saude-alongar-frio",
    category: "saude",
    statement: "Alongar forte, a frio, antes do treino evita lesão com certeza.",
    isTrue: false,
    explanation:
      "Alongamento forte a frio pode até atrapalhar o desempenho. Para preparar o corpo, aquecimento progressivo — trote leve, mobilidade — funciona melhor.",
  },
  /* ---------- treino ---------- */
  {
    id: "treino-conversar",
    category: "treino",
    statement: "Correr num ritmo em que dá para conversar constrói a base aeróbica.",
    isTrue: true,
    explanation:
      "Esse é o treino leve, a famosa zona 2: ele fortalece coração e pulmões e é a base que sustenta os treinos fortes depois.",
  },
  {
    id: "treino-dor",
    category: "treino",
    statement: "Se não doer no dia seguinte, o treino não valeu.",
    isTrue: false,
    explanation:
      "Dor muscular tardia aparece quando o estímulo é novo, não quando o treino é bom. Evoluir sem dor é sinal de adaptação, não de treino fraco.",
  },
  {
    id: "treino-descanso",
    category: "treino",
    statement: "Descanso faz parte do treino: é nele que o corpo evolui.",
    isTrue: true,
    explanation:
      "O treino é o estímulo; a melhora acontece na recuperação, com sono e comida. Sem descanso, o corpo só acumula cansaço.",
  },
  {
    id: "treino-maximo",
    category: "treino",
    statement: "Correr no máximo todo dia é o jeito mais rápido de melhorar.",
    isTrue: false,
    explanation:
      "Treino forte todo dia cobra a conta em lesão e estagnação. A maior parte dos treinos de quem evolui é leve, com dias fortes bem espaçados.",
  },
  {
    id: "treino-forca",
    category: "treino",
    statement: "Treino de força duas vezes por semana ajuda músculos e ossos.",
    isTrue: true,
    explanation:
      "Força protege as articulações, mantém a massa muscular e fortalece os ossos em qualquer idade — e ainda ajuda quem corre.",
  },
  {
    id: "treino-aquecer",
    category: "treino",
    statement: "Aquecer de forma progressiva prepara o corpo para o esforço.",
    isTrue: true,
    explanation:
      "Começar leve e ir subindo aumenta a temperatura e a circulação aos poucos. É o jeito mais simples de render melhor e se machucar menos.",
  },
  {
    id: "treino-tenis",
    category: "treino",
    statement: "Um tênis caro substitui o treino bem feito.",
    isTrue: false,
    explanation:
      "Tênis adequado ajuda no conforto, mas quem constrói condicionamento é a constância dos treinos — nenhum equipamento faz isso por você.",
  },
  {
    id: "treino-dez-mil",
    category: "treino",
    statement: "10 mil passos por dia é um número mágico e obrigatório.",
    isTrue: false,
    explanation:
      "O número ficou famoso por uma campanha antiga. Os benefícios de caminhar aparecem bem antes disso: o que conta é se mexer mais que ontem.",
  },
  /* ---------- hábitos ---------- */
  {
    id: "habitos-21-dias",
    category: "habitos",
    statement: "Um hábito novo leva exatamente 21 dias para se formar.",
    isTrue: false,
    explanation:
      "O tempo varia muito de pessoa para pessoa e de hábito para hábito — pode ser semanas ou meses. O que forma o hábito é repetir, não o calendário.",
  },
  {
    id: "habitos-pequeno",
    category: "habitos",
    statement: "Começar pequeno, todo dia, facilita manter a constância.",
    isTrue: true,
    explanation:
      "Cinco minutos que acontecem valem mais que uma hora que nunca sai do plano. Começo pequeno derruba a barreira dos dias difíceis.",
  },
  {
    id: "habitos-falhar",
    category: "habitos",
    statement: "Falhar um dia apaga todo o progresso do hábito.",
    isTrue: false,
    explanation:
      "Um dia falhado é só um dia. O que quebra o hábito é transformar a falha em desistência — retomar no dia seguinte mantém a corrente viva.",
  },
  {
    id: "habitos-ambiente",
    category: "habitos",
    statement: "Deixar o tênis visível, perto da porta, ajuda a sair para treinar.",
    isTrue: true,
    explanation:
      "O ambiente manda muito no comportamento: o que está à vista e fácil de pegar vira gatilho. Arrumar o caminho é metade do hábito.",
  },
  {
    id: "habitos-motivacao",
    category: "habitos",
    statement: "É preciso esperar a motivação chegar para começar.",
    isTrue: false,
    explanation:
      "Na prática é o contrário: começar — mesmo sem vontade, por poucos minutos — é o que gera motivação para continuar.",
  },
  {
    id: "habitos-anotar",
    category: "habitos",
    statement: "Anotar o progresso ajuda a manter o hábito.",
    isTrue: true,
    explanation:
      "Ver a sequência de dias cumpridos cria vontade de não quebrar a corrente. É o mesmo efeito da chama e da planta aqui do Seu Ritmo.",
  },
  {
    id: "habitos-segunda",
    category: "habitos",
    statement: "Mudar tudo de uma vez na segunda-feira funciona melhor.",
    isTrue: false,
    explanation:
      "Muitas mudanças juntas disputam a mesma energia e caem juntas. Uma de cada vez, bem encaixada na rotina, dura muito mais.",
  },
  {
    id: "habitos-recompensa",
    category: "habitos",
    statement: "Uma recompensa pequena e imediata reforça o hábito novo.",
    isTrue: true,
    explanation:
      "O cérebro repete o que traz retorno rápido: marcar o feito, ganhar pontos, ouvir um parabéns. Recompensa pequena hoje sustenta o hábito de amanhã.",
  },
];

export const TRUTH_MYTH_ROUND_SIZE = 10;

/* cartas da partida na categoria escolhida: misturado joga 10;
   categoria sozinha joga o banco dela (hoje 8) — a tela mostra
   o número real, nunca promete carta que não existe */
export function truthMythRoundSize(category: TruthMythCategory): number {
  const pool =
    category === "misturado"
      ? TRUTH_MYTH_CARDS.length
      : TRUTH_MYTH_CARDS.filter((card) => card.category === category).length;
  return Math.min(TRUTH_MYTH_ROUND_SIZE, pool);
}

/* baralho da partida: embaralha de forma determinística pela
   semente (a mesma partida tem sempre as mesmas cartas, e o amigo
   joga com o baralho idêntico) */
export function buildTruthMythDeck(
  category: TruthMythCategory,
  seed: string,
  count: number = TRUTH_MYTH_ROUND_SIZE,
): TruthMythCard[] {
  const pool =
    category === "misturado"
      ? TRUTH_MYTH_CARDS
      : TRUTH_MYTH_CARDS.filter((card) => card.category === category);
  const shuffled = [...pool].sort(
    (a, b) => quizHash(`${seed}-${a.id}`) - quizHash(`${seed}-${b.id}`),
  );
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/* pontos da partida: sozinho ganha por acerto; com amigo segue a
   régua do duelo de quiz (vencer leva mais, empate divide) */
import { truthMythPoints } from "./jogos-regras";
export { truthMythPoints };

const CATEGORY_STYLE: Record<
  Exclude<TruthMythCategory, "misturado">,
  { label: string; color: string; soft: string }
> = {
  saude: { label: "Saúde", color: "#ff7ab6", soft: "#38182a" },
  treino: { label: "Treino", color: "#2fe08c", soft: "#06301f" },
  habitos: { label: "Hábitos", color: "#ffc21c", soft: "#33270a" },
};

/* distância de arrasto que confirma a resposta */
const SWIPE_THRESHOLD = 80;

export function VerdadeiroOuMitoSection({
  state,
  setState,
}: {
  state: SimState;
  setState: (s: SimState) => void;
}) {
  const games = state.truthMythGames ?? [];
  const [category, setCategory] = useState<TruthMythCategory>("misturado");
  const [withFriend, setWithFriend] = useState(false);
  const [opponentId, setOpponentId] = useState(state.friends[0]?.id ?? "");
  const [notice, setNotice] = useState("");

  /* partida em andamento (só na tela; o resultado entra no
     histórico ao terminar) */
  const [deck, setDeck] = useState<TruthMythCard[] | null>(null);
  const [gameId, setGameId] = useState("");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [revealed, setRevealed] = useState<boolean | null>(null);
  const [finished, setFinished] = useState<TruthMythGame | null>(null);
  /* aplicativo real: partida que um amigo me mandou (mesmo baralho) */
  const [recebido, setRecebido] = useState<TruthMythGame | null>(null);

  /* arrasto da carta */
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<1 | -1 | 0>(0);
  const dragStartX = useRef<number | null>(null);
  const leaveTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  const card = deck?.[index];
  const score = answers.filter(
    (answer, i) => deck && answer === deck[i]?.isTrue,
  ).length;
  const streak = (() => {
    let count = 0;
    for (let i = answers.length - 1; i >= 0; i--) {
      if (deck && answers[i] === deck[i]?.isTrue) count++;
      else break;
    }
    return count;
  })();

  /* jogar o baralho que um amigo mandou: as mesmas cartas, na mesma ordem */
  function playReceived(game: TruthMythGame) {
    const cards = game.cardIds
      .map((cid) => TRUTH_MYTH_CARDS.find((c) => c.id === cid))
      .filter((c): c is TruthMythCard => Boolean(c));
    if (cards.length === 0) return;
    setRecebido(game);
    setGameId(game.id);
    setCategory(game.category);
    setDeck(cards);
    setIndex(0);
    setAnswers([]);
    setRevealed(null);
    setFinished(null);
    setDragX(0);
    setLeaving(0);
    setNotice("");
  }

  function startGame() {
    setRecebido(null);
    const id = `verdade-mito-${Date.now()}`;
    setGameId(id);
    setDeck(buildTruthMythDeck(category, id));
    setIndex(0);
    setAnswers([]);
    setRevealed(null);
    setFinished(null);
    setDragX(0);
    setLeaving(0);
    setNotice("");
  }

  function answer(choice: boolean) {
    if (!deck || !card || revealed !== null || leaving !== 0) return;
    /* a carta voa para o lado escolhido e a explicação entra */
    setLeaving(choice ? 1 : -1);
    setDragging(false);
    leaveTimer.current = window.setTimeout(() => {
      setAnswers((current) => [...current, choice]);
      setRevealed(choice);
      setLeaving(0);
      setDragX(0);
    }, 230);
  }

  function nextCard() {
    if (!deck) return;
    if (index + 1 < deck.length) {
      setIndex(index + 1);
      setRevealed(null);
      return;
    }
    finishGame();
  }

  function finishGame() {
    if (!deck) return;
    const myScore = answers.filter(
      (answer, i) => answer === deck[i]?.isTrue,
    ).length;
    /* aplicativo real: o amigo joga o mesmo baralho no aparelho
       dele; o placar dele chega pelo servidor. Sem o placar dele
       ainda, nada de ponto de vitória agora — entra quando os dois
       tiverem jogado (areas/social-ponte.ts) */
    if (recebido) {
      const opponentScore = recebido.opponentScore;
      const pointsWon = opponentScore === null ? 0 : truthMythPoints(myScore, opponentScore);
      const game: TruthMythGame = {
        ...recebido,
        myAnswers: answers,
        myScore,
        pointsWon,
        resultadoAplicado: opponentScore !== null,
      };
      setState({
        ...state,
        points: state.points + pointsWon,
        monthPoints: (state.monthPoints ?? 0) + pointsWon,
        truthMythGames: games.map((g) => (g.id === recebido.id ? game : g)),
      });
      setRecebido(null);
      setFinished(game);
      setDeck(null);
      setRevealed(null);
      return;
    }
    const opponent = withFriend
      ? state.friends.find((f) => f.id === opponentId)
      : undefined;
    const opponentScore = null;
    const pointsWon = opponent ? 0 : truthMythPoints(myScore, null);
    const game: TruthMythGame = {
      id: gameId,
      category,
      opponentId: opponent?.id,
      opponentName: opponent?.name,
      cardIds: deck.map((c) => c.id),
      myAnswers: answers,
      myScore,
      opponentScore,
      pointsWon,
      createdAt: Date.now(),
    };
    setState({
      ...state,
      points: state.points + pointsWon,
      monthPoints: (state.monthPoints ?? 0) + pointsWon,
      truthMythGames: [game, ...games],
    });
    setFinished(game);
    setDeck(null);
    setRevealed(null);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (revealed !== null || leaving !== 0) return;
    dragStartX.current = event.clientX;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || dragStartX.current === null) return;
    setDragX(event.clientX - dragStartX.current);
  }

  function onPointerEnd() {
    if (!dragging) return;
    setDragging(false);
    dragStartX.current = null;
    if (dragX >= SWIPE_THRESHOLD) answer(true);
    else if (dragX <= -SWIPE_THRESHOLD) answer(false);
    else setDragX(0);
  }

  const chip = (active: boolean) =>
    `flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-bold ${
      active ? "btn-primary" : "bg-[var(--surface-2)] text-[var(--dim)]"
    }`;

  const cardOffsetX = leaving !== 0 ? leaving * 420 : dragX;
  const cardRotation = cardOffsetX / 18;
  const trueStampOpacity = Math.min(1, Math.max(0, cardOffsetX / SWIPE_THRESHOLD));
  const mythStampOpacity = Math.min(1, Math.max(0, -cardOffsetX / SWIPE_THRESHOLD));

  return (
    <div className="mt-4">
      <div className="rounded-2xl border border-[#ff7ab6]/40 bg-[#ff7ab6]/10 px-4 py-3">
        <p className="flex items-start gap-2 text-sm leading-snug text-[var(--dim)]">
          <HeartPulse size={16} className="mt-0.5 shrink-0 text-[var(--pink)]" aria-hidden />
          <span>
            Cartas de saúde, treino e hábitos: arraste para a{" "}
            <strong className="text-[var(--green)]">direita se for verdade</strong>, para a{" "}
            <strong className="text-[var(--danger)]">esquerda se for mito</strong> — ou toque nos
            botões. Depois de cada carta vem a explicação, para aprender jogando.
          </span>
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="anim-pop mt-3 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5"
        >
          <p className="text-base font-medium text-[var(--green)]">{notice}</p>
          <button
            type="button"
            aria-label="Fechar aviso do Verdadeiro ou Mito"
            onClick={() => setNotice("")}
            className="shrink-0 rounded-full p-1.5 text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      {deck && card ? (
        <div className="mt-4 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--dim)]">
              Carta {Math.min(index + 1, deck.length)} de {deck.length}
              {withFriend
                ? ` · contra ${state.friends.find((f) => f.id === opponentId)?.name.split(" ")[0] ?? "amigo"}`
                : " · sozinho"}
            </span>
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <span className="rounded-full bg-[var(--green-soft)] px-3 py-1.5 text-[var(--green)]">
                {score} {score === 1 ? "acerto" : "acertos"}
              </span>
              {streak >= 2 && (
                <span className="flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-3 py-1.5 text-[var(--gold)]">
                  <Flame size={14} aria-hidden /> {streak} seguidas
                </span>
              )}
            </span>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"
            role="progressbar"
            aria-label={`Progresso do jogo: carta ${index + 1} de ${deck.length}`}
            aria-valuenow={index + 1}
            aria-valuemin={1}
            aria-valuemax={deck.length}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{ width: `${((index + 1) / deck.length) * 100}%` }}
            />
          </div>

          {revealed === null ? (
            <>
              <div className="relative mt-4">
                {/* próxima carta aparecendo atrás, para dar a
                    sensação de baralho */}
                {deck[index + 1] && (
                  <div
                    aria-hidden
                    className="absolute inset-x-3 top-2 h-full rounded-[24px] border border-[var(--border)] bg-[var(--surface-2)] opacity-60"
                  />
                )}
                <div
                  role="group"
                  aria-label={`Carta: ${card.statement} Arraste para a direita se for verdade, para a esquerda se for mito, ou use os botões abaixo.`}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                  className="relative touch-pan-y select-none rounded-[24px] border border-[var(--border)] bg-[var(--surface-2)] px-5 py-7"
                  style={{
                    transform: `translateX(${cardOffsetX}px) rotate(${cardRotation}deg)`,
                    transition: dragging ? "none" : "transform 0.23s ease",
                    cursor: dragging ? "grabbing" : "grab",
                  }}
                >
                  <span
                    aria-hidden
                    className="absolute left-4 top-4 -rotate-12 rounded-lg border-[3px] border-[var(--green-fill)] px-2.5 py-1 text-base font-extrabold uppercase tracking-wide text-[var(--green)]"
                    style={{ opacity: trueStampOpacity }}
                  >
                    Verdadeiro
                  </span>
                  <span
                    aria-hidden
                    className="absolute right-4 top-4 rotate-12 rounded-lg border-[3px] border-[#ff8a8a] px-2.5 py-1 text-base font-extrabold uppercase tracking-wide text-[var(--danger)]"
                    style={{ opacity: mythStampOpacity }}
                  >
                    Mito
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold"
                    style={{
                      color: CATEGORY_STYLE[card.category].color,
                      background: CATEGORY_STYLE[card.category].soft,
                    }}
                  >
                    <Layers size={12} aria-hidden /> {CATEGORY_STYLE[card.category].label}
                  </span>
                  <p
                    className="mt-4 text-center text-xl font-extrabold leading-snug"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    “{card.statement}”
                  </p>
                  <p className="mt-5 text-center text-sm font-semibold text-[var(--dim)]">
                    ← arraste: mito · verdadeiro →
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => answer(false)}
                  aria-label={`Responder mito: ${card.statement}`}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--danger-fill)]/15 px-4 py-3.5 text-base font-extrabold text-[var(--danger)]"
                >
                  <X size={18} strokeWidth={3} aria-hidden /> Mito
                </button>
                <button
                  type="button"
                  onClick={() => answer(true)}
                  aria-label={`Responder verdadeiro: ${card.statement}`}
                  className="btn-primary flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 py-3.5 text-base font-extrabold"
                >
                  <Check size={18} strokeWidth={3} aria-hidden /> Verdadeiro
                </button>
              </div>
            </>
          ) : (
            <div className="anim-rise mt-4">
              <div
                className={`rounded-[24px] border px-5 py-5 ${
                  revealed === card.isTrue
                    ? "border-[var(--green-fill)]/50 bg-[var(--green-soft)]/50"
                    : "border-[#ff8a8a]/40 bg-[var(--danger-fill)]/15/50"
                }`}
                role="status"
              >
                <p
                  className={`flex items-center gap-2 text-lg font-extrabold ${
                    revealed === card.isTrue ? "text-[var(--green)]" : "text-[var(--danger)]"
                  }`}
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {revealed === card.isTrue ? (
                    <>
                      <Check size={20} strokeWidth={3} aria-hidden /> Acertou!
                    </>
                  ) : (
                    <>
                      <X size={20} strokeWidth={3} aria-hidden /> Não foi dessa vez
                    </>
                  )}
                  <span className="text-base font-bold text-[var(--text)]">
                    É {card.isTrue ? "verdade" : "mito"}.
                  </span>
                </p>
                <p className="mt-2 text-base font-semibold leading-snug">
                  “{card.statement}”
                </p>
                <p className="mt-2.5 flex items-start gap-2 text-base leading-relaxed text-[var(--dim)]">
                  <Lightbulb size={18} className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden />
                  <span>{card.explanation}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={nextCard}
                aria-label={
                  index + 1 < deck.length
                    ? "Ir para a próxima carta"
                    : "Ver o resultado do jogo"
                }
                className="btn-primary mt-4 flex min-h-11 w-full items-center justify-center rounded-full px-5 py-3.5 text-base font-extrabold"
              >
                {index + 1 < deck.length ? "Próxima carta" : "Ver resultado"}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setDeck(null);
              setRevealed(null);
              setNotice("Partida encerrada sem terminar — nenhum ponto entrou. Quando quiser, é só começar de novo.");
            }}
            aria-label="Desistir desta partida de Verdadeiro ou Mito"
            className="mt-3 flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[var(--dim)]"
          >
            Desistir desta partida
          </button>
        </div>
      ) : finished ? (
        <div className="anim-rise mt-4 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] px-4 py-5">
          <p
            className="text-center text-2xl font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {finished.myScore} de {finished.cardIds.length} acertos
          </p>
          <p className="mt-2 text-center text-base leading-relaxed text-[var(--dim)]">
            {finished.opponentScore !== null && finished.opponentName
              ? finished.myScore > finished.opponentScore
                ? `Você venceu ${finished.opponentName.split(" ")[0]} por ${finished.myScore} a ${finished.opponentScore} e levou +${finished.pointsWon} pontos!`
                : finished.myScore === finished.opponentScore
                  ? `Empate com ${finished.opponentName.split(" ")[0]} em ${finished.myScore} a ${finished.opponentScore}: +${finished.pointsWon} pontos para você.`
                  : `${finished.opponentName.split(" ")[0]} venceu por ${finished.opponentScore} a ${finished.myScore}. A revanche ensina mais que a vitória fácil.`
              : finished.opponentName
                ? `Placar enviado. ${finished.opponentName.split(" ")[0]} joga o mesmo baralho no aparelho dele; quando jogar, o resultado e os pontos aparecem aqui.`
              : finished.pointsWon > 0
                ? `+${finished.pointsWon} pontos na sua planta. Cada carta errada virou uma coisa aprendida.`
                : "Nenhum acerto dessa vez — mas cada explicação ficou. Tenta de novo?"}
          </p>

          {finished.myAnswers.some((answer, i) => {
            const c = TRUTH_MYTH_CARDS.find((item) => item.id === finished.cardIds[i]);
            return c && answer !== c.isTrue;
          }) && (
            <div className="mt-4">
              <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
                Para fixar: o que escapou
              </h3>
              <ul className="mt-2 space-y-2.5">
                {finished.cardIds.map((cardId, i) => {
                  const c = TRUTH_MYTH_CARDS.find((item) => item.id === cardId);
                  if (!c || finished.myAnswers[i] === c.isTrue) return null;
                  return (
                    <li
                      key={cardId}
                      className="rounded-2xl bg-[var(--surface-2)] px-4 py-3"
                    >
                      <p className="text-base font-bold leading-snug">
                        “{c.statement}”{" "}
                        <span className={c.isTrue ? "text-[var(--green)]" : "text-[var(--danger)]"}>
                          É {c.isTrue ? "verdade" : "mito"}.
                        </span>
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                        {c.explanation}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setFinished(null)}
              aria-label="Voltar para escolher categoria e modo do Verdadeiro ou Mito"
              className="flex min-h-11 items-center justify-center rounded-full bg-[var(--surface-2)] px-4 py-3.5 text-base font-bold"
            >
              Trocar categoria
            </button>
            <button
              type="button"
              onClick={startGame}
              aria-label="Jogar de novo Verdadeiro ou Mito com as mesmas escolhas"
              className="btn-primary flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 py-3.5 text-base font-extrabold"
            >
              <RotateCcw size={16} aria-hidden /> Jogar de novo
            </button>
          </div>
        </div>
      ) : (
        <div
          id="criar-verdade-mito"
          className="mt-4 scroll-mt-32 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
        >
          <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Novo jogo: Verdadeiro ou Mito
          </h3>

          <p className="mt-3 text-sm font-bold text-[var(--dim)]">Categoria das cartas</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher a categoria das cartas">
            {TRUTH_MYTH_CATEGORIES.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={category === item.key}
                aria-label={`Categoria ${item.label}: ${item.hint}`}
                onClick={() => setCategory(item.key)}
                className={chip(category === item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm font-bold text-[var(--dim)]">Como jogar</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Jogar sozinho ou com um amigo">
            <button
              type="button"
              aria-pressed={!withFriend}
              aria-label="Jogar sozinho, valendo pontos por acerto"
              onClick={() => setWithFriend(false)}
              className={chip(!withFriend)}
            >
              Sozinho
            </button>
            <button
              type="button"
              aria-pressed={withFriend}
              aria-label="Jogar com um amigo, com o mesmo baralho: quem acertar mais leva os pontos"
              onClick={() => setWithFriend(true)}
              className={chip(withFriend)}
            >
              <Sparkles size={16} aria-hidden /> Com um amigo
            </button>
          </div>

          {withFriend && (
            <>
              <p className="mt-4 text-sm font-bold text-[var(--dim)]">Quem chamar</p>
              <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher o amigo para o Verdadeiro ou Mito">
                {state.friends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    aria-pressed={opponentId === friend.id}
                    aria-label={`Chamar ${friend.name} para o Verdadeiro ou Mito`}
                    onClick={() => setOpponentId(friend.id)}
                    className={chip(opponentId === friend.id)}
                  >
                    <Avatar initials={friend.initials} color={friend.color} size={24} />
                    {friend.name.split(" ")[0]}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Vocês jogam com o mesmo baralho de {truthMythRoundSize(category)} cartas. O
                amigo recebe o baralho no aparelho dele; quando ele jogar, o placar aparece aqui.
              </p>
            </>
          )}

          <button
            type="button"
            onClick={startGame}
            aria-label={`Começar Verdadeiro ou Mito: ${TRUTH_MYTH_CATEGORIES.find((c) => c.key === category)?.label ?? category}, ${withFriend ? "com amigo" : "sozinho"}`}
            className="btn-primary mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-extrabold"
          >
            <Layers size={18} aria-hidden /> Começar a arrastar cartas
          </button>
          <p className="mt-2 text-center text-sm text-[var(--dim)]">
            {truthMythRoundSize(category)} cartas · explicação depois de cada resposta ·{" "}
            {withFriend ? "quem acertar mais leva os pontos" : "+2 pontos por acerto"}
          </p>
        </div>
      )}

      {games.length > 0 && !deck && (
        <div className="mt-5">
          <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            Suas partidas
          </h3>
          <ul className="mt-2.5 space-y-2.5">
            {games.slice(0, 6).map((game) => (
              <li
                key={game.id}
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
              >
                <p className="text-base font-bold">
                  Verdadeiro ou Mito ·{" "}
                  {TRUTH_MYTH_CATEGORIES.find((c) => c.key === game.category)?.label ??
                    game.category}
                  {game.opponentName
                    ? ` · você × ${game.opponentName.split(" ")[0]}`
                    : " · sozinho"}
                </p>
                {game.myScore < 0 ? (
                  <>
                    <p className="mt-1 text-base text-[var(--dim)]">
                      {game.opponentName?.split(" ")[0] ?? "Um amigo"} chamou você: jogue o mesmo baralho
                      {game.opponentScore !== null ? " e veja quem acertou mais" : ""}.
                    </p>
                    <button
                      type="button"
                      onClick={() => playReceived(game)}
                      aria-label={`Jogar o baralho que ${game.opponentName ?? "o amigo"} mandou`}
                      className="btn-primary mt-2 flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold"
                    >
                      <Layers size={16} aria-hidden /> Jogar agora
                    </button>
                  </>
                ) : (
                  <p className="mt-1 text-base text-[var(--dim)]">
                    {game.myScore} de {game.cardIds.length} acertos
                    {game.opponentScore !== null
                      ? ` · amigo fez ${game.opponentScore}`
                      : game.opponentName
                        ? ` · esperando ${game.opponentName.split(" ")[0]} jogar`
                        : ""}
                    {game.pointsWon > 0 ? ` · +${game.pointsWon} pontos` : ""}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setState({
                      ...state,
                      truthMythGames: games.filter((g) => g.id !== game.id),
                    })
                  }
                  aria-label={`Excluir a partida de Verdadeiro ou Mito com ${game.myScore} acertos`}
                  className="mt-2 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--danger)]"
                >
                  <Trash2 size={16} aria-hidden /> Excluir partida
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
