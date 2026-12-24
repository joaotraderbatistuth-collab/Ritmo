/* Abas principais: Hoje, Juntos, Praça (Comunidades), Ferramentas e Eu, cada uma com suas ações ligadas ao estado único, mais o rodapé da simulação. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { QuickAddId, QuickCreateSignal } from "./atalhos-criacao";
import type { ActivityRecord, NewActivityInput } from "./atividades-tipos";
import { AreaSobDemanda, Comunidades, Eu, Ferramentas, Juntos } from "./carregamento-sob-demanda";
import type { PersonalizacaoSection } from "./compartilhado";
import { withAreaView, type AppMode, type FreeUnlockId, type ListViewArea, type SimState } from "./estado";
import type { FocusDailyLink, FocusTimer } from "./foco";
import type { NewHabitInput } from "./habitos-formulario";
import type { IconKey } from "./habitos-tipos";
import { Hoje } from "./hoje";
import { homeCardSizesFor, sanitizeHomeCards, sanitizePinnedHomePanel } from "./hoje-catalogo";
import { TAB_LABELS, type ComunidadesPart, type JuntosPart, type Tab, type ToolView } from "./navegacao-e-voz";
import type { BoardCard } from "./quadros-regras";
import type { RankingTab } from "./ranking";
import { captureScroll, restoreScroll } from "./rolagem";
import type { Dispatch, SetStateAction } from "react";

export interface AppAbasProps {
  tab: Tab;
  tabNonce: Record<Tab, number>;
  state: SimState;
  doneCount: number;
  toggleHabit: (id: string) => void;
  shareHabitWin: (id: string) => void;
  cheer: (id: string, message?: string | undefined) => void;
  requestConnection: (id: string) => void;
  goJuntos: (part?: JuntosPart) => void;
  goComunidades: (part?: ComunidadesPart) => void;
  goAfiliados: () => void;
  openSettings: (section?: PersonalizacaoSection | undefined) => void;
  setCommunityNav: Dispatch<SetStateAction<{ communityId: string; topicId: string | null; nonce: number; } | null>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  openRanking: (tab?: RankingTab) => void;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  setEvolutionOpen: Dispatch<SetStateAction<boolean>>;
  openHabits: () => void;
  openCalendar: () => void;
  openGoals: (goalId?: string | undefined) => void;
  createCustomIcon: (name: string) => void;
  requestQuickCreate: (kind: QuickAddId) => void;
  toggleTask: (cardId: string) => void;
  toggleDailyFocus: () => void;
  focusDailyNow: () => void;
  selectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  setState: Dispatch<SetStateAction<SimState>>;
  setProfileId: Dispatch<SetStateAction<string | null>>;
  addHabitFromHome: (input: NewHabitInput) => void;
  focusToday: { count: number; minutes: number; };
  focusMonth: { count: number; minutes: number; };
  focusTimer: FocusTimer | null;
  focusRemainingSec: number;
  nextStep: { title: string; text: string; fromReview: string | null; actionLabel: string | null; action: () => void; secondaryLabel: string | null; secondaryAction: () => void; };
  goReview: () => void;
  openFreeChest: (id: FreeUnlockId) => void;
  openSurpriseChest: () => void;
  openAssistant: () => void;
  setBadgesOpen: Dispatch<SetStateAction<boolean>>;
  setPublicProfileOpen: Dispatch<SetStateAction<boolean>>;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  setPrivatePersonId: Dispatch<SetStateAction<string | null>>;
  setPrivateOpen: Dispatch<SetStateAction<boolean>>;
  setToolOrigin: Dispatch<SetStateAction<Tab | null>>;
  setToolView: Dispatch<SetStateAction<ToolView>>;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  openChamas: () => void;
  setTutorialOpen: Dispatch<SetStateAction<boolean>>;
  toggleLiveSimulation: () => void;
  openPrivateMessages: (personId?: string | null | undefined) => void;
  commit: (nextInput: SimState) => void;
  publishWin: (payload: { title: string; icon: IconKey; phrase: string; photoDataUrl: string | null; habitId?: string | undefined; makeHabit: boolean; }) => void;
  juntosPart: JuntosPart;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
  composerNonce: number;
  setComposerNonce: Dispatch<SetStateAction<number>>;
  shareDraft: { title: string; icon: IconKey; habitId?: string | undefined; nonce: number; } | null;
  setShareDraft: Dispatch<SetStateAction<{ title: string; icon: IconKey; habitId?: string | undefined; nonce: number; } | null>>;
  quickCreate: QuickCreateSignal | null;
  setQuickCreate: Dispatch<SetStateAction<QuickCreateSignal | null>>;
  comunidadesPart: ComunidadesPart;
  setComunidadesPart: Dispatch<SetStateAction<ComunidadesPart>>;
  communityNav: { communityId: string; topicId: string | null; nonce: number; } | null;
  toolView: ToolView;
  handleToolViewChange: (nextInput: ToolView) => void;
  toolBoardId: string | null;
  setToolBoardId: Dispatch<SetStateAction<string | null>>;
  focusDuration: number;
  setFocusDuration: (minutes: number) => void;
  focusNotice: { kind: "done" | "info"; text: string; } | null;
  handleStartFocus: (minutes: number, link?: FocusDailyLink | null | undefined) => void;
  handlePauseFocus: () => void;
  handleResumeFocus: () => void;
  handleCancelFocus: () => void;
  shareCardWin: (card: BoardCard) => void;
  registerActivity: (input: NewActivityInput) => string;
  shareActivity: (activity: ActivityRecord) => string;
  toggleStravaConnection: () => string;
  syncStravaNow: () => string;
  shareDailyFocusWin: () => void;
  focusClockSignal: number | null;
  setFocusClockSignal: Dispatch<SetStateAction<number | null>>;
  reviewRegisterNonce: number;
  setEvolutionSection: Dispatch<SetStateAction<string | null>>;
  afiliadosNonce: number;
  setAfiliadosNonce: Dispatch<SetStateAction<number>>;
  openAjuda: () => void;
  euPerfilNonce: number;
  setEuPerfilNonce: Dispatch<SetStateAction<number>>;
  euGeralNonce: number;
  setEuGeralNonce: Dispatch<SetStateAction<number>>;
  afiliadosOrigin: Tab;
  setAppMode: (mode: AppMode) => void;
}

export function AppAbas({ tab, tabNonce, state, doneCount, toggleHabit, shareHabitWin, cheer, requestConnection, goJuntos, goComunidades, goAfiliados, openSettings, setCommunityNav, setTab, openRanking, openTool, setEvolutionOpen, openHabits, openCalendar, openGoals, createCustomIcon, requestQuickCreate, toggleTask, toggleDailyFocus, focusDailyNow, selectDailyFocus, setState, setProfileId, addHabitFromHome, focusToday, focusMonth, focusTimer, focusRemainingSec, nextStep, goReview, openFreeChest, openSurpriseChest, openAssistant, setBadgesOpen, setPublicProfileOpen, setInboxOpen, setPrivatePersonId, setPrivateOpen, setToolOrigin, setToolView, setSearchOpen, openChamas, setTutorialOpen, toggleLiveSimulation, openPrivateMessages, commit, publishWin, juntosPart, setJuntosPart, composerNonce, setComposerNonce, shareDraft, setShareDraft, quickCreate, setQuickCreate, comunidadesPart, setComunidadesPart, communityNav, toolView, handleToolViewChange, toolBoardId, setToolBoardId, focusDuration, setFocusDuration, focusNotice, handleStartFocus, handlePauseFocus, handleResumeFocus, handleCancelFocus, shareCardWin, registerActivity, shareActivity, toggleStravaConnection, syncStravaNow, shareDailyFocusWin, focusClockSignal, setFocusClockSignal, reviewRegisterNonce, setEvolutionSection, afiliadosNonce, setAfiliadosNonce, openAjuda, euPerfilNonce, setEuPerfilNonce, euGeralNonce, setEuGeralNonce, afiliadosOrigin, setAppMode }: AppAbasProps) {
  return (
    <>
    <div id="conteudo-principal" tabIndex={-1}>
    {tab === "hoje" && (
      <Hoje key={tabNonce.hoje}
        state={state}
        doneCount={doneCount}
        onToggleHabit={toggleHabit}
        onShareHabit={shareHabitWin}
        onCheer={cheer}
        onConnectFriend={requestConnection}
        onGoJuntos={() => goJuntos("vitorias")}
        onGoDesafios={() => goJuntos("desafios")}
        onGoComunidades={() => goComunidades("forum")}
        onGoMarketplace={() => goComunidades("marketplace")}
        onGoAfiliados={goAfiliados}
        onGoSettings={openSettings}
        onPatchSettings={(partial) => {
          /* botãozinho do modo minimalista no final da Hoje
             (20/12/2026, à noite): grava sem rolar a tela, o
             botão fica travado onde foi selecionado */
          const positions = captureScroll();
          setState((s) => ({
            ...s,
            settings: { ...s.settings, ...partial },
          }));
          restoreScroll(positions);
        }}
        onOpenCommunityTopic={(communityId, topicId) => {
          setCommunityNav({ communityId, topicId, nonce: Date.now() });
          setTab("comunidades");
        }}
        onGoRanking={() => openRanking()}
        onGoVidaQuadrinhos={() => openTool("vida", "hoje")}
        onGoRespiracao={() => {
          openTool("vida", "hoje");
          /* abre a tela da vida já na respiração guiada,
             depois do quadro */
          window.setTimeout(() => {
            document
              .getElementById("respiracao-guiada")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 380);
        }}
        onGoEvolution={() => setEvolutionOpen(true)}
        onGoHabits={openHabits}
        onGoCalendar={openCalendar}
        onGoGoals={openGoals}
        onCreateCustomIcon={createCustomIcon}
        onGoFocus={() => openTool("foco", "hoje")}
        onGoFinancas={() => openTool("financas", "hoje")}
        onGoQuadros={() => openTool("quadros", "hoje")}
        onGoTarefas={() => openTool("tarefas", "hoje")}
        onAddTask={() => {
          requestQuickCreate("tarefa");
          openTool("tarefas", "hoje");
        }}
        onGoAtividades={() => openTool("atividades", "hoje")}
        onToggleTask={toggleTask}
        onGoDailyFocus={() => openTool("foco-do-dia", "hoje")}
        onToggleDailyFocus={toggleDailyFocus}
        onFocusDailyNow={focusDailyNow}
        onSelectDailyFocus={selectDailyFocus}
        onSetHomeTasksView={(view) =>
          setState((s) => ({
            ...s,
            settings: { ...s.settings, homeTasksView: view },
          }))
        }
        onSetHomeHabitsView={(view) =>
          setState((s) => ({
            ...s,
            settings: { ...s.settings, homeHabitsView: view },
          }))
        }
        onSetAreaView={(area: ListViewArea, view) =>
          setState((s) => withAreaView(s, area, view))
        }
        onOpenProfile={setProfileId}
        onAddHabit={addHabitFromHome}
        focusTodayCount={focusToday.count}
        focusTodayMinutes={focusToday.minutes}
        focusMonthCount={focusMonth.count}
        focusMonthMinutes={focusMonth.minutes}
        focusRunning={Boolean(focusTimer?.running)}
        focusPaused={Boolean(focusTimer && !focusTimer.running)}
        focusRemainingSec={focusRemainingSec}
        nextStep={nextStep}
        onGoReview={goReview}
        onOpenFreeChest={openFreeChest}
        onOpenSurpriseChest={openSurpriseChest}
        onOpenAssistant={openAssistant}
        onGoJogos={() => goJuntos("jogos")}
        onGoSelos={() => setBadgesOpen(true)}
        onGoPublicProfile={() => setPublicProfileOpen(true)}
        onGoInbox={() => setInboxOpen(true)}
        onGoPrivate={() => {
          setPrivatePersonId(null);
          setPrivateOpen(true);
        }}
        onGoEu={() => setTab("eu")}
        onGoFerramentas={() => {
          setToolOrigin(null);
          setToolView("menu");
          setTab("ferramentas");
        }}
        onGoSearch={() => setSearchOpen(true)}
        onGoPasse={() => openRanking("passe")}
        onGoChamas={openChamas}
        onReorder={(homeOrder) => {
          const positions = captureScroll();
          setState((s) => ({ ...s, homeOrder }));
          restoreScroll(positions);
        }}
        onMoveHomeCard={(from, to) => {
          const positions = captureScroll();
          setState((st) => {
            const sizes = homeCardSizesFor(st.settings);
            const visible = sanitizeHomeCards(st.settings.homeCards, sizes.length);
            if (from < 0 || to < 0 || from >= visible.length || to >= visible.length || from === to) return st;
            /* painel fixado no início, integrado à explicação
               (20/12/2026, depois): ele não sai do lugar e
               nenhum painel passa por cima dele — trocar o
               fixado é na Personalização */
            const pinned = sanitizePinnedHomePanel(
              st.settings.homePinnedPanel,
              visible,
            );
            if (visible[from] === pinned || to === 0) {
              return st;
            }
            const [moved] = visible.splice(from, 1);
            if (!moved) return st;
            visible.splice(to, 0, moved);
            const rest = st.settings.homeCards.filter((id) => !visible.includes(id));
            return {
              ...st,
              settings: { ...st.settings, homeCards: [...visible, ...rest] },
            };
          });
          restoreScroll(positions);
        }}
        onToggleHomeCardExpanded={(id) => {
          /* expandir/minimizar painel não rola a tela */
          const positions = captureScroll();
          setState((st) => {
            /* o painel fixado do início mora integrado à
               explicação, sempre aberto: não minimiza */
            const sizes = homeCardSizesFor(st.settings);
            const visible = sanitizeHomeCards(
              st.settings.homeCards,
              sizes.length,
            );
            if (
              id ===
              sanitizePinnedHomePanel(st.settings.homePinnedPanel, visible)
            ) {
              return st;
            }
            const expanded = st.settings.homeCardsExpanded ?? [];
            return {
              ...st,
              settings: {
                ...st.settings,
                homeCardsExpanded: expanded.includes(id)
                  ? expanded.filter((x) => x !== id)
                  : [...expanded, id],
              },
            };
          });
          restoreScroll(positions);
        }}
        onMinimizeAllPanels={() => {
          /* minimizar todos fecha os painéis de baixo; o
             fixado do início continua aberto, integrado à
             explicação */
          const positions = captureScroll();
          setState((st) => {
            const sizes = homeCardSizesFor(st.settings);
            const visible = sanitizeHomeCards(
              st.settings.homeCards,
              sizes.length,
            );
            const pinned = sanitizePinnedHomePanel(
              st.settings.homePinnedPanel,
              visible,
            );
            return {
              ...st,
              settings: { ...st.settings, homeCardsExpanded: [pinned] },
            };
          });
          restoreScroll(positions);
        }}
        onToggleCollapsed={(id) => {
          const positions = captureScroll();
          setState((s) => ({
            ...s,
            homeCollapsed: (s.homeCollapsed ?? []).includes(id)
              ? (s.homeCollapsed ?? []).filter((x) => x !== id)
              : [...(s.homeCollapsed ?? []), id],
          }));
          restoreScroll(positions);
        }}
        onReplayTutorial={() => setTutorialOpen(true)}
        onToggleLiveSimulation={toggleLiveSimulation}
        onOpenPrivateMessages={(id) => openPrivateMessages(id)}
      />
    )}
    {tab === "juntos" && (
      <AreaSobDemanda rotulo="Juntos" alturaMinima="60vh">
      <Juntos key={tabNonce.juntos} state={state} onCheer={cheer} onConnectFriend={requestConnection} onGoHoje={() => setTab("hoje")} setState={commit} onPublish={publishWin} onOpenProfile={setProfileId} part={juntosPart} onPartChange={setJuntosPart} composerNonce={composerNonce} onComposerConsumed={() => setComposerNonce(0)} shareDraft={shareDraft} onShareDraftConsumed={() => setShareDraft(null)} quickCreate={quickCreate} onQuickCreateConsumed={() => setQuickCreate(null)} />
      </AreaSobDemanda>
    )}
    {tab === "comunidades" && (
      <AreaSobDemanda rotulo="Praça" alturaMinima="60vh">
      <Comunidades key={tabNonce.comunidades}
        state={state}
        setState={commit}
        onOpenProfile={setProfileId}
        part={comunidadesPart}
        onPartChange={setComunidadesPart}
        nav={communityNav}
        onNavConsumed={() => setCommunityNav(null)}
        quickCreate={quickCreate}
        onQuickCreateConsumed={() => setQuickCreate(null)}
      />
      </AreaSobDemanda>
    )}
    {tab === "ferramentas" && (
      <AreaSobDemanda rotulo="Ferramentas" alturaMinima="60vh">
      <Ferramentas key={tabNonce.ferramentas}
        state={state}
        setState={commit}
        view={toolView}
        setView={handleToolViewChange}
        boardId={toolBoardId}
        setBoardId={setToolBoardId}
        focusDuration={focusDuration}
        setFocusDuration={setFocusDuration}
        focusRemainingSec={focusRemainingSec}
        focusNotice={focusNotice}
        onStartFocus={handleStartFocus}
        onPauseFocus={handlePauseFocus}
        onResumeFocus={handleResumeFocus}
        onCancelFocus={handleCancelFocus}
        onShareCard={shareCardWin}
        onRegisterActivity={registerActivity}
        onShareActivity={shareActivity}
        onToggleStrava={toggleStravaConnection}
        onSyncStrava={syncStravaNow}
        onOpenAssistant={openAssistant}
          onToggleDailyFocus={toggleDailyFocus}
          onFocusDailyNow={focusDailyNow}
        onSelectDailyFocus={selectDailyFocus}
        onShareDailyFocus={shareDailyFocusWin}
        onOpenGoals={openGoals}
        onOpenHabits={openHabits}
        onGoAfiliados={goAfiliados}
        onOpenBadges={() => setBadgesOpen(true)}
        quickCreate={quickCreate}
        onQuickCreateConsumed={() => setQuickCreate(null)}
        focusClockSignal={focusClockSignal}
        onFocusClockConsumed={() => setFocusClockSignal(null)}
        reviewRegisterNonce={reviewRegisterNonce}
      />
      </AreaSobDemanda>
    )}
    {tab === "eu" && (
      <AreaSobDemanda rotulo="Eu" alturaMinima="60vh">
      <Eu key={tabNonce.eu}
        state={state}
        setState={commit}
        onGoEvolution={(section) => {
          setEvolutionSection(section ?? null);
          setEvolutionOpen(true);
        }}
        onCreateCustomIcon={createCustomIcon}
        onGoAtividades={() => openTool("atividades", "eu")}
        onGoFinancas={() => openTool("financas", "eu")}
        onGoFoco={() => openTool("foco", "eu")}
        onGoJuntos={() => goJuntos("vitorias")}
        onGoComunidades={() => goComunidades("forum")}
        onOpenPublicProfile={() => setPublicProfileOpen(true)}
        onGoRanking={(tab) => openRanking(tab)}
        onReplayTutorial={() => setTutorialOpen(true)}
        afiliadosNonce={afiliadosNonce}
        onAfiliadosConsumed={() => setAfiliadosNonce(0)}
        onOpenAjuda={openAjuda}
        euPerfilNonce={euPerfilNonce}
        onEuPerfilConsumed={() => setEuPerfilNonce(0)}
        euGeralNonce={euGeralNonce}
        onEuGeralConsumed={() => setEuGeralNonce(0)}
        onAfiliadosClose={() => setTab(afiliadosOrigin)}
        afiliadosBackLabel={TAB_LABELS[afiliadosOrigin]}
        onToggleStrava={toggleStravaConnection}
        onSyncStrava={syncStravaNow}
        onSetAppMode={setAppMode}
      />
      </AreaSobDemanda>
    )}
    </div>

    {/* aplicativo real: sem o rodapé "Simulação com amigos e dados
        fictícios" do protótipo — aqui as pessoas são de verdade */}
    <div aria-hidden className="mt-8" />
    </>
  );
}
