/* Jogos — duelo de quiz entre pessoas e Verdadeiro ou Mito
   (areas/verdadeiro-ou-mito.tsx). QUIZ_BANK é conteúdo de exemplo
   da simulação; no aplicativo real vira conteúdo versionado no
   servidor (`quiz_duels`). */
import { TUTORIAL_JOGOS } from "./tutoriais";
import { quizPoints } from "./jogos-regras";
import {
forumSubjectStyle
} from "./categorias";
import {
revealCreateForm
} from "./atalhos-criacao";
import {
Avatar,
BotaoAdicionarTopo,
DeleteConfirm,
AreaTutorialButton,
} from "./compartilhado";
import {
type SimState
} from "./estado";
import {
ChevronLeft,
ChevronRight,
Gamepad2,
HeartPulse,
RotateCcw,
Sparkles,
Timer,
Trash2,
X,
Zap
} from "lucide-react";
import {
useEffect,
useState
} from "react";
import {
VerdadeiroOuMitoSection
} from "./verdadeiro-ou-mito";

/* ---------- Jogos: duelo de quiz entre pessoas ----------
   Escolhe tema, quem desafiar, dificuldade e tempo por pergunta.
   Quem acertar mais leva os pontos; sem resposta em 24 horas, o
   desafio expira. Variações: clássico, relâmpago (10s por pergunta,
   pontos em dobro), tema surpresa e revanche depois do placar.
   Nesta simulação a pessoa desafiada responde ao final, para dar
   para ver o placar completo; no app real ela responderia no
   aparelho dela, dentro das 24 horas. */
export type QuizDifficulty = "facil" | "medio" | "dificil";
export type QuizMode = "classico" | "relampago" | "surpresa";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface QuizChallenge {
  /* aplicativo real: pontos do resultado já creditados */
  resultadoAplicado?: boolean;
  id: string;
  theme: string;
  mode: QuizMode;
  difficulty: QuizDifficulty;
  secondsPerQuestion: number;
  opponentId: string;
  opponentName: string;
  questions: QuizQuestion[];
  myAnswers: number[];
  opponentScore: number | null;
  myScore: number | null;
  pointsWon: number;
  createdAt: number;
  status: "jogando" | "concluido";
}

/* banco de perguntas por tema: [pergunta, certa, errada, errada,
   errada, dificuldade 1-3] */
