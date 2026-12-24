/* Modelo de dados — mapa do estado único da simulação para o
   banco externo do aplicativo real.

   Hoje tudo mora num registro único versionado (`SimState`, em
   areas/estado.ts), salvo pela ação `saveSimulationState`. Este arquivo é o
   contrato de saída: cada campo do estado pertence a uma área,
   vira uma tabela (ou coluna) nomeada e tem dono, relação e
   regra de privacidade. Quem for programar o aplicativo real
   cria as tabelas daqui, sem precisar adivinhar como os dados se
   relacionam — e sem mudar nome de campo na tela.

   Regras que valem para todas as tabelas:
   - Toda linha de pessoa tem `user_id` e só o dono lê/escreve,
     salvo o que é público por desenho (postagem, perfil público,
     anúncio, tópico). Finanças, metas e hábitos NUNCA aparecem
     no perfil público.
   - Id é gerado no servidor (uuid). Os ids de texto da simulação
     ("h1", "strava-2026-12-16") são só da simulação.
   - Dia é `date` no fuso da pessoa (America/Sao_Paulo no
     lançamento); instante é `timestamptz`. "Hoje" nunca é a data
     do servidor em UTC.
   - Ponto não é coluna solta: é lançamento em `point_entries`
     (quem ganhou, por quê, quanto, quando), e os totais
     (semana/mês/passe/planta) são soma/derivados. Assim bônus
     não desbloqueia passe e apagar a chama não zera o mês.
   - Foto é arquivo em armazenamento próprio; a linha guarda só
     a chave (`photo_key`). Nunca base64 dentro da tabela.
   - Excluir conta apaga ou anonimiza tudo da pessoa, inclusive
     arquivos; denúncia e bloqueio sobrevivem anonimizados para
     moderação, pelo prazo da política de privacidade. */

export interface EntidadeDoModelo {
  /* área dona (arquivo em client/src/areas/) */
  area: string;
  /* campos do SimState que pertencem a esta entidade */
  camposDoEstado: string[];
  /* tabelas no banco externo */
  tabelas: string[];
  /* como se liga às outras entidades */
  relacoes: string;
  /* quem pode ler */
  privacidade: "privado" | "publico" | "misto";
  /* observação de migração, quando houver */
  nota?: string;
}

