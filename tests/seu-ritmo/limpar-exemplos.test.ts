/* Aplicativo real: nada da demonstração sobrevive ao carregar o estado,
   e o que a pessoa criou de verdade fica. */
import { describe, expect, test } from "bun:test";
import { DEFAULT_STATE as DEMO } from "./estado-exemplo";
import { parseState } from "../../src/seu-ritmo/areas/simulacao-estado";
import { limparExemplos, nasceuDaDemonstracao } from "../../src/seu-ritmo/areas/limpar-exemplos";

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

describe("limpar exemplos da demonstração", () => {
  test("estado da demonstração sai limpo e o que é real fica", () => {
    const demo = clone(DEMO) as any;
    demo.habits.push({ ...demo.habits[0], id: "h-123", name: "Hábito real" });
    demo.finances.push({ ...demo.finances[0], id: "importado-f9", desc: "Real" });
    demo.finances.push({ id: "sheets-exemplo-mercado", desc: "x", amount: 1, type: "out", category: "Alimentação", when: "", date: "2026-12-20" });
    const s = limparExemplos(parseState(JSON.stringify(demo))) as any;
    expect(s.habits.map((h: any) => h.id)).toEqual(["h-123"]);
    expect(s.finances.map((f: any) => f.id)).toEqual(["importado-f9"]);
    for (const k of ["friends", "focusSessions", "reviews", "communities", "marketplaceListings", "myTestimonials", "challenges", "activities", "privateMessages"]) {
      expect(s[k]).toHaveLength(0);
    }
    expect(s.boards.flatMap((b: any) => b.cards)).toHaveLength(0);
    expect(s.points).toBe(0);
    expect(s.streak).toBe(0);
    expect(s.stravaConnected).toBe(false);
    expect(nasceuDaDemonstracao(s)).toBe(false);
  });

  test("estado novo e vazio passa sem mudança", () => {
    const vazio = parseState(null);
    expect(limparExemplos(vazio)).toEqual({ ...vazio, stravaConnected: false });
  });

  test("conta real com um hábito chamado como o exemplo não perde nada", () => {
    const real = parseState(null) as any;
    real.habits = [{ ...(DEMO as any).habits[0], id: "correr" }];
    real.points = 120;
    const s = limparExemplos(real) as any;
    expect(s.habits).toHaveLength(1);
    expect(s.points).toBe(120);
  });
});
