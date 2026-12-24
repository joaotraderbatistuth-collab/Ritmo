/* Área: recompensas — crédito de pontos, missões, baús e corrente longa. Réguas (quanto vale) moram em areas/moedas.tsx; aqui fica quem credita. No aplicativo real vira serviço de eventos: a área emite o fato e recompensas escutam, sem escrever na tabela da outra. */
import {
doublePointsActive,
type SimState
} from "./estado";
import {
LEVELS,
levelIndexFor,
type PlantLevel
} from "./gamificacao";
import {
CHEST_CHAIN_WEEKS,
CHEST_MIN_LEVEL_INDEX,
CHEST_REWARDS,
DAILY_POINT_CAPS,
POINTS,
type MissionId,
type MissionState,
type RewardChest
} from "./moedas";
import {
type BoardCard
} from "./quadros-regras";

/* ---------- gamificação evolutiva: da semente à Floresta Amazônica ---------- */


export function bumpMission(state: SimState, id: MissionId, delta = 1): MissionState {
  return {
    ...state.missions,
    progress: {
      ...state.missions.progress,
      [id]: Math.max(0, (state.missions.progress[id] ?? 0) + delta),
    },
  };
}

/* concluir tarefa da matriz pontua e alimenta a missão própria, uma
   vez por tarefa por dia: reabrir e concluir de novo no mesmo dia não
   duplica ponto nem progresso. Cartão sem quadrante não pontua aqui —
   ele pode virar conquista compartilhada nos Quadros. */
export function awardTaskCompletion(base: SimState, card: BoardCard): SimState {
  if (!card.quadrant) return base;
  const key = `task:${card.id}`;
  if (base.habitAwarded.includes(key)) return base;
  const withinCap = awardedTodayCount(base, "task:") < DAILY_POINT_CAPS.task;
  return applyGain(
    {
      ...base,
      habitAwarded: [...base.habitAwarded, key],
      missions: bumpMission(base, "task"),
    },
    withinCap ? POINTS.task : 0,
  );
}

export function taskAwardedToday(state: SimState, card: BoardCard): boolean {
  return state.habitAwarded.includes(`task:${card.id}`);
}

export function applyGain(
  base: SimState,
  delta: number,
  kind: "acao" | "bonus" = "acao",
): SimState {
  /* semana em dobro do gratuito: ponto de ação vale 2x até o dia
     guardado — bônus do baú surpresa de domingo, uma vez só no
     Galhinho, para a Revisão do dia liberar logo. Bônus de
     missão/passe/baú não dobra, para não virar fábrica de ponto */
  const effectiveDelta =
    kind === "acao" && delta > 0 && doublePointsActive(base) ? delta * 2 : delta;
  const gain = Math.max(0, effectiveDelta);
  return {
    ...base,
    points: Math.max(0, base.points + effectiveDelta),
    weekPoints: (base.weekPoints ?? 0) + gain,
    monthPoints: (base.monthPoints ?? 0) + gain,
    actionPoints: (base.actionPoints ?? base.points) + (kind === "acao" ? gain : 0),
    passPoints: (base.passPoints ?? base.monthPoints ?? 0) + (kind === "acao" ? gain : 0),
  };
}

/* quantas chaves de um tipo já pontuaram hoje (tetos diários) */
export function awardedTodayCount(state: SimState, prefix: string): number {
  return state.habitAwarded.filter((key) => key.startsWith(prefix)).length;
}



/* ---------- baú de recompensa por constância ---------- */


/* Maior sequência de semanas fechadas seguidas (tracinhos verdes sem
   quebra) já alcançada num mesmo hábito. Só semana já fechada conta:
   o baú nasce na virada da semana e não some se a pessoa desmarcar
   algo depois. Somar tracinhos de vários hábitos não vale — era isso que
   fazia baú sair fácil demais. */
export function longestChainRun(state: SimState): number {
  let best = 0;
  for (const habit of state.habits) {
    let run = 0;
    for (const link of habit.chain) {
      run = link === "done" ? run + 1 : 0;
      if (run > best) best = run;
    }
  }
  return best;
}

/* Corrente viva mais longa agora, para mostrar o rumo ao próximo baú
   sem prometer o que uma quebra já desfez. Conta também a semana
   atual já cumprida, igual ao cartão do hábito; o baú em si só
   desbloqueia na virada, com a semana fechada de verdade. */
export function currentChainRun(state: SimState): { run: number; habitName: string | null } {
  let best = 0;
  let habitName: string | null = null;
  for (const habit of state.habits) {
    let run = habit.weekDone >= habit.weekTarget ? 1 : 0;
    for (let i = habit.chain.length - 1; i >= 0; i--) {
      if (habit.chain[i] !== "done") break;
      run++;
    }
    if (run > best) {
      best = run;
      habitName = habit.name;
    }
  }
  return { run: best, habitName };
}

/* O próximo marco grande que rende baú, pelos dois caminhos. */
export function nextChestInfo(state: SimState): {
  level: PlantLevel | null;
  missingPoints: number;
  chainRun: number;
  chainHabitName: string | null;
  chainTarget: number;
} {
  const levelIndex = levelIndexFor(state.points);
  const nextLevelIndex = Math.max(CHEST_MIN_LEVEL_INDEX, levelIndex + 1);
  const level = LEVELS[nextLevelIndex] ?? null;
  const current = currentChainRun(state);
  const chainTarget =
    (Math.floor(longestChainRun(state) / CHEST_CHAIN_WEEKS) + 1) * CHEST_CHAIN_WEEKS;
  return {
    level,
    missingPoints: level ? Math.max(0, level.points - state.points) : 0,
    chainRun: current.run,
    chainHabitName: current.habitName,
    chainTarget,
  };
}

export function rewardChests(state: SimState): RewardChest[] {
  const chests: Omit<RewardChest, "reward">[] = [];
  const levelIndex = levelIndexFor(state.points);
  for (let i = CHEST_MIN_LEVEL_INDEX; i <= levelIndex; i++) {
    const level = LEVELS[i];
    if (!level) continue;
    chests.push({
      id: `bau-nivel-${i}`,
      milestone: `Você virou ${level.name}`,
      detail: `Marco grande da planta (${level.marco})`,
    });
  }
  const run = longestChainRun(state);
  for (let n = CHEST_CHAIN_WEEKS; n <= run; n += CHEST_CHAIN_WEEKS) {
    chests.push({
      id: `bau-corrente-${n}`,
      milestone: `${n} semanas seguidas sem quebrar a corrente`,
      detail: "Marco grande de constância em um hábito",
    });
  }
  return chests.map((chest, i) => ({
    ...chest,
    reward: CHEST_REWARDS[i % CHEST_REWARDS.length] ?? {
      title: "Recompensa de parceiro",
      detail: "Exemplo ilustrativo",
      code: "RITMO",
    },
  }));
}

export function unopenedChests(state: SimState): RewardChest[] {
  return rewardChests(state).filter((chest) => !state.openedChests.includes(chest.id));
}


