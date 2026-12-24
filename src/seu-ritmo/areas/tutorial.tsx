/* Tutorial em dois níveis e perguntas frequentes. Conteúdo versionado; no aplicativo real não guarda estado de negócio, só "já viu" por usuário. */
import {
Activity,
ArrowRightLeft,
BookOpen,
Check,
ChevronDown,
ChevronUp,
Crown,
Flag,
Flame,
Footprints,
Heart,
Home,
LayoutGrid,
List,
MessageCircle,
MessagesSquare,
Mic,
Plus,
Repeat,
Sparkles,
Target,
Users,
type LucideIcon
} from "lucide-react";
import {
useState
} from "react";

/* ---------- tutorial em dois níveis ----------
   Começa pelo simples, rápido, só explicando a interface; no
   fim ele pergunta "Quer aprender mais?" e só então entra o
   avançado, detalhado e didático: o aplicativo todo integrado,
   meta primeiro, hábitos e tarefas nascendo dela, matriz de
   urgência e importância, quadros como CRM de etapas (inclusive
   Aguardando), atividades vinculadas, Strava confirmando
   sozinho, o não quebre a corrente e perguntas frequentes para
   tocar e abrir. Dá para pular e rever depois pelo "Ver
   tutorial" no cantinho do card inicial da Hoje ou em Eu,
   Personalização. */
export type TutorialStep = {
  icon: LucideIcon;
  title: string;
  body: string;
  bullets?: string[];
  example?: string;
  /* última tela do avançado: perguntas frequentes que abrem ao tocar */
  faq?: boolean;
};

/* nível 1 — simples e rápido: começa pelo posicionamento (rede
   social de incentivo, postar só o que ganhou, sem ilusões),
   depois a integração e a interface, onde fica cada coisa */
export const TUTORIAL_SIMPLES: TutorialStep[] = [
  {
    icon: Heart,
    title: "Uma rede social de incentivo",
    body: "O Seu Ritmo é uma rede social diferente: aqui você não posta para parecer, posta o que você ganhou. Fez o treino, leu as páginas, cumpriu o dia? Isso vira vitória, e a turma incentiva com um toque. Sem ilusões e sem vida perfeita de vitrine — só conquistas reais, do tamanho que elas são, e gente torcendo de verdade umas pelas outras.",
    bullets: [
      "Aqui se posta vitória: o que você fez e ganhou, não o que você quer parecer.",
      "Um toque manda o parabéns: incentivar é o gesto central da casa.",
      "Sem comparação e sem cobrança: cada pessoa no seu ritmo.",
    ],
  },
  {
    icon: Flame,
    title: "Check-in: 2 hábitos fecham o dia",
    body: "O gesto central do dia é o check-in: marcar os hábitos do seu combinado. O padrão agora são dois hábitos por dia, personalizável — o mínimo é um (1 hábito só, se você quiser) e o máximo é quantos você quiser; a partir de três, começa a ficar muito hábito e a tela avisa antes. Fechou o check-in, a chama soma o dia e segue acesa: ela não apaga para quem cumpriu o combinado. Marcar além do combinado vira bônus, sem limite.",
    bullets: [
      "Só abrir o aplicativo não conta: check-in é marcar os hábitos do combinado.",
      "O combinado muda no Eu, em Meus hábitos, e na Personalização: padrão dois, mínimo um, máximo quantos você quiser.",
      "Faltou um dia? No dia seguinte o aplicativo pergunta se quer usar um congelamento para segurar a chama.",
    ],
  },
  {
    icon: Sparkles,
    title: "Broto que só cresce, ranking só se quiser",
    body: "Sua evolução é uma planta: Semente, Broto, Mudinha e por aí vai, até a Floresta Amazônica. Ela nunca retroage: falhar um dia não faz o broto voltar, os pontos e os selos ficam. E o Ranking não é obrigatório: competição é escolha sua — dá para desativar no topo do Ranking e usar todo o resto do aplicativo sem posição nenhuma no card.",
    bullets: [
      "Chama é constância de dias; planta é crescimento. São duas trilhas separadas.",
      "Desativou a competição, some a posição do card e fica só o broto e a chama, contra você mesmo.",
    ],
  },
  {
    icon: LayoutGrid,
    title: "Apanhado rápido das áreas",
    body: "Um giro rápido pelo aplicativo inteiro, para você saber onde cada coisa mora:",
    bullets: [
      "Hoje: Dia de hoje para fazer e Painel interativo com os painéis em tempo real, minimizados com a informação importante.",
      "Juntos: vitórias da turma para incentivar com um toque, desafios e jogos.",
      "Praça: Comunidades para conversar e Marketplace para anunciar.",
      "Ferramentas: Hábitos, Tarefas, Metas, Finanças, Quadros, Atividades, Foco e Revisão do dia.",
      "Eu, na bolinha do topo: Perfil, Geral, Conquistas e Personalização — onde você ativa ou desativa cada painel.",
      "No fim deste tutorial, você pode escolher uma área e abrir o Saiba mais completo dela, passo a passo detalhado — o Saiba mais é por área, separado deste tutorial inicial.",
    ],
  },
  {
    icon: Sparkles,
    title: "Bem-vindo ao Seu Ritmo",
    body: "E por dentro, tudo é integrado: as áreas se comunicam, então você marca uma vez e o resto se atualiza sozinho, sem caçar onde confirmar de novo. Este primeiro passeio é rápido e mostra só a tela. No fim, se quiser, tem um tutorial avançado explicando como tudo se encaixa.",
    bullets: [
      "Sem pressa e sem cobrança: um pouquinho por dia já conta.",
      "Dá para pular quando quiser e rever depois.",
    ],
  },
  {
    icon: Home,
    title: "A tela Hoje",
    body: "É a sua tela principal, em dois painéis. Dia de hoje é a tela de fazer: a chama em cima e, no mesmo card, logo abaixo dela sua posição no ranking e o nível do broto, depois o tempo vivido de ponta a ponta e o foco do dia por último (a frase de reflexão mora na Revisão do dia, ligada ao dia anterior); em seguida os hábitos para marcar, as tarefas do dia e os atalhos. Painel interativo é o local das informações interativas em tempo real: só painéis em tempo real, que dá para minimizar e reordenar; ativar ou desativar cada painel é na Personalização.",
    bullets: [
      "Tocando na chama abre a página dela; logo abaixo, tocando na posição abre o Ranking e tocando no nível do broto abre Minha evolução; tocando no tempo vivido abre Sua Vida em Semanas.",
      "Hábitos e tarefas recolhem na setinha e trocam de lugar no botão Reorganizar blocos, no Dia de hoje — a tela fica do seu jeito.",
      "No cantinho do cartão da chama, no Dia de hoje, fica o Tutorial, para rever este passeio.",
    ],
  },
  {
    icon: List,
    title: "Tudo começa em lista simples",
    body: "Para você não se perder logo de cara, todas as listas do aplicativo já começam no modo simples: a lista simples, só com a caixinha de marcar, o iconezinho e o nome de cada item — nos hábitos, com os tracinhos da sequência embaixo do nome. Vale em Hábitos, Tarefas, Metas, Quadros, Comunidades, Marketplace e Ferramentas — no Dia de hoje, hábitos e tarefas ficam nos cartões com ícone grande e círculo de marcar. Depois, se quiser ver mais detalhes, é você quem escolhe.",
    bullets: [
      "Logo acima de cada lista ficam os botãozinhos de visualização, lado a lado: um para a lista simples e outro para o cartão com os detalhes. Toque no que você preferir — a troca acontece ali mesmo, sem a tela pular.",
      "Em Ferramentas são três formas: lista simples só com o nome (a que já vem), lista detalhada com explicação e quadradinhos como ícones, 3 por linha.",
      "A escolha fica salva em cada área: trocou numa, as outras continuam como você deixou. E vale nos dois modos, também no grátis — simplificar a tela não é recurso pago.",
    ],
  },
  {
    icon: LayoutGrid,
    title: "O menu de baixo",
    body: "Quatro áreas e um botão no meio. É por aqui que você anda pelo aplicativo inteiro:",
    bullets: [
      "Hoje: Dia de hoje para fazer e Painel interativo só com painéis em tempo real.",
      "Juntos: vitórias da turma, desafios e jogos.",
      "Comunidades: fórum para conversar e Marketplace para anunciar.",
      "Ferramentas: tarefas, quadros, atividades, finanças, foco e revisão.",
      "O Eu não fica embaixo: mora na bolinha com sua foto, no topo da tela.",
    ],
  },
  {
    icon: Plus,
    title: "O botão + laranja",
    body: "O botão redondo no meio do menu cria qualquer coisa direto, sem precisar entrar na área antes: hábito, meta, tarefa, atividade, postagem, desafio, lançamento ou revisão. Tocou, escolheu, já cai no formulário de criação.",
    bullets: [
      "Na Personalização você escolhe quais opções aparecem no + e em que ordem.",
    ],
  },
  {
    icon: Mic,
    title: "O topo da tela",
    body: "Quatro coisas moram lá em cima, sempre à mão:",
    bullets: [
      "Assistente de voz: toque e ele pergunta “O que você quer fazer?” — fala do seu jeito ou toca numa opção, e ele lança para você.",
      "Lupa: busca rápida de tarefa, hábito, meta, comunidade ou pessoa.",
      "Sininho: avisos de mensagens, elogios, incentivos e comentários.",
      "Bolinha com sua foto: o Eu — Perfil, Geral, Conquistas e Personalização.",
    ],
  },
  {
    icon: Users,
    title: "Juntos e Comunidades",
    body: "Ninguém precisa fazer sozinho. No Juntos ficam as vitórias de quem já fez hoje: um toque manda o parabéns e incentiva a pessoa. Também tem desafios com a turma e jogos de quiz. Nas Comunidades, o fórum é para conversar e o Marketplace para anunciar e achar coisas.",
    bullets: [
      "Compartilhar sua conquista é sempre escolha sua, nunca automático.",
    ],
  },
];

