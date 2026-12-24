/* Área: gamificação — planta (Semente → Floresta Amazônica) e
   chama da constância (Faísca → Deus da Constância).
   Separado do App.tsx na reorganização por áreas (bastidores
   para o sócio): níveis, nomes e desenhos, sem depender do
   estado da simulação. */
import { useId, type ReactNode } from "react";

export interface PlantLevel {
  name: string;
  points: number;
  marco: string;
}

// Jornada longa de verdade: com um dia bom rendendo ~45 a 60 pontos (check-in, hábitos e atividades pesam mais), os
// marcos caem em meses e anos — até a Floresta (3 anos) e só mais
// dois graus depois: Floresta densa (5 anos) e Floresta Amazônica,
// o topo aos 10 anos.
export const LEVELS: PlantLevel[] = [
  { name: "Semente", points: 0, marco: "o começo" },
  { name: "Broto", points: 150, marco: "primeira semana" },
  { name: "Mudinha", points: 900, marco: "por volta de 1 mês" },
  { name: "Galhinho", points: 1800, marco: "por volta de 2 meses" },
  { name: "Ramo", points: 3600, marco: "por volta de 4 meses" },
  { name: "Árvore jovem", points: 5400, marco: "por volta de 6 meses" },
  { name: "Árvore", points: 8100, marco: "por volta de 9 meses" },
  { name: "Árvore frondosa", points: 10800, marco: "1 ano" },
  { name: "Bosque", points: 21600, marco: "2 anos" },
  { name: "Floresta", points: 32400, marco: "3 anos" },
  { name: "Floresta densa", points: 54000, marco: "5 anos" },
  { name: "Floresta Amazônica", points: 108000, marco: "10 anos" },
];

export function levelIndexFor(points: number): number {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (points >= level.points) index = i;
  });
  return index;
}

export function levelInfo(points: number): {
  index: number;
  level: PlantLevel;
  next: PlantLevel | null;
  missing: number;
  progressPct: number;
} {
  const index = levelIndexFor(points);
  const level = LEVELS[index] ?? { name: "Semente", points: 0, marco: "o começo" };
  const next = LEVELS[index + 1] ?? null;
  const missing = next ? Math.max(0, next.points - points) : 0;
  const progressPct = next
    ? Math.min(100, Math.max(0, ((points - level.points) / (next.points - level.points)) * 100))
    : 100;
  return { index, level, next, missing, progressPct };
}

export function leveledUpName(prevPoints: number, nextPoints: number): string | null {
  const prev = levelIndexFor(prevPoints);
  const next = levelIndexFor(nextPoints);
  return next > prev ? (LEVELS[next]?.name ?? null) : null;
}


/** Fotinha da planta em cada etapa, da semente à Floresta
    Amazônica (desenho atualizado em 19/12/2026, à noite, a pedido
    dele: mais bonita, simbolizando cada etapa). Desenho próprio da
    planta — folhas, terra, copa e rio — sem ligação com a imagem
    da chama: nada de cor, brilho ou faísca de fogo aqui. */
