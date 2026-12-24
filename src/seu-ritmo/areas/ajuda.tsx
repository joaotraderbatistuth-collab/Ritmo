/* Área: ajuda curta — glossário e mapa de navegação.
   Em vez de parágrafo explicando cada nome, um rótulo curto por
   termo, no lugar onde a pessoa procura (Ajuda e segurança, no
   Eu, e busca rápida). O mapa diz, numa frase por porta, para
   onde cada aba e cada botão leva: abas são lugares, "+" só
   cria, busca acha, voz comanda. */
import {
BookOpen,
Compass,
Flame,
Footprints,
Gem,
Gift,
Grid2x2,
Home,
Leaf,
Link2,
Medal,
Mic,
Moon,
Plug,
Plus,
Search,
Snowflake,
Target,
Ticket,
Trophy,
Users,
Wrench,
type LucideIcon,
} from "lucide-react";
import {
PersonalizavelLink,
type PersonalizacaoSection
} from "./compartilhado";

/* Modo Simples (gratuito) × Completo (pago no aplicativo de
   verdade; prévia tocável nesta simulação): o glossário e o
   mapa só nomeiam o que existe no modo da pessoa, e explicam
   onde o resto mora */
type GlossaryItem = {
  term: string;
  short: string;
  icon: LucideIcon;
  color: string;
  /* onde o texto fala que é personalizável, link direto para o
     cartão correspondente da Personalização */
  personalizar?: { section: PersonalizacaoSection; label: string; ariaLabel: string };
};

const MODE_GLOSSARY: GlossaryItem[] = [
  { term: "Modo Simples", short: "grátis, para começar: Hoje com Dia de hoje selecionado (chama, hábitos, tarefas, 8 atalhos — 4 liberados e Marketplace, Afiliados, Ranking e Desafios bloqueados escritos Bloqueado com cadeado — e seus baús abaixo dos atalhos) e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar num bloqueado abre prévia interativa para experimentar, sem entrar; Juntos só com Vitórias; Comunidades só com Fórum; Ferramentas com Hábitos, Tarefas, Metas e Finanças, mais o que os baús desbloquearem — em cada baú você escolhe entre os módulos que faltam (área de baús, Foco do dia, Atividades, Revisão do dia e Sua Vida em Semanas) o que faz mais sentido para você, e o que sobrar fica para os próximos", icon: Leaf, color: "var(--green)" },
  { term: "Modo Completo", short: "o plano pago do aplicativo de verdade, com Ranking, planta, baús, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos — no Simples, ele aparece em prévia, sem cobrança, pelo botão Simples/Completo no topo de tudo", icon: Gem, color: "var(--gold)" },
];