/* Modo Simples (gratuito): o passeio só promete o que está na
   tela — nada de Ranking, planta, baús, selos, desafios, jogos
   ou Marketplace como se já estivessem liberados. O avançado,
   para quem está no Simples, vira a prévia do que entra no
   Completo. */
export const TUTORIAL_MODO_SIMPLES: TutorialStep[] = [
  {
    icon: Heart,
    title: "Uma rede social de incentivo",
    body: "O Seu Ritmo é uma rede social diferente: aqui você não posta para parecer, posta o que você ganhou. Fez o treino, leu as páginas, cumpriu o dia? Isso vira vitória, e a turma incentiva com um toque. Sem ilusões e sem vida perfeita de vitrine — só conquistas reais, do tamanho que elas são.",
    bullets: [
      "Aqui se posta vitória: o que você fez e ganhou, não o que você quer parecer.",
      "Um toque manda o parabéns: incentivar é o gesto central da casa.",
      "Sem comparação e sem cobrança: cada pessoa no seu ritmo.",
    ],
  },
  {
    icon: Flame,
    title: "Check-in: 2 hábitos fecham o dia",
    body: "O gesto central do dia é o check-in: marcar os hábitos do seu combinado. O padrão agora são dois hábitos por dia, personalizável — o mínimo é um (1 hábito só, se você quiser) e o máximo é quantos você quiser; a partir de três, começa a ficar muito hábito e a tela avisa antes. Fechou o check-in, a chama soma o dia e segue acesa: ela não apaga para quem cumpriu o combinado. Marcar além do combinado vira bônus, sem limite.",
    bullets: [
      "Só abrir o aplicativo não conta: check-in é marcar os hábitos do combinado.",
      "O combinado muda no Eu, em Meus hábitos, e na Personalização: padrão dois, mínimo um, máximo quantos você quiser.",
      "Faltou um dia? No dia seguinte o aplicativo pergunta se quer usar um congelamento para segurar a chama.",
    ],
  },
  {
    icon: Sparkles,
    title: "Broto que só cresce, ranking só se quiser",
    body: "Sua evolução é uma planta: Semente, Broto, Mudinha e por aí vai, até a Floresta Amazônica. Ela aparece no card inicial também no Simples, desenhada no estágio real com o nome dele; a página completa da evolução fica no Completo. Ela nunca retroage: falhar um dia não faz o broto voltar, os pontos e os selos ficam. No Simples, o Ranking aparece bloqueado com cadeado no mesmo lugar do card; no Completo, ele não é obrigatório: competição é escolha sua — dá para desativar no topo do Ranking e usar todo o resto sem posição nenhuma no card.",
    bullets: [
      "Chama é constância de dias; planta é crescimento. São duas trilhas separadas.",
      "Desativou a competição, some a posição do card e fica só o broto e a chama, contra você mesmo.",
    ],
  },
  {
    icon: LayoutGrid,
    title: "Apanhado rápido das áreas",
    body: "Um giro rápido pelo aplicativo inteiro, para você saber onde cada coisa mora:",
    bullets: [
      "Hoje: Dia de hoje para fazer e Painel interativo com os painéis em tempo real, minimizados com a informação importante.",
      "Juntos: vitórias da turma para incentivar com um toque, desafios e jogos.",
      "Praça: Comunidades para conversar e Marketplace para anunciar.",
      "Ferramentas: Hábitos, Tarefas, Metas, Finanças, Quadros, Atividades, Foco e Revisão do dia.",
      "Eu, na bolinha do topo: Perfil, Geral, Conquistas e Personalização — onde você ativa ou desativa cada painel.",
      "No fim deste tutorial, você pode escolher uma área e abrir o Saiba mais completo dela, passo a passo detalhado — o Saiba mais é por área, separado deste tutorial inicial.",
    ],
  },
  {
    icon: Sparkles,
    title: "Você começa no Simples, grátis",
    body: "Em cima de tudo fica o botão que alterna os modos: Simples e Completo. Você começa no Simples, gratuito, só com o essencial para pegar o jeito sem se perder. Quando quiser mais, toca em Completo ali mesmo, no topo.",
    bullets: [
      "Simples · grátis: o essencial, sem competição — e subir de nível rende baú com um módulo novo: primeiro a área de baús, depois Atividades, depois a Revisão do dia e, por último, Sua Vida em Semanas.",
      "Completo: libera tudo de uma vez — Ranking, página da planta, selos, desafios, jogos, Marketplace, afiliados, bônus e descontos.",
      "Trocar de modo não apaga nada: seu progresso fica guardado nos dois.",
    ],
  },
  {
    icon: Home,
    title: "A tela Hoje, só o essencial",
    body: "No Simples, a Hoje mostra o alternador igual ao do Completo: Dia de hoje um pouco maior e selecionado, e Painel interativo menor, bloqueado com cadeado e escrito Bloqueado; tocar em qualquer bloqueado abre uma prévia interativa para experimentar a área ali mesmo, com abinha de explicação, sem entrar nela — fechar volta para onde você estava. O card inicial é o mais próximo possível do Completo: chama, Ranking bloqueado com cadeado no mesmo lugar, o broto de verdade no estágio real, Sua Vida em Semanas bloqueada até o baú dela abrir — iconezinho dela na frente do nome completo, cadeado no fim do nome, pertinho, escrito Bloqueado logo depois do cadeado, e os tracinhos embaixo nas cores de cada época da vida, apagados com transparência e sem preenchimento — e o foco do dia. Depois vêm os hábitos e as tarefas para marcar e os 8 atalhos: 4 liberados e 4 bloqueados escritos Bloqueado com cadeado — Marketplace, Afiliados, Ranking e Desafios. Abaixo deles, o cartão dos seus baús para abrir.",
    bullets: [
      "Marcou os hábitos do combinado do dia, a chama ganha o dia sozinha.",
      "No cantinho do cartão da chama fica o Tutorial, para rever este passeio.",
    ],
  },
  {
    icon: List,
    title: "Tudo começa em lista simples",
    body: "Para você não se perder logo de cara, todas as listas do aplicativo já começam no modo simples: a lista simples, só com a caixinha de marcar, o iconezinho e o nome de cada item — nos hábitos, com os tracinhos da sequência embaixo do nome. Vale em Hábitos, Tarefas, Metas, Comunidades e Ferramentas — no Dia de hoje, hábitos e tarefas ficam nos cartões com ícone grande e círculo de marcar. Depois, se quiser ver mais detalhes, é você quem escolhe.",
    bullets: [
      "Logo acima de cada lista ficam os botãozinhos de visualização, lado a lado: um para a lista simples e outro para o cartão com os detalhes. Toque no que você preferir — a troca acontece ali mesmo, sem a tela pular.",
      "Em Ferramentas são três formas: lista simples só com o nome (a que já vem), lista detalhada com explicação e quadradinhos como ícones, 3 por linha.",
      "A escolha fica salva em cada área: trocou numa, as outras continuam como você deixou. Simplificar a tela não é recurso pago: vale desde o grátis.",
    ],
  },
  {
    icon: LayoutGrid,
    title: "O menu de baixo",
    body: "Quatro áreas e um botão no meio. No Simples, cada uma mostra só o principal:",
    bullets: [
      "Hoje: chama, hábitos e tarefas para fazer, atalhos e seus baús abaixo deles.",
      "Juntos: só as Vitórias da turma, para incentivar com um toque.",
      "Comunidades: só o Fórum, para conversar.",
      "Ferramentas: Hábitos, Tarefas, Metas e Finanças.",
      "O Eu não fica embaixo: mora na bolinha com sua foto, no topo da tela.",
    ],
  },
  {
    icon: Plus,
    title: "O botão + laranja",
    body: "O botão redondo no meio do menu cria direto, sem entrar na área antes: hábito, conquista, tarefa, meta, gasto/entrada ou comunidade. Tocou, escolheu, já cai no formulário de criação.",
  },
  {
    icon: Mic,
    title: "O topo da tela",
    body: "Além do botão Simples/Completo, quatro coisas moram lá em cima, sempre à mão:",
    bullets: [
      "Assistente de voz: toque e fale do seu jeito — ele lança para você.",
      "Lupa: busca rápida de tarefa, hábito, meta, comunidade ou pessoa.",
      "Sininho: avisos de mensagens, elogios, incentivos e comentários.",
      "Bolinha com sua foto: o Eu — Perfil e Geral no Simples.",
    ],
  },
  {
    icon: Crown,
    title: "Quando quiser o Completo",
    body: "O Completo é o plano pago no aplicativo real: libera tudo de uma vez — gamificação e competição (Ranking, planta e selos), desafios e jogos no Juntos, o Marketplace nas Comunidades, o programa de afiliados e o direito a bônus e descontos. No gratuito, a área de baús, o Foco do dia, Atividades, a Revisão do dia e Sua Vida em Semanas chegam aos poucos, em baús ao subir de nível — em cada baú você escolhe entre os módulos que faltam o que faz mais sentido para você, e o que sobrar fica para os próximos. Nesta simulação o Completo é uma prévia: toca em Completo no topo para ver tudo, sem cobrança.",
    bullets: [
      "Nada do que você fez no Simples se perde ao trocar de modo.",
      "Dá para voltar ao Simples quando quiser, no mesmo botão do topo.",
    ],
  },
];