export function PlantIcon({ level, size = 48, dim = false }: { level: number; size?: number; dim?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  /* paleta natural da planta: verdes em camadas (fundo escuro,
     meio vivo, ponta clarinha), tronco e terra marrons */
  const deep = dim ? "#2c3a34" : "#0f7a4a";
  const mid = dim ? "#3d4f47" : "#1db877";
  const light = dim ? "#54665c" : "#5fd68f";
  const pale = dim ? "#6b7d72" : "#a9ecc0";
  const trunk = dim ? "#3d4f47" : "#7a5230";
  const trunkDark = dim ? "#2c3a34" : "#5d3d22";
  const soil = dim ? "#33413a" : "#4a3421";
  const soilLight = dim ? "#42534a" : "#6b4a2c";
  const seedTone = dim ? "#54665c" : "#c98d4b";
  const fruit = dim ? "#54665c" : "#ff8a7a";
  const river = dim ? "#42534a" : "#2fb9c9";

  /* folha de verdade: ponta, barriga e nervura, girada e
     dimensionada a partir da base (x, y) */
  const leaf = (x: number, y: number, angle: number, len = 15, fill = light) => (
    <g key={`${x}-${y}-${angle}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${len / 20})`}>
      <path d="M0 0 C6 -7.5 14 -8.5 20 0 C14 8.5 6 7.5 0 0 Z" fill={fill} />
      <path d="M1.5 -0.5 C7 -6.5 14 -7.2 19 -0.6 C13 -3.4 7 -3.2 1.5 -0.5 Z" fill="#ffffff" opacity="0.28" />
      <path d="M2 0 C8 -1 14 -1 18.5 0" stroke={deep} strokeWidth="1.4" fill="none" opacity="0.55" strokeLinecap="round" />
      <circle cx="13.5" cy="-2.6" r="1.15" fill="#eafff2" opacity="0.9" />
    </g>
  );
  /* copa em camadas: círculos sobrepostos do verde fundo ao
     clarinho, com brilhos de folha por cima */
  const canopy = (cx: number, cy: number, r: number, tone: "normal" | "back" = "normal") => {
    const top = tone === "back" ? mid : light;
    return (
      <g key={`${cx}-${cy}-${r}`}>
        <circle cx={cx - r * 0.72} cy={cy + r * 0.38} r={r * 0.66} fill={deep} />
        <circle cx={cx + r * 0.72} cy={cy + r * 0.38} r={r * 0.66} fill={deep} />
        <circle cx={cx} cy={cy + r * 0.3} r={r * 0.92} fill={`url(#plant-canopy-${uid})`} />
        <circle cx={cx - r * 0.42} cy={cy - r * 0.28} r={r * 0.62} fill={top} />
        <circle cx={cx + r * 0.45} cy={cy - r * 0.22} r={r * 0.56} fill={top} />
        <circle cx={cx} cy={cy - r * 0.5} r={r * 0.55} fill={top} />
        <circle cx={cx - r * 0.35} cy={cy - r * 0.45} r={r * 0.16} fill={pale} opacity="0.85" />
        <circle cx={cx + r * 0.3} cy={cy - r * 0.05} r={r * 0.13} fill={pale} opacity="0.7" />
        <circle cx={cx + r * 0.62} cy={cy + r * 0.42} r={r * 0.12} fill={pale} opacity="0.55" />
        <circle cx={cx - r * 0.62} cy={cy + r * 0.1} r={r * 0.1} fill={pale} opacity="0.6" />
        <circle cx={cx + r * 0.12} cy={cy - r * 0.72} r={r * 0.11} fill="#eafff2" opacity="0.75" />
        <path d={`M${cx - r * 0.5} ${cy - r * 0.55} q${r * 0.18} ${-r * 0.16} ${r * 0.36} ${-r * 0.05}`} stroke="#eafff2" strokeWidth={Math.max(1, r * 0.09)} fill="none" strokeLinecap="round" opacity="0.5" />
      </g>
    );
  };
  /* árvore: tronco afunilando, galhos e copa em camadas */
  const tree = (cx: number, groundY: number, canopyY: number, r: number, tone: "normal" | "back" = "normal") => (
    <g key={`${cx}-${canopyY}`}>
      <path
        d={`M${cx - 2.6} ${groundY} C${cx - 1.6} ${groundY - (groundY - canopyY) * 0.45} ${cx - 1.2} ${canopyY + r * 0.7} ${cx} ${canopyY + r * 0.35} C${cx + 1.2} ${canopyY + r * 0.7} ${cx + 1.6} ${groundY - (groundY - canopyY) * 0.45} ${cx + 2.6} ${groundY} Z`}
        fill={`url(#plant-trunk-${uid})`}
      />
      <path d={`M${cx} ${canopyY + r * 0.95} C${cx - r * 0.4} ${canopyY + r * 0.6} ${cx - r * 0.65} ${canopyY + r * 0.4} ${cx - r * 0.8} ${canopyY + r * 0.15}`} stroke={trunkDark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d={`M${cx} ${canopyY + r * 0.95} C${cx + r * 0.4} ${canopyY + r * 0.6} ${cx + r * 0.65} ${canopyY + r * 0.4} ${cx + r * 0.8} ${canopyY + r * 0.15}`} stroke={trunkDark} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {canopy(cx, canopyY, r, tone)}
    </g>
  );
  /* montinho de terra com graminha: a base de toda etapa */
  const ground = (
    <g>
      <path d="M6 60 C14 54.5 24 53 32 53 C40 53 50 54.5 58 60 C50 62.5 14 62.5 6 60 Z" fill={soil} />
      <path d="M14 57.5 C22 55 42 55 50 57.5 C42 59.5 22 59.5 14 57.5 Z" fill={soilLight} opacity="0.8" />
      <circle cx="20" cy="58.6" r="1" fill={soilLight} />
      <circle cx="44" cy="58.2" r="1.1" fill={soilLight} />
      <circle cx="32" cy="59.4" r="0.9" fill={soilLight} />
      <path d="M13 56 C12.4 53.4 11.4 51.8 9.8 50.6 M15.5 55.8 C15.6 53.2 16.4 51.4 17.8 50.2" stroke={mid} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M51 56 C51.6 53.4 52.6 51.8 54.2 50.6 M48.5 55.8 C48.4 53.2 47.6 51.4 46.2 50.2" stroke={mid} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  );
  const fruits = (spots: [number, number][]) => (
    <g>
      {spots.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="2.5" fill={fruit} />
          <circle cx={x - 0.8} cy={y - 0.9} r="0.8" fill="#ffd9d2" opacity="0.9" />
        </g>
      ))}
    </g>
  );

  let body: ReactNode;
  switch (level) {
    case 0: // Semente: na terra, rachando, com a primeira pontinha verde
      body = (
        <>
          <path d="M32 53 C31 48 31.5 44 33.5 40.5" stroke={light} strokeWidth="3" fill="none" strokeLinecap="round" />
          {leaf(33.5, 40.5, -38, 12, pale)}
          <path d="M32 44 C26.5 44 22.5 48.5 23 53.5 C23.4 57.5 27 59.5 32 59.5 C37 59.5 40.6 57.5 41 53.5 C41.5 48.5 37.5 44 32 44 Z" fill={seedTone} />
          <path d="M32 44 C29.5 48.5 29.5 54 32 59.5 C34.5 54 34.5 48.5 32 44 Z" fill={soilLight} opacity="0.55" />
          <path d="M27 50.5 C29 52 35 52 37 50.5" stroke={trunkDark} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.6" />
        </>
      );
      break;
    case 1: // Broto: caule fininho e as duas primeiras folhas
      body = (
        <>
          <path d="M32 55 C32 47 32 40 32 33" stroke={mid} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          {leaf(32, 34, 205, 17)}
          {leaf(32, 34, -25, 17)}
          {leaf(32, 33, -90, 10, pale)}
        </>
      );
      break;
    case 2: // Mudinha: caule crescendo, folhas alternadas dos dois lados
      body = (
        <>
          <path d="M32 55 C32 45 32 34 32 24" stroke={mid} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          {leaf(32, 45, 200, 14, mid)}
          {leaf(32, 42, -20, 14, mid)}
          {leaf(32, 35, 205, 15)}
          {leaf(32, 32, -25, 15)}
          {leaf(32, 25, 215, 12, pale)}
          {leaf(32, 25, -35, 12, pale)}
        </>
      );
      break;
    case 3: // Galhinho: tronquinho com galhos e tufinhos de folha nas pontas
      body = (
        <>
          <path d="M32 55 C32 44 32 32 32 21" stroke={trunk} strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <path d="M32 41 C26.5 37.5 21.5 34 17.5 29.5 M32 33 C37.5 29.5 42.5 26 46.5 21.5" stroke={trunk} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          {canopy(15, 26, 7)}
          {canopy(49, 18, 7)}
          {canopy(32, 15, 8)}
        </>
      );
      break;
    case 4: // Ramo: galho grosso inclinado, cheio de folhas e botões
      body = (
        <>
          <path d="M19 56 C25 44 31 31 39 17" stroke={trunk} strokeWidth="5.2" fill="none" strokeLinecap="round" />
          <path d="M27 42 C21.5 38.5 16.5 34.5 13 29.5 M34 29 C39.5 26 44.5 22.5 48.5 18" stroke={trunk} strokeWidth="3.2" fill="none" strokeLinecap="round" />
          {leaf(13, 29.5, 215, 15)}
          {leaf(20, 38, 195, 14, mid)}
          {leaf(48.5, 18, -30, 15)}
          {leaf(41, 24, -10, 14, mid)}
          {leaf(39, 17, -55, 15, pale)}
          {leaf(30, 30, 230, 12)}
          <circle cx="45" cy="27" r="2.6" fill={pale} />
          <circle cx="24" cy="26" r="2.6" fill={pale} />
        </>
      );
      break;
    case 5: // Árvore jovem: tronco fino e copinha redonda
      body = tree(32, 56, 23, 13);
      break;
    case 6: // Árvore: copa cheia em camadas
      body = tree(32, 56, 20, 16);
      break;
    case 7: // Árvore frondosa: copa larga, cipós e frutinhas
      body = (
        <>
          {tree(32, 56, 17, 18)}
          <path d="M15 26 C14 32 15 37 13.5 42 M49 26 C50 32 49 37 50.5 42" stroke={deep} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
          {leaf(13.5, 42, 80, 9, mid)}
          {leaf(50.5, 42, 100, 9, mid)}
          {fruits([[22, 20], [36, 13], [45, 24], [17, 28], [31, 26]])}
        </>
      );
      break;
    case 8: // Bosque: duas árvores e arbusto no meio
      body = (
        <>
          {tree(21, 56, 21, 13)}
          {tree(45, 56, 30, 10, "back")}
          {canopy(34, 49, 7)}
        </>
      );
      break;
    case 9: // Floresta: três árvores em profundidade
      body = (
        <>
          {tree(14, 56, 31, 9, "back")}
          {tree(50, 56, 31, 9, "back")}
          {tree(32, 56, 19, 15)}
          {canopy(21, 50, 6)}
          {canopy(44, 50, 6)}
        </>
      );
      break;
    case 10: // Floresta densa: copas se encostando, mata fechada
      body = (
        <>
          {tree(11, 56, 28, 10, "back")}
          {tree(53, 56, 28, 10, "back")}
          {tree(24, 56, 17, 13)}
          {tree(41, 56, 20, 12)}
          {canopy(32, 47, 8)}
          {fruits([[20, 20], [38, 16], [48, 27]])}
        </>
      );
      break;
    default: // Floresta Amazônica: sumaúma gigante, raízes de apoio e rio
      body = (
        <>
          {tree(10, 54, 32, 8, "back")}
          {tree(54, 54, 32, 8, "back")}
          {/* tronco largo com raízes tabulares, marca da sumaúma */}
          <path d="M28.5 55 C29.5 44 30 34 30.5 25 L33.5 25 C34 34 34.5 44 35.5 55 L40 57 L35.8 57.5 L32 56 L28.2 57.5 L24 57 Z" fill={`url(#plant-trunk-${uid})`} />
          <path d="M32 27 C26 23 20 20 15 17 M32 27 C38 23 44 20 49 17 M32 25 C32 20 32 16 32 12" stroke={trunkDark} strokeWidth="3" fill="none" strokeLinecap="round" />
          {canopy(32, 14, 15)}
          {canopy(15, 22, 8)}
          {canopy(49, 22, 8)}
          <path d="M18 27 C17 33 18 38 16.5 43 M46 27 C47 33 46 38 47.5 43" stroke={deep} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85" />
          {/* ararinha pousada na copa: o sinal da Amazônia */}
          <g>
            <ellipse cx="44" cy="10.5" rx="2.6" ry="3.4" fill={dim ? "#54665c" : "#2e9be6"} transform="rotate(18 44 10.5)" />
            <circle cx="46.2" cy="7.6" r="1.9" fill={dim ? "#54665c" : "#2e9be6"} />
            <path d="M47.8 7.4 L50 8.2 L47.7 9.2 Z" fill={dim ? "#42534a" : "#f2f7f4"} />
            <path d="M42.4 13.4 C41.4 16 40.6 18 39.4 19.6" stroke={dim ? "#54665c" : "#ff8a7a"} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
          {/* rio passando na frente da mata */}
          <path d="M4 59.5 C16 56.5 26 61 38 58.5 C47 56.7 55 57.5 60 59.5 C52 62.8 12 62.8 4 59.5 Z" fill={river} opacity="0.9" />
          <path d="M14 59.3 C20 58 26 59.8 32 58.8 M40 59.6 C45 58.7 50 59.4 54 59" stroke="#d6f7fb" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
        </>
      );
      break;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id={`plant-trunk-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={trunkDark} />
          <stop offset="45%" stopColor={trunk} />
          <stop offset="100%" stopColor={trunkDark} />
        </linearGradient>
        <radialGradient id={`plant-canopy-${uid}`} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={deep} />
        </radialGradient>
        <radialGradient id={`plant-halo-${uid}`} cx="0.5" cy="0.45" r="0.55">
          <stop offset="0%" stopColor={light} stopOpacity={dim ? 0.05 : 0.32} />
          <stop offset="60%" stopColor={mid} stopOpacity={dim ? 0.03 : 0.14} />
          <stop offset="100%" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* halo de vida atrás da planta, crescendo com o nível,
          no mesmo espírito do brilho das chamas */}
      <circle cx="32" cy="34" r={17 + Math.min(level, 11) * 1.35} fill={`url(#plant-halo-${uid})`} />
      <ellipse cx="32" cy="60.5" rx="17" ry="2.6" fill="#000000" opacity="0.35" />
      {ground}
      {body}
      {/* gotinhas de orvalho brilhando ao redor */}
      {!dim && (
        <g fill="#eafff2">
          <circle cx="13" cy="20" r="1.1" opacity="0.8" />
          <circle cx="52" cy="15" r="0.9" opacity="0.7" />
          <circle cx="56" cy="34" r="1" opacity="0.6" />
          <circle cx="8" cy="38" r="0.8" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}


/* Chama do ritmo: nome próprio, de constância e foco, desvinculado
   da planta (que é o crescimento: Semente, Broto, Mudinha... até a
   Floresta Amazônica). As duas sobem juntas nos pontos, mas cada uma
   conta uma história: a planta, o quanto você cresceu; a chama, o
   quanto você é constante — da Faísca ao Deus da Constância. A chama
   muda de cor e ganha brilho e detalhes a cada nível: faíscas, chamas
   laterais, halo e núcleo acendem um a um na trilha. */
export const FLAME_NAMES: string[] = [
  "Faísca",
  "Fazedor",
  "Constante",
  "Persistente",
  "Disciplinado",
  "Imparável",
  "Guardião da Chama",
  "Mestre do Foco",
  "Lenda da Constância",
  "Mito da Constância",
  "Deus do Foco",
  "Deus da Constância",
];

export function flameName(index: number): string {
  return FLAME_NAMES[Math.min(Math.max(index, 0), FLAME_NAMES.length - 1)] ?? "Faísca";
}
export const FLAME_STYLES: {
  outer: string;
  inner: string;
  core: string;
  glow: string;
  sparks: number;
  sideFlames: number;
  halo: number;
}[] = [
  { outer: "#e8871e", inner: "#f5a83d", core: "#ffd21f", glow: "#e8871e", sparks: 0, sideFlames: 0, halo: 0.1 },
  { outer: "#f0761a", inner: "#ffa02e", core: "#ffe066", glow: "#f0761a", sparks: 0, sideFlames: 0, halo: 0.14 },
  { outer: "#ff8a1e", inner: "#ffb02e", core: "#fff3b0", glow: "#ff8a1e", sparks: 1, sideFlames: 0, halo: 0.18 },
  { outer: "#f5a623", inner: "#ffc21c", core: "#fff8d6", glow: "#ffc21c", sparks: 2, sideFlames: 0, halo: 0.22 },
  { outer: "#a8c61e", inner: "#d8e62e", core: "#fff3b0", glow: "#b8e62e", sparks: 2, sideFlames: 1, halo: 0.26 },
  { outer: "#00c95e", inner: "#2fe08c", core: "#d6ffe9", glow: "#00dc82", sparks: 3, sideFlames: 1, halo: 0.3 },
  { outer: "#00b37a", inner: "#00dc82", core: "#eafff3", glow: "#00dc82", sparks: 3, sideFlames: 2, halo: 0.34 },
  { outer: "#00a86b", inner: "#2fe08c", core: "#ffc21c", glow: "#2fe08c", sparks: 4, sideFlames: 2, halo: 0.38 },
  { outer: "#00a8a8", inner: "#00c9a7", core: "#d6fff5", glow: "#00c9a7", sparks: 4, sideFlames: 2, halo: 0.42 },
  { outer: "#2e9be6", inner: "#38c9c9", core: "#e0f7ff", glow: "#38b6c9", sparks: 5, sideFlames: 2, halo: 0.46 },
  { outer: "#7c6cff", inner: "#b388ff", core: "#ffc21c", glow: "#9a7bff", sparks: 6, sideFlames: 2, halo: 0.5 },
  { outer: "#00dc82", inner: "#38c9c9", core: "#ffd21f", glow: "#00e0b8", sparks: 7, sideFlames: 2, halo: 0.58 },
];

export const FLAME_SPARKS: { cx: number; cy: number; r: number }[] = [
  { cx: 14, cy: 18, r: 1.8 },
  { cx: 50, cy: 14, r: 2 },
  { cx: 10, cy: 32, r: 1.5 },
  { cx: 54, cy: 30, r: 1.6 },
  { cx: 20, cy: 8, r: 1.6 },
  { cx: 44, cy: 6, r: 1.8 },
  { cx: 32, cy: 3, r: 2 },
];

/* como a chama muda a cada nível: cor e detalhe que ela ganha */
export const FLAME_DESCRIPTIONS: string[] = [
  "Brasa âmbar, pequena e quietinha: o fogo acabou de acender.",
  "Chama laranja ganhando corpo, com o miolo aceso.",
  "Dourada, com o núcleo brilhando e a primeira faísca.",
  "Amarela viva, faíscas subindo dos dois lados.",
  "Esverdeando, com a primeira chamazinha ao lado.",
  "Verde da marca, forte, com faíscas e chama lateral.",
  "Verde profundo, com duas chamas laterais guardando o fogo.",
  "Verde com coração dourado: foco de mestre, chama de respeito.",
  "Turquesa lendária, halo maior e faíscas por toda a volta.",
  "Azul-esverdeada de mito, com anel de luz ao redor.",
  "Violeta rara, muitas faíscas: quase uma aurora.",
  "Aurora completa: verde, turquesa e dourado, arcos e estrelas em volta da chama do Deus da Constância.",
];

export function RhythmFlame({
  level,
  size = 32,
  dim = false,
  pulse = false,
  color,
}: {
  level: number;
  size?: number;
  dim?: boolean;
  pulse?: boolean;
  /* cor da pessoa (perfil dela): a chama veste essa cor em vez
     da cor do nível, mantendo faíscas e detalhes do nível */
  color?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const style = FLAME_STYLES[
    Math.min(Math.max(level, 0), FLAME_STYLES.length - 1)
  ] ?? {
    outer: "#e8871e",
    inner: "#f5a83d",
    core: "#ffd21f",
    glow: "#e8871e",
    sparks: 0,
    sideFlames: 0,
    halo: 0.1,
  };
  const outer = dim ? "#3d4f47" : (color ?? style.outer);
  const inner = dim ? "#2c3a34" : (color ?? style.inner);
  const core = dim ? "#3d4f47" : color ? "#ffffff" : style.core;
  const glow = color ?? style.glow;
  const topLevel = level >= FLAME_STYLES.length - 1;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      className={`shrink-0 ${pulse && !dim ? "anim-flame" : ""}`}
      style={
        dim
          ? undefined
          : { filter: `drop-shadow(0 0 ${Math.round(size * (0.08 + style.halo * 0.35))}px ${glow})` }
      }
    >
      <defs>
        <radialGradient id={`flame-halo-${uid}`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor={glow} stopOpacity={dim ? 0 : style.halo} />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`flame-body-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={outer} />
          <stop offset="100%" stopColor={inner} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="30" fill={`url(#flame-halo-${uid})`} />
      {level >= 9 && !dim && (
        <circle
          cx="32"
          cy="33"
          r="29"
          fill="none"
          stroke={inner}
          strokeWidth="1.2"
          strokeDasharray="2 6"
          opacity="0.55"
        />
      )}
      {topLevel && !dim && (
        <>
          {/* aurora do Deus da Constância: arcos em volta da chama */}
          <path d="M8 44 A27 27 0 0 1 22 9" fill="none" stroke={color ?? "#2fe08c"} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
          <path d="M56 44 A27 27 0 0 0 42 9" fill="none" stroke={color ?? "#38c9c9"} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
          <path d="M14 52 A24 24 0 0 0 50 52" fill="none" stroke={color ?? "#ffc21c"} strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          <circle
            cx="32"
            cy="33"
            r="27"
            fill="none"
            stroke={core}
            strokeWidth="1.6"
            strokeDasharray="3 5"
            opacity="0.75"
          />
          {/* estrelinhas de quatro pontas ao redor */}
          <path d="M12 12 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" fill={color ?? "#ffd21f"} />
          <path d="M52 8 l1.3 3.2 3.2 1.3 -3.2 1.3 -1.3 3.2 -1.3 -3.2 -3.2 -1.3 3.2 -1.3 Z" fill={color ?? "#d6fff5"} />
          <path d="M56 26 l1.1 2.7 2.7 1.1 -2.7 1.1 -1.1 2.7 -1.1 -2.7 -2.7 -1.1 2.7 -1.1 Z" fill={color ?? "#ffc21c"} />
        </>
      )}
      {style.sideFlames >= 1 && (
        <path
          d="M13 58 C8 50 9 42 14 34 C15 41 19 44 19 50 a6.5 6.5 0 1 1 -6 8 Z"
          fill={inner}
          opacity="0.75"
        />
      )}
      {style.sideFlames >= 2 && (
        <path
          d="M51 58 C56 50 55 42 50 34 C49 41 45 44 45 50 a6.5 6.5 0 1 0 6 8 Z"
          fill={inner}
          opacity="0.75"
        />
      )}
      <path
        d="M32 5 C37 15 47 22 47 36 a15 15 0 1 1 -30 0 C17 25 25 16 32 5 Z"
        fill={`url(#flame-body-${uid})`}
      />
      {level >= 1 && (
        <path
          d="M32 20 C35.5 27 41 31 41 39 a9 9 0 1 1 -18 0 C23 32 28 27 32 20 Z"
          fill={inner}
          opacity="0.9"
        />
      )}
      {level >= 2 && (
        <path
          d="M32 33 C34 37 36.5 39.5 36.5 43 a4.5 4.5 0 1 1 -9 0 C27.5 39.5 30 37 32 33 Z"
          fill={core}
        />
      )}
      {!dim &&
        FLAME_SPARKS.slice(0, style.sparks).map((spark, i) => (
          <circle
            key={i}
            cx={spark.cx}
            cy={spark.cy}
            r={spark.r}
            fill={i % 2 === 0 ? core : inner}
            opacity="0.9"
          />
        ))}
    </svg>
  );
}
