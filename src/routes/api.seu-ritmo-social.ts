import { createFileRoute } from '@tanstack/react-router';
import { extractTokenFromRequest } from '../lib/auth.js';
import { verifyActiveToken } from '../lib/session.js';
import { trackActivity } from '../lib/activity.js';
import { buscarPessoas, sincronizarSocial } from '../lib/seu-ritmo-social-db.js';

// POST /api/seu-ritmo-social { action: 'sync', ops: OpSocial[], hoje: 'AAAA-MM-DD' } → RespostaSync
// POST /api/seu-ritmo-social { action: 'buscar', termo }                       → { pessoas }
//
// Parte social real do Seu Ritmo (Juntos, Praça, Marketplace, mensagens, elogios, denúncias).
// Vale no Simples e no Completo (o app decide o que cada modo mostra); exige só login ativo.

const DIA = /^\d{4}-\d{2}-\d{2}$/;

function hojeBrasil(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export const Route = createFileRoute('/api/seu-ritmo-social')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = extractTokenFromRequest(request);
        const payload = token ? await verifyActiveToken(token) : null;
        if (!payload) return Response.json({ error: 'Sessão expirada.' }, { status: 401 });
        trackActivity(payload.userId);
        const body = await request.json().catch(() => ({}) as any);

        if (body.action === 'buscar') {
          return Response.json({ pessoas: await buscarPessoas(payload.userId, String(body.termo || '')) });
        }

        if (body.action === 'sync') {
          // "hoje" é o dia da pessoa (fuso dela); aceita no máximo 1 dia de diferença do Brasil
          const hoje = typeof body.hoje === 'string' && DIA.test(body.hoje) ? body.hoje : hojeBrasil();
          const ops = Array.isArray(body.ops) ? body.ops.filter((o: any) => o && typeof o.t === 'string') : [];
          const hashAnterior = typeof body.hash === 'string' ? body.hash.slice(0, 40) : undefined;
          const r = await sincronizarSocial(payload.userId, ops, hoje, hashAnterior);
          if (!r) return Response.json({ error: 'A parte social precisa do banco de dados.' }, { status: 503 });
          return Response.json(r);
        }

        return Response.json({ error: 'Ação desconhecida.' }, { status: 400 });
      },
    },
  },
});
