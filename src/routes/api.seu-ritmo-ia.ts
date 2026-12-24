import { createFileRoute } from '@tanstack/react-router';
import { extractTokenFromRequest } from '../lib/auth.js';
import { verifyActiveToken } from '../lib/session.js';
import { GOAL_PLAN_LIMITS } from '../seu-ritmo/areas/formularios';

// POST /api/seu-ritmo-ia { action: 'goal_plan', name, horizon, why?, habits? } → { kind, intro, steps }
// POST /api/seu-ritmo-ia { action: 'chat', message, context, history? }        → { reply }
//
// A inteligência artificial só liga se o servidor tiver ANTHROPIC_API_KEY (variável de ambiente na
// Netlify; nunca no cliente nem no repositório). Sem a chave:
//  - o plano da meta sai por regra fixa (ritual do dia, plano curto ou marcos), no mesmo formato;
//  - a conversa devolve 503 e o app responde com os dados do próprio aparelho (resposta local).
// Contexto enviado é o mínimo que o app manda; nada é guardado aqui (LGPD).

type PlanKind = 'ritual-diario' | 'simples' | 'progressivo';
const MAX_STEPS: Record<PlanKind, number> = { 'ritual-diario': 5, simples: 4, progressivo: 7 };
const MODEL = process.env.RITMO_IA_MODEL || 'claude-haiku-5-5';

// limite de custo por pessoa: 40 chamadas por hora (por servidor)
const USO = new Map<number, number[]>();
function dentroDoLimite(userId: number): boolean {
  const agora = Date.now();
  const lista = (USO.get(userId) || []).filter((t) => agora - t < 3600_000);
  if (lista.length >= 40) return false;
  lista.push(agora);
  USO.set(userId, lista);
  if (USO.size > 5000) USO.clear();
  return true;
}

const limpar = (v: unknown, max: number) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);

async function perguntarIA(prompt: string, maxTokens: number): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`IA respondeu ${res.status}`);
  const data: any = await res.json();
  const text = Array.isArray(data?.content) ? data.content.map((c: any) => (c?.type === 'text' ? c.text : '')).join('') : '';
  return text.trim() || null;
}

/* rede de segurança: plano que não é progressivo nunca fica em faixas de dias */
function cleanStep(step: string, kind: PlanKind): string {
  const trimmed = step.trim().replace(/^[-•*]\s*/, '').replace(/^\d+[.)]\s*/, '');
  if (kind === 'progressivo') return trimmed;
  return trimmed
    .replace(/^(dias?|semanas?)\s*\d+\s*(a|ao|até|-|–)\s*\d+\s*[:\-–]?\s*/i, '')
    .replace(/^(dia|semana)\s*\d+\s*[:\-–]\s*/i, '')
    .trim();
}

/* Plano por regra fixa (sem IA): mesma régua do Maurício — ritual para meta repetida, plano curto
   para meta simples, marcos em ordem para meta de progresso. */
function planoPorRegra(name: string, horizon: string, habits: string[]): { kind: PlanKind; intro: string; steps: string[] } {
  const n = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const repetida =
    /\b(por dia|todo dia|todos os dias|diari|cada dia|por semana|x na semana|vezes)\b/.test(n) ||
    habits.some((h) => /\(\s*[3-7]x por semana\)/.test(h));
  const progresso = /\b(\d+\s*km|maratona|livro|aprender|montar|negocio|empresa|curso|idioma|ingles|projeto|juntar|guardar|economizar|perder|ganhar)\b/.test(n);
  const acao = name.replace(/\s+/g, ' ').trim();
  if (repetida && !progresso) {
    return {
      kind: 'ritual-diario',
      intro: 'Um ritual curto para repetir igual a cada dia.',
      steps: [
        'Deixe tudo o que precisa à mão antes de começar.',
        'Tire a distração: notificações desligadas e celular longe.',
        'Ative um Pomodoro no Foco rápido.',
        `Faça o combinado: ${acao}.`,
        'Feche marcando no aplicativo.',
      ],
    };
  }
  if (progresso || horizon === 'longo') {
    return {
      kind: 'progressivo',
      intro: 'Marcos em ordem, do mais leve ao maior: dê check ao concluir cada um.',
      steps: [
        `Defina o que significa concluir: ${acao}.`,
        'Separe o tempo fixo da semana para isso.',
        'Dê o primeiro passo pequeno e concreto.',
        'Mantenha o ritmo por duas semanas seguidas.',
        'Aumente um pouco a dose e revise o que funcionou.',
        `Conclua: ${acao}.`,
      ],
    };
  }
  return {
    kind: 'simples',
    intro: 'Um plano curto, para fazer e concluir.',
    steps: [`Escolha o dia e a hora para: ${acao}.`, 'Separe o que precisa antes.', 'Faça e marque como concluída.'],
  };
}

