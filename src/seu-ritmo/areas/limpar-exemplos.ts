/* Aplicativo real (26/12/2026): limpa do estado tudo o que veio dos
   EXEMPLOS da demonstração (o protótipo do Muse) e dos conectores de
   prévia (Google Agenda, Google Sheets e Strava de exemplo).

   Duas camadas:
   1. Sempre: tira o que é exemplo por marca — compromisso
      "google-exemplo", lançamento "sheets-exemplo-*", atividade vinda
      do "Strava" (ainda não existe conexão real, então toda atividade
      com essa origem é exemplo), anúncio marcado como exemplo e as
      conexões de prévia ligadas.
   2. Se o estado nasceu da demonstração (tem as pessoas, hábitos,
      lançamentos ou comunidades de exemplo), tira cada item de
      exemplo pelo id e zera os números que vieram com ela (pontos,
      chama, missões, elogios). O que a pessoa criou de verdade tem
      outro id e fica.

   Roda ao carregar; o próximo salvamento grava o estado limpo. Não
   mexe em nada se não houver exemplo. */
import type { SimState } from "./estado";
import { seedReviews } from "./revisao-regras";

/* ids dos exemplos da demonstração (DEFAULT_STATE do protótipo v217) */
const EXEMPLOS = {
  habits: ["correr", "ler", "treinar", "meditar"],
  friends: ["ana", "carlos", "julia", "pedro", "mariana", "rafael", "sofia", "lucas"],
  finances: ["f1", "f2", "f3", "f4", "f5", "f6"],
  focusSessions: ["foco-1", "foco-2", "foco-3", "foco-4", "foco-5", "foco-6", "foco-7"],
  reviews: [
    "rev-2026-12-25", "rev-2026-12-24", "rev-2026-12-23", "rev-2026-12-21",
    "rev-2026-12-19", "rev-2026-12-17", "rev-2026-12-15", "rev-2026-12-13",
  ],
  communities: ["com-soneca", "com-sol", "com-leitura", "com-treino-casa", "com-cafe", "com-sem-celular"],
  marketplaceListings: ["mk-nutri", "mk-personal", "mk-garmin", "mk-empresa", "mk-outros-exemplo"],
  myTestimonials: ["dep-me-1", "dep-me-2", "dep-me-3"],
  challenges: ["desafio-semana-no-ritmo"],
  privateMessages: ["pm-ana-1"],
} as const;
const CARTOES_EXEMPLO = new Set(["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"]);
const QUADRO_EXEMPLO_CASA = "b2";

type Comid = { id?: unknown };
const temId = (lista: unknown, ids: readonly string[]) =>
  Array.isArray(lista) ? lista.filter((x: Comid) => typeof x?.id === "string" && ids.includes(x.id as string)).length : 0;
const semIds = <T,>(lista: T[] | undefined, ids: readonly string[]): T[] =>
  (Array.isArray(lista) ? lista : []).filter((x) => !(typeof (x as Comid)?.id === "string" && ids.includes((x as Comid).id as string)));

/** true quando o estado carrega a demonstração (critério folgado, pelos ids de exemplo) */
export function nasceuDaDemonstracao(s: SimState): boolean {
  const any = s as unknown as Record<string, unknown>;
  return (
    temId(any.friends, EXEMPLOS.friends) >= 2 ||
    temId(any.habits, EXEMPLOS.habits) >= 2 ||
    temId(any.finances, EXEMPLOS.finances) >= 2 ||
    temId(any.communities, EXEMPLOS.communities) >= 2 ||
    temId(any.marketplaceListings, EXEMPLOS.marketplaceListings) >= 2
  );
}

export function limparExemplos(estado: SimState): SimState {
  let s: SimState = { ...estado };
  const any = s as unknown as Record<string, any>;

  /* 1. exemplos marcados, em qualquer estado */
  if (Array.isArray(any.finances)) {
    any.finances = any.finances.filter((f: Comid) => !(typeof f?.id === "string" && f.id.startsWith("sheets-exemplo")));
  }
  if (Array.isArray(any.calendarEvents)) {
    any.calendarEvents = any.calendarEvents.filter((e: { source?: string }) => e?.source !== "google-exemplo");
  }
  if (Array.isArray(any.activities)) {
    any.activities = any.activities.filter((a: { source?: string }) => a?.source !== "strava");
  }
  if (Array.isArray(any.marketplaceListings)) {
    any.marketplaceListings = semIds(
      any.marketplaceListings.filter((m: { example?: boolean }) => m?.example !== true),
      EXEMPLOS.marketplaceListings,
    );
  }
  any.stravaConnected = false;
  if (any.connections && typeof any.connections === "object") {
    const c = { ...any.connections };
    const temAgendaDeArquivo = Array.isArray(any.calendarEvents)
      ? any.calendarEvents.some((e: { source?: string }) => e?.source === "google-arquivo")
      : false;
    if (c.calendar && !temAgendaDeArquivo) c.calendar = false;
    if (typeof c.sheetsName === "string" && /exemplo/i.test(c.sheetsName)) {
      c.sheets = false;
      c.sheetsName = null;
    }
    c.stravaLastSync = null;
    any.connections = c;
  }

  /* 2. estado nascido da demonstração */
  if (nasceuDaDemonstracao(s)) {
    for (const [campo, ids] of Object.entries(EXEMPLOS)) {
      if (Array.isArray(any[campo])) any[campo] = semIds(any[campo], ids);
    }
    /* revisões de exemplo têm data relativa ao dia em que a demonstração
       abriu: saem pelo texto, igual ao das sementes */
    const assinatura = (r: any) => [r?.worthRepeating, r?.workedWell, r?.notes].map((t) => String(t ?? "")).join("|");
    const textosExemplo = new Set(seedReviews().map(assinatura));
    if (Array.isArray(any.reviews)) {
      any.reviews = any.reviews.filter((r: any) => !textosExemplo.has(assinatura(r)));
    }
    if (Array.isArray(any.boards)) {
      any.boards = any.boards
        .filter((b: Comid & { cards?: Comid[] }) => !(b?.id === QUADRO_EXEMPLO_CASA && (b.cards ?? []).every((c) => CARTOES_EXEMPLO.has(String(c?.id)))))
        .map((b: { cards?: Comid[] }) => ({
          ...b,
          cards: (Array.isArray(b.cards) ? b.cards : []).filter((c) => !CARTOES_EXEMPLO.has(String(c?.id))),
        }));
    }
    /* números que vieram com a demonstração */
    Object.assign(any, {
      streak: 0,
      points: 0,
      weekPoints: 0,
      monthPoints: 0,
      actionPoints: 0,
      passPoints: 0,
      passClaimed: [],
      complimentAwarded: [],
      myComplimentsReceived: {},
      cheersGivenTotal: 0,
      missions: {
        progress: { cheer: 0, compliment: 0, close: 0, task: 0, focus: 0, review: 0, challenge: 0 },
        claimed: [],
      },
    });
  }
  s = any as SimState;
  return s;
}
