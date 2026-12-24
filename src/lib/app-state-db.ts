// Seu Ritmo (v217): estado do aplicativo por conta.
// Uma linha por pessoa (dono = user_id do token, nunca um id vindo do cliente). Cada gravação é uma
// operação atômica só: "grava se a versão ainda é a que o aparelho leu" (UPDATE ... WHERE version = x).
// Assim duas abas ou aparelhos nunca se sobrescrevem em silêncio: quem chega atrasado recebe conflito.
// Com o banco fora do ar, usa a memória do servidor (como o resto do app), só para não travar a tela.
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import * as schema from '../../db/schema.js';
import { checkDb } from './server-db.js';

/** Teto do estado salvo (fotos já chegam reduzidas pelo app). */
export const APP_STATE_MAX_BYTES = 5_000_000;

const mem = new Map<number, { data: string; version: number }>();

export async function readAppState(userId: number): Promise<{ data: string | null; version: number }> {
  if (await checkDb()) {
    const rows = await db
      .select({ data: schema.appStates.data, version: schema.appStates.version })
      .from(schema.appStates)
      .where(eq(schema.appStates.userId, userId))
      .limit(1);
    return rows[0] ? { data: rows[0].data, version: rows[0].version } : { data: null, version: 0 };
  }
  const hit = mem.get(userId);
  return hit ? { ...hit } : { data: null, version: 0 };
}

/**
 * Grava o estado. baseVersion = versão que o aparelho leu (0 = ainda não existe).
 * Sem baseVersion, grava por cima (a pessoa escolheu "manter o deste aparelho" no aviso de conflito).
 */
export async function writeAppState(
  userId: number,
  data: string,
  baseVersion: number | undefined,
): Promise<{ ok: boolean; conflict: boolean; version: number }> {
  if (await checkDb()) {
    const t = schema.appStates;
    if (baseVersion === undefined) {
      const rows = await db
        .insert(t)
        .values({ userId, data, version: 1, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: t.userId,
          set: { data, version: sql`${t.version} + 1`, updatedAt: new Date() },
        })
        .returning({ version: t.version });
      return { ok: true, conflict: false, version: rows[0]!.version };
    }
    if (baseVersion === 0) {
      // primeira gravação da conta: só entra se ninguém gravou antes (ON CONFLICT não sobrescreve)
      const rows = await db
        .insert(t)
        .values({ userId, data, version: 1, updatedAt: new Date() })
        .onConflictDoNothing({ target: t.userId })
        .returning({ version: t.version });
      if (rows[0]) return { ok: true, conflict: false, version: rows[0].version };
      const current = await readAppState(userId);
      return { ok: false, conflict: true, version: current.version };
    }
    const rows = await db
      .update(t)
      .set({ data, version: sql`${t.version} + 1`, updatedAt: new Date() })
      .where(and(eq(t.userId, userId), eq(t.version, baseVersion)))
      .returning({ version: t.version });
    if (rows[0]) return { ok: true, conflict: false, version: rows[0].version };
    const current = await readAppState(userId);
    return { ok: false, conflict: true, version: current.version };
  }
  const hit = mem.get(userId);
  const currentVersion = hit?.version ?? 0;
  if (baseVersion !== undefined && baseVersion !== currentVersion) {
    return { ok: false, conflict: true, version: currentVersion };
  }
  const version = currentVersion + 1;
  mem.set(userId, { data, version });
  return { ok: true, conflict: false, version };
}

export async function deleteAppState(userId: number): Promise<void> {
  if (await checkDb()) {
    await db.delete(schema.appStates).where(eq(schema.appStates.userId, userId));
    return;
  }
  mem.delete(userId);
}
