import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Coins,
  Download,
  Flame,
  Gift,
  Lock,
  MessageCircle,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';
import { InstallPwaButton } from './InstallPwaButton.js';
import {
  COMMISSION_DIRECT_PERCENT,
  COMMISSION_LEVEL_PERCENTS,
  COMMISSION_NETWORK_PERCENT,
  MAX_COMMISSION_LEVELS,
  MIN_PAYOUT_CENTS,
  PLAN_PRICE_CENTS,
  brl,
  commissionCentsFor,
} from '../lib/commission-plan.js';

/*
 * Página de vendas do Seu Ritmo (/vendas).
 * Vende só o que existe no aplicativo novo (/app): Hoje, Juntos, Praça,
 * Ferramentas e Eu, com o Simples grátis e o Completo pago.
 * Preço e comissões vêm de lib/commission-plan.ts, a mesma régua do servidor.
 */

const PRECO = brl(PLAN_PRICE_CENTS);
const NIVEL1 = brl(commissionCentsFor(PLAN_PRICE_CENTS, COMMISSION_DIRECT_PERCENT));

/* ------------------------------------------------------------------ */
/* Peças visuais                                                       */
/* ------------------------------------------------------------------ */

function Celular({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`sr-celular relative mx-auto w-[240px] sm:w-[270px] shrink-0 ${className}`}>
      <div className="rounded-[2.4rem] border border-white/10 bg-[#0b1512] p-2 shadow-2xl shadow-black/60">
        <div className="overflow-hidden rounded-[1.9rem] bg-[#050a0e]">
          <img src={src} alt={alt} width={540} height={1169} loading="lazy" decoding="async" className="block w-full h-auto" />
        </div>
      </div>
    </div>
  );
}