/* nível 2 — avançado: como as peças se encaixam, passo a passo */
export const TUTORIAL_AVANCADO: TutorialStep[] = [
  {
    icon: ArrowRightLeft,
    title: "Tudo se comunica",
    body: "O Seu Ritmo não é um monte de telas soltas: é um aplicativo só, todo integrado. Você registra uma coisa uma única vez e ela anda sozinha pelas outras áreas — marca o hábito, a meta avança, a corrente se mantém e os pontos entram. Nada de confirmar a mesma coisa em três lugares.",
    example:
      "Você corre de manhã. A corrida marca o hábito de hoje, avança a meta de correr 5 km, fecha o cartão do quadro e mantém sua chama acesa. Um registro, tudo atualizado.",
  },
  {
    icon: Target,
    title: "Passo 1: fixe suas metas",
    body: "Tudo começa pela meta: é ela que diz para onde você está indo. Dentro de Metas você fixa o que quer alcançar e em quanto tempo — 21 dias para começar e adaptar, 90 dias para acostumar, 1 ano para virar estilo de vida. Se quiser, escreve o seu motivo e monta um plano em passos marcáveis.",
    example:
      "Meta maior: “Correr 5 km sem parar”, em 90 dias. Motivo: “ter fôlego para brincar com minha filha”.",
  },
  {
    icon: Repeat,
    title: "Passo 2: os hábitos nascem da meta",
    body: "Com a meta fixada, você cria os hábitos que vai rastrear para chegar nela: as repetições do dia a dia, com a frequência da semana (todo dia, três vezes por semana, do seu jeito). Cada vez que você marca o hábito feito, a meta ligada avança sozinha — você não precisa atualizar os dois.",
    example:
      "Da meta de correr 5 km nascem os hábitos “Correr” (3x por semana) e “Dormir cedo” (todo dia). Marcou a corrida de hoje, a meta já andou.",
  },
  {
    icon: Flag,
    title: "Passo 3: as tarefas para cumprir",
    body: "Hábito é repetição; tarefa é o que se faz uma vez e pronto. Também a partir da meta, você cria as tarefas que precisa cumprir no caminho. Cada tarefa pode ter o prazo para realizar (quando você quer fazer) e o prazo fatal (o último dia possível), além de etiquetas para achar tudo depois pela busca.",
    example:
      "Para a meta da corrida: “Comprar um tênis” e “Marcar exame médico” são tarefas — faz uma vez, marca feita e sai da frente.",
  },
  {
    icon: LayoutGrid,
    title: "A matriz: urgente ou importante?",
    body: "Suas tarefas ficam organizadas numa matriz de quatro caixas, por um critério que você mesmo determina para cada uma: é urgente? É importante? Para decidir, duas perguntas ajudam: “se eu não fizer hoje, dá problema?” (urgência) e “isso me aproxima da minha meta?” (importância).",
    bullets: [
      "Fazer imediatamente (vermelho): urgente e importante.",
      "Agendar (laranja): importante, mas sem pressa — marque um dia e proteja esse tempo.",
      "Delegar (amarelo): urgente, mas outra pessoa pode fazer.",
      "Descartar (cinza): nem urgente, nem importante — pode sair da sua cabeça.",
    ],
  },
  {
    icon: MessagesSquare,
    title: "Quadros: seu CRM de etapas",
    body: "A mesma tarefa também pode andar pelos Quadros, que funcionam como um CRM: cartões que você movimenta de etapa conforme a coisa anda. O quadro já nasce com A fazer, Fazendo e Feito — e você cria as etapas que quiser, com nome e cor próprios. Não é cópia: é a mesma tarefa em duas visões. Concluiu num lugar, concluiu nos dois.",
    example:
      "Esperando resposta de alguém? Crie a etapa “Aguardando” e arraste o cartão para lá. Quando a resposta chegar, mova para Fazendo e depois Feito.",
  },
  {
    icon: Footprints,
    title: "Atividades ligadas a tudo",
    body: "Corrida, treino, caminhada, pedal: em Atividades você registra o que fez, e a atividade pode estar vinculada ao hábito, à meta e até a um cartão do quadro. Ao registrar, ela confirma tudo de uma vez — marca o hábito de hoje, avança a meta e fecha o cartão. Se quiser, vira vitória no Juntos para a turma incentivar.",
    bullets: [
      "Sem vínculo nenhum também funciona: a atividade fica registrada do mesmo jeito.",
    ],
  },
  {
    icon: Activity,
    title: "Strava confirma sozinho",
    body: "Se a atividade estiver conectada com o Strava, você nem precisa registrar: ele detecta o treino e confirma automaticamente aqui dentro. A atividade entra, marca o hábito do dia, avança a meta ligada e fecha o cartão do quadro — e ainda rende os pontos de prova do Strava. Em Atividades dá para conectar, desconectar e sincronizar na hora.",
    example:
      "Você só corre e guarda o celular. Quando abrir o Seu Ritmo, a corrida já está lá e tudo já está marcado.",
  },
  {
    icon: Flame,
    title: "Não quebre a corrente",
    body: "A corrente é a sua sequência de constância, e ela aparece de dois jeitos. A chama, no topo da Hoje, conta os dias seguidos de check-in. E cada hábito tem seus tracinhos: um para cada semana, embaixo do nome. Tracinho verde, semana completa; laranja, semana em curso; vermelho, uma semana que falhou. A ideia é simples: não quebre a corrente — faça um pouquinho hoje para o tracinho da semana ficar verde.",
    bullets: [
      "Check-in não é só abrir o app: é marcar os hábitos do combinado do dia. Ao cumprir, o check-in confirma sozinho, sem botão extra, e a chama ganha o dia.",
      "A chama tem nome próprio, de constância: Faísca, Fazedor, Constante... até o Deus da Constância. Separado da planta (Broto, Mudinha...), que é o seu crescimento.",
      "Faltou um dia? Nada é gasto sozinho: no dia seguinte o app pergunta se você quer usar um congelamento para segurar a chama, mostrando quantos restam: são 2 por mês e +1 guardado a cada baú aberto — quantos você tem fica na página da chama. Em breve, um amigo também vai poder mandar um para você. Usando, cumprir o dia repara tudo; não usando — ou sem congelamento — a chama apaga e os dias zeram, mas planta, pontos e selos ficam.",
      "Se quebrar, sem culpa: o histórico fica, a planta e os pontos ficam, e a corrente recomeça a se formar.",
    ],
  },
  {
    icon: MessageCircle,
    title: "Perguntas frequentes",
    body: "Toque numa pergunta para abrir a resposta. E se a sua dúvida não estiver aqui, toque no Assistente de voz no topo da tela e pergunte falando — ele responde e ainda faz por você.",
    faq: true,
  },
];

