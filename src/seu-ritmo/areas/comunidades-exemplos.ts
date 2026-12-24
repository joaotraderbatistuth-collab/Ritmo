/* SIMULAÇÃO: comunidades, tópicos e enquetes de exemplo do fórum. No aplicativo real este arquivo some; o conteúdo vem de `communities`/`topics`/`comments`/`polls`. */
import {
type Community
} from "./comunidades-tipos";

export const DEFAULT_COMMUNITY_CATEGORIES = [
  "Interesses",
  "Esportes",
  "Saúde e bem-estar",
  "Humor",
  "Estudos",
  "Comida",
  "Música",
];

export const COMMUNITY_COLORS = [
  "#00c9a7",
  "#2fe08c",
  "#ffc21c",
  "#ff8a1e",
  "#ff7ab6",
  "#7fb8e8",
  "#b388ff",
  "#ff5a4e",
];

/* nomes divertidos de exemplo, no espírito do Orkut: tocar preenche
   o campo de criar comunidade */
export const COMMUNITY_NAME_IDEAS = [
  "Eu odeio acordar cedo",
  "Só mais 5 minutinhos",
  "Segunda eu começo",
  "Amanhã eu faço",
];

/* comunidades de exemplo da simulação, com os amigos do Juntos já
   participando e conversando — a pessoa entra, comenta e cria as dela */
