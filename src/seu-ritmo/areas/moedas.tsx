/* Área: moedas — pontos, missões da semana, liga/divisão,
   passe do mês e baús. Separado do App.tsx na reorganização
   por áreas (bastidores para o sócio): aqui moram as réguas
   (quanto vale cada ação, tetos, degraus e marcos) e as peças
   de tela das moedas; quem credita no estado é o App
   (applyGain e os resgates), porque ponto nasce de ação de
   outras áreas — hábito, atividade, tarefa, foco.
   Na tela, moeda secundária mora dentro de Conquistas, no Eu:
   na frente só chama, corrente e planta (areas/gamificacao).
   No aplicativo de verdade, esta área vira o módulo de
   recompensas, com tabelas próprias de pontos, missões,
   passe, baús e temporada da liga. */
import { Crown, Flame, Gem, Heart, Medal, type LucideIcon } from "lucide-react";

/* Missões da semana: progresso contado das ações reais (fechar o dia,
   incentivar, foco, revisão) e bônus resgatado uma única vez por missão. */
export type MissionId = "cheer" | "compliment" | "close" | "task" | "focus" | "review" | "challenge";

export interface MissionState {
  progress: Record<MissionId, number>;
  claimed: MissionId[];
}

/* Critérios de pontuação da liga — peso por esforço e por prova,
   cada ponto uma vez só, com teto diário por tipo para ninguém
   farmar repetindo a mesma ação. Valores atuais (POINTS abaixo):
   - check-in (fechar o dia cumprindo o combinado) +20, 1x/dia
   - atividade de hoje tem prêmio de prova, 1x/dia: Strava
     (comprovada) +15, lançada à mão +6
   - hábito feito +8 (1x por hábito/dia, até 5 hábitos pontuando/dia)
   - foco por duração: 10 min +3, 25 min +8, 50 min +15 (teto 15/dia)
   - revisão do dia +5 (1x/dia), passo de meta maior +5 (1x, sempre)
   - elogio +2 para quem dá e +5 para quem recebe, 1x por tipo e
     pessoa; incentivar +2 por pessoa/dia (até 5/dia)
   - tarefa concluída +3 (1x por tarefa/dia, até 5/dia)
   - marco de corrente (7/14/30/60/100 dias seguidos:
     +15/+25/+50/+100/+150, na virada do marco) é bônus
   Bônus (missão, passe, desafio, marco de corrente) soma na
   planta, na semana e na temporada, mas NÃO conta como ponto de
   ação: não desbloqueia o próximo degrau do passe nem alimenta
   desafio de pontos. Na tela, a tabela separa os dois grupos:
   ação do dia, do maior peso para o menor, e bônus à parte. */
/* peso dos pontos: o gesto central manda — check-in (fechar o
   dia) é o maior, depois atividade com prova e hábito feito;
   tarefa é organização e vale menos de propósito */
export const POINTS = {
  habit: 8,
  task: 3,
  closeDay: 20,
  cheer: 2,
  complimentGive: 2,
  complimentReceive: 5,
  goalStep: 5,
  review: 5,
  activityProofStrava: 15,
  activityProofManual: 6,
} as const;

/* tetos diários: repetir a mesma ação continua valendo socialmente
   (incentivar, concluir, marcar), só para de gerar ponto */
export const DAILY_POINT_CAPS = { habit: 5, task: 5, cheer: 5, focus: 15 } as const;

export function focusPointsFor(minutes: number): number {
  if (minutes >= 50) return 15;
  if (minutes >= 25) return 8;
  return 3;
}

export const STREAK_MILESTONE_BONUS: Record<number, number> = {
  7: 15,
  14: 25,
  30: 50,
  60: 100,
  100: 150,
  180: 200,
  365: 365,
};

/* Missões semanais simples com bônus: completar, resgatar, planta cresce.
   Só o próximo passo da semana; ranking, passe, missões e baús
   moram dentro de Conquistas, no Eu. */
export const WEEKLY_MISSIONS: {
  id: MissionId;
  title: string;
  target: number;
  bonus: number;
  tab: "hoje" | "juntos" | "comunidades" | "ferramentas" | "eu";
  tool?: "foco" | "revisao" | "tarefas";
}[] = [
  { id: "cheer", title: "Incentive 10 pessoas esta semana", target: 10, bonus: 20, tab: "juntos" },
  { id: "compliment", title: "Elogie 5 pessoas no perfil", target: 5, bonus: 20, tab: "juntos" },
  { id: "close", title: "Feche o dia 6 vezes", target: 6, bonus: 30, tab: "hoje" },
  { id: "task", title: "Conclua 8 tarefas esta semana", target: 8, bonus: 20, tab: "ferramentas", tool: "tarefas" },
  { id: "focus", title: "Faça 4 sessões de foco rápido", target: 4, bonus: 25, tab: "ferramentas", tool: "foco" },
  { id: "review", title: "Faça a revisão do dia 5 vezes", target: 5, bonus: 25, tab: "ferramentas", tool: "revisao" },
  { id: "challenge", title: "Cumpra 1 desafio entre amigos", target: 1, bonus: 20, tab: "juntos" },
];

