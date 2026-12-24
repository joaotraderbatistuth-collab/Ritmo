/* Eu — Perfil/Geral e Personalização: conta, conectores, backup, ajuda e segurança. Conectores em areas/conectores.ts; no real, OAuth por conector no servidor. */
import {
GlossarySection,
NavigationMapSection
} from "./ajuda";
import {
freezesBreakdownLabel,
streakFreezesLeft
} from "./congelamentos";
import { HabitIcon, Toggle, usualCheckInLabel, Avatar, myInitials, myPhoto } from "./compartilhado";
import { DEFAULT_GOAL_TARGET, GOAL_TARGET_MANY_FROM, MIN_GOAL_TARGET, isSimpleMode, type SimState } from "./estado";
import {
captureScroll,
restoreScroll
} from "./rolagem";
import {
fileToPhotoDataUrl
} from "./juntos-pessoas";
import {
type Friend
} from "./pessoas";
import {
SafetySettingsSection
} from "./seguranca";
import { Camera, X, ArrowLeft } from "lucide-react";
import {
useRef,
useState,
type ChangeEvent
} from "react";

import {
SeletorCombinadoChama
} from "./eu-personalizacao";
export { ContaConexoesBackup } from "./eu-conta-backup";
export { Personalizacao } from "./eu-personalizacao";
export function PerfilEHabitos({
  state,
  setState,
}: {
  /* Modo Simples: sem foco padrão, ranking nem celebração */
  state: SimState;
  setState: (s: SimState) => void;
}) {
  const [nameDraft, setNameDraft] = useState(state.settings.displayName ?? "");
  const [nameNote, setNameNote] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const settings = state.settings;
  const simpleMode = isSimpleMode(state);
  /* clicar aqui não rola a tela (20/12/2026): desativar um
     painel tira a linha da lista e o navegador jogava a tela
     para outro lugar — guarda a posição e repõe depois da
     troca, em qualquer ajuste da Personalização */
  const patch = (partial: Partial<SimState["settings"]>) => {
    const positions = captureScroll();
    setState({ ...state, settings: { ...settings, ...partial } });
    restoreScroll(positions);
  };

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await fileToPhotoDataUrl(file);
    if (dataUrl) patch({ profilePhoto: dataUrl });
    else setNameNote("Não consegui ler essa foto. Tente outra imagem.");
  }

  function saveName() {
    const clean = nameDraft.trim().slice(0, 40);
    if (!clean) {
      setNameNote("Escreva um nome para aparecer no perfil.");
      return;
    }
    patch({ displayName: clean });
    setNameDraft(clean);
    setNameNote(`Pronto: agora você aparece como ${clean}.`);
  }

  return (
    <>
      {/* suas informações: foto e nome que aparecem para as pessoas */}
      <section
        aria-label="Suas informações"
        className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
      >
        <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Suas informações
        </h2>
        <div className="mt-3 flex items-center gap-4">
          <Avatar
            initials={myInitials(state)}
            color="#0b6e4f"
            size={64}
            photoUrl={myPhoto(state)}
          />
          <div className="min-w-0">
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Adicionar foto de perfil"
              onChange={onPhoto}
            />
            <button
              type="button"
              aria-label={myPhoto(state) ? "Trocar foto de perfil" : "Adicionar foto de perfil"}
              onClick={() => photoRef.current?.click()}
              className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
            >
              <Camera size={16} aria-hidden />{" "}
              {myPhoto(state) ? "Trocar foto" : "Foto de perfil"}
            </button>
            {myPhoto(state) && (
              <button
                type="button"
                aria-label="Remover foto de perfil e voltar às iniciais"
                onClick={() => patch({ profilePhoto: null })}
                className="mt-1 flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
              >
                <X size={16} aria-hidden /> Remover foto
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          A foto aparece no topo, na área Eu, no perfil público, nas comunidades e no
          Juntos.
        </p>
        <label htmlFor="perfil-nome" className="mt-4 block text-sm font-semibold">
          Nome que aparece para as pessoas
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="perfil-nome"
            aria-label="Nome que aparece para as pessoas"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveName();
            }}
            maxLength={40}
            placeholder="Seu nome"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
          />
          <button
            type="button"
            aria-label="Salvar o nome do perfil"
            onClick={saveName}
            className="btn-primary h-12 shrink-0 rounded-full px-5 text-base font-extrabold"
          >
            Salvar
          </button>
        </div>
        {nameNote && (
          <p role="status" className="mt-2 text-sm font-medium text-[var(--accent)]">
            {nameNote}
          </p>
        )}
      </section>

      {/* meus hábitos para mexer: combinado do check-in, vezes
          por semana de cada hábito, lembretes, corrente, ranking
          e celebração */}
      <section
        aria-label="Meus hábitos"
        className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-2"
      >
        <h2 className="pt-3 text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
          Meus hábitos
        </h2>
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Hábitos para fechar o dia</p>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            Para a chama ficar acesa, cumpra pelo menos{" "}
            <strong className="text-[var(--text)]">
              {DEFAULT_GOAL_TARGET} hábitos que você se propôs por dia
            </strong>{" "}
            — esse é o padrão: dois. Você pode personalizar esse
            número: o mínimo é {MIN_GOAL_TARGET} (1 hábito só, se você
            quiser) e o máximo é quantos você quiser; a partir de{" "}
            {GOAL_TARGET_MANY_FROM}, começa a ficar muito hábito e a tela
            avisa antes. Só abrir o app não conta: ao cumprir o combinado, o
            check-in confirma sozinho, sem botão extra. Trocar aqui não fecha
            o dia sozinho: vale a partir do próximo hábito marcado.
          </p>
          <SeletorCombinadoChama state={state} setState={setState} />
        </div>
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Proteção da corrente</p>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            Você tem {streakFreezesLeft(state)}{" "}
            {streakFreezesLeft(state) === 1 ? "congelamento" : "congelamentos"}{" "}
            ({freezesBreakdownLabel(state)}): são 2 por mês, renovados na
            virada, e cada baú aberto guarda +1 extra, que não vence — o
            detalhe mora na página da chama. Em breve, um
            amigo também vai poder mandar um para você. Se um dia escapar,
            nada é gasto sozinho: no dia seguinte aparece a
            pergunta — você falhou ontem, quer usar um congelamento? — mostrando
            quantos restam. Usando, sua sequência de {state.streak} dias fica e
            cumprir o dia repara tudo; não usando, ela recomeça, sem culpa.
            {usualCheckInLabel(state)
              ? ` E o lembrete mira o seu horário: você costuma marcar por volta das ${usualCheckInLabel(state)}.`
              : " Conforme você marca, o lembrete aprende o horário em que você costuma fazer o check."}
          </p>
        </div>
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Vezes por semana de cada hábito</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {simpleMode
              ? "Quantas vezes na semana cada hábito precisa acontecer."
              : "Quantas vezes na semana cada hábito precisa acontecer para o tracinho da semana ficar verde."}
          </p>
          <ul className="mt-2.5 space-y-2">
            {state.habits.map((habit) => (
              <li
                key={habit.id}
                className="flex items-center gap-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <HabitIcon icon={habit.icon} size={16} />
                </span>
                <span className="min-w-0 flex-1 truncate text-base font-semibold">
                  {habit.name}
                </span>
                <button
                  type="button"
                  aria-label={`Diminuir vezes por semana de ${habit.name}`}
                  disabled={habit.weekTarget <= 1}
                  onClick={() =>
                    setState({
                      ...state,
                      habits: state.habits.map((h) =>
                        h.id === habit.id
                          ? { ...h, weekTarget: Math.max(1, h.weekTarget - 1) }
                          : h,
                      ),
                    })
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-lg font-extrabold text-[var(--dim)] disabled:opacity-35"
                >
                  −
                </button>
                <span
                  className="w-14 shrink-0 text-center text-sm font-bold"
                  aria-label={`${habit.name}: ${habit.weekTarget} ${habit.weekTarget === 1 ? "vez" : "vezes"} por semana`}
                >
                  {habit.weekTarget}x/sem
                </span>
                <button
                  type="button"
                  aria-label={`Aumentar vezes por semana de ${habit.name}`}
                  disabled={habit.weekTarget >= 7}
                  onClick={() =>
                    setState({
                      ...state,
                      habits: state.habits.map((h) =>
                        h.id === habit.id
                          ? { ...h, weekTarget: Math.min(7, h.weekTarget + 1) }
                          : h,
                      ),
                    })
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-lg font-extrabold text-[var(--accent)] disabled:opacity-35"
                >
                  +
                </button>
              </li>
            ))}
          </ul>
        </div>
        {!simpleMode && (
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Foco rápido padrão</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Quantos minutos a sessão de foco já vem marcada.
          </p>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label="Duração padrão do foco rápido"
          >
            {[15, 25, 40, 60].map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={state.focusDurationMin === minutes}
                aria-label={`Foco rápido padrão de ${minutes} minutos`}
                onClick={() => setState({ ...state, focusDurationMin: minutes })}
                className={`flex h-11 items-center justify-center rounded-full px-4 text-sm font-bold ${state.focusDurationMin === minutes ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
              >
                {minutes} min
              </button>
            ))}
          </div>
        </div>
        )}
        <div className="border-b border-[var(--border)] py-3.5">
          <p className="text-base font-semibold">Periodicidade dos avisos</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Quando o assistente pessoal pode te avisar das coisas do dia.
          </p>
          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="group"
            aria-label="Periodicidade dos avisos do assistente pessoal"
          >
            {(
              [
                { key: "todo-dia", label: "Todo dia" },
                { key: "dias-uteis", label: "Só dias úteis" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={(settings.reminderDays ?? "todo-dia") === item.key}
                aria-label={`Avisos do assistente pessoal: ${item.label.toLowerCase()}`}
                onClick={() => patch({ reminderDays: item.key })}
                className={`flex h-11 items-center justify-center rounded-full px-4 text-sm font-bold ${(settings.reminderDays ?? "todo-dia") === item.key ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-[var(--border)]">
          <Toggle
            label="Lembretes e avisos do assistente pessoal"
            hint="Ele cobra ao longo do dia com notificação nesta tela, se o dia estiver aberto ou tiver tarefa urgente; no app de verdade, também com o aplicativo fechado"
            value={settings.reminder}
            onChange={(v) => patch({ reminder: v })}
          />
          <Toggle
            label="Mostrar minha corrente"
            hint="Amigos veem seus dias seguidos nas conquistas"
            value={settings.showStreak}
            onChange={(v) => patch({ showStreak: v })}
          />
          {!simpleMode && (
          <Toggle
            label="Participar do ranking"
            hint="Aparecer no ranking do grupo e dos amigos; desligado, sua planta continua crescendo no seu ritmo"
            value={settings.competition !== false}
            onChange={(v) => patch({ competition: v })}
          />
          )}
          {!simpleMode && (
          <Toggle
            label="Celebração ao fechar o dia"
            hint="A chama e os confetes quando a meta é batida"
            value={settings.celebrations}
            onChange={(v) => patch({ celebrations: v })}
          />
          )}
        </div>
      </section>
    </>
  );
}

/* Ajuda e segurança: só consultar — glossário curto, mapa do
   aplicativo e os avisos de segurança, os três juntos. Mora no
   Eu, aba Geral, e abre também pela busca e pela voz; fora da
   Personalização, que é só personalização. */
export function AjudaSeguranca({
  state,
  setState,
  onBack,
  backLabel = "Eu",
}: {
  state: SimState;
  setState: (s: SimState) => void;
  onBack: () => void;
  /* de onde a pessoa veio: o voltar cai nela e diz o nome dela */
  backLabel?: string;
}) {
  return (
    <main className="anim-rise pt-3">
      <button
        type="button"
        onClick={onBack}
        aria-label={`Voltar para ${backLabel === "Eu" ? "a área Eu" : `a aba ${backLabel}`}`}
        className="flex h-11 items-center gap-1 pr-3 text-base font-medium text-[var(--accent)]"
      >
        <ArrowLeft size={18} aria-hidden /> {backLabel}
      </button>
      <h1
        className="mt-1 text-2xl font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Ajuda e segurança
      </h1>
      <p className="mt-1 text-base text-[var(--dim)]">
        Glossário, mapa do aplicativo e segurança, tudo junto para consultar.
      </p>
      <GlossarySection simpleMode={isSimpleMode(state)} />
      <NavigationMapSection simpleMode={isSimpleMode(state)} />

      {/* social seguro: bloqueios, denúncias e moderação */}
      <SafetySettingsSection
        blockedPeople={(state.blockedPeople ?? [])
          .map((id) => state.friends.find((f) => f.id === id))
          .filter((f): f is Friend => Boolean(f))
          .map((f) => ({ id: f.id, name: f.name }))}
        reports={state.safetyReports ?? []}
        onUnblock={(id) =>
          setState({
            ...state,
            blockedPeople: (state.blockedPeople ?? []).filter((item) => item !== id),
          })
        }
      />
    </main>
  );
}