export function seedCommunities(): Community[] {
  return [
    {
      id: "com-soneca",
      name: "Botão soneca, meu amor",
      description:
        "Para quem negocia com o despertador toda manhã. Aqui ninguém julga: a gente se ajuda a levantar, um dia de cada vez.",
      category: "Humor",
      icon: "moon",
      color: "#b388ff",
      ownerId: "julia",
      memberIds: ["julia", "carlos", "lucas", "mariana", "sofia"],
      poll: {
        id: "enq-soneca",
        question: "Quantas vezes você aperta o soneca?",
        authorId: "julia",
        options: [
          { id: "o1", label: "Nenhuma, levanto no primeiro toque", votes: 1 },
          { id: "o2", label: "Uma vezinha só", votes: 2 },
          { id: "o3", label: "Perdi a conta", votes: 3 },
        ],
        myVote: null,
      },
      topics: [
        {
          id: "top-soneca-1",
          title: "Qual é o recorde de sonecas de vocês?",
          subjects: ["Sono"],
          body: "Hoje foram quatro. Quatro! O despertador já desistiu de mim. Contem aí para eu me sentir menos sozinha.",
          authorId: "julia",
          whenLabel: "há 2 h",
          likes: 6,
          comments: [
            { id: "c-soneca-1", authorId: "lucas", text: "Cinco na segunda. Depois disso coloquei o celular longe da cama e melhorou demais.", whenLabel: "há 1 h", likes: 3 },
            { id: "c-soneca-2", authorId: "carlos", text: "Eu programo três alarmes seguidos e durmo entre eles. É um talento.", whenLabel: "há 40 min", likes: 4 },
            { id: "c-soneca-3", authorId: "mariana", text: "Deixo a roupa do treino do lado da cama. Levantar continua difícil, mas pelo menos não penso.", whenLabel: "há 15 min", likes: 2 },
          ],
        },
        {
          id: "top-soneca-2",
          title: "Acordar cedo no fim de semana: sim ou nem pensar?",
          subjects: ["Sono"],
          body: "Durante a semana eu até tento. Sábado e domingo, o sono é sagrado. E vocês, mantêm o horário?",
          authorId: "sofia",
          whenLabel: "ontem",
          likes: 4,
          comments: [
            { id: "c-soneca-4", authorId: "julia", text: "Mantenho mais ou menos: acordo uma hora depois. Segunda fica bem menos sofrida.", whenLabel: "ontem", likes: 2 },
            { id: "c-soneca-5", authorId: "lucas", text: "Nem pensar. Fim de semana é para recuperar o sono da semana inteira.", whenLabel: "ontem", likes: 1 },
          ],
        },
      ],
    },
    {
      id: "com-sol",
      name: "Quem corre no sol do meio-dia",
      description:
        "Para quem gosta de correr com o sol na cabeça e não troca o horário por nada. Rotas, hidratação e histórias de calor.",
      category: "Esportes",
      icon: "sun",
      color: "#ffc21c",
      ownerId: "ana",
      memberIds: ["me", "ana", "pedro", "julia"],
      poll: null,
      topics: [
        {
          id: "top-sol-1",
          title: "Boné ou viseira no calorão?",
          subjects: ["Corrida", "Atividade física"],
          body: "Testei os dois essa semana. A viseira ventila melhor, mas o boné protege mais. O que vocês usam?",
          authorId: "ana",
          whenLabel: "há 3 h",
          likes: 3,
          comments: [
            { id: "c-sol-1", authorId: "pedro", text: "Viseira, sempre. E garrafinha na mão quando passa de 8 km.", whenLabel: "há 2 h", likes: 2 },
            { id: "c-sol-2", authorId: "julia", text: "Boné molhado antes de sair. Parece bobo, mas refresca a corrida inteira.", whenLabel: "há 1 h", likes: 3 },
          ],
        },
        {
          id: "top-sol-2",
          title: "Rota com sombra no caminho de volta",
          subjects: ["Corrida"],
          body: "Descobri um trecho arborizado para o retorno e a corrida mudou. Alguém mais monta a rota pensando na sombra?",
          authorId: "pedro",
          whenLabel: "ontem",
          likes: 2,
          comments: [
            { id: "c-sol-3", authorId: "ana", text: "Eu monto pensando no vento: vou contra ele e volto com ele empurrando. Funciona!", whenLabel: "ontem", likes: 2 },
          ],
        },
      ],
    },
    {
      id: "com-leitura",
      name: "Leitura antes de dormir",
      description:
        "Dez páginas por noite, sem celular do lado. A gente indica livro, conta onde parou e se incentiva a não pular o dia.",
      category: "Estudos",
      icon: "book",
      color: "#7fb8e8",
      ownerId: "carlos",
      memberIds: ["me", "carlos", "rafael", "sofia", "ana"],
      poll: {
        id: "enq-leitura",
        question: "Livro de papel ou no celular/tablet?",
        authorId: "carlos",
        options: [
          { id: "o1", label: "Papel, sempre", votes: 3 },
          { id: "o2", label: "Digital, pela praticidade", votes: 1 },
          { id: "o3", label: "Os dois, depende do dia", votes: 2 },
        ],
        myVote: null,
      },
      topics: [
        {
          id: "top-leitura-1",
          title: "O que vocês estão lendo agora?",
          subjects: ["Leitura"],
          body: "Terminei o capítulo que estava travado há semanas. Quero indicação para o próximo: algo leve para antes de dormir.",
          authorId: "carlos",
          whenLabel: "há 1 h",
          likes: 5,
          comments: [
            { id: "c-leitura-1", authorId: "rafael", text: "Estou relendo um clássico curto, dez páginas por noite. Reler com calma é outra experiência.", whenLabel: "há 50 min", likes: 2 },
            { id: "c-leitura-2", authorId: "sofia", text: "Crônicas curtas são perfeitas para a noite: termina um texto e dorme sem ficar no meio do capítulo.", whenLabel: "há 20 min", likes: 3 },
          ],
        },
        {
          id: "top-leitura-2",
          title: "Dez páginas ou até o sono bater?",
          subjects: ["Leitura", "Sono"],
          body: "Tem noite que dez páginas viram duas e eu já estou pescando. Vocês contam página ou leem até o olho pesar?",
          authorId: "rafael",
          whenLabel: "ontem",
          likes: 2,
          comments: [
            { id: "c-leitura-3", authorId: "carlos", text: "Conto as dez, mas se o sono bater antes, marco onde parei sem culpa. O importante é abrir o livro.", whenLabel: "ontem", likes: 4 },
          ],
        },
      ],
    },
    {
      id: "com-treino-casa",
      name: "Treino em casa, sem desculpa",
      description:
        "Trinta minutos, um tapete e boa vontade. Treinos curtos para os dias em que sair de casa não é opção.",
      category: "Saúde e bem-estar",
      icon: "dumbbell",
      color: "#2fe08c",
      ownerId: "julia",
      memberIds: ["julia", "mariana", "lucas", "pedro"],
      poll: null,
      topics: [
        {
          id: "top-treino-1",
          title: "Treino de 15 minutos que salva o dia",
          subjects: ["Atividade física"],
          body: "Nos dias corridos eu faço um circuito curto e pronto: o dia não fica zerado. Alguém tem um favorito para compartilhar?",
          authorId: "mariana",
          whenLabel: "há 4 h",
          likes: 4,
          comments: [
            { id: "c-treino-1", authorId: "julia", text: "Agachamento, flexão e prancha, três voltas. Simples e resolve.", whenLabel: "há 3 h", likes: 3 },
            { id: "c-treino-2", authorId: "lucas", text: "Eu deixo o tapete já aberto no canto do quarto. Ver o tapete me lembra de treinar.", whenLabel: "há 2 h", likes: 2 },
          ],
        },
      ],
    },
    {
      id: "com-cafe",
      name: "Café sem açúcar: sobreviventes",
      description:
        "Para quem tirou o açúcar do café e viveu para contar. Quanto tempo levou para acostumar? Conta sua história.",
      category: "Comida",
      icon: "coffee",
      color: "#ff8a1e",
      ownerId: "rafael",
      memberIds: ["rafael", "ana", "carlos"],
      poll: {
        id: "enq-cafe",
        question: "Como você toma o café hoje?",
        authorId: "rafael",
        options: [
          { id: "o1", label: "Sem açúcar, já acostumei", votes: 2 },
          { id: "o2", label: "Diminuindo aos poucos", votes: 2 },
          { id: "o3", label: "Com açúcar e sem culpa", votes: 1 },
        ],
        myVote: null,
      },
      topics: [
        {
          id: "top-cafe-1",
          title: "Dia 12 sem açúcar: o café ficou bom de verdade",
          subjects: ["Alimentação"],
          body: "Na primeira semana era sofrimento puro. Hoje senti o gosto do café pela primeira vez. Quem está no caminho, aguenta firme!",
          authorId: "rafael",
          whenLabel: "há 5 h",
          likes: 7,
          comments: [
            { id: "c-cafe-1", authorId: "ana", text: "Estou no dia 4 e ainda estranho. Seu relato me deu ânimo!", whenLabel: "há 4 h", likes: 2 },
            { id: "c-cafe-2", authorId: "carlos", text: "Diminuí meia colher por semana. Nem percebi a transição.", whenLabel: "há 3 h", likes: 3 },
          ],
        },
      ],
    },
    {
      id: "com-sem-celular",
      name: "Sem celular na primeira hora",
      description:
        "Acordar e viver a primeira hora do dia sem tela. Café, luz do sol, silêncio — e só depois o mundo.",
      category: "Interesses",
      icon: "meditate",
      color: "#00c9a7",
      ownerId: "pedro",
      memberIds: ["pedro", "sofia", "ana", "mariana"],
      poll: null,
      topics: [
        {
          id: "top-celular-1",
          title: "O que vocês fazem na primeira hora?",
          subjects: ["Aplicativo", "Produtividade"],
          body: "Eu medito dez minutos e tomo café olhando pela janela. O dia começa outro. E vocês?",
          authorId: "pedro",
          whenLabel: "ontem",
          likes: 5,
          comments: [
            { id: "c-celular-1", authorId: "sofia", text: "Escrevo três linhas no caderno. Nada profundo, só para esvaziar a cabeça.", whenLabel: "ontem", likes: 3 },
            { id: "c-celular-2", authorId: "mariana", text: "Caminho com o cachorro. Ele virou meu despertador oficial.", whenLabel: "ontem", likes: 4 },
          ],
        },
      ],
    },
  ];
}

/* Meta maior: o plano maior da pessoa (maratona, ler 12 livros,
   juntar um valor), diferente das metas semanais/hábitos. Os hábitos
   ligados a ela aparecem dentro dela, e o progresso vem da
   constância desses hábitos (vezes na semana e semanas completas). */

