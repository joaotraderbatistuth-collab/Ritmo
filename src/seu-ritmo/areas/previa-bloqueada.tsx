/* Prévia interativa de área bloqueada (20/12/2026, pedido do
   Maurício): no Modo Simples, tocar numa opção bloqueada NÃO
   entra na área nem libera o uso — abre esta prévia por cima,
   com um ato prático da área feito ali mesmo (criar a tarefa
   no quadro, marcar o hábito no painel, anunciar no
   Marketplace...), exemplos simulados criados para a prévia
   (nada grava no estado da pessoa) e abinha de explicação com
   a base da área, o que dá para fazer e as possibilidades.
   Fechar volta para onde a pessoa estava, sem rolar ao topo
   (a tela de trás não sai do lugar). O botão Conhecer o
   Completo é a saída para a versão paga (nesta simulação,
   prévia sem cobrança pelo App). Sua Vida em Semanas é o caso
   especial: libera ao ser escolhida num baú do gratuito, e
   a prévia diz isso; o Foco do dia é o outro caso de baú
   (decisão do Maurício em 20/12/2026, à noite: em cada baú
   a pessoa escolhe entre os módulos que faltam).
   Quem abre: qualquer bloqueado chama
   abrirPreviaBloqueada(id); o App monta o
   PreviaBloqueadaHost uma vez. No aplicativo real, esta peça
   vira a tela de venda/demonstração de cada módulo pago, com
   os mesmos exemplos simulados e sem endpoint próprio. */