export const TUTORIAL_FAQ: { q: string; a: string }[] = [
  {
    q: "Basta abrir o app para fazer o check-in?",
    a: "Não. Só entrar não conta. O check-in é marcar os hábitos do combinado do dia: o padrão são dois hábitos que você se propôs por dia para a chama ficar acesa, e dá para mudar esse número no Eu, aba Perfil, em Meus hábitos, e na Personalização — mínimo de um (1 hábito só, se você quiser) e máximo de quantos você quiser; a partir de três, começa a ficar muito hábito e a tela avisa antes. Ao cumprir o combinado, o check-in confirma sozinho — não tem botão extra para apertar — e a chama soma o dia. Se o dia escapar, no dia seguinte o app pergunta se você quer usar um congelamento para segurar a chama (são 2 por mês e +1 guardado a cada baú aberto; quantos você tem fica na página da chama); se não usar, ou se não tiver congelamento, ela apaga e os dias seguidos zeram, mas planta, pontos e selos continuam.",
  },
  {
    q: "A chama e a planta são a mesma coisa?",
    a: "Não: são duas trilhas que sobem juntas nos pontos. A planta (Semente, Broto, Mudinha... até a Floresta Amazônica) mostra o seu crescimento. A chama tem nome próprio, de constância e foco: Faísca, Fazedor, Constante, Persistente, Disciplinado, Imparável, Guardião da Chama, Mestre do Foco, Lenda da Constância, Mito da Constância, Deus do Foco e, no topo, Deus da Constância.",
  },
  {
    q: "Por que as listas começam tão simples?",
    a: "Porque esse é o padrão do aplicativo: as listas das áreas já começam em lista simples, só com a caixinha de marcar, o iconezinho e o nome — nos hábitos, com os tracinhos embaixo. É para você enxergar o essencial sem se perder. Se preferir ver os detalhes, toque no botãozinho de visualização logo acima da lista e troque para o cartão detalhado (em Ferramentas também tem os quadradinhos). A escolha fica salva em cada área, e dá para voltar para a lista simples quando quiser, no mesmo botãozinho.",
  },
  {
    q: "Preciso criar a meta antes do hábito?",
    a: "Não é obrigatório, mas é o caminho mais fácil: a meta dá o rumo e os hábitos nascem dela já ligados. Hábito solto também funciona, e dá para ligar a uma meta depois, quando quiser.",
  },
  {
    q: "Falhei um dia. Perdi tudo?",
    a: "Não. No dia seguinte o app pergunta: você falhou ontem, quer usar um congelamento? São 2 por mês e +1 guardado a cada baú aberto, e ele mostra quantos restam — quantos você tem fica na página da chama. Em breve, um amigo também vai poder mandar um para você. Usando um, a corrente fica e cumprir o dia repara; não usando, ela recomeça — mas seus pontos, sua planta e seu histórico continuam, sem culpa.",
  },
  {
    q: "A tarefa na matriz e no quadro é duplicada?",
    a: "Não: é a mesma tarefa em duas visões. A matriz mostra a prioridade (urgente e importante), o quadro mostra a etapa (A fazer, Fazendo, Aguardando, Feito). Mexeu num lugar, reflete no outro na hora.",
  },
  {
    q: "Não uso Strava. E aí?",
    a: "Sem problema: você registra a atividade na mão em Atividades, em segundos, e ela marca hábito, meta e cartão do mesmo jeito. O Strava só automatiza esse registro para quem já usa.",
  },
  {
    q: "O que as outras pessoas veem de mim?",
    a: "Só o que você escolher compartilhar: suas vitórias no Juntos e seu perfil público. Finanças, metas e hábitos são privados e nunca aparecem para os outros.",
  },
  {
    q: "Como revejo este tutorial inicial?",
    a: "Toque em Tutorial no cantinho do card inicial da Hoje, ou vá no Eu, Personalização, Tutorial inicial de novo. Ele sempre começa pelo simples e, no fim, oferece o avançado ou o Saiba mais completo da área que você escolher.",
  },
];


