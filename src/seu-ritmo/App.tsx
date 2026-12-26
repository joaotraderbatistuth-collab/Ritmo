/* Seu Ritmo — simulação simplificada.
   O App só liga estado e navegação: cada área mora em
   client/src/areas/ (mapa em areas/README.md, documento de
   entrega em ENTREGA-AO-SOCIO.md na raiz do projeto). Aqui ficam
   a abertura (ler o estado salvo) e o Sim, que orquestra as áreas
   e grava no estado único — no aplicativo real, o Sim some e cada
   área chama a API do seu módulo. */

import { captureScroll, restoreScroll, scrollPageToTop, type CapturedScroll } from "./areas/rolagem";
import { PreviaBloqueadaHost } from "./areas/previa-bloqueada";
import { appearanceClassName, sanitizeAppearance } from "./areas/tema";
import {
  MINIMALIST_LAYOUT_CLASS_NAME,
  minimalistLayoutEnabled,
} from "./areas/minimalista-estado";
import { MinimalistLayoutProvider } from "./areas/minimalista-contexto";
import {
api
} from "./api";
import { SafeAreaTopScrim } from "./areas/area-segura";
import {
useQuery
} from "@tanstack/react-query";

import { type QuickAddId, type QuickCreateSignal } from "./areas/atalhos-criacao";

import { PersonalizarContext, rawStateIsIntact, type PersonalizacaoSection } from "./areas/compartilhado";

import { freeModuleOpen, isSimpleMode, type SimState } from "./areas/estado";
import {
LabelStylesContext
} from "./areas/etiquetas";

import { type FocusDailyLink } from "./areas/foco";

import { focusTotalSilences } from "./areas/foco-total";

import { RhythmFlame } from "./areas/gamificacao";
import { type IconKey } from "./areas/habitos-tipos";

import { TAB_LABELS, type ComunidadesPart, type JuntosPart, type Tab, type ToolView } from "./areas/navegacao-e-voz";

import type { RankingTab } from "./areas/ranking";
import {
useEffect,
useLayoutEffect,
useRef,
useState
} from "react";
import { AnuncioDeTela } from "./areas/acessibilidade";
import { dateKey } from "./areas/formatacao";
import { useSocialReal } from "./areas/social-sincronia";
import { contaReal } from "./areas/conta-real";

/* aplicativo real: sem nome escolhido na Personalização, vale o nome
   do cadastro (é ele que aparece para as outras pessoas) */
function comNomeDaConta(s: SimState): SimState {
  /* o programa de afiliados já está aberto para toda conta: o código
     de indicação é o da conta, sem "entrar na prévia" */
  const base = s.affiliateJoined ? s : { ...s, affiliateJoined: true };
  if (base.settings.displayName.trim() || !contaReal().nome) return base;
  return { ...base, settings: { ...base.settings, displayName: contaReal().nome.slice(0, 40) } };
}

import {
parseState
} from "./areas/simulacao-estado";

import { useNucleoApp } from "./areas/app-nucleo";
import { useAvisosApp } from "./areas/app-avisos";
import { criarRespostasSimulacao } from "./areas/simulacao-respostas";
import { criarAcoesViradaDia } from "./areas/simulacao-virada-dia";
import { criarAcoesCompartilhar } from "./areas/app-acoes-compartilhar";
import { useAcoesAtividades } from "./areas/app-acoes-atividades";
import { criarAcoesRotina } from "./areas/app-acoes-rotina";
import { useAcoesSociais } from "./areas/app-acoes-sociais";
import { useAcoesFoco } from "./areas/app-acoes-foco";
import { criarExecutorDeVoz } from "./areas/app-voz-comandos";
import { montarProximoPassoRevisao } from "./areas/app-revisao-passo";
import { useAvisosAssistente } from "./areas/app-assistente-avisos";
import { criarAberturaAssistente } from "./areas/app-assistente-abertura";
import { criarAcoesAssistente } from "./areas/app-acoes-assistente";
import { criarAcoesModoEMenu } from "./areas/app-acoes-modo-menu";
import { AppTopo } from "./areas/app-topo";
import { AvisoAtualizacao } from "./areas/aviso-atualizacao";
import { limparExemplos } from "./areas/limpar-exemplos";
import { AppAbas } from "./areas/app-abas";
import { AppMenuInferior } from "./areas/app-menu-inferior";
import { AppSobreposicoes } from "./areas/app-sobreposicoes";

