// Seu Ritmo (v217) — parte social entre pessoas reais, no servidor.
// Cada operação grava direto na sua tabela, linha por linha, conferindo o dono pelo login.
// Criar é idempotente (chave + ON CONFLICT DO NOTHING); bloqueio vale para os dois lados;
// conta silenciada pela moderação não publica. Sem banco, a parte social fica desligada.
import { sql } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { checkDb } from './server-db.js';
import { notifyUser } from './push-server.js';
import { createHash } from 'node:crypto';
import type {
  DadosSociais,
  MinhaVitoria,
  OpSocial,
  PessoaReal,
  RespostaSync,
} from '../seu-ritmo/areas/social-contrato';

const rows = (r: any): any[] => (Array.isArray(r) ? r : r?.rows || []);
const q = async (query: any) => rows(await db.execute(query));

export class SocialError extends Error {}

// ---------------------------------------------------------------- utilidades

const CORES = ['#00c9a7', '#5b8a72', '#4a7fb8', '#b85b7f', '#b89a4a', '#7a5bb8', '#4a8a8a', '#2b7a5e'];
const ICONES = new Set(['run', 'book', 'dumbbell', 'meditate', 'walk', 'water', 'music', 'write', 'bike', 'moon', 'coffee', 'sun', 'custom']);

function texto(v: unknown, max: number): string {
  return String(v ?? '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}
function lista(v: unknown, maxItens: number, maxTexto: number): string[] {
  return Array.isArray(v) ? v.map((x) => texto(x, maxTexto)).filter(Boolean).slice(0, maxItens) : [];
}
function foto(v: unknown, maxBytes = 450_000): string | null {
  if (typeof v !== 'string' || !v) return null;
  if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,/.test(v)) return null;
  return v.length <= maxBytes ? v : null;
}
function json<T>(v: unknown, padrao: T): T {
  try {
    return typeof v === 'string' ? (JSON.parse(v) as T) : padrao;
  } catch {
    return padrao;
  }
}
function icone(v: unknown): string {
  const s = String(v || '');
  return ICONES.has(s) ? s : 'sun';
}
function cor(v: unknown, padrao: string): string {
  const s = String(v || '');
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : padrao;
}
function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const s = ((partes[0]?.[0] || '') + (partes.length > 1 ? partes[partes.length - 1]![0] : partes[0]?.[1] || '')).toUpperCase();
  return s || '?';
}
function corDe(userId: number): string {
  return CORES[userId % CORES.length]!;
}
const uid = (id: number) => `u${id}`;

/** "u12" → 12. Aceita só o próprio formato do servidor. */
function idPessoa(v: unknown): number {
  const m = /^u(\d+)$/.exec(String(v || ''));
  if (!m) throw new SocialError('Pessoa inválida.');
  return Number(m[1]);
}

/** Resolve id de servidor (prefixo) ou chave de algo que eu criei neste aparelho. */
async function resolver(tabela: 'sr_vitorias' | 'sr_comunidades' | 'sr_topicos' | 'sr_comentarios' | 'sr_anuncios', prefixo: string, valor: unknown, eu: number): Promise<number> {
  const s = String(valor || '');
  const m = new RegExp(`^${prefixo}(\\d+)$`).exec(s);
  if (m) return Number(m[1]);
  const dono = tabela === 'sr_comunidades' ? 'dono' : tabela === 'sr_anuncios' ? 'vendedor' : tabela === 'sr_vitorias' ? 'user_id' : 'autor';
  const r = await q(sql`SELECT id FROM ${sql.raw(`"${tabela}"`)} WHERE ${sql.raw(`"${dono}"`)} = ${eu} AND chave = ${s.slice(0, 120)} LIMIT 1`);
  if (!r[0]) throw new SocialError('Item não encontrado.');
  return Number(r[0].id);
}

