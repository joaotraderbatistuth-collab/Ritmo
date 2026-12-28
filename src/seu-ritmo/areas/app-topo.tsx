/* Topo do app: alternador Simples/Completo fininho, assistente de voz integrado, bolinha do Eu e faixa de conflito de salvamento entre telas. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { contaReal } from "./conta-real";
import { scrollPageToTop } from "./rolagem";
import { carregarEu, precarregar } from "./carregamento-sob-demanda";
import { Avatar, myInitials, myPhoto } from "./compartilhado";
import type { AppMode, SimState } from "./estado";
import type { Tab } from "./navegacao-e-voz";
import { Bell, Flame, Mic, Search, ShieldCheck } from "lucide-react";
import type { Dispatch, RefObject, SetStateAction } from "react";

export interface AppTopoProps {
  simpleMode: boolean;
  setAppMode: (mode: AppMode) => void;
  state: SimState;
  setVoiceSignal: Dispatch<SetStateAction<number>>;
  voiceCompact: boolean;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  tab: Tab;
  setTabNonce: Dispatch<SetStateAction<Record<Tab, number>>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  setInboxOpen: Dispatch<SetStateAction<boolean>>;
  stateRef: RefObject<SimState>;
  commit: (nextInput: SimState) => void;
  saveFailed: boolean;
  saveConflict: boolean;
  saveRef: RefObject<(data: string) => void>;
  setSaveFailed: Dispatch<SetStateAction<boolean>>;
  droppedPhotos: number;
  setDroppedPhotos: Dispatch<SetStateAction<number>>;
  forceSaveRef: RefObject<boolean>;
}

export function AppTopo({ simpleMode, setAppMode, state, setVoiceSignal, voiceCompact, setSearchOpen, tab, setTabNonce, setTab, setInboxOpen, stateRef, commit, saveFailed, saveConflict, saveRef, setSaveFailed, droppedPhotos, setDroppedPhotos, forceSaveRef }: AppTopoProps) {
  return (
    <>
    {/* topo do app simulado */}
    <header className="sticky top-0 z-20 -mx-4 flex flex-col gap-1 bg-[var(--bg)]/85 px-4 pb-2 pt-1.5 backdrop-blur-md">
      {/* botão em cima de tudo alternando Simples e Completo:
          Simples é o gratuito para começar; Completo libera
          gamificação, competição, Marketplace, afiliados,
          bônus e descontos (prévia nesta simulação). Bem
          fininho (20/12/2026): não rouba espaço do topo,
          sem apertar leitura nem toque */}
      <div className="flex w-full items-center gap-1.5">
      <div
        className="grid min-w-0 flex-1 grid-cols-2 gap-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
        role="group"
        aria-label="Modo de uso: Simples gratuito ou Completo"
      >
        <button
          type="button"
          aria-pressed={simpleMode}
          aria-label="Modo Simples, gratuito: Hoje com Dia de hoje selecionado (chama, hábitos, tarefas, atalhos e seus baús abaixo dos atalhos) e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado, Juntos só Vitórias, Praça só Comunidades, áreas pagas aparecendo bloqueadas, e Ferramentas com Hábitos, Tarefas, Metas e Finanças, mais o que seus baús já desbloquearam — em cada baú você escolhe entre os módulos que faltam, incluindo o Foco do dia"
          onClick={() => setAppMode("simples")}
          className={`flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-extrabold transition-colors ${
            simpleMode
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "text-[var(--dim)]"
          }`}
        >
          Simples
          <span className={`text-2xs font-bold ${simpleMode ? "opacity-75" : "text-[var(--accent)]"}`}>
            grátis
          </span>
        </button>
        <button
          type="button"
          aria-pressed={!simpleMode}
          aria-label={
            contaReal().temCompleto
              ? "Modo Completo ativo: tudo liberado, com Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos"
              : "Modo Completo, o plano pago: libera Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos"
          }
          onClick={() => setAppMode("completo")}
          className={`flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-extrabold transition-colors ${
            !simpleMode
              ? "bg-[var(--gold-fill)] text-[#2b1f02]"
              : "text-[var(--dim)]"
          }`}
        >
          Completo
          <span className={`text-2xs font-bold ${!simpleMode ? "opacity-75" : "text-[var(--gold)]"}`}>
            {contaReal().temCompleto ? (contaReal().situacao === "trial" ? "teste" : "ativo") : "assinar"}
          </span>
        </button>
      </div>
      {/* Aplicativo real (28/12/2026, pedido do João): conta
          administradora ganha a bandeirinha Admin ao lado do
          Simples/Completo; tocar abre o painel administrativo */}
      {contaReal().admin && (
        <a
          href="/admin"
          aria-label="Admin: abrir o painel administrativo"
          className="flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-[var(--gold)]/60 bg-[var(--gold-soft)] px-3 text-sm font-extrabold text-[var(--gold)]"
        >
          <ShieldCheck size={16} strokeWidth={2.5} aria-hidden />
          Admin
        </a>
      )}
      </div>
      <div className="flex w-full items-center gap-2">
      <span className="logo-tile flex h-9 w-9 items-center justify-center rounded-xl">
        <Flame size={20} strokeWidth={2.4} aria-hidden />
      </span>
      <span className="hidden text-xl font-extrabold tracking-tight min-[415px]:inline" style={{ fontFamily: "var(--font-display)" }} aria-label="Seu Ritmo">
        <span className="text-[var(--accent)]">Ritm</span>
        <span className="text-[var(--gold)]">o</span>
      </span>
      {/* Assistente de voz no topo, integrado ao layout:
          mesma família visual do resto da barra — fundo
          verde-escuro suave, borda da casa e microfone no
          círculo verde vivo, sem branco solto; escrito
          "Assistente de voz" continua; ao rolar encolhe
          para só o microfone */}
      <button
        type="button"
        onClick={() => setVoiceSignal((n) => n + 1)}
        aria-label="Assistente de voz: falar um comando para qualquer coisa do app"
        className={`relative ml-auto flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--accent-soft)] text-[var(--text)] shadow-[0_6px_18px_rgba(0,220,130,0.16)] transition-all duration-300 active:scale-95 ${
          voiceCompact ? "w-11 px-0" : "py-1 pl-1.5 pr-3"
        }`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
          <Mic size={16} strokeWidth={2.5} aria-hidden />
        </span>
        {!voiceCompact && (
          <span
            className="flex flex-col items-start leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="whitespace-nowrap text-xs font-extrabold tracking-tight">
              Assistente
            </span>
            <span className="whitespace-nowrap text-2xs font-bold text-[var(--accent)]">
              de voz
            </span>
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-label="Busca rápida: achar tarefa, hábito, meta, comunidade, pessoa ou área e ir direto"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)]"
      >
        <Search size={20} aria-hidden />
      </button>
      {/* bolinha do topo: entra no Eu; o perfil público fica
          numa opção lá dentro do Eu. Círculo e selo "Eu"
          sempre laranja clarinho, puxando para amarelo
          (#ffb02e), em qualquer aba (padrão pedido pelo
          Maurício: melhor que tudo verde; antes o laranja/
          dourado só aparecia já dentro do Eu) */}
      <button
        type="button"
        onClick={() => {
          if (tab === "eu") {
            setTabNonce((n) => ({ ...n, eu: n.eu + 1 }));
          }
          setTab("eu");
          scrollPageToTop();
        }}
        aria-label="Abrir o Eu: seu resumo privado, com a opção de ver meu perfil público"
        onPointerDown={() => precarregar(carregarEu)}
        onFocus={() => precarregar(carregarEu)}
        aria-current={tab === "eu" ? "page" : undefined}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-2 ring-[#ffb02e]"
      >
        <Avatar initials={myInitials(state)} color="#0b6e4f" size={38} photoUrl={myPhoto(state)} />
        {/* nome do destino escrito embaixo da bolinha: quem
            chega sabe que ali é o Eu, sem precisar adivinhar
            pelas iniciais (lupa e sino ficam só no ícone) */}
        <span
          aria-hidden
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#ffb02e] px-1.5 py-px text-2xs font-extrabold leading-tight text-[#2b1700]"
        >
          Eu
        </span>
      </button>
      <button
        type="button"
        onClick={() => {
          setInboxOpen(true);
          const base = stateRef.current;
          commit({
            ...base,
            assistantMessages: base.assistantMessages.map((m) =>
              m.targetProfile || m.targetCommunityId ? { ...m, read: true } : m,
            ),
          });
        }}
        aria-label={`Notificações: avisos de mensagens privadas, elogios, incentivos e comentários que chegaram para você. Tocar num aviso de mensagem abre a área de mensagens privadas.${
          state.assistantMessages.some(
            (m) => (m.targetProfile || m.targetCommunityId) && !m.read,
          ) ||
          state.privateMessages.some((m) => m.from === "them" && !m.read)
            ? ", com mensagens novas"
            : ""
        }`}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--dim)]"
      >
        <Bell size={20} aria-hidden />
        {(state.assistantMessages.some(
          (m) => (m.targetProfile || m.targetCommunityId) && !m.read,
        ) ||
          state.privateMessages.some((m) => m.from === "them" && !m.read)) && (
          <span
            aria-hidden
            className="anim-pop absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold-fill)] px-1 text-xs font-extrabold text-[#2b1f02]"
          >
            {state.assistantMessages.filter(
              (m) => (m.targetProfile || m.targetCommunityId) && !m.read,
            ).length +
              state.privateMessages.filter((m) => m.from === "them" && !m.read)
                .length}
          </span>
        )}
      </button>
      </div>
    </header>

    {saveFailed && !saveConflict && (
      <div role="alert" className="mt-2 rounded-2xl bg-[var(--danger-fill)]/15 px-4 py-3 text-sm font-medium text-[var(--danger)]">
        <p>
          Não consegui salvar agora, mesmo tentando de novo — suas
          marcações estão nesta tela, mas podem não ficar guardadas ao
          fechar.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            aria-label="Tentar salvar de novo agora"
            onClick={() => saveRef.current(JSON.stringify(stateRef.current))}
            className="flex min-h-11 items-center rounded-full bg-[#e8a08a] px-4 py-2 text-sm font-extrabold text-[#3a1d16]"
          >
            Tentar salvar agora
          </button>
          <button
            type="button"
            aria-label="Fechar o aviso de salvamento"
            onClick={() => setSaveFailed(false)}
            className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--text)]"
          >
            Fechar aviso
          </button>
        </div>
      </div>
    )}

    {droppedPhotos > 0 && (
      <div role="alert" className="mt-2 rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-medium text-[var(--gold)]">
        <p>
          {droppedPhotos === 1
            ? "Uma foto muito pesada não coube no salvamento e não ficou guardada"
            : `${droppedPhotos} fotos muito pesadas não couberam no salvamento e não ficaram guardadas`}
          {" "}— todo o resto foi salvo. Para guardar a foto, troque por uma
          versão menor ou apague fotos antigas.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            aria-label="Fechar o aviso das fotos que não couberam"
            onClick={() => setDroppedPhotos(0)}
            className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--text)]"
          >
            Entendi, fechar aviso
          </button>
        </div>
      </div>
    )}

    {saveConflict && (
      <div role="alert" className="mt-2 rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-medium text-[var(--gold)]">
        <p>
          Outra aba ou aparelho salvou depois de você. Para não apagar o
          trabalho de ninguém, pausei o salvamento aqui.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            aria-label="Recarregar e ver o que foi salvo na outra aba ou aparelho"
            onClick={() => window.location.reload()}
            className="flex min-h-11 items-center rounded-full bg-[var(--gold-fill)] px-4 py-2 text-sm font-extrabold text-[#2b1f02]"
          >
            Recarregar e ver o outro
          </button>
          <button
            type="button"
            aria-label="Manter o que está nesta tela e salvar por cima"
            onClick={() => {
              forceSaveRef.current = true;
              saveRef.current(JSON.stringify(stateRef.current));
            }}
            className="flex min-h-11 items-center rounded-full bg-[var(--surface-2)] px-4 py-2 text-sm font-bold text-[var(--text)]"
          >
            Manter o meu
          </button>
        </div>
      </div>
    )}
    </>
  );
}