export const QUIZ_BANK: Record<string, [string, string, string, string, string, number][]> = {
  Corrida: [
    ["Antes de correr, o que ajuda a preparar o corpo?", "Aquecer com trote leve", "Alongar forte a frio", "Comer uma refeição pesada", "Segurar a respiração", 1],
    ["Numa corrida leve, o ritmo ideal é aquele em que você…", "Consegue conversar", "Não consegue falar nada", "Só respira pela boca ofegando", "Precisa parar a cada minuto", 1],
    ["Para que serve o tênis de corrida adequado?", "Amortecer o impacto", "Fazer você voar", "Substituir o treino", "Evitar beber água", 1],
    ["O que é o pace na corrida?", "O tempo por quilômetro", "O peso do tênis", "A altura do salto", "O número de passos por dia", 2],
    ["Treino intervalado (tiros) serve principalmente para…", "Ganhar velocidade", "Dormir melhor na hora", "Evitar suar", "Correr sem aquecer", 2],
    ["Depois de uma corrida longa, o mais importante é…", "Repor líquidos e descansar", "Correr de novo no mesmo dia", "Ficar sem comer", "Tomar banho gelado obrigatório", 2],
    ["Zona 2 é um treino de intensidade…", "Leve, de base aeróbica", "Máxima, de sprint", "Só de descida", "Sem movimento", 3],
    ["A cadência na corrida é medida em…", "Passos por minuto", "Quilômetros por litro", "Batimentos por passo", "Metros por salto", 3],
  ],
  Alimentação: [
    ["Qual prato é mais equilibrado no almoço?", "Arroz, feijão, frango e salada", "Só refrigerante", "Só fritura", "Só doce", 1],
    ["Beber água ao longo do dia ajuda em quê?", "Hidratação do corpo", "Substituir todas as refeições", "Evitar dormir", "Parar de suar para sempre", 1],
    ["Frutas são boas fontes de…", "Fibras e vitaminas", "Apenas gordura", "Cafeína", "Sal", 1],
    ["Proteína ajuda principalmente na…", "Construção e reparo dos músculos", "Cor do cabelo", "Altura dos adultos", "Visão noturna imediata", 2],
    ["Comer devagar ajuda a…", "Perceber a saciedade", "Comer o dobro sem notar", "Pular refeições", "Digerir sem mastigar", 2],
    ["Qual é um lanche prático e nutritivo?", "Iogurte com fruta", "Refrigerante com bala", "Só salgadinho", "Café com açúcar puro", 2],
    ["Fibras alimentares ajudam principalmente…", "O funcionamento do intestino", "A cor dos olhos", "O crescimento das unhas em um dia", "A memória fotográfica", 3],
    ["O ferro dos alimentos é melhor absorvido junto com…", "Vitamina C", "Café em excesso na mesma refeição", "Refrigerante", "Açúcar refinado", 3],
  ],
  Sono: [
    ["Dormir bem ajuda principalmente em quê?", "Energia e memória no dia seguinte", "Nunca mais precisar descansar", "Comer menos para sempre", "Correr sem treinar", 1],
    ["Antes de dormir, o que costuma atrapalhar o sono?", "Tela brilhante até tarde", "Quarto escuro", "Horário regular", "Banho morno", 1],
    ["Adultos costumam precisar de quantas horas de sono?", "7 a 9 horas", "2 a 3 horas", "15 horas todo dia", "Nenhuma, se tomar café", 1],
    ["Cafeína no fim da tarde pode…", "Dificultar pegar no sono", "Fazer dormir na hora", "Substituir o sono", "Apagar os sonhos para sempre", 2],
    ["Acordar sempre no mesmo horário ajuda a…", "Regular o relógio do corpo", "Dormir menos", "Evitar sonhar", "Não precisar de despertador nunca", 2],
    ["Soneca longa no fim da tarde pode…", "Atrapalhar o sono da noite", "Garantir sono perfeito", "Substituir a noite inteira", "Curar qualquer cansaço", 2],
    ["O sono profundo é a fase mais ligada a…", "Recuperação do corpo", "Sonhos mais vívidos", "Falar dormindo", "Acordar descansado em 5 minutos", 3],
    ["A melatonina é um hormônio ligado a…", "Sinal de que é hora de dormir", "Fome imediata", "Força muscular", "Cor da pele", 3],
  ],
  Produtividade: [
    ["Qual é o primeiro passo para organizar o dia?", "Listar o que precisa ser feito", "Abrir todas as redes sociais", "Deixar tudo para depois", "Começar pelo mais difícil sem pensar", 1],
    ["Dividir uma tarefa grande em partes menores ajuda a…", "Começar sem travar", "Nunca terminar", "Esquecer o objetivo", "Trabalhar sem pausa", 1],
    ["Pausas curtas durante o trabalho servem para…", "Recuperar o foco", "Perder o dia", "Evitar terminar", "Dormir no trabalho", 1],
    ["Na matriz de Eisenhower, urgente e importante é…", "Fazer já", "Descartar", "Delegar sempre", "Deixar para o ano que vem", 2],
    ["A técnica Pomodoro alterna…", "Foco e pausa curta", "Sono e café", "Reunião e e-mail", "Corrida e leitura", 2],
    ["Dizer não para tarefas fora do foco ajuda a…", "Proteger suas prioridades", "Fazer tudo ao mesmo tempo", "Acumular pendências", "Trabalhar até cair", 2],
    ["Revisar o dia por 5 minutos serve para…", "Aprender e planejar amanhã", "Apagar o que foi feito", "Criar culpa", "Evitar dormir", 3],
    ["Trabalho profundo (deep work) é…", "Foco sem interrupção numa tarefa só", "Responder mensagens o dia todo", "Fazer dez coisas juntas", "Trabalhar de madrugada sempre", 3],
  ],
  Leitura: [
    ["Ler 10 páginas por dia, em um mês, dá cerca de…", "300 páginas", "30 páginas", "3 páginas", "3.000 páginas", 1],
    ["Para criar o hábito de ler, o melhor começo é…", "Pouco por dia, todo dia", "Um livro gigante de uma vez", "Só ler nas férias", "Esperar a vontade perfeita", 1],
    ["Marcar o ponto onde parou ajuda a…", "Retomar sem se perder", "Ler mais rápido sozinho", "Pular capítulos", "Esquecer a história", 1],
    ["Ler antes de dormir pode ajudar a…", "Desacelerar para o sono", "Ficar acordado a noite toda", "Substituir o sono", "Sonhar com o livro sempre", 2],
    ["Anotar uma frase do livro ajuda a…", "Fixar o que aprendeu", "Terminar o livro sozinho", "Ler sem abrir o livro", "Decorar a capa", 2],
    ["Relendo um trecho difícil, você…", "Entende melhor o sentido", "Perde o hábito", "Apaga a memória", "Termina mais devagar sempre", 2],
    ["Leitura ativa é…", "Questionar e conectar o que lê", "Passar os olhos sem pensar", "Ler só a contracapa", "Ouvir música alta junto", 3],
    ["O autor de Dom Casmurro é…", "Machado de Assis", "José de Alencar", "Clarice Lispector", "Monteiro Lobato", 3],
  ],
  "Atividade física": [
    ["Mexer o corpo todo dia ajuda em quê?", "Saúde e disposição", "Nunca mais cansar", "Comer sem limite", "Dormir sem precisar", 1],
    ["Caminhar 30 minutos é um exemplo de…", "Atividade física leve", "Sedentarismo", "Treino de força máxima", "Alongamento apenas", 1],
    ["Antes de um treino forte, é bom…", "Aquecer o corpo", "Comer muito", "Segurar a respiração", "Pular o descanso da semana", 1],
    ["Treino de força serve para…", "Fortalecer músculos e ossos", "Ficar mais baixo", "Evitar qualquer movimento", "Substituir o sono", 2],
    ["Descanso entre treinos é importante porque…", "O corpo se recupera e evolui", "Treino bom é sem pausa nunca", "Músculo cresce durante o esforço apenas", "Descansar apaga o treino", 2],
    ["Alongamento ajuda principalmente na…", "Mobilidade e flexibilidade", "Força máxima imediata", "Altura", "Perda de peso sozinho", 2],
    ["Frequência cardíaca máxima estimada é cerca de…", "220 menos a idade", "100 mais a idade", "Igual para todo mundo", "Igual ao peso", 3],
    ["VO2 máximo mede…", "Capacidade aeróbica do corpo", "Força do braço", "Flexibilidade da coluna", "Quantidade de sono", 3],
  ],
};

