// Seu Ritmo (v217): primeira abertura de quem já usava o Ritmo.
// Monta o começo do estado novo com o que a pessoa já tinha nas tabelas antigas — hábitos (com a
// semana atual e as últimas semanas da corrente), tarefas pendentes e lançamentos de finanças
// recentes. Só lê: nada nas tabelas antigas é apagado ou alterado. Conta nova (sem nada) recebe null
// e o app abre vazio, como manda a regra do produto.
import { findUserById, getFinanceTransactions, getHabits, getTasks } from './server-db.js';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function hojeNoFuso(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function somarDias(key: string, n: number): string {
  const d = new Date(key + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Segunda-feira da semana do dia (a semana do app fecha na segunda). */
function segundaDa(key: string): string {
  const d = new Date(key + 'T12:00:00Z');
  const dow = d.getUTCDay(); // 0 domingo
  return somarDias(key, dow === 0 ? -6 : 1 - dow);
}

function rotuloData(key: string, hoje: string): string {
  if (key === hoje) return 'hoje';
  if (key === somarDias(hoje, -1)) return 'ontem';
  const [, m, d] = key.split('-');
  return `${Number(d)} ${MESES[Number(m) - 1] ?? ''}`.trim();
}

function vezesPorSemana(freq: string): number {
  if (freq === 'diario') return 7;
  const m = /^(\d)x_semana$/.exec(freq || '');
  return m ? Math.min(7, Math.max(1, Number(m[1]))) : 7;
}

function iconeDoHabito(nome: string, categoria: string): string {
  const n = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/corr/.test(n)) return 'run';
  if (/caminh/.test(n)) return 'walk';
  if (/pedal|bike|bicic/.test(n)) return 'bike';
  if (/trein|academ|muscul|exerc/.test(n)) return 'dumbbell';
  if (/medit|respir/.test(n)) return 'meditate';
  if (/le[ri]|livro|pagina|estud/.test(n)) return 'book';
  if (/agua|hidrat/.test(n)) return 'water';
  if (/escrev|diario/.test(n)) return 'write';
  if (/dorm|sono/.test(n)) return 'moon';
  if (/musica|violao|piano|cant/.test(n)) return 'music';
  if (/acord|sol\b|manha/.test(n)) return 'sun';
  if (categoria === 'movimento') return 'dumbbell';
  if (categoria === 'estudo') return 'book';
  if (categoria === 'mente') return 'meditate';
  if (categoria === 'sono') return 'moon';
  if (categoria === 'hidratacao') return 'water';
  return 'sun';
}

const CATEGORIA_FINANCAS: Record<string, string> = {
  alimentacao: 'Alimentação',
  moradia: 'Moradia',
  transporte: 'Transporte',
  saude: 'Saúde',
  educacao: 'Educação',
  lazer: 'Lazer',
  trabalho: 'Trabalho',
  renda: 'Trabalho',
  servicos: 'Serviços',
  outros: 'Outros',
};

export async function importarDadosAntigos(userId: number): Promise<string | null> {
  const user = await findUserById(userId);
  const timezone = (user as any)?.timezone || 'America/Sao_Paulo';
  const hoje = hojeNoFuso(timezone);
  const segunda = segundaDa(hoje);

  const [{ habits, logs }, tasks, transacoes] = await Promise.all([
    getHabits(userId),
    getTasks(userId),
    getFinanceTransactions(userId),
  ]);

  const feitos = new Set(logs.filter((l) => l.completed).map((l) => `${l.habitId}:${l.date}`));

  const habitos = habits
    .filter((h) => h.isActive !== false)
    .slice(0, 30)
    .map((h) => {
      const alvo = vezesPorSemana(h.targetFrequency);
      const contar = (inicio: string) => {
        let n = 0;
        for (let i = 0; i < 7; i++) if (feitos.has(`${h.id}:${somarDias(inicio, i)}`)) n++;
        return n;
      };
      // últimas semanas fechadas desde a criação do hábito (até 8), da mais antiga para a mais nova
      const criado = (h.createdAt || '').slice(0, 10);
      const corrente: ('done' | 'broken')[] = [];
      for (let w = 8; w >= 1; w--) {
        const inicio = somarDias(segunda, -7 * w);
        if (criado && somarDias(inicio, 6) < criado) continue;
        corrente.push(contar(inicio) >= alvo ? 'done' : 'broken');
      }
      return {
        id: `importado-${h.id}`,
        name: h.name.slice(0, 60),
        icon: iconeDoHabito(h.name, h.category),
        meta: `Combinado: ${alvo >= 7 ? 'todo dia' : `${alvo}x por semana`}`,
        weekDone: contar(segunda),
        weekTarget: alvo,
        doneToday: feitos.has(`${h.id}:${hoje}`),
        chain: corrente,
      };
    });

  const limiteTarefas = somarDias(hoje, -60);
  const cartoes = tasks
    .filter((t) => !t.completed && (t.date >= limiteTarefas || t.isRecurring))
    .slice(0, 200)
    .map((t) => ({
      id: `importado-t${t.id}`,
      title: t.title.slice(0, 120),
      col: 'todo',
      quadrant: t.priority === 'alta' ? 'fazer' : 'agendar',
      dueToday: t.date <= hoje,
      ...(t.date > hoje ? { scheduledDate: t.date } : {}),
      ...(t.startTime ? { scheduledTime: t.startTime } : {}),
    }));

  const limiteFinancas = somarDias(hoje, -120);
  const categorias = new Set(['Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Trabalho', 'Saúde']);
  const lancamentos = transacoes
    .filter((f) => f.date >= limiteFinancas && f.date <= hoje)
    .slice(0, 500)
    .map((f) => {
      const categoria = CATEGORIA_FINANCAS[String(f.category)] || 'Outros';
      categorias.add(categoria);
      return {
        id: `importado-f${f.id}`,
        desc: (f.description || categoria).slice(0, 80),
        amount: Math.round(Number(f.amountCents || 0)) / 100,
        type: f.type === 'income' ? 'in' : 'out',
        category: categoria,
        when: rotuloData(f.date, hoje),
        date: f.date,
      };
    });

  if (habitos.length === 0 && cartoes.length === 0 && lancamentos.length === 0) return null;

  return JSON.stringify({
    simDate: hoje,
    habits: habitos,
    friends: [],
    finances: lancamentos,
    categories: [...categorias],
    boards: [{ id: 'b1', name: 'Minha semana', cards: cartoes }],
    settings: {
      appMode: 'simples',
      displayName: (user?.name || '').slice(0, 40),
    },
  });
}