function Selo({ children, cor = 'verde' }: { children: React.ReactNode; cor?: 'verde' | 'ouro' }) {
  const c =
    cor === 'ouro'
      ? 'border-[#ffc21c]/40 bg-[#ffc21c]/10 text-[#ffc21c]'
      : 'border-[#00dc82]/40 bg-[#00dc82]/10 text-[#2fe08c]';
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${c}`}>{children}</span>;
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5 text-[15px] leading-snug text-[#c9d6d0]">
      <Check size={18} className="mt-0.5 shrink-0 text-[#00dc82]" aria-hidden />
      <span>{children}</span>
    </li>
  );
}

function Bloco({
  cor,
  icone: Icone,
  rotulo,
  titulo,
  texto,
  itens,
  foto,
  fotoAlt,
  invertido,
}: {
  cor: string;
  icone: typeof Flame;
  rotulo: string;
  titulo: string;
  texto: string;
  itens: React.ReactNode[];
  foto: string;
  fotoAlt: string;
  invertido?: boolean;
}) {
  return (
    <section className="px-5 py-14 sm:py-20">
      <div className={`mx-auto flex max-w-5xl flex-col items-center gap-10 md:flex-row ${invertido ? 'md:flex-row-reverse' : ''}`}>
        <div className="flex-1">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider" style={{ color: cor }}>
            <Icone size={18} aria-hidden /> {rotulo}
          </p>
          <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">{titulo}</h2>
          <p className="mt-4 text-base leading-relaxed text-[#9fb3aa] sm:text-lg">{texto}</p>
          <ul className="mt-6 space-y-3">
            {itens.map((t, i) => (
              <Item key={i}>{t}</Item>
            ))}
          </ul>
        </div>
        <Celular src={foto} alt={fotoAlt} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Conteúdo                                                            */
/* ------------------------------------------------------------------ */

const PASSOS = [
  { n: '1', t: 'Abra o Hoje', d: 'Sua chama, os hábitos e as tarefas do dia numa tela só. Marcou, está feito.' },
  { n: '2', t: 'Use as Ferramentas', d: 'Hábitos, tarefas, metas e finanças sem complicação. O resto você libera aos poucos.' },
  { n: '3', t: 'Chame a sua turma', d: 'Compartilhe vitórias, mande incentivo e entre em comunidades de quem quer o mesmo que você.' },
];

const SIMPLES = [
  'Hoje com o Dia de hoje: chama, hábitos e tarefas',
  'Hábitos, Tarefas, Metas e Finanças',
  'Juntos com Vitórias e incentivos dos amigos',
  'Praça com Comunidades',
  'Planta que cresce e baús que liberam mais áreas de graça',
  'Assistente de voz e busca rápida',
  'Modo claro, escuro e texto maior',
];

const COMPLETO = [
  'Tudo do Simples, sem esperar baú',
  'Painel interativo no Hoje',
  'Ranking, desafios e jogos com os amigos',
  'Marketplace na Praça',
  'Quadros, Foco do dia, Foco rápido, Atividades e Revisão do dia',
  'Sua Vida em Semanas, selos, bônus e descontos',
  'Personalização completa: painéis, etiquetas e o botão +',
  'Programa de afiliados',
];

const FAQ = [
  {
    q: 'É grátis mesmo?',
    a: 'É. O Modo Simples é gratuito, sem prazo para acabar. Você usa Hoje, Hábitos, Tarefas, Metas, Finanças, Vitórias e Comunidades sem pagar nada. Conforme a sua planta cresce, você abre baús e escolhe mais áreas para liberar de graça.',
  },
  {
    q: 'O que muda no Completo?',
    a: `O Completo libera tudo de uma vez: Painel interativo, Ranking, desafios, jogos, Marketplace, Quadros, Foco, Atividades, Revisão do dia, selos, bônus, descontos e o programa de afiliados. Custa ${PRECO} a cada 30 dias.`,
  },
  {
    q: 'Preciso de cartão para testar o Completo?',
    a: 'Não. Ao criar a conta você ganha 7 dias de Completo liberado, sem cadastrar cartão.',
  },
  {
    q: 'O que acontece quando o teste acaba?',
    a: 'Você volta para o Simples, que continua grátis. Nada é apagado: hábitos, tarefas, metas, finanças e o progresso ficam guardados, e o que você conquistou no Completo volta quando você assinar.',
  },
  {
    q: 'Vai renovar sozinho e cobrar no meu cartão?',
    a: 'Não. A assinatura é paga por Pix ou cartão, a cada 30 dias, quando você decide. Não existe cobrança automática escondida. Se você não pagar, a conta volta para o Simples.',
  },
  {
    q: 'Já tentei outros apps e larguei. Por que seria diferente?',
    a: 'O Seu Ritmo mostra pouca coisa por tela e uma ação clara de cada vez. O Simples já é enxuto de propósito, e o resto você libera quando fizer sentido. Além disso, a sua turma está ali dentro: vitória compartilhada e incentivo de amigo ajudam a voltar no dia seguinte.',
  },
  {
    q: 'Já uso o Ritmo. Perco alguma coisa?',
    a: 'Não. Na primeira vez que você abre o aplicativo novo, os seus hábitos, as tarefas pendentes e os lançamentos recentes de finanças são trazidos para ele. A sua assinatura, as indicações e as comissões continuam iguais.',
  },
  {
    q: 'Dá mesmo para ganhar dinheiro indicando? Quanto?',
    a: `Dá, se pessoas reais assinarem pelo seu link. Para cada pagamento confirmado, quem indicou diretamente recebe ${COMMISSION_DIRECT_PERCENT}% (${NIVEL1} no plano de ${PRECO}), todo mês em que a pessoa continuar pagando, e a rede até o ${MAX_COMMISSION_LEVELS}º nível divide mais ${COMMISSION_NETWORK_PERCENT}%. O saque é por Pix a partir de ${brl(MIN_PAYOUT_CENTS)}. Não existe ganho garantido: se ninguém assinar pelo seu link, você não recebe nada.`,
  },
  {
    q: 'Quem vê o que eu faço?',
    a: 'Só o que você escolher compartilhar: uma vitória, um tópico numa comunidade, um anúncio. Hábitos, tarefas, metas e finanças são privados. Dá para bloquear pessoas e denunciar conteúdo, e a equipe modera o que for denunciado.',
  },
  {
    q: 'Tem aplicativo para celular?',
    a: 'Tem. O Seu Ritmo se instala pelo navegador, sem loja: no Android, toque em “Instalar app”; no iPhone, use Compartilhar → Adicionar à Tela de Início. Fica com ícone, abre em tela cheia e pode mandar avisos.',
  },
  {
    q: 'E os meus dados?',
    a: 'Você baixa tudo o que é seu em um arquivo ou pede a exclusão da conta quando quiser. O microfone do assistente de voz só liga quando você toca nele.',
  },
  {
    q: 'O Seu Ritmo me garante resultado?',
    a: 'Não, e desconfie de quem garante. Ele é uma ferramenta: mostra o que você fez, o que falta e para onde o seu tempo e o seu dinheiro estão indo. O resultado depende de você abrir e agir.',
  },
];

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

/** Página de vendas do Seu Ritmo (usada em /vendas). */
export function SalesPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    // Guarda o código de indicação (?ref=) para atribuir a venda ao afiliado no cadastro.
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      try {
        localStorage.setItem('ritmo_referral', ref);
      } catch {
        /* ignora */
      }
    }
    fetch('/api/auth')
      .then((r) => r.json())
      .then((d) => setLoggedIn(Boolean(d?.user)))
      .catch(() => {});
  }, []);

  const cta = loggedIn ? '/app' : '/login?modo=cadastro';
  const ctaLabel = loggedIn ? 'Abrir o meu Ritmo' : 'Criar minha conta grátis';
  const btn =
    'inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00dc82] px-7 py-4 text-base font-extrabold text-[#02140c] shadow-xl shadow-[#00dc82]/25 transition-transform hover:scale-[1.02] hover:bg-[#2fe08c] sm:text-lg';

  return (
    <div className="sr-vendas min-h-screen overflow-x-hidden bg-[#050a0e] pb-24 text-[#eef6f1] md:pb-0">
      <style>{css}</style>

      {/* Topo */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#050a0e]/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <a href="/vendas" className="flex items-center gap-2" aria-label="Seu Ritmo">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00dc82] to-[#00a866] text-[#02140c]">
              <Flame size={20} strokeWidth={2.4} aria-hidden />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              <span className="text-[#00dc82]">Ritm</span>
              <span className="text-[#ffc21c]">o</span>
            </span>
          </a>
          <a href={loggedIn ? '/app' : '/login'} className="rounded-xl border border-white/15 px-4 py-2 text-sm font-bold text-[#eef6f1] hover:border-[#00dc82]/60">
            {loggedIn ? 'Abrir o app' : 'Entrar'}
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="sr-brilho relative px-5 pb-16 pt-12 sm:pt-20">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-12 md:flex-row">
          <div className="flex-1 text-center md:text-left">
            <Selo>
              <Sparkles size={14} aria-hidden /> Aplicativo novo
            </Selo>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl">
              Seu dia em ordem.
              <br />
              <span className="text-[#00dc82]">Sua turma junto.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-[#9fb3aa] md:mx-0">
              Hábitos, tarefas, metas e dinheiro numa tela simples, com amigos e comunidades para você não desistir no terceiro
              dia.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
              <a href={cta} className={btn}>
                {ctaLabel} <ArrowRight size={20} aria-hidden />
              </a>
              <a href="#planos" className="px-4 py-3 text-sm font-bold text-[#9fb3aa] underline-offset-4 hover:text-[#eef6f1] hover:underline">
                Ver o que é grátis
              </a>
            </div>
            <p className="mt-4 text-sm text-[#7f948b]">Simples grátis para sempre · 7 dias de Completo liberado · sem cartão</p>
          </div>
          <Celular src="/vendas/app/hoje-completo.webp" alt="Tela Hoje do Seu Ritmo com a chama, o ranking, a planta e os hábitos do dia" />
        </div>
      </section>

      {/* Como funciona */}
      <section className="border-y border-white/5 bg-[#0a1511] px-5 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-extrabold sm:text-3xl">Como funciona</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {PASSOS.map((p) => (
              <div key={p.n} className="rounded-2xl border border-white/10 bg-[#050a0e] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00dc82]/15 font-extrabold text-[#00dc82]">{p.n}</span>
                <h3 className="mt-3 text-lg font-extrabold">{p.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#9fb3aa]">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Bloco
        cor="#00dc82"
        icone={Flame}
        rotulo="Hoje"
        titulo="Abriu, já sabe o que fazer"
        texto="A primeira tela mostra só o dia de hoje: a sua chama, os hábitos combinados e as tarefas que vencem. Um toque marca, e a chama continua acesa."
        itens={[
          'Chama com os dias seguidos, sem culpa por um dia ruim',
          'Hábitos com o combinado da semana, não perfeição diária',
          'Tarefas por prazo, com matriz de urgente × importante',
          'Uma planta que cresce com os seus pontos',
        ]}
        foto="/vendas/app/hoje-simples.webp"
        fotoAlt="Tela Hoje no Modo Simples com hábitos e tarefas do dia"
      />

      <Bloco
        invertido
        cor="#4fb3ff"
        icone={Wrench}
        rotulo="Ferramentas"
        titulo="Tudo o que organiza a sua vida, num lugar"
        texto="Cada ferramenta abre com uma explicação curta e um botão para começar. Lista simples, pouca informação por tela, nada para decorar."
        itens={[
          'Hábitos, Tarefas, Metas e Finanças desde o grátis',
          'Metas com plano de passos e prazo',
          'Quadros, Foco do dia, Foco rápido, Atividades e Revisão do dia no Completo',
          'Assistente pessoal e de voz: fale e ele acha ou cria o que você precisa',
        ]}
        foto="/vendas/app/ferramentas.webp"
        fotoAlt="Lista de ferramentas do Seu Ritmo: assistente, finanças, tarefas, metas, hábitos e mais"
      />

      <Bloco
        cor="#ffc21c"
        icone={Coins}
        rotulo="Finanças"
        titulo="Seu dinheiro sem planilha"
        texto="Lance o gasto em segundos e veja o mês: quanto entrou, quanto saiu e para onde foi. Metas de gasto por categoria e as contas que se repetem, com aviso na véspera."
        itens={[
          'Resumo do mês em cima, gráfico por categoria logo abaixo',
          'Recorrentes que se lançam sozinhos',
          'Nunca aparece no seu perfil público',
        ]}
        foto="/vendas/app/financas.webp"
        fotoAlt="Tela de Finanças do Seu Ritmo"
      />

      <Bloco
        invertido
        cor="#ff7aa8"
        icone={Users}
        rotulo="Juntos"
        titulo="Constância fica mais fácil acompanhado"
        texto="Conecte-se com amigos, compartilhe o que conseguiu hoje e receba incentivo de volta. No Completo, a turma ainda disputa desafios, ranking e jogos."
        itens={[
          'Vitórias com elogios e incentivos',
          'Desafios com placar de verdade entre amigos',
          'Jogos rápidos: quiz e Verdadeiro ou Mito',
          'Mensagens privadas, bloqueio e denúncia',
        ]}
        foto="/vendas/app/juntos.webp"
        fotoAlt="Tela Juntos com vitórias, desafios e jogos"
      />

      <Bloco
        cor="#2fe08c"
        icone={Store}
        rotulo="Praça"
        titulo="Comunidades e um Marketplace"
        texto="Na Praça você encontra gente com o mesmo interesse: entra numa comunidade, abre tópicos, comenta e vota em enquetes. No Completo, anuncia e encontra serviços no Marketplace."
        itens={['Comunidades por interesse, grátis', 'Tópicos, comentários e enquetes', 'Marketplace para anunciar e comprar, no Completo']}
        foto="/vendas/app/praca.webp"
        fotoAlt="Tela Praça com Comunidades e Marketplace"
      />

      {/* Extras */}
      <section className="px-5 pb-6">
        <div className="mx-auto grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: Mic, t: 'Assistente de voz', d: 'Fale o que quer fazer e ele leva até lá.' },
            { i: Search, t: 'Busca rápida', d: 'Ache tarefa, hábito, meta, comunidade ou pessoa.' },
            { i: Bell, t: 'Avisos', d: 'Mensagem nova e pedido de amizade chegam na hora.' },
            { i: ShieldCheck, t: 'Seus dados', d: 'Exporte ou exclua quando quiser.' },
          ].map(({ i: I, t, d }) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-[#0a1511] p-4">
              <I size={20} className="text-[#00dc82]" aria-hidden />
              <h3 className="mt-2 font-extrabold">{t}</h3>
              <p className="mt-1 text-sm text-[#9fb3aa]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Planos */}
      <section id="planos" className="scroll-mt-20 px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold sm:text-4xl">Comece grátis. Suba quando quiser.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-[#9fb3aa]">
            Trocar de modo nunca apaga nada. O que é pago aparece com cadeado no Simples, para você ver antes de decidir.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-[#00dc82]/30 bg-[#0a1511] p-6 sm:p-8">
              <Selo>Simples</Selo>
              <p className="mt-4 text-4xl font-extrabold">Grátis</p>
              <p className="text-sm text-[#7f948b]">para sempre</p>
              <ul className="mt-6 space-y-3">
                {SIMPLES.map((t) => (
                  <Item key={t}>{t}</Item>
                ))}
              </ul>
              <a href={cta} className="mt-8 flex w-full items-center justify-center rounded-2xl border border-[#00dc82]/60 px-5 py-3.5 font-extrabold text-[#00dc82] hover:bg-[#00dc82]/10">
                {loggedIn ? 'Abrir o meu Ritmo' : 'Começar grátis'}
              </a>
            </div>
            <div className="relative rounded-3xl border border-[#ffc21c]/50 bg-gradient-to-b from-[#1a1606] to-[#0a1511] p-6 shadow-2xl shadow-[#ffc21c]/10 sm:p-8">
              <span className="absolute -top-3 right-6 rounded-full bg-[#ffc21c] px-3 py-1 text-xs font-extrabold text-[#2b1f02]">7 dias grátis</span>
              <Selo cor="ouro">Completo</Selo>
              <p className="mt-4 text-4xl font-extrabold">
                {PRECO}
                <span className="text-base font-bold text-[#9fb3aa]"> / 30 dias</span>
              </p>
              <p className="text-sm text-[#7f948b]">Pix ou cartão · sem renovação automática</p>
              <ul className="mt-6 space-y-3">
                {COMPLETO.map((t) => (
                  <Item key={t}>{t}</Item>
                ))}
              </ul>
              <a href={loggedIn ? '/checkout' : cta} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#ffc21c] px-5 py-3.5 font-extrabold text-[#2b1f02] hover:brightness-110">
                {loggedIn ? 'Assinar o Completo' : 'Testar 7 dias grátis'} <ArrowRight size={18} aria-hidden />
              </a>
            </div>
          </div>
          <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-white/10 bg-[#0a1511] p-4 text-sm text-[#9fb3aa]">
            <Gift size={20} className="mt-0.5 shrink-0 text-[#ffc21c]" aria-hidden />
            <p>
              <strong className="text-[#eef6f1]">No grátis também tem surpresa:</strong> cada vez que a sua planta sobe de estágio, você abre um baú e escolhe uma
              área para liberar de graça, como Foco do dia, Atividades, Revisão do dia ou Sua Vida em Semanas.
            </p>
          </div>
        </div>
      </section>

      {/* Afiliados */}
      <section className="border-y border-white/5 bg-[#0a1511] px-5 py-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-10 md:flex-row md:items-center">
          <div className="flex-1">
            <p className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#ffc21c]">
              <Trophy size={18} aria-hidden /> Afiliados
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">Indique e receba todo mês</h2>
            <p className="mt-4 text-[#9fb3aa]">
              No Completo você ganha um link só seu. Quando alguém assina por ele, você recebe {COMMISSION_DIRECT_PERCENT}% de cada pagamento, enquanto a pessoa
              continuar pagando. A sua rede até o {MAX_COMMISSION_LEVELS}º nível rende mais {COMMISSION_NETWORK_PERCENT}%. Saque por Pix a partir de{' '}
              {brl(MIN_PAYOUT_CENTS)}.
            </p>
            <p className="mt-3 text-xs text-[#7f948b]">Sem ganho garantido: só há comissão quando alguém assina pelo seu link e o pagamento é confirmado.</p>
          </div>
          <div className="w-full max-w-sm self-center rounded-3xl border border-[#ffc21c]/30 bg-[#050a0e] p-6">
            <p className="text-sm font-bold text-[#9fb3aa]">Por assinatura de {PRECO}</p>
            <ul className="mt-4 divide-y divide-white/5">
              {COMMISSION_LEVEL_PERCENTS.map((p, i) => (
                <li key={i} className="flex items-center justify-between py-2.5">
                  <span className="text-[15px]">{i === 0 ? 'Quem você indicou' : `${i + 1}º nível da rede`}</span>
                  <span className="font-extrabold text-[#ffc21c]">
                    {p}% · {brl(commissionCentsFor(PLAN_PRICE_CENTS, p))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-extrabold">Perguntas frequentes</h2>
          <div className="mt-8 space-y-2.5">
            {FAQ.map((f, i) => {
              const aberto = openFaq === i;
              return (
                <div key={f.q} className="rounded-2xl border border-white/10 bg-[#0a1511]">
                  <button
                    type="button"
                    aria-expanded={aberto}
                    onClick={() => setOpenFaq(aberto ? null : i)}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-bold"
                  >
                    <span>{f.q}</span>
                    <ChevronDown size={20} className={`shrink-0 text-[#00dc82] transition-transform ${aberto ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  {aberto && <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#9fb3aa]">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fechamento */}
      <section className="sr-brilho px-5 pb-20 pt-6 text-center">
        <div className="mx-auto max-w-2xl">
          <div className="mx-auto flex w-fit items-center gap-2 text-[#9fb3aa]">
            <Target size={18} className="text-[#00dc82]" aria-hidden />
            <MessageCircle size={18} className="text-[#ff7aa8]" aria-hidden />
            <Lock size={18} className="text-[#ffc21c]" aria-hidden />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">Hoje é um bom dia para começar.</h2>
          <p className="mt-3 text-[#9fb3aa]">Leva um minuto para criar a conta. O Simples é seu, de graça.</p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <a href={cta} className={btn}>
              {ctaLabel} <ArrowRight size={20} aria-hidden />
            </a>
            <InstallPwaButton
              label="Instalar o app no celular"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-[#c9d6d0] hover:border-[#00dc82]/60"
            />
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-5 py-8 text-center text-sm text-[#7f948b]">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <a href="/termos" className="hover:text-[#eef6f1]">
            Termos de uso
          </a>
          <a href="/privacidade" className="hover:text-[#eef6f1]">
            Privacidade
          </a>
          <a href="/tutorial" className="hover:text-[#eef6f1]">
            <Download size={14} className="mr-1 inline" aria-hidden />
            Como instalar
          </a>
        </div>
        <p className="mt-4">© {new Date().getFullYear()} Seu Ritmo</p>
      </footer>

      {/* Barra fixa no celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#050a0e]/95 p-3 backdrop-blur md:hidden">
        <a href={cta} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00dc82] py-3.5 font-extrabold text-[#02140c]">
          {ctaLabel} <ArrowRight size={18} aria-hidden />
        </a>
      </div>
    </div>
  );
}

const css = `
.sr-vendas { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
.sr-brilho { background: radial-gradient(60% 50% at 50% 0%, rgba(0,220,130,0.14), transparent 70%); }
.sr-celular::before { content: ""; position: absolute; inset: 12% -12% -4%; z-index: -1; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(0,220,130,0.22), transparent); filter: blur(10px); }
`;