const GLOSSARY: GlossaryItem[] = [
  { term: "Foco do dia", short: "opcional, não é para todo dia: é para o dia em que você precisa mesmo fazer uma coisa e quer ela aparecendo logo de primeira — aí você marca como foco uma tarefa ou hábito pendente que já existe; fica dentro do card inicial da Hoje, com check à direita no tamanho do check dos hábitos, dá para selecionar pelo card do hábito ou da tarefa (na lista simples, não) e o assistente cobra no fim do dia. “Iniciar agora o Pomodoro”, na explicação da ferramenta (e “Focar agora” na linha da Hoje), abre o Foco rápido da técnica Pomodoro direto no relógio do ciclo, ligado a ele quando há foco escolhido; abrindo o Foco rápido direto, a primeira pergunta é se quer atribuir a sessão ao Foco do dia, a outra tarefa ou hábito, ou a nada — vínculo nunca é obrigatório — e, no fim do ciclo vinculado, pergunta se concluiu aquilo ou precisa de mais uma sessão, sem marcar sozinho. Cumprido, convida a escolher mais um; na Revisão do dia, compartilha a vitória no Juntos ou mantém para amanhã. No Simples, bloqueado até você escolher ele num baú do gratuito; no Completo, liberado", icon: Target, color: "var(--gold)" },
  { term: "Revisão do dia", short: "fechar o dia numa tela só: no topo, uma frase de reflexão ligada a como foi seu dia anterior — energia, humor, planejado, foco e hábitos —, sempre com o autor citado; três níveis de 1 a 5 e campos opcionais. O lembrete chega como notificação lá em cima no horário programável na Personalização (padrão 19:30), sem alerta na tela, e tocar nela abre direto a Revisão, sem abrir o assistente", icon: Moon, color: "var(--gold)" },
  { term: "Check-in", short: "cumprir o combinado de hábitos do dia; é ele que mantém a chama. O padrão agora são dois hábitos, personalizável na Personalização: mínimo um (1 hábito só, se você quiser), máximo quantos você quiser; a partir de três, começa a ficar muito hábito e a tela avisa antes", icon: Flame, color: "var(--orange)", personalizar: { section: "chama", label: "Personalizar esse número", ariaLabel: "Personalizar esse número: abrir a Personalização direto no cartão Hábitos para fechar o dia" } },
  { term: "Chama", short: "seus dias seguidos de check-in, com nome próprio (Faísca até Deus da Constância)", icon: Flame, color: "var(--gold)" },
  { term: "Corrente / tracinhos", short: "para fazer o check-in, cumpra a quantidade de hábitos que você se programou — esse combinado é personalizável: terça e quinta, tem que fazer terça e quinta; 3 vezes na semana, não importa o dia; 7 vezes na semana, todo dia. Cada elo da corrente equivale a uma semana cumprida com a meta estabelecida", icon: Link2, color: "var(--green)", personalizar: { section: "chama", label: "Personalizar esse número", ariaLabel: "Personalizar esse número: abrir a Personalização direto no cartão Hábitos para fechar o dia" } },
  { term: "Congelamento", short: "protege a chama num dia que escapar: 2 por mês e +1 guardado a cada baú aberto (em breve, amigo também vai poder mandar). Quantos você tem fica na página da chama; se falhar um dia, no dia seguinte você escolhe se usa um", icon: Snowflake, color: "var(--cyan)" },
  { term: "Planta", short: "seu crescimento no longo prazo, em estágios: Semente, Broto, Mudinha, Galhinho, Ramo… até a Floresta Amazônica; sobe com pontos e nunca encolhe", icon: Leaf, color: "var(--green)" },
  { term: "Pontos", short: "nascem do check-in, dos hábitos e das atividades; fazem a planta crescer", icon: Gem, color: "var(--purple)" },
  { term: "Liga", short: "a temporada do mês: todo mês todo mundo recomeça junto no ranking", icon: Trophy, color: "var(--gold)" },
  { term: "Divisão", short: "seu degrau na liga do mês (Bronze até a divisão do topo)", icon: Medal, color: "#d08a4e" },
  { term: "Passe", short: "recompensas do mês que você desbloqueia juntando pontos de ação", icon: Ticket, color: "var(--pink)" },
  { term: "Missão", short: "um desafio curto da semana, com bônus ao cumprir", icon: Target, color: "var(--cyan)" },
  { term: "Baú", short: "recompensa rara de marco grande, sem sorteio: virar Ramo ou além na planta, ou fechar 12 semanas seguidas de corrente num hábito. Abrir um baú também guarda +1 congelamento extra", icon: Gift, color: "var(--gold)" },
  { term: "Selo", short: "tudo que reconhece um feito, num lugar só: incentivar, fazer, comunidade, marcos e reconhecimento", icon: Medal, color: "var(--green)" },
  { term: "Atividade", short: "treino registrado; com prova (Strava) vale mais pontos", icon: Footprints, color: "var(--orange)" },
  { term: "Sua Vida em Semanas", short: "sua vida em semanas: cada quadradinho é uma semana, dias vividos e restantes até os 100 anos, de ponta a ponta no card da chama do Dia de hoje", icon: Grid2x2, color: "var(--cyan)" },
  { term: "Conector", short: "Google Agenda, Google Sheets e Strava: primeiro você faz a conexão uma vez; depois disso, ele puxa as informações sozinho — compromisso, gasto da planilha e treino (Eu, aba Geral, em Minha conta)", icon: Plug, color: "var(--cyan)" },
];

const SIMPLE_NAV_MAP: { place: string; phrase: string; icon: LucideIcon; color: string }[] = [
  { place: "Botão Simples / Completo (topo de tudo)", phrase: "alterna os modos; o progresso continua guardado nos dois", icon: Gem, color: "var(--gold)" },
  { place: "Hoje", phrase: "Dia de hoje selecionado, com chama, hábitos e tarefas para fazer, 8 atalhos (4 liberados e Marketplace, Afiliados, Ranking e Desafios bloqueados escritos Bloqueado) e seus baús abaixo deles; Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar num bloqueado abre prévia interativa", icon: Home, color: "var(--green)" },
  { place: "Juntos", phrase: "só Vitórias: conquistas da turma e incentivos", icon: Users, color: "var(--pink)" },
  { place: "Comunidades", phrase: "só o Fórum: conversa, tópicos e enquetes", icon: Users, color: "var(--cyan)" },
  { place: "Ferramentas", phrase: "Hábitos, Tarefas, Metas e Finanças, mais o que os baús desbloquearem — em cada baú você escolhe entre os módulos que faltam, incluindo o Foco do dia", icon: Wrench, color: "var(--gold)" },
  { place: "Eu (bolinha do topo)", phrase: "Perfil, Geral e Personalização com aparência grátis, com seu plano, conta e ajuda", icon: Medal, color: "var(--purple)" },
  { place: "Conectores", phrase: "Google Agenda e Google Sheets, em Minha conta, na aba Geral do Eu", icon: Plug, color: "var(--cyan)" },
  { place: "Botão +", phrase: "só cria: hábito, conquista, tarefa, meta, gasto/entrada e comunidade", icon: Plus, color: "var(--green)" },
  { place: "Busca (lupa)", phrase: "acha o que existe no Modo Simples e leva direto ao lugar", icon: Search, color: "var(--cyan)" },
  { place: "Assistente (voz e conversa)", phrase: "cobra o que falta, lança sem navegar e resume a semana — clicando ou falando", icon: Mic, color: "var(--orange)" },
];