/* Critérios da liga, abertos para a pessoa: peso por esforço e por
   prova, cada ponto uma vez só, teto diário por tipo */
export function PointsTable() {
  const missionBonus = WEEKLY_MISSIONS.reduce((sum, m) => sum + m.bonus, 0);
  /* dois grupos, para a tabela se ler sem esforço: o que a pessoa
     faz todo dia (do maior peso para o menor) e o bônus, que vem
     de vez em quando e não se compara com a ação do dia */
  const dailyRows: { label: string; value: string }[] = [
    { label: "Fechar o dia cumprindo o combinado (check-in)", value: `+${POINTS.closeDay}` },
    { label: "Atividade comprovada pelo Strava (prêmio de prova)", value: `+${POINTS.activityProofStrava}` },
    { label: "Foco rápido de 50 min (25 min vale +8; 10 min, +3)", value: "+15" },
    { label: "Hábito feito (até 5 pontuando por dia)", value: `+${POINTS.habit}` },
    { label: "Atividade lançada à mão (prêmio de prova menor)", value: `+${POINTS.activityProofManual}` },
    { label: "Revisão do dia", value: `+${POINTS.review}` },
    { label: "Passo de meta maior concluído", value: `+${POINTS.goalStep}` },
    { label: "Receber um elogio no perfil", value: `+${POINTS.complimentReceive}` },
    { label: "Tarefa concluída (até 5 pontuando por dia)", value: `+${POINTS.task}` },
    { label: "Elogiar alguém no perfil", value: `+${POINTS.complimentGive}` },
    { label: "Incentivar alguém (até 5 pontuando por dia)", value: `+${POINTS.cheer}` },
  ];
  const bonusRows: { label: string; value: string }[] = [
    { label: "Marco de dias seguidos (7, 14, 30, 60, 100…)", value: "+15 a +365" },
    { label: "Desafio cumprido (relâmpago a 21 dias)", value: "+15 a +80" },
    { label: "Missões da semana, somando todas", value: `até +${missionBonus}` },
  ];
  const renderRows = (rows: { label: string; value: string }[]) => (
    <ul className="mt-2 space-y-1.5">
      {rows.map((row) => (
        <li key={row.label} className="flex items-baseline justify-between gap-3 text-sm">
          <span>{row.label}</span>
          <span className="shrink-0 font-extrabold text-[var(--green)]">{row.value}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mt-4 rounded-2xl bg-[var(--surface-2)] px-4 py-3 text-left">
      <p className="text-sm leading-relaxed">
        <strong>Peso é quantos pontos cada ação vale.</strong> Fechar o dia
        (+{POINTS.closeDay}) vale quase 7 tarefas (+{POINTS.task} cada):
        constância com prova manda, organização e apoio valem menos de
        propósito.
      </p>
      <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
        Todo dia, do maior peso para o menor
      </p>
      {renderRows(dailyRows)}
      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
        Bônus, de vez em quando
      </p>
      {renderRows(bonusRows)}
      <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
        Cada ponto nasce uma vez só: desmarcar e remarcar ou repetir a mesma
        ação no dia não gera ponto dobrado, e cada tipo tem teto diário. O
        bônus soma na planta e no ranking do mês, mas não desbloqueia o
        passe — quem desbloqueia é o ponto de ação, do dia a dia. Um dia bom
        rende por volta de 45 a 60 pontos; todo mês a liga recomeça e todo
        mundo larga junto.
      </p>
    </div>
  );
}

/* Baú é raro de propósito: dentro dele vai recompensa de verdade
   (cupom de parceiro, desconto, dias grátis), então não pode sair
   toda hora. Só marco grande desbloqueia, sem sorteio: virar Ramo
   ou além na planta (por volta de 4 meses de constância — os níveis
   do começo celebram sem cupom) ou fechar 12 semanas seguidas sem
   quebrar a corrente de um mesmo hábito (3 meses), e depois a cada
   12 semanas seguidas a mais. Na simulação, as recompensas são
   exemplos ilustrativos de parceiros. */
export const CHEST_MIN_LEVEL_INDEX = 4; // Ramo
export const CHEST_CHAIN_WEEKS = 12;
export interface ChestReward {
  title: string;
  detail: string;
  code: string;
}

export interface RewardChest {
  id: string;
  milestone: string;
  detail: string;
  reward: ChestReward;
}

export const CHEST_REWARDS: ChestReward[] = [
  { title: "15% OFF em loja de esporte parceira", detail: "Cupom de parceiro (exemplo ilustrativo)", code: "RITMO15" },
  { title: "20% de desconto no Seu Ritmo", detail: "Desconto no aplicativo (exemplo ilustrativo)", code: "PLANTA20" },
  { title: "7 dias grátis do plano premium", detail: "Dias grátis no aplicativo (exemplo ilustrativo)", code: "7DIASRITMO" },
  { title: "10% OFF em alimentação saudável parceira", detail: "Cupom de parceiro (exemplo ilustrativo)", code: "SAUDE10" },
  { title: "1 mês com 50% de desconto no app", detail: "Promoção do aplicativo (exemplo ilustrativo)", code: "RITMO50" },
  { title: "Frete grátis em parceiro de bem-estar", detail: "Cupom de parceiro (exemplo ilustrativo)", code: "BEMESTAR" },
  { title: "25% OFF em parceiro de corrida", detail: "Cupom de parceiro (exemplo ilustrativo)", code: "CORRE25" },
  { title: "14 dias grátis do plano premium", detail: "Dias grátis no aplicativo (exemplo ilustrativo)", code: "14DIAS" },
];

/** Ilustração simples do baú, fechado ou aberto com o brilho da recompensa. */
export function ChestIcon({ open = false, size = 72 }: { open?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      {open && (
        <>
          <circle cx="32" cy="16" r="7" fill="#ffc21c" opacity="0.35" />
          <path d="M32 4 v6 M16 10 l4 5 M48 10 l-4 5" stroke="#ffc21c" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="17" r="4.5" fill="#ffc21c" />
        </>
      )}
      <path
        d={open ? "M10 30 L14 14 Q32 7 50 14 L54 30 Z" : "M10 30 Q10 13 32 13 Q54 13 54 30 Z"}
        fill="#8a6a45"
        stroke="#5f4630"
        strokeWidth="2.5"
      />
      <rect x="9" y="30" width="46" height="24" rx="4" fill="#a67c52" stroke="#5f4630" strokeWidth="2.5" />
      <rect x="28" y="24" width="8" height="16" rx="2" fill="#ffc21c" stroke="#b8860b" strokeWidth="2" />
      <circle cx="32" cy="33" r="2.6" fill="#5f4630" />
      <path d="M9 38 H55" stroke="#5f4630" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

/* Divisão é da temporada do mês, pelos pontos do mês — todo mês
   todo mundo recomeça junto e quem entrou agora consegue subir.
   Com o peso maior do check-in, dos hábitos e das atividades, um
   dia bom rende ~45 a 60 pontos; um mês constante passa de 1.300.
   Os degraus abaixo acompanham esse ritmo. */
export const DIVISIONS: { name: string; points: number; color: string; icon: LucideIcon }[] = [
  { name: "Bronze", points: 0, color: "#d08a4e", icon: Medal },
  { name: "Prata", points: 200, color: "#c7d0d8", icon: Medal },
  { name: "Ouro", points: 450, color: "#ffc21c", icon: Medal },
  { name: "Safira", points: 720, color: "#5b8def", icon: Gem },
  { name: "Esmeralda", points: 1020, color: "#2fe08c", icon: Heart },
  { name: "Rubi", points: 1360, color: "#ff5a4e", icon: Flame },
  { name: "Diamante", points: 1800, color: "#9adbe8", icon: Gem },
  { name: "Lenda", points: 2400, color: "#b388ff", icon: Crown },
];

export function divisionIndexFor(points: number): number {
  let index = 0;
  DIVISIONS.forEach((d, i) => {
    if (points >= d.points) index = i;
  });
  return index;
}

/* degraus do passe do mês: pontos do mês viram bônus, um resgate
   por degrau; todo mês o passe recomeça */
export const PASS_STEPS: { points: number; bonus: number }[] = [
  { points: 70, bonus: 10 },
  { points: 150, bonus: 10 },
  { points: 260, bonus: 15 },
  { points: 380, bonus: 15 },
  { points: 520, bonus: 20 },
  { points: 680, bonus: 25 },
  { points: 900, bonus: 30 },
  { points: 1140, bonus: 40 },
  { points: 1400, bonus: 50 },
  { points: 1700, bonus: 80 },
];
