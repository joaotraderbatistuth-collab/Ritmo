/* Lista minimalista — módulo próprio (diretriz de 19/12/2026:
   tudo que nasce, nasce em módulo separado por área, pensando
   no aplicativo real). Aqui moram os botões lado a lado cartão x lista
   e a linha da lista, usados pela Hoje, Hábitos, Tarefas,
   Metas, Quadros, Ferramentas, Comunidades e Marketplace — um desenho só,
   sem cada área reinventar o seu. A preferência de cada área
   mora em settings.areaViews (e, nos blocos da Hoje,
   settings.homeHabitsView/homeTasksView); no aplicativo real
   isso é user_settings sincronizado pelo servidor, sem
   endpoint próprio: o ponto de conexão é o de preferências
   do usuário, já mapeado em areas/modelo-dados.ts e
   areas/conexoes.ts. O botãozinho existe nos dois modos,
   também no grátis (decisão de 19/12/2026); este módulo não
   conhece o modo. A lista simples é o padrão de todas as
   áreas (decisão de 19/12/2026, à noite): sem escolha salva
   nasce simples e a pessoa depois escolhe — a leitura do
   padrão mora em areas/estado.ts (areaViewMode) e nos blocos
   da Hoje; o Saiba mais geral e o de cada área explicam isso. Onde ele mora é regra fixa (19/12/2026,
   pedido do Maurício em Hábitos e valendo para todas as
   áreas): sempre logo acima da lista/bloco que muda, perto
   de onde ela começa, para a pessoa tocar e ver a troca
   acontecendo — nunca no topo da área, longe do conteúdo,
   com explicação, busca ou formulário no meio. E tocar nele
   nunca rola a tela (decisão de 19/12/2026, pedido do
   Maurício em Hábitos, valendo para todos os botãozinhos):
   o botão fica onde está e só o modo alterna — a posição
   da rolagem é guardada no toque e reposta depois da troca,
   porque a lista encolhe ou cresce e, sem isso, o navegador
   joga a tela para o topo e a pessoa perde onde estava. */
import type { ReactNode } from "react";
import { toggleKeepingElementInPlace } from "./rolagem";
import {
Check,
ChevronRight,
LayoutGrid,
List
} from "lucide-react";

/* Alternar sem rolar a tela usa o mecanismo único de
   areas/rolagem.ts (auditoria de 20/12/2026): o botão clicado
   é a âncora e continua no mesmo lugar depois da troca.
   O nome antigo fica reexportado para quem já importava daqui. */
export const toggleKeepingButtonInPlace = toggleKeepingElementInPlace;

/* Troca de visualização em botões lado a lado (padrão do
   Maurício, 19/12/2026): os dois modos ficam visíveis —
   cartão e lista — para a pessoa ver que existem e clicar
   no que quiser; o selecionado fica com cor diferente.
   Vale para todos os lugares com troca de dois modos;
   Ferramentas tem os três lado a lado (seletor próprio lá).
   Nos dois modos do aplicativo, também no grátis — quem
   chama decide onde ele mora. Alvo de toque de 44px. */
