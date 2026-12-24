/* Assistente de voz — botão flutuante, painel, reconhecimento de fala do aparelho e execução do comando interpretado. No aplicativo real o reconhecimento pode continuar no aparelho; a execução chama a API da área dona. */
import {
Activity,
Check,
Flag,
Heart,
MessagesSquare,
Mic,
Repeat,
RotateCcw,
Send,
Sparkles,
Target,
Timer,
Trophy,
Volume2,
VolumeX,
Wallet,
X,
type LucideIcon
} from "lucide-react";
import {
normalizeVoice,
type VoiceResult,
type VoiceTarget
} from "./navegacao-e-voz";
import {
useEffect,
useRef,
useState
} from "react";

/* ---------- assistente de voz: botão flutuante + painel ---------- */

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export interface SpeechResultEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionConstructor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}


/* Voz guiada, calibrada para funcionar de verdade: ao acionar, abre
   um lugar claro para falar perguntando "O que você quer fazer?",
   as palavras aparecem na tela em tempo real enquanto a pessoa fala,
   ele abre as opções do que dá para lançar, se houver mais de uma
   possibilidade (meta ou hábito, por exemplo) a pessoa escolhe, e
   depois outro comando de voz lança as informações — tudo automático.
   Comando completo e claro ("gastei 50 no mercado") executa direto. */
export type LaunchKind =
  | "habito"
  | "meta"
  | "tarefa"
  | "financas"
  | "atividade"
  | "comunidade"
  | "foco"
  | "desafio"
  | "incentivar";

export const LAUNCH_OPTIONS: {
  kind: LaunchKind;
  label: string;
  hint: string;
  icon: LucideIcon;
  prompt: string;
  example: string;
}[] = [
  {
    kind: "habito",
    label: "Hábito",
    hint: "o dia a dia, com vezes por semana",
    icon: Repeat,
    prompt: "Qual hábito e quantas vezes por semana?",
    example: "“caminhar 20 minutos, três vezes por semana”",
  },
  {
    kind: "meta",
    label: "Meta",
    hint: "plano maior, curto, médio ou longo prazo",
    icon: Target,
    prompt: "Qual é a meta e o prazo: curto, médio ou longo?",
    example: "“treinar para os primeiros 10 km, médio prazo”",
  },
  {
    kind: "tarefa",
    label: "Tarefa",
    hint: "entra na matriz e nos Quadros",
    icon: Flag,
    prompt: "Qual tarefa? Se quiser, diz se é urgente e importante.",
    example: "“ligar pro banco, urgente e importante”",
  },
  {
    kind: "financas",
    label: "Gasto ou entrada",
    hint: "lança nas Finanças na hora",
    icon: Wallet,
    prompt: "Quanto e no quê?",
    example: "“gastei 50 no mercado” ou “recebi 1000”",
  },
  {
    kind: "atividade",
    label: "Atividade",
    hint: "corrida, treino, caminhada…",
    icon: Activity,
    prompt: "Qual atividade, distância e tempo?",
    example: "“corrida 5 km em 30 minutos”",
  },
  {
    kind: "comunidade",
    label: "Comunidade",
    hint: "cria uma comunidade nova",
    icon: MessagesSquare,
    prompt: "Qual o nome da comunidade?",
    example: "“eu odeio acordar cedo”",
  },
  {
    kind: "foco",
    label: "Foco rápido",
    hint: "sessão de concentração",
    icon: Timer,
    prompt: "Quantos minutos de foco?",
    example: "“25 minutos”",
  },
  {
    kind: "desafio",
    label: "Desafio",
    hint: "por tempo e atividade, com a turma",
    icon: Trophy,
    prompt: "Qual atividade e quanto tempo? Hoje, fim de semana, semana ou 21 dias?",
    example: "“corrida de 21 dias” ou “foco relâmpago de hoje”",
  },
  {
    kind: "incentivar",
    label: "Incentivar alguém",
    hint: "parabéns para uma pessoa do Juntos",
    icon: Heart,
    prompt: "Quem você quer incentivar?",
    example: "“Ana”",
  },
];