export const MODELO_DE_DADOS: EntidadeDoModelo[] = [
  {
    area: "eu-configuracoes / estado",
    camposDoEstado: ["settings", "peoplePrefs", "toolOrder", "tutorialSeen"],
    tabelas: ["users", "user_settings"],
    relacoes: "users é a raiz: toda tabela de pessoa aponta para users.id. settings.appMode vira assinatura (ver conexoes.ts): Simples é grátis, Completo é plano pago.",
    privacidade: "misto",
    nota: "Nome, foto e interesses são públicos no perfil; o resto de settings é privado. liveSimulation some no real (não há pessoas simuladas).",
  },
  {
    area: "habitos-tipos / metas-habitos",
    camposDoEstado: ["habits", "goalTarget", "streak", "todayClosed", "checkInTimes", "customHabitIcons", "publishedHabit"],
    tabelas: ["habits", "check_ins", "streaks"],
    relacoes: "habits.user_id → users; check_ins.habit_id → habits (um por dia); streaks é derivado dos check_ins + congelamentos, guardado para leitura rápida.",
    privacidade: "privado",
    nota: "Tracinhos da semana derivam de check_ins; não guardar a semana desenhada. weekTarget é a programação combinada (vezes por semana).",
  },
  {
    area: "congelamentos / recompensas (corrente)",
    camposDoEstado: ["streakFreezeMonth", "streakFreezesUsed", "streakFreezesBonus", "streakFrozenDate", "streakFreezePending", "closeRewardDate", "habitAwarded"],
    tabelas: ["streak_freezes", "freeze_transfers", "point_entries"],
    relacoes: "streak_freezes.user_id → users, com o dia coberto, o mês da cota (2/mês, renovada na virada) e a origem de cada um (cota do mês ou baú aberto, +1 guardado por baú, sem vencer). Ao usar, gasta primeiro o da cota, depois o guardado. freeze_transfers é o ponto de conexão do envio entre amigos (em breve, regras ainda a definir): from_user_id → users, to_user_id → users, com unicidade por envio para não creditar duas vezes — quem manda perde um guardado, quem recebe ganha um guardado, tudo em transação no servidor. habitAwarded/closeRewardDate viram unicidade em point_entries (user_id, motivo, dia): desmarcar e remarcar não pontua de novo.",
    privacidade: "privado",
    nota: "Nada é gasto sozinho: a decisão pendente da manhã seguinte é estado próprio até a pessoa responder. Nesta simulação não há envio entre amigos implementado: a tela só menciona como em breve, sem botão.", 
  },
  {
    area: "metas-tipos / metas-habitos",
    camposDoEstado: ["bigGoals", "goalStepsAwarded", "goalHabitSyncDone"],
    tabelas: ["goals", "goal_steps", "goal_habits"],
    relacoes: "goals.user_id → users; goal_steps.goal_id → goals; goal_habits liga meta ↔ hábito (hábito feito avança o passo uma vez, com unicidade em point_entries). Tarefa ligada à meta é cards.goal_id.",
    privacidade: "privado",
  },
  {
    area: "quadros-regras / ferramentas",
    camposDoEstado: ["boards"],
    tabelas: ["boards", "board_stages", "cards"],
    relacoes: "boards.user_id → users; board_stages.board_id → boards (etapas personalizáveis, com cor); cards.board_id/stage_id, cards.goal_id opcional. Prazo para realizar (com hora) e prazo fatal são colunas separadas; fatal nunca antes do realizar (validar no servidor).",
    privacidade: "privado",
    nota: "Quadrante da matriz (fazer/agendar/delegar/eliminar) é derivado de urgente/importante ou coluna própria — manter uma fonte só.",
  },
  {
    area: "financas-tipos / financas-regras",
    camposDoEstado: ["finances", "categories", "financeBudgets"],
    tabelas: ["finance_entries", "finance_categories", "recurring_series", "finance_budgets"],
    relacoes: "finance_entries.user_id → users; recorrente gera lançamentos a partir de recurring_series (não duplicar na importação: origem + id externo únicos); finance_budgets guarda o limite mensal por categoria (user_id + categoria únicos) e o gasto do mês é derivado dos lançamentos.",
    privacidade: "privado",
    nota: "Saldo atual × resultado do mês são derivados. Valor é centavos inteiros no banco, nunca float.",
  },
  {
    area: "atividades-tipos / atividades",
    camposDoEstado: ["activities", "activityTypes", "stravaConnected"],
    tabelas: ["activities", "activity_types", "integrations"],
    relacoes: "activities.user_id → users, com source (manual/strava) e id externo do Strava único por usuário. Atividade com prova vale mais ponto que a manual (régua em moedas.tsx).",
    privacidade: "misto",
    nota: "Compartilhar como conquista cria postagem; a atividade em si é privada até a pessoa compartilhar.",
  },
  {
    area: "foco",
    camposDoEstado: ["focusSessions", "focusTimer", "focusDurationMin"],
    tabelas: ["focus_sessions"],
    relacoes: "focus_sessions.user_id → users. Timer em curso é estado do aparelho/servidor com término previsto; só vira sessão quando zera — parar antes não grava nada.",
    privacidade: "privado",
  },
  {
    area: "foco-do-dia-regras / foco-do-dia",
    camposDoEstado: ["dailyFocuses"],
    tabelas: ["daily_focuses"],
    relacoes: "daily_focuses.user_id + dia únicos (uma coisa importante por dia): kind (task/habit — meta não entra na escolha, decisão do Maurício; o tipo meta do estado da simulação só lê foco salvo de versão anterior) + target_id apontam para o item dono (cards/habits), title_snapshot guarda o nome da escolha para o histórico, done e done_at registram o foco feito e charge_time é o horário da cobrança do assistente no fim do dia. Marcar o foco sincroniza o item ligado nos dois lados.",
    privacidade: "privado",
    nota: "Grátis nos dois modos. No aplicativo real a cobrança é notificação do aparelho no charge_time, só se o foco ainda não estiver feito; aqui é o aviso do assistente. Revisão do dia lê a linha do dia (cumprido compartilha no Juntos editando antes; pendente pode ser mantido criando a linha de amanhã). Selecionar pelo card grava a mesma linha; escolher outro foco depois de cumprir substitui a linha do dia e o item cumprido continua riscado na área dele.",
  },
  {
    area: "revisao-regras / diario-revisao",
    camposDoEstado: ["reviews", "reviewOptions", "diary"],
    tabelas: ["daily_reviews", "review_options"],
    relacoes: "daily_reviews.user_id + dia únicos: a Revisão do dia e o histórico embaixo dela na mesma tabela (sem ferramenta Diário separada). Escalas de 1 a 5: energy, mood e planned (consegui fazer o que planejei hoje; registro antigo em focus migra para planned). Textos opcionais, nesta ordem: worth_repeating (vale repetir e torna o resto mais fácil), dont_repeat (não devo repetir), next_step (o que devo fazer para amanhã) e notes (anotações gerais do dia); made_easier/worked_well e review_options são legado da entrevista antiga, só em registro velho.",
    privacidade: "privado",
  },
  {
    area: "vida-em-quadrinhos",
    camposDoEstado: ["lifeSquares"],
    tabelas: ["life_squares"],
    relacoes: "Uma linha por usuário: nascimento/idade e expectativa. Os quadradinhos derivam da data; semana atual pulsa sem preencher.",
    privacidade: "privado",
  },
  {
    area: "pessoas / juntos-pessoas / juntos",
    camposDoEstado: ["friends", "myPosts", "customWinTypes", "cheersGivenTotal", "invitedFriends"],
    tabelas: ["friendships", "posts", "cheers"],
    relacoes: "friendships liga dois users (com estado: próximo/pendente); posts.user_id → users, photo_key para a foto; cheers.post_id + user_id únicos por tipo de incentivo. friends da simulação são pessoas fictícias e somem.",
    privacidade: "publico",
    nota: "Incentivo é gesto de um toque, sem feed infinito. Elogio recebido pontua; elogiar pontua menos (régua em moedas.tsx).",
  },
  {
    area: "pessoas-reconhecimento",
    camposDoEstado: ["complimentAwarded", "myComplimentsReceived", "myTestimonials"],
    tabelas: ["compliments", "testimonials"],
    relacoes: "compliments: de quem, para quem, tipo, dia (unicidade para não pontuar de novo). testimonials: autor → perfil, com aprovação do dono antes de aparecer.",
    privacidade: "publico",
  },
  {
    area: "desafios-regras / desafios",
    camposDoEstado: ["challenges"],
    tabelas: ["challenges", "challenge_participants"],
    relacoes: "challenge_participants liga desafio ↔ users; progresso lê a métrica da área dona (hábito, atividade, pontos) por consulta, sem escrever nela. Bônus de desafio é point_entries de bônus, fora do passe.",
    privacidade: "misto",
  },
  {
    area: "jogos / verdadeiro-ou-mito",
    camposDoEstado: ["quizChallenges", "truthMythGames"],
    tabelas: ["quiz_duels", "quiz_questions", "truth_myth_games", "truth_myth_cards"],
    relacoes: "quiz_duels entre dois users, com tema/dificuldade e placar; truth_myth_games guarda categoria, cartas sorteadas, respostas e placar (sozinho ou contra um user, com o mesmo baralho). Os bancos de perguntas e de cartas são conteúdo versionado no servidor, não dado da pessoa.",
    privacidade: "misto",
  },
  {
    area: "comunidades-tipos / comunidades / categorias",
    camposDoEstado: ["communities", "communityCategories", "forumSubjects"],
    tabelas: ["communities", "community_members", "topics", "comments", "polls", "poll_votes"],
    relacoes: "topics.community_id e author_id; comments.topic_id; polls.topic_id com poll_votes únicos por pessoa. Assuntos (tags) são lista do sistema + criados pela pessoa.",
    privacidade: "publico",
  },
  {
    area: "marketplace-regras / marketplace",
    camposDoEstado: ["marketplaceListings", "marketplaceCategories", "marketplaceInterested", "marketplaceCompanyInterest"],
    tabelas: ["listings", "listing_interests", "companies"],
    relacoes: "listings.seller_id → users ou companies; listing_interests liga interessado ↔ anúncio. Contato e pagamento, se houver, são fora do anúncio e com anti-golpe.",
    privacidade: "publico",
    nota: "Só no Completo. Empresa parceira é cadastro próprio, verificado, não um usuário comum.",
  },
  {
    area: "etiquetas",
    camposDoEstado: ["labels", "labelStyles"],
    tabelas: ["labels", "label_assignments"],
    relacoes: "label_assignments é polimórfico: (label_id, item_tipo, item_id) para tarefa, hábito, meta, quadro e atividade. Cor/ícone moram na etiqueta.",
    privacidade: "privado",
  },
  {
    area: "moedas / recompensas / ranking / evolucao",
    camposDoEstado: ["points", "weekPoints", "monthPoints", "actionPoints", "passPoints", "passClaimed", "passMonth", "missions", "openedChests", "openedRewards"],
    tabelas: ["point_entries", "missions_progress", "chests", "pass_claims"],
    relacoes: "point_entries é o livro-caixa: ação × bônus separados por coluna. Planta, liga/divisão, passe e ranking são somas por janela (semana/mês/temporada) — nunca coluna editável na mão.",
    privacidade: "misto",
    nota: "Resgate é automático com aviso, inclusive ao abrir; o retrato da recompensa aberta fica guardado mesmo se a semana desfizer depois.",
  },
  {
    area: "estado (gratuito progressivo)",
    camposDoEstado: ["freeUnlocksOpened", "surpriseChestOpened", "doublePointsUntil"],
    tabelas: ["free_unlocks"],
    relacoes: "free_unlocks.user_id + módulo únicos: em cada baú a pessoa escolhe um dos módulos que faltam (área de baús, Foco do dia, Atividades, Revisão do dia, Sua Vida em Semanas), sem ordem fixa; Ranking, Marketplace e afiliados fora da escolha, só no Completo. Pontos em dobro é janela com início/fim, uma vez só, só ponto de ação.",
    privacidade: "privado",
    nota: "Ranking, Marketplace e afiliados não liberam no gratuito: são do Completo.",
  },
  {
    area: "selos",
    camposDoEstado: [],
    tabelas: ["badges", "user_badges"],
    relacoes: "badges é catálogo do sistema; user_badges registra desbloqueio (inclusive por estágio da planta). Na simulação o selo deriva dos números na leitura; no real, gravar o desbloqueio para não sumir se a régua mudar.",
    privacidade: "publico",
  },
  {
    area: "mensagens",
    camposDoEstado: ["privateMessages", "noticeDismissedDate", "noticeDismissedKeys", "weeklySummariesShared", "retrospectivesShared"],
    tabelas: ["messages", "notifications", "shares"],
    relacoes: "messages entre dois users, com bloqueio valendo para os dois lados. notifications guarda aviso, leitura e dispensa por tipo/dia (sem spam). Compartilhar resumo/retrospectiva cria postagem e marca a semana/mês em shares.",
    privacidade: "privado",
  },
  {
    area: "assistente-tipos / assistente-conversa / assistente-logica",
    camposDoEstado: ["assistantMessages", "assistantConversations", "assistantActiveConversationId", "assistantDeliveredKeys", "assistantLastChargeAt"],
    tabelas: ["assistant_conversations", "assistant_messages"],
    relacoes: "Conversas do usuário com o assistente; cobrança ao longo do dia vira notification/push com limite anti-spam. O assistente lê agregados das áreas e lança emitindo para a área dona — nunca escreve direto na tabela alheia.",
    privacidade: "privado",
  },
  {
    area: "conectores / eu-configuracoes",
    camposDoEstado: ["connections", "calendarEvents"],
    tabelas: ["integrations", "calendar_events"],
    relacoes: "integrations guarda conector, conta, permissões, última sincronização e token cifrado no servidor (nunca no aparelho). calendar_events vem do Google Agenda com id externo único; lançamento importado de planilha entra em finance_entries com origem marcada.",
    privacidade: "privado",
  },
  {
    area: "seguranca",
    camposDoEstado: ["blockedPeople", "safetyReports"],
    tabelas: ["blocks", "reports"],
    relacoes: "blocks vale para os dois lados (quem bloqueou não vê nem é visto). reports é fila de moderação: alvo (pessoa/anúncio/postagem/tópico), motivo, andamento e decisão.",
    privacidade: "privado",
  },
  {
    area: "eu-resumos (afiliados)",
    camposDoEstado: ["affiliateJoined"],
    tabelas: ["affiliates", "affiliate_commissions"],
    relacoes: "Código do afiliado, rede em níveis e comissão por assinatura paga — tudo calculado no servidor a partir do pagamento, nunca no cliente.",
    privacidade: "privado",
    nota: "Só no Completo. Saque exige dados de pagamento e regra fiscal próprias.",
  },
  {
    area: "hoje / hoje-blocos / hoje-catalogo / atalhos-criacao",
    camposDoEstado: ["homeOrder", "homeCollapsed", "homeLayoutVersion", "movimentoBlocksCollapsedDefaultApplied", "settings.homeCards", "settings.homeCardLayout", "settings.homeCardSizes", "settings.homeCardsExpanded", "settings.homePinnedPanel", "settings.toolBlockOrder", "settings.homeShortcuts", "settings.homeFooterShortcuts", "settings.homeHabitsView", "settings.homeTasksView", "settings.areaViews", "settings.quickAddOptions"],
    tabelas: ["user_settings"],
    relacoes: "Só preferência de tela, dentro de user_settings (json validado). Número exibido vem sempre da área dona, nunca guardado no cartão.",
    privacidade: "privado",
    nota: "Opção removida do catálogo é descartada na leitura e completa com o padrão — manter esse comportamento no real.",
  },
  {
    area: "simulacao-estado (some no real)",
    camposDoEstado: ["simDate", "stateVersion", "fatalDatesSeeded", "categoryTagsSeeded", "goalHabitSyncDone"],
    tabelas: [],
    relacoes: "Relógio da simulação e marcas de migração única do estado salvo. No real, o tempo é o relógio de verdade e migração é do banco.",
    privacidade: "privado",
  },
];

/* Campos do SimState cobertos pelo mapa — conferência rápida:
   campo novo no estado sem linha aqui é sinal de área sem dono. */
export const CAMPOS_MAPEADOS: string[] = MODELO_DE_DADOS.flatMap(
  (e) => e.camposDoEstado,
);