export function ViewModeToggle({
  listMode,
  onToggle,
  label,
  detail,
  className = "",
  tone = "green",
}: {
  listMode: boolean;
  onToggle: () => void;
  /* nome da lista, ex.: "Hábitos de hoje" */
  label: string;
  /* o que a lista mostra, ex.: "só o check, o iconezinho, o
     nome e os tracinhos, sem outros detalhes" */
  detail: string;
  className?: string;
  /* cor do modo selecionado segue a cor da área (pedido do
     Maurício em 20/12/2026): verde no geral, laranja nas
     Tarefas, igual ao card e ao check de tarefa */
  tone?: "green" | "orange";
}) {
  const options = [
    {
      list: false,
      icon: LayoutGrid,
      aria: `Ver ${label} em modo cartão, com os detalhes`,
    },
    {
      list: true,
      icon: List,
      aria: `Ver ${label} em lista minimalista: ${detail}`,
    },
  ] as const;
  return (
    <div
      role="group"
      aria-label={`Forma de ver ${label}: modo cartão ou lista minimalista`}
      className={`flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface)] p-1 ${className}`}
    >
      {options.map((option) => {
        const OptionIcon = option.icon;
        const active = listMode === option.list;
        return (
          <button
            key={String(option.list)}
            type="button"
            aria-pressed={active}
            aria-label={option.aria}
            onClick={(event) => {
              if (active) return;
              toggleKeepingButtonInPlace(event.currentTarget, onToggle);
            }}
            className={`flex h-11 w-11 items-center justify-center rounded-full ${
              active
                ? tone === "orange"
                  ? "bg-[var(--orange-soft)] text-[var(--orange)] ring-1 ring-[var(--orange)]/50"
                  : "bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/50"
                : "text-[var(--dim)]"
            }`}
          >
            <OptionIcon size={18} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

/* Linha da lista minimalista, o mesmo desenho em todo o
   aplicativo (decisões de 19 e 20/12/2026): iconezinho do
   item, nome e, embaixo do nome, os tracinhos quando há
   regularidade — e o check menor sempre à direita, verde
   para hábito e laranja para tarefa. Bem simples, sem
   outros detalhes. Item que leva a uma página (sem check)
   ganha a setinha à direita */
export function MinimalRow({
  name,
  icon,
  checked,
  checkTone = "green",
  onClick,
  ariaLabel,
  below,
  chevron = false,
  actions,
  checkOnly = false,
  muted = false,
  dragKey,
  iconColor,
  nameColor,
  id,
  highlighted = false,
}: {
  name: string;
  /* iconezinho do item, à esquerda do nome; o check fica à direita */
  icon?: ReactNode;
  /* null/undefined = item sem caixa de marcar */
  checked?: boolean | null;
  /* cor do check: hábito verde, tarefa laranja (20/12/2026) */
  checkTone?: "green" | "orange";
  onClick: (event: import("react").MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  /* embaixo do nome: os tracinhos de regularidade */
  below?: ReactNode;
  chevron?: boolean;
  /* ações discretas ao lado da linha (editar/excluir nas áreas
     de cadastro), fora do botão de marcar */
  actions?: ReactNode;
  /* só a bolinha marca o check (pedido do Maurício em
     20/12/2026, nos Quadros): tocar no nome ou no iconezinho
     não marca nada, a bolinha fica sozinha à direita, bem
     separada, e as ações (voltar/avançar de etapa) descem
     para embaixo do nome, longe dela, para não bater no
     check sem querer ao mover o cartão */
  checkOnly?: boolean;
  /* tarefa concluída: tudo cinza, sem a cor dela, riscado por
     cima de tudo (decisão de 19/12/2026) */
  muted?: boolean;
  /* chave da linha quando ela pode ser arrastada para outra
     posição (Organizar das Ferramentas, na lista e no bloco) */
  dragKey?: string;
  /* cor original do iconezinho, quando o item tem cor própria
     (Ferramentas: as mesmas cores do modo completo, decisão
     de 19/12/2026 — nada de tudo verde no simplificado) */
  iconColor?: string;
  /* cor do nome, quando a área pede (Ferramentas: branco) */
  nameColor?: string;
  /* âncora da linha, para um atalho de outra parte da área
     rolar até ela */
  id?: string;
  /* destaque passageiro ao chegar pelo atalho, para o olho
     achar a linha certa na lista */
  highlighted?: boolean;
}) {
  const checkable = checked !== null && checked !== undefined;
  const iconEl = icon && (
    <span
      aria-hidden
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${muted ? "bg-[var(--surface-2)] text-[var(--dim)] grayscale" : checked ? (checkTone === "orange" ? "bg-[var(--orange-fill)] text-[#2b1602]" : "bg-[var(--green-fill)] text-[#10240f]") : iconColor ? "bg-[var(--surface-2)]" : "bg-[var(--accent-soft)] text-[var(--accent)]"}`}
      style={!muted && !checked && iconColor ? { color: iconColor } : undefined}
    >
      {icon}
    </span>
  );
  const nameEl = (
    <span className="min-w-0 flex-1">
      <span
        className={`block text-base font-medium leading-snug ${muted ? "text-[var(--dim)] line-through" : checked ? "line-through opacity-60" : ""}`}
        style={!muted && !checked && nameColor ? { color: nameColor } : undefined}
      >
        {name}
      </span>
      {below}
    </span>
  );
  const checkBall = (big: boolean) => (
    <span
      aria-hidden
      className={`flex ${big ? "h-8 w-8" : "h-7 w-7"} shrink-0 items-center justify-center rounded-full border-2 ${checked ? (checkTone === "orange" ? "border-[var(--orange-fill)] bg-[var(--orange-fill)] text-[#2b1602] shadow-[0_6px_18px_rgba(255,160,46,0.30)]" : "border-[var(--green-fill)] bg-[var(--green-fill)] text-[#10240f] shadow-[0_6px_18px_rgba(47,224,140,0.30)]") : checkTone === "orange" ? "border-[var(--orange-fill)]/70 text-transparent" : "border-[var(--dim)]/50 text-transparent"}`}
    >
      <Check size={16} strokeWidth={3.2} />
    </span>
  );
  const rowClass = `scroll-mt-4 border-b border-[var(--border)]/60 last:border-b-0 ${highlighted ? "rounded-2xl bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]" : ""}`;
  /* só a bolinha marca: nome e iconezinho são texto parado,
     sem botão; a bolinha é o único botão de marcar, sozinha
     no canto direito com respiro grande do nome, e as ações
     ficam embaixo do nome, do outro lado e em outra linha —
     longe o bastante para não bater nela ao mover */
  if (checkOnly && checkable) {
    return (
      <li id={id} data-drag-key={dragKey} className={rowClass}>
        <div className={`flex min-h-11 items-center gap-3 pt-2.5 ${actions ? "" : "pb-2.5"}`}>
          {iconEl}
          {nameEl}
          <button
            type="button"
            aria-pressed={checked}
            aria-label={ariaLabel}
            onClick={onClick}
            className="ml-6 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          >
            {checkBall(true)}
          </button>
        </div>
        {actions && <div className="pb-2.5 pl-11 pt-1">{actions}</div>}
      </li>
    );
  }
  return (
    <li id={id} data-drag-key={dragKey} className={`flex items-center ${rowClass}`}>
      <button
        type="button"
        aria-pressed={checkable ? checked : undefined}
        aria-label={ariaLabel}
        onClick={onClick}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 py-2.5 text-left"
      >
        {iconEl}
        {nameEl}
        {checkable && checkBall(false)}
        {chevron && (
          <ChevronRight size={18} className="shrink-0 text-[var(--dim)]" aria-hidden />
        )}
      </button>
      {actions}
    </li>
  );
}