export function detectLaunchKinds(raw: string): LaunchKind[] {
  const text = normalizeVoice(raw);
  const kinds: LaunchKind[] = [];
  const add = (kind: LaunchKind) => {
    if (!kinds.includes(kind)) kinds.push(kind);
  };
  if (/\b(gastei|recebi|paguei|comprei|entrou|saiu|dinheiro|reais)\b/.test(text) || /\d/.test(text) && /\b(mercado|aluguel|conta|salario|pix)\b/.test(text)) add("financas");
  if (/\bcomunidade\b/.test(text)) add("comunidade");
  if (/\bfoco\b|\bconcentrar\b/.test(text)) add("foco");
  if (/\bdesafios?\b/.test(text)) add("desafio");
  if (/\bparabens\b|\bincentiva/.test(text)) add("incentivar");
  if (/\batividade\b|\bkm\b/.test(text)) add("atividade");
  if (/\btarefa\b/.test(text)) add("tarefa");
  if (/\bmeta\b/.test(text)) {
    add("meta");
    if (!/\b(curto|medio|longo) prazo\b/.test(text)) add("habito");
  }
  if (/\bhabito\b/.test(text)) add("habito");
  const routineWords =
    /\b(correr|corrida|caminhar|caminhada|ler|leitura|meditar|treinar|treino|escrever|dormir|acordar|estudar|beber agua|cafe|academia|bicicleta|nadar)\b/.test(text);
  const routineShape =
    /\b(quero|comecar|passar a|todo dia|todos os dias|vezes por semana|por dia|por semana)\b/.test(text);
  if (routineWords && (routineShape || kinds.length === 0)) {
    add("habito");
    add("meta");
  }
  if (/\b(ligar|telefonar|marcar|buscar|enviar|comprar presente|pagar a conta)\b/.test(text) && !kinds.includes("financas")) {
    add("tarefa");
  }
  return kinds;
}

export function isCompleteVoiceCommand(raw: string): boolean {
  const text = normalizeVoice(raw);
  return /^(abre|abrir|vai|ir para|mostra|gastei|recebi|paguei|cria tarefa|criar tarefa|adiciona habito|adicionar habito|cria meta|criar meta|cria comunidade|criar comunidade|cria desafio|criar desafio|registra atividade|registrar atividade|inicia foco|iniciar foco|da parabens|dar parabens|ja |fiz hoje|simula|simular|quero fazer minha revisao|conclui|concluir|remarca|remarcar|move|mover|desmarca|quantos|quanto|saldo|o que falta|resumo da semana|me cobra)/.test(
    text,
  );
}

