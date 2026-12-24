import { createFileRoute } from '@tanstack/react-router';
import { extractTokenFromRequest } from '../lib/auth.js';
import { verifyActiveToken } from '../lib/session.js';
import { trackActivity } from '../lib/activity.js';
import { findUserById } from '../lib/server-db.js';
import { computeAccess } from '../lib/access.js';
import { APP_STATE_MAX_BYTES, deleteAppState, readAppState, writeAppState } from '../lib/app-state-db.js';
import { importarDadosAntigos } from '../lib/app-state-import.js';

// GET  /api/seu-ritmo                                  → { data, version } da conta logada
// POST /api/seu-ritmo { action: 'save', data, baseVersion? } → { ok, conflict, version }
// POST /api/seu-ritmo { action: 'reset' }              → { ok }
//
// O Simples é grátis: estas rotas exigem só sessão válida e conta ativa (não exigem assinatura).
// Quem decide o Completo é o servidor: sem teste/assinatura em dia, o modo salvo volta para Simples.

async function temCompleto(userId: number): Promise<boolean> {
  const user = await findUserById(userId);
  if (!user) return false;
  return computeAccess({
    role: user.role,
    subscriptionStatus: user.subscriptionStatus,
    trialEndsAt: user.trialEndsAt,
    subscriptionRenewalDate: user.subscriptionRenewalDate,
    founder: (user as any).founder,
  }).hasAccess;
}

/** Sem Completo liberado, o modo salvo é sempre Simples (o progresso fica guardado). */
function aplicarRegraDoModo(data: string, completo: boolean): string {
  if (completo) return data;
  try {
    const parsed = JSON.parse(data);
    if (parsed && typeof parsed === 'object' && parsed.settings && parsed.settings.appMode === 'completo') {
      parsed.settings.appMode = 'simples';
      return JSON.stringify(parsed);
    }
  } catch {
    // estado ilegível: devolve como veio; a tela do app trata e oferece a cópia de segurança
  }
  return data;
}

export const Route = createFileRoute('/api/seu-ritmo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = extractTokenFromRequest(request);
        const payload = token ? await verifyActiveToken(token) : null;
        if (!payload) return Response.json({ error: 'Sessão expirada.' }, { status: 401 });
        trackActivity(payload.userId);
        const completo = await temCompleto(payload.userId);
        const saved = await readAppState(payload.userId);
        if (saved.data === null) {
          // primeira abertura: traz o que a pessoa já tinha no Ritmo (hábitos, tarefas, finanças)
          const importado = await importarDadosAntigos(payload.userId).catch((e: unknown) => {
            console.error('[seu-ritmo] importar dados antigos', e);
            return null;
          });
          return Response.json({ data: importado, version: 0 });
        }
        return Response.json({ data: aplicarRegraDoModo(saved.data, completo), version: saved.version });
      },

      POST: async ({ request }) => {
        const token = extractTokenFromRequest(request);
        const payload = token ? await verifyActiveToken(token) : null;
        if (!payload) return Response.json({ error: 'Sessão expirada.' }, { status: 401 });
        const body = await request.json().catch(() => ({}) as any);

        if (body.action === 'save') {
          const data = typeof body.data === 'string' ? body.data : '';
          if (data.length < 2) return Response.json({ error: 'Nada para salvar.' }, { status: 400 });
          if (data.length > APP_STATE_MAX_BYTES) {
            return Response.json({ error: 'Seus dados passaram do limite de tamanho. Apague fotos antigas e tente de novo.' }, { status: 413 });
          }
          try {
            JSON.parse(data);
          } catch {
            return Response.json({ error: 'Dados inválidos.' }, { status: 400 });
          }
          const baseVersion = typeof body.baseVersion === 'number' && Number.isFinite(body.baseVersion) ? Math.trunc(body.baseVersion) : undefined;
          const completo = await temCompleto(payload.userId);
          const result = await writeAppState(payload.userId, aplicarRegraDoModo(data, completo), baseVersion);
          return Response.json(result);
        }

        if (body.action === 'reset') {
          await deleteAppState(payload.userId);
          return Response.json({ ok: true });
        }

        return Response.json({ error: 'Ação desconhecida.' }, { status: 400 });
      },
    },
  },
});
