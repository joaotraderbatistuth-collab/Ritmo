/* Área: atividades — tipos e catálogo. STRAVA_SEED_ACTIVITIES é SIMULAÇÃO (atividades reais do Maurício semeadas uma vez, rotuladas no DATA-PLAN); no aplicativo real some e entra a sincronização do Strava no servidor (tabela `activities`). */
export interface ActivityRecord {
  id: string;
  type: string;
  title: string;
  /* dia da atividade, YYYY-MM-DD */
  date: string;
  distanceKm?: number;
  durationSec?: number;
  source: "manual" | "strava";
  shared?: boolean;
  /* etiquetas universais opcionais (mesma lista das tarefas,
     metas e quadros); clicar na etiqueta troca */
  labels?: string[];
}

export interface NewActivityInput {
  type: string;
  title: string;
  date: string;
  distanceKm?: number;
  durationSec?: number;
  /* compartilhar como conquista direto no feed do Juntos */
  shareAsWin?: boolean;
  labels?: string[];
  allLabels?: string[];
}

export const DEFAULT_ACTIVITY_TYPES = [
  "Corrida",
  "Bicicleta",
  "Musculação",
  "Caminhada",
  "Natação",
  "Leitura",
  "Curso",
  "Certificação",
  "Desenvolvimento pessoal",
  "Carreira",
  "Saúde",
];

/* alma em simbiose, sem aparecer em todo lugar: além do corpo,
   ler, estudar, certificar, cuidar da carreira e da saúde também
   são atividades — e ligam com hábito, meta e quadro onde valer
   a pena, nos bastidores. A vitrine disso mora só em Atividades. */
export const LIFE_ACTIVITY_TYPES: { type: string; label: string; titleHint: string }[] = [
  { type: "Leitura", label: "Ler um livro", titleHint: "Leitura de hoje" },
  { type: "Curso", label: "Concluir um curso", titleHint: "Curso concluído" },
  { type: "Certificação", label: "Certificação", titleHint: "Certificação conquistada" },
  {
    type: "Desenvolvimento pessoal",
    label: "Desenvolvimento pessoal",
    titleHint: "Desenvolvimento pessoal de hoje",
  },
  { type: "Carreira", label: "Carreira", titleHint: "Passo de carreira de hoje" },
  { type: "Saúde", label: "Saúde", titleHint: "Cuidado com a saúde de hoje" },
];

/* atividades reais recentes do Strava do Maurício, semeadas uma vez
   como "Strava conectado"; a sincronização automática contínua
   depende da conexão do Strava ficar ativa no Muse */
export const STRAVA_SEED_ACTIVITIES: ActivityRecord[] = [
  { id: "strava-2026-12-16", type: "Corrida", title: "Corrida na hora do almoço", date: "2026-12-16", distanceKm: 5.81, durationSec: 40 * 60 + 54, source: "strava" },
  { id: "strava-2026-12-13", type: "Corrida", title: "Corrida da tarde", date: "2026-12-13", distanceKm: 14.58, durationSec: 60 * 60 + 29 * 60 + 26, source: "strava" },
  { id: "strava-2026-12-11", type: "Corrida", title: "Corrida matinal", date: "2026-12-11", distanceKm: 8.0, durationSec: 43 * 60 + 42, source: "strava" },
  { id: "strava-2026-12-08", type: "Corrida", title: "Corrida matinal", date: "2026-12-08", distanceKm: 5.33, durationSec: 37 * 60 + 2, source: "strava" },
  { id: "strava-2026-12-04", type: "Corrida", title: "Corrida ao entardecer", date: "2026-12-04", distanceKm: 7.0, durationSec: 38 * 60 + 1, source: "strava" },
];

