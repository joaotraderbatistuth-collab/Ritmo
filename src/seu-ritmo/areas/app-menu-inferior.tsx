/* Menu inferior sempre fixo por cima de tudo: duas abas de cada lado, botão de adicionar laranja no centro com submenu das opções escolhidas. Só o menu atual, reto e sofisticado — a opção de voltar ao menu anterior saiu da Personalização em 20/12/2026, à noite. Submódulo extraído de App.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem orquestra continua sendo o Sim no App, que passa estado, refs e callbacks por um objeto de entrada tipado e recebe as ações de volta. */
import { scrollPageToTop } from "./rolagem";
import { QUICK_ADD_OPTIONS, type QuickAddId } from "./atalhos-criacao";
import { carregarComunidades, carregarFerramentas, carregarJuntos, precarregar } from "./carregamento-sob-demanda";
import { PersonalizarButton } from "./compartilhado";
import { useMinimalistLayout } from "./minimalista-contexto";
import type { JuntosPart, Tab, ToolView } from "./navegacao-e-voz";
import { Home, Plus, Trees, Users, Wrench, type LucideIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export interface AppMenuInferiorProps {
  quickAddOpen: boolean;
  setQuickAddOpen: Dispatch<SetStateAction<boolean>>;
  quickAddSelected: QuickAddId[];
  closeAllAreas: () => void;
  quickAddActions: Record<QuickAddId, () => void>;
  tab: Tab;
  setTabNonce: Dispatch<SetStateAction<Record<Tab, number>>>;
  setTab: Dispatch<SetStateAction<Tab>>;
  setToolOrigin: Dispatch<SetStateAction<Tab | null>>;
  setToolView: Dispatch<SetStateAction<ToolView>>;
  setJuntosPart: Dispatch<SetStateAction<JuntosPart>>;
}

export function AppMenuInferior({ quickAddOpen, setQuickAddOpen, quickAddSelected, closeAllAreas, quickAddActions, tab, setTabNonce, setTab, setToolOrigin, setToolView, setJuntosPart }: AppMenuInferiorProps) {
  /* modo minimalista (20/12/2026): mesmas abas, mesma
     ordem e o "+" no mesmo lugar; só o desenho acalma —
     "+" sólido na cor quieta do acento, sem degradê
     laranja nem efeito levantado, e aba ativa em superfície
     neutra com o ícone na cor */
  const minimalistLayout = useMinimalistLayout();
  const plusBackground = minimalistLayout
    ? "var(--accent)"
    : undefined;
  return (
    <>
    {/* navegação inferior SEMPRE fixa e visível: camada mais
        alta do app (z-[80]), por cima de qualquer área ou tela
        — Metas, Hábitos e todas as outras — para a pessoa sair
        de qualquer lugar tocando numa aba. Bolinha laranja de
        adicionar no centro, duas abas de cada lado. As telas
        reservam pb-safe-offset-36 embaixo para nada ficar
        escondido atrás dela. */}
    {quickAddOpen && (
      <button
        type="button"
        aria-label="Fechar o menu de adicionar"
        onClick={() => setQuickAddOpen(false)}
        className="fixed inset-0 z-[75] bg-black/55"
      />
    )}
    <nav aria-label="Abas do aplicativo" className="fixed bottom-0 left-1/2 z-[80] w-full max-w-[430px] -translate-x-1/2 pb-safe">
      {quickAddOpen && (
        <div
          role="group"
          aria-label="Adicionar: o que você quer criar?"
          className={`anim-pop absolute bottom-full left-1/2 mb-3 max-w-[92vw] -translate-x-1/2 rounded-[28px] border border-[var(--gold)]/40 bg-[var(--surface)] p-2.5 shadow-lg ${
            quickAddSelected.length <= 2 ? "w-[220px]" : "w-[320px]"
          }`}
        >
          <p className="px-1 pb-2 pt-1 text-center text-sm font-extrabold">
            O que você quer criar?
          </p>
          <div
            className={`grid gap-2 ${
              quickAddSelected.length <= 2 ? "grid-cols-2" : "grid-cols-3"
            }`}
          >
          {quickAddSelected.map((id) => {
            const option = QUICK_ADD_OPTIONS.find((o) => o.id === id)!;
            const Icon = option.icon;
            return (
              <button
                key={id}
                type="button"
                aria-label={option.aria ?? `Adicionar ${option.label.toLowerCase()}`}
                onClick={() => {
                  setQuickAddOpen(false);
                  closeAllAreas();
                  quickAddActions[id]();
                  scrollPageToTop();
                }}
                className="flex flex-col items-center gap-1.5 rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)] px-2 py-3.5 text-sm font-bold shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]">
                  <Icon size={20} aria-hidden />
                </span>
                {option.label}
              </button>
            );
          })}
          </div>
          <PersonalizarButton
            section="opcoes-mais"
            label="Personalizar opções do +"
            ariaLabel="Personalizar as opções do botão adicionar na Personalização: quais aparecem e a ordem delas"
            className="mt-1 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full text-sm font-bold text-[var(--accent)]"
          />
        </div>
      )}
      {/* menu inferior simétrico: bolinha laranja de "+" no
          centro, assentada dentro da barra e encaixada na
          moldura — só a pontinha dela passa da linha de cima do
          menu, o resto mora dentro; Hoje e Juntos de um lado,
          Praça e Ferramentas do outro (ordem que não muda). O Eu
          não fica aqui embaixo: ele mora na bolinha do topo.
          Menu atual, reto e sofisticado (20/12/2026): barra
          reta em vidro degradê, "+" na mesma linha no meio, sem
          sobressair, mantendo o degradê dele com efeito 3D no
          botãozinho — única opção, sem voltar ao menu
          anterior. As quatro abas têm o mesmo
          tamanho, um pouquinho maior para ocupar o espaço
          vazio, distribuídas por igual nas colunas (sem
          deslocamento lateral); o "+" fica como está, em
          tamanho e posição. */}
      <div className="bottom-menu-layered relative mx-2 mb-2 mt-2">
        <div className="bottom-menu-bar relative z-[1] grid grid-cols-[1fr_1fr_4.75rem_1fr_1fr] items-end rounded-[28px] border border-[var(--border)] px-1 pb-2.5 pt-2.5">
          {(
            [
              { kind: "tab", key: "hoje", label: "Hoje", icon: Home },
              { kind: "tab", key: "juntos", label: "Juntos", icon: Users },
              { kind: "spacer" },
              { kind: "tab", key: "comunidades", label: "Praça", icon: Trees },
              { kind: "tab", key: "ferramentas", label: "Ferramentas", icon: Wrench },
            ] as (
              | { kind: "tab"; key: Tab; label: string; icon: LucideIcon }
              | { kind: "spacer" }
            )[]
          ).map((item) => {
            if (item.kind === "spacer") {
              /* "+" na mesma linha, no meio, sem sobressair:
                 botãozinho com o degradê de sempre e efeito 3D
                 (brilho em cima, sombra embaixo, aperta ao tocar).
                 Alinhado pelo centro com os botões menores das
                 abas (20/12/2026, depois): sobe um pouquinho,
                 sem mudar o tamanho, para não parecer mais para
                 baixo que os demais */
              return (
                <span key="centro" className="flex -translate-y-2.5 items-start justify-center pt-0.5">
                  <button
                    type="button"
                    aria-label={quickAddOpen ? "Fechar o menu de adicionar" : "Adicionar: hábito, tarefa, postagem e mais"}
                    aria-expanded={quickAddOpen}
                    onClick={() => setQuickAddOpen((v) => !v)}
                    className={`bottom-menu-plus flex h-16 w-16 items-center justify-center rounded-full ${minimalistLayout ? "text-[var(--on-accent)]" : "text-[#2b1f02] shadow-[inset_0_2px_0_rgba(255,255,255,0.65),inset_0_-9px_18px_rgba(160,70,0,0.42),0_14px_30px_rgba(255,150,20,0.5),0_4px_0_rgba(120,50,0,0.45)] ring-2 ring-white/40"}`}
                    style={{
                      background:
                        plusBackground ??
                        "radial-gradient(circle at 32% 24%, #ffe89a 0%, #ffc21c 34%, #ff9a1f 68%, #ff7a1a 100%)",
                    }}
                  >
                    <Plus
                      size={32}
                      strokeWidth={3}
                      aria-hidden
                      className={quickAddOpen ? "rotate-45 transition-transform" : "transition-transform"}
                    />
                  </button>
                </span>
              );
            }
            const Icon = item.icon;
            const { key, label } = item;
            return (
              <button
                key={key}
                type="button"
                aria-label={`Aba ${label}`}
                aria-current={tab === key ? "page" : undefined}
                onPointerDown={() => {
                  if (key === "juntos") precarregar(carregarJuntos);
                  if (key === "comunidades") precarregar(carregarComunidades);
                  if (key === "ferramentas") precarregar(carregarFerramentas);
                }}
                onFocus={() => {
                  if (key === "juntos") precarregar(carregarJuntos);
                  if (key === "comunidades") precarregar(carregarComunidades);
                  if (key === "ferramentas") precarregar(carregarFerramentas);
                }}
                onClick={() => {
                  /* sair de qualquer área aberta pelo menu */
                  closeAllAreas();
                  setQuickAddOpen(false);
                  /* tocar na aba já aberta volta ao começo dela */
                  if (key === tab) {
                    setTabNonce((n) => ({ ...n, [key]: n[key] + 1 }));
                  }
                  setTab(key);
                  setToolOrigin(null);
                  if (key === "ferramentas") setToolView("menu");
                  if (key === "juntos") setJuntosPart("vitorias");
                  scrollPageToTop();
                }}
                className="bottom-menu-tab flex min-w-0 flex-col items-center gap-1 px-0.5 py-0.5"
              >
                {/* aba ativa em verde com brilho e pontinho
                    embaixo, as outras em vidro fosco */}
                <span
                  className={`flex h-[46px] w-[46px] items-center justify-center rounded-full border ${
                    tab === key
                        ? minimalistLayout
                          ? "bottom-menu-tab-icon border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "bottom-menu-tab-icon border-[rgba(0,220,130,0.55)] bg-[linear-gradient(150deg,#00e676,#00c9a7)] text-[#032117] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_22px_rgba(0,220,130,0.38)]"
                        : "bottom-menu-tab-icon border-[var(--border)] bg-[var(--surface-2)]/50 text-[var(--dim)] shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_6px_14px_rgba(0,0,0,0.30)]"
                  }`}
                >
                  <Icon size={22} strokeWidth={tab === key ? 2.5 : 2} aria-hidden />
                </span>
                <span
                  className={`whitespace-nowrap text-2xs leading-tight tracking-tight ${
                    tab === key ? "font-extrabold text-[var(--text)]" : "font-medium text-[var(--dim)]"
                  }`}
                >
                  {label}
                </span>
                {(
                  <span
                    aria-hidden
                    className={`h-1 rounded-full transition-all duration-300 ${
                      tab === key
                        ? "w-4 bg-[var(--accent)] shadow-[0_0_10px_rgba(0,220,130,0.8)]"
                        : "w-1 bg-[var(--border)]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
    </>
  );
}
