/* Ferramentas — ordem das ferramentas no menu, módulo puro
   separado de ferramentas.tsx na auditoria de 20/12/2026.
   Regra: nenhuma ferramenta é fixa — o Assistente também muda
   de posição (20/12/2026); sem ordem salva, nasce primeiro,
   como antes. A ordem que a pessoa organizar vale nos dois
   modos porque mora numa fonte só (`toolOrder` no estado;
   no aplicativo real, `user_settings`). Ferramenta escondida
   no Simples guarda o lugar dela na ordem completa e volta
   como estava ao entrar no Completo. */

export interface ToolWithKey {
  key: string;
}

/* Completo: ordem salva primeiro (sem repetir nem inventar
   ferramenta que não existe), depois as que ainda não têm
   lugar salvo, na ordem de partida */
export function orderToolsBySavedOrder<T extends ToolWithKey>(
  tools: T[],
  toolOrder: string[],
): T[] {
  const ordered = [
    ...[...new Set(toolOrder)]
      .map((key) => tools.find((tool) => tool.key === key))
      .filter((tool): tool is T => Boolean(tool)),
    ...tools.filter((tool) => !toolOrder.includes(tool.key)),
  ];
  return ordered.filter(
    (tool, index, all) =>
      all.findIndex((other) => other.key === tool.key) === index,
  );
}

/* Simples: só o liberado (essencial + brinde de baú já
   aberto), na ordem salva quando houver; sem ordem salva,
   vale a ordem de partida do Simples */
export function orderSimpleTools<T extends ToolWithKey>(
  tools: T[],
  simpleDefaultKeys: string[],
  toolOrder: string[],
): T[] {
  const rank = (key: string) => {
    const saved = toolOrder.indexOf(key);
    return saved >= 0
      ? saved
      : toolOrder.length + simpleDefaultKeys.indexOf(key);
  };
  return [...simpleDefaultKeys]
    .sort((a, b) => rank(a) - rank(b))
    .map((key) => tools.find((tool) => tool.key === key))
    .filter((tool): tool is T => Boolean(tool));
}

/* salvar a ordem das visíveis sem perder o lugar das
   escondidas: a ordem completa troca só as posições das
   visíveis, na sequência nova */
export function mergeToolOrder(
  allKeys: string[],
  toolOrder: string[],
  visibleKeys: string[],
): string[] {
  const full = [
    ...[...new Set(toolOrder)].filter((key) => allKeys.includes(key)),
    ...allKeys.filter((key) => !toolOrder.includes(key)),
  ];
  let next = 0;
  const merged = full.map((key) =>
    visibleKeys.includes(key) ? (visibleKeys[next++] ?? key) : key,
  );
  for (const key of visibleKeys) {
    if (!merged.includes(key)) merged.push(key);
  }
  return merged;
}