export const QUIZ_THEMES = Object.keys(QUIZ_BANK);
export const QUIZ_DIFFICULTIES: { key: QuizDifficulty; label: string; hint: string }[] = [
  { key: "facil", label: "Fácil", hint: "para aquecer" },
  { key: "medio", label: "Médio", hint: "disputa boa" },
  { key: "dificil", label: "Difícil", hint: "só para quem manja" },
];

export function quizHash(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

export function buildQuizQuestions(
  theme: string,
  difficulty: QuizDifficulty,
  seed: string,
): QuizQuestion[] {
  const bank = QUIZ_BANK[theme] ?? QUIZ_BANK["Corrida"]!;
  const level = difficulty === "facil" ? 1 : difficulty === "medio" ? 2 : 3;
  const filtered = bank.filter((item) =>
    difficulty === "dificil" ? item[5] >= 2 : item[5] <= level,
  );
  /* sempre 5 perguntas: se o nível tem poucas, completa com as
     mais próximas do banco */
  const pool =
    filtered.length >= 5
      ? filtered
      : [...filtered, ...bank.filter((item) => !filtered.includes(item))];
  const start = quizHash(seed) % Math.max(1, pool.length);
  const chosen = Array.from({ length: Math.min(5, pool.length) }, (_, i) =>
    pool[(start + i) % pool.length]!,
  );
  return chosen.map((item, index) => {
    const options = [item[1], item[2], item[3], item[4]];
    const shift = (quizHash(`${seed}-${index}`) % 3) + 1;
    const rotated = options.map((_, i) => options[(i + shift) % options.length]!);
    return {
      question: item[0],
      options: rotated,
      correctIndex: rotated.indexOf(item[1]),
    };
  });
}

export function JogosSection({
  state,
  setState,
  onOpenProfile,
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onOpenProfile: (id: string) => void;
}) {
  const challenges = state.quizChallenges ?? [];
  /* Jogos abre na tela de escolha (20/12/2026): Quiz ou
     Verdadeiro ou Mito; tocar entra no jogo, e "Trocar de
     jogo" volta para a escolha */
  const [gameTab, setGameTab] = useState<"quiz" | "mito" | null>(null);
  const [theme, setTheme] = useState<string>("Corrida");
  const [mode, setMode] = useState<QuizMode>("classico");
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("facil");
  const [seconds, setSeconds] = useState(20);
  const [opponentId, setOpponentId] = useState(state.friends[0]?.id ?? "");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [confirmDeleteDuelId, setConfirmDeleteDuelId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);

  const playing = challenges.find((c) => c.id === playingId && c.status === "jogando");
  const currentIndex = playing ? playing.myAnswers.length : 0;
  const currentQuestion = playing?.questions[currentIndex];

  /* relógio da pergunta: acabou o tempo, conta como erro e segue */
  useEffect(() => {
    if (!playing || !currentQuestion) return;
    setTimeLeft(playing.secondsPerQuestion);
    const timer = window.setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          answerQuiz(playing.id, -1);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingId, currentIndex]);

  function createChallenge(preset?: QuizChallenge) {
    const opponent =
      state.friends.find((f) => f.id === (preset?.opponentId ?? opponentId)) ??
      state.friends[0];
    if (!opponent) return;
    const chosenMode = preset?.mode ?? mode;
    const chosenTheme =
      chosenMode === "surpresa" && !preset
        ? QUIZ_THEMES[quizHash(String(Date.now())) % QUIZ_THEMES.length]!
        : (preset?.theme ?? theme);
    const id = `quiz-${Date.now()}`;
    const challenge: QuizChallenge = {
      id,
      theme: chosenTheme,
      mode: chosenMode,
      difficulty: preset?.difficulty ?? difficulty,
      secondsPerQuestion:
        chosenMode === "relampago" ? 10 : (preset?.secondsPerQuestion ?? seconds),
      opponentId: opponent.id,
      opponentName: opponent.name,
      questions: buildQuizQuestions(
        chosenTheme,
        preset?.difficulty ?? difficulty,
        id,
      ),
      myAnswers: [],
      opponentScore: null,
      myScore: null,
      pointsWon: 0,
      createdAt: Date.now(),
      status: "jogando",
    };
    setState({ ...state, quizChallenges: [challenge, ...challenges] });
    setPlayingId(id);
    setNotice(
      `Duelo criado: ${chosenTheme} contra ${opponent.name.split(" ")[0]}. Responda as ${challenge.questions.length} perguntas; sem resposta em 24 horas, o duelo expira.`,
    );
  }

  function answerQuiz(challengeId: string, optionIndex: number) {
    const challenge = (state.quizChallenges ?? []).find((c) => c.id === challengeId);
    if (!challenge || challenge.status !== "jogando") return;
    const answers = [...challenge.myAnswers, optionIndex];
    if (answers.length < challenge.questions.length) {
      setState({
        ...state,
        quizChallenges: (state.quizChallenges ?? []).map((c) =>
          c.id === challengeId ? { ...c, myAnswers: answers } : c,
        ),
      });
      return;
    }
    const myScore = challenge.questions.filter(
      (q, i) => answers[i] === q.correctIndex,
    ).length;
    /* aplicativo real: a pessoa desafiada responde no aparelho
       dela; o placar dela chega pelo servidor. Sem ele ainda, o
       resultado e os pontos entram quando os dois tiverem jogado
       (areas/social-ponte.ts) */
    const opponentScore = challenge.opponentScore;
    const first = challenge.opponentName.split(" ")[0];
    if (opponentScore === null) {
      setState({
        ...state,
        quizChallenges: (state.quizChallenges ?? []).map((c) =>
          c.id === challengeId
            ? { ...c, myAnswers: answers, myScore, status: "concluido" as const }
            : c,
        ),
      });
      setPlayingId(null);
      setNotice(`Você fez ${myScore}. Placar enviado: quando ${first} jogar, o resultado e os pontos aparecem aqui.`);
      return;
    }
    const won = myScore > opponentScore;
    const tied = myScore === opponentScore;
    const pointsWon = quizPoints(myScore, opponentScore, challenge.mode === "relampago");
    setState({
      ...state,
      points: state.points + pointsWon,
      monthPoints: (state.monthPoints ?? 0) + pointsWon,
      quizChallenges: (state.quizChallenges ?? []).map((c) =>
        c.id === challengeId
          ? {
              ...c,
              myAnswers: answers,
              myScore,
              opponentScore,
              pointsWon,
              resultadoAplicado: true,
              status: "concluido" as const,
            }
          : c,
      ),
    });
    setPlayingId(null);
    setNotice(
      won
        ? `Você venceu ${first} por ${myScore} a ${opponentScore} e levou +${pointsWon} pontos!`
        : tied
          ? `Empate em ${myScore} a ${opponentScore}. Vocês dividem o prêmio: +${pointsWon} pontos para você.`
          : `${first} venceu por ${opponentScore} a ${myScore}. Peça a revanche!`,
    );
  }

  const chip = (active: boolean) =>
    `flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-bold ${
      active ? "btn-primary" : "bg-[var(--surface-2)] text-[var(--dim)]"
    }`;

  return (
    <section aria-label="Jogos: duelo de quiz" className="mt-4">
      <h2
        className="flex items-center gap-2 text-xl font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <Gamepad2 size={20} className="text-[var(--gold)]" aria-hidden /> Jogos
      </h2>
      <div className="mt-2 rounded-2xl border border-[#c4a8ff]/45 bg-[#c4a8ff]/10 px-4 py-3">
        <p className="text-sm leading-snug text-[var(--dim)]">
          Dois jogos para aprender brincando: o duelo de quiz por tema, contra
          uma pessoa, e o Verdadeiro ou Mito, arrastando cartas de saúde,
          treino e hábitos — sozinho ou com um amigo. Desafio (por tempo e
          atividade) fica em Desafios.
        </p>
      </div>
      <AreaTutorialButton
        variant="chip"
        icon={Gamepad2}
        label="Saiba mais: Jogos"
        ariaLabel="Saiba mais: Jogos — explicação detalhada e como usar, passo a passo. Abrir."
        tutorial={TUTORIAL_JOGOS}
      />
      {gameTab === null ? (
        <div className="mt-4 space-y-3" role="group" aria-label="Escolher o jogo">
          <p className="text-base font-semibold">Qual jogo você quer jogar?</p>
          <button
            type="button"
            aria-label="Jogar Quiz: duelo de perguntas por tema contra uma pessoa"
            onClick={() => setGameTab("quiz")}
            className="flex w-full items-center gap-3.5 rounded-3xl border border-[var(--gold)]/45 bg-[var(--surface)] px-4 py-4 text-left"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold)]">
              <Gamepad2 size={28} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold">Quiz</span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                Duelo de perguntas por tema contra uma pessoa, com tempo por
                pergunta e pontos para quem vencer.
              </span>
              {challenges.some((c) => c.status === "jogando") && (
                <span className="mt-1 block text-sm font-bold text-[var(--gold)]">
                  {challenges.filter((c) => c.status === "jogando").length}{" "}
                  {challenges.filter((c) => c.status === "jogando").length === 1
                    ? "duelo esperando você"
                    : "duelos esperando você"}
                </span>
              )}
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Jogar Verdadeiro ou Mito: arrastar cartas de saúde, treino e hábitos, sozinho ou com um amigo"
            onClick={() => setGameTab("mito")}
            className="flex w-full items-center gap-3.5 rounded-3xl border border-[#4db8ff]/45 bg-[var(--surface)] px-4 py-4 text-left"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--blue-soft)] text-[var(--blue)]">
              <HeartPulse size={28} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold">Verdadeiro ou mito</span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                Arraste as cartas de saúde, treino e hábitos e aprenda a
                resposta certa de cada uma — sozinho ou com um amigo.
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            aria-label="Trocar de jogo: voltar para a escolha entre Quiz e Verdadeiro ou Mito"
            onClick={() => setGameTab(null)}
            className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--dim)]"
          >
            <ChevronLeft size={16} aria-hidden /> Trocar de jogo
          </button>
          {gameTab === "mito" ? (
        <VerdadeiroOuMitoSection state={state} setState={setState} />
      ) : (
        <>
      {/* novo duelo logo abaixo da explicação simples, antes
          dos duelos (padrão de todas as áreas) */}
      {!playing && (
        <BotaoAdicionarTopo
          label="Novo duelo de quiz"
          ariaLabel="Novo duelo de quiz: vai direto ao formulário de novo duelo"
          onClick={() => revealCreateForm("criar-duelo")}
        />
      )}

      {notice && (
        <div
          role="status"
          className="anim-pop mt-3 flex items-center justify-between gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3.5"
        >
          <p className="text-base font-medium text-[var(--green)]">{notice}</p>
          <button
            type="button"
            aria-label="Fechar aviso do jogo"
            onClick={() => setNotice("")}
            className="shrink-0 rounded-full p-1.5 text-[var(--green)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
      )}

      {playing && currentQuestion ? (
        <div className="mt-4 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--dim)]">
              {playing.theme} · contra {playing.opponentName.split(" ")[0]} · pergunta{" "}
              {currentIndex + 1} de {playing.questions.length}
            </span>
            <span
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold ${
                timeLeft <= 5
                  ? "bg-[var(--danger-fill)]/15 text-[var(--danger)]"
                  : "bg-[var(--gold-soft)] text-[var(--gold)]"
              }`}
              aria-label={`Tempo para responder: ${timeLeft} segundos`}
            >
              <Timer size={16} aria-hidden /> {timeLeft}s
            </span>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"
            role="progressbar"
            aria-label={`Progresso do quiz: pergunta ${currentIndex + 1} de ${playing.questions.length}`}
            aria-valuenow={currentIndex + 1}
            aria-valuemin={1}
            aria-valuemax={playing.questions.length}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{
                width: `${((currentIndex + 1) / playing.questions.length) * 100}%`,
              }}
            />
          </div>
          <h3
            className="mt-4 text-lg font-extrabold leading-snug"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {currentQuestion.question}
          </h3>
          <div className="mt-3 space-y-2">
            {currentQuestion.options.map((option, index) => (
              <button
                key={option}
                type="button"
                onClick={() => answerQuiz(playing.id, index)}
                aria-label={`Responder: ${option}`}
                className="flex min-h-11 w-full items-center rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-left text-base font-semibold"
              >
                {option}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlayingId(null)}
            aria-label="Pausar o quiz e voltar depois, dentro das 24 horas"
            className="mt-3 flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[var(--dim)]"
          >
            Pausar e voltar depois (vale por 24 horas)
          </button>
        </div>
      ) : (
        <div id="criar-duelo" className="mt-4 scroll-mt-32 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Novo duelo de quiz</h3>

          <p className="mt-3 text-sm font-bold text-[var(--dim)]">Tema</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher o tema do quiz">
            {QUIZ_THEMES.map((item) => {
              const style = forumSubjectStyle(item);
              const Icon = style.icon;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode !== "surpresa" && theme === item}
                  aria-label={`Tema do quiz: ${item}`}
                  onClick={() => {
                    setTheme(item);
                    if (mode === "surpresa") setMode("classico");
                  }}
                  className={chip(mode !== "surpresa" && theme === item)}
                  style={
                    mode !== "surpresa" && theme === item
                      ? undefined
                      : { color: style.color, background: style.soft }
                  }
                >
                  <Icon size={16} aria-hidden /> {item}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-bold text-[var(--dim)]">Variação</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher a variação do jogo">
            <button type="button" aria-pressed={mode === "classico"} aria-label="Variação clássica do quiz" onClick={() => setMode("classico")} className={chip(mode === "classico")}>
              Clássico
            </button>
            <button type="button" aria-pressed={mode === "relampago"} aria-label="Variação relâmpago: 10 segundos por pergunta, pontos em dobro" onClick={() => setMode("relampago")} className={chip(mode === "relampago")}>
              <Zap size={16} aria-hidden /> Relâmpago · pontos em dobro
            </button>
            <button type="button" aria-pressed={mode === "surpresa"} aria-label="Variação tema surpresa: o tema só aparece ao começar" onClick={() => setMode("surpresa")} className={chip(mode === "surpresa")}>
              <Sparkles size={16} aria-hidden /> Tema surpresa
            </button>
          </div>

          <p className="mt-4 text-sm font-bold text-[var(--dim)]">Dificuldade</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher a dificuldade do quiz">
            {QUIZ_DIFFICULTIES.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={difficulty === item.key}
                aria-label={`Dificuldade ${item.label}: ${item.hint}`}
                onClick={() => setDifficulty(item.key)}
                className={chip(difficulty === item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm font-bold text-[var(--dim)]">
            Tempo para responder cada pergunta
          </p>
          {mode === "relampago" ? (
            <p className="mt-1.5 text-base font-semibold text-[var(--gold)]">
              No relâmpago são 10 segundos por pergunta, valendo pontos em dobro.
            </p>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher o tempo por pergunta">
              {[10, 20, 30, 60].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={seconds === value}
                  aria-label={`${value} segundos por pergunta`}
                  onClick={() => setSeconds(value)}
                  className={chip(seconds === value)}
                >
                  {value}s
                </button>
              ))}
            </div>
          )}

          <p className="mt-4 text-sm font-bold text-[var(--dim)]">Quem chamar para o duelo</p>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Escolher quem chamar para o duelo">
            {state.friends.map((friend) => (
              <button
                key={friend.id}
                type="button"
                aria-pressed={opponentId === friend.id}
                aria-label={`Chamar ${friend.name} para o duelo de quiz`}
                onClick={() => setOpponentId(friend.id)}
                className={chip(opponentId === friend.id)}
              >
                <Avatar initials={friend.initials} color={friend.color} size={24} />
                {friend.name.split(" ")[0]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => createChallenge()}
            aria-label="Criar o duelo de quiz e começar a jogar"
            className="btn-primary mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-extrabold"
          >
            <Gamepad2 size={18} aria-hidden /> Chamar e jogar
          </button>
          <p className="mt-2 text-center text-sm text-[var(--dim)]">
            5 perguntas · quem acertar mais leva os pontos · expira em 24 horas sem resposta
          </p>
        </div>
      )}

      {challenges.length > 0 && (
        <div className="mt-5">
          <h3 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>Seus duelos</h3>
          <ul className="mt-2.5 space-y-2.5">
            {challenges.map((challenge) => {
              const expired =
                challenge.status === "jogando" &&
                Date.now() - challenge.createdAt > 24 * 60 * 60 * 1000;
              const hoursLeft = Math.max(
                0,
                Math.ceil(
                  (challenge.createdAt + 24 * 60 * 60 * 1000 - Date.now()) /
                    (60 * 60 * 1000),
                ),
              );
              const style = forumSubjectStyle(challenge.theme);
              const Icon = style.icon;
              return (
                <li
                  key={challenge.id}
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold"
                      style={{ color: style.color, background: style.soft }}
                    >
                      <Icon size={12} aria-hidden /> {challenge.theme}
                    </span>
                    <span className="text-sm font-semibold text-[var(--dim)]">
                      {challenge.mode === "relampago"
                        ? "Relâmpago"
                        : challenge.mode === "surpresa"
                          ? "Tema surpresa"
                          : "Clássico"}{" "}
                      ·{" "}
                      {QUIZ_DIFFICULTIES.find((d) => d.key === challenge.difficulty)
                        ?.label ?? challenge.difficulty}{" "}
                      · {challenge.secondsPerQuestion}s por pergunta
                    </span>
                  </div>
                  <p className="mt-2 text-base font-bold">
                    Você ×{" "}
                    <button
                      type="button"
                      onClick={() => onOpenProfile(challenge.opponentId)}
                      aria-label={`Ver perfil de ${challenge.opponentName}`}
                      className="min-h-0 font-extrabold underline decoration-dotted underline-offset-2"
                    >
                      {challenge.opponentName}
                    </button>
                  </p>
                  {challenge.status === "concluido" ? (
                    <p className="mt-1 text-base text-[var(--dim)]">
                      {challenge.opponentScore === null
                        ? `Você fez ${challenge.myScore} · esperando ${challenge.opponentName.split(" ")[0]} jogar`
                        : `Placar: você ${challenge.myScore} × ${challenge.opponentScore} ${challenge.opponentName.split(" ")[0]}`}
                      {challenge.pointsWon > 0
                        ? ` · +${challenge.pointsWon} pontos para você`
                        : ""}
                    </p>
                  ) : expired ? (
                    <p className="mt-1 text-base font-semibold text-[var(--danger)]">
                      Expirou sem resposta (passaram as 24 horas).
                    </p>
                  ) : (
                    <p className="mt-1 text-base text-[var(--dim)]">
                      Em jogo: {challenge.myAnswers.length} de{" "}
                      {challenge.questions.length} perguntas respondidas · expira em{" "}
                      {hoursLeft}h sem resposta
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {challenge.status === "jogando" && !expired && (
                      <button
                        type="button"
                        onClick={() => setPlayingId(challenge.id)}
                        aria-label={`Continuar o quiz de ${challenge.theme} contra ${challenge.opponentName}`}
                        className="btn-primary flex min-h-11 items-center rounded-full px-4 text-sm font-extrabold"
                      >
                        Continuar jogando
                      </button>
                    )}
                    {(challenge.status === "concluido" || expired) && (
                      <button
                        type="button"
                        onClick={() => createChallenge(challenge)}
                        aria-label={`Revanche: novo quiz de ${challenge.theme} contra ${challenge.opponentName}`}
                        className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
                      >
                        <RotateCcw size={16} aria-hidden /> Revanche
                      </button>
                    )}
                    <button
                      type="button"
                      aria-expanded={confirmDeleteDuelId === challenge.id}
                      aria-label={`Excluir o duelo de ${challenge.theme} contra ${challenge.opponentName}`}
                      onClick={() => setConfirmDeleteDuelId(confirmDeleteDuelId === challenge.id ? null : challenge.id)}
                      className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--danger)]"
                    >
                      <Trash2 size={16} aria-hidden /> Excluir duelo
                    </button>
                  </div>
                  {confirmDeleteDuelId === challenge.id && (
                    <DeleteConfirm
                      question={`Excluir o duelo de ${challenge.theme} contra ${challenge.opponentName}?`}
                      confirmLabel="Excluir duelo"
                      onConfirm={() => {
                        setState({
                          ...state,
                          quizChallenges: (state.quizChallenges ?? []).filter((c) => c.id !== challenge.id),
                        });
                        setConfirmDeleteDuelId(null);
                        if (playingId === challenge.id) setPlayingId(null);
                      }}
                      onCancel={() => setConfirmDeleteDuelId(null)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
        </>
      )}
        </>
      )}
    </section>
  );
}

