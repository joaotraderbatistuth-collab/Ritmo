/* Busca rápida — índice de áreas e itens, direto ao lugar. Conhece o modo Simples/Completo e não oferece o que está escondido. No aplicativo real: busca por módulo no servidor, resultado com destino. */
import {
freezesBreakdownLabel,
streakFreezesLeft
} from "./congelamentos";
import {
formatBrazilianReal
} from "./formatacao";
import {
habitMetaLabel
} from "./habitos-tipos";
import {
marketplaceKindInfo
} from "./marketplace-regras";
import {
reviewDateLabel
} from "./revisao-regras";
import {
topicSubjects
} from "./comunidades-tipos";
import {
freeUnlockOpened,
isSimpleMode,
type SimState
} from "./estado";
import {
cardLabels,
habitLabels
} from "./etiquetas";
import {
Bot,
ChevronRight,
Lock,
Search,
X
} from "lucide-react";
import { TextoBloqueado } from "./compartilhado";
import {
  abrirPreviaBloqueada,
  previaPorNome,
} from "./previa-bloqueada";
import {
type ComunidadesPart,
type JuntosPart,
type Tab,
type ToolView
} from "./navegacao-e-voz";
import {
fatalLabel
} from "./quadros-regras";
import {
useEffect,
useRef,
useState
} from "react";

/* ---------- busca rápida: tudo do app, direto ao lugar ---------- */

export type SearchTarget =
  | { kind: "tab"; tab: Tab; tool?: ToolView; boardId?: string; juntosPart?: JuntosPart; comunidadesPart?: ComunidadesPart }
  | {
      kind: "area";
      area:
        | "ranking"
        | "flames"
        | "calendar"
        | "evolution"
        | "habits"
        | "goals"
        | "badges"
        | "profile"
        | "private"
        | "inbox"
        | "assistant"
        | "afiliados"
        | "eu-perfil"
        | "eu-geral"
        | "ajuda-seguranca"
        | "settings";
    }
  | { kind: "topic"; communityId: string; topicId: string | null }
  | { kind: "person"; friendId: string };

export interface SearchItem {
  id: string;
  label: string;
  hint: string;
  kindLabel: string;
  keywords: string;
  target: SearchTarget;
  /* área paga no Modo Simples: aparece bloqueada, com
     cadeadinho e o escrito, e não é clicável (20/12/2026) */
  blocked?: boolean;
}

/* Lupa no topo: em vez de caçar em qual aba mora cada coisa, a
   pessoa escreve e cai direto no lugar — tarefa abre no quadro
   dela, tópico abre no tópico, hábito abre em Hábitos. Sem termo,
   mostra os atalhos das áreas. */
