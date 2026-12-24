/* Alternar Simples/Completo sem apagar progresso, Conhecer o Completo a partir da prévia bloqueada pousando na área, fechar áreas pelo menu inferior e as ações do botão de adicionar escolhidas na Personalização. No real, o Completo é assinatura confirmada no servidor. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { sanitizeQuickAddOptions, type QuickAddId, type QuickCreateSignal } from "./atalhos-criacao";
import type { PersonalizacaoSection } from "./compartilhado";
import { freeUnlockOpened, type AppMode, type SimState } from "./estado";
import { contaReal, irParaAssinatura } from "./conta-real";
import type { ComunidadesPart, JuntosPart, Tab, ToolView } from "./navegacao-e-voz";
import type { PreviaBloqueadaId } from "./previa-bloqueada";
import type { RankingTab } from "./ranking";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface CriarAcoesModoEMenuEntrada {
  stateRef: RefObject<SimState>;
  setRankingOpen: Dispatch<SetStateAction<boolean>>;
  setBadgesOpen: Dispatch<SetStateAction<boolean>>;
  setEvolutionOpen: Dispatch<SetStateAction<boolean>>;
  setEvolutionSection: Dispatch<SetStateAction<string | null>>;
  setChamasOpen: Dispatch<SetStateAction<boolean>>;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setCelebrating: Dispatch<SetStateAction<boolean>>;
  setGainToast: Dispatch<SetStateAction<{ amount: number; leveledTo: string | null; } | null>>;
  setCloseGain: Dispatch<SetStateAction<{ amount: number; leveledTo: string | null; } | null>>;
  setQuickAddOpen: Dispatch<SetStateAction<boolean>>;
  setQuickCreate: Dispatch<SetStateAction<QuickCreateSignal | null>>;
  setQuickCalendar: Dispatch<SetStateAction<boolean>>;
  setAfiliadosNonce: Dispatch<SetStateAction<number>>;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
  setComunidadesPart: Dispatch<SetStateAction<ComunidadesPart>>;
  setToolBoardId: Dispatch<SetStateAction<string | null>>;
  setToolView: Dispatch<SetStateAction<ToolView>>;
  commit: (nextInput: SimState) => void;
  showSimNotice: (text: string, force?: boolean) => void;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  setRankingTab: Dispatch<SetStateAction<RankingTab>>;
  setAfiliadosOrigin: Dispatch<SetStateAction<Tab>>;
  tab: Tab;
  setToolOrigin: Dispatch<SetStateAction<Tab | null>>;
  setAssistantOpen: Dispatch<SetStateAction<boolean>>;
  openSettings: (section?: PersonalizacaoSection | undefined) => void;
  setQuickHabit: Dispatch<SetStateAction<boolean>>;
  setHabitsOpen: Dispatch<SetStateAction<boolean>>;
  setEuGeralNonce: Dispatch<SetStateAction<number>>;
  setGoalsOpen: Dispatch<SetStateAction<boolean>>;
  setQuickGoal: Dispatch<SetStateAction<boolean>>;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  setPrivateOpen: Dispatch<SetStateAction<boolean>>;
  setAjudaOpen: Dispatch<SetStateAction<boolean>>;
  setPublicProfileOpen: Dispatch<SetStateAction<boolean>>;
  setProfileId: Dispatch<SetStateAction<string | null>>;
  setVoiceCloseSignal: Dispatch<SetStateAction<number>>;
  state: SimState;
  simpleMode: boolean;
  setComposerNonce: Dispatch<SetStateAction<number>>;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  requestQuickCreate: (kind: QuickAddId) => void;
  goReview: () => void;
}

export function criarAcoesModoEMenu({ stateRef, setRankingOpen, setBadgesOpen, setEvolutionOpen, setEvolutionSection, setChamasOpen, setSettingsOpen, setCelebrating, setGainToast, setCloseGain, setQuickAddOpen, setQuickCreate, setQuickCalendar, setAfiliadosNonce, setJuntosPart, setComunidadesPart, setToolBoardId, setToolView, commit, showSimNotice, setSearchOpen, setTab, setRankingTab, setAfiliadosOrigin, tab, setToolOrigin, setAssistantOpen, openSettings, setQuickHabit, setHabitsOpen, setEuGeralNonce, setGoalsOpen, setQuickGoal, setInboxOpen, setPrivateOpen, setAjudaOpen, setPublicProfileOpen, setProfileId, setVoiceCloseSignal, state, simpleMode, setComposerNonce, openTool, requestQuickCreate, goReview }: CriarAcoesModoEMenuEntrada) {
  /* alternar Simples/Completo pelo botão no topo de tudo: trocar
     de modo só mostra/esconde superfícies — progresso, hábitos,
     tarefas, finanças e conexões ficam guardados nos dois modos */
  const setAppMode = (mode: AppMode) => {
    const base = stateRef.current;
    if ((base.settings.appMode === "completo") === (mode === "completo")) return;
    /* aplicativo real: o Completo é a assinatura confirmada no
       servidor (teste em dia, plano pago, fundador ou admin).
       Sem ela, nada muda aqui — a pessoa vai para a assinatura
       e o progresso continua guardado no Simples */
    if (mode === "completo" && !contaReal().temCompleto) {
      showSimNotice(
        "O Completo é o plano pago: libera tudo de uma vez, sem apagar nada do que você já fez. Abrindo a assinatura…",
        true,
      );
      window.setTimeout(irParaAssinatura, 1400);
      return;
    }
    const next: SimState = {
      ...base,
      settings: { ...base.settings, appMode: mode },
    };
    if (mode === "simples") {
      /* fecha o que só existe no Completo e pousa cada aba numa
         tela válida do Simples, mesmo se a pessoa estava numa
         área escondida ao alternar */
      setRankingOpen(false);
      setBadgesOpen(false);
      setEvolutionOpen(false);
      setEvolutionSection(null);
      setChamasOpen(false);
      setSettingsOpen(false);
      setCelebrating(false);
      setGainToast(null);
      setCloseGain(null);
      setQuickAddOpen(false);
      setQuickCreate(null);
      setQuickCalendar(false);
      setAfiliadosNonce(0);
      setJuntosPart("vitorias");
      setComunidadesPart("forum");
      setToolBoardId(null);
      setToolView((prev) =>
        prev === "tarefas" || prev === "tarefas-concluidas" || prev === "financas"
          ? prev
          : prev === "foco-do-dia" && freeUnlockOpened(base, "foco")
            ? prev
            : (prev === "atividades" || prev === "revisao" || prev === "vida") &&
                freeUnlockOpened(base, prev)
            ? prev
            : prev === "quadros" || prev === "quadro"
              ? "tarefas"
              : "menu",
      );
      commit(next);
      showSimNotice(
        "Modo Simples ligado, gratuito: Hoje com Dia de hoje selecionado (chama, hábitos, tarefas, atalhos e seus baús abaixo dos atalhos) e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; Juntos só Vitórias e Praça só Comunidades, com as áreas pagas aparecendo bloqueadas. Seu progresso continua guardado.",
      );
    } else {
      commit(next);
      /* espera o aviso de bônus resgatado (se houver) para a
         explicação da prévia ser a última palavra na tela */
      window.setTimeout(() => {
        showSimNotice(
          base.connections?.payment
            ? "Modo Completo ativo: Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos liberados."
            : "Modo Completo ativo: Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos liberados.",
        );
      }, 180);
    }
  };

  /* Conhecer o Completo na prévia de área bloqueada
     (20/12/2026): liga a prévia do Completo (sem cobrança
     nesta simulação) e pousa direto na área que a pessoa
     estava experimentando. Os setters vão direto, sem passar
     pelas guardas do Simples, porque o modo acabou de trocar.
     No aplicativo real, este botão leva à assinatura e só
     depois libera a área. */
  const conhecerCompletoDaPrevia = (id: PreviaBloqueadaId) => {
    setAppMode("completo");
    setSearchOpen(false);
    switch (id) {
      case "painel":
        setTab("hoje");
        window.setTimeout(
          () =>
            window.dispatchEvent(
              new CustomEvent("seu-ritmo:abrir-painel-interativo"),
            ),
          60,
        );
        break;
      case "ranking":
        setRankingTab("grupo");
        setRankingOpen(true);
        break;
      case "marketplace":
        setComunidadesPart("marketplace");
        setTab("comunidades");
        break;
      case "afiliados":
        setAfiliadosOrigin(tab);
        setAfiliadosNonce(Date.now());
        setTab("eu");
        break;
      case "desafios":
        setJuntosPart("desafios");
        setTab("juntos");
        break;
      case "jogos":
        setJuntosPart("jogos");
        setTab("juntos");
        break;
      case "vida":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("vida");
        break;
      case "quadros":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("quadros");
        break;
      case "foco-do-dia":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("foco-do-dia");
        break;
      case "atividades":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("atividades");
        break;
      case "revisao":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("revisao");
        break;
      case "foco-rapido":
        setToolOrigin(null);
        setTab("ferramentas");
        setToolView("foco");
        break;
      case "assistente":
        setAssistantOpen(true);
        break;
      case "conquistas":
        setTab("eu");
        window.setTimeout(
          () =>
            window.dispatchEvent(
              new CustomEvent("seu-ritmo:abrir-conquistas"),
            ),
          60,
        );
        break;
      case "etiquetas":
        openSettings("etiquetas");
        break;
      case "paineis-inicial":
        openSettings("cartoes");
        break;
      case "opcoes-mais":
        openSettings("opcoes-mais");
        break;
      case "constancia":
        setQuickCalendar(true);
        setQuickHabit(false);
        setHabitsOpen(true);
        break;
      case "retrospectiva":
        setEuGeralNonce(Date.now());
        setTab("eu");
        break;
      case "evolucao":
        setEvolutionSection(null);
        setEvolutionOpen(true);
        break;
      case "selos":
        setBadgesOpen(true);
        break;
    }
  };

  /* menu inferior sempre fixo e por cima de tudo: tocar numa aba
     (ou numa opção do "+") sai de qualquer área aberta — Metas,
     Hábitos, liga, página da chama, evolução, selos, perfil, mensagens privadas,
     notificações, configurações, busca, assistentes e celebração
     — e cai direto na aba escolhida. Nenhuma tela esconde o menu
     nem prende a pessoa sem saída pelo menu. */
  const closeAllAreas = () => {
    setRankingOpen(false);
    /* página da chama também fecha pelo menu (correção de
       19/12/2026: ela tinha ficado fora da lista e o menu
       inferior não saía dela, nem pelo Hoje) */
    setChamasOpen(false);
    setBadgesOpen(false);
    setHabitsOpen(false);
    setQuickHabit(false);
    setQuickCalendar(false);
    setGoalsOpen(false);
    setQuickGoal(false);
    setEvolutionOpen(false);
    setSearchOpen(false);
    setInboxOpen(false);
    setPrivateOpen(false);
    setSettingsOpen(false);
    setAjudaOpen(false);
    setPublicProfileOpen(false);
    setProfileId(null);
    setAssistantOpen(false);
    setCelebrating(false);
    setVoiceCloseSignal((n) => n + 1);
  };

  /* submenu do "+": só as opções que a pessoa escolheu nas
     na Personalização, na ordem que ela montou */
  /* no Simples, o "+" só cria o que existe nele: hábito,
     conquista, tarefa, meta, lançamento e comunidade */
  const SIMPLE_QUICK_ADD: QuickAddId[] = [
    "habito",
    "postagem",
    "tarefa",
    "meta",
    "lancamento",
    "comunidades",
    /* módulo que o baú já entregou entra no "+" também */
    ...(freeUnlockOpened(state, "atividades") ? (["atividade"] as QuickAddId[]) : []),
    ...(freeUnlockOpened(state, "revisao") ? (["revisao"] as QuickAddId[]) : []),
  ];
  const quickAddSelected = sanitizeQuickAddOptions(
    state.settings.quickAddOptions,
  ).filter((id) => !simpleMode || SIMPLE_QUICK_ADD.includes(id));
  /* cada opção do "+" vai direto à criação da coisa: hábito abre
     o formulário de novo hábito (sem informação antes), tarefa o
     de nova tarefa, meta o de nova meta — e o mesmo vale para
     postagem, atividade, desafio, lançamento e comunidade */
  const quickAddActions: Record<QuickAddId, () => void> = {
    habito: () => {
      setQuickHabit(true);
      setQuickCalendar(false);
      setHabitsOpen(true);
    },
    postagem: () => {
      setTab("juntos");
      setJuntosPart("vitorias");
      setComposerNonce((n) => n + 1);
    },
    tarefa: () => {
      openTool("tarefas", tab);
      requestQuickCreate("tarefa");
    },
    atividade: () => {
      openTool("atividades", tab);
      requestQuickCreate("atividade");
    },
    meta: () => {
      setQuickGoal(true);
      setGoalsOpen(true);
    },
    desafio: () => {
      setTab("juntos");
      setJuntosPart("desafios");
      requestQuickCreate("desafio");
    },
    lancamento: () => {
      openTool("financas", tab);
      requestQuickCreate("lancamento");
    },
    comunidades: () => {
      setTab("comunidades");
      requestQuickCreate("comunidades");
    },
    revisao: () => goReview(),
  };
  return { setAppMode, conhecerCompletoDaPrevia, closeAllAreas, quickAddSelected, quickAddActions };
}
