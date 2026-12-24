/* Servidor — simulação: ler, salvar e reiniciar o estado único.
   No aplicativo real estas três ações somem: cada área tem a sua
   API sobre as suas tabelas (mapa em
   client/src/areas/modelo-dados.ts) e o cliente nunca manda o
   estado inteiro. Manter até lá: conflito entre abas/aparelhos é
   devolvido, nunca sobrescrito em silêncio. */
import { defineAction, z } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "../schema";

export const getSimulationState = defineAction({
  description: "Returns the saved simulation state as JSON, or null on first open.",
  request: z.object({}),
  response: z.object({ data: z.string().nullable(), version: z.number() }),
  async handler(ctx) {
    const db = ctx.db<typeof schema>();
    const rows = await db.select().from(schema.simState).where(eq(schema.simState.id, 1)).limit(1);
    return {
      data: rows[0]?.data ?? null,
      version: rows[0] ? rows[0].updatedAt.getTime() : 0,
    };
  },
});

export const saveSimulationState = defineAction({
  description: "Saves the current simulation state so the prototype remembers taps between opens.",
  request: z.object({
    /* teto folgado de propósito: o estado único carrega também
       as fotos das postagens (reduzidas no cliente antes de
       guardar) e não pode parar de salvar com poucas fotos.
       Na programação do aplicativo de verdade, este estado
       único vira tabelas por área e as fotos viram arquivos
       próprios — a versão do formato vai dentro do estado
       (stateVersion) para a importação migrar sem adivinhar. */
    data: z.string().min(2).max(20000000),
    baseVersion: z.number().optional(),
  }),
  response: z.object({
    ok: z.boolean(),
    conflict: z.boolean(),
    version: z.number(),
  }),
  async handler(ctx, args) {
    const db = ctx.db<typeof schema>();
    const existing = await db.select().from(schema.simState).where(eq(schema.simState.id, 1)).limit(1);
    const currentVersion = existing[0] ? existing[0].updatedAt.getTime() : 0;
    /* outra aba ou aparelho salvou depois da nossa leitura:
       não sobrescreve em silêncio — devolve o conflito para a
       tela avisar e a pessoa escolher */
    if (
      existing[0] &&
      args.baseVersion !== undefined &&
      args.baseVersion !== currentVersion
    ) {
      return { ok: false, conflict: true, version: currentVersion };
    }
    const now = new Date();
    if (existing[0]) {
      await db
        .update(schema.simState)
        .set({ data: args.data, updatedAt: now })
        .where(eq(schema.simState.id, 1));
    } else {
      await db.insert(schema.simState).values({ id: 1, data: args.data, updatedAt: now });
    }
    return { ok: true, conflict: false, version: now.getTime() };
  },
});

export const resetSimulationState = defineAction({
  description: "Clears the saved simulation state, back to the starting example data.",
  request: z.object({}),
  response: z.object({ ok: z.boolean() }),
  async handler(ctx) {
    const db = ctx.db<typeof schema>();
    await db.delete(schema.simState).where(eq(schema.simState.id, 1));
    ctx.invalidateQueries();
    return { ok: true };
  },
});
