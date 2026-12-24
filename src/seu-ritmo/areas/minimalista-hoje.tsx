/* Modo minimalista — botãozinho no final da Hoje
   (20/12/2026, à noite, mudança de lugar pedida pelo
   Maurício): sai da Personalização e do atalho no Eu e mora
   depois dos atalhos, no finalzinho da Hoje, escrito
   "Ativar modo minimalista", com o texto embaixo "Quer
   menos distração? Depois de aprender no modo normal, ative
   o modo minimalista quando quiser, podendo ainda escolher
   se quer manter a parte de competição" (21/12/2026: ensina
   no modo normal, a pessoa escolhe o minimalista depois —
   por isso ele nasce desligado), em laranja, cor diferente
   do resto, para chamar mais atenção para a escolha.

   Ao ativar, não é perguntar se quer manter a competição
   (correção dele na mesma noite): aparece ali mesmo, na
   sequência, na própria Hoje, o botãozinho "Competição e
   ranking" para desligar/desativar também, se quiser —
   sem pergunta e sem escolha obrigatória:
   - ligado: tela limpa e continua no jogo (ranking,
     desafios e jogos na tela);
   - desligado: ranking, desafios e jogos somem da tela,
     sem apagar pontos nem posição.
   Enquanto o minimalista estiver ligado, o botãozinho da
   competição fica ali para ligar e desligar quando quiser.
   Desligar o minimalista volta ao visual colorido de antes
   e não mexe na competição, que continua sendo escolha
   separada (também reversível nas Configurações, no Eu).

   Os interruptores são os compartilhados: selecionar fica
   travado no lugar, sem rolar a tela, e o estado vai
   escrito (Ligado/Desligado). Grátis nos dois modos,
   Simples e Completo, como a aparência claro/escuro:
   visual não é área paga. No aplicativo real as duas
   escolhas são colunas booleanas de user_settings, sem
   endpoint próprio — o ponto de conexão é o mesmo das
   preferências. */
import { Toggle } from "./compartilhado";
import type { SimState } from "./estado";
import { minimalistLayoutEnabled } from "./minimalista-estado";

export function MinimalistaHoje({
  settings,
  onPatchSettings,
}: {
  settings: SimState["settings"];
  /* grava pelo caminho único da Hoje, que guarda a posição
     da rolagem: tocar no botãozinho não joga a tela para
     outro lugar */
  onPatchSettings: (partial: Partial<SimState["settings"]>) => void;
}) {
  const minimalistLayout = minimalistLayoutEnabled(settings);
  const competition = settings.competition !== false;

  return (
    <section
      aria-label="Ativar modo minimalista"
      className="mt-5 rounded-3xl bg-[var(--surface)] px-4 py-2 ring-1 ring-[var(--border)]"
    >
      <Toggle
        label="Ativar modo minimalista"
        hint={
          minimalistLayout
            ? "Ligado agora: o aplicativo inteiro já está no layout simples, com a mesma informação e menos cor. Toque para desligar e voltar ao visual colorido de antes, sem perder nada."
            : "Desligado agora: toque para ligar e entrar no layout simples na hora, sem sair da Hoje — mesma informação em todas as telas, cartão continua cartão e lista continua lista, com menos cor e sem poluição visual."
        }
        value={minimalistLayout}
        onChange={(value) => onPatchSettings({ minimalistLayout: value })}
      />
      {/* texto em laranja, cor diferente do resto, para chamar
          atenção para a escolha (21/12/2026) */}
      <p className="border-t border-[var(--border)] py-3 text-sm font-semibold leading-snug text-[var(--orange)]">
        <strong className="font-extrabold">Quer menos distração?</strong>{" "}
        Depois de aprender no modo normal, ative o modo
        minimalista quando quiser, podendo ainda escolher se
        quer manter a parte de competição.
      </p>
      {minimalistLayout && (
        <div className="border-t border-[var(--border)]">
          <Toggle
            label="Competição e ranking"
            hint={
              competition
                ? "Ligado agora: ranking, desafios e jogos continuam na tela, mesmo com o layout simples. Toque para desligar e ficar sem competição, sem apagar pontos nem posição."
                : "Desligado agora: ranking, desafios e jogos estão fora da tela, sem apagar pontos nem posição. Toque para ligar e voltar à competição, mesmo com o layout simples."
            }
            value={competition}
            onChange={(value) => onPatchSettings({ competition: value })}
          />
        </div>
      )}
    </section>
  );
}