/* completo por área escolhida (20/12/2026): no fim do Saiba
   mais simples, a pessoa escolhe uma área e vê o passo a passo
   detalhado só dela, sem precisar passar pelo avançado inteiro */
export type AreaGuide = {
  id: string;
  label: string;
  icon: LucideIcon;
  steps: { heading: string; body: string }[];
};

export const GUIAS_POR_AREA: AreaGuide[] = [
  {
    id: "hoje",
    label: "Hoje e Painel",
    icon: Home,
    steps: [
      { heading: "Dia de hoje é a tela de fazer", body: "Chama em cima, hábitos e tarefas para marcar e atalhos embaixo. Marque o check de cada hábito feito: fechando o combinado do dia (padrão dois, mínimo um, máximo quantos você quiser), o check-in confirma sozinho e a chama segue acesa." },
      { heading: "Painel interativo é a central em tempo real", body: "Toque em Painel interativo no alternador do topo. Em cima fica a explicação simples com o primeiro painel integrado a ela, num bloco só e sempre aberto — de partida o Cumprimento de hábitos: o percentual grande é quantas das marcações combinadas da semana já foram feitas, e em cada hábito o “Falta %” mostra o que falta para fechar a semana dele, com check em cada bloquinho." },
      { heading: "Painéis minimizados com a informação importante", body: "Embaixo do bloco inicial, os outros painéis ficam minimizados numa barrinha com o número que importa — financeiro com entrou, gastou, percentual e a categoria que mais pesou no mês; hábitos com quantos faltam; prazo fatal mais perto. Toque na barrinha para expandir o detalhe completo daquele painel, com números, lista e ações ali mesmo, e na setinha para minimizar de volta." },
      { heading: "Reordenar, personalizar e desativar", body: "No botão Reordenar, direto no Painel, os painéis de baixo ganham setas para mover para cima ou para baixo, salvo na hora; o do início fica fixado junto da explicação. No fim do Painel, Personalizar painéis leva à Personalização, em Painéis da tela inicial, onde dá para trocar qual painel fica fixado no início — o anterior volta para os minimizados —, ativar ou desativar cada painel e reordenar também por lá." },
    ],
  },
  {
    id: "habitos",
    label: "Hábitos e chama",
    icon: Repeat,
    steps: [
      { heading: "Criar um hábito", body: "Toque no + laranja e escolha Hábito, ou abra Ferramentas, Hábitos. Dê nome, ícone e a frequência da semana: todo dia, três vezes por semana ou dias escolhidos." },
      { heading: "Marcar o dia", body: "No Dia de hoje, toque no check do hábito feito. Os tracinhos embaixo do nome mostram as semanas: verde completa, laranja em curso, vermelho falhou." },
      { heading: "Fechar o check-in", body: "Marcando os hábitos do combinado (padrão dois por dia, mínimo um, máximo quantos você quiser; a partir de três começa a ficar muito hábito), o check-in fecha sozinho e a chama soma o dia sem apagar. Além do combinado é bônus." },
      { heading: "Se falhar um dia", body: "No dia seguinte o aplicativo pergunta se quer usar um congelamento (2 por mês e +1 por baú) para segurar a chama. A planta nunca retroage: pontos e selos ficam de qualquer jeito." },
    ],
  },
  {
    id: "metas",
    label: "Metas",
    icon: Target,
    steps: [
      { heading: "Criar a meta", body: "Toque no + e escolha Meta, ou abra Ferramentas, Metas. Escreva onde quer chegar e o prazo: 21, 90 ou 365 dias. Se quiser, o aplicativo monta um plano com você." },
      { heading: "Ligar o hábito", body: "A meta é onde quer chegar; o hábito é o gesto com check no dia. Podem ter o mesmo nome: meta e hábito Parar de fumar, por exemplo, mais hábitos secundários dos gatilhos, como Café sem cigarro e Evitar álcool. Se nenhum hábito estiver ligado, o formulário cria um com o nome da meta, 7 vezes por semana." },
      { heading: "Ritual diário não marca check", body: "Quando o plano é um ritual, ele aparece em azul, como roteiro para repetir a cada dia, sem caixa de marcar. O check é sempre do hábito ligado, marcado na Hoje ou em Hábitos." },
      { heading: "Acompanhar", body: "Cada check do hábito ligado faz a meta andar sozinha. Toque na meta para abrir a página dela sem a tela pular: você fica onde clicou." },
    ],
  },
  {
    id: "tarefas",
    label: "Tarefas e Quadros",
    icon: Flag,
    steps: [
      { heading: "Criar a tarefa", body: "Toque no + e escolha Tarefa. Dê nome, prazo para realizar e, se houver, prazo fatal: o último dia possível." },
      { heading: "Matriz de prioridade", body: "Classifique: urgente e importante é Fazer imediatamente; importante sem pressa é Agendar; urgente que outro pode fazer é Delegar; nem um nem outro é Descartar." },
      { heading: "Quadros como etapas", body: "A mesma tarefa anda pelos Quadros: A fazer, Fazendo, Feito e as etapas que você criar, como Aguardando. Concluiu num lugar, concluiu nos dois." },
      { heading: "Concluir", body: "Toque no check laranja da tarefa. Ela sai da lista e fica guardada na página das tarefas concluídas, pelo link abaixo da matriz, com filtro por mês, etiqueta, classificação e área." },
    ],
  },
  {
    id: "juntos",
    label: "Juntos",
    icon: Users,
    steps: [
      { heading: "Vitórias da turma", body: "Quem já fez hoje aparece aqui. Um toque manda o parabéns: incentivar é o gesto central desta rede social de incentivo." },
      { heading: "Compartilhar a sua", body: "Ao marcar um hábito, toque em Compartilhar se quiser que vire vitória. Nunca é automático: compartilhar é sempre escolha sua." },
      { heading: "Desafios e jogos", body: "Desafios são combinados por tempo com a turma; Jogos são duelos de quiz. Trocar de parte não faz a tela subir: você fica onde clicou." },
    ],
  },
  {
    id: "praca",
    label: "Praça",
    icon: MessagesSquare,
    steps: [
      { heading: "Comunidades", body: "Entre numa comunidade para conversar no fórum, responder enquetes e acompanhar os tópicos. Abrir e voltar mantém você onde estava na lista." },
      { heading: "Marketplace", body: "Anuncie e ache coisas com a turma. No topo da Praça você escolhe entre Comunidades e Marketplace, sem a tela pular." },
    ],
  },
  {
    id: "ferramentas",
    label: "Ferramentas e Finanças",
    icon: LayoutGrid,
    steps: [
      { heading: "A caixa de ferramentas", body: "Hábitos, Tarefas, Metas, Finanças, Quadros, Atividades, Foco rápido e Revisão do dia. Cada ferramenta abre com explicação rápida no topo e o botão Saiba mais no canto, com o detalhe completo dela." },
      { heading: "Finanças do mês", body: "Lance entradas e saídas pelo + ou em Finanças. O painel financeiro da Hoje mostra quanto entrou, quanto gastou, o percentual do que entrou já saiu no mês e a categoria que mais pesou — é nela que mexer faz diferença." },
      { heading: "Atividades e Strava", body: "Registre corrida, treino ou caminhada e ela confirma hábito, meta e cartão de uma vez. Com o Strava conectado, confirma sozinho." },
      { heading: "Revisão do dia", body: "À noite, feche o dia com energia, humor e o planejado para amanhã. Vale pontos e deixa o próximo passo escrito." },
    ],
  },
  {
    id: "ranking",
    label: "Ranking e planta",
    icon: Crown,
    steps: [
      { heading: "Planta que nunca retroage", body: "Semente, Broto, Mudinha, Galhinho, Ramo e por aí vai, até a Floresta Amazônica. Subir de estágio libera baú no gratuito. Falhar não faz a planta voltar: evolução não retroage." },
      { heading: "Ranking não é obrigatório", body: "Competição é escolha sua. No topo do Ranking fica a opção de desativar: some a posição do card da Hoje e fica só o broto e a chama, contra você mesmo. Dá para reativar quando quiser." },
      { heading: "Chama e planta são trilhas separadas", body: "A chama conta dias seguidos de check-in e tem nomes de constância. A planta mostra crescimento. As duas sobem com os seus pontos, cada uma no seu ritmo." },
    ],
  },
  {
    id: "eu",
    label: "Eu e Personalização",
    icon: Sparkles,
    steps: [
      { heading: "A bolinha do topo", body: "Toque na sua foto no topo para abrir o Eu: Perfil, Geral, Conquistas e Personalização. O perfil público nunca mostra finanças, metas nem hábitos." },
      { heading: "Personalização", body: "Aqui você ativa ou desativa cada painel da tela inicial, escolhe atalhos, etiquetas, opções do botão + e o combinado do check-in: padrão dois hábitos, mínimo um (1 só, se quiser), máximo quantos você quiser." },
      { heading: "Tutorial inicial é separado", body: "O tutorial inicial fica no cantinho do cartão da chama, no Dia de hoje, ou no Eu, em Tutorial inicial de novo. Já o Saiba mais é por área: cada área tem o seu botãozinho no canto, com o completo dela." },
    ],
  },
];