function quando(data: unknown): { whenLabel: string; minutesAgo: number } {
  const t = new Date(String(data)).getTime();
  if (!Number.isFinite(t)) return { whenLabel: '', minutesAgo: 999 };
  const min = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (min < 1) return { whenLabel: 'agora', minutesAgo: 0 };
  if (min < 60) return { whenLabel: `há ${min} min`, minutesAgo: min };
  const h = Math.round(min / 60);
  if (h < 24) return { whenLabel: `há ${h} h`, minutesAgo: min };
  const d = Math.round(h / 24);
  return { whenLabel: d === 1 ? 'ontem' : `há ${d} dias`, minutesAgo: min };
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function desde(data: unknown): string {
  const d = new Date(String(data));
  return Number.isFinite(d.getTime()) ? `desde ${MESES[d.getMonth()]}` : 'desde hoje';
}

function avisar(userId: number, title: string, body: string) {
  notifyUser(userId, { title, body: body.slice(0, 140), tab: 'juntos', tag: 'seu-ritmo-social' }).catch(() => {});
}

async function bloqueadosDe(eu: number): Promise<Set<number>> {
  const r = await q(sql`SELECT bloqueado AS id FROM sr_bloqueios WHERE quem = ${eu} UNION SELECT quem AS id FROM sr_bloqueios WHERE bloqueado = ${eu}`);
  return new Set(r.map((x) => Number(x.id)));
}

async function nomeDe(userId: number): Promise<string> {
  const r = await q(sql`SELECT COALESCE(NULLIF(p.nome, ''), u.name) AS nome FROM users u LEFT JOIN sr_perfis p ON p.user_id = u.id WHERE u.id = ${userId}`);
  return String(r[0]?.nome || 'Alguém');
}

// ---------------------------------------------------------------- operações

async function aplicar(eu: number, op: OpSocial, silenciado: boolean, bloq: Set<number>): Promise<void> {
  const publica = ['vitoria', 'comentario_vitoria', 'depoimento', 'mensagem', 'comunidade', 'topico', 'comentario', 'enquete', 'anuncio', 'parabens'];
  if (silenciado && publica.includes(op.t)) throw new SocialError('Sua conta está silenciada pela moderação.');
  const pessoaOk = (id: number) => {
    if (id === eu) throw new SocialError('Ação inválida.');
    if (bloq.has(id)) throw new SocialError('Pessoa bloqueada.');
  };

  switch (op.t) {
    case 'perfil': {
      const nome = texto(op.nome, 60);
      await q(sql`
        INSERT INTO sr_perfis (user_id, nome, cor, foto, interesses, sequencia, pontos, pontos_semana, pontos_mes, ranking_ligado, atualizado_em)
        VALUES (${eu}, ${nome}, ${cor(op.cor, corDe(eu))}, ${foto(op.foto, 200_000)}, ${JSON.stringify(lista(op.interesses, 12, 40))},
                ${Math.max(0, Math.trunc(Number(op.sequencia) || 0))}, ${Math.max(0, Math.trunc(Number(op.pontos) || 0))},
                ${Math.max(0, Math.trunc(Number(op.pontosSemana) || 0))}, ${Math.max(0, Math.trunc(Number(op.pontosMes) || 0))},
                ${op.rankingLigado !== false}, now())
        ON CONFLICT (user_id) DO UPDATE SET nome = EXCLUDED.nome, cor = EXCLUDED.cor, foto = EXCLUDED.foto, interesses = EXCLUDED.interesses,
          sequencia = EXCLUDED.sequencia, pontos = EXCLUDED.pontos, pontos_semana = EXCLUDED.pontos_semana, pontos_mes = EXCLUDED.pontos_mes,
          ranking_ligado = EXCLUDED.ranking_ligado, atualizado_em = now()`);
      return;
    }
    case 'vitoria': {
      const titulo = texto(op.titulo, 120);
      if (!titulo) throw new SocialError('Vitória sem título.');
      const dia = /^\d{4}-\d{2}-\d{2}$/.test(String(op.dia)) ? String(op.dia) : new Date().toISOString().slice(0, 10);
      await q(sql`
        INSERT INTO sr_vitorias (user_id, chave, titulo, frase, icone, foto, meta_nome, etiquetas, dia)
        VALUES (${eu}, ${texto(op.chave, 120)}, ${titulo}, ${texto(op.frase, 240)}, ${icone(op.icone)}, ${foto(op.foto)},
                ${texto(op.metaNome, 80) || null}, ${JSON.stringify(lista(op.etiquetas, 8, 30))}, ${dia})
        ON CONFLICT (user_id, chave) DO NOTHING`);
      return;
    }
    case 'vitoria_remover': {
      const id = await resolver('sr_vitorias', 'v', op.id, eu);
      await q(sql`UPDATE sr_vitorias SET removido_em = now() WHERE id = ${id} AND user_id = ${eu} AND removido_em IS NULL`);
      return;
    }
    case 'parabens':
    case 'comentario_vitoria': {
      const id = await resolver('sr_vitorias', 'v', op.vitoria, eu);
      const v = (await q(sql`SELECT user_id FROM sr_vitorias WHERE id = ${id} AND removido_em IS NULL`))[0];
      if (!v) throw new SocialError('Vitória não encontrada.');
      const dono = Number(v.user_id);
      if (dono !== eu) pessoaOk(dono);
      const tipo = op.t === 'parabens' ? 'parabens' : 'comentario';
      const r = await q(sql`
        INSERT INTO sr_incentivos (vitoria_id, de_user, tipo, mensagem, chave)
        VALUES (${id}, ${eu}, ${tipo}, ${texto(op.mensagem, 300)}, ${texto(op.chave, 120)})
        ON CONFLICT DO NOTHING RETURNING id`);
      if (r[0] && dono !== eu) avisar(dono, tipo === 'parabens' ? 'Você recebeu parabéns' : 'Comentaram na sua vitória', `${await nomeDe(eu)}: ${texto(op.mensagem, 100) || 'parabéns!'}`);
      return;
    }
    case 'elogio': {
      const para = idPessoa(op.pessoa);
      pessoaOk(para);
      await q(sql`INSERT INTO sr_elogios (para_user, de_user, tipo) VALUES (${para}, ${eu}, ${texto(op.tipo, 40)}) ON CONFLICT DO NOTHING`);
      return;
    }
    case 'depoimento': {
      const para = idPessoa(op.pessoa);
      pessoaOk(para);
      const t = texto(op.texto, 500);
      if (!t) return;
      const r = await q(sql`INSERT INTO sr_depoimentos (para_user, de_user, texto, chave) VALUES (${para}, ${eu}, ${t}, ${texto(op.chave, 120)}) ON CONFLICT DO NOTHING RETURNING id`);
      if (r[0]) avisar(para, 'Novo depoimento no seu perfil', `${await nomeDe(eu)} escreveu sobre você.`);
      return;
    }
    case 'conectar': {
      const outro = idPessoa(op.pessoa);
      pessoaOk(outro);
      const [a, b] = eu < outro ? [eu, outro] : [outro, eu];
      const atual = (await q(sql`SELECT status, pedido_por FROM sr_conexoes WHERE user_a = ${a} AND user_b = ${b}`))[0];
      if (!atual) {
        await q(sql`INSERT INTO sr_conexoes (user_a, user_b, pedido_por, status) VALUES (${a}, ${b}, ${eu}, 'pedido') ON CONFLICT DO NOTHING`);
        avisar(outro, 'Pedido de conexão', `${await nomeDe(eu)} quer se conectar para incentivar você.`);
      } else if (atual.status === 'pedido' && Number(atual.pedido_por) !== eu) {
        // a outra pessoa já tinha pedido: conectar aqui é aceitar
        await q(sql`UPDATE sr_conexoes SET status = 'aceito', aceito_em = now() WHERE user_a = ${a} AND user_b = ${b}`);
        avisar(outro, 'Conexão aceita', `${await nomeDe(eu)} aceitou seu pedido. Agora vocês se incentivam no Juntos.`);
      }
      return;
    }
    case 'cancelar_pedido': {
      const outro = idPessoa(op.pessoa);
      const [a, b] = eu < outro ? [eu, outro] : [outro, eu];
      await q(sql`DELETE FROM sr_conexoes WHERE user_a = ${a} AND user_b = ${b} AND status = 'pedido'`);
      return;
    }
    case 'desconectar': {
      const outro = idPessoa(op.pessoa);
      const [a, b] = eu < outro ? [eu, outro] : [outro, eu];
      await q(sql`DELETE FROM sr_conexoes WHERE user_a = ${a} AND user_b = ${b}`);
      return;
    }
    case 'bloquear': {
      const outro = idPessoa(op.pessoa);
      if (outro === eu) return;
      const [a, b] = eu < outro ? [eu, outro] : [outro, eu];
      await q(sql`INSERT INTO sr_bloqueios (quem, bloqueado) VALUES (${eu}, ${outro}) ON CONFLICT DO NOTHING`);
      await q(sql`DELETE FROM sr_conexoes WHERE user_a = ${a} AND user_b = ${b}`);
      bloq.add(outro);
      return;
    }
    case 'desbloquear': {
      const outro = idPessoa(op.pessoa);
      await q(sql`DELETE FROM sr_bloqueios WHERE quem = ${eu} AND bloqueado = ${outro}`);
      return;
    }
    case 'denuncia': {
      const alvoId = texto(op.alvoId, 120);
      let alvoUser: number | null = null;
      try {
        if (/^u\d+$/.test(alvoId)) alvoUser = idPessoa(alvoId);
        else if (/^sa\d+$/.test(alvoId)) alvoUser = Number((await q(sql`SELECT vendedor AS u FROM sr_anuncios WHERE id = ${Number(alvoId.slice(2))}`))[0]?.u) || null;
        else if (/^st\d+$/.test(alvoId)) alvoUser = Number((await q(sql`SELECT autor AS u FROM sr_topicos WHERE id = ${Number(alvoId.slice(2))}`))[0]?.u) || null;
        else if (/^sk\d+$/.test(alvoId)) alvoUser = Number((await q(sql`SELECT autor AS u FROM sr_comentarios WHERE id = ${Number(alvoId.slice(2))}`))[0]?.u) || null;
        else if (/^v\d+$/.test(alvoId)) alvoUser = Number((await q(sql`SELECT user_id AS u FROM sr_vitorias WHERE id = ${Number(alvoId.slice(1))}`))[0]?.u) || null;
      } catch {
        alvoUser = null;
      }
      await q(sql`
        INSERT INTO sr_denuncias (denunciante, chave, alvo_tipo, alvo_id, alvo_user, alvo_rotulo, motivo, detalhe)
        VALUES (${eu}, ${texto(op.chave, 120)}, ${texto(op.alvoTipo, 20)}, ${alvoId}, ${alvoUser}, ${texto(op.alvoRotulo, 160)},
                ${texto(op.motivo, 120)}, ${texto(op.detalhe, 600)})
        ON CONFLICT DO NOTHING`);
      return;
    }
    case 'mensagem': {
      const para = idPessoa(op.pessoa);
      pessoaOk(para);
      const t = texto(op.texto, 1000);
      if (!t) return;
      const r = await q(sql`INSERT INTO sr_mensagens (de_user, para_user, texto, chave) VALUES (${eu}, ${para}, ${t}, ${texto(op.chave, 120)}) ON CONFLICT DO NOTHING RETURNING id`);
      if (r[0]) avisar(para, `Mensagem de ${await nomeDe(eu)}`, t);
      return;
    }
    case 'mensagens_lidas': {
      const de = idPessoa(op.pessoa);
      await q(sql`UPDATE sr_mensagens SET lida_em = now() WHERE para_user = ${eu} AND de_user = ${de} AND lida_em IS NULL`);
      return;
    }
    case 'comunidade': {
      const nome = texto(op.nome, 60);
      if (!nome) throw new SocialError('Comunidade sem nome.');
      const r = await q(sql`
        INSERT INTO sr_comunidades (dono, chave, nome, descricao, categoria, icone, cor, foto, etiquetas)
        VALUES (${eu}, ${texto(op.chave, 120)}, ${nome}, ${texto(op.descricao, 400)}, ${texto(op.categoria, 40) || 'Outros'},
                ${icone(op.icone)}, ${cor(op.cor, '#00c9a7')}, ${foto(op.foto, 250_000)}, ${JSON.stringify(lista(op.etiquetas, 8, 30))})
        ON CONFLICT (dono, chave) DO NOTHING RETURNING id`);
      if (r[0]) await q(sql`INSERT INTO sr_membros (comunidade_id, user_id) VALUES (${Number(r[0].id)}, ${eu}) ON CONFLICT DO NOTHING`);
      return;
    }
    case 'comunidade_editar': {
      const id = await resolver('sr_comunidades', 'sc', op.id, eu);
      await q(sql`
        UPDATE sr_comunidades SET nome = ${texto(op.nome, 60)}, descricao = ${texto(op.descricao, 400)}, categoria = ${texto(op.categoria, 40) || 'Outros'},
          icone = ${icone(op.icone)}, cor = ${cor(op.cor, '#00c9a7')}, foto = ${foto(op.foto, 250_000)}, etiquetas = ${JSON.stringify(lista(op.etiquetas, 8, 30))}
        WHERE id = ${id} AND dono = ${eu} AND removido_em IS NULL AND ${texto(op.nome, 60)} <> ''`);
      return;
    }
    case 'comunidade_remover': {
      const id = await resolver('sr_comunidades', 'sc', op.id, eu);
      await q(sql`UPDATE sr_comunidades SET removido_em = now() WHERE id = ${id} AND dono = ${eu}`);
      return;
    }
    case 'entrar':
    case 'sair': {
      const id = await resolver('sr_comunidades', 'sc', op.comunidade, eu);
      if (op.t === 'entrar') await q(sql`INSERT INTO sr_membros (comunidade_id, user_id) SELECT ${id}, ${eu} WHERE EXISTS (SELECT 1 FROM sr_comunidades WHERE id = ${id} AND removido_em IS NULL) ON CONFLICT DO NOTHING`);
      else await q(sql`DELETE FROM sr_membros WHERE comunidade_id = ${id} AND user_id = ${eu}`);
      return;
    }
    case 'topico': {
      const com = await resolver('sr_comunidades', 'sc', op.comunidade, eu);
      const titulo = texto(op.titulo, 120);
      if (!titulo) throw new SocialError('Tópico sem título.');
      const ok = (await q(sql`SELECT 1 FROM sr_comunidades WHERE id = ${com} AND removido_em IS NULL`))[0];
      if (!ok) throw new SocialError('Comunidade não encontrada.');
      await q(sql`INSERT INTO sr_membros (comunidade_id, user_id) VALUES (${com}, ${eu}) ON CONFLICT DO NOTHING`);
      await q(sql`
        INSERT INTO sr_topicos (comunidade_id, autor, chave, titulo, corpo, assuntos, foto)
        VALUES (${com}, ${eu}, ${texto(op.chave, 120)}, ${titulo}, ${texto(op.corpo, 4000)}, ${JSON.stringify(lista(op.assuntos, 6, 30))}, ${foto(op.foto)})
        ON CONFLICT (autor, chave) DO NOTHING`);
      return;
    }
    case 'topico_editar': {
      const id = await resolver('sr_topicos', 'st', op.id, eu);
      const titulo = texto(op.titulo, 120);
      if (!titulo) return;
      await q(sql`UPDATE sr_topicos SET titulo = ${titulo}, corpo = ${texto(op.corpo, 4000)}, assuntos = ${JSON.stringify(lista(op.assuntos, 6, 30))} WHERE id = ${id} AND autor = ${eu}`);
      return;
    }
    case 'topico_remover': {
      const id = await resolver('sr_topicos', 'st', op.id, eu);
      // autor do tópico ou dono da comunidade
      await q(sql`UPDATE sr_topicos SET removido_em = now() WHERE id = ${id} AND (autor = ${eu} OR comunidade_id IN (SELECT id FROM sr_comunidades WHERE dono = ${eu}))`);
      return;
    }
    case 'comentario': {
      const topico = await resolver('sr_topicos', 'st', op.topico, eu);
      const t = texto(op.texto, 2000);
      if (!t && !op.foto) return;
      const tp = (await q(sql`SELECT autor, titulo, comunidade_id FROM sr_topicos WHERE id = ${topico} AND removido_em IS NULL`))[0];
      if (!tp) throw new SocialError('Tópico não encontrado.');
      if (bloq.has(Number(tp.autor))) throw new SocialError('Pessoa bloqueada.');
      await q(sql`INSERT INTO sr_membros (comunidade_id, user_id) VALUES (${Number(tp.comunidade_id)}, ${eu}) ON CONFLICT DO NOTHING`);
      const r = await q(sql`INSERT INTO sr_comentarios (topico_id, autor, chave, texto, foto) VALUES (${topico}, ${eu}, ${texto(op.chave, 120)}, ${t}, ${foto(op.foto)}) ON CONFLICT (autor, chave) DO NOTHING RETURNING id`);
      if (r[0] && Number(tp.autor) !== eu) avisar(Number(tp.autor), 'Comentaram no seu tópico', `${await nomeDe(eu)} em “${String(tp.titulo).slice(0, 60)}”`);
      return;
    }
    case 'comentario_remover': {
      const id = await resolver('sr_comentarios', 'sk', op.id, eu);
      await q(sql`UPDATE sr_comentarios SET removido_em = now() WHERE id = ${id} AND autor = ${eu}`);
      return;
    }
    case 'curtir': {
      const tipo = op.alvoTipo === 'comentario' ? 'comentario' : 'topico';
      const alvo = tipo === 'topico' ? await resolver('sr_topicos', 'st', op.alvo, eu) : await resolver('sr_comentarios', 'sk', op.alvo, eu);
      if (op.curtiu) await q(sql`INSERT INTO sr_curtidas (alvo_tipo, alvo_id, user_id) VALUES (${tipo}, ${alvo}, ${eu}) ON CONFLICT DO NOTHING`);
      else await q(sql`DELETE FROM sr_curtidas WHERE alvo_tipo = ${tipo} AND alvo_id = ${alvo} AND user_id = ${eu}`);
      return;
    }
    case 'enquete': {
      const com = await resolver('sr_comunidades', 'sc', op.comunidade, eu);
      const opcoes = (Array.isArray(op.opcoes) ? op.opcoes : [])
        .map((o) => ({ id: texto(o?.id, 60), label: texto(o?.label, 80) }))
        .filter((o) => o.id && o.label)
        .slice(0, 8);
      if (opcoes.length < 2 || !texto(op.pergunta, 160)) return;
      await q(sql`
        INSERT INTO sr_enquetes (comunidade_id, autor, chave, pergunta, opcoes) VALUES (${com}, ${eu}, ${texto(op.chave, 120)}, ${texto(op.pergunta, 160)}, ${JSON.stringify(opcoes)})
        ON CONFLICT (comunidade_id) DO UPDATE SET autor = EXCLUDED.autor, chave = EXCLUDED.chave, pergunta = EXCLUDED.pergunta, opcoes = EXCLUDED.opcoes, criado_em = now()
        WHERE sr_enquetes.autor = ${eu} OR EXISTS (SELECT 1 FROM sr_comunidades c WHERE c.id = ${com} AND c.dono = ${eu})`);
      await q(sql`DELETE FROM sr_votos WHERE comunidade_id = ${com} AND opcao_id NOT IN (SELECT jsonb_array_elements(opcoes::jsonb)->>'id' FROM sr_enquetes WHERE comunidade_id = ${com})`);
      return;
    }
    case 'votar': {
      const com = await resolver('sr_comunidades', 'sc', op.comunidade, eu);
      if (!op.opcao) await q(sql`DELETE FROM sr_votos WHERE comunidade_id = ${com} AND user_id = ${eu}`);
      else
        await q(sql`
          INSERT INTO sr_votos (comunidade_id, user_id, opcao_id) VALUES (${com}, ${eu}, ${texto(op.opcao, 60)})
          ON CONFLICT (comunidade_id, user_id) DO UPDATE SET opcao_id = EXCLUDED.opcao_id, criado_em = now()`);
      return;
    }
    case 'anuncio':
    case 'anuncio_editar': {
      const tipo = ['servico', 'produto', 'empresa', 'outros'].includes(String(op.tipo)) ? String(op.tipo) : 'outros';
      const titulo = texto(op.titulo, 80);
      if (!titulo) throw new SocialError('Anúncio sem título.');
      if (op.t === 'anuncio') {
        await q(sql`
          INSERT INTO sr_anuncios (vendedor, chave, tipo, titulo, descricao, preco, categoria, etiquetas)
          VALUES (${eu}, ${texto(op.chave, 120)}, ${tipo}, ${titulo}, ${texto(op.descricao, 320)}, ${texto(op.preco, 30)}, ${texto(op.categoria, 30) || 'Outros'}, ${JSON.stringify(lista(op.etiquetas, 8, 30))})
          ON CONFLICT (vendedor, chave) DO NOTHING`);
      } else {
        const id = await resolver('sr_anuncios', 'sa', op.id, eu);
        await q(sql`
          UPDATE sr_anuncios SET tipo = ${tipo}, titulo = ${titulo}, descricao = ${texto(op.descricao, 320)}, preco = ${texto(op.preco, 30)},
            categoria = ${texto(op.categoria, 30) || 'Outros'}, etiquetas = ${JSON.stringify(lista(op.etiquetas, 8, 30))}, atualizado_em = now()
          WHERE id = ${id} AND vendedor = ${eu} AND removido_em IS NULL`);
      }
      return;
    }
    case 'anuncio_remover': {
      const id = await resolver('sr_anuncios', 'sa', op.id, eu);
      await q(sql`UPDATE sr_anuncios SET removido_em = now() WHERE id = ${id} AND vendedor = ${eu}`);
      return;
    }
    case 'desafio': {
      const participantes = (Array.isArray(op.participantes) ? op.participantes : []).slice(0, 12);
      const ids = new Set<number>();
      for (const p of participantes) {
        if (p?.pessoa === 'me') continue;
        const id = idPessoa(p?.pessoa);
        if (id !== eu && !bloq.has(id)) ids.add(id);
      }
      const dados = typeof op.dados === 'object' && op.dados ? op.dados : {};
      const r = await q(sql`
        INSERT INTO sr_desafios (criador, chave, dados) VALUES (${eu}, ${texto(op.chave, 120)}, ${JSON.stringify(dados).slice(0, 8000)})
        ON CONFLICT (criador, chave) DO NOTHING RETURNING id`);
      if (!r[0]) return;
      const desafioId = Number(r[0].id);
      for (const p of participantes) {
        const uidP = p?.pessoa === 'me' ? eu : (() => { try { return idPessoa(p?.pessoa); } catch { return 0; } })();
        if (!uidP || (uidP !== eu && !ids.has(uidP))) continue;
        await q(sql`
          INSERT INTO sr_desafio_participantes (desafio_id, user_id, meta, alvo)
          VALUES (${desafioId}, ${uidP}, ${texto(p.meta, 120)}, ${Math.max(1, Math.trunc(Number(p.alvo) || 1))})
          ON CONFLICT DO NOTHING`);
        if (uidP !== eu) avisar(uidP, 'Novo desafio', `${await nomeDe(eu)} chamou você para o desafio “${texto((dados as any).title, 60)}”.`);
      }
      return;
    }
    case 'desafio_progresso': {
      const m = /^sd(\d+)$/.exec(String(op.desafio || ''));
      const desafioId = m ? Number(m[1]) : Number((await q(sql`SELECT id FROM sr_desafios WHERE criador = ${eu} AND chave = ${texto(op.desafio, 120)}`))[0]?.id || 0);
      if (!desafioId) throw new SocialError('Desafio não encontrado.');
      await q(sql`
        UPDATE sr_desafio_participantes SET feito = ${Math.max(0, Math.trunc(Number(op.feito) || 0))}, alvo = ${Math.max(1, Math.trunc(Number(op.alvo) || 1))},
          cumpriu = ${Boolean(op.cumpriu)}, atualizado_em = now()
        WHERE desafio_id = ${desafioId} AND user_id = ${eu}`);
      return;
    }
    case 'duelo': {
      const oponente = idPessoa(op.oponente);
      pessoaOk(oponente);
      const tipo = op.tipo === 'vm' ? 'vm' : 'quiz';
      const dados = typeof op.dados === 'object' && op.dados ? op.dados : {};
      const r = await q(sql`
        INSERT INTO sr_duelos (tipo, criador, oponente, chave, dados) VALUES (${tipo}, ${eu}, ${oponente}, ${texto(op.chave, 120)}, ${JSON.stringify(dados).slice(0, 20000)})
        ON CONFLICT (criador, chave) DO NOTHING RETURNING id`);
      if (r[0]) avisar(oponente, 'Desafio de jogo', `${await nomeDe(eu)} chamou você para um ${tipo === 'vm' ? 'Verdadeiro ou Mito' : 'duelo de quiz'}.`);
      return;
    }
    case 'duelo_placar': {
      const m = /^sq(\d+)$/.exec(String(op.duelo || ''));
      const dueloId = m ? Number(m[1]) : Number((await q(sql`SELECT id FROM sr_duelos WHERE criador = ${eu} AND chave = ${texto(op.duelo, 120)}`))[0]?.id || 0);
      if (!dueloId) throw new SocialError('Duelo não encontrado.');
      const placar = Math.max(0, Math.min(100, Math.trunc(Number(op.placar) || 0)));
      // cada um grava só o próprio placar, uma vez
      await q(sql`UPDATE sr_duelos SET placar_criador = ${placar} WHERE id = ${dueloId} AND criador = ${eu} AND placar_criador IS NULL`);
      await q(sql`UPDATE sr_duelos SET placar_oponente = ${placar} WHERE id = ${dueloId} AND oponente = ${eu} AND placar_oponente IS NULL`);
      return;
    }
    case 'interesse': {
      const id = await resolver('sr_anuncios', 'sa', op.anuncio, eu);
      const a = (await q(sql`SELECT vendedor, titulo FROM sr_anuncios WHERE id = ${id} AND removido_em IS NULL`))[0];
      if (!a) throw new SocialError('Anúncio não encontrado.');
      const vendedor = Number(a.vendedor);
      if (vendedor === eu) return;
      pessoaOk(vendedor);
      const r = await q(sql`INSERT INTO sr_interesses (anuncio_id, user_id) VALUES (${id}, ${eu}) ON CONFLICT DO NOTHING RETURNING anuncio_id`);
      if (r[0]) {
        // quem anunciou fica sabendo pela mensagem privada, para combinarem direto
        await q(sql`
          INSERT INTO sr_mensagens (de_user, para_user, texto, chave)
          VALUES (${eu}, ${vendedor}, ${`Tenho interesse no seu anúncio “${String(a.titulo).slice(0, 80)}”.`}, ${`interesse-${id}`})
          ON CONFLICT DO NOTHING`);
        avisar(vendedor, 'Interesse no seu anúncio', `${await nomeDe(eu)} quer saber mais de “${String(a.titulo).slice(0, 60)}”.`);
      }
      return;
    }
  }
}

// ---------------------------------------------------------------- visão social da pessoa

export async function dadosSociais(eu: number, hoje: string): Promise<DadosSociais> {
  const bloq = await bloqueadosDe(eu);
  const fora = [...bloq];
  const semBloq = (col: string) => (fora.length ? sql`AND ${sql.raw(col)} NOT IN (${sql.join(fora.map((x) => sql`${x}`), sql`, `)})` : sql``);

  const lst = (xs: number[]) => sql.join(xs.map((x) => sql`${x}`), sql`, `);
  const vazio = Promise.resolve([] as any[]);

  // 1ª leva (independentes entre si, em paralelo)
  const [
    meRows, conexoes, comunidades, minhasComunidades, anuncios, interesses, mensagens,
    depoimentosParaMim, elogiosMeus, minhas, meusBloqueios, denuncias, desafios, duelos,
  ] = await Promise.all([
    q(sql`SELECT u.feed_muted FROM users u WHERE u.id = ${eu}`),
    q(sql`
      SELECT CASE WHEN user_a = ${eu} THEN user_b ELSE user_a END AS outro, status, pedido_por, COALESCE(aceito_em, criado_em) AS desde
      FROM sr_conexoes WHERE (user_a = ${eu} OR user_b = ${eu})`),
    q(sql`SELECT c.* FROM sr_comunidades c WHERE c.removido_em IS NULL ${semBloq('c.dono')} ORDER BY c.criado_em DESC LIMIT 60`),
    q(sql`SELECT comunidade_id FROM sr_membros WHERE user_id = ${eu}`),
    q(sql`SELECT * FROM sr_anuncios WHERE removido_em IS NULL ${semBloq('vendedor')} ORDER BY atualizado_em DESC LIMIT 200`),
    q(sql`SELECT anuncio_id FROM sr_interesses WHERE user_id = ${eu}`),
    q(sql`
      SELECT * FROM sr_mensagens WHERE (de_user = ${eu} OR para_user = ${eu}) ${semBloq('de_user')} ${semBloq('para_user')}
      ORDER BY criado_em DESC LIMIT 300`),
    q(sql`SELECT id, de_user, texto, criado_em FROM sr_depoimentos WHERE para_user = ${eu} AND removido_em IS NULL ${semBloq('de_user')} ORDER BY criado_em DESC LIMIT 50`),
    q(sql`SELECT tipo, count(*)::int AS n FROM sr_elogios WHERE para_user = ${eu} ${semBloq('de_user')} GROUP BY tipo`),
    q(sql`SELECT * FROM sr_vitorias WHERE user_id = ${eu} AND dia = ${hoje} AND removido_em IS NULL ORDER BY criado_em`),
    q(sql`SELECT bloqueado FROM sr_bloqueios WHERE quem = ${eu}`),
    q(sql`SELECT chave, status FROM sr_denuncias WHERE denunciante = ${eu} ORDER BY criado_em DESC LIMIT 100`),
    q(sql`
      SELECT d.* FROM sr_desafios d
      WHERE d.removido_em IS NULL AND d.criado_em >= now() - interval '60 days'
        AND EXISTS (SELECT 1 FROM sr_desafio_participantes p WHERE p.desafio_id = d.id AND p.user_id = ${eu})
      ORDER BY d.criado_em DESC LIMIT 40`),
    q(sql`
      SELECT * FROM sr_duelos WHERE (criador = ${eu} OR oponente = ${eu}) AND criado_em >= now() - interval '30 days' ${semBloq('criador')} ${semBloq('oponente')}
      ORDER BY criado_em DESC LIMIT 60`),
  ]);
  const me = meRows[0];
  const ids = conexoes.map((c) => Number(c.outro)).filter((id) => !bloq.has(id));
  const pessoasIds = new Set<number>(ids);
  const comIds = comunidades.map((c) => Number(c.id));
  /* comunidade em que a pessoa está chega inteira; as outras chegam
     resumidas (os tópicos mais novos, poucos comentários) — mantém a
     sincronização leve quando a Praça crescer */
  const minhasCom = minhasComunidades.map((m) => Number(m.comunidade_id)).filter((id) => comIds.includes(id));
  const minhasIds = minhas.map((v) => Number(v.id));
  const desIds = desafios.map((d) => Number(d.id));

  // 2ª leva (depende da 1ª)
  const [vitoriasHoje, recentes, elogios, depoimentos, membros, topicos, enquetes, votos, incentivosMeus, participantes] = await Promise.all([
    ids.length
      ? q(sql`
          SELECT DISTINCT ON (user_id) id, user_id, titulo, frase, icone, foto, meta_nome, criado_em
          FROM sr_vitorias WHERE dia = ${hoje} AND removido_em IS NULL AND user_id IN (${lst(ids)})
          ORDER BY user_id, criado_em DESC`)
      : vazio,
    ids.length
      ? q(sql`
          SELECT user_id, titulo FROM (
            SELECT user_id, titulo, row_number() OVER (PARTITION BY user_id ORDER BY criado_em DESC) AS n
            FROM sr_vitorias WHERE removido_em IS NULL AND user_id IN (${lst(ids)})
          ) x WHERE n <= 5`)
      : vazio,
    ids.length ? q(sql`SELECT para_user, de_user, tipo FROM sr_elogios WHERE para_user IN (${lst(ids)})`) : vazio,
    ids.length
      ? q(sql`
          SELECT id, para_user, de_user, texto, criado_em FROM sr_depoimentos
          WHERE removido_em IS NULL AND para_user IN (${lst(ids)}) ${semBloq('de_user')}
          ORDER BY criado_em DESC LIMIT 300`)
      : vazio,
    comIds.length ? q(sql`SELECT comunidade_id, user_id FROM sr_membros WHERE comunidade_id IN (${lst(comIds)}) ${semBloq('user_id')}`) : vazio,
    comIds.length
      ? q(sql`
          SELECT * FROM (
            SELECT t.*, row_number() OVER (PARTITION BY comunidade_id ORDER BY criado_em DESC) AS n
            FROM sr_topicos t WHERE removido_em IS NULL AND comunidade_id IN (${lst(comIds)}) ${semBloq('autor')}
          ) x
          WHERE n <= CASE WHEN comunidade_id IN (${minhasCom.length ? lst(minhasCom) : sql`0`}) THEN 40 ELSE 6 END
          ORDER BY criado_em DESC`)
      : vazio,
    comIds.length ? q(sql`SELECT * FROM sr_enquetes WHERE comunidade_id IN (${lst(comIds)})`) : vazio,
    comIds.length
      ? q(sql`SELECT comunidade_id, opcao_id, count(*)::int AS n, bool_or(user_id = ${eu}) AS meu FROM sr_votos WHERE comunidade_id IN (${lst(comIds)}) GROUP BY comunidade_id, opcao_id`)
      : vazio,
    minhasIds.length
      ? q(sql`
          SELECT i.vitoria_id, i.mensagem, i.tipo, COALESCE(NULLIF(p.nome, ''), u.name) AS nome
          FROM sr_incentivos i JOIN users u ON u.id = i.de_user LEFT JOIN sr_perfis p ON p.user_id = i.de_user
          WHERE i.vitoria_id IN (${lst(minhasIds)}) ${semBloq('i.de_user')} ORDER BY i.criado_em`)
      : vazio,
    desIds.length ? q(sql`SELECT * FROM sr_desafio_participantes WHERE desafio_id IN (${lst(desIds)}) ${semBloq('user_id')}`) : vazio,
  ]);
  const vitIds = vitoriasHoje.map((v) => Number(v.id));
  const topIds = topicos.map((t) => Number(t.id));
  const topMeus = topicos.filter((t) => minhasCom.includes(Number(t.comunidade_id))).map((t) => Number(t.id));

  // 3ª leva
  const [incentivos, comentarios] = await Promise.all([
    vitIds.length
      ? q(sql`
          SELECT i.vitoria_id, i.de_user, i.tipo, i.mensagem, COALESCE(NULLIF(p.nome, ''), u.name) AS nome
          FROM sr_incentivos i JOIN users u ON u.id = i.de_user LEFT JOIN sr_perfis p ON p.user_id = i.de_user
          WHERE i.vitoria_id IN (${lst(vitIds)}) ORDER BY i.criado_em`)
      : vazio,
    topIds.length
      ? q(sql`
          SELECT * FROM (
            SELECT k.*, row_number() OVER (PARTITION BY topico_id ORDER BY criado_em DESC) AS n
            FROM sr_comentarios k WHERE removido_em IS NULL AND topico_id IN (${lst(topIds)}) ${semBloq('autor')}
          ) x
          WHERE n <= CASE WHEN topico_id IN (${topMeus.length ? lst(topMeus) : sql`0`}) THEN 80 ELSE 3 END
          ORDER BY criado_em`)
      : vazio,
  ]);
  const kIds = comentarios.map((k) => Number(k.id));
  const curtidas = topIds.length || kIds.length
    ? await q(sql`
        SELECT alvo_tipo, alvo_id, count(*)::int AS n, bool_or(user_id = ${eu}) AS minha FROM sr_curtidas
        WHERE (alvo_tipo = 'topico' AND alvo_id IN (${topIds.length ? lst(topIds) : sql`0`}))
           OR (alvo_tipo = 'comentario' AND alvo_id IN (${kIds.length ? lst(kIds) : sql`0`}))
        GROUP BY alvo_tipo, alvo_id`)
    : [];

  for (const p of participantes) pessoasIds.add(Number(p.user_id));
  for (const d of duelos) pessoasIds.add(Number(d.criador) === eu ? Number(d.oponente) : Number(d.criador));

  for (const c of comunidades) pessoasIds.add(Number(c.dono));
  for (const m of membros) pessoasIds.add(Number(m.user_id));
  for (const t of topicos) pessoasIds.add(Number(t.autor));
  for (const k of comentarios) pessoasIds.add(Number(k.autor));
  for (const a of anuncios) pessoasIds.add(Number(a.vendedor));
  for (const m of mensagens) pessoasIds.add(Number(m.de_user === eu ? m.para_user : m.de_user));
  for (const d of depoimentos) pessoasIds.add(Number(d.de_user));
  for (const d of depoimentosParaMim) pessoasIds.add(Number(d.de_user));
  pessoasIds.delete(eu);
  for (const b of bloq) pessoasIds.delete(b);

  const perfis = pessoasIds.size
    ? await q(sql`
        SELECT u.id, u.name, u.subscription_status, p.nome, p.cor, p.foto, p.interesses, p.sequencia, p.pontos, p.pontos_semana, p.pontos_mes, p.ranking_ligado
        FROM users u LEFT JOIN sr_perfis p ON p.user_id = u.id WHERE u.id IN (${lst([...pessoasIds])})`)
    : [];
  const perfilDe = new Map<number, any>(perfis.map((p) => [Number(p.id), p]));
  const nomeDo = (id: number) => {
    const p = perfilDe.get(id);
    return String(p?.nome || p?.name || 'Alguém');
  };
  const ref = (id: number) => (id === eu ? 'me' : uid(id));

  const diretorio: DadosSociais['diretorio'] = {};
  for (const id of pessoasIds) {
    const p = perfilDe.get(id);
    if (!p) continue;
    const nome = nomeDo(id);
    diretorio[uid(id)] = { name: nome, initials: iniciais(nome), color: cor(p.cor, corDe(id)), photo: p.foto || null };
  }

  // quem conversa comigo no privado sem ser conexão também precisa estar na lista,
  // para a conversa aparecer (sem virar conexão: não vê vitória nem entra no ranking)
  const jaListados = new Set(conexoes.map((c) => Number(c.outro)));
  for (const m of mensagens) {
    const outro = Number(m.de_user) === eu ? Number(m.para_user) : Number(m.de_user);
    if (jaListados.has(outro) || bloq.has(outro)) continue;
    jaListados.add(outro);
    conexoes.push({ outro, status: 'nenhum', pedido_por: 0, desde: m.criado_em });
  }

  // pessoas do Juntos
  const vitDe = new Map<number, any>(vitoriasHoje.map((v) => [Number(v.user_id), v]));
  const pessoas: PessoaReal[] = [];
  for (const c of conexoes) {
    const id = Number(c.outro);
    if (bloq.has(id)) continue;
    const p = perfilDe.get(id) || {};
    const nome = nomeDo(id);
    const v = vitDe.get(id);
    const inc = v ? incentivos.filter((i) => Number(i.vitoria_id) === Number(v.id)) : [];
    const meuParabens = inc.find((i) => Number(i.de_user) === eu && i.tipo === 'parabens');
    const rankingOn = p.ranking_ligado !== false;
    const t = v ? quando(v.criado_em) : { whenLabel: 'ainda hoje', minutesAgo: 999 };
    const elogiosDela = elogios.filter((e) => Number(e.para_user) === id);
    const contagem: Record<string, number> = {};
    for (const e of elogiosDela) contagem[e.tipo] = (contagem[e.tipo] || 0) + 1;
    pessoas.push({
      id: uid(id),
      name: nome,
      initials: iniciais(nome),
      color: cor(p.cor, corDe(id)),
      fotoPerfil: p.foto || null,
      action: v ? String(v.titulo) : 'Ainda não fez hoje',
      detail: v ? String(v.frase || '') : 'nenhuma vitória compartilhada hoje',
      icon: (v ? icone(v.icone) : 'sun') as PessoaReal['icon'],
      streak: Number(p.sequencia || 0),
      since: desde(c.desde),
      phrase: v?.frase ? String(v.frase) : 'Bora? Um passo de cada vez.',
      points: rankingOn ? Number(p.pontos || 0) : 0,
      weekPoints: rankingOn ? Number(p.pontos_semana || 0) : 0,
      monthPoints: rankingOn ? Number(p.pontos_mes || 0) : 0,
      cheered: Boolean(meuParabens),
      cheerMessage: meuParabens ? String(meuParabens.mensagem || '') || null : null,
      myComments: inc.filter((i) => Number(i.de_user) === eu && i.tipo === 'comentario').map((i) => String(i.mensagem)),
      repliesToMe: [],
      doneToday: Boolean(v),
      whenLabel: t.whenLabel,
      minutesAgo: t.minutesAgo,
      received: inc.filter((i) => Number(i.de_user) !== eu).map((i) => ({ from: String(i.nome), message: String(i.mensagem || 'Parabéns!') })),
      goals: [],
      recentWins: recentes.filter((r) => Number(r.user_id) === id).map((r) => String(r.titulo)),
      photoDataUrl: v?.foto || null,
      compliments: contagem,
      myCompliments: elogiosDela.filter((e) => Number(e.de_user) === eu).map((e) => String(e.tipo)),
      testimonials: depoimentos
        .filter((d) => Number(d.para_user) === id)
        .map((d) => ({ id: `d${d.id}`, authorId: ref(Number(d.de_user)), text: String(d.texto), whenLabel: quando(d.criado_em).whenLabel })),
      connected: c.status === 'aceito',
      connectionRequested: c.status === 'pedido' && Number(c.pedido_por) === eu,
      pedidoRecebido: c.status === 'pedido' && Number(c.pedido_por) !== eu,
      interests: json<string[]>(p.interesses, []),
      vitoriaId: v ? `v${v.id}` : null,
    });
  }

  // comunidades no formato do app
  const curt = new Map<string, { n: number; minha: boolean }>(curtidas.map((c) => [`${c.alvo_tipo}:${c.alvo_id}`, { n: Number(c.n), minha: Boolean(c.minha) }]));
  const comunidadesApp = comunidades.map((c) => {
    const cid = Number(c.id);
    const enq = enquetes.find((e) => Number(e.comunidade_id) === cid);
    const opcoes = enq ? json<{ id: string; label: string }[]>(enq.opcoes, []) : [];
    const votosDela = votos.filter((v) => Number(v.comunidade_id) === cid);
    return {
      id: `sc${cid}`,
      name: String(c.nome),
      description: String(c.descricao || ''),
      category: String(c.categoria || 'Outros'),
      icon: icone(c.icone) as any,
      color: cor(c.cor, '#00c9a7'),
      image: c.foto || null,
      ownerId: ref(Number(c.dono)),
      memberIds: membros.filter((m) => Number(m.comunidade_id) === cid).map((m) => ref(Number(m.user_id))),
      labels: json<string[]>(c.etiquetas, []),
      topics: topicos
        .filter((t) => Number(t.comunidade_id) === cid)
        .map((t) => {
          const tid = Number(t.id);
          const ct = curt.get(`topico:${tid}`);
          return {
            id: `st${tid}`,
            title: String(t.titulo),
            body: String(t.corpo || ''),
            subjects: json<string[]>(t.assuntos, []),
            image: t.foto || null,
            authorId: ref(Number(t.autor)),
            whenLabel: quando(t.criado_em).whenLabel,
            likes: ct?.n || 0,
            likedByMe: ct?.minha || false,
            comments: comentarios
              .filter((k) => Number(k.topico_id) === tid)
              .map((k) => {
                const ck = curt.get(`comentario:${k.id}`);
                return {
                  id: `sk${k.id}`,
                  authorId: ref(Number(k.autor)),
                  text: String(k.texto || ''),
                  image: k.foto || null,
                  whenLabel: quando(k.criado_em).whenLabel,
                  likes: ck?.n || 0,
                  likedByMe: ck?.minha || false,
                };
              }),
          };
        }),
      poll: enq
        ? {
            id: `poll-sc${cid}`,
            question: String(enq.pergunta),
            authorId: ref(Number(enq.autor)),
            options: opcoes.map((o) => ({ id: o.id, label: o.label, votes: Number(votosDela.find((v) => v.opcao_id === o.id)?.n || 0) })),
            myVote: (votosDela.find((v) => v.meu)?.opcao_id as string) ?? null,
          }
        : null,
    };
  });

  const anunciosApp = anuncios.map((a) => ({
    id: `sa${a.id}`,
    kind: (['servico', 'produto', 'empresa', 'outros'].includes(a.tipo) ? a.tipo : 'outros') as any,
    title: String(a.titulo),
    description: String(a.descricao || ''),
    priceLabel: String(a.preco || ''),
    category: String(a.categoria || 'Outros'),
    sellerId: ref(Number(a.vendedor)),
    labels: json<string[]>(a.etiquetas, []),
  }));

  const mensagensApp = mensagens
    .slice()
    .reverse()
    .map((m) => {
      const minha = Number(m.de_user) === eu;
      return {
        id: `m${m.id}`,
        personId: uid(minha ? Number(m.para_user) : Number(m.de_user)),
        from: (minha ? 'me' : 'them') as 'me' | 'them',
        text: String(m.texto),
        whenLabel: quando(m.criado_em).whenLabel,
        read: minha || Boolean(m.lida_em),
      };
    });

  const minhasVitorias: MinhaVitoria[] = minhas.map((v) => ({
    id: `v${v.id}`,
    chave: String(v.chave),
    titulo: String(v.titulo),
    frase: String(v.frase || ''),
    icone: icone(v.icone),
    foto: v.foto || null,
    metaNome: v.meta_nome || undefined,
    etiquetas: json<string[]>(v.etiquetas, []),
    recebidos: incentivosMeus.filter((i) => Number(i.vitoria_id) === Number(v.id)).map((i) => ({ from: String(i.nome), message: String(i.mensagem || 'Parabéns!') })),
  }));

  const elogiosRecebidos: Record<string, number> = {};
  for (const e of elogiosMeus) elogiosRecebidos[String(e.tipo)] = Number(e.n);

  return {
    eu: uid(eu),
    hoje,
    pessoas,
    diretorio,
    minhasVitorias,
    comunidades: comunidadesApp,
    anuncios: anunciosApp,
    meusInteresses: interesses.map((i) => `sa${i.anuncio_id}`),
    mensagens: mensagensApp,
    depoimentosParaMim: depoimentosParaMim.map((d) => ({ id: `d${d.id}`, authorId: uid(Number(d.de_user)), text: String(d.texto), whenLabel: quando(d.criado_em).whenLabel })),
    elogiosRecebidos,
    bloqueados: meusBloqueios.map((b) => uid(Number(b.bloqueado))),
    denuncias: denuncias.map((d) => ({ chave: String(d.chave), status: d.status })),
    desafios: desafios.map((d) => ({
      id: `sd${d.id}`,
      chave: String(d.chave),
      criador: ref(Number(d.criador)),
      dados: json<Record<string, unknown>>(d.dados, {}),
      participantes: participantes
        .filter((p) => Number(p.desafio_id) === Number(d.id))
        .map((p) => ({ id: ref(Number(p.user_id)), goalLabel: String(p.meta || ''), done: Number(p.feito || 0), target: Number(p.alvo || 1), rewarded: Boolean(p.cumpriu) })),
    })),
    duelos: duelos.map((d) => {
      const souCriador = Number(d.criador) === eu;
      const outro = souCriador ? Number(d.oponente) : Number(d.criador);
      return {
        id: `sq${d.id}`,
        chave: String(d.chave),
        tipo: d.tipo === 'vm' ? ('vm' as const) : ('quiz' as const),
        criador: souCriador ? 'me' : uid(outro),
        outro: { id: uid(outro), name: nomeDo(outro) },
        dados: json<Record<string, unknown>>(d.dados, {}),
        meuPlacar: (souCriador ? d.placar_criador : d.placar_oponente) ?? null,
        placarDele: (souCriador ? d.placar_oponente : d.placar_criador) ?? null,
        criadoEm: new Date(String(d.criado_em)).getTime() || Date.now(),
      };
    }),
    silenciado: Boolean(me?.feed_muted),
  };
}

// ---------------------------------------------------------------- entrada única

export async function sincronizarSocial(eu: number, ops: OpSocial[], hoje: string, hashAnterior?: string): Promise<RespostaSync | null> {
  if (!(await checkDb())) return null;
  const me = (await q(sql`SELECT feed_muted FROM users WHERE id = ${eu}`))[0];
  const silenciado = Boolean(me?.feed_muted);
  const bloq = await bloqueadosDe(eu);
  const recusadas: RespostaSync['recusadas'] = [];
  for (const op of ops.slice(0, 200)) {
    try {
      await aplicar(eu, op, silenciado, bloq);
    } catch (e: any) {
      // pessoa/item que não existe (chave estrangeira): recusa clara, sem tratar como erro do servidor
      const fk = e?.cause?.code === '23503' || e?.code === '23503';
      if (fk) {
        recusadas.push({ t: String((op as any)?.t || '?'), motivo: 'Essa pessoa ou esse item não existe mais.' });
        continue;
      }
      recusadas.push({ t: String((op as any)?.t || '?'), motivo: e instanceof SocialError ? e.message : 'Não deu para gravar agora.' });
      if (!(e instanceof SocialError)) console.error('[seu-ritmo-social] operação', (op as any)?.t, e);
    }
  }
  const dados = await dadosSociais(eu, hoje);
  /* o "há X min" muda sozinho com o relógio: fica fora da impressão
     digital, para a sincronização de rotina não mandar tudo de novo */
  const hash = createHash('sha1')
    .update(JSON.stringify(dados, (k, v) => (k === 'whenLabel' || k === 'minutesAgo' ? undefined : v)))
    .digest('base64url')
    .slice(0, 20);
  if (hashAnterior && hashAnterior === hash && recusadas.length === 0) {
    return { ok: true, igual: true, hash, dados: undefined as unknown as DadosSociais, recusadas };
  }
  return { ok: true, hash, dados, recusadas };
}

/** Procurar pessoas para conectar (Adicionar pessoas no Juntos): por nome, sem expor e-mail. */
export async function buscarPessoas(eu: number, termo: string): Promise<{ id: string; name: string; initials: string; color: string; photo: string | null; interests: string[] }[]> {
  if (!(await checkDb())) return [];
  const t = texto(termo, 60);
  if (t.length < 2) return [];
  const bloq = await bloqueadosDe(eu);
  const r = await q(sql`
    SELECT u.id, COALESCE(NULLIF(p.nome, ''), u.name) AS nome, p.cor, p.foto, p.interesses
    FROM users u LEFT JOIN sr_perfis p ON p.user_id = u.id
    WHERE u.id <> ${eu} AND u.subscription_status <> 'suspended'
      AND (COALESCE(NULLIF(p.nome, ''), u.name) ILIKE ${'%' + t.replace(/[%_]/g, '') + '%'})
    ORDER BY p.atualizado_em DESC NULLS LAST LIMIT 20`);
  return r
    .filter((x) => !bloq.has(Number(x.id)))
    .map((x) => ({ id: uid(Number(x.id)), name: String(x.nome), initials: iniciais(String(x.nome)), color: cor(x.cor, corDe(Number(x.id))), photo: x.foto || null, interests: json<string[]>(x.interesses, []) }));
}

// ---------------------------------------------------------------- painel administrativo

export async function moderacaoSeuRitmo() {
  if (!(await checkDb())) return null;
  const denuncias = await q(sql`
    SELECT d.*, du.name AS denunciante_nome, au.name AS alvo_nome, au.email AS alvo_email, au.feed_muted AS alvo_silenciado
    FROM sr_denuncias d JOIN users du ON du.id = d.denunciante LEFT JOIN users au ON au.id = d.alvo_user
    WHERE d.status <> 'resolvida' ORDER BY d.criado_em DESC LIMIT 200`);
  // texto do conteúdo denunciado, para o moderador ver sem abrir o app
  const conteudo = async (alvo: string): Promise<{ texto: string; foto: string | null; removido: boolean }> => {
    const n = Number(alvo.replace(/^\D+/, ''));
    if (/^st\d+$/.test(alvo)) {
      const r = (await q(sql`SELECT titulo, corpo, foto, removido_em FROM sr_topicos WHERE id = ${n}`))[0];
      return r ? { texto: `${r.titulo}\n${r.corpo || ''}`, foto: r.foto || null, removido: Boolean(r.removido_em) } : { texto: '', foto: null, removido: true };
    }
    if (/^sk\d+$/.test(alvo)) {
      const r = (await q(sql`SELECT texto, foto, removido_em FROM sr_comentarios WHERE id = ${n}`))[0];
      return r ? { texto: String(r.texto), foto: r.foto || null, removido: Boolean(r.removido_em) } : { texto: '', foto: null, removido: true };
    }
    if (/^sa\d+$/.test(alvo)) {
      const r = (await q(sql`SELECT titulo, descricao, preco, removido_em FROM sr_anuncios WHERE id = ${n}`))[0];
      return r ? { texto: `${r.titulo} — ${r.preco || ''}\n${r.descricao || ''}`, foto: null, removido: Boolean(r.removido_em) } : { texto: '', foto: null, removido: true };
    }
    if (/^v\d+$/.test(alvo)) {
      const r = (await q(sql`SELECT titulo, frase, foto, removido_em FROM sr_vitorias WHERE id = ${n}`))[0];
      return r ? { texto: `${r.titulo}\n${r.frase || ''}`, foto: r.foto || null, removido: Boolean(r.removido_em) } : { texto: '', foto: null, removido: true };
    }
    if (/^sc\d+$/.test(alvo)) {
      const r = (await q(sql`SELECT nome, descricao, removido_em FROM sr_comunidades WHERE id = ${n}`))[0];
      return r ? { texto: `${r.nome}\n${r.descricao || ''}`, foto: null, removido: Boolean(r.removido_em) } : { texto: '', foto: null, removido: true };
    }
    return { texto: '', foto: null, removido: false };
  };
  const lista = [];
  for (const d of denuncias) {
    const c = await conteudo(String(d.alvo_id));
    lista.push({
      id: Number(d.id),
      alvoTipo: String(d.alvo_tipo),
      alvoId: String(d.alvo_id),
      alvoRotulo: String(d.alvo_rotulo || ''),
      motivo: String(d.motivo),
      detalhe: String(d.detalhe || ''),
      status: String(d.status),
      criadoEm: d.criado_em,
      denunciante: String(d.denunciante_nome || ''),
      alvo: d.alvo_user ? { id: Number(d.alvo_user), nome: String(d.alvo_nome || ''), email: String(d.alvo_email || ''), silenciado: Boolean(d.alvo_silenciado) } : null,
      conteudo: c.texto,
      foto: c.foto,
      removido: c.removido,
    });
  }
  return { denuncias: lista };
}

export async function resumoSeuRitmo() {
  if (!(await checkDb())) return null;
  const n = async (query: any) => Number((await q(query))[0]?.n || 0);
  const semana = sql.raw(`(now() - interval '7 days')`);
  const [contas, completo, ativos7, vitorias7, comunidades, topicos7, anuncios, mensagens7, conexoes, denunciasAbertas] = await Promise.all([
    n(sql`SELECT count(*)::int n FROM app_states`),
    n(sql`SELECT count(*)::int n FROM app_states WHERE (data::jsonb -> 'settings' ->> 'appMode') = 'completo'`),
    n(sql`SELECT count(*)::int n FROM app_states WHERE updated_at >= ${semana}`),
    n(sql`SELECT count(*)::int n FROM sr_vitorias WHERE criado_em >= ${semana} AND removido_em IS NULL`),
    n(sql`SELECT count(*)::int n FROM sr_comunidades WHERE removido_em IS NULL`),
    n(sql`SELECT count(*)::int n FROM sr_topicos WHERE criado_em >= ${semana} AND removido_em IS NULL`),
    n(sql`SELECT count(*)::int n FROM sr_anuncios WHERE removido_em IS NULL`),
    n(sql`SELECT count(*)::int n FROM sr_mensagens WHERE criado_em >= ${semana}`),
    n(sql`SELECT count(*)::int n FROM sr_conexoes WHERE status = 'aceito'`),
    n(sql`SELECT count(*)::int n FROM sr_denuncias WHERE status <> 'resolvida'`),
  ]);
  const ultimasComunidades = await q(sql`
    SELECT c.id, c.nome, c.categoria, c.criado_em, u.name AS dono, u.email,
      (SELECT count(*)::int FROM sr_membros m WHERE m.comunidade_id = c.id) AS membros,
      (SELECT count(*)::int FROM sr_topicos t WHERE t.comunidade_id = c.id AND t.removido_em IS NULL) AS topicos
    FROM sr_comunidades c JOIN users u ON u.id = c.dono WHERE c.removido_em IS NULL ORDER BY c.criado_em DESC LIMIT 50`);
  const ultimosAnuncios = await q(sql`
    SELECT a.id, a.titulo, a.tipo, a.preco, a.criado_em, u.name AS vendedor, u.email,
      (SELECT count(*)::int FROM sr_interesses i WHERE i.anuncio_id = a.id) AS interessados
    FROM sr_anuncios a JOIN users u ON u.id = a.vendedor WHERE a.removido_em IS NULL ORDER BY a.criado_em DESC LIMIT 50`);
  return {
    numeros: { contas, completo, simples: Math.max(0, contas - completo), ativos7, vitorias7, comunidades, topicos7, anuncios, mensagens7, conexoes, denunciasAbertas },
    comunidades: ultimasComunidades.map((c) => ({ id: `sc${c.id}`, nome: c.nome, categoria: c.categoria, dono: c.dono, email: c.email, membros: Number(c.membros), topicos: Number(c.topicos), criadoEm: c.criado_em })),
    anuncios: ultimosAnuncios.map((a) => ({ id: `sa${a.id}`, titulo: a.titulo, tipo: a.tipo, preco: a.preco, vendedor: a.vendedor, email: a.email, interessados: Number(a.interessados), criadoEm: a.criado_em })),
  };
}

const TABELA_DO_ALVO: Record<string, string> = { v: 'sr_vitorias', sc: 'sr_comunidades', st: 'sr_topicos', sk: 'sr_comentarios', sa: 'sr_anuncios' };

/** Painel: remover/restaurar um conteúdo social (vitória, comunidade, tópico, comentário, anúncio). */
export async function moderarConteudoSeuRitmo(alvo: string, acao: 'remover' | 'restaurar'): Promise<boolean> {
  const m = /^(v|sc|st|sk|sa)(\d+)$/.exec(String(alvo || ''));
  if (!m) return false;
  const tabela = TABELA_DO_ALVO[m[1]!]!;
  const id = Number(m[2]);
  if (acao === 'remover') await q(sql`UPDATE ${sql.raw(`"${tabela}"`)} SET removido_em = now(), removido_por_admin = true WHERE id = ${id}`);
  else await q(sql`UPDATE ${sql.raw(`"${tabela}"`)} SET removido_em = NULL, removido_por_admin = false WHERE id = ${id}`);
  return true;
}

/** Painel: muda a situação de uma denúncia (em análise ou resolvida), com a ação tomada. */
export async function resolverDenunciaSeuRitmo(id: number, status: 'em análise' | 'resolvida', acao: string, admin: string): Promise<void> {
  await q(sql`
    UPDATE sr_denuncias SET status = ${status}, acao = ${texto(acao, 120)}, resolvido_por = ${texto(admin, 120)},
      resolvido_em = CASE WHEN ${status} = 'resolvida' THEN now() ELSE resolvido_em END
    WHERE id = ${Math.trunc(id)}`);
}
