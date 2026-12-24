/* Simulação — o que é fictício, onde mora e como sai.

   Esta simulação é um protótipo funcional para aprovar fluxo e
   telas com o sócio. Regra real (pontos, corrente, modos,
   liberação progressiva, prazos) e dado de exemplo moram em
   arquivos separados sempre que deu: quem for programar o
   aplicativo real apaga o que está listado aqui e liga usuários
   de verdade, sem desmontar o resto.

   Como reconhecer: arquivo ou constante com "exemplo", "seed" ou
   "simulação" no nome/comentário, e selo "prévia do app real" ou
   "Em breve" na tela onde a pessoa decide. Nada de exemplo se
   apresenta como dado real da pessoa.

   ATENÇÃO — interação humana NÃO é simulação: Comunidades,
   Marketplace, mensagens privadas e Juntos são áreas de pessoas
   reais no aplicativo real e ficam na exportação (telas, regras,
   fluxos e tabelas). Fictício aqui é só o conteúdo de exemplo
   listado abaixo; no real, essas áreas ligam contas de verdade,
   com login, moderação e privacidade.

   ATENÇÃO — o modo "Simulação" é só daqui: a pílula "Simulação"
   no cartão da chama, na Hoje (settings.liveSimulation), que ao
   clicar liga/desliga as respostas das pessoas fictícias, só
   existe rodando neste protótipo, aqui no Muse. Essa função NÃO
   vai existir no aplicativo real e não deve ser refletida nem
   recriada a partir do arquivo de exportação — nem o botão, nem
   o modo, nem o campo liveSimulation, nem respostas automáticas
   de pessoas inventadas. No aplicativo real, quem responde é
   gente de verdade. (Esclarecimento do Maurício, 20/12/2026.) */

export interface PecaDeSimulacao {
  /* arquivo onde mora */
  onde: string;
  /* o que é fictício ali */
  oQue: string;
  /* o que entra no lugar no aplicativo real */
  noReal: string;
}

export const PECAS_DE_SIMULACAO: PecaDeSimulacao[] = [
  {
    onde: "areas/hoje-bloco-corrente.tsx (pílula \"Simulação\") + areas/app-acoes-sociais.ts (toggleLiveSimulation) + settings.liveSimulation",
    oQue: "Modo Simulação do protótipo: clicar na pílula no cartão da chama, na Hoje, liga/desliga as respostas das pessoas fictícias. Só roda aqui, neste protótipo no Muse.",
    noReal: "Some inteiro e não deve ser refletida nem recriada a partir do arquivo de exportação: no aplicativo real não há botão, modo nem campo liveSimulation — quem responde é gente de verdade.",
  },
  {
    onde: "areas/simulacao-estado.ts",
    oQue: "Estado inicial de exemplo (DEFAULT_STATE: hábitos, tarefas, finanças, pessoas) e leitura do estado salvo (parseState).",
    noReal: "Conta nova nasce vazia (com Saiba mais); leitura vira consulta às tabelas por área. Manter: estado antigo sempre abre.",
  },
  {
    onde: "areas/pessoas.tsx",
    oQue: "Pessoas fictícias, postagens, mensagens privadas de exemplo e depoimentos.",
    noReal: "Usuários reais, posts, messages e testimonials.",
  },
  {
    onde: "areas/simulacao-interacao.ts",
    oQue: "Ritmo e respostas das pessoas fictícias: só respondem ao que a pessoa faz (mensagem, parabéns, comentário, vitória compartilhada, tópico onde participou), uma vez e com contexto — sem mensagem espontânea nem enxurrada.",
    noReal: "Some inteiro: quem responde é gente de verdade, pelo servidor. Nenhuma regra do produto mora aqui.",
  },
  {
    onde: "areas/comunidades-exemplos.ts + areas/categorias.tsx (SEED_TOPIC_SUBJECTS)",
    oQue: "Comunidades, tópicos, comentários e enquetes de exemplo do fórum.",
    noReal: "Conteúdo criado pelas pessoas; comunidade inicial pode nascer como conteúdo editorial, rotulado.",
  },
  {
    onde: "areas/marketplace-regras.ts (seedMarketplaceListings)",
    oQue: "Anúncios de exemplo do Marketplace.",
    noReal: "Anúncios de usuários e empresas verificadas, com moderação.",
  },
  {
    onde: "areas/desafios-regras.ts (seedChallenges) + areas/jogos.tsx (QUIZ_BANK)",
    oQue: "Desafios de exemplo e banco de perguntas do quiz.",
    noReal: "Desafios criados pelas pessoas; perguntas como conteúdo versionado no servidor.",
  },
  {
    onde: "areas/atividades-tipos.ts (STRAVA_SEED_ACTIVITIES)",
    oQue: "Atividades reais do Maurício semeadas uma vez como \"Strava conectado\" (fonte no DATA-PLAN.md).",
    noReal: "Sincronização do Strava por OAuth/webhook; conta nova começa sem atividade.",
  },
  {
    onde: "areas/conectores.ts (exampleCalendarEvents/exampleSheetRows)",
    oQue: "Compromissos e gastos de exemplo ao conectar Google Agenda/Sheets.",
    noReal: "OAuth e leitura da conta da pessoa. A importação por arquivo (.ics/CSV) já é real e fica.",
  },
  {
    onde: "areas/foco.ts (seedFocusSessions), areas/revisao-regras.ts (seedReviews), areas/etiquetas.tsx (SEED_*_LABELS), areas/pessoas-reconhecimento.tsx (SEED_COMPLIMENTS)",
    oQue: "Histórico de exemplo de foco, revisão, etiquetas em itens e elogios recebidos.",
    noReal: "Histórico só do que a pessoa fez; etiqueta básica continua como padrão de sistema.",
  },
  {
    onde: "areas/simulacao-virada-dia.ts + areas/simulacao-respostas.ts (avançar dia/semana, respostas das pessoas fictícias, simulação viva)",
    oQue: "Relógio da simulação (simDate), reação social calada na virada do dia (elogio só pelo dia fechado, comentário só em tópico onde a pessoa participou) e cobrança por timer com o aplicativo aberto.",
    noReal: "Relógio de verdade no fuso da pessoa; interação vem de gente; cobrança vira push agendado no servidor.",
  },
  {
    onde: "Eu → Geral → Minha conta (conexões, assinatura, notificações)",
    oQue: "Conectar, assinar e ativar notificações são prévia rotulada: nada cobra, envia ou sai do aparelho.",
    noReal: "Contratos em areas/conexoes.ts: OAuth, webhook de pagamento, push do servidor.",
  },
  {
    onde: "areas/simulacao-cenarios.tsx",
    oQue: "Cenários de teste do protótipo (Eu → Geral → Simulação): atalhos que arrumam o estado para a regra difícil aparecer — domingo do baú surpresa, primeiro baú esperando, perto de subir de nível, ontem escapou. Nenhuma regra do produto mora aqui.",
    noReal: "Some inteiro na exportação: no aplicativo real não há cenário, a regra aparece jogando. Os testes das regras (tests/) ficam.",
  },
  {
    onde: "client/src/assets/post-*.jpg",
    oQue: "Fotos das postagens das pessoas fictícias (fonte de cada uma no DATA-PLAN.md).",
    noReal: "Foto enviada pela pessoa, guardada como arquivo próprio com chave na postagem.",
  },
];

/* Verdadeiro nesta entrega: é simulação. No aplicativo real esta
   constante não existe; quem decide prévia é a assinatura no
   servidor, não uma flag no cliente. */
export const EH_SIMULACAO = true;
