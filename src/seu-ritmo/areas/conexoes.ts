/* Pontos de conexão — onde cada serviço externo entra, o que já
   funciona nesta simulação e o que só existe no aplicativo real.

   Regra: nada aqui finge funcionar. Cada conexão declara o modo
   atual ("previa" = exemplo rotulado na tela, "arquivo" = importação
   real por arquivo, "servidor" = já roda na ação do servidor) e o
   contrato do aplicativo real (OAuth, webhook, tabela). A tela já
   mostra o selo "prévia do app real" onde a pessoa decide; este
   arquivo é o mapa para quem for ligar de verdade, sem caçar
   pela tela onde cada integração mora. */

export type ModoDaConexao = "previa" | "arquivo" | "servidor" | "ausente";

export interface PontoDeConexao {
  id: string;
  nome: string;
  /* onde a pessoa encontra isso na tela */
  ondeNaTela: string;
  /* como está nesta simulação */
  modoAtual: ModoDaConexao;
  /* o que acontece hoje, sem fingir */
  hoje: string;
  /* o contrato no aplicativo real */
  noAplicativoReal: string;
  /* tabelas envolvidas (ver areas/modelo-dados.ts) */
  tabelas: string[];
  /* cuidado de segurança/privacidade que não pode faltar */
  cuidado: string;
}

