/* Área: foco total no Pomodoro (Foco rápido) — regras.
   Pedido do Maurício (20/12/2026): ao ativar o Pomodoro, a
   pessoa entra em foco total, sem notificação chamando: o que
   der para desativar automático, desativa; o que não der, o
   aplicativo avisa antes de começar, com a lista do que ela
   pode fazer no celular para desativar. Na Personalização ela
   escolhe: "automatico" (o que for automático desativa
   sozinho) ou "manual" (ela desativa tudo na mão).

   Honestidade da simulação: este protótipo NÃO controla as
   notificações do celular, o modo Não Perturbe nem a internet
   do aparelho — nenhum aplicativo dentro do navegador alcança
   isso. O que dá para desativar aqui dentro, e desativa no
   modo automático durante o ciclo, são os avisos internos do
   próprio Seu Ritmo (assistente, mensagem privada, lembrete da
   Revisão, baú, pontos e avisos da tela). O resto é a lista
   manual abaixo. No aplicativo real, Não Perturbe, notificações
   do aparelho e internet entram como ponto de conexão com o
   sistema do celular (permissão da pessoa, ligar ao iniciar o
   ciclo e desligar ao terminar) — documentado na entrega. */
import type { SimState } from "./estado";

export type FocusTotalMode = "automatico" | "manual";

/* sem escolha salva, nasce no automático: é o que o Maurício
   pediu como comportamento do Pomodoro — a pessoa muda para
   manual na Personalização quando quiser */
export function focusTotalMode(state: SimState): FocusTotalMode {
  return state.settings.focusTotalMode === "manual" ? "manual" : "automatico";
}

/* o silêncio interno vale enquanto o ciclo está rodando e a
   pessoa deixou no automático; pausou, os avisos voltam (ela
   voltou para o celular), e no manual nada é silenciado
   sozinho em momento nenhum */
export function focusTotalSilences(state: SimState): boolean {
  return focusTotalMode(state) === "automatico" && Boolean(state.focusTimer?.running);
}

/* a lista do que a pessoa pode fazer no celular para
   desativar o que tira o foco — mostrada no aviso antes de
   começar o ciclo e na Personalização, sempre a mesma */
export interface FocusTotalStep {
  id: string;
  title: string;
  detail: string;
}

export const FOCUS_TOTAL_CHECKLIST: FocusTotalStep[] = [
  {
    id: "nao-perturbe",
    title: "Ativar o Não Perturbe do celular",
    detail:
      "Deslize o dedo de cima para baixo na tela e toque em Não Perturbe (ou modo Foco). Assim nenhuma notificação aparece nem faz barulho durante o ciclo.",
  },
  {
    id: "notificacoes",
    title: "Silenciar notificações e vibração",
    detail:
      "Deixe o celular no silencioso, sem vibração. Nem o vibrar na mesa pode chamar você no meio do foco.",
  },
  {
    id: "internet",
    title: "Desligar a internet",
    detail:
      "Desligue o Wi-Fi e os dados móveis — ou ative o modo avião, se não estiver esperando nenhuma ligação importante.",
  },
  {
    id: "aplicativos",
    title: "Fechar os aplicativos que chamam atenção",
    detail:
      "Redes sociais, mensagens e notícias fechados até o ciclo terminar. Nada de deixar aberto “só para olhar rapidinho”.",
  },
  {
    id: "longe",
    title: "Deixar o celular longe da mão",
    detail:
      "Virado para baixo e fora do alcance. Se precisar do celular para trabalhar, deixe aberto só o que é do trabalho.",
  },
];

/* resumo falado da lista, para o início por voz: o aviso abre
   na tela igual ao toque, e a resposta falada resume a lista
   antes de a pessoa confirmar */
export const FOCUS_TOTAL_VOICE_NOTICE =
  "Antes de mergulhar: ative o Não Perturbe, silencie as notificações, desligue a internet se puder e deixe o celular longe da mão — desligue tudo que tire seu foco.";