export function TutorialPrimeiroAcesso({
  onClose,
  simpleMode,
}: {
  onClose: () => void;
  simpleMode: boolean;
}) {
  /* começa no simples; a pergunta do fim abre o avançado */
  const [phase, setPhase] = useState<"simples" | "pergunta" | "avancado" | "area">("simples");
  const [areaGuideId, setAreaGuideId] = useState<string | null>(null);
  const areaGuide = GUIAS_POR_AREA.find((g) => g.id === areaGuideId) ?? null;
  const [step, setStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const steps =
    phase === "avancado"
      ? TUTORIAL_AVANCADO
      : simpleMode
        ? TUTORIAL_MODO_SIMPLES
        : TUTORIAL_SIMPLES;
  const current = steps[step] ?? steps[0]!;
  const last = step === steps.length - 1;
  const levelLabel =
    phase === "avancado"
      ? simpleMode
        ? "O que entra no Completo"
        : "Tutorial avançado"
      : simpleMode
        ? "Modo Simples"
        : "Tutorial simples";
  /* no Simples, as respostas que citam planta/Personalização
     viram a explicação honesta do que fica para o Completo */
  const faqItems = simpleMode
    ? TUTORIAL_FAQ.map((item) =>
        item.q === "A chama e a planta são a mesma coisa?"
          ? {
              q: "E a planta, o Ranking e os baús?",
              a: "Planta, Ranking e selos são do Modo Completo, junto de desafios, jogos, Marketplace, afiliados, bônus e descontos. Mas baú o gratuito também tem, embaixo na Hoje: subir de estágio rende um baú e, ao abrir, você escolhe entre os módulos que ainda faltam — área de baús, Foco do dia, Atividades, Revisão do dia e Sua Vida em Semanas — o que faz mais sentido para você; o que sobrar fica para os próximos baús. Ranking, Marketplace e afiliados não entram nessa escolha: são só do Completo. Seu progresso continua guardado ao trocar de modo.",
            }
          : item.q === "Como revejo este tutorial inicial?"
            ? {
                q: item.q,
                a: "Toque em Tutorial no cantinho do cartão da chama, no Dia de hoje, ou vá no Eu, aba Geral, em Tutorial inicial. Ele sempre começa pelo Modo Simples e, no fim, mostra o que entra no Completo.",
              }
            : item.q === "Falhei um dia. Perdi tudo?"
              ? {
                  q: item.q,
                  a: "Não. No dia seguinte o app pergunta: você falhou ontem, quer usar um congelamento? São 2 por mês e +1 guardado a cada baú aberto, e ele mostra quantos restam — quantos você tem fica na página da chama. Em breve, um amigo também vai poder mandar um para você. Usando um, a corrente fica e cumprir o dia repara; não usando, ela recomeça — mas seu histórico continua, sem culpa.",
                }
              : item,
      )
    : TUTORIAL_FAQ;
  const Icon = phase === "pergunta" ? BookOpen : phase === "area" && areaGuide ? areaGuide.icon : current.icon;

  const goAdvanced = () => {
    setPhase("avancado");
    setStep(0);
    setOpenFaq(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 px-4 pb-28 pt-6"
      role="dialog"
      aria-modal="true"
      aria-label={
        phase === "pergunta"
          ? "Fim do tutorial simples: quer aprender mais no tutorial avançado ou escolher uma área para o Saiba mais dela?"
          : phase === "area" && areaGuide
            ? `Saiba mais completo de ${areaGuide.label}, passo a passo detalhado`
            : `${levelLabel}, passo ${step + 1} de ${steps.length}: ${current.title}`
      }
    >
      <div className="anim-rise flex max-h-[calc(100dvh-9rem)] w-full max-w-[430px] flex-col rounded-[28px] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-[var(--dim)]">
            {phase === "pergunta"
              ? `${levelLabel} · fim`
              : phase === "area" && areaGuide
                ? `Completo · ${areaGuide.label}`
                : `${levelLabel} · Passo ${step + 1} de ${steps.length}`}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={phase === "area" ? "Fechar o Saiba mais da área" : phase === "avancado" ? "Fechar o tutorial" : "Pular o tutorial inicial"}
            className="flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[var(--dim)]"
          >
            {phase === "avancado" || phase === "area" ? "Fechar" : "Pular tutorial"}
          </button>
        </div>
        <div
          className="mt-2 flex gap-1.5"
          role="progressbar"
          aria-label={
            phase === "pergunta"
              ? "Progresso do tutorial simples: concluído"
              : `Progresso do ${levelLabel.toLowerCase()}: passo ${step + 1} de ${steps.length}`
          }
          aria-valuenow={phase === "pergunta" ? steps.length : step + 1}
          aria-valuemin={1}
          aria-valuemax={steps.length}
        >
          {steps.map((item, i) => (
            <span
              key={item.title}
              aria-hidden
              className={`h-1.5 flex-1 rounded-full ${
                phase === "pergunta" || i <= step ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"
              }`}
            />
          ))}
        </div>

        <div key={`${phase}-${step}`} className="min-h-0 flex-1 overflow-y-auto">
          <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Icon size={26} strokeWidth={2.2} aria-hidden />
          </span>
          {phase === "area" && areaGuide ? (
            <>
              <h2
                className="mt-3 text-2xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {areaGuide.label}, completo
              </h2>
              <ol className="mt-3 space-y-3">
                {areaGuide.steps.map((guideStep, i) => (
                  <li key={guideStep.heading} className="flex gap-3">
                    <span
                      aria-hidden
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-extrabold text-[var(--accent)]"
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-bold">
                        {guideStep.heading}
                      </span>
                      <span className="mt-0.5 block text-base leading-relaxed text-[var(--dim)]">
                        {guideStep.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : phase === "pergunta" ? (
            <>
              <h2
                className="mt-3 text-2xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Quer aprender mais?
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                {simpleMode
                  ? "Você já conhece o Modo Simples. A próxima parte mostra o que entra quando você ativar o Completo no botão do topo: gamificação e competição, quadros, atividades e Strava, desafios, jogos e Marketplace — com perguntas frequentes no fim. É prévia: nada muda na sua tela até você tocar em Completo."
                  : "Você já conhece a tela. O tutorial avançado explica, com calma e exemplos, como tudo se encaixa: metas primeiro, hábitos e tarefas nascendo delas, a matriz de urgência e importância, os quadros como CRM, atividades e Strava confirmando sozinhos e o não quebre a corrente — com perguntas frequentes no fim."}
              </p>
              <p className="mt-4 text-base font-bold">
                Ou escolha uma área para abrir o Saiba mais dela, completo, passo a passo
                detalhado:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {GUIAS_POR_AREA.map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => {
                      setAreaGuideId(guide.id);
                      setPhase("area");
                    }}
                    aria-label={`Ver o Saiba mais completo de ${guide.label}, passo a passo detalhado`}
                    className="flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3.5 text-sm font-extrabold text-[var(--accent)] ring-1 ring-[var(--border)]"
                  >
                    <guide.icon size={16} aria-hidden /> {guide.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2
                className="mt-3 text-2xl font-extrabold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {current.title}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">{current.body}</p>
              {current.bullets && (
                <ul className="mt-3 space-y-2">
                  {current.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2 text-base leading-relaxed">
                      <Check
                        size={18}
                        strokeWidth={3}
                        aria-hidden
                        className="mt-0.5 shrink-0 text-[var(--accent)]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
              {current.example && (
                <p className="mt-3 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-sm leading-relaxed text-[var(--dim)]">
                  <span className="font-extrabold text-[var(--gold)]">Exemplo: </span>
                  {current.example}
                </p>
              )}
              {current.faq && (
                <div className="mt-3 space-y-2">
                  {faqItems.map((item, i) => {
                    const open = openFaq === i;
                    return (
                      <div
                        key={item.q}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(open ? null : i)}
                          aria-expanded={open}
                          aria-label={`${open ? "Fechar" : "Abrir"} a resposta: ${item.q}`}
                          className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-base font-bold"
                        >
                          <span>{item.q}</span>
                          {open ? (
                            <ChevronUp size={18} aria-hidden className="shrink-0 text-[var(--accent)]" />
                          ) : (
                            <ChevronDown size={18} aria-hidden className="shrink-0 text-[var(--accent)]" />
                          )}
                        </button>
                        {open && (
                          <p className="px-4 pb-3 text-base leading-relaxed text-[var(--dim)]">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {phase === "simples" && step === 0 && (
                <button
                  type="button"
                  onClick={goAdvanced}
                  aria-label={
                    simpleMode
                      ? "Já conheço a tela: ir direto ao que entra no Completo"
                      : "Já conheço a tela: ir direto ao tutorial avançado"
                  }
                  className="mt-4 flex min-h-11 items-center text-sm font-bold text-[var(--accent)]"
                >
                  {simpleMode
                    ? "Já conheço a tela — ir direto ao que entra no Completo"
                    : "Já conheço a tela — ir direto ao tutorial avançado"}
                </button>
              )}
            </>
          )}
        </div>

        <div className="mt-5 flex gap-2.5">
          {phase === "area" ? (
            <>
              <button
                type="button"
                onClick={() => setPhase("pergunta")}
                aria-label="Voltar para escolher outra área do Saiba mais"
                className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--surface-2)] px-4 text-base font-bold"
              >
                Outra área
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar e começar a usar"
                className="btn-primary flex min-h-11 flex-1 items-center justify-center rounded-full px-4 text-base font-extrabold"
              >
                Começar
              </button>
            </>
          ) : phase === "pergunta" ? (
            <>
              <button
                type="button"
                onClick={onClose}
                aria-label="Não, obrigado: concluir e começar a usar"
                className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--surface-2)] px-4 text-base font-bold"
              >
                Começar agora
              </button>
              <button
                type="button"
                onClick={goAdvanced}
                aria-label={
                  simpleMode
                    ? "Sim, quero ver o que entra no Completo"
                    : "Sim, quero o tutorial avançado"
                }
                className="btn-primary flex min-h-11 flex-1 items-center justify-center rounded-full px-4 text-base font-extrabold"
              >
                {simpleMode ? "O que entra no Completo" : "Tutorial avançado"}
              </button>
            </>
          ) : (
            <>
              {(step > 0 || phase === "avancado") && (
                <button
                  type="button"
                  onClick={() => {
                    if (step > 0) setStep(step - 1);
                    else setPhase("pergunta");
                  }}
                  aria-label={
                    step > 0
                      ? "Voltar ao passo anterior do tutorial"
                      : "Voltar à pergunta do fim do tutorial simples"
                  }
                  className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--surface-2)] px-4 text-base font-bold"
                >
                  Voltar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!last) setStep(step + 1);
                  else if (phase === "simples") setPhase("pergunta");
                  else onClose();
                }}
                aria-label={
                  !last
                    ? "Ir para o próximo passo do tutorial"
                    : phase === "simples"
                      ? "Terminar o tutorial simples"
                      : "Concluir o tutorial avançado e começar"
                }
                className="btn-primary flex min-h-11 flex-1 items-center justify-center rounded-full px-4 text-base font-extrabold"
              >
                {!last ? "Próximo" : phase === "simples" ? "Continuar" : "Começar"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