const NAV_MAP: { place: string; phrase: string; icon: LucideIcon; color: string }[] = [
  { place: "Hoje", phrase: "Dia de hoje para fazer (chama, ranking, planta, tempo vivido, foco do dia, hábitos, tarefas e atalhos) e Painel interativo com o primeiro painel integrado à explicação e os outros minimizados embaixo", icon: Home, color: "var(--green)" },
  { place: "Juntos", phrase: "pessoas: vitórias de hoje, desafios e jogos", icon: Users, color: "var(--pink)" },
  { place: "Comunidades", phrase: "conversa no fórum e venda no Marketplace", icon: Users, color: "var(--cyan)" },
  { place: "Ferramentas", phrase: "foco do dia, finanças, quadros, foco rápido, revisão, atividades e Sua Vida em Semanas", icon: Wrench, color: "var(--gold)" },
  { place: "Eu (bolinha do topo)", phrase: "Perfil, Geral, Conquistas e Personalização", icon: Medal, color: "var(--purple)" },
  { place: "Conectores", phrase: "Google Agenda, Google Sheets e Strava, em Minha conta, na aba Geral do Eu (atalho também na Personalização)", icon: Plug, color: "var(--cyan)" },
  { place: "Botão +", phrase: "só cria: hábito, tarefa, meta, vitória e o resto", icon: Plus, color: "var(--green)" },
  { place: "Busca (lupa)", phrase: "acha qualquer coisa do aplicativo e leva direto ao lugar", icon: Search, color: "var(--cyan)" },
  { place: "Assistente (voz e conversa)", phrase: "cobra o que falta, lança sem navegar e resume a semana — clicando ou falando", icon: Mic, color: "var(--orange)" },
];

/* mapa de navegação: uma frase por porta */
export function NavigationMapSection({ simpleMode = false }: { simpleMode?: boolean }) {
  const items = simpleMode ? SIMPLE_NAV_MAP : NAV_MAP;
  return (
    <section
      aria-label="Mapa do aplicativo: para onde cada aba e botão leva"
      className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
    >
      <h2
        className="flex items-center gap-2 text-lg font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <Compass size={18} className="text-[var(--accent)]" aria-hidden />
        Mapa do aplicativo
      </h2>
      <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
        Abas são lugares. O “+” só cria, a busca acha, o assistente cobra, lança e resume.
      </p>
      <ul className="mt-3 divide-y divide-[var(--border)]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.place} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)]"
                style={{ color: item.color }}
              >
                <Icon size={18} aria-hidden />
              </span>
              <p className="min-w-0 text-base leading-snug">
                <strong>{item.place}</strong>
                <span className="text-[var(--dim)]"> — {item.phrase}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* glossário curto: um rótulo por nome, sem parágrafo */
export function GlossarySection({ simpleMode = false }: { simpleMode?: boolean }) {
  const completeOnly = new Set([
    "Planta", "Pontos", "Liga", "Divisão",
    "Passe", "Missão", "Baú", "Selo", "Atividade",
    "Sua Vida em Semanas",
  ]);
  const items = simpleMode
    ? [
        ...MODE_GLOSSARY,
        ...GLOSSARY.filter((item) => !completeOnly.has(item.term)).map((item) =>
          item.term === "Conector"
            ? { ...item, short: "Google Agenda e Google Sheets: primeiro você faz a conexão uma vez; depois disso, ele puxa as informações sozinho — compromisso e gasto da planilha (Eu, aba Geral, em Minha conta)" }
            : item,
        ),
      ]
    : [...MODE_GLOSSARY, ...GLOSSARY];
  return (
    <section
      aria-label="Glossário curto: o que cada nome do aplicativo quer dizer"
      className="mt-4 rounded-3xl bg-[var(--surface)] px-4 py-4"
    >
      <h2
        className="flex items-center gap-2 text-lg font-extrabold"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <BookOpen size={18} className="text-[var(--accent)]" aria-hidden />
        Glossário curto
      </h2>
      <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
        Os nomes do aplicativo, um por linha. Com o tempo eles viram costume —
        aqui é só para consultar quando bater a dúvida.
      </p>
      <ul className="mt-3 divide-y divide-[var(--border)]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.term} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)]"
                style={{ color: item.color }}
              >
                <Icon size={18} aria-hidden />
              </span>
              <p className="min-w-0 text-base leading-snug">
                <strong>{item.term}</strong>
                <span className="text-[var(--dim)]"> — {item.short}</span>
                {item.personalizar && (
                  <>
                    {" "}
                    <PersonalizavelLink
                      section={item.personalizar.section}
                      ariaLabel={item.personalizar.ariaLabel}
                    >
                      {item.personalizar.label}
                    </PersonalizavelLink>
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
