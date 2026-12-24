/* Desempenho de abertura (auditoria aprovada, 20/12/2026):
   a Hoje abre imediata; as outras abas e as telas sobrepostas
   (Ranking, Metas, Hábitos, Personalização, assistente etc.)
   só avaliam o módulo delas na primeira abertura, com
   pré-carga no toque/foco do botão que leva até lá — assim a
   troca não pisca nem mexe na rolagem consolidada.

   Limite honesto desta simulação: o empacotador da plataforma
   gera um arquivo único (sem divisão em pedaços), então aqui o
   ganho é adiar a avaliação dos módulos pesados (gráficos,
   Praça, Ferramentas) para depois da primeira tela, não
   reduzir o download. No aplicativo real, cada aba/ferramenta
   vira pedaço próprio baixado sob demanda — o desenho de
   onde cortar é este mesmo mapa (ver ENTREGA-AO-SOCIO.md). */
import { lazy, Suspense, type ReactNode } from "react";

/* Moldura de espera de uma área sob demanda: reserva altura
   para a página não encolher (rolagem não pula), avisa o
   leitor de tela e não mostra nada visual novo — na prática,
   com a pré-carga no toque, ela nem aparece. */
export function AreaSobDemanda({
  children,
  alturaMinima,
  rotulo,
}: {
  children: ReactNode;
  alturaMinima?: string;
  rotulo: string;
}) {
  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          aria-label={`Abrindo ${rotulo}…`}
          style={alturaMinima ? { minHeight: alturaMinima } : undefined}
        >
          <span className="sr-only">Abrindo {rotulo}…</span>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

/* Pré-carga por intenção: tocar ou focar o botão que abre a
   área já avalia/baixa o módulo dela, antes do clique valer.
   Falha de pré-carga não quebra nada: a abertura de verdade
   tenta de novo pelo caminho normal. */
export function precarregar(carregar: () => Promise<unknown>): void {
  void carregar().catch(() => undefined);
}

/* Carregadores das áreas sob demanda (separados do App na
   auditoria completa de 20/12/2026, noite, conteúdo idêntico):
   a Hoje abre imediata; as outras abas e as telas sobrepostas
   só avaliam o módulo na primeira abertura, com pré-carga no
   toque/foco de quem leva até elas. Props e navegação
   idênticas; o App só importa daqui. */
export const carregarJuntos = () => import("./juntos");
export const Juntos = lazy(() => carregarJuntos().then((m) => ({ default: m.Juntos })));
export const carregarComunidades = () => import("./comunidades");
export const Comunidades = lazy(() =>
  carregarComunidades().then((m) => ({ default: m.Comunidades })),
);
export const carregarFerramentas = () => import("./ferramentas");
export const Ferramentas = lazy(() =>
  carregarFerramentas().then((m) => ({ default: m.Ferramentas })),
);
export const carregarEu = () => import("./eu");
export const Eu = lazy(() => carregarEu().then((m) => ({ default: m.Eu })));
export const Ranking = lazy(() =>
  import("./ranking").then((m) => ({ default: m.Ranking })),
);
export const HistoricoChamas = lazy(() =>
  import("./ranking").then((m) => ({ default: m.HistoricoChamas })),
);
export const Goals = lazy(() =>
  import("./metas-habitos").then((m) => ({ default: m.Goals })),
);
export const Habits = lazy(() =>
  import("./metas-habitos").then((m) => ({ default: m.Habits })),
);
export const Evolution = lazy(() =>
  import("./evolucao").then((m) => ({ default: m.Evolution })),
);
export const SelosArea = lazy(() =>
  import("./eu-perfil").then((m) => ({ default: m.SelosArea })),
);
export const MyPublicProfile = lazy(() =>
  import("./eu-perfil").then((m) => ({ default: m.MyPublicProfile })),
);
export const Personalizacao = lazy(() =>
  import("./eu-configuracoes").then((m) => ({
    default: m.Personalizacao,
  })),
);
export const AjudaSeguranca = lazy(() =>
  import("./eu-configuracoes").then((m) => ({
    default: m.AjudaSeguranca,
  })),
);
export const PersonProfile = lazy(() =>
  import("./juntos-pessoas").then((m) => ({
    default: m.PersonProfile,
  })),
);
export const MessagesInbox = lazy(() =>
  import("./mensagens").then((m) => ({ default: m.MessagesInbox })),
);
export const PrivateMessagesArea = lazy(() =>
  import("./mensagens").then((m) => ({
    default: m.PrivateMessagesArea,
  })),
);
export const QuickSearch = lazy(() =>
  import("./busca").then((m) => ({ default: m.QuickSearch })),
);
export const AssistantChat = lazy(() =>
  import("./assistente-conversa").then((m) => ({
    default: m.AssistantChat,
  })),
);
export const TutorialPrimeiroAcesso = lazy(() =>
  import("./tutorial").then((m) => ({
    default: m.TutorialPrimeiroAcesso,
  })),
);