import { Activity, Award, Bot, CalendarDays, Check, Coins, Crosshair, Gamepad2, Grid2x2, LayoutGrid, Lock, Medal, Moon, Play, Plus, Sparkles, Sprout, Store, Tag, Target, Timer, Trophy, UserPlus, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { POR_QUE_FAZER, PorQueFazer, type PorQueFazerKey } from "./por-que-fazer";
import {
  captureScroll,
  restoreScroll,
  type CapturedScroll,
} from "./rolagem";

export type PreviaBloqueadaId =
  | "painel"
  | "ranking"
  | "marketplace"
  | "afiliados"
  | "desafios"
  | "vida"
  | "jogos"
  | "quadros"
  | "foco-do-dia"
  | "atividades"
  | "revisao"
  | "foco-rapido"
  | "assistente"
  | "conquistas"
  | "etiquetas"
  | "paineis-inicial"
  | "opcoes-mais"
  | "constancia"
  | "retrospectiva"
  | "evolucao"
  | "selos";

export const PREVIA_BLOQUEADA_EVENT = "seu-ritmo:previa-bloqueada";

export function abrirPreviaBloqueada(id: PreviaBloqueadaId) {
  window.dispatchEvent(
    new CustomEvent(PREVIA_BLOQUEADA_EVENT, { detail: { id } }),
  );
}

/* nome da área bloqueada -> prévia (AreaPagaBloqueada e busca
   chamam por nome; sem mapa, cai na prévia mais próxima) */
const PREVIA_POR_NOME: Record<string, PreviaBloqueadaId> = {
  "Painel interativo": "painel",
  Ranking: "ranking",
  Marketplace: "marketplace",
  "Programa de afiliados": "afiliados",
  Afiliados: "afiliados",
  Desafios: "desafios",
  "Sua Vida em Semanas": "vida",
  Jogos: "jogos",
  Quadros: "quadros",
  "Foco do dia": "foco-do-dia",
  Atividades: "atividades",
  "Revisão do dia": "revisao",
  "Foco rápido": "foco-rapido",
  "Assistente pessoal": "assistente",
  Conquistas: "conquistas",
  Etiquetas: "etiquetas",
  "Painéis da tela inicial": "paineis-inicial",
  "Opções do botão +": "opcoes-mais",
  "Minha constância": "constancia",
  "Retrospectiva do mês": "retrospectiva",
  "Evolução e missões": "evolucao",
  Selos: "selos",
};

export function previaPorNome(name: string): PreviaBloqueadaId {
  return PREVIA_POR_NOME[name] ?? "painel";
}

type PreviaInfo = {
  title: string;
  icon: LucideIcon;
  color: string;
  /* a base da área, em uma frase simples */
  base: string;
  /* o que dá para fazer nela */
  fazer: string[];
  /* possibilidades que ela abre */
  possibilidades: string[];
  /* convite do ato prático da prévia */
  convite: string;
  demo: () => ReactNode;
};

/* ---------- peças da demonstração (print vivo da área) ---------- */

import { DemoPainel, DemoRanking, DemoMarketplace, DemoAfiliados, DemoDesafios, DemoVida, DemoJogos, DemoQuadros, DemoFocoDoDia, DemoFocoRapido, DemoAtividades, DemoRevisao, DemoAssistente, DemoConquistas, DemoEtiquetas, DemoPaineisInicial, DemoOpcoesMais, DemoConstancia, DemoRetrospectiva, DemoEvolucao, DemoSelos } from "./previa-demos";
const PREVIEWS: Record<PreviaBloqueadaId, PreviaInfo> = {
  painel: {
    title: "Painel interativo",
    icon: LayoutGrid,
    color: "var(--green)",
    base: "A Hoje em painéis: o importante fixado no início e sempre aberto, o resto minimizado embaixo, cada um abrindo o detalhe completo ao tocar.",
    fazer: ["Marcar hábitos direto no painel", "Ver tarefas, metas, finanças e atividades num lugar só", "Minimizar, expandir e reordenar os painéis"],
    possibilidades: ["Abrir o aplicativo e enxergar o dia inteiro em segundos", "Escolher qual painel fica fixado no início"],
    convite: "Marque os hábitos aqui na prévia e veja o percentual da semana subir:",
    demo: () => <DemoPainel />,
  },
  ranking: {
    title: "Ranking",
    icon: Trophy,
    color: "var(--gold)",
    base: "A competição saudável da turma: liga e divisão da temporada, pontos da semana e do mês, e o passe com bônus para resgatar.",
    fazer: ["Acompanhar sua posição na liga", "Incentivar quem está na frente (e pontuar junto)", "Resgatar bônus do passe do mês"],
    possibilidades: ["Desativar a competição quando quiser — ela é escolha, não obrigação"],
    convite: "Troque o período e incentive a Marina aqui na prévia:",
    demo: () => <DemoRanking />,
  },
  marketplace: {
    title: "Marketplace",
    icon: Store,
    color: "var(--gold)",
    base: "A feira da Praça: serviços, produtos e trocas entre as pessoas da comunidade, com empresas parceiras e ofertas.",
    fazer: ["Anunciar o que você oferece", "Comprar e contratar de gente da turma", "Conversar direto com quem anunciou"],
    possibilidades: ["Transformar um talento ou um item parado em renda", "Achar ajuda perto de você, com reputação visível"],
    convite: "Crie um anúncio aqui na prévia e veja ele entrar na lista:",
    demo: () => <DemoMarketplace />,
  },
  afiliados: {
    title: "Programa de afiliados",
    icon: UserPlus,
    color: "var(--gold)",
    base: "Indicar o Seu Ritmo e ganhar comissão em três níveis: 40% de quem você indica, 10% do nível seguinte e 5% do terceiro.",
    fazer: ["Compartilhar seu código de indicação", "Acompanhar quem entrou e quanto rendeu", "Ver a rede crescer nível a nível"],
    possibilidades: ["Renda recorrente indicando quem você já conhece"],
    convite: "Arraste quantas pessoas entrariam pelo seu código:",
    demo: () => <DemoAfiliados />,
  },
  desafios: {
    title: "Desafios",
    icon: Target,
    color: "var(--gold)",
    base: "Metas com a turma e prazo para cumprir: cada dia marcado anda o desafio, e completar rende bônus de pontos.",
    fazer: ["Entrar num desafio da turma", "Criar o seu, com meta e prazo do seu jeito", "Marcar os dias e resgatar o bônus"],
    possibilidades: ["Constância com companhia: ninguém quer ser o que faltou"],
    convite: "Marque os dias do desafio aqui na prévia até completar:",
    demo: () => <DemoDesafios />,
  },
  vida: {
    title: "Sua Vida em Semanas",
    icon: Grid2x2,
    color: "var(--cyan)",
    base: "Sua vida inteira desenhada em quadradinhos até os 100 anos, nas cores de cada época: dias vividos e dias pela frente, de ponta a ponta.",
    fazer: ["Colocar sua data de nascimento e ver o quadro preencher", "Acompanhar a semana atual pulsando", "Refletir com a respiração guiada depois do quadro"],
    possibilidades: ["No Simples, ela libera quando você escolher ela num baú do gratuito, embaixo na Hoje — ou abre já no Completo"],
    convite: "Arraste a idade e veja a vida em quadradinhos mudar:",
    demo: () => <DemoVida />,
  },
  jogos: {
    title: "Jogos",
    icon: Gamepad2,
    color: "var(--purple)",
    base: "Aprender brincando com a turma: duelo de quiz por tema contra um amigo e Verdadeiro ou Mito de saúde, treino e hábitos.",
    fazer: ["Desafiar um amigo no quiz", "Responder cartas de Verdadeiro ou Mito", "Ganhar pontos jogando dois minutinhos"],
    possibilidades: ["Um respiro leve no dia que ainda ensina"],
    convite: "Responda a carta aqui na prévia:",
    demo: () => <DemoJogos />,
  },
  quadros: {
    title: "Quadros",
    icon: LayoutGrid,
    color: "var(--orange)",
    base: "Suas tarefas em cartões por etapa — a fazer, fazendo, feito — para enxergar o andamento de um projeto de uma vez.",
    fazer: ["Criar cartões e andar pelas etapas", "Organizar por quadro, etiqueta e prazo", "Ligar a tarefa ao Foco do dia"],
    possibilidades: ["Um quadro para a casa, um para o trabalho, um para o projeto pessoal"],
    convite: "Crie uma tarefa aqui na prévia e toque nos cartões para avançar:",
    demo: () => <DemoQuadros />,
  },
  "foco-do-dia": {
    title: "Foco do dia",
    icon: Crosshair,
    color: "var(--gold)",
    base: "A uma coisa que hoje precisa mesmo sair, logo de primeira no card inicial da Hoje, ligada a uma tarefa ou hábito que já existe — nada de lista nova.",
    fazer: ["Escolher a uma coisa importante do dia", "Marcar o check na linha da Hoje, sincronizado com o item ligado", "Selecionar pelo card da tarefa ou do hábito"],
    possibilidades: ["Não é obrigatório todo dia: é para o dia em que uma coisa precisa mesmo sair", "No Simples, ele libera quando você escolher ele num baú do gratuito, embaixo na Hoje — ou abre já no Completo"],
    convite: "Escolha a uma coisa de hoje aqui na prévia e marque o check:",
    demo: () => <DemoFocoDoDia />,
  },
  atividades: {
    title: "Atividades",
    icon: Activity,
    color: "var(--orange)",
    base: "Corridas, treinos e o que você fez no dia, manual ou vindo do Strava: um registro só marca o hábito, avança a meta ligada e fecha o cartão do quadro.",
    fazer: ["Registrar corrida, treino ou leitura", "Ver a semana e o mês em distância e tempo", "Compartilhar a conquista nas Vitórias, se quiser"],
    possibilidades: ["No Simples, ela libera quando você escolher ela num baú do gratuito, embaixo na Hoje — ou abre já no Completo"],
    convite: "Registre a corrida aqui na prévia e veja o hábito andar junto:",
    demo: () => <DemoAtividades />,
  },
  revisao: {
    title: "Revisão do dia",
    icon: Moon,
    color: "var(--cyan)",
    base: "Fechar o dia em poucos toques: energia, humor, planejado × feito e o histórico — o mapa de como você estava quando tomou cada decisão.",
    fazer: ["Marcar humor e energia do dia", "Comparar o planejado com o feito", "Ver o gráfico de humor dia a dia"],
    possibilidades: ["No Simples, ela libera quando você escolher ela num baú do gratuito, embaixo na Hoje — ou abre já no Completo"],
    convite: "Marque o humor de hoje aqui na prévia e veja o mapa da semana:",
    demo: () => <DemoRevisao />,
  },
  "foco-rapido": {
    title: "Foco rápido",
    icon: Timer,
    color: "var(--orange)",
    base: "Sessões de concentração no estilo Pomodoro, ligadas à sua tarefa ou hábito, com foco total opcional para silenciar o celular.",
    fazer: ["Escolher os minutos e começar", "Ligar a sessão a uma tarefa", "Acompanhar sessões de hoje e do mês"],
    possibilidades: ["Trabalho profundo em blocos curtos, sem negociar com a distração"],
    convite: "Escolha os minutos e comece a sessão aqui na prévia:",
    demo: () => <DemoFocoRapido />,
  },
  assistente: {
    title: "Assistente pessoal",
    icon: Bot,
    color: "var(--cyan)",
    base: "Um ajudante que cobra, lança e resume por toque ou por voz: gasto vira lançamento, pergunta vira resposta com os seus dados.",
    fazer: ["Lançar gasto falando ou tocando", "Perguntar o que falta hoje", "Pedir o resumo da semana"],
    possibilidades: ["Registrar sem abrir formulário nenhum"],
    convite: "Toque num pedido aqui na prévia e veja a resposta:",
    demo: () => <DemoAssistente />,
  },
  conquistas: {
    title: "Conquistas",
    icon: Award,
    color: "var(--gold)",
    base: "Chama, planta e selos num lugar só: o combinado do dia acende a chama, os pontos fazem a planta crescer e os marcos viram selos.",
    fazer: ["Acompanhar chama e sequência", "Ver a trilha da planta e as missões", "Colecionar selos bronze, prata e ouro"],
    possibilidades: ["Progresso visível que puxa o próximo dia"],
    convite: "Marque os dois hábitos aqui na prévia e acenda a chama:",
    demo: () => <DemoConquistas />,
  },
  etiquetas: {
    title: "Etiquetas",
    icon: Tag,
    color: "var(--blue)",
    base: "Etiquetas suas, com cor e ícone, para organizar hábitos, tarefas, metas, finanças e comunidades do seu jeito.",
    fazer: ["Criar, renomear e colorir etiquetas", "Filtrar listas por etiqueta", "Ordenar e excluir quando não servirem mais"],
    possibilidades: ["Achar tudo de um tema — casa, trabalho, viagem — num toque"],
    convite: "Crie uma etiqueta aqui na prévia, com nome e cor:",
    demo: () => <DemoEtiquetas />,
  },
  "paineis-inicial": {
    title: "Painéis da tela inicial",
    icon: LayoutGrid,
    color: "var(--green)",
    base: "Você manda na Hoje do Completo: qual painel fica fixado no início, quais aparecem minimizados e em que ordem.",
    fazer: ["Fixar o painel mais importante", "Ligar e desligar painéis", "Ordenar e escolher como cada um começa"],
    possibilidades: ["A tela inicial com a sua cara, não a do aplicativo"],
    convite: "Fixe e ligue os painéis aqui na prévia:",
    demo: () => <DemoPaineisInicial />,
  },
  "opcoes-mais": {
    title: "Opções do botão +",
    icon: Plus,
    color: "var(--orange)",
    base: "O botão + do meio do menu só com o que você cria de verdade, na ordem que você usa.",
    fazer: ["Escolher quais opções aparecem", "Ordenar as opções", "Criar qualquer coisa em dois toques"],
    possibilidades: ["Nada de menu cheio de coisa que você nunca toca"],
    convite: "Ligue e desligue as opções aqui na prévia:",
    demo: () => <DemoOpcoesMais />,
  },
  constancia: {
    title: "Minha constância",
    icon: CalendarDays,
    color: "var(--green)",
    base: "O mês de cada hábito, dia a dia, em grade: onde você foi constante e onde a semana escapou, sem julgamento.",
    fazer: ["Ver o mês inteiro de cada hábito", "Comparar semanas boas e ruins", "Achar o padrão dos dias que falham"],
    possibilidades: ["Ajustar o combinado com prova, não com achismo"],
    convite: "Toque nos dias aqui na prévia e veja a constância mudar:",
    demo: () => <DemoConstancia />,
  },
  retrospectiva: {
    title: "Retrospectiva do mês",
    icon: Sparkles,
    color: "var(--purple)",
    base: "O resumo bonito do seu mês: hábitos, tarefas, chama e planta num cartão só, pronto para guardar ou compartilhar.",
    fazer: ["Rever o mês em números que importam", "Comparar com o mês anterior", "Compartilhar o cartão com quem você quiser"],
    possibilidades: ["Fechar o mês enxergando o quanto andou"],
    convite: "Troque o mês e gere o cartão aqui na prévia:",
    demo: () => <DemoRetrospectiva />,
  },
  evolucao: {
    title: "Evolução e missões",
    icon: Sprout,
    color: "var(--green)",
    base: "Sua planta cresce com os pontos do dia a dia — Semente, Broto, Mudinha, até a Floresta Amazônica — com missões e baús pelo caminho.",
    fazer: ["Acompanhar a trilha da planta", "Cumprir missões e abrir baús", "Ver quantos pontos faltam para o próximo estágio"],
    possibilidades: ["Ela nunca encolhe: dia ruim não apaga o que você construiu"],
    convite: "Marque um hábito aqui na prévia e veja a planta crescer:",
    demo: () => <DemoEvolucao />,
  },
  selos: {
    title: "Selos",
    icon: Medal,
    color: "var(--gold)",
    base: "A coleção dos seus marcos: selos de incentivar, fazer, comunidade e reconhecimento, em bronze, prata e ouro.",
    fazer: ["Ver os selos ganhos e os próximos", "Acompanhar quanto falta para cada um", "Mostrar os selos no perfil público"],
    possibilidades: ["Reconhecimento pelo que você faz — e pelo bem que faz aos outros"],
    convite: "Incentive aqui na prévia até desbloquear o selo:",
    demo: () => <DemoSelos />,
  },
};

/* ---------- janela da prévia ---------- */

export function PreviaBloqueadaHost({
  onConhecerCompleto,
}: {
  onConhecerCompleto: (id: PreviaBloqueadaId) => void;
}) {
  const [aberta, setAberta] = useState<PreviaBloqueadaId | null>(null);
  const [nonce, setNonce] = useState(0);
  const [aba, setAba] = useState<"experimentar" | "explicacao">("experimentar");
  const fecharRef = useRef<HTMLButtonElement | null>(null);
  const origemRef = useRef<Element | null>(null);
  const rolagemRef = useRef<CapturedScroll | null>(null);

  useEffect(() => {
    const aoAbrir = (event: Event) => {
      const id = (event as CustomEvent<{ id: PreviaBloqueadaId }>).detail?.id;
      if (!id || !(id in PREVIEWS)) return;
      origemRef.current = document.activeElement;
      rolagemRef.current = captureScroll(document.activeElement);
      setAba("experimentar");
      setNonce((n) => n + 1);
      setAberta(id);
    };
    window.addEventListener(PREVIA_BLOQUEADA_EVENT, aoAbrir);
    return () => window.removeEventListener(PREVIA_BLOQUEADA_EVENT, aoAbrir);
  }, []);

  const fechar = () => {
    setAberta(null);
    /* volta para onde estava: mesma rolagem, foco de volta em
       quem abriu, sem rolar ao topo */
    window.requestAnimationFrame(() => {
      if (rolagemRef.current) restoreScroll(rolagemRef.current);
      const origem = origemRef.current;
      if (origem instanceof HTMLElement) {
        origem.focus({ preventScroll: true });
      }
    });
  };

  useEffect(() => {
    if (!aberta) return;
    fecharRef.current?.focus({ preventScroll: true });
    const aoTeclar = (event: KeyboardEvent) => {
      if (event.key === "Escape") fechar();
    };
    window.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);

  if (!aberta) return null;
  const info = PREVIEWS[aberta];
  const Icon = info.icon;
  /* ferramenta bloqueada também abre com o "por que fazer"
     (20/12/2026, à noite): o mesmo texto da tela dela no
     Completo, para refletir no Simples o que for
     compatível — a pessoa entende o benefício antes de
     experimentar */
  const whyKey: PorQueFazerKey | null =
    aberta === "quadros"
      ? "quadros"
      : aberta === "foco-rapido"
        ? "foco"
        : aberta === "assistente"
          ? "assistente"
          : aberta === "afiliados"
            ? "afiliados"
            : aberta === "foco-do-dia"
              ? "foco-do-dia"
              : aberta === "vida"
              ? "vida"
              : aberta === "atividades"
                ? "atividades"
                : aberta === "revisao"
                  ? "revisao"
                  : null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia de ${info.title}, área bloqueada no Modo Simples`}
    >
      <button
        type="button"
        aria-label="Fechar a prévia e voltar para onde estava"
        onClick={fechar}
        className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-[2px]"
      />
      <div className="anim-rise relative flex max-h-[94dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[28px] bg-[var(--surface)] shadow-2xl ring-1 ring-[var(--border)] sm:rounded-[28px]">
        <div className="flex items-start gap-3 px-5 pb-3 pt-5">
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)]"
            style={{ color: info.color }}
          >
            <Icon size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              className="text-xl font-extrabold leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {info.title}
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-extrabold text-[var(--gold)]">
              <Lock size={12} strokeWidth={3} aria-hidden />
              {aberta === "vida" || aberta === "foco-do-dia" || aberta === "atividades" || aberta === "revisao"
                ? "Bloqueado no Simples · libera ao escolher num baú ou no Completo"
                : "Bloqueado · somente versão paga"}
            </p>
          </div>
          <button
            ref={fecharRef}
            type="button"
            onClick={fechar}
            aria-label="Fechar a prévia e voltar para onde estava"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        {whyKey && (
          <div className="mx-5 mb-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)]/45 px-4 py-3">
            <PorQueFazer text={POR_QUE_FAZER[whyKey]} />
          </div>
        )}

        <div
          className="mx-5 grid grid-cols-2 gap-1 rounded-full bg-[var(--surface-2)] p-1"
          role="group"
          aria-label="Partes da prévia"
        >
          <button
            type="button"
            aria-pressed={aba === "experimentar"}
            onClick={() => setAba("experimentar")}
            className={`rounded-full px-3 py-2.5 text-sm font-extrabold ${aba === "experimentar" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)]"}`}
          >
            Experimentar
          </button>
          <button
            type="button"
            aria-pressed={aba === "explicacao"}
            onClick={() => setAba("explicacao")}
            className={`rounded-full px-3 py-2.5 text-sm font-extrabold ${aba === "explicacao" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)]"}`}
          >
            Explicação
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {aba === "experimentar" ? (
            <div key={`${aberta}-${nonce}`} className="space-y-3">
              <p className="text-base leading-snug text-[var(--dim)]">
                {info.convite}
              </p>
              {info.demo()}
              <p className="text-sm leading-snug text-[var(--dim)]">
                Isto é uma prévia com exemplos simulados: dá para mexer
                aqui dentro, mas nada fica salvo e a área continua
                bloqueada no Simples.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-extrabold">A base dela</h3>
                <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
                  {info.base}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-extrabold">O que dá para fazer</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {info.fazer.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-base leading-snug">
                      <Check
                        size={16}
                        strokeWidth={3}
                        aria-hidden
                        className="mt-1 shrink-0 text-[var(--green)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-extrabold">Possibilidades</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {info.possibilidades.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-base leading-snug">
                      <Sparkles
                        size={16}
                        aria-hidden
                        className="mt-1 shrink-0 text-[var(--gold)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setAba("experimentar")}
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 py-3 text-base font-extrabold text-[var(--accent)]"
              >
                <Play size={16} aria-hidden /> Experimentar na prévia
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--border)]/70 bg-[var(--surface)] px-5 pb-safe pt-3">
          <div className="flex gap-2 pb-3">
            <button
              type="button"
              onClick={fechar}
              className="flex-1 rounded-full bg-[var(--surface-2)] px-4 py-3.5 text-base font-extrabold text-[var(--text)]"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => {
                const id = aberta;
                setAberta(null);
                onConhecerCompleto(id);
              }}
              aria-label={`Conhecer o Completo e abrir ${info.title} no plano pago`}
              className="flex flex-[1.4] items-center justify-center gap-1.5 rounded-full bg-[var(--gold-fill)] px-4 py-3.5 text-base font-extrabold text-[#2b1f02]"
            >
              <Coins size={16} aria-hidden /> Conhecer o Completo
            </button>
          </div>
          <p className="pb-2 text-center text-xs leading-snug text-[var(--dim)]">
            {aberta === "vida" || aberta === "foco-do-dia" || aberta === "atividades" || aberta === "revisao"
              ? "No Simples também libera de graça: em cada baú, embaixo na Hoje, você escolhe entre os módulos que faltam o que faz mais sentido para você."
              : "O Completo é o plano pago. No Simples, a área continua bloqueada."}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