export function VoiceAssistant({
  openSignal,
  closeSignal,
  onCommand,
  onGoTarget,
  simpleMode = false,
}: {
  /* Modo Simples: sem Atividade, Foco e Desafio nas opções */
  simpleMode?: boolean;
  /* o botão Falar mora na barra do topo; cada toque manda um sinal */
  openSignal: number;
  /* o menu inferior, sempre visível, manda fechar ao trocar de aba */
  closeSignal: number;
  onCommand: (raw: string) => VoiceResult;
  onGoTarget: (target: VoiceTarget) => void;
}) {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [result, setResult] = useState<VoiceResult | null>(null);
  const [micNote, setMicNote] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  /* enquanto a pergunta está sendo falada, o microfone fica
     desligado: senão ele capta a própria pergunta */
  const [speaking, setSpeaking] = useState(false);
  const openRef = useRef(false);
  const speechTokenRef = useRef(0);
  const [supported] = useState(() => getSpeechRecognitionConstructor() !== null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  /* manter ouvindo: o navegador encerra sozinho no silêncio curto;
     a gente reabre e continua ouvindo por até um minuto, sem cair
     para digitar sozinho */
  const wantListeningRef = useRef(false);
  const listenDeadlineRef = useRef(0);
  const silenceTimerRef = useRef<number | null>(null);
  const heardRef = useRef("");
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  /* fluxo guiado: pergunta -> opções -> detalhe -> lançado.
     Decisão do Maurício (18/12/2026): esta tela de voz do topo
     fica como sempre foi — "O que você quer fazer?" — e as três
     funções (cobrar, lançar, resumir) com quebra-gelo moram só
     na conversa do assistente pessoal, não aqui. */
  const launchOptions = simpleMode
    ? LAUNCH_OPTIONS.filter(
        (option) =>
          option.kind !== "atividade" &&
          option.kind !== "foco" &&
          option.kind !== "desafio",
      ).map((option) =>
        option.kind === "tarefa"
          ? { ...option, hint: "entra na matriz de tarefas" }
          : option,
      )
    : LAUNCH_OPTIONS;
  const [step, setStep] = useState<"ask" | "options" | "detail" | "done">("ask");
  const [options, setOptions] = useState<LaunchKind[]>([]);
  const [chosenKind, setChosenKind] = useState<LaunchKind | null>(null);
  const [pendingPhrase, setPendingPhrase] = useState("");
  const stepRef = useRef(step);
  stepRef.current = step;
  const chosenRef = useRef(chosenKind);
  chosenRef.current = chosenKind;
  const pendingRef = useRef(pendingPhrase);
  pendingRef.current = pendingPhrase;

  /* fala e avisa quando TERMINOU de falar (onend), para o
     microfone só ligar depois — nunca durante a própria pergunta */
  function speak(message: string, onDone?: () => void): boolean {
    if (!soundRef.current || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "pt-BR";
      utterance.rate = 1.05;
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
      if (voice) utterance.voice = voice;
      if (onDone) {
        utterance.onend = onDone;
        utterance.onerror = onDone;
      }
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      // sem voz de resposta neste aparelho: a confirmação em texto continua valendo
      return false;
    }
  }

  /* pergunta falada primeiro, microfone depois: espera a fala
     acabar (com uma folga) para ativar a escuta */
  function speakThenListen(message: string) {
    stopListening();
    const token = ++speechTokenRef.current;
    let begun = false;
    const begin = () => {
      if (begun || token !== speechTokenRef.current) return;
      begun = true;
      setSpeaking(false);
      if (!openRef.current || !supported) return;
      window.setTimeout(() => {
        if (token === speechTokenRef.current && openRef.current) startListening();
      }, 300);
    };
    const started = speak(message, begin);
    if (!started) {
      begin();
      return;
    }
    setSpeaking(true);
    /* se o aparelho não avisar o fim da fala, confere se a voz ainda
       está falando antes de liberar o microfone — nunca durante a
       própria pergunta */
    const deadline = Date.now() + Math.min(15000, 2500 + message.length * 140);
    const check = () => {
      if (begun || token !== speechTokenRef.current) return;
      const stillSpeaking =
        "speechSynthesis" in window && window.speechSynthesis.speaking;
      if (!stillSpeaking || Date.now() > deadline) begin();
      else window.setTimeout(check, 250);
    };
    window.setTimeout(check, Math.min(15000, 2500 + message.length * 140));
  }

  function stopListening() {
    wantListeningRef.current = false;
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // já parado
    }
    recognitionRef.current = null;
    setListening(false);
  }

  function runCommand(raw: string, origin: "voice" | "typed") {
    const command = raw.trim();
    if (!command) return;
    stopListening();
    setHeard(command);
    const outcome = onCommand(command);
    setResult(outcome);
    setStep("done");
    if (origin === "voice") speak(outcome.message);
  }

  function chooseKind(kind: LaunchKind, origin: "voice" | "typed") {
    const option = launchOptions.find((o) => o.kind === kind);
    setChosenKind(kind);
    setStep("detail");
    setResult(null);
    setHeard("");
    if (origin === "voice" && option) {
      speakThenListen(option.prompt);
    } else if (supported) {
      setTimeout(() => startListening(), 250);
    }
  }

  function buildDetailCommand(kind: LaunchKind, detail: string): string {
    const pending = pendingRef.current.trim();
    const cleanPending = pending
      .replace(/^(eu\s+)?(quero|queria|preciso|vou)\s+(começar a\s+|comecar a\s+)?/i, "")
      .trim();
    const detailIsShort =
      detail.split(/\s+/).length <= 5 &&
      /vezes|todo dia|prazo|minutos|urgente|importante/i.test(detail);
    const base =
      pending && detailIsShort && kind !== "financas" && kind !== "incentivar"
        ? `${cleanPending} ${detail}`
        : detail;
    switch (kind) {
      case "habito":
        return /h[áa]bito/i.test(base) ? base : `adiciona hábito ${base}`;
      case "meta":
        return /\bmeta\b/i.test(base) ? base : `cria meta ${base}`;
      case "tarefa":
        return /\btarefa\b/i.test(base) ? base : `cria tarefa ${base}`;
      case "financas":
        return /^\d/.test(base) ? `gastei ${base}` : base;
      case "atividade":
        return /atividade/i.test(base) ? base : `registra atividade ${base}`;
      case "comunidade":
        return /comunidade/i.test(base) ? base : `cria comunidade ${base}`;
      case "foco":
        return /foco/i.test(base) ? base : `inicia foco de ${base}`;
      case "desafio":
        return /desafio/i.test(base) ? base : `cria desafio de ${base}`;
      case "incentivar":
        return /parab[ée]ns/i.test(base) ? base : `dá parabéns pra ${base}`;
    }
  }

  /* cada frase falada ou digitada anda uma etapa do fluxo */
  function handlePhrase(raw: string, origin: "voice" | "typed") {
    const phrase = raw.trim();
    if (!phrase) return;
    stopListening();
    setHeard(phrase);
    const currentStep = stepRef.current;
    if (currentStep === "detail" && chosenRef.current) {
      runCommand(buildDetailCommand(chosenRef.current, phrase), origin);
      return;
    }
    if (currentStep === "options") {
      const text = normalizeVoice(phrase);
      const spoken = launchOptions.find(
        (option) =>
          text.includes(normalizeVoice(option.label)) ||
          (option.kind === "habito" && /\bhabito\b/.test(text)) ||
          (option.kind === "meta" && /\bmeta\b/.test(text)) ||
          (option.kind === "financas" && /\b(gasto|entrada|financas|dinheiro)\b/.test(text)),
      );
      if (spoken) {
        chooseKind(spoken.kind, origin);
        return;
      }
    }
    if (isCompleteVoiceCommand(phrase)) {
      runCommand(phrase, origin);
      return;
    }
    const kinds = detectLaunchKinds(phrase).filter(
      (kind) => !simpleMode || launchOptions.some((o) => o.kind === kind),
    );
    setPendingPhrase(phrase);
    if (kinds.length === 1 && kinds[0]) {
      chooseKind(kinds[0], origin);
      return;
    }
    setOptions(kinds.length > 1 ? kinds : launchOptions.map((o) => o.kind));
    setStep("options");
    setResult(null);
    if (origin === "voice") {
      speak(
        kinds.length > 1
          ? "Isso pode ser mais de uma coisa. O que você quer lançar?"
          : "O que você quer lançar?",
      );
    }
  }

  function restartFlow(origin: "voice" | "typed") {
    setStep("ask");
    setOptions([]);
    setChosenKind(null);
    setPendingPhrase("");
    setResult(null);
    setHeard("");
    if (origin === "voice") {
      speakThenListen("O que você quer fazer?");
    } else if (supported) {
      setTimeout(() => startListening(), 250);
    }
  }

  function startListening() {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setMicNote("Microfone não disponível neste aparelho. Toque numa opção ou digite na conversa do assistente pessoal.");
      return;
    }
    /* ligar na mão cancela a fala e qualquer espera pendente */
    speechTokenRef.current += 1;
    setSpeaking(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // nada a cancelar
      }
    }
    /* janela longa de escuta: um minuto ouvindo, reabrindo sozinho
       quando o navegador encerra no silêncio — só para quando a
       pessoa fala, toca para parar ou o tempo acaba */
    wantListeningRef.current = true;
    listenDeadlineRef.current = Date.now() + 60000;
    heardRef.current = "";
    setMicNote("");
    setHeard("");
    openRecognition(Ctor);
  }

  function openRecognition(Ctor: SpeechRecognitionCtor) {
    if (!wantListeningRef.current) return;
    try {
      const recognition = new Ctor();
      recognition.lang = "pt-BR";
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;
      /* o que já tinha sido ouvido antes de o navegador encerrar e
         reabrir a escuta continua valendo: comando longo não perde
         o começo da frase */
      const baseTranscript = heardRef.current.trim();
      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (!res) continue;
          transcript += res[0].transcript;
        }
        const clean = [baseTranscript, transcript.trim()].filter(Boolean).join(" ");
        if (clean) {
          heardRef.current = clean;
          setHeard(clean);
          /* resultado final NÃO fecha a frase na hora: espera os 4
             segundos de silêncio, para não cortar o pensamento */
          if (silenceTimerRef.current !== null) window.clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = window.setTimeout(() => {
            const phrase = heardRef.current.trim();
            if (phrase && wantListeningRef.current) handlePhrase(phrase, "voice");
          }, 4000);
        }
      };
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          stopListening();
          setMicNote("O microfone não foi autorizado. Sem problema: toque numa opção aqui ou digite na caixa lá em cima.");
        } else if (event.error === "audio-capture") {
          stopListening();
          setMicNote("Não achei um microfone neste aparelho. Toque numa opção ou digite na conversa do assistente pessoal.");
        }
        /* no-speech e aborted: silêncio curto não encerra a escuta;
           o onend reabre e continua ouvindo */
      };
      recognition.onend = () => {
        if (!wantListeningRef.current) {
          setListening(false);
          return;
        }
        if (Date.now() < listenDeadlineRef.current) {
          window.setTimeout(() => openRecognition(Ctor), 250);
        } else {
          wantListeningRef.current = false;
          setListening(false);
          if (!heardRef.current.trim()) {
            setMicNote("Parei de ouvir por aqui. Toque no microfone quando quiser falar de novo.");
          }
        }
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      if (wantListeningRef.current && Date.now() < listenDeadlineRef.current) {
        window.setTimeout(() => openRecognition(Ctor), 600);
      } else {
        setListening(false);
      }
    }
  }

  function openPanel() {
    openRef.current = true;
    setOpen(true);
    setResult(null);
    setHeard("");
    setStep("ask");
    setOptions([]);
    setChosenKind(null);
    setPendingPhrase("");
    if (supported) {
      /* pergunta primeiro: o microfone só liga quando ela termina
         de falar, para não captar a própria pergunta */
      speakThenListen("O que você quer fazer?");
    } else {
      setMicNote("Microfone não disponível neste aparelho. Toque numa opção ou digite na conversa do assistente pessoal.");
    }
  }

  const openSignalRef = useRef(openSignal);
  useEffect(() => {
    if (openSignal !== openSignalRef.current) {
      openSignalRef.current = openSignal;
      openPanel();
    }
    // openPanel usa o estado atual da tela de voz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  const closeSignalRef = useRef(closeSignal);
  useEffect(() => {
    if (closeSignal !== closeSignalRef.current) {
      closeSignalRef.current = closeSignal;
      closePanel();
    }
    // closePanel usa o estado atual da tela de voz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closeSignal]);

  function closePanel() {
    openRef.current = false;
    speechTokenRef.current += 1;
    setSpeaking(false);
    stopListening();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // nada a cancelar
      }
    }
    setOpen(false);
  }

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // já encerrado
      }
    },
    [],
  );

  /* tela de voz aberta: o fundo não rola nem some atrás dela */
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      {open && (
        <div
          className="pagina-cheia fixed inset-0 z-40 bg-[var(--bg)]"
          role="dialog"
          aria-modal="true"
          aria-label="Assistente de voz: fale um comando"
        >
          <div className="mx-auto flex h-full w-full max-w-[430px] flex-col px-5 pb-safe-offset-36 pt-5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
                <Mic size={22} className="text-[var(--accent)]" aria-hidden /> Assistente de voz
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSoundOn(!soundOn)}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? "Desligar resposta falada" : "Ligar resposta falada"}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--dim)]"
                >
                  {soundOn ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
                </button>
                <button
                  type="button"
                  aria-label="Fechar assistente de voz"
                  onClick={closePanel}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-2)]"
                >
                  <X size={18} aria-hidden />
                </button>
              </div>
            </div>
            <p
              className="mt-2 text-2xl font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
              role="status"
            >
              {step === "ask" && "O que você quer fazer?"}
              {step === "options" && "Isso pode ser mais de uma coisa. O que você quer lançar?"}
              {step === "detail" &&
                (launchOptions.find((o) => o.kind === chosenKind)?.prompt ??
                  "Pode falar os detalhes.")}
              {step === "done" && "Pronto!"}
            </p>
            <p className="mt-1 text-base text-[var(--dim)]">
              {step === "ask" &&
                "Fala do seu jeito ou toca numa opção. Eu abro o caminho e lanço para você."}
              {step === "options" &&
                pendingPhrase &&
                `Você disse “${pendingPhrase}”. Escolhe onde isso entra:`}
              {step === "detail" &&
                `Exemplo: ${launchOptions.find((o) => o.kind === chosenKind)?.example ?? ""} Fala que eu lanço automático.`}
              {step === "done" && "Quer fazer mais alguma coisa? É só recomeçar."}
            </p>

            {/* única caixa da tela, lá em cima: o texto aparece aqui
                conforme a pessoa fala — e é aqui mesmo que digita,
                se precisar. Nada de caixinha embaixo. */}
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!heard.trim()) return;
                handlePhrase(heard, "typed");
              }}
            >
              <label htmlFor="voz-texto" className="sr-only">
                Suas palavras aparecem aqui enquanto você fala; se precisar, digite aqui mesmo
              </label>
              <div
                className={`flex items-end gap-2 rounded-3xl border px-3 py-2.5 ${
                  listening
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-2)]"
                }`}
              >
                <textarea
                  id="voz-texto"
                  value={heard}
                  rows={2}
                  maxLength={160}
                  onFocus={() => {
                    if (listening) stopListening();
                  }}
                  onChange={(e) => setHeard(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (heard.trim()) handlePhrase(heard, "typed");
                    }
                  }}
                  placeholder={
                    listening
                      ? "Pode falar — suas palavras aparecem aqui, em tempo real."
                      : "Fale pelo microfone ou digite aqui mesmo, se precisar."
                  }
                  autoComplete="off"
                  className="min-w-0 flex-1 resize-none bg-transparent px-1.5 py-1 text-lg font-bold leading-snug outline-none placeholder:text-base placeholder:font-medium placeholder:text-[var(--dim)]"
                />
                <button
                  type="submit"
                  disabled={!heard.trim() || listening}
                  aria-label="Enviar o que está escrito na caixa"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-opacity ${
                    heard.trim() && !listening
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--surface)] text-[var(--dim)] opacity-60"
                  }`}
                >
                  <Send size={18} aria-hidden />
                </button>
              </div>
            </form>

            {/* microfone grande */}
            <div className="mt-5 flex flex-col items-center">
              <button
                type="button"
                onClick={() => (listening ? stopListening() : startListening())}
                aria-label={listening ? "Parar de ouvir" : "Tocar e falar um comando"}
                aria-pressed={listening}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full ${
                  listening
                    ? "bg-[var(--danger-fill)] text-[#2b0f08]"
                    : "bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_12px_32px_rgba(0,220,140,0.4)]"
                }`}
              >
                {listening && (
                  <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[var(--danger-fill)]/40" />
                )}
                <Mic size={38} strokeWidth={2.3} aria-hidden className="relative" />
              </button>
              <p className="mt-3 flex h-6 items-center gap-2 text-base font-medium" role="status">
                {listening ? (
                  <>
                    <span aria-hidden className="flex items-end gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="w-1.5 animate-bounce rounded-full bg-[var(--accent)]"
                          style={{ height: 14, animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </span>
                    Ouvindo… pode falar
                  </>
                ) : speaking ? (
                  "Só um instante…"
                ) : supported ? (
                  "Toque no microfone e fala"
                ) : (
                  "Toque numa opção para continuar"
                )}
              </p>
            </div>

            {micNote && (
              <p role="alert" className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-base">
                {micNote}
              </p>
            )}


            <div className="mt-1 min-h-0 flex-1 overflow-y-auto pb-2">
            {(step === "ask" || step === "options") && (
              <div
                className="mt-4 grid grid-cols-2 gap-2.5"
                role="group"
                aria-label={
                  step === "ask"
                    ? "O que dá para lançar por voz"
                    : "Escolha o que você quer lançar"
                }
              >
                {(step === "ask"
                  ? launchOptions
                  : launchOptions.filter((o) => options.includes(o.kind))
                ).map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.kind}
                      type="button"
                      aria-label={`Lançar ${option.label}: ${option.hint}`}
                      onClick={() => chooseKind(option.kind, "typed")}
                      className={`flex min-h-[76px] flex-col items-start gap-1 rounded-3xl border px-4 py-3 text-left ${
                        step === "options"
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--surface-2)]"
                      }`}
                    >
                      <span className="flex items-center gap-2 text-base font-extrabold">
                        <Icon size={18} className="text-[var(--accent)]" aria-hidden />
                        {option.label}
                      </span>
                      <span className="text-sm leading-snug text-[var(--dim)]">
                        {option.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {(step === "options" || step === "detail" || step === "done") && (
              <button
                type="button"
                onClick={() => restartFlow("typed")}
                aria-label="Recomeçar o comando de voz"
                className="mt-3 flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--dim)]"
              >
                <RotateCcw size={16} aria-hidden /> Recomeçar
              </button>
            )}

            {result && (
              <div
                role="status"
                className={`mt-3 flex items-start gap-2.5 rounded-2xl px-4 py-3.5 ${
                  result.ok ? "bg-[var(--green-soft)] text-[var(--green)]" : "bg-[var(--surface-2)]"
                }`}
              >
                {result.ok ? (
                  <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0" aria-hidden />
                ) : (
                  <Sparkles size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                )}
                <p className="min-w-0 flex-1 text-base leading-snug">{result.message}</p>
              </div>
            )}

            {result?.ok && result.target && result.showTarget !== false && (
              <button
                type="button"
                onClick={() => {
                  if (result.target) onGoTarget(result.target);
                  closePanel();
                }}
                className="mt-3 w-full rounded-full bg-[var(--accent)] py-3.5 text-base font-bold text-[var(--on-accent)]"
              >
                Ver resultado
              </button>
            )}

            </div>
          </div>
        </div>
      )}
    </>
  );
}