export function App() {
  const saved = useQuery({ queryKey: ["sim"], queryFn: () => api.getSimulationState({}) });
  const [startFresh, setStartFresh] = useState(false);
  if (saved.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <RhythmFlame level={5} size={48} pulse />
        <span className="sr-only">Carregando seus dados…</span>
      </div>
    );
  }
  if (saved.isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center">
        <RhythmFlame level={5} size={48} />
        <p className="max-w-[340px] text-lg font-bold">
          Não consegui ler seus dados agora.
        </p>
        <p className="max-w-[340px] text-base text-[var(--dim)]">
          Nada foi apagado nem salvo por cima. Tente de novo em instantes.
        </p>
        <button
          type="button"
          onClick={() => void saved.refetch()}
          aria-label="Tentar ler meus dados de novo"
          className="btn-primary flex min-h-11 items-center rounded-full px-6 py-3 text-base font-extrabold"
        >
          Tentar de novo
        </button>
      </div>
    );
  }
  const raw = saved.data?.data ?? null;
  if (raw && !rawStateIsIntact(raw) && !startFresh) {
    try {
      const backupKey = "seu-ritmo-backup-corrompido";
      if (window.localStorage.getItem(backupKey) !== raw) {
        window.localStorage.setItem(backupKey, raw);
      }
    } catch {
      // sem armazenamento local: o botão de baixar continua valendo
    }
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center">
        <RhythmFlame level={5} size={48} />
        <p className="max-w-[340px] text-lg font-bold">
          Seu salvamento guardado está com problema.
        </p>
        <p className="max-w-[340px] text-base text-[var(--dim)]">
          Guardei uma cópia do original neste aparelho e não vou salvar nada
          por cima sem você mandar. Baixe a cópia ou comece do zero, se
          preferir.
        </p>
        <button
          type="button"
          aria-label="Baixar cópia do salvamento com problema"
          onClick={() => {
            const blob = new Blob([raw], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "seu-ritmo-backup-corrompido.json";
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="btn-primary flex min-h-11 items-center rounded-full px-6 py-3 text-base font-extrabold"
        >
          Baixar cópia de segurança
        </button>
        <button
          type="button"
          aria-label="Começar do zero, sabendo que o salvamento atual será substituído"
          onClick={() => setStartFresh(true)}
          className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-6 py-3 text-base font-bold text-[var(--dim)]"
        >
          Começar do zero
        </button>
      </div>
    );
  }
  return (
    <Sim
      initial={comNomeDaConta(limparExemplos(parseState(startFresh ? null : raw)))}
      initialVersion={saved.data?.version ?? 0}
    />
  );
}

function Sim({ initial, initialVersion }: { initial: SimState; initialVersion: number }) {
  const [state, setState] = useState<SimState>(initial);
  /* modo da tela agora: as travas de navegação abaixo leem daqui,
     para nenhum caminho lateral abrir área escondida no Simples */
  const simpleMode = isSimpleMode(state);
  /* aparência (modo claro/escuro): a classe vai na raiz do
     documento para janelas em portal herdarem as mesmas
     variáveis; a escolha mora na Personalização e é grátis
     nos dois modos */
  const appearance = sanitizeAppearance(state.settings.appearance);
  /* modo minimalista (20/12/2026): mesma informação,
     cartão como cartão e lista como lista, só o layout mais
     simples e com menos cor. Nasce desligado (21/12/2026):
     o tutorial e o uso inicial são no modo normal, e a
     pessoa escolhe o minimalista depois, no botãozinho no
     final da Hoje. A classe vai na raiz do documento, como
     a aparência, para janelas em portal herdarem o mesmo
     desenho; desligar tira a classe e o visual colorido
     normal volta inteiro */
  const minimalistLayout = minimalistLayoutEnabled(state.settings);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("theme-light", appearance === "claro");
    root.classList.toggle("theme-dark", appearance !== "claro");
    root.classList.toggle(MINIMALIST_LAYOUT_CLASS_NAME, minimalistLayout);
    root.style.colorScheme = appearance === "claro" ? "light" : "dark";
    return () => {
      root.classList.remove(
        "theme-light",
        "theme-dark",
        MINIMALIST_LAYOUT_CLASS_NAME,
      );
      root.style.colorScheme = "";
    };
  }, [appearance, minimalistLayout]);
  /* tutorial de primeiro acesso: abre sozinho na primeira vez */
  const [tutorialOpen, setTutorialOpen] = useState(!initial.tutorialSeen);
  const [tab, setTab] = useState<Tab>(initial.settings.startTab ?? "hoje");
  /* parte aberta do Juntos: Vitórias (feed), Desafios ou Jogos */
  const [juntosPart, setJuntosPart] = useState<JuntosPart>("vitorias");
  /* parte aberta de Comunidades: Fórum ou Marketplace */
  const [comunidadesPart, setComunidadesPart] = useState<ComunidadesPart>("forum");
  const goComunidades = (part: ComunidadesPart = "forum") => {
    setComunidadesPart(simpleMode ? "forum" : part);
    setTab("comunidades");
  };
  /* sinal para abrir o programa de afiliados direto, no Eu;
     a origem fica guardada para o voltar cair nela, nao no Eu */
  const [afiliadosNonce, setAfiliadosNonce] = useState(0);
  const [afiliadosOrigin, setAfiliadosOrigin] = useState<Tab>("hoje");
  const goAfiliados = () => {
    if (simpleMode) return;
    setAfiliadosOrigin(tab);
    setAfiliadosNonce(Date.now());
    setTab("eu");
  };
  /* sinais para abrir o Eu direto na aba certa, vindos da busca
     ou da voz: Perfil (identidade, informações e hábitos) e
     Geral (ritmo, resumo, conta, simulação e ajuda) */
  const [euPerfilNonce, setEuPerfilNonce] = useState(0);
  const goEuPerfil = () => {
    setEuPerfilNonce(Date.now());
    setTab("eu");
  };
  const [euGeralNonce, setEuGeralNonce] = useState(0);
  const goEuGeral = () => {
    setEuGeralNonce(Date.now());
    setTab("eu");
  };
  const goJuntos = (part: JuntosPart = "vitorias") => {
    setJuntosPart(simpleMode ? "vitorias" : part);
    setTab("juntos");
  };
  const [celebrating, setCelebrating] = useState(false);
  const [evolutionOpen, setEvolutionOpen] = useState(false);
  /* seção da evolução para abrir direto (baús/missões vindos de
     Conquistas); null abre no topo, na explicação da planta */
  const [evolutionSection, setEvolutionSection] = useState<string | null>(null);
  const [goalsOpen, setGoalsOpen] = useState(false);
  /* botão circular dourado no meio do menu inferior: submenu em
     volta para cima com o que dá para adicionar rápido */
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [composerNonce, setComposerNonce] = useState(0);
  const [shareDraft, setShareDraft] = useState<{
    title: string;
    icon: IconKey;
    habitId?: string;
    nonce: number;
  } | null>(null);
  /* compartilhar vitória nunca publica direto (20/12/2026): vai
     para o editar do Juntos já preenchido, com opção de foto */
  const openShareDraft = (title: string, icon: IconKey, habitId?: string) => {
    setShareDraft((prev) => ({ title, icon, habitId, nonce: (prev?.nonce ?? 0) + 1 }));
    setJuntosPart("vitorias");
    setTab("juntos");
  };
  const [quickCreate, setQuickCreate] = useState<QuickCreateSignal | null>(null);
  const requestQuickCreate = (kind: QuickAddId) =>
    setQuickCreate((prev) => ({ kind, nonce: (prev?.nonce ?? 0) + 1 }));
  const [quickHabit, setQuickHabit] = useState(false);
  const [quickGoal, setQuickGoal] = useState(false);
  const [habitsOpen, setHabitsOpen] = useState(false);
  /* atalho Minha constância da Hoje: abre Hábitos já no mês
     de cada hábito (Calendário, só o de tarefas) */
  const [quickCalendar, setQuickCalendar] = useState(false);
  const openCalendar = () => {
    setQuickHabit(false);
    /* Minha constância é do Completo: no Simples, Hábitos abre
       direto na lista, sem a grade do mês */
    setQuickCalendar(!simpleMode);
    setHabitsOpen(true);
  };
  const openHabits = () => {
    setQuickCalendar(false);
    setQuickHabit(false);
    setHabitsOpen(true);
  };
  /* meta aberta direto na página detalhada dela, quando a pessoa
     toca numa meta fora da área de Metas (ex.: bloco da Hoje) */
  const [goalsDetailId, setGoalsDetailId] = useState<string | null>(null);
  const openGoals = (goalId?: string) => {
    setQuickGoal(false);
    setGoalsDetailId(goalId ?? null);
    setGoalsOpen(true);
  };
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [rankingTab, setRankingTab] = useState<RankingTab>("grupo");
  const openRanking = (tab: RankingTab = "grupo") => {
    if (simpleMode) return;
    setRankingTab(tab);
    setRankingOpen(true);
  };
  /* página unificada da chama, tela própria fora do Ranking
     (Ranking é pontos e temporada, sem chama): como a chama
     funciona junto da sequência das chamas, nomes e evolução,
     numa página só — clicar na chama da Hoje leva para ela,
     nos dois modos (decisão de 19/12/2026) */
  const [chamasOpen, setChamasOpen] = useState(false);
  const openChamas = () => {
    setChamasOpen(true);
  };
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [publicProfileOpen, setPublicProfileOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  /* área de mensagens privadas (tela cheia, só privadas): lista de
     pessoas à esquerda e a conversa ao lado; a notificação só avisa
     e leva para cá, sem responder dentro dela */
  const [privateOpen, setPrivateOpen] = useState(false);
  const [privatePersonId, setPrivatePersonId] = useState<string | null>(null);
  /* perfil de uma pessoa, aberto de qualquer tela tocando nela */
  const [profileId, setProfileId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsOrigin, setSettingsOrigin] = useState<Tab>("hoje");
  const [settingsSection, setSettingsSection] =
    useState<PersonalizacaoSection | null>(null);
  const openSettings = (section?: PersonalizacaoSection) => {
    /* Personalização abre nos dois modos: no Simples ela mostra
       aparência, o combinado da chama, atalhos da Hoje e o Do
       seu jeito; cartões, etiquetas e opções do + aparecem
       bloqueados — ver Personalizacao. Com
       seção, abre rolada nela (botão Personalizar de cada
       lugar, decisão de 19/12/2026) */
    settingsScrollRef.current = captureScroll();
    setSettingsOrigin(tab);
    setSettingsSection(section ?? null);
    setQuickAddOpen(false);
    setAjudaOpen(false);
    setSettingsOpen(true);
  };
  const closeSettings = () => {
    setSettingsOpen(false);
    if (settingsScrollRef.current) {
      restoreScroll(settingsScrollRef.current);
      settingsScrollRef.current = null;
    }
  };
  /* Ajuda e segurança é área própria, fora da Personalização
     (Personalização é só personalização): abre do Eu, aba Geral,
     da busca e da voz. Nome, foto e hábitos moram no Perfil */
  const [ajudaOpen, setAjudaOpen] = useState(false);
  const [ajudaOrigin, setAjudaOrigin] = useState<Tab>("hoje");
  const openAjuda = () => {
    setAjudaOrigin(tab);
    setAjudaOpen(true);
  };
  /* Falar mora na barra do topo, em lugar reservado: nunca fica
     sobre cartões ou botões. Ao rolar, encolhe para só o ícone. */
  const [voiceSignal, setVoiceSignal] = useState(0);
  /* sinal contrário: o menu inferior, sempre visível, fecha a
     tela de voz ao trocar de aba */
  const [voiceCloseSignal, setVoiceCloseSignal] = useState(0);
  const [voiceCompact, setVoiceCompact] = useState(false);
  useEffect(() => {
    let timer: number | null = null;
    function onScroll() {
      setVoiceCompact(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setVoiceCompact(false), 900);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);
  /* tocar de novo na aba aberta volta ao começo dela: o nonce
     remonta a aba e limpa sub-telas internas (perfil no Juntos,
     tópico nas Comunidades, modo Editar na Hoje) */
  const [tabNonce, setTabNonce] = useState<Record<Tab, number>>({
    hoje: 0,
    juntos: 0,
    comunidades: 0,
    ferramentas: 0,
    eu: 0,
  });
  /* desfazer: exclusão e virada de dia guardam o retrato anterior
     por alguns segundos, para o toque errado não custar caro */
  const [undoToast, setUndoToast] = useState<{
    label: string;
    snapshot: SimState;
  } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toolView, setToolView] = useState<ToolView>("menu");
  /* volta sempre para a origem: ferramenta aberta da Hoje, do Eu
     ou de outra aba guarda de onde veio, e o Voltar cai la; aberta
     do menu de Ferramentas, o Voltar cai no menu, como sempre */
  const [toolOrigin, setToolOrigin] = useState<Tab | null>(null);
  /* voltar de ferramenta repõe a posição de onde a pessoa
     saiu (auditoria de 20/12/2026): abrir ferramenta nova
     continua do topo, mas cada abertura guarda a rolagem da
     tela de origem numa pilha; o voltar desempilha e repõe,
     inclusive ferramenta dentro de ferramenta (quadro) */
  const toolScrollStackRef = useRef<
    { from: string; to: string; captured: CapturedScroll }[]
  >([]);
  const settingsScrollRef = useRef<CapturedScroll | null>(null);
  const openTool = (view: ToolView, origin: Tab | null = tab) => {
    /* no Simples, Ferramentas só tem Tarefas e Finanças como tela
       própria (Hábitos e Metas abrem por cima): pedido de Quadros
       cai em Tarefas e o resto cai no menu, nunca numa tela
       escondida */
    const effectiveView: ToolView = !simpleMode
      ? view
      : view === "menu" || view === "tarefas" || view === "tarefas-concluidas" || view === "financas"
        ? view
        : view === "foco-do-dia" && freeModuleOpen(state, "foco")
          ? view
          : view === "atividades" && freeModuleOpen(state, "atividades")
          ? view
          : view === "revisao" && freeModuleOpen(state, "revisao")
            ? view
            : view === "vida" && freeModuleOpen(state, "vida")
              ? view
              : view === "quadros" || view === "quadro"
                ? "tarefas"
                : "menu";
    if (effectiveView !== "menu") {
      toolScrollStackRef.current.push({
        from: origin ?? tab,
        to: effectiveView,
        captured: captureScroll(),
      });
    }
    setToolOrigin(origin && origin !== "ferramentas" ? origin : null);
    setTab("ferramentas");
    setToolView(effectiveView);
  };
  const handleToolViewChange = (nextInput: ToolView) => {
    const next: ToolView = !simpleMode
      ? nextInput
      : nextInput === "menu" || nextInput === "tarefas" || nextInput === "tarefas-concluidas" || nextInput === "financas"
        ? nextInput
        : nextInput === "foco-do-dia" && freeModuleOpen(state, "foco")
          ? nextInput
          : nextInput === "atividades" && freeModuleOpen(state, "atividades")
          ? nextInput
          : nextInput === "revisao" && freeModuleOpen(state, "revisao")
            ? nextInput
            : nextInput === "vida" && freeModuleOpen(state, "vida")
              ? nextInput
              : nextInput === "quadros" || nextInput === "quadro"
                ? "tarefas"
                : "menu";
    if (next === "menu") {
      const entry = toolScrollStackRef.current.pop();
      if (toolOrigin) {
        const origin = toolOrigin;
        setToolOrigin(null);
        setToolView("menu");
        setTab(origin);
        if (entry) restoreScroll(entry.captured);
        return;
      }
      setToolView("menu");
      if (entry) restoreScroll(entry.captured);
      return;
    }
    /* voltar para a tela anterior da pilha (ex.: quadro →
       quadros): repõe a posição guardada na abertura */
    const top = toolScrollStackRef.current[toolScrollStackRef.current.length - 1];
    if (top && top.to === toolView && top.from === next) {
      toolScrollStackRef.current.pop();
      setToolView(next);
      restoreScroll(top.captured);
      return;
    }
    /* sair do menu para uma ferramenta: a origem e o proprio menu */
    if (toolView === "menu") setToolOrigin(null);
    toolScrollStackRef.current.push({
      from: toolView,
      to: next,
      captured: captureScroll(),
    });
    setToolView(next);
  };
  /* tópico aberto a partir do bloco de comunidades da Home */
  const [communityNav, setCommunityNav] = useState<{
    communityId: string;
    topicId: string | null;
    nonce: number;
  } | null>(null);
  const [toolBoardId, setToolBoardId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const focusDuration = state.focusDurationMin;
  const setFocusDuration = (minutes: number) =>
    setState((s) => ({ ...s, focusDurationMin: minutes }));
  const [focusNotice, setFocusNotice] = useState<{ kind: "done" | "info"; text: string } | null>(null);
  /* "Focar agora" abre o Foco rápido direto no relógio/ciclo,
     sem parar na explicação do topo (20/12/2026): o sinal é
     consumido pela tela do Foco rápido ao rolar até o timer */
  const [focusClockSignal, setFocusClockSignal] = useState<number | null>(null);
  /* sinal de registrar a Revisão (20/12/2026): quem pede para
     registrar — lembrete, botão +, Fazer revisão — cai direto
     na parte de registrar, sem ir para cima */
  const [reviewRegisterNonce, setReviewRegisterNonce] = useState(0);
  /* lembrete da Revisão do dia: notificação lá em cima no
     horário programado na Personalização, sem alerta na tela;
     tocar abre direto a Revisão, sem abrir o assistente */
  const [reviewNotice, setReviewNotice] = useState(false);
  /* fim de ciclo vinculado (Foco do dia ou outra tarefa ou
     hábito): pergunta aberta até a pessoa responder — concluiu
     aquilo ou precisa de mais uma sessão. Nada fecha nem marca
     feito sozinho. */
  const [dailyFocusCyclePrompt, setDailyFocusCyclePrompt] = useState<{
    date: string;
    kind: "tarefa" | "habito" | "meta";
    targetId: string;
    title: string;
    minutes: number;
    isDailyFocus?: boolean;
  } | null>(null);
  const firstSave = useRef(true);
  const stateRef = useRef(state);
  stateRef.current = state;
  /* foco total no Pomodoro (20/12/2026): antes de começar um
     ciclo novo, o aviso pede para desligar tudo que tire o
     foco, com a lista do que fazer no celular; no automático,
     os avisos internos ficam silenciados enquanto o ciclo roda
     (regras em areas/foco-total.ts) */
  const [focusTotalPrompt, setFocusTotalPrompt] = useState<{
    minutes: number;
    link: FocusDailyLink | null;
    goToClock: boolean;
    notice?: string;
  } | null>(null);
  const focusTotalSilencingNow = () => focusTotalSilences(stateRef.current);

  const [saveFailed, setSaveFailed] = useState(false);
  const [saveConflict, setSaveConflict] = useState(false);
  /* foto pesada demais que não coube no salvamento: avisa na
     tela, nunca some em silêncio */
  const [droppedPhotos, setDroppedPhotos] = useState(0);
  const versionRef = useRef(initialVersion);
  const forceSaveRef = useRef(false);
  /* salvamento (correção de 20/12/2026: a faixa vermelha "não
     consegui salvar" aparecia toda hora, em todas as áreas):
     - um salvamento por vez, e o que chegar durante ele vira
       UM salvamento só com o estado mais novo (antes, cada
       toque enfileirava um salvamento inteiro atrás do outro);
     - falha passageira (rede) tenta de novo sozinha, com
       espera crescente, ANTES de avisar — a faixa vermelha só
       aparece se mesmo assim não salvar, e some no primeiro
       salvamento que der certo;
     - estado gigante (muitas fotos) não trava o salvamento
       para sempre: as fotos mais pesadas saem do pacote
       enviado até caber, em vez de nada nunca salvar. */
  const saveInFlightRef = useRef(false);
  const pendingSaveRef = useRef<string | null>(null);
  const saveRef = useRef<(data: string) => void>(() => {});

  const shrinkForSave = (data: string): string => {
    const LIMIT = 18_000_000;
    if (data.length <= LIMIT) return data;
    let dropped = 0;
    try {
      const parsed = JSON.parse(data) as unknown;
      const photos: { owner: Record<string, unknown>; key: string; size: number }[] = [];
      const walk = (value: unknown) => {
        if (Array.isArray(value)) {
          value.forEach(walk);
          return;
        }
        if (!value || typeof value !== "object") return;
        const record = value as Record<string, unknown>;
        for (const [key, item] of Object.entries(record)) {
          if (
            typeof item === "string" &&
            item.startsWith("data:image") &&
            item.length > 20_000
          ) {
            photos.push({ owner: record, key, size: item.length });
          } else {
            walk(item);
          }
        }
      };
      walk(parsed);
      photos.sort((a, b) => b.size - a.size);
      let out = data;
      for (const photo of photos) {
        if (out.length <= LIMIT) break;
        photo.owner[photo.key] = null;
        dropped += 1;
        out = JSON.stringify(parsed);
      }
      if (dropped > 0) setDroppedPhotos(dropped);
      return out;
    } catch {
      return data;
    }
  };

  saveRef.current = (data: string) => {
    if (saveInFlightRef.current) {
      pendingSaveRef.current = data;
      return;
    }
    saveInFlightRef.current = true;
    void (async () => {
      let current: string | null = shrinkForSave(data);
      while (current !== null) {
        let saved = false;
        for (let attempt = 0; attempt < 4 && !saved; attempt++) {
          if (attempt > 0) {
            await new Promise((resolve) =>
              window.setTimeout(resolve, 1500 * 2 ** (attempt - 1)),
            );
            /* chegou estado mais novo durante a espera: salva ele */
            if (pendingSaveRef.current) {
              current = shrinkForSave(pendingSaveRef.current);
              pendingSaveRef.current = null;
            }
          }
          try {
            const result = await api.saveSimulationState({
              data: current,
              baseVersion: forceSaveRef.current ? undefined : versionRef.current,
            });
            if (result.conflict) {
              /* abrir em duas telas credita o mesmo bônus nas duas: se o
                 que foi salvo do outro lado só difere nos pontos/resgates,
                 não é conflito de verdade — salva sem interromper */
              let resolved = false;
              try {
                const server = await api.getSimulationState({});
                const stripRewards = (json: string): string | null => {
                  try {
                    const parsed = JSON.parse(json) as Record<string, unknown>;
                    for (const key of [
                      "points",
                      "weekPoints",
                      "monthPoints",
                      "actionPoints",
                      "passPoints",
                      "passClaimed",
                      "missions",
                      "openedChests",
                      "openedRewards",
                      "assistantMessages",
                      "assistantDeliveredKeys",
                    ]) {
                      delete parsed[key];
                    }
                    return JSON.stringify(parsed);
                  } catch {
                    return null;
                  }
                };
                if (
                  server.data &&
                  stripRewards(server.data) !== null &&
                  stripRewards(server.data) === stripRewards(current)
                ) {
                  const retry = await api.saveSimulationState({
                    data: current,
                    baseVersion: server.version,
                  });
                  if (!retry.conflict) {
                    versionRef.current = retry.version;
                    resolved = true;
                  }
                }
              } catch {
                // sem conseguir conferir: avisa do jeito normal
              }
              if (resolved) {
                setSaveFailed(false);
                setSaveConflict(false);
                saved = true;
              } else {
                setSaveConflict(true);
                saved = true;
              }
            } else {
              forceSaveRef.current = false;
              versionRef.current = result.version;
              setSaveFailed(false);
              setSaveConflict(false);
              saved = true;
            }
          } catch {
            /* falha passageira: a próxima volta tenta de novo;
               só a última mostra a faixa vermelha */
            if (attempt === 3) setSaveFailed(true);
          }
        }
        current = pendingSaveRef.current
          ? shrinkForSave(pendingSaveRef.current)
          : null;
        pendingSaveRef.current = null;
      }
      saveInFlightRef.current = false;
    })();
  };

  useEffect(() => {
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const t = setTimeout(() => saveRef.current(JSON.stringify(state)), 400);
    return () => clearTimeout(t);
  }, [state]);

  /* Regra da ordem: o que a pessoa organizar — blocos da tela
     inicial, ícones das Ferramentas, qualquer preferência — fica
     como ela deixou, nunca volta ao anterior. O estado salvo é a
     fonte única (na exportação, o padrão é como estiver na hora de
     exportar). Se ela fechar logo depois de arrastar, salva na hora,
     sem esperar o respiro de 400ms. */
  useEffect(() => {
    const flush = () => {
      if (document.visibilityState === "hidden") {
        saveRef.current(JSON.stringify(stateRef.current));
      }
    };
    const flushNow = () => saveRef.current(JSON.stringify(stateRef.current));
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flushNow);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flushNow);
    };
  }, []);

  /* trocar de aba abre a aba nova do topo — sem herdar a rolagem da
     anterior (entrar em Juntos mostra o começo, onde fica o
     "Compartilhar o que eu fiz", e não o fim do feed) */
  useLayoutEffect(() => {
    scrollPageToTop();
  }, [tab]);

  /* abrir uma ferramenta (ou voltar à grade) também começa do topo:
     sem isso, quem tocou num ícone lá embaixo caía no meio da tela
     nova, longe do título e do voltar */
  useLayoutEffect(() => {
    scrollPageToTop();
  }, [toolView]);

  /* Regra geral da rolagem (20/12/2026): clicar não sobe ao
     topo — a tela fica onde a pessoa clicou. Trocar de parte
     dentro da mesma tela (Vitórias/Desafios/Jogos no Juntos,
     Comunidades/Marketplace na Praça) mantém a posição e só
     troca o conteúdo; por isso juntosPart e comunidadesPart
     ficam fora daqui e a posição é guardada/reposta nas
     próprias áreas (areas/rolagem.ts). Só navegação para
     outra tela — trocar de aba ou abrir uma ferramenta —
     abre do topo, pelos efeitos acima. */

  /* Esc fecha a camada de cima (teclado no computador): busca,
     mensagens privadas, notificações, perfil, assistente e as áreas sobrepostas */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (quickAddOpen) setQuickAddOpen(false);
      else if (searchOpen) setSearchOpen(false);
      else if (privateOpen) setPrivateOpen(false);
      else if (inboxOpen) setInboxOpen(false);
      else if (publicProfileOpen) setPublicProfileOpen(false);
      else if (assistantOpen) setAssistantOpen(false);
      else if (settingsOpen) setSettingsOpen(false);
      else if (badgesOpen) setBadgesOpen(false);
      else if (habitsOpen) setHabitsOpen(false);
      else if (goalsOpen) setGoalsOpen(false);
      else if (evolutionOpen) setEvolutionOpen(false);
      else if (chamasOpen) setChamasOpen(false);
      else if (rankingOpen) setRankingOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    quickAddOpen,
    searchOpen,
    privateOpen,
    inboxOpen,
    publicProfileOpen,
    assistantOpen,
    settingsOpen,
    badgesOpen,
    habitsOpen,
    goalsOpen,
    evolutionOpen,
    rankingOpen,
    chamasOpen,
  ]);

  const doneCount = state.habits.filter((h) => h.doneToday).length;
  const profileFriend = profileId ? state.friends.find((f) => f.id === profileId) : undefined;
  const cheeredCount = state.friends.filter((f) => f.cheered).length;

  /* Ações do aplicativo por área (fatiamento de 20/12/2026): cada
     módulo em areas/app-*.ts recebe estado, refs e callbacks e
     devolve as ações dele; o Sim só liga tudo na ordem de
     dependência (avisos antes do núcleo, porque o commit avisa;
     rotina antes de compartilhar, porque compartilhar cria hábito;
     abertura do assistente antes da voz, porque a voz abre o
     assistente). Os módulos com use* guardam estado/efeitos e são
     chamados sempre na mesma ordem, sem condição. No aplicativo
     real, cada um vira o serviço/API da área dona. */
  const { simNotice, setSimNotice, showSimNotice, chestPopup, dismissChestPopup, showChestPopup, privateNotice, showPrivateNotice, assistantNotice, showAssistantNotice, dismissAssistantNotice, dismissPrivateNotice, typingPersonId, setTypingPersonId, replyTimersRef } = useAvisosApp({ focusTotalSilencingNow, stateRef });
  const { gainToast, setGainToast, closeGain, setCloseGain, showGainToast, pendingVoiceConfirmRef, commit, closeDay, syncDayWithHabits, markHabitDone, toggleHabit } = useNucleoApp({ focusTotalSilencingNow, stateRef, showSimNotice, assistantOpen, undoTimerRef, setUndoToast, setState, setCelebrating });
  /* aplicativo real: Juntos, Praça, Marketplace, mensagens, elogios e
     denúncias entre pessoas de verdade (areas/social-ponte.ts) */
  useSocialReal({ state, stateRef, setState, commit, showSimNotice, showPrivateNotice });
  const { schedulePrivateReply, schedulePostReply, scheduleWinCheer } = criarRespostasSimulacao({ stateRef, replyTimersRef, setTypingPersonId, commit, showPrivateNotice, showSimNotice });
  const { decideStreakFreeze, avancarAteHoje } = criarAcoesViradaDia({ stateRef, commit, showSimNotice });
  /* aplicativo real: o dia vira pelo relógio do aparelho (fuso da
     pessoa) — ao abrir, a cada minuto e ao voltar para o app */
  const avancarAteHojeRef = useRef(avancarAteHoje);
  avancarAteHojeRef.current = avancarAteHoje;
  useEffect(() => {
    const tick = () => avancarAteHojeRef.current(dateKey());
    tick();
    const id = window.setInterval(tick, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  const { toggleTask, toggleDailyFocus, selectDailyFocus, shareDailyFocusWin, editHabit, addHabitFromHome, createCustomIcon, saveBigGoal, toggleGoalPlanStep, setGoalLabels, setHabitLabels, deleteHabit, deleteTask, deletePlanStep, deletePrivateConversation, deleteBigGoal, linkTaskToGoal, linkHabitToGoal, claimMission } = criarAcoesRotina({ stateRef, commit, toggleHabit, showSimNotice, openShareDraft });
  const { publishWin, shareHabitWin, addPlanStepToRoutine, shareCardWin } = criarAcoesCompartilhar({ stateRef, markHabitDone, syncDayWithHabits, scheduleWinCheer, showSimNotice, openShareDraft, addHabitFromHome, commit });
  const { registerActivity, shareActivity, syncStravaNow, toggleStravaConnection } = useAcoesAtividades({ markHabitDone, stateRef, syncDayWithHabits, commit, openShareDraft, state, showSimNotice });
  const { cheer, toggleCompliment, writeTestimonial, deleteTestimonial, toggleClose, requestConnection, cancelConnection, disconnectFriend, toggleBlockPerson, submitSafetyReport, sendPrivateMessage, markPrivateRead, openPrivateMessages, toggleLiveSimulation } = useAcoesSociais({ state, commit, schedulePostReply, stateRef, schedulePrivateReply, setPrivatePersonId, setInboxOpen, setProfileId, dismissPrivateNotice, setPrivateOpen, replyTimersRef, setTypingPersonId, showSimNotice });
  const { goVoiceTarget, openFreeChest, openSurpriseChest, goReview, focusTimer, focusRemainingSec, focusMonth, focusToday, handleStartFocus, confirmFocusTotalPrompt, handlePauseFocus, handleResumeFocus, handleCancelFocus, focusDailyNow, answerDailyFocusCycle } = useAcoesFoco({ openTool, tab, setTab, simpleMode, setToolBoardId, setJuntosPart, setComunidadesPart, goAfiliados, stateRef, commit, showChestPopup, state, showSimNotice, setReviewRegisterNonce, nowMs, focusDuration, setNowMs, setDailyFocusCyclePrompt, setFocusNotice, toolView, dismissAssistantNotice, dismissPrivateNotice, dismissChestPopup, setReviewNotice, setSimNotice, setGainToast, setFocusTotalPrompt, focusTotalPrompt, setFocusClockSignal, dailyFocusCyclePrompt, toggleDailyFocus, toggleTask, toggleHabit });
  const { openAssistant } = criarAberturaAssistente({ assistantOpen, setAssistantOpen, stateRef, commit });
  const { executeVoiceCommand } = criarExecutorDeVoz({ stateRef, closeDay, pendingVoiceConfirmRef, commit, openChamas, openTool, tab, openCalendar, openRanking, openGoals, openHabits, setBadgesOpen, setTab, setEvolutionOpen, goEuPerfil, setPublicProfileOpen, openAjuda, setInboxOpen, openPrivateMessages, openAssistant, setSearchOpen, goEuGeral, openSettings, goVoiceTarget, setNowMs, setFocusNotice, setFocusTotalPrompt, registerActivity, syncDayWithHabits, markHabitDone });
  const { nextStep } = montarProximoPassoRevisao({ state, doneCount, commit, showSimNotice, goJuntos, openTool, tab, toggleHabit, cheeredCount });
  const { appendAssistantMessages } = useAvisosAssistente({ state, doneCount, focusTimer, assistantOpen, stateRef, commit, showAssistantNotice, setReviewNotice });
  const { openAssistantTarget, sendAssistantMessage, newAssistantConversation, selectAssistantConversation, deleteAssistantConversation } = criarAcoesAssistente({ setAssistantOpen, setPublicProfileOpen, setCommunityNav, setTab, simpleMode, setBadgesOpen, openRanking, setEvolutionOpen, openHabits, openGoals, openTool, tab, setJuntosPart, setComunidadesPart, goAfiliados, stateRef, toggleDailyFocus, toggleHabit, commit, toggleTask, handleStartFocus, focusDuration, addPlanStepToRoutine, goReview, cheer, appendAssistantMessages, executeVoiceCommand, showSimNotice, goJuntos });
  const { setAppMode, conhecerCompletoDaPrevia, closeAllAreas, quickAddSelected, quickAddActions } = criarAcoesModoEMenu({ stateRef, setRankingOpen, setBadgesOpen, setEvolutionOpen, setEvolutionSection, setChamasOpen, setSettingsOpen, setCelebrating, setGainToast, setCloseGain, setQuickAddOpen, setQuickCreate, setQuickCalendar, setAfiliadosNonce, setJuntosPart, setComunidadesPart, setToolBoardId, setToolView, commit, showSimNotice, setSearchOpen, setTab, setRankingTab, setAfiliadosOrigin, tab, setToolOrigin, setAssistantOpen, openSettings, setQuickHabit, setHabitsOpen, setEuGeralNonce, setGoalsOpen, setQuickGoal, setInboxOpen, setPrivateOpen, setAjudaOpen, setPublicProfileOpen, setProfileId, setVoiceCloseSignal, state, simpleMode, setComposerNonce, openTool, requestQuickCreate, goReview });

  return (
    <MinimalistLayoutProvider enabled={minimalistLayout}>
    <PersonalizarContext.Provider
      value={{ open: openSettings, simpleMode }}
    >
    <LabelStylesContext.Provider value={state.labelStyles ?? {}}>
    <div className={`min-h-screen bg-[var(--bg)] text-base text-[var(--text)] ${appearanceClassName(appearance)} ${minimalistLayout ? MINIMALIST_LAYOUT_CLASS_NAME : ""} ${state.settings.largeText ? "type-large" : ""}`} style={minimalistLayout ? undefined : { backgroundImage: "radial-gradient(600px 300px at 50% -60px, rgba(0,220,140,0.14), transparent 70%)" }}>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      {/* leitor de tela/teclado (20/12/2026): anúncio da aba
          aberta e atalho para pular direto ao conteúdo — o
          atalho só aparece quando recebe foco pelo teclado */}
      <AnuncioDeTela texto={`Aba ${TAB_LABELS[tab]}`} />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-base focus:font-extrabold focus:text-[var(--on-accent)]"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto w-full max-w-[430px] px-4 pb-safe-offset-40">
        <AppTopo simpleMode={simpleMode} setAppMode={setAppMode} state={state} setVoiceSignal={setVoiceSignal} voiceCompact={voiceCompact} setSearchOpen={setSearchOpen} tab={tab} setTabNonce={setTabNonce} setTab={setTab} setInboxOpen={setInboxOpen} stateRef={stateRef} commit={commit} saveFailed={saveFailed} saveConflict={saveConflict} saveRef={saveRef} setSaveFailed={setSaveFailed} droppedPhotos={droppedPhotos} setDroppedPhotos={setDroppedPhotos} forceSaveRef={forceSaveRef} />

        <AvisoAtualizacao />
        <AppAbas tab={tab} tabNonce={tabNonce} state={state} doneCount={doneCount} toggleHabit={toggleHabit} shareHabitWin={shareHabitWin} cheer={cheer} requestConnection={requestConnection} goJuntos={goJuntos} goComunidades={goComunidades} goAfiliados={goAfiliados} openSettings={openSettings} setCommunityNav={setCommunityNav} setTab={setTab} openRanking={openRanking} openTool={openTool} setEvolutionOpen={setEvolutionOpen} openHabits={openHabits} openCalendar={openCalendar} openGoals={openGoals} createCustomIcon={createCustomIcon} requestQuickCreate={requestQuickCreate} toggleTask={toggleTask} toggleDailyFocus={toggleDailyFocus} focusDailyNow={focusDailyNow} selectDailyFocus={selectDailyFocus} setState={setState} setProfileId={setProfileId} addHabitFromHome={addHabitFromHome} focusToday={focusToday} focusMonth={focusMonth} focusTimer={focusTimer} focusRemainingSec={focusRemainingSec} nextStep={nextStep} goReview={goReview} openFreeChest={openFreeChest} openSurpriseChest={openSurpriseChest} openAssistant={openAssistant} setBadgesOpen={setBadgesOpen} setPublicProfileOpen={setPublicProfileOpen} setInboxOpen={setInboxOpen} setPrivatePersonId={setPrivatePersonId} setPrivateOpen={setPrivateOpen} setToolOrigin={setToolOrigin} setToolView={setToolView} setSearchOpen={setSearchOpen} openChamas={openChamas} setTutorialOpen={setTutorialOpen} toggleLiveSimulation={toggleLiveSimulation} openPrivateMessages={openPrivateMessages} commit={commit} publishWin={publishWin} juntosPart={juntosPart} setJuntosPart={setJuntosPart} composerNonce={composerNonce} setComposerNonce={setComposerNonce} shareDraft={shareDraft} setShareDraft={setShareDraft} quickCreate={quickCreate} setQuickCreate={setQuickCreate} comunidadesPart={comunidadesPart} setComunidadesPart={setComunidadesPart} communityNav={communityNav} toolView={toolView} handleToolViewChange={handleToolViewChange} toolBoardId={toolBoardId} setToolBoardId={setToolBoardId} focusDuration={focusDuration} setFocusDuration={setFocusDuration} focusNotice={focusNotice} handleStartFocus={handleStartFocus} handlePauseFocus={handlePauseFocus} handleResumeFocus={handleResumeFocus} handleCancelFocus={handleCancelFocus} shareCardWin={shareCardWin} registerActivity={registerActivity} shareActivity={shareActivity} toggleStravaConnection={toggleStravaConnection} syncStravaNow={syncStravaNow} shareDailyFocusWin={shareDailyFocusWin} focusClockSignal={focusClockSignal} setFocusClockSignal={setFocusClockSignal} reviewRegisterNonce={reviewRegisterNonce} setEvolutionSection={setEvolutionSection} afiliadosNonce={afiliadosNonce} setAfiliadosNonce={setAfiliadosNonce} openAjuda={openAjuda} euPerfilNonce={euPerfilNonce} setEuPerfilNonce={setEuPerfilNonce} euGeralNonce={euGeralNonce} setEuGeralNonce={setEuGeralNonce} afiliadosOrigin={afiliadosOrigin} setAppMode={setAppMode} />
      </div>

      <AppMenuInferior quickAddOpen={quickAddOpen} setQuickAddOpen={setQuickAddOpen} quickAddSelected={quickAddSelected} closeAllAreas={closeAllAreas} quickAddActions={quickAddActions} tab={tab} setTabNonce={setTabNonce} setTab={setTab} setToolOrigin={setToolOrigin} setToolView={setToolView} setJuntosPart={setJuntosPart} />

      <AppSobreposicoes rankingOpen={rankingOpen} simpleMode={simpleMode} rankingTab={rankingTab} state={state} setProfileId={setProfileId} setRankingOpen={setRankingOpen} stateRef={stateRef} commit={commit} showGainToast={showGainToast} badgesOpen={badgesOpen} setBadgesOpen={setBadgesOpen} habitsOpen={habitsOpen} doneCount={doneCount} quickHabit={quickHabit} quickCalendar={quickCalendar} setHabitsOpen={setHabitsOpen} setQuickHabit={setQuickHabit} setQuickCalendar={setQuickCalendar} toggleHabit={toggleHabit} setState={setState} addHabitFromHome={addHabitFromHome} editHabit={editHabit} deleteHabit={deleteHabit} setHabitLabels={setHabitLabels} createCustomIcon={createCustomIcon} openGoals={openGoals} selectDailyFocus={selectDailyFocus} chamasOpen={chamasOpen} setChamasOpen={setChamasOpen} setEvolutionOpen={setEvolutionOpen} goalsOpen={goalsOpen} quickGoal={quickGoal} goalsDetailId={goalsDetailId} setGoalsOpen={setGoalsOpen} setQuickGoal={setQuickGoal} setGoalsDetailId={setGoalsDetailId} saveBigGoal={saveBigGoal} deleteBigGoal={deleteBigGoal} deleteTask={deleteTask} deletePlanStep={deletePlanStep} setGoalLabels={setGoalLabels} linkHabitToGoal={linkHabitToGoal} toggleTask={toggleTask} linkTaskToGoal={linkTaskToGoal} toggleGoalPlanStep={toggleGoalPlanStep} addPlanStepToRoutine={addPlanStepToRoutine} openHabits={openHabits} evolutionOpen={evolutionOpen} evolutionSection={evolutionSection} setEvolutionSection={setEvolutionSection} claimMission={claimMission} openTool={openTool} tab={tab} setTab={setTab} voiceSignal={voiceSignal} voiceCloseSignal={voiceCloseSignal} executeVoiceCommand={executeVoiceCommand} goVoiceTarget={goVoiceTarget} reviewNotice={reviewNotice} setReviewNotice={setReviewNotice} setReviewRegisterNonce={setReviewRegisterNonce} assistantNotice={assistantNotice} assistantOpen={assistantOpen} dismissAssistantNotice={dismissAssistantNotice} openAssistant={openAssistant} privateNotice={privateNotice} privateOpen={privateOpen} privatePersonId={privatePersonId} openPrivateMessages={openPrivateMessages} dismissPrivateNotice={dismissPrivateNotice} focusTotalPrompt={focusTotalPrompt} confirmFocusTotalPrompt={confirmFocusTotalPrompt} setFocusTotalPrompt={setFocusTotalPrompt} dailyFocusCyclePrompt={dailyFocusCyclePrompt} answerDailyFocusCycle={answerDailyFocusCycle} simNotice={simNotice} setSimNotice={setSimNotice} chestPopup={chestPopup} dismissChestPopup={dismissChestPopup} undoToast={undoToast} setUndoToast={setUndoToast} undoTimerRef={undoTimerRef} searchOpen={searchOpen} setSearchOpen={setSearchOpen} setToolBoardId={setToolBoardId} setJuntosPart={setJuntosPart} setComunidadesPart={setComunidadesPart} openRanking={openRanking} openChamas={openChamas} openCalendar={openCalendar} setPublicProfileOpen={setPublicProfileOpen} setInboxOpen={setInboxOpen} goAfiliados={goAfiliados} goEuPerfil={goEuPerfil} goEuGeral={goEuGeral} openAjuda={openAjuda} openSettings={openSettings} setCommunityNav={setCommunityNav} goComunidades={goComunidades} gainToast={gainToast} celebrating={celebrating} decideStreakFreeze={decideStreakFreeze} closeGain={closeGain} setCelebrating={setCelebrating} goReview={goReview} inboxOpen={inboxOpen} goJuntos={goJuntos} setPrivateOpen={setPrivateOpen} sendPrivateMessage={sendPrivateMessage} markPrivateRead={markPrivateRead} deletePrivateConversation={deletePrivateConversation} typingPersonId={typingPersonId} setPrivatePersonId={setPrivatePersonId} settingsOpen={settingsOpen} settingsSection={settingsSection} settingsOrigin={settingsOrigin} closeSettings={closeSettings} setSettingsOpen={setSettingsOpen} setTutorialOpen={setTutorialOpen} ajudaOpen={ajudaOpen} ajudaOrigin={ajudaOrigin} setAjudaOpen={setAjudaOpen} publicProfileOpen={publicProfileOpen} profileFriend={profileFriend} requestConnection={requestConnection} cancelConnection={cancelConnection} disconnectFriend={disconnectFriend} toggleClose={toggleClose} toggleCompliment={toggleCompliment} writeTestimonial={writeTestimonial} deleteTestimonial={deleteTestimonial} toggleBlockPerson={toggleBlockPerson} submitSafetyReport={submitSafetyReport} tutorialOpen={tutorialOpen} setAssistantOpen={setAssistantOpen} sendAssistantMessage={sendAssistantMessage} newAssistantConversation={newAssistantConversation} selectAssistantConversation={selectAssistantConversation} deleteAssistantConversation={deleteAssistantConversation} openAssistantTarget={openAssistantTarget} />
    </div>
    {/* prévia interativa de área bloqueada no Simples: tocar
        num bloqueado abre a demonstração prática por cima,
        sem entrar na área; fechar volta ao mesmo lugar */}
    <PreviaBloqueadaHost onConhecerCompleto={conhecerCompletoDaPrevia} />
    </LabelStylesContext.Provider>
    </PersonalizarContext.Provider>
    </MinimalistLayoutProvider>
  );
}