export const Route = createFileRoute('/api/seu-ritmo-ia')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = extractTokenFromRequest(request);
        const payload = token ? await verifyActiveToken(token) : null;
        if (!payload) return Response.json({ error: 'Sessão expirada.' }, { status: 401 });
        const body = await request.json().catch(() => ({}) as any);

        if (body.action === 'goal_plan') {
          const name = limpar(body.name, GOAL_PLAN_LIMITS.nameMax);
          if (!name) return Response.json({ error: 'Dê um nome à meta.' }, { status: 400 });
          const horizon = ['curto', 'medio', 'longo'].includes(body.horizon) ? body.horizon : 'curto';
          const why = limpar(body.why, GOAL_PLAN_LIMITS.whyMax);
          const habits: string[] = Array.isArray(body.habits) ? body.habits.slice(0, 6).map((h: unknown) => limpar(h, 80)).filter(Boolean) : [];
          const regra = planoPorRegra(name, horizon, habits);
          if (!process.env.ANTHROPIC_API_KEY || !dentroDoLimite(payload.userId)) return Response.json(regra);
          const prazo = horizon === 'curto' ? 'curto prazo (21 dias)' : horizon === 'medio' ? 'médio prazo (90 dias)' : 'longo prazo (1 ano)';
          const prompt = [
            `Monte um plano prático e útil de verdade, em português do Brasil, para esta meta de ${prazo}: "${name}".`,
            why ? `O motivo da pessoa: "${why}".` : '',
            habits.length ? `Hábitos ligados a ela: ${habits.join('; ')}.` : '',
            'Classifique a meta em UM tipo e monte o plano só nesse formato:',
            '"ritual-diario": ação que se repete todo dia ou quase. De 3 a 5 passos curtos do ritual daquele dia (preparar o ambiente, tirar distração, Pomodoro, fazer, marcar no aplicativo). PROIBIDO faixas de dias ou semanas.',
            '"simples": meta curta, de 3 a 4 passos diretos, sem fases.',
            '"progressivo": meta de progresso/projeto, de 4 a 7 marcos concretos em ordem, começando leve.',
            'Cada passo é uma frase curta e acionável, sem numeração. Nada de conselho médico. Não invente número nem prazo que a pessoa não disse.',
            'Responda SOMENTE com JSON válido: {"kind":"ritual-diario|simples|progressivo","intro":"uma frase curta","steps":["..."]}',
          ]
            .filter(Boolean)
            .join('\n');
          try {
            const raw = await perguntarIA(prompt, 700);
            const json = raw ? JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) : null;
            const kind: PlanKind = ['ritual-diario', 'simples', 'progressivo'].includes(json?.kind) ? json.kind : regra.kind;
            const steps = (Array.isArray(json?.steps) ? json.steps : [])
              .map((s: unknown) => cleanStep(limpar(s, 160), kind))
              .filter(Boolean)
              .slice(0, MAX_STEPS[kind]);
            if (steps.length < 3) return Response.json(regra);
            return Response.json({ kind, intro: limpar(json?.intro, 240) || regra.intro, steps });
          } catch (e) {
            console.error('[seu-ritmo-ia] plano', e);
            return Response.json(regra);
          }
        }

        if (body.action === 'chat') {
          const message = limpar(body.message, 600);
          const context = limpar(body.context, 8000);
          if (!message || !context) return Response.json({ error: 'Mensagem vazia.' }, { status: 400 });
          if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: 'Assistente com IA desligado.' }, { status: 503 });
          if (!dentroDoLimite(payload.userId)) return Response.json({ error: 'Muitas perguntas seguidas. Tente daqui a pouco.' }, { status: 429 });
          const history = (Array.isArray(body.history) ? body.history.slice(-12) : [])
            .map((m: any) => `${m?.from === 'me' ? 'Pessoa' : 'Assistente'}: ${limpar(m?.text, 1200)}`)
            .join('\n');
          const prompt =
            'Você é o assistente pessoal do aplicativo Seu Ritmo, conversando em português do Brasil, natural, direto e humano. ' +
            'Responda à última mensagem usando SOMENTE os dados do aplicativo abaixo. Nunca invente número, tarefa, meta ou fato; se não estiver nos dados, diga que não está registrado no app. ' +
            'Responda em blocos curtos: no máximo 4 linhas, uma ideia por linha, cada linha começando pelo assunto e dois-pontos (ex.: "Urgente: ...", "Hábitos: ...", "Finanças: ...", "Próximo passo: ..."). Tarefa urgente ou prazo fatal sempre na primeira linha, começando com "Urgente:". ' +
            'Você não executa ações nesta conversa: se a pessoa pedir para lançar, marcar ou criar algo, oriente a frase exata para ela dizer aqui (ex.: "gastei 50 no mercado", "já corri", "cria tarefa ligar pro banco amanhã") — nunca afirme que já fez. Nada de conselho médico específico.\n\n' +
            `DADOS DO APLICATIVO AGORA:\n${context}\n\n` +
            (history ? `CONVERSA ATÉ AQUI:\n${history}\n\n` : '') +
            `ÚLTIMA MENSAGEM DA PESSOA: ${message}`;
          try {
            const reply = await perguntarIA(prompt, 500);
            if (!reply) return Response.json({ error: 'Sem resposta.' }, { status: 503 });
            return Response.json({ reply: reply.slice(0, 900) });
          } catch (e) {
            console.error('[seu-ritmo-ia] conversa', e);
            return Response.json({ error: 'Assistente indisponível agora.' }, { status: 503 });
          }
        }

        return Response.json({ error: 'Ação desconhecida.' }, { status: 400 });
      },
    },
  },
});