export const PONTOS_DE_CONEXAO: PontoDeConexao[] = [
  {
    id: "banco-externo",
    nome: "Banco de dados externo",
    ondeNaTela: "não aparece: é a fundação",
    modoAtual: "servidor",
    hoje: "Um registro único versionado (SimState) salvo pelas ações getSimulationState/saveSimulationState/resetSimulationState, com conflito entre abas avisado na tela. Backup exportar/importar nas Configurações já funciona.",
    noAplicativoReal: "Tabelas por área conforme areas/modelo-dados.ts, API por módulo, migração versionada. O cliente nunca escreve direto no banco.",
    tabelas: ["users", "point_entries"],
    cuidado: "Toda consulta filtra por user_id no servidor; id de outro usuário nunca é aceito do cliente sem conferência de dono.",
  },
  {
    id: "cadastro-login",
    nome: "Cadastro e login (vários usuários)",
    ondeNaTela: "Eu → Geral → Minha conta (prévia)",
    modoAtual: "ausente",
    hoje: "Uma pessoa só, sem conta: abrir é entrar. Nome e foto são preferência local do estado.",
    noAplicativoReal: "Conta com e-mail/senha ou login social, sessão no servidor, recuperação de senha, excluir conta apagando/anonimizando os dados.",
    tabelas: ["users", "user_settings"],
    cuidado: "Senha nunca em texto puro; sessão com expiração; perfil público separado do privado desde a primeira consulta.",
  },
  {
    id: "fotos-arquivos",
    nome: "Fotos e arquivos",
    ondeNaTela: "postagem, perfil, tópico, anúncio",
    modoAtual: "previa",
    hoje: "Foto escolhida é reduzida no cliente e guardada dentro do estado único; fotos das pessoas da simulação são arquivos do projeto (client/src/assets/post-*.jpg).",
    noAplicativoReal: "Upload para armazenamento de arquivos, linha guarda só a chave (photo_key), tamanhos gerados no servidor, moderação de imagem.",
    tabelas: ["posts", "users", "listings", "topics"],
    cuidado: "Validar tipo/tamanho no servidor, tirar metadados de localização da foto, URL assinada com prazo para foto privada.",
  },
  {
    id: "strava",
    nome: "Strava",
    ondeNaTela: "Eu → Geral → Minha conta → Conectores; Ferramentas → Atividades",
    modoAtual: "previa",
    hoje: "Conectar traz atividades de exemplo rotuladas (as reais do Maurício, semeadas uma vez). Atividade manual já funciona de verdade.",
    noAplicativoReal: "OAuth do Strava no servidor, sincronização por webhook + conferência periódica, id externo único para não duplicar.",
    tabelas: ["integrations", "activities"],
    cuidado: "Token cifrado no servidor, revogar ao desconectar, respeitar a regra do Strava de não exibir dado de outro atleta.",
  },
  {
    id: "google-agenda",
    nome: "Google Agenda",
    ondeNaTela: "Eu → Geral → Minha conta → Conectores; cartão Agenda da Hoje",
    modoAtual: "arquivo",
    hoje: "Conectar traz compromissos de exemplo rotulados; importar arquivo .ics exportado do Google Agenda já funciona de verdade, com repetidos, exceções e deduplicação (areas/conectores.ts).",
    noAplicativoReal: "OAuth do Google com escopo mínimo de leitura, sincronização incremental, compromisso vira calendar_events e o assistente cobra no dia.",
    tabelas: ["integrations", "calendar_events"],
    cuidado: "Escopo só de leitura, token no servidor, apagar compromissos importados ao desconectar se a pessoa pedir.",
  },
  {
    id: "google-sheets",
    nome: "Google Sheets (planilha de gastos)",
    ondeNaTela: "Eu → Geral → Minha conta → Conectores; Finanças",
    modoAtual: "arquivo",
    hoje: "Conectar liga a planilha de exemplo; importar CSV baixado do Sheets já funciona de verdade (valor negativo é gasto, importar de novo não duplica).",
    noAplicativoReal: "OAuth do Google, a pessoa escolhe a planilha, leitura agendada e lançamento em finance_entries com origem marcada.",
    tabelas: ["integrations", "finance_entries"],
    cuidado: "Finanças são o dado mais sensível do aplicativo: escopo mínimo, nada de planilha de outra pessoa, origem sempre visível no lançamento.",
  },
  {
    id: "notificacoes-push",
    nome: "Notificação do aparelho com o aplicativo fechado (push)",
    ondeNaTela: "Eu → Geral → Minha conta → Notificações; cobrança do Foco do dia; lembrete da Revisão do dia",
    modoAtual: "previa",
    hoje: "Nesta simulação o aviso só existe com o aplicativo aberto: cobrança do Foco do dia e lembrete da Revisão (padrão 19h30, programável na Personalização) aparecem como notificação em cima da tela, sem alerta, e tocar abre direto a Revisão. Com o aplicativo fechado, nada chega — a simulação não finge que chega.",
    noAplicativoReal: "Push do servidor (FCM no Android, APNs no iOS) com o aplicativo fechado, para dois avisos agendados por pessoa: (1) cobrança do Foco do dia no horário combinado (daily_focuses.charge_time), só se o foco do dia ainda não estiver feito na hora do envio — o servidor confere antes de mandar, nunca cobra foco cumprido; (2) lembrete da Revisão do dia no horário da Personalização (padrão 19h30), só se a revisão daquele dia ainda não existir. Agendamento no fuso da pessoa (guardado no perfil, atualizado a cada abertura), um aviso por tipo por dia com chave de deduplicação (tipo+dia+usuário) para reenvio nunca duplicar, e toque no aviso abre direto a tela certa (Foco do dia ou Revisão já no registrar) por link interno. Token do aparelho guardado por dispositivo, renovado a cada abertura e apagado ao sair da conta ou desinstalar (resposta de token inválido do FCM/APNs limpa o registro).",
    tabelas: ["notifications", "daily_focuses", "daily_reviews", "user_settings", "users"],
    cuidado: "Permissão pedida no contexto (ao ligar o lembrete/cobrança, nunca na abertura fria); desligar na Personalização desliga de verdade no servidor, não só esconde; texto do push sem dado sensível na tela bloqueada (nada de finanças, nada do conteúdo da revisão — só o convite); horário de silêncio do sistema respeitado, sem furar o Não Perturbe da pessoa.",
  },
  {
    id: "foco-total-nao-perturbe",
    nome: "Foco total ligado ao Não Perturbe do aparelho",
    ondeNaTela: "Ferramentas → Foco rápido (aviso antes do ciclo); Personalização → Foco total no Pomodoro",
    modoAtual: "previa",
    hoje: "No automático, a simulação silencia só os avisos internos durante o ciclo e mostra a lista manual do celular (Não Perturbe, notificações, internet, aplicativos, celular longe). Ela não liga nem desliga nada do aparelho, e o texto na tela diz esse limite.",
    noAplicativoReal: "Ao começar o ciclo no modo automático, o aplicativo pede (uma vez, com explicação) a permissão do sistema e liga o silêncio do aparelho; ao terminar, cancelar ou pausar de vez, restaura exatamente o estado anterior — se o Não Perturbe já estava ligado pela pessoa, continua ligado. Android: acesso a Não Perturbe (NotificationManager, política de notificação) ligando o modo prioridade durante o ciclo. iOS: o sistema não deixa aplicativo ligar o Foco da pessoa livremente; o caminho é Focus Filters/entitlement aprovado pela Apple e notificações sensíveis ao tempo só para o fim do ciclo — sem entitlement, manter a lista manual e o silêncio interno, sem prometer o que o iOS não entrega. Internet e outros aplicativos nunca são desligados pelo Seu Ritmo: isso continua sendo escolha manual da lista.",
    tabelas: ["user_settings", "focus_sessions"],
    cuidado: "Nunca prender a pessoa no silêncio: sair do ciclo, fechar o aplicativo ou o aparelho reiniciar sempre restaura o estado anterior; permissão negada volta para a lista manual sem insistir; o aviso de fim de ciclo é o único que pode furar o silêncio, e só se a pessoa deixar.",
  },
  {
    id: "pagamento-assinatura",
    nome: "Pagamento e assinatura (Completo)",
    ondeNaTela: "botão Simples/Completo no topo; Eu → Geral → Minha conta",
    modoAtual: "previa",
    hoje: "Completo é prévia tocável sem cobrança; assinar/cancelar na simulação só troca o modo, com aviso de que nada foi cobrado. Progresso nunca apaga ao alternar.",
    noAplicativoReal: "Assinatura mensal/anual (Pix/cartão) com confirmação por webhook do meio de pagamento; o servidor é quem liga o Completo, nunca o cliente. Cancelar volta ao Simples mantendo dados.",
    tabelas: ["users", "affiliate_commissions"],
    cuidado: "Nunca confiar em \"pagou\" vindo do cliente; recibo, reembolso e nota conforme a regra fiscal; preço e renovação claros antes de cobrar.",
  },
  {
    id: "moderacao",
    nome: "Moderação e segurança social",
    ondeNaTela: "bloquear/denunciar em pessoa, anúncio, postagem e tópico; Ajuda e segurança",
    modoAtual: "previa",
    hoje: "Bloquear e denunciar funcionam na simulação, com andamento em Ajuda e segurança (areas/seguranca.tsx); ninguém do outro lado recebe de verdade.",
    noAplicativoReal: "Denúncia vira fila de moderação no servidor, bloqueio vale para os dois lados, anti-golpe no Marketplace, registro de decisão.",
    tabelas: ["blocks", "reports"],
    cuidado: "Quem denunciou não é exposto; prazo de resposta; reincidência tem consequência; dado de denúncia fora do alcance de usuário comum.",
  },
  {
    id: "assistente-ia",
    nome: "Assistente de IA",
    ondeNaTela: "conversa do assistente, voz, plano de meta",
    modoAtual: "servidor",
    hoje: "Conversa e plano de meta já rodam em ação do servidor (assistantChat, generateGoalPlan), só com os dados que o cliente manda, sem inventar número. Comando de ação executa no motor do aplicativo.",
    noAplicativoReal: "Serviço do assistente no servidor lendo agregados por usuário, com as três intenções tipadas (cobrar, lançar, resumir) e limite de custo por usuário.",
    tabelas: ["assistant_conversations", "assistant_messages"],
    cuidado: "Dado da pessoa não vira treino nem sai para terceiro sem base legal; resposta nunca afirma que executou o que não executou; nada de conselho médico específico.",
  },
  {
    id: "afiliados",
    nome: "Programa de afiliados",
    ondeNaTela: "Eu → Geral → Programa de afiliados; também em Ferramentas e como opção de atalho",
    modoAtual: "previa",
    hoje: "Entrar, código e níveis funcionam na simulação; ganho é zero na prévia. Nenhum dinheiro se move.",
    noAplicativoReal: "Comissão calculada no servidor a partir da assinatura paga, rede em níveis, saque com regra fiscal e antifraude.",
    tabelas: ["affiliates", "affiliate_commissions"],
    cuidado: "Autoindicação e fraude barradas no servidor; promessa de ganho sempre com o exemplo rotulado como exemplo.",
  },
];
