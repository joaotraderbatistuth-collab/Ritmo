/* Telas e avisos sobrepostos: Ranking, Hábitos, chama, Metas, evolução, voz, notificações, foco total, celebrações, busca, mensagens, Personalização, Ajuda, perfis, tutorial e conversa do assistente. Cada um abre e fecha pelo estado do App, sem rota própria. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import type { AssistantMessage } from "./assistente-tipos";
import { AjudaSeguranca, AreaSobDemanda, AssistantChat, Evolution, Goals, Habits, HistoricoChamas, MessagesInbox, MyPublicProfile, PersonProfile, Personalizacao, PrivateMessagesArea, QuickSearch, Ranking, SelosArea, TutorialPrimeiroAcesso } from "./carregamento-sob-demanda";
import { Avatar, CONFETTI, type PersonalizacaoSection } from "./compartilhado";
import { freezesBreakdownLabel, grantChestFreeze, streakFreezesLeft } from "./congelamentos";
import { withAreaView, type ListViewArea, type SimState } from "./estado";
import type { FocusDailyLink } from "./foco";
import { focusTotalMode } from "./foco-total";
import { FocusTotalPrompt } from "./foco-total-aviso";
import { PlantIcon, RhythmFlame, flameName, levelInfo, leveledUpName } from "./gamificacao";
import type { NewHabitInput } from "./habitos-formulario";
import type { BigGoalInput } from "./metas-regras";
import type { BigGoal } from "./metas-tipos";
import { ChestIcon, type MissionId } from "./moedas";
import { TAB_LABELS, type ComunidadesPart, type JuntosPart, type Tab, type ToolView, type VoiceResult, type VoiceTarget } from "./navegacao-e-voz";
import type { Friend } from "./pessoas";
import type { RankingTab } from "./ranking";
import { applyGain } from "./recompensas";
import type { ReportTargetKind } from "./seguranca";
import { VoiceAssistant } from "./voz";
import { Bell, Bot, ChevronRight, Mail, Moon, RotateCcw, Snowflake, Sparkles, X } from "lucide-react";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface AppSobreposicoesProps {
  rankingOpen: boolean;
  simpleMode: boolean;
  rankingTab: RankingTab;
  state: SimState;
  setProfileId: Dispatch<SetStateAction<string | null>>;
  setRankingOpen: Dispatch<SetStateAction<boolean>>;
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  showGainToast: (amount: number, leveledTo: string | null) => void;
  badgesOpen: boolean;
  setBadgesOpen: Dispatch<SetStateAction<boolean>>;
  habitsOpen: boolean;
  doneCount: number;
  quickHabit: boolean;
  quickCalendar: boolean;
  setHabitsOpen: Dispatch<SetStateAction<boolean>>;
  setQuickHabit: Dispatch<SetStateAction<boolean>>;
  setQuickCalendar: Dispatch<SetStateAction<boolean>>;
  toggleHabit: (id: string) => void;
  setState: Dispatch<SetStateAction<SimState>>;
  addHabitFromHome: (input: NewHabitInput) => void;
  editHabit: (habitId: string, input: NewHabitInput) => void;
  deleteHabit: (habitId: string) => void;
  setHabitLabels: (habitId: string, selected: string[], allLabels: string[]) => void;
  createCustomIcon: (name: string) => void;
  openGoals: (goalId?: string | undefined) => void;
  selectDailyFocus: (kind: "tarefa" | "habito", targetId: string) => void;
  chamasOpen: boolean;
  setChamasOpen: Dispatch<SetStateAction<boolean>>;
  setEvolutionOpen: Dispatch<SetStateAction<boolean>>;
  goalsOpen: boolean;
  quickGoal: boolean;
  goalsDetailId: string | null;
  setGoalsOpen: Dispatch<SetStateAction<boolean>>;
  setQuickGoal: Dispatch<SetStateAction<boolean>>;
  setGoalsDetailId: Dispatch<SetStateAction<string | null>>;
  saveBigGoal: (input: BigGoalInput) => void;
  deleteBigGoal: (goalId: string) => void;
  deleteTask: (cardId: string) => void;
  deletePlanStep: (goalId: string, stepId: string) => void;
  setGoalLabels: (goalId: string, selected: string[], allLabels: string[]) => void;
  linkHabitToGoal: (habitId: string, goalId: string | null) => void;
  toggleTask: (cardId: string) => void;
  linkTaskToGoal: (cardId: string, goalId: string | null) => void;
  toggleGoalPlanStep: (goalId: string, stepId: string) => void;
  addPlanStepToRoutine: (goal: BigGoal, stepTitle: string, kind: "tarefa" | "habito", weekTarget?: number) => void;
  openHabits: () => void;
  evolutionOpen: boolean;
  evolutionSection: string | null;
  setEvolutionSection: Dispatch<SetStateAction<string | null>>;
  claimMission: (id: MissionId) => void;
  openTool: (view: ToolView, origin?: Tab | null) => void;
  tab: Tab;
  setTab: Dispatch<SetStateAction<Tab>>;
  voiceSignal: number;
  voiceCloseSignal: number;
  executeVoiceCommand: (rawInput: string, confirmed?: boolean) => VoiceResult;
  goVoiceTarget: (target: VoiceTarget) => void;
  reviewNotice: boolean;
  setReviewNotice: Dispatch<SetStateAction<boolean>>;
  setReviewRegisterNonce: Dispatch<SetStateAction<number>>;
  assistantNotice: string | null;
  assistantOpen: boolean;
  dismissAssistantNotice: () => void;
  openAssistant: () => void;
  privateNotice: { personId: string; text: string; } | null;
  privateOpen: boolean;
  privatePersonId: string | null;
  openPrivateMessages: (personId?: string | null | undefined) => void;
  dismissPrivateNotice: () => void;
  focusTotalPrompt: { minutes: number; link: FocusDailyLink | null; goToClock: boolean; notice?: string | undefined; } | null;
  confirmFocusTotalPrompt: () => void;
  setFocusTotalPrompt: Dispatch<SetStateAction<{ minutes: number; link: FocusDailyLink | null; goToClock: boolean; notice?: string | undefined; } | null>>;
  dailyFocusCyclePrompt: { date: string; kind: "tarefa" | "habito" | "meta"; targetId: string; title: string; minutes: number; isDailyFocus?: boolean | undefined; } | null;
  answerDailyFocusCycle: (concluded: boolean) => void;
  simNotice: string | null;
  setSimNotice: Dispatch<SetStateAction<string | null>>;
  chestPopup: string | null;
  dismissChestPopup: () => void;
  undoToast: { label: string; snapshot: SimState; } | null;
  setUndoToast: Dispatch<SetStateAction<{ label: string; snapshot: SimState; } | null>>;
  undoTimerRef: RefObject<ReturnType<typeof setTimeout> | null>;
  searchOpen: boolean;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  setToolBoardId: Dispatch<SetStateAction<string | null>>;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
  setComunidadesPart: Dispatch<SetStateAction<ComunidadesPart>>;
  openRanking: (tab?: RankingTab) => void;
  openChamas: () => void;
  openCalendar: () => void;
  setPublicProfileOpen: Dispatch<SetStateAction<boolean>>;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  goAfiliados: () => void;
  goEuPerfil: () => void;
  goEuGeral: () => void;
  openAjuda: () => void;
  openSettings: (section?: PersonalizacaoSection | undefined) => void;
  setCommunityNav: Dispatch<SetStateAction<{ communityId: string; topicId: string | null; nonce: number; } | null>>;
  goComunidades: (part?: ComunidadesPart) => void;
  gainToast: { amount: number; leveledTo: string | null; } | null;
  celebrating: boolean;
  decideStreakFreeze: (use: boolean) => void;
  closeGain: { amount: number; leveledTo: string | null; } | null;
  setCelebrating: Dispatch<SetStateAction<boolean>>;
  goReview: () => void;
  inboxOpen: boolean;
  goJuntos: (part?: JuntosPart) => void;
  setPrivateOpen: Dispatch<SetStateAction<boolean>>;
  sendPrivateMessage: (personId: string, text: string) => void;
  markPrivateRead: (personId: string) => void;
  deletePrivateConversation: (personId: string) => void;
  typingPersonId: string | null;
  setPrivatePersonId: Dispatch<SetStateAction<string | null>>;
  settingsOpen: boolean;
  settingsSection: PersonalizacaoSection | null;
  settingsOrigin: Tab;
  closeSettings: () => void;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setTutorialOpen: Dispatch<SetStateAction<boolean>>;
  ajudaOpen: boolean;
  ajudaOrigin: Tab;
  setAjudaOpen: Dispatch<SetStateAction<boolean>>;
  publicProfileOpen: boolean;
  profileFriend: Friend | undefined;
  requestConnection: (id: string) => void;
  cancelConnection: (id: string) => void;
  disconnectFriend: (id: string) => void;
  toggleClose: (id: string) => void;
  toggleCompliment: (friendId: string, typeKey: string) => void;
  writeTestimonial: (friendId: string, text: string) => void;
  deleteTestimonial: (friendId: string, testimonialId: string) => void;
  toggleBlockPerson: (id: string) => void;
  submitSafetyReport: (targetKind: ReportTargetKind, targetId: string, targetLabel: string, reason: string, detail: string) => void;
  tutorialOpen: boolean;
  setAssistantOpen: Dispatch<SetStateAction<boolean>>;
  sendAssistantMessage: (raw: string) => Promise<string>;
  newAssistantConversation: () => void;
  selectAssistantConversation: (id: string) => void;
  deleteAssistantConversation: (id: string) => void;
  openAssistantTarget: (message: AssistantMessage) => void;
}

export function AppSobreposicoes({ rankingOpen, simpleMode, rankingTab, state, setProfileId, setRankingOpen, stateRef, commit, showGainToast, badgesOpen, setBadgesOpen, habitsOpen, doneCount, quickHabit, quickCalendar, setHabitsOpen, setQuickHabit, setQuickCalendar, toggleHabit, setState, addHabitFromHome, editHabit, deleteHabit, setHabitLabels, createCustomIcon, openGoals, selectDailyFocus, chamasOpen, setChamasOpen, setEvolutionOpen, goalsOpen, quickGoal, goalsDetailId, setGoalsOpen, setQuickGoal, setGoalsDetailId, saveBigGoal, deleteBigGoal, deleteTask, deletePlanStep, setGoalLabels, linkHabitToGoal, toggleTask, linkTaskToGoal, toggleGoalPlanStep, addPlanStepToRoutine, openHabits, evolutionOpen, evolutionSection, setEvolutionSection, claimMission, openTool, tab, setTab, voiceSignal, voiceCloseSignal, executeVoiceCommand, goVoiceTarget, reviewNotice, setReviewNotice, setReviewRegisterNonce, assistantNotice, assistantOpen, dismissAssistantNotice, openAssistant, privateNotice, privateOpen, privatePersonId, openPrivateMessages, dismissPrivateNotice, focusTotalPrompt, confirmFocusTotalPrompt, setFocusTotalPrompt, dailyFocusCyclePrompt, answerDailyFocusCycle, simNotice, setSimNotice, chestPopup, dismissChestPopup, undoToast, setUndoToast, undoTimerRef, searchOpen, setSearchOpen, setToolBoardId, setJuntosPart, setComunidadesPart, openRanking, openChamas, openCalendar, setPublicProfileOpen, setInboxOpen, goAfiliados, goEuPerfil, goEuGeral, openAjuda, openSettings, setCommunityNav, goComunidades, gainToast, celebrating, decideStreakFreeze, closeGain, setCelebrating, goReview, inboxOpen, goJuntos, setPrivateOpen, sendPrivateMessage, markPrivateRead, deletePrivateConversation, typingPersonId, setPrivatePersonId, settingsOpen, settingsSection, settingsOrigin, closeSettings, setSettingsOpen, setTutorialOpen, ajudaOpen, ajudaOrigin, setAjudaOpen, publicProfileOpen, profileFriend, requestConnection, cancelConnection, disconnectFriend, toggleClose, toggleCompliment, writeTestimonial, deleteTestimonial, toggleBlockPerson, submitSafetyReport, tutorialOpen, setAssistantOpen, sendAssistantMessage, newAssistantConversation, selectAssistantConversation, deleteAssistantConversation, openAssistantTarget }: AppSobreposicoesProps) {
  return (
    <>
    {/* liga: aberta tocando na chama, no topo da Hoje */}
    {rankingOpen && !simpleMode && (
      <AreaSobDemanda rotulo="Ranking">
      <Ranking
        key={rankingTab}
        initialTab={rankingTab}
        state={state}
        onOpenProfile={setProfileId}
        onClose={() => setRankingOpen(false)}
        onClaimPass={(step, bonus) => {
          const s = stateRef.current;
          if ((s.passClaimed ?? []).includes(step) || (s.passPoints ?? s.monthPoints ?? 0) < step) return;
          const next = applyGain(
            { ...s, passClaimed: [...(s.passClaimed ?? []), step] },
            bonus,
            "bonus",
          );
          commit(next);
          showGainToast(bonus, leveledUpName(s.points, next.points));
        }}
        onSetCompetition={(value) =>
          commit({
            ...stateRef.current,
            settings: { ...stateRef.current.settings, competition: value },
          })
        }
      />
      </AreaSobDemanda>
    )}

    {/* área de Hábitos: o dia a dia, aberta ao tocar no bloco
        Hábitos da Hoje — Metas é outra coisa, em Ferramentas */}
    {badgesOpen && !simpleMode && (
      <div
        className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
        role="dialog"
        aria-modal="true"
        aria-label="Área de selos"
      >
        <div className="mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36">
          <AreaSobDemanda rotulo="Selos">
          <SelosArea state={state} onBack={() => setBadgesOpen(false)} />
          </AreaSobDemanda>
        </div>
      </div>
    )}

    {habitsOpen && (
      <AreaSobDemanda rotulo="Hábitos">
      <Habits
        state={state}
        doneCount={doneCount}
        autoAdd={quickHabit}
        autoCalendar={quickCalendar}
        onClose={() => {
          setHabitsOpen(false);
          setQuickHabit(false);
          setQuickCalendar(false);
        }}
        onToggleHabit={toggleHabit}
        onSetAreaView={(area: ListViewArea, view) =>
          setState((s) => withAreaView(s, area, view))
        }
        onAddHabit={addHabitFromHome}
        onEditHabit={editHabit}
        onDeleteHabit={deleteHabit}
        onSetHabitLabels={setHabitLabels}
        onCreateCustomIcon={createCustomIcon}
        onOpenGoals={() => {
          setHabitsOpen(false);
          openGoals();
        }}
        onSelectDailyFocus={selectDailyFocus}
      />
      </AreaSobDemanda>
    )}

    {/* página unificada da chama: como funciona + sequência,
        nomes e evolução, fora do Ranking, nos dois modos.
        Só explicativa, sem status de hoje */}
    {chamasOpen && (
      <AreaSobDemanda rotulo="Chama">
      <HistoricoChamas
        state={state}
        onClose={() => setChamasOpen(false)}
        onGoEvolution={() => {
          setChamasOpen(false);
          setEvolutionOpen(true);
        }}
      />
      </AreaSobDemanda>
    )}

    {/* área de Metas: planos maiores, ícone em Ferramentas */}
    {goalsOpen && (
      <AreaSobDemanda rotulo="Metas">
      <Goals
        state={state}
        doneCount={doneCount}
        autoAdd={quickGoal}
        initialDetailId={goalsDetailId}
        onClose={() => {
          setGoalsOpen(false);
          setQuickGoal(false);
          setGoalsDetailId(null);
        }}
        onToggleHabit={toggleHabit}
        onSetAreaView={(area: ListViewArea, view) =>
          setState((s) => withAreaView(s, area, view))
        }
        onSaveBigGoal={saveBigGoal}
        onDeleteBigGoal={deleteBigGoal}
        onDeleteHabit={deleteHabit}
        onDeleteTask={deleteTask}
        onDeletePlanStep={deletePlanStep}
        onSetGoalLabels={setGoalLabels}
        onLinkHabit={linkHabitToGoal}
        onToggleTask={toggleTask}
        onLinkTask={linkTaskToGoal}
        onTogglePlanStep={toggleGoalPlanStep}
        onAddStepToRoutine={addPlanStepToRoutine}
        onOpenHabits={() => {
          setGoalsOpen(false);
          openHabits();
        }}
      />
      </AreaSobDemanda>
    )}

    {/* área de evolução e missões, aberta pelo olhinho no topo da Hoje */}
    {evolutionOpen && !simpleMode && (
      <AreaSobDemanda rotulo="Minha evolução">
      <Evolution
        state={state}
        setState={setState}
        initialSection={evolutionSection}
        onClose={() => {
          setEvolutionOpen(false);
          setEvolutionSection(null);
        }}
        onClaimMission={claimMission}
        onOpenChest={(chest) => {
          if (!state.openedChests.includes(chest.id)) {
            setState(
              grantChestFreeze({
                ...state,
                openedChests: [...state.openedChests, chest.id],
                openedRewards: state.openedRewards.some((r) => r.id === chest.id)
                  ? state.openedRewards
                  : [...state.openedRewards, chest],
              }),
            );
          }
        }}
        onGo={(nextTab, tool) => {
          setEvolutionOpen(false);
          if (tool) openTool(tool, tab);
          else setTab(nextTab);
        }}
      />
      </AreaSobDemanda>
    )}

    {/* assistente de voz: botão flutuante em todas as abas */}
    <VoiceAssistant openSignal={voiceSignal} closeSignal={voiceCloseSignal} onCommand={executeVoiceCommand} onGoTarget={goVoiceTarget} simpleMode={simpleMode} />

    {/* lembrete da Revisão do dia: notificação lá em cima,
        sem alerta na tela; tocar abre direto a Revisão, sem
        abrir o assistente (20/12/2026) */}
    {reviewNotice && (
      <div
        role="status"
        aria-live="polite"
        className="anim-rise fixed left-1/2 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] z-[70] flex w-[calc(100%-1.5rem)] max-w-[430px] -translate-x-1/2 items-stretch gap-1 rounded-3xl bg-[var(--surface-2)] p-2 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-[var(--gold)]/50"
      >
        <button
          type="button"
          onClick={() => {
            setReviewNotice(false);
            setReviewRegisterNonce((n) => n + 1);
            openTool("revisao", tab);
          }}
          aria-label="Lembrete da Revisão do dia: hora de fechar o dia. Toque para abrir direto a Revisão do dia, sem abrir o assistente."
          className="flex min-w-0 flex-1 items-start gap-3 rounded-2xl px-2 py-1.5 text-left"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]"
          >
            <Moon size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-extrabold">
              <Bell size={16} className="shrink-0 text-[var(--gold)]" aria-hidden />
              <span className="truncate">Revisão do dia</span>
            </span>
            <span className="mt-0.5 line-clamp-2 text-base leading-snug text-[var(--dim)]">
              Hora de fechar o dia: dois minutinhos de revisão e o dia fica
              registrado, com a frase ligada a como ele foi.
            </span>
            <span className="mt-1 flex items-center gap-0.5 text-sm font-bold text-[var(--gold)]">
              Fazer a revisão <ChevronRight size={16} aria-hidden />
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label="Fechar o lembrete da Revisão do dia"
          onClick={() => setReviewNotice(false)}
          className="flex w-11 shrink-0 items-start justify-center rounded-2xl pt-2 text-[var(--dim)]"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    )}

    {/* notificação do assistente cobrando: tocar abre a conversa */}
    {assistantNotice && !assistantOpen && (
      <div
        role="status"
        aria-live="polite"
        className="anim-rise fixed left-1/2 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] z-[70] flex w-[calc(100%-1.5rem)] max-w-[430px] -translate-x-1/2 items-stretch gap-1 rounded-3xl bg-[var(--surface-2)] p-2 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-[var(--accent)]/50"
      >
        <button
          type="button"
          onClick={() => {
            dismissAssistantNotice();
            openAssistant();
          }}
          aria-label={`Assistente pessoal cobrando: ${assistantNotice} Toque para abrir a conversa e responder clicando.`}
          className="flex min-w-0 flex-1 items-start gap-3 rounded-2xl px-2 py-1.5 text-left"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]"
          >
            <Bot size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-sm font-extrabold">
              <Bell size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
              <span className="truncate">Assistente pessoal</span>
            </span>
            <span className="mt-0.5 line-clamp-2 text-base leading-snug text-[var(--dim)]">
              {assistantNotice}
            </span>
            <span className="mt-1 flex items-center gap-0.5 text-sm font-bold text-[var(--accent)]">
              Responder na conversa <ChevronRight size={16} aria-hidden />
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label="Fechar a notificação do assistente sem abrir a conversa"
          onClick={dismissAssistantNotice}
          className="flex w-11 shrink-0 items-start justify-center rounded-2xl pt-2 text-[var(--dim)]"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
    )}

    {/* notificação de mensagem privada: mostra a mensagem e, ao
        tocar, abre a área de mensagens privadas na conversa da
        pessoa — responder é lá dentro, não aqui */}
    {privateNotice &&
      !(privateOpen && privatePersonId === privateNotice.personId) &&
      (() => {
        const sender = state.friends.find((f) => f.id === privateNotice.personId);
        if (!sender) return null;
        return (
          <div
            role="status"
            aria-live="polite"
            className="anim-rise fixed left-1/2 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] z-[70] flex w-[calc(100%-1.5rem)] max-w-[430px] -translate-x-1/2 items-stretch gap-1 rounded-3xl bg-[var(--surface-2)] p-2 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-[var(--accent)]/50"
          >
            <button
              type="button"
              onClick={() => openPrivateMessages(sender.id)}
              aria-label={`Nova mensagem privada de ${sender.name}: ${privateNotice.text}. Toque para abrir a conversa na área de mensagens privadas.`}
              className="flex min-w-0 flex-1 items-start gap-3 rounded-2xl px-2 py-1.5 text-left"
            >
              <Avatar initials={sender.initials} color={sender.color} size={42} photoUrl={sender.photoDataUrl} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-sm font-extrabold">
                  <Mail size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
                  <span className="truncate">Mensagem privada de {sender.name}</span>
                </span>
                <span className="mt-0.5 line-clamp-2 text-base leading-snug text-[var(--dim)]">
                  {privateNotice.text}
                </span>
                <span className="mt-1 flex items-center gap-0.5 text-sm font-bold text-[var(--accent)]">
                  Abrir conversa <ChevronRight size={16} aria-hidden />
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label={`Fechar a notificação da mensagem de ${sender.name} sem abrir a conversa`}
              onClick={dismissPrivateNotice}
              className="flex w-11 shrink-0 items-start justify-center rounded-2xl pt-2 text-[var(--dim)]"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
        );
      })()}

    {/* foco total: aviso antes de começar o Pomodoro, com a
        lista do que desligar no celular; confirmar começa o
        ciclo, voltar não começa nada */}
    {focusTotalPrompt && (
      <FocusTotalPrompt
        minutes={focusTotalPrompt.minutes}
        linkTitle={focusTotalPrompt.link?.title ?? null}
        mode={focusTotalMode(state)}
        onConfirm={confirmFocusTotalPrompt}
        onCancel={() => setFocusTotalPrompt(null)}
      />
    )}

    {/* fim do ciclo vinculado: pergunta aberta, sem fechar nem
        marcar feito sozinho — duas opções claras, e ela fica
        até a pessoa responder */}
    {dailyFocusCyclePrompt && (
      <div
        role="alertdialog"
        aria-label={`Ciclo de foco terminado. Você concluiu ${dailyFocusCyclePrompt.isDailyFocus ? "o foco do dia, " : ""}${dailyFocusCyclePrompt.title}, ou precisa de mais uma sessão?`}
        className="anim-rise fixed bottom-44 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2 rounded-3xl bg-[var(--surface)] px-4 py-4 shadow-[0_12px_32px_rgba(0,0,0,0.5)] ring-1 ring-[var(--border)]"
      >
        <p className="text-base font-extrabold leading-snug">
          {dailyFocusCyclePrompt.isDailyFocus
            ? "Ciclo terminado: você concluiu o foco do dia?"
            : "Ciclo terminado: você concluiu aquilo?"}
        </p>
        <p className="mt-1 text-sm leading-snug text-[var(--dim)]">
          “{dailyFocusCyclePrompt.title}” — não marco nada sozinho. Se
          terminou, marco{" "}
          {dailyFocusCyclePrompt.isDailyFocus ? "o foco" : "aquilo"} como
          feito; se ainda falta, começo mais uma sessão ligada a ele.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => answerDailyFocusCycle(true)}
            aria-label={`Concluí ${dailyFocusCyclePrompt.isDailyFocus ? "o foco do dia, " : ""}${dailyFocusCyclePrompt.title}: marcar como feito`}
            className={`flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-extrabold ${
              dailyFocusCyclePrompt.kind === "habito"
                ? "bg-[var(--green-fill)] text-[#10240f]"
                : "bg-[var(--orange-fill)] text-[#2b1502]"
            }`}
          >
            {dailyFocusCyclePrompt.isDailyFocus ? "Concluí o foco" : "Concluí"}
          </button>
          <button
            type="button"
            onClick={() => answerDailyFocusCycle(false)}
            aria-label={`Preciso de mais uma sessão de foco ligada a ${dailyFocusCyclePrompt.title}`}
            className="flex min-h-11 items-center justify-center rounded-full bg-[var(--surface-2)] px-3 text-sm font-extrabold text-[var(--text)] ring-1 ring-[var(--border)]"
          >
            Mais uma sessão
          </button>
        </div>
      </div>
    )}

    {/* aviso da simulação: virada de dia/semana, conquista de cartão */}
    {simNotice && (
      <div
        role="status"
        aria-live="polite"
        className="anim-rise fixed bottom-44 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2 items-start gap-2.5 rounded-3xl bg-[var(--surface-2)] px-4 py-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] ring-1 ring-[var(--border)]"
      >
        <Sparkles size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
        <p className="min-w-0 flex-1 text-sm leading-snug">{simNotice}</p>
        <button
          type="button"
          aria-label="Fechar aviso"
          onClick={() => setSimNotice(null)}
          className="shrink-0 rounded-full p-1 text-[var(--dim)]"
        >
          <X size={16} aria-hidden />
        </button>
      </div>
    )}

    {/* pop-up do baú aberto (Simples): aparece só na hora de
        abrir, some sozinho ou ao tocar para fechar e não volta
        ao atualizar — nada dele fica fixo na tela nem salvo */}
    {chestPopup && (
      <div
        className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 sm:items-center sm:pb-36"
        role="dialog"
        aria-modal="true"
        aria-label={`Baú aberto: ${chestPopup}`}
        onClick={dismissChestPopup}
      >
        <div
          className="anim-rise relative max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-6 pb-safe-offset-36 pt-8 text-center sm:rounded-3xl sm:pb-8"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Fechar aviso do baú"
            onClick={dismissChestPopup}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)]"
          >
            <X size={20} aria-hidden />
          </button>
          <div className="anim-pop mx-auto flex items-center justify-center">
            <ChestIcon open size={84} />
          </div>
          <p
            className="mt-3 text-3xl font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Baú aberto!
          </p>
          <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
            {chestPopup}
          </p>
          <button
            type="button"
            autoFocus
            onClick={dismissChestPopup}
            aria-label="Entendi, fechar o aviso do baú"
            className="mt-6 w-full rounded-full bg-[var(--gold-fill)] px-4 py-4 text-lg font-extrabold text-[#2b1f02] shadow-[0_10px_28px_rgba(255,194,28,0.35)]"
          >
            Entendi
          </button>
        </div>
      </div>
    )}

    {/* desfazer exclusão ou virada de dia: retrato anterior por
        alguns segundos, sem precisar de confirmação antes */}
    {undoToast && (
      <div
        role="status"
        aria-live="polite"
        className={`anim-rise fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[var(--surface-2)] py-1.5 pl-5 pr-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.5)] ring-1 ring-[var(--border)] ${simNotice ? "bottom-64" : "bottom-44"}`}
      >
        <p className="whitespace-nowrap text-sm font-medium">{undoToast.label}</p>
        <button
          type="button"
          aria-label={`Desfazer: ${undoToast.label} Voltar ao estado anterior.`}
          onClick={() => {
            stateRef.current = undoToast.snapshot;
            setState(undoToast.snapshot);
            setUndoToast(null);
            setSimNotice(null);
            if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
          }}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 text-sm font-extrabold text-[var(--accent)]"
        >
          <RotateCcw size={16} aria-hidden /> Desfazer
        </button>
      </div>
    )}

    {/* busca rápida: qualquer coisa do app, direto ao lugar */}
    {searchOpen && (
      <AreaSobDemanda rotulo="Busca rápida">
      <QuickSearch
        state={state}
        onClose={() => setSearchOpen(false)}
        onGo={(target) => {
          setSearchOpen(false);
          if (target.kind === "tab") {
            if (target.tool) openTool(target.tool, tab);
            else setTab(target.tab);
            if (target.boardId) setToolBoardId(target.boardId);
            if (target.juntosPart) setJuntosPart(target.juntosPart);
            if (target.comunidadesPart) setComunidadesPart(target.comunidadesPart);
          } else if (target.kind === "area") {
            if (target.area === "ranking") openRanking();
            else if (target.area === "flames") openChamas();
            else if (target.area === "calendar") openCalendar();
            else if (target.area === "evolution") setEvolutionOpen(true);
            else if (target.area === "habits") openHabits();
            else if (target.area === "goals") openGoals();
            else if (target.area === "badges") setBadgesOpen(true);
            else if (target.area === "profile") setPublicProfileOpen(true);
            else if (target.area === "private") openPrivateMessages();
            else if (target.area === "inbox") setInboxOpen(true);
            else if (target.area === "assistant") openAssistant();
            else if (target.area === "afiliados") goAfiliados();
            else if (target.area === "eu-perfil") goEuPerfil();
            else if (target.area === "eu-geral") goEuGeral();
            else if (target.area === "ajuda-seguranca") openAjuda();
            else if (target.area === "settings") openSettings();
          } else if (target.kind === "topic") {
            setCommunityNav({
              communityId: target.communityId,
              topicId: target.topicId,
              nonce: Date.now(),
            });
            goComunidades("forum");
          } else if (target.kind === "person") {
            setProfileId(target.friendId);
          }
        }}
      />
      </AreaSobDemanda>
    )}

    {/* ganho de pontos: aparece em qualquer aba, some sozinho */}
    {gainToast && !celebrating && !simpleMode && (
      <div
        role="status"
        aria-live="polite"
        className="anim-pop fixed bottom-44 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-[var(--green-soft)] py-2 pl-2.5 pr-5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
      >
        <PlantIcon level={levelInfo(state.points).index} size={gainToast.leveledTo ? 44 : 32} />
        <p className="whitespace-nowrap text-base leading-tight">
          <span className="font-extrabold text-[var(--green)]">+{gainToast.amount} pontos</span>
          {gainToast.leveledTo && (
            <span className="block font-bold">Sua planta virou {gainToast.leveledTo}!</span>
          )}
        </p>
      </div>
    )}

    {/* manhã seguinte à falha: a pergunta do congelamento.
        Nada foi gasto sozinho — a pessoa decide aqui, vendo
        quantos congelamentos restam, antes de seguir o dia.
        Sem botão de fechar: a resposta é uma das duas, para a
        corrente nunca ficar em suspenso sem decisão. */}
    {state.streakFreezePending && (
      <div
        className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 sm:items-center sm:pb-36"
        role="dialog"
        aria-modal="true"
        aria-label={`Você falhou ontem. Quer usar um congelamento para manter sua corrente de ${state.streakFreezePending.streakAtRisk} dias seguidos? Você tem ${streakFreezesLeft(state)} ${streakFreezesLeft(state) === 1 ? "congelamento" : "congelamentos"} (${freezesBreakdownLabel(state)}).`}
      >
        <div className="anim-rise relative max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-6 pb-safe-offset-36 pt-8 text-center sm:rounded-3xl sm:pb-8">
          <div className="anim-pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--cyan-soft)]">
            <Snowflake size={40} className="text-[var(--cyan)]" aria-hidden />
          </div>
          <p
            className="mt-4 text-3xl font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Você falhou ontem
          </p>
          <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
            O combinado de ontem não fechou. Quer usar um congelamento para
            manter sua corrente de{" "}
            <strong className="text-[var(--text)]">
              {state.streakFreezePending.streakAtRisk}{" "}
              {state.streakFreezePending.streakAtRisk === 1
                ? "dia seguido"
                : "dias seguidos"}
            </strong>
            ?
          </p>
          <p className="anim-pop mx-auto mt-4 flex max-w-[320px] items-center justify-center gap-2 rounded-full bg-[var(--cyan-soft)] px-4 py-2.5 text-base font-extrabold text-[var(--cyan)]">
            <Snowflake size={18} aria-hidden />
            Você tem {streakFreezesLeft(state)}{" "}
            {streakFreezesLeft(state) === 1
              ? "congelamento"
              : "congelamentos"}
          </p>
          <p className="mt-1.5 text-sm text-[var(--dim)]">
            {freezesBreakdownLabel(state)}
          </p>
          <div className="mt-6 space-y-3">
            {streakFreezesLeft(state) > 0 && (
              <button
                type="button"
                autoFocus
                onClick={() => decideStreakFreeze(true)}
                aria-label={`Usar 1 congelamento e manter a corrente de ${state.streakFreezePending.streakAtRisk} dias seguidos. Depois ${streakFreezesLeft(state) - 1 === 1 ? "resta 1" : `restam ${streakFreezesLeft(state) - 1}`}.`}
                className="btn-primary w-full rounded-full px-4 py-4 text-lg font-bold"
              >
                <span className="flex items-center justify-center gap-2">
                  <Snowflake size={20} aria-hidden />
                  Usar 1 congelamento
                </span>
                <span className="mt-0.5 block text-sm font-semibold opacity-75">
                  mantém os {state.streakFreezePending.streakAtRisk} dias · depois{" "}
                  {streakFreezesLeft(state) - 1 === 0
                    ? "não resta nenhum"
                    : streakFreezesLeft(state) - 1 === 1
                      ? "resta 1"
                      : `restam ${streakFreezesLeft(state) - 1}`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => decideStreakFreeze(false)}
              aria-label={`Não usar congelamento: a corrente recomeça hoje e você guarda ${streakFreezesLeft(state) === 1 ? "o 1 congelamento" : `os ${streakFreezesLeft(state)} congelamentos`}.${simpleMode ? " Seu progresso continua guardado." : " Planta, pontos e selos ficam."}`}
              className="w-full rounded-full bg-[var(--surface-2)] px-4 py-4 text-lg font-semibold"
            >
              Não usar, recomeçar
              <span className="mt-0.5 block text-sm font-medium text-[var(--dim)]">
                {simpleMode
                  ? "os dias seguidos recomeçam hoje, sem culpa · seu progresso continua guardado"
                  : "a corrente zera hoje, sem culpa · planta, pontos e selos ficam"}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}

    {/* celebração ao fechar o dia */}
    {celebrating && !simpleMode && (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 sm:items-center sm:pb-36" role="dialog" aria-modal="true" aria-label="Check-in feito, chama mantida">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className="absolute top-0 h-3 w-2 rounded-sm"
              style={{ left: c.left, background: c.color, animation: `confetti-fall 2.4s ease-in ${c.delay} both` }}
            />
          ))}
        </div>
        <div className="anim-rise relative max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-6 pb-safe-offset-36 pt-8 text-center sm:rounded-3xl sm:pb-8">
          <div className="anim-pop mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <RhythmFlame level={levelInfo(state.points).index} size={64} pulse />
          </div>
          <p className="mt-4 text-4xl font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
            {state.streak} dias seguidos!
          </p>
          <p className="mt-2 text-base text-[var(--dim)]">
            Check-in feito: combinado cumprido e chama {flameName(levelInfo(state.points).index)} mantida. Amanhã a gente continua, sem pressa e sem culpa.
          </p>
          {closeGain && (
            <div className="anim-pop mx-auto mt-4 flex max-w-[320px] items-center justify-center gap-3 rounded-3xl bg-[var(--green-soft)] px-4 py-3">
              <PlantIcon level={levelInfo(state.points).index} size={46} />
              <p className="text-left text-base leading-snug">
                <span className="font-extrabold text-[var(--green)]">+{closeGain.amount} pontos</span>
                {closeGain.leveledTo ? (
                  <span className="block font-bold">Sua planta virou {closeGain.leveledTo} e sua chama agora é {flameName(levelInfo(state.points).index)}!</span>
                ) : (
                  <span className="block text-[var(--dim)]">
                    {levelInfo(state.points).next
                      ? `Faltam ${levelInfo(state.points).missing} para virar ${levelInfo(state.points).next?.name}.`
                      : "Sua planta virou a Floresta Amazônica."}
                  </span>
                )}
              </p>
            </div>
          )}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => {
                setCelebrating(false);
                goReview();
              }}
              aria-label="Fazer a revisão do dia no diário (opcional)"
              className="w-full rounded-full bg-[var(--accent)] px-4 py-4 text-lg font-bold text-[var(--on-accent)]"
            >
              <span className="flex items-center justify-center gap-2">
                <Moon size={20} aria-hidden />
                {state.reviews.some((r) => r.date === state.simDate)
                  ? "Revisar o registro de hoje"
                  : "Fazer revisão do dia"}
              </span>
              <span className="mt-0.5 block text-sm font-semibold opacity-75">
                opcional · 2 minutos no diário
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCelebrating(false)}
              className="w-full rounded-full bg-[var(--surface-2)] py-4 text-lg font-semibold"
            >
              Agora não
            </button>
          </div>
        </div>
      </div>
    )}

    {/* notificações: só o aviso (mensagem privada, elogios,
        incentivos e comentários); tocar no aviso de mensagem
        abre a área de mensagens privadas, sem responder aqui */}
    {inboxOpen && (
      <AreaSobDemanda rotulo="Notificações">
      <MessagesInbox
        state={state}
        onClose={() => setInboxOpen(false)}
        onOpenPersonProfile={setProfileId}
        onOpenProfile={() => {
          setInboxOpen(false);
          setPublicProfileOpen(true);
        }}
        onOpenTopic={(communityId, topicId) => {
          setInboxOpen(false);
          setCommunityNav({ communityId, topicId, nonce: Date.now() });
          setTab("comunidades");
        }}
        onGoJuntos={() => {
          setInboxOpen(false);
          goJuntos("vitorias");
        }}
        onOpenPrivate={(personId) => openPrivateMessages(personId)}
        onOpenAssistant={() => {
          setInboxOpen(false);
          openAssistant();
        }}
      />
      </AreaSobDemanda>
    )}

    {/* área de mensagens privadas: tela cheia, só privadas —
        pessoas à esquerda, conversa ao lado */}
    {privateOpen && (
      <AreaSobDemanda rotulo="Mensagens">
      <PrivateMessagesArea
        state={state}
        initialPersonId={privatePersonId}
        onClose={() => setPrivateOpen(false)}
        onOpenPersonProfile={(id) => {
          setPrivateOpen(false);
          setProfileId(id);
        }}
        onSendPrivate={sendPrivateMessage}
        onMarkPrivateRead={markPrivateRead}
        onDeleteConversation={deletePrivateConversation}
        typingPersonId={typingPersonId}
        onSelectPerson={setPrivatePersonId}
      />
      </AreaSobDemanda>
    )}

    {/* personalização: área própria, aberta pela busca, pela
        voz e pelos atalhos; no Eu ela é a terceira aba */}
    {settingsOpen && (
      <div
        className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
        role="dialog"
        aria-modal="true"
        aria-label="Personalização"
      >
        <div className="mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36">
          <AreaSobDemanda rotulo="Personalização">
          <Personalizacao
            dialogo
            state={state}
            setState={commit}
            focusSection={settingsSection}
            backLabel={TAB_LABELS[settingsOrigin]}
            onBack={closeSettings}
            onOpenConectores={() => {
              setSettingsOpen(false);
              goEuGeral();
            }}
            onReplayTutorial={() => {
              setSettingsOpen(false);
              setTutorialOpen(true);
            }}
          />
          </AreaSobDemanda>
        </div>
      </div>
    )}

    {/* ajuda e segurança: área própria, aberta do Eu (aba
        Geral), da busca e da voz — fora da Personalização */}
    {ajudaOpen && (
      <div
        className="pagina-cheia fixed inset-0 z-30 overflow-y-auto bg-[var(--bg)]"
        role="dialog"
        aria-modal="true"
        aria-label="Ajuda e segurança"
      >
        <div className="mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36">
          <AreaSobDemanda rotulo="Ajuda e segurança">
          <AjudaSeguranca
            state={state}
            setState={commit}
            backLabel={TAB_LABELS[ajudaOrigin]}
            onBack={() => setAjudaOpen(false)}
          />
          </AreaSobDemanda>
        </div>
      </div>
    )}

    {/* perfil público, aberto pela opção Ver meu perfil público dentro do Eu */}
    {publicProfileOpen && (
      <AreaSobDemanda rotulo="Meu perfil público">
      <MyPublicProfile
        state={state}
        onClose={() => setPublicProfileOpen(false)}
        onOpenProfile={setProfileId}
      />
      </AreaSobDemanda>
    )}

    {/* perfil de uma pessoa: tocar nela em qualquer tela abre aqui,
        como um terceiro vê — voltar retorna para onde estava */}
    {profileFriend && (
      <div
        key={profileFriend.id}
        className="pagina-cheia fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)]"
        role="dialog"
        aria-modal="true"
        aria-label={`Perfil de ${profileFriend.name}`}
      >
        <div className="mx-auto w-full max-w-[430px] px-4 pb-safe-offset-36">
          <AreaSobDemanda rotulo="Perfil">
          <PersonProfile
            friend={profileFriend}
            onBack={() => setProfileId(null)}
            onRequestConnection={requestConnection}
            onCancelConnection={cancelConnection}
            onDisconnect={disconnectFriend}
            onToggleClose={toggleClose}
            onCompliment={toggleCompliment}
            state={state}
            onSendPrivate={sendPrivateMessage}
            onOpenPrivateMessages={(id) => openPrivateMessages(id)}
            onWriteTestimonial={writeTestimonial}
            onDeleteTestimonial={deleteTestimonial}
            onOpenProfile={setProfileId}
            blocked={(state.blockedPeople ?? []).includes(profileFriend.id)}
            onToggleBlock={toggleBlockPerson}
            onReportPerson={(reason, detail) =>
              submitSafetyReport("pessoa", profileFriend.id, profileFriend.name, reason, detail)
            }
          />
          </AreaSobDemanda>
        </div>
      </div>
    )}

    {tutorialOpen && (
      <AreaSobDemanda rotulo="Tutorial">
      <TutorialPrimeiroAcesso
        simpleMode={simpleMode}
        onClose={() => {
          setTutorialOpen(false);
          setState((s) => ({ ...s, tutorialSeen: true }));
        }}
      />
      </AreaSobDemanda>
    )}

    {/* Assistente pessoal: conversa de verdade, com os
        botõezinhos de quebra-gelo das três funções na frente
        (cobrar, lançar, resumir) e resposta de um toque */}
    {assistantOpen && (
      <AreaSobDemanda rotulo="Assistente">
      <AssistantChat
        state={state}
        onClose={() => setAssistantOpen(false)}
        onSend={sendAssistantMessage}
        onNewConversation={newAssistantConversation}
        onSelectConversation={selectAssistantConversation}
        onDeleteConversation={deleteAssistantConversation}
        onOpenTarget={openAssistantTarget}
      />
      </AreaSobDemanda>
    )}
    </>
  );
}