export function QuickSearch({
  state,
  onClose,
  onGo,
}: {
  state: SimState;
  onClose: () => void;
  onGo: (target: SearchTarget) => void;
}) {
  const simpleMode = isSimpleMode(state);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const areas: SearchItem[] = [
    { id: "a-hoje", label: "Hoje", hint: "hábitos, tarefas e quem já fez", kindLabel: "Área", keywords: "inicio tela inicial dia", target: { kind: "tab", tab: "hoje" } },
    { id: "a-juntos", label: "Juntos · Vitórias", hint: "o Juntos: Vitórias, Desafios e Jogos — conquistas e incentivos", kindLabel: "Área", keywords: "juntos pessoas amigos incentivar parabens feed conquistas desafios jogos quiz", target: { kind: "tab", tab: "juntos", juntosPart: "vitorias" } },
    { id: "a-jogos", label: "Jogos", hint: "no Juntos: duelo de quiz por tema, expira em 24 horas", kindLabel: "Área", keywords: "jogo quiz duelo pergunta tema desafiar pontos juntos", target: { kind: "tab", tab: "juntos", juntosPart: "jogos" } },
    { id: "a-desafios", label: "Desafios", hint: "no Juntos: por tempo e por atividade, com a turma", kindLabel: "Área", keywords: "desafio amigos meta semana bonus juntos relampago corrida foco 21 dias", target: { kind: "tab", tab: "juntos", juntosPart: "desafios" } },
    { id: "a-retrospectiva", label: "Retrospectiva do mês", hint: "resumo bonito do mês, compartilhável, no Eu, aba Geral", kindLabel: "Área", keywords: "retrospectiva mes resumo compartilhar eu geral", target: { kind: "area", area: "eu-geral" } },
    { id: "a-comunidades", label: "Comunidades · Fórum", hint: "fórum de interesses, tópicos e conversa", kindLabel: "Área", keywords: "forum topicos orkut conversa", target: { kind: "tab", tab: "comunidades", comunidadesPart: "forum" } },
    { id: "a-marketplace", label: "Marketplace", hint: "serviços, produtos, outros e empresas parceiras, na Praça", kindLabel: "Área", keywords: "marketplace comprar vender anuncio servico produto item usado outros troca doacao garmin empresa patrocinador oferta", target: { kind: "tab", tab: "comunidades", comunidadesPart: "marketplace" } },
    { id: "a-afiliados", label: "Programa de afiliados", hint: "indique e ganhe em até três níveis, no Eu (Geral) e em Ferramentas", kindLabel: "Área", keywords: "afiliado afiliados indicacao comissao ganhar convite rede", target: { kind: "area", area: "afiliados" } },
    { id: "a-ferramentas", label: "Ferramentas", hint: "todas as ferramentas", kindLabel: "Área", keywords: "grade icones", target: { kind: "tab", tab: "ferramentas", tool: "menu" } },
    { id: "a-eu", label: "Eu", hint: "Perfil, Geral, Conquistas e Personalização", kindLabel: "Área", keywords: "perfil geral conquistas personalizacao resumo ajustes configuracoes simular amanha", target: { kind: "tab", tab: "eu" } },
    { id: "a-ranking", label: "Ranking", hint: "liga e divisão da temporada e passe do mês, em Conquistas, no Eu", kindLabel: "Área", keywords: "ranking liga divisao passe competicao", target: { kind: "area", area: "ranking" } },
    { id: "a-chamas", label: "Sua chama", hint: "como a chama funciona e a sequência das chamas, da Faísca ao Deus da Constância, com nomes e evolução", kindLabel: "Área", keywords: "chama chamas historico pagina da chama check-in combinado nivel evolucao nomes", target: { kind: "area", area: "flames" } },
    { id: "a-calendario", label: "Minha constância", hint: "o mês de cada hábito, dia a dia", kindLabel: "Área", keywords: "constancia calendario mes dias tracinhos habitos", target: { kind: "area", area: "calendar" } },
    { id: "a-evolucao", label: "Evolução e missões", hint: "o que são Broto e Galhinho, trilha da planta, pontos, missões e baús, em Conquistas, no Eu", kindLabel: "Área", keywords: "planta broto galhinho ramo nivel pontos missoes bau recompensa evolucao", target: { kind: "area", area: "evolution" } },
    { id: "a-habitos", label: "Hábitos", hint: "o dia a dia e os tracinhos da semana", kindLabel: "Área", keywords: "tracinhos corrente marcar", target: { kind: "area", area: "habits" } },
    { id: "a-congelamentos", label: "Congelamentos", hint: `você tem ${streakFreezesLeft(state)} (${freezesBreakdownLabel(state)}) — na página da chama; 2 por mês e +1 guardado a cada baú aberto`, kindLabel: "Área", keywords: "congelamento congelamentos proteger chama falhou falha dia bau amigo mandar em breve", target: { kind: "area", area: "flames" } },
    { id: "a-metas", label: "Metas · Meus planos", hint: "planos criados, dar check nos passos", kindLabel: "Área", keywords: "plano planos criados meus planos prazo objetivo passo a passo", target: { kind: "area", area: "goals" } },
    { id: "a-selos", label: "Selos", hint: "área única com todos os selos: incentivar, fazer, comunidade, marcos e reconhecimento", kindLabel: "Área", keywords: "medalha conquista elogio marco reconhecimento bronze prata ouro", target: { kind: "area", area: "badges" } },
    { id: "a-perfil", label: "Meu perfil público", hint: "como as pessoas veem você, com depoimentos", kindLabel: "Área", keywords: "depoimentos elogios publico", target: { kind: "area", area: "profile" } },
    { id: "a-mensagens-privadas", label: "Mensagens privadas", hint: "pessoas à esquerda, conversa ao lado", kindLabel: "Área", keywords: "mensagem privada privado conversa conversas correio inbox", target: { kind: "area", area: "private" } },
    { id: "a-notificacoes", label: "Notificações", hint: "avisos de mensagens, elogios, incentivos e comentários", kindLabel: "Área", keywords: "notificacao avisos caixa de mensagens inbox correio sininho", target: { kind: "area", area: "inbox" } },
    { id: "a-assistente", label: "Assistente pessoal", hint: "cobrar, lançar e resumir clicando ou falando", kindLabel: "Área", keywords: "assistente pessoal voz chat conversa ajuda cobrar lancar resumo semana o que falta", target: { kind: "area", area: "assistant" } },
    { id: "a-personalizacao", label: "Personalização", hint: "só personalização: quantos hábitos fecham o dia, etiquetas, cartões, atalhos e opções do botão +, no Eu", kindLabel: "Área", keywords: "configuracoes ajustes personalizar etiquetas etiqueta cor icone texto aba ao abrir", target: { kind: "area", area: "settings" } },
    { id: "a-seu-perfil", label: "Seu perfil", hint: "só perfil: identidade, elogios, suas informações, nome e foto, e seus hábitos para mexer, no Eu, aba Perfil", kindLabel: "Área", keywords: "perfil nome foto informacoes habitos check-in combinado vezes por semana lembretes corrente ranking celebracao foco rapido elogios", target: { kind: "area", area: "eu-perfil" } },
    { id: "a-glossario", label: "Glossário curto", hint: "o que quer dizer chama, planta, liga, passe, missão, baú e selo, em Ajuda e segurança, no Eu, aba Geral", kindLabel: "Área", keywords: "glossario nomes significado chama planta liga passe missao bau selo elo corrente congelamento check-in ajuda", target: { kind: "area", area: "ajuda-seguranca" } },
    { id: "a-mapa", label: "Mapa do aplicativo", hint: "para onde cada aba e botão leva, em Ajuda e segurança, no Eu, aba Geral", kindLabel: "Área", keywords: "mapa navegacao abas lugares onde fica ajuda", target: { kind: "area", area: "ajuda-seguranca" } },
    { id: "a-seguranca", label: "Segurança", hint: "bloquear pessoa, denúncias enviadas, moderação e anti-golpe, em Ajuda e segurança, no Eu, aba Geral", kindLabel: "Área", keywords: "seguranca bloquear bloqueio denunciar denuncia moderacao golpe marketplace privacidade ajuda", target: { kind: "area", area: "ajuda-seguranca" } },
    { id: "a-conectores", label: "Conectores", hint: "Google Agenda, Google Sheets e Strava, no Eu, aba Geral, em Minha conta", kindLabel: "Área", keywords: "conector conectores conexao conexoes conectar google agenda sheets planilha gastos strava notificacao pagamento pix cartao assinatura plano conta configuracoes", target: { kind: "area", area: "eu-geral" } },
    { id: "a-google-agenda", label: "Google Agenda", hint: "compromissos entram na agenda, nos Conectores, no Eu, aba Geral", kindLabel: "Conector", keywords: "google agenda calendario compromisso compromissos conectar sincronizar ics", target: { kind: "area", area: "eu-geral" } },
    { id: "a-google-sheets", label: "Google Sheets", hint: "planilha de gastos entra nas Finanças, nos Conectores, no Eu, aba Geral", kindLabel: "Conector", keywords: "google sheets planilha gastos importar csv financas lancamentos conectar", target: { kind: "area", area: "eu-geral" } },
    { id: "a-backup", label: "Backup dos seus dados", hint: "exportar e importar uma cópia de tudo, no Eu, aba Geral, em Minha conta", kindLabel: "Área", keywords: "backup exportar importar copia dados conta", target: { kind: "area", area: "eu-geral" } },
    { id: "a-financas", label: "Finanças", hint: "saldo, gastos e recorrentes", kindLabel: "Ferramenta", keywords: "dinheiro gasto entrada aluguel conta", target: { kind: "tab", tab: "ferramentas", tool: "financas" } },
    { id: "a-tarefas", label: "Tarefas", hint: "matriz de Eisenhower e, embaixo dela, o calendário de tarefas e prazos", kindLabel: "Ferramenta", keywords: "matriz urgente importante agenda compromisso calendario prazos prazo fatal", target: { kind: "tab", tab: "ferramentas", tool: "tarefas" } },
    { id: "a-calendario-tarefas", label: "Calendário de tarefas e prazos", hint: "embaixo da matriz, em Tarefas: o mês com os prazos numerados", kindLabel: "Ferramenta", keywords: "calendario tarefas prazos prazo fatal mes vencimento agenda", target: { kind: "tab", tab: "ferramentas", tool: "tarefas" } },
    { id: "a-quadros", label: "Quadros", hint: "cartões por etapa", kindLabel: "Ferramenta", keywords: "kanban cartoes etapas", target: { kind: "tab", tab: "ferramentas", tool: "quadros" } },
    { id: "a-atividades", label: "Atividades", hint: "corrida, Strava e evolução", kindLabel: "Ferramenta", keywords: "strava corrida bicicleta treino km", target: { kind: "tab", tab: "ferramentas", tool: "atividades" } },
    { id: "a-foco-dia", label: "Foco do dia", hint: "opcional, nem todo dia: a coisa que hoje precisa mesmo sair, ligada a tarefa ou hábito", kindLabel: "Ferramenta", keywords: "foco dia uma coisa importante prioridade cobranca fim do dia", target: { kind: "tab", tab: "ferramentas", tool: "foco-do-dia" } },
    { id: "a-foco", label: "Foco rápido", hint: "sessão de concentração com timer", kindLabel: "Ferramenta", keywords: "concentracao timer pomodoro", target: { kind: "tab", tab: "ferramentas", tool: "foco" } },
    { id: "a-revisao", label: "Revisão do dia", hint: "frase de reflexão ligada ao dia anterior, energia, humor, planejado × feito, campos de texto e histórico", kindLabel: "Ferramenta", keywords: "revisao energia humor reflexao planejei planejado fechar dia", target: { kind: "tab", tab: "ferramentas", tool: "revisao" } },
    { id: "a-vida-quadrinhos", label: "Sua Vida em Semanas", hint: "sua vida em semanas: dias vividos e dias pela frente, até os 100 anos", kindLabel: "Ferramenta", keywords: "vida quadrinhos semanas idade dias vividos restantes tempo anos fases", target: { kind: "tab", tab: "ferramentas", tool: "vida" } },
  ];

  /* Modo Simples: área paga NÃO some da busca — aparece
     bloqueada, com cadeadinho, escrito "Bloqueado · somente
     versão paga"; tocar abre a prévia interativa da área, sem entrar nela (20/12/2026): Marketplace,
     afiliados, Ranking, evolução, selos, Jogos, Desafios,
     Quadros, Foco, Assistente, Retrospectiva e calendário dos
     hábitos. Personalização aparece nos dois modos (no
     Simples, aparência e ajustes grátis; etiquetas, painéis
     e opções do + bloqueados). Foco do dia, Atividades,
     Revisão e Sua Vida em Semanas são brindes de baú do
     gratuito: só somem da busca enquanto o baú não entregou
     (Foco do dia entrou na trilha em 20/12/2026, à noite) */
  const paidInSimple = new Set([
    "a-jogos", "a-desafios", "a-retrospectiva", "a-marketplace",
    "a-afiliados", "a-ranking", "a-calendario",
    "a-evolucao", "a-selos", "a-quadros",
    "a-foco", "a-assistente",
  ]);
  const hiddenInSimple = new Set([
    ...(freeUnlockOpened(state, "foco") ? [] : ["a-foco-dia"]),
    ...(freeUnlockOpened(state, "atividades") ? [] : ["a-atividades"]),
    ...(freeUnlockOpened(state, "revisao") ? [] : ["a-revisao"]),
    ...(freeUnlockOpened(state, "vida") ? [] : ["a-vida-quadrinhos"]),
  ]);
  const simpleHints: Record<string, string> = {
    "a-hoje": "chama, hábitos, tarefas, atalhos e, no final, seus baús",
    "a-juntos": "vitórias da turma e incentivos",
    "a-ferramentas": `Hábitos, Tarefas, Metas e Finanças${freeUnlockOpened(state, "foco") ? ", Foco do dia (do baú)" : ""}${freeUnlockOpened(state, "atividades") ? ", Atividades (do baú)" : ""}${freeUnlockOpened(state, "revisao") ? ", Revisão do dia (do baú)" : ""}${freeUnlockOpened(state, "vida") ? " e Sua Vida em Semanas (do baú)" : ""}`,
    "a-foco-dia": "a uma coisa que hoje precisa mesmo sair — desbloqueado pelo baú do gratuito",
    "a-atividades": "corrida, Strava e evolução — desbloqueada pelo baú do gratuito",
    "a-revisao": "energia, humor, planejado × feito, campos de texto e histórico — desbloqueada pelo baú do gratuito",
    "a-vida-quadrinhos": "dias vividos e dias pela frente, até os 100 anos — desbloqueada ao escolher num baú do gratuito",
    "a-personalizacao": "quantos hábitos fecham o dia e os atalhos da tela inicial, do seu jeito",
    "a-eu": "Perfil, Geral e Personalização com aparência grátis",
    "a-habitos": "o dia a dia, marcar e acompanhar a semana",
    "a-glossario": "o que quer dizer chama, check-in, congelamento e cada nome, em Ajuda e segurança, no Eu, aba Geral",
    "a-seguranca": "bloquear pessoa, denúncias enviadas, moderação e anti-golpe, em Ajuda e segurança, no Eu, aba Geral",
    "a-conectores": "Google Agenda e Google Sheets, no Eu, aba Geral, em Minha conta",
  };
  const visibleAreas = simpleMode
    ? areas
        .filter((item) => !hiddenInSimple.has(item.id))
        .map((item) => ({
          ...(simpleHints[item.id]
            ? { ...item, hint: simpleHints[item.id]! }
            : item),
          blocked: paidInSimple.has(item.id),
        }))
    : areas;

  const items: SearchItem[] = [
    ...visibleAreas,
    ...state.boards.flatMap((board) =>
      board.cards.map(
        (card): SearchItem => ({
          id: `t-${card.id}`,
          label: card.title,
          hint: simpleMode
            ? `${card.quadrant ? `${{ fazer: "Fazer imediatamente", agendar: "Agendar", delegar: "Delegar", eliminar: "Descartar" }[card.quadrant]}` : "tarefa"}${fatalLabel(card, state.simDate) ? ` · ${fatalLabel(card, state.simDate)}` : ""}${card.col === "done" ? " · concluída" : ""}`
            : `${board.name}${card.quadrant ? ` · ${{ fazer: "Fazer imediatamente", agendar: "Agendar", delegar: "Delegar", eliminar: "Descartar" }[card.quadrant]}` : ""}${cardLabels(card).length > 0 ? ` · etiquetas: ${cardLabels(card).join(", ")}` : ""}${fatalLabel(card, state.simDate) ? ` · ${fatalLabel(card, state.simDate)}` : ""}${card.col === "done" ? " · concluída" : ""}`,
          kindLabel: "Tarefa",
          keywords: `${board.name} etiqueta ${cardLabels(card).join(" ")}`,
          target: simpleMode
            ? { kind: "tab", tab: "ferramentas", tool: "tarefas" }
            : { kind: "tab", tab: "ferramentas", tool: "quadro", boardId: board.id },
        }),
      ),
    ),
    ...(simpleMode ? [] : state.boards).map(
      (board): SearchItem => ({
        id: `b-${board.id}`,
        label: board.name,
        hint: (() => {
          const open = board.cards.filter((c) => c.col !== "done").length;
          return `${open} ${open === 1 ? "cartão aberto" : "cartões abertos"}${(board.labels ?? []).length > 0 ? ` · etiquetas: ${(board.labels ?? []).join(", ")}` : ""}`;
        })(),
        kindLabel: "Quadro",
        keywords: `quadro cartoes etiqueta ${(board.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "ferramentas", tool: "quadro", boardId: board.id },
      }),
    ),
    ...state.habits.map(
      (habit): SearchItem => ({
        id: `h-${habit.id}`,
        label: habit.name,
        hint: `${habit.weekDone} de ${habit.weekTarget} nesta semana${habit.doneToday ? " · feito hoje" : ""}${!simpleMode && habitLabels(habit).length > 0 ? ` · etiquetas: ${habitLabels(habit).join(", ")}` : ""}`,
        kindLabel: "Hábito",
        keywords: `${habitMetaLabel(habit)} etiqueta ${habitLabels(habit).join(" ")}`,
        target: { kind: "area", area: "habits" },
      }),
    ),
    ...state.bigGoals.map(
      (goal): SearchItem => ({
        id: `g-${goal.id}`,
        label: goal.name,
        hint: `${goal.plan.filter((p) => p.done).length} de ${goal.plan.length} checks do plano${!simpleMode && (goal.labels ?? []).length > 0 ? ` · etiquetas: ${(goal.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Meta",
        keywords: `${goal.why} etiqueta ${(goal.labels ?? []).join(" ")}`,
        target: { kind: "area", area: "goals" },
      }),
    ),
    ...state.communities.flatMap((community) => [
      {
        id: `c-${community.id}`,
        label: community.name,
        hint: `${community.memberIds.length} membros · ${community.topics.length} tópicos${!simpleMode && (community.labels ?? []).length > 0 ? ` · etiquetas: ${(community.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Comunidade",
        keywords: `${community.description} ${community.category} etiqueta ${(community.labels ?? []).join(" ")}`,
        target: { kind: "topic", communityId: community.id, topicId: null } as SearchTarget,
      },
      ...community.topics.map(
        (topic): SearchItem => ({
          id: `tp-${topic.id}`,
          label: topic.title,
          hint: `em ${community.name}${topicSubjects(topic).length > 0 ? ` · ${topicSubjects(topic).join(", ")}` : ""} · ${topic.comments.length} ${topic.comments.length === 1 ? "comentário" : "comentários"}`,
          kindLabel: "Tópico",
          keywords: `${community.name} ${topicSubjects(topic).join(" ")}`,
          target: { kind: "topic", communityId: community.id, topicId: topic.id },
        }),
      ),
    ]),
    ...(simpleMode && !freeUnlockOpened(state, "atividades") ? [] : state.activities).map(
      (activity): SearchItem => ({
        id: `at-${activity.id}`,
        label: activity.title,
        hint: `${activity.type}${(activity.labels ?? []).length > 0 ? ` · etiquetas: ${(activity.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Atividade",
        keywords: `${activity.type} etiqueta ${(activity.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "ferramentas", tool: "atividades" },
      }),
    ),
    ...(simpleMode ? [] : state.marketplaceListings).map(
      (listing): SearchItem => ({
        id: `mk-${listing.id}`,
        label: listing.title,
        hint: `${marketplaceKindInfo(listing.kind).label} · ${listing.category} · ${listing.priceLabel}${(listing.labels ?? []).length > 0 ? ` · etiquetas: ${(listing.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Marketplace",
        keywords: `${marketplaceKindInfo(listing.kind).label} ${listing.category} ${listing.description} etiqueta ${(listing.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "comunidades", comunidadesPart: "marketplace" },
      }),
    ),
    ...state.finances
      .filter((entry) => !entry.skipped)
      .map(
        (entry): SearchItem => ({
          id: `fin-${entry.id}`,
          label: entry.desc,
          hint: `${entry.type === "in" ? "entrou" : "saiu"} ${formatBrazilianReal(entry.amount)} · ${entry.category}${!simpleMode && (entry.labels ?? []).length > 0 ? ` · etiquetas: ${(entry.labels ?? []).join(", ")}` : ""}`,
          kindLabel: "Finanças",
          keywords: `${entry.category} etiqueta ${(entry.labels ?? []).join(" ")}`,
          target: { kind: "tab", tab: "ferramentas", tool: "financas" },
        }),
      ),
    ...(simpleMode && !freeUnlockOpened(state, "revisao") ? [] : state.reviews).map(
      (review): SearchItem => ({
        id: `rev-${review.id}`,
        label: `Registro de ${reviewDateLabel(review.date, state.simDate).toLowerCase()}`,
        hint: `energia ${review.energy} · humor ${review.mood} · planejado ${review.planned}${(review.labels ?? []).length > 0 ? ` · etiquetas: ${(review.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Histórico",
        keywords: `${review.worthRepeating ?? ""} ${review.workedWell} ${review.madeEasier} ${review.dontRepeat} ${review.nextStep} ${review.notes} etiqueta ${(review.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "ferramentas", tool: "revisao" },
      }),
    ),
    ...(simpleMode ? [] : state.challenges).map(
      (challenge): SearchItem => ({
        id: `des-${challenge.id}`,
        label: challenge.title,
        hint: `desafio · +${challenge.bonus} para quem cumprir${(challenge.labels ?? []).length > 0 ? ` · etiquetas: ${(challenge.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Desafio",
        keywords: `desafio etiqueta ${(challenge.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "juntos", juntosPart: "desafios" },
      }),
    ),
    ...state.myPosts.map(
      (post): SearchItem => ({
        id: `post-${post.id}`,
        label: post.title,
        hint: `sua conquista${post.goalName ? ` · rumo a ${post.goalName}` : ""}${!simpleMode && (post.labels ?? []).length > 0 ? ` · etiquetas: ${(post.labels ?? []).join(", ")}` : ""}`,
        kindLabel: "Vitória",
        keywords: `${post.phrase} etiqueta ${(post.labels ?? []).join(" ")}`,
        target: { kind: "tab", tab: "juntos", juntosPart: "vitorias" },
      }),
    ),
    ...state.friends.map(
      (friend): SearchItem => ({
        id: `f-${friend.id}`,
        label: friend.name,
        hint: `${friend.streak} dias seguidos${friend.doneToday ? " · já fez hoje" : ""}`,
        kindLabel: "Pessoa",
        keywords: friend.action,
        target: { kind: "person", friendId: friend.id },
      }),
    ),
  ];

  /* normalização própria da busca: sem tirar "assistente"
     do começo, senão buscar "assistente" não achava o assistente */
  const normalizeSearch = (raw: string) =>
    raw
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const term = normalizeSearch(query);
  const results = term
    ? items
        .map((item) => {
          const hay = normalizeSearch(`${item.label} ${item.keywords}`);
          const score = normalizeSearch(item.label).startsWith(term)
            ? 0
            : hay.includes(term)
              ? 1
              : -1;
          return { item, score };
        })
        .filter((r) => r.score >= 0)
        .sort((a, b) => a.score - b.score)
        .slice(0, 24)
        .map((r) => r.item)
    : visibleAreas;

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center bg-black/70 px-4 pt-[8dvh]"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida"
      onClick={onClose}
    >
      <div
        className="anim-rise flex max-h-[calc(92dvh-9.5rem)] w-full max-w-[430px] flex-col overflow-hidden rounded-3xl bg-[var(--surface)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 pb-2 pt-4">
          <Search size={20} className="shrink-0 text-[var(--accent)]" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              const firstOpen = results.find((item) => !item.blocked);
              if (event.key === "Enter" && firstOpen) onGo(firstOpen.target);
            }}
            placeholder={simpleMode ? "Buscar hábito, tarefa, pessoa…" : "Buscar hábito, tarefa, etiqueta, pessoa…"}
            aria-label="Buscar no Seu Ritmo"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--dim)]"
          />
          <button
            type="button"
            aria-label="Fechar busca"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <p className="px-4 pb-2 text-sm text-[var(--dim)]">
          {term
            ? results.length === 0
              ? "Nada com esse nome por aqui."
              : `${results.length} ${results.length === 1 ? "resultado" : "resultados"} — tocar leva direto ao lugar.`
            : simpleMode
              ? "Atalhos das áreas do Modo Simples. Ou escreve o que você procura."
              : "Atalhos das áreas. Ou escreve o que você procura — inclusive o nome de uma etiqueta."}
        </p>
        <ul className="overflow-y-auto px-2 pb-3" aria-label="Resultados da busca">
          {results.map((item) => (
            <li key={item.id}>
              {item.blocked ? (
                <button
                  type="button"
                  onClick={() => abrirPreviaBloqueada(previaPorNome(item.label))}
                  aria-label={`${item.kindLabel}: ${item.label}. Bloqueado, somente versão paga. Toque para ver a prévia interativa, sem entrar na área.`}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left opacity-70"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold text-[var(--dim)]">
                      {item.label}
                    </span>
                    <TextoBloqueado className="mt-0.5" />
                  </span>
                  <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold text-[var(--dim)]">
                    {item.kindLabel}
                  </span>
                  <Lock size={16} className="shrink-0 text-[var(--dim)]" aria-hidden />
                </button>
              ) : (
              <button
                type="button"
                onClick={() => onGo(item.target)}
                aria-label={`${item.kindLabel}: ${item.label}. ${item.hint}. Ir para lá.`}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left active:bg-[var(--surface-2)]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold">{item.label}</span>
                  <span className="block truncate text-sm leading-snug text-[var(--dim)]">{item.hint}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold text-[var(--dim)]">
                  {item.kindLabel}
                </span>
                <ChevronRight size={16} className="shrink-0 text-[var(--dim)]" aria-hidden />
              </button>
              )}
            </li>
          ))}
          {term && results.length === 0 && simpleMode && (
            <li className="px-3 py-2">
              <button
                type="button"
                onClick={() => abrirPreviaBloqueada("assistente")}
                aria-label="Assistente pessoal. Bloqueado, somente versão paga. Toque para ver a prévia interativa, sem entrar na área."
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-extrabold text-[var(--dim)] opacity-70"
              >
                <Bot size={16} aria-hidden /> Assistente pessoal
                <TextoBloqueado />
              </button>
            </li>
          )}
          {term && results.length === 0 && !simpleMode && (
            <li className="px-3 py-2">
              <button
                type="button"
                onClick={() => onGo({ kind: "area", area: "assistant" })}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-soft)] px-4 text-sm font-extrabold text-[var(--accent)]"
              >
                <Bot size={16} aria-hidden /> Perguntar ao assistente pessoal
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

