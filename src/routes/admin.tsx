import { createFileRoute } from '@tanstack/react-router';
import appCss from '../styles.css?url';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame, Users, CreditCard, Ticket, Wallet, LayoutDashboard, Search, X, AlertCircle, CheckCircle2,
  ShieldCheck, Download, History, Network, UserCog, Gift, Power, RotateCcw, Pencil, Flag,
  Copy, Paperclip, FileText, Mail, BarChart3, Bug, BellRing, Sparkles, Hourglass, Coins,
  Plus,
} from 'lucide-react';
import { NumbersTab, ErrorsTab } from '../components/admin/AdminNumbers.js';
import { NotifyTab } from '../components/admin/AdminNotify.js';
import { WaitlistTab } from '../components/admin/AdminWaitlist.js';
import { CreditsTab } from '../components/admin/AdminCredits.js';
import { UserDetailModal, SurveySummaryModal } from '../components/admin/AdminSurvey.js';
import { uploadFile } from '../lib/upload.js';
import { MASTER_ONLY, PERMISSIONS, PERMISSION_TEMPLATES } from '../lib/admin-permissions.js';
import { payoutCycle, payoutDatesText, shortDateBR } from '../lib/payout-schedule.js';

export const Route = createFileRoute('/admin')({
  head: () => ({ links: [{ rel: 'stylesheet', href: appCss }] }),
  component: AdminPage,
});

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const brl = (cents: number) => ((cents || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dateBR = (v?: string | null) => (v ? new Date(v).toLocaleDateString('pt-BR') : '—');
const dateTimeBR = (v?: string | null) => (v ? new Date(v).toLocaleString('pt-BR') : '—');
const dayBR = (v: string) => v.slice(8, 10) + '/' + v.slice(5, 7);

const STATUS_LABEL: Record<string, string> = {
  trial: 'Em teste',
  active: 'Assinante',
  expired: 'Expirado',
  suspended: 'Desativado',
  canceled: 'Cancelado',
};
const STATUS_TONE: Record<string, string> = {
  trial: 'bg-sky-500/15 text-sky-300',
  active: 'bg-emerald-500/15 text-emerald-300',
  expired: 'bg-amber-500/15 text-amber-300',
  suspended: 'bg-rose-500/15 text-rose-300',
  canceled: 'bg-slate-500/20 text-slate-300',
};
const PERM_LABEL: Record<string, string> = Object.fromEntries(PERMISSIONS.map((p) => [p.key, p.label]));

type Act = (body: Record<string, unknown>) => Promise<boolean>;
type Tab = 'geral' | 'seuritmo' | 'numeros' | 'erros' | 'notificacoes' | 'usuarios' | 'vagas' | 'creditos' | 'admins' | 'vendas' | 'cupons' | 'afiliados' | 'saques' | 'moderacao' | 'planilhas' | 'auditoria';

const inputCls = 'bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:border-emerald-500';
const btnPrimary = 'px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm disabled:opacity-50';
const btnGhost = 'px-4 py-2 rounded-lg border border-[#30363d] text-sm text-slate-300 hover:bg-[#21262d]';
const th = 'px-4 py-3 text-left font-semibold';
const td = 'px-4 py-3';

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState<Tab>('geral');

  const load = useCallback(async () => {
    const res = await fetch('/api/admin');
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || 'Não foi possível carregar o painel.');
      return;
    }
    setData(json);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act: Act = async (body) => {
    setNotice('');
    setError('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || 'Ação não concluída.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    setNotice(json.message || 'Feito.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    await load();
    return true;
  };

  const perms: string[] = data?.permissions || [];
  const can = (p: string) => perms.includes(p);

  const tabs = useMemo(() => {
    const all: { id: Tab; label: string; icon: any; show: boolean }[] = [
      { id: 'geral', label: 'Visão geral', icon: LayoutDashboard, show: can('overview') || can('finance') },
      { id: 'seuritmo', label: 'Seu Ritmo', icon: Sparkles, show: can('overview') || can('moderation') },
      { id: 'numeros', label: 'Números', icon: BarChart3, show: can('overview') },
      { id: 'erros', label: 'Erros', icon: Bug, show: can('errors') },
      { id: 'notificacoes', label: 'Notificações', icon: BellRing, show: can('notifications') },
      { id: 'usuarios', label: 'Usuários', icon: Users, show: can('users_view') || can('users_manage') },
      { id: 'vagas', label: 'Vagas e espera', icon: Hourglass, show: can('users_view') || can('users_manage') },
      { id: 'creditos', label: 'Créditos', icon: Coins, show: Boolean(data?.adminUser?.isMaster) },
      { id: 'admins', label: 'Administradores', icon: ShieldCheck, show: can('admins_manage') || can('admins_create') },
      { id: 'vendas', label: 'Vendas', icon: CreditCard, show: can('finance') },
      { id: 'cupons', label: 'Cupons', icon: Ticket, show: can('coupons') },
      { id: 'afiliados', label: 'Afiliados', icon: Network, show: can('affiliates') },
      { id: 'saques', label: 'Saques', icon: Wallet, show: can('withdrawals') },
      { id: 'moderacao', label: 'Moderação', icon: Flag, show: can('moderation') },
      { id: 'planilhas', label: 'Planilhas', icon: Download, show: can('exports') },
      { id: 'auditoria', label: 'Auditoria', icon: History, show: can('audit') },
    ];
    return all.filter((t) => t.show);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    if (tabs.length && !tabs.some((t) => t.id === tab)) setTab(tabs[0].id);
  }, [tabs, tab]);

  if (error && !data) {
    return (
      <div className="min-h-screen bg-[#0d1117] text-[#f0f6fc] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <p className="mb-4">{error}</p>
          <a href="/app" className="text-emerald-400 underline">Voltar ao painel</a>
        </div>
      </div>
    );
  }
  if (!data) {
    return <div className="min-h-screen bg-[#0d1117] text-slate-400 flex items-center justify-center">Carregando painel...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#f0f6fc]">
      <header className="border-b border-[#30363d] bg-[#161b22]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold">
            <Flame className="w-5 h-5 text-emerald-400" /> Ritmo · Administração
            {data.adminUser?.isMaster && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">Master</span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline text-slate-400">{data.adminUser?.email}</span>
            <a href="/app" className="text-slate-300 hover:text-white">Voltar ao app</a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <nav className="flex gap-1 overflow-x-auto border-b border-[#30363d] mb-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 ${
                tab === t.id ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>

        {error && (
          <div role="alert" className="mb-4 flex items-center gap-2 text-sm text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            <button className="ml-auto" onClick={() => setError('')}><X className="w-4 h-4" /></button>
          </div>
        )}
        {notice && (
          <div className="mb-4 flex items-center gap-2 text-sm text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {notice}
            <button className="ml-auto" onClick={() => setNotice('')}><X className="w-4 h-4" /></button>
          </div>
        )}

        {tab === 'geral' && <Overview data={data} />}
        {tab === 'seuritmo' && <SeuRitmoTab data={data.seuRitmo} act={act} canModerate={can('moderation')} />}
        {tab === 'numeros' && <NumbersTab />}
        {tab === 'erros' && <ErrorsTab />}
        {tab === 'notificacoes' && <NotifyTab />}
        {tab === 'usuarios' && <UsersTab users={data.users || []} act={act} canManage={can('users_manage')} isMaster={Boolean(data.adminUser?.isMaster)} me={data.adminUser?.id} />}
        {tab === 'vagas' && <WaitlistTab canManage={can('users_manage')} />}
        {tab === 'creditos' && data.adminUser?.isMaster && <CreditsTab />}
        {tab === 'admins' && <AdminsTab officialIds={data.officialIds || []} admins={data.admins || []} invites={data.adminInvites || []} act={act} me={data.adminUser?.id} isMaster={Boolean(data.adminUser?.isMaster)} myPerms={perms} />}
        {tab === 'vendas' && <SalesTab finance={data.finance} teamsFinance={data.teamsFinance} payments={data.payments || []} act={act} canRefund={can('refunds')} />}
        {tab === 'cupons' && <CouponsTab coupons={data.coupons || []} act={act} />}
        {tab === 'afiliados' && <AffiliatesTab affiliates={data.affiliates || []} />}
        {tab === 'saques' && <WithdrawalsTab withdrawals={data.withdrawals || []} act={act} onError={setError} />}
        {tab === 'moderacao' && <ModerationTab data={data.moderation} act={act} />}
        {tab === 'planilhas' && <ExportsTab can={can} />}
        {tab === 'auditoria' && <AuditTab audit={data.audit || []} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Componentes comuns                                                  */
/* ------------------------------------------------------------------ */

function Card({ label, value, hint, tone = '' }: { label: string; value: string | number; hint?: string; tone?: string }) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`text-2xl font-extrabold mt-1 ${tone}`}>{value}</p>
      {hint && <p className="text-[11px] text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

function BarChart({ title, data, color, format }: { title: string; data: { label: string; value: number }[]; color: string; format: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="text-sm font-bold">{title}</h3>
        <span className="text-xs text-slate-400">Total: {format(total)}</span>
      </div>
      <div className="flex items-end gap-[3px] h-32" role="img" aria-label={title}>
        {data.map((d) => (
          <div key={d.label} className="flex-1 group relative flex items-end h-full">
            <div className={`w-full rounded-t ${color}`} style={{ height: `${Math.max(2, (d.value / max) * 100)}%`, opacity: d.value ? 1 : 0.25 }} />
            <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-1.5 py-0.5 text-[10px] opacity-0 group-hover:opacity-100">
              {dayBR(d.label)}: {format(d.value)}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-slate-500 mt-1">
        <span>{data[0] ? dayBR(data[0].label) : ''}</span>
        <span>últimos 30 dias</span>
        <span>{data.length ? dayBR(data[data.length - 1].label) : ''}</span>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-md p-5 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Fechar"><X className="w-4 h-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-[#30363d] rounded-2xl">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}
const Thead = ({ cols }: { cols: string[] }) => (
  <thead className="bg-[#161b22] text-slate-400">
    <tr>{cols.map((c) => <th key={c} className={th}>{c}</th>)}</tr>
  </thead>
);
const Empty = ({ cols, text }: { cols: number; text: string }) => (
  <tr><td colSpan={cols} className="px-4 py-8 text-center text-slate-500">{text}</td></tr>
);

/* ------------------------------------------------------------------ */
/* Visão geral                                                         */
/* ------------------------------------------------------------------ */

function Overview({ data }: { data: any }) {
  const m = data.metrics;
  const f = data.finance;
  return (
    <div className="space-y-6">
      {m && (
        <>
          <section>
            <h2 className="text-sm font-bold text-slate-300 mb-3">Pessoas</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card label="Cadastros" value={m.totalUsers} hint={`${m.newUsers7d} nos últimos 7 dias · ${m.newUsers30d} em 30 dias`} />
              <Card label="Assinantes pagos" value={m.paidSubscribers} tone="text-emerald-300" />
              <Card label="Em período de teste" value={m.trialUsers} tone="text-sky-300" />
              <Card label="Expirados" value={m.expiredUsers} hint="Teste ou pagamento vencido · seguem no Simples grátis" tone="text-amber-300" />
              <Card label="Conversão em pagantes" value={`${m.conversionPercent}%`} hint={`${m.payersEver} pessoa(s) com pagamento real ÷ cadastros`} />
              <Card label="Usaram o app em 7 dias" value={m.activeLast7d} hint={m.totalUsers ? `${Math.round((m.activeLast7d / m.totalUsers) * 100)}% dos cadastros` : ''} />
              <Card label="Desativados" value={m.suspendedUsers} tone="text-rose-300" />
              <Card label="Administradores" value={m.adminsCount} />
            </div>
          </section>
          {data.signupsByDay && (
            <BarChart title="Cadastros por dia" color="bg-emerald-500" format={(n) => String(n)} data={data.signupsByDay.map((d: any) => ({ label: d.date, value: d.count }))} />
          )}
        </>
      )}

      {f && (
        <>
          <section>
            <h2 className="text-sm font-bold text-slate-300 mb-3">Dinheiro</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card label="Receita total (pagamentos reais)" value={brl(f.revenueTotalCents)} hint={`${f.paidCount} pagamento(s)`} tone="text-emerald-300" />
              <Card label="Últimos 30 dias" value={brl(f.revenue30dCents)} />
              <Card label="MRR estimado" value={brl(f.mrrCents)} hint="Assinantes ativos × R$ 39,90" />
              <Card label="Ticket médio" value={brl(f.averageTicketCents)} />
              <Card label="Comissões geradas" value={brl(f.commissionsGeneratedCents)} hint="Aprovadas ou pagas" />
              <Card label="Receita − comissões" value={brl(f.netAfterCommissionsCents)} hint="Antes de taxas, impostos e custos" />
              <Card label="Reembolsado" value={brl(f.refundedCents)} tone="text-rose-300" />
              <Card label="Descontos concedidos" value={brl(f.discountGivenCents)} hint="Cupons usados em pagamentos reais" />
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Só entram aqui pagamentos reais (Mercado Pago). Vendas de teste/simuladas somam {brl(f.simulatedPaidCents)} ({f.simulatedPaidCount}) e ficam de fora.
              Comissões a pagar: {brl(f.pendingCommissionsCents)} · já pagas: {brl(f.totalCommissionsPaidCents)}.
            </p>
          </section>
          <BarChart title="Receita por dia" color="bg-amber-400" format={brl} data={f.revenueByDay.map((d: any) => ({ label: d.date, value: d.cents }))} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Usuários                                                            */
/* ------------------------------------------------------------------ */

function StatusBadge({ u }: { u: any }) {
  const key = u.subscriptionStatus === 'suspended' ? 'suspended' : u.access?.effectiveStatus || u.subscriptionStatus;
  if (u.access?.lifetime && key !== 'suspended') {
    return <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300">Fundador · vitalício</span>;
  }
  return <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_TONE[key] || 'bg-slate-500/20 text-slate-300'}`}>{STATUS_LABEL[key] || key}</span>;
}

function UsersTab({ users, act, canManage, isMaster, me }: { users: any[]; act: Act; canManage: boolean; isMaster: boolean; me: number }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('todos');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<any>(null);
  const [granting, setGranting] = useState<any>(null);
  const [viewing, setViewing] = useState<any>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const SIZE = 50;

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const text = `${u.name} ${u.email}`.toLowerCase();
        const key = u.subscriptionStatus === 'suspended' ? 'suspended' : u.access?.effectiveStatus || u.subscriptionStatus;
        const okStatus = status === 'todos' || key === status || (status === 'admin' && u.role === 'admin');
        return (!q || text.includes(q.toLowerCase())) && okStatus;
      }),
    [users, q, status]
  );
  useEffect(() => setPage(0), [q, status]);
  const pages = Math.max(1, Math.ceil(filtered.length / SIZE));
  const shown = filtered.slice(page * SIZE, page * SIZE + SIZE);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome ou e-mail" className="bg-[#0d1117] border border-[#30363d] rounded-lg pl-9 pr-3 py-2 text-sm w-64" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm">
          <option value="todos">Todos</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          <option value="admin">Administradores</option>
        </select>
        <span className="text-xs text-slate-500 self-center">{filtered.length} usuário(s)</span>
        {canManage && <button className={`${btnPrimary} ml-auto inline-flex items-center gap-1.5`} onClick={() => setCreating(true)}><Plus className="w-4 h-4" /> Criar usuário</button>}
        <button className={`${btnGhost} ${canManage ? '' : 'ml-auto'} inline-flex items-center gap-1.5`} onClick={() => setSummaryOpen(true)}><Sparkles className="w-4 h-4 text-emerald-400" /> Perfil do público</button>
      </div>
      <p className="text-[11px] text-slate-500 -mt-2 mb-3">Toque no nome de um usuário para ver a ficha completa, com gostos, renda e interesses da pesquisa.</p>

      <Table>
        <Thead cols={['Usuário', 'Situação', 'Acesso', 'Indicado por', 'Cadastro', 'Uso', ...(canManage ? ['Ações'] : [])]} />
        <tbody>
          {shown.length === 0 && <Empty cols={7} text="Nenhum usuário encontrado." />}
          {shown.map((u) => {
            const locked = u.role === 'admin' && !isMaster; // só o master mexe em administradores
            const suspended = u.subscriptionStatus === 'suspended';
            return (
              <tr key={u.id} className="border-t border-[#30363d]">
                <td className={td}>
                  <button type="button" onClick={() => setViewing(u)} className="font-semibold text-left hover:text-emerald-300 hover:underline">
                    {u.name} {u.isMaster ? <span className="text-[10px] text-amber-300">MASTER</span> : u.role === 'admin' ? <span className="text-[10px] text-amber-300">ADMIN</span> : null}
                    {u.surveyDone && <span className="ml-1 inline-flex items-center gap-0.5 text-[10px] text-emerald-300 align-middle" title="Respondeu a pesquisa de gostos"><Sparkles className="w-3 h-3" />pesquisa</span>}
                  </button>
                  <div className="text-[11px] text-slate-500">{u.email}</div>
                  {u.whatsappPhone && <div className="text-[11px] text-slate-500">WhatsApp {u.whatsappPhone}</div>}
                </td>
                <td className={td}><StatusBadge u={u} /></td>
                <td className={`${td} text-slate-300`}>
                  {u.access?.hasAccess ? (u.role === 'admin' ? 'Livre' : `${u.access.daysLeft} dia(s)`) : 'Sem acesso'}
                  {u.paymentsCount > 0 && <div className="text-[11px] text-slate-500">{u.paymentsCount} pagamento(s)</div>}
                </td>
                <td className={`${td} text-slate-400`}>{u.referredByName || '—'}</td>
                <td className={`${td} text-slate-400`}>{dateBR(u.createdAt)}</td>
                <td className={td}>{u.active7d ? <span className="text-emerald-300 text-xs">Ativo (7d)</span> : <span className="text-slate-500 text-xs">Parado</span>}</td>
                {canManage && (
                  <td className={`${td} whitespace-nowrap space-x-3`}>
                    {locked ? (
                      <span className="text-[11px] text-slate-500">só o master</span>
                    ) : (
                      <>
                        <button className="text-emerald-400 hover:underline inline-flex items-center gap-1" onClick={() => setEditing(u)}><Pencil className="w-3.5 h-3.5" />Editar</button>
                        {isMaster && <button className="text-sky-300 hover:underline inline-flex items-center gap-1" onClick={() => setGranting(u)}><Gift className="w-3.5 h-3.5" />Acesso grátis</button>}
                        {suspended ? (
                          <button className="text-emerald-300 hover:underline inline-flex items-center gap-1" onClick={() => act({ action: 'set_user_active', targetUserId: u.id, active: true })}><RotateCcw className="w-3.5 h-3.5" />Reativar</button>
                        ) : (
                          u.id !== me && !u.isMaster && (
                            <button
                              className="text-rose-400 hover:underline inline-flex items-center gap-1"
                              onClick={() => confirm(`Desativar ${u.name}? A pessoa não conseguirá mais entrar nem usar o app.`) && act({ action: 'set_user_active', targetUserId: u.id, active: false })}
                            ><Power className="w-3.5 h-3.5" />Desativar</button>
                          )
                        )}
                      </>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </Table>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4 text-sm">
          <button className={btnGhost} disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
          <span className="text-slate-400">Página {page + 1} de {pages}</span>
          <button className={btnGhost} disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Próxima</button>
        </div>
      )}

      {editing && <EditUserModal user={editing} act={act} isMaster={isMaster} onClose={() => setEditing(null)} />}
      {creating && <CreateUserModal act={act} onClose={() => setCreating(false)} />}
      {granting && <GrantModal user={granting} act={act} onClose={() => setGranting(null)} />}
      {viewing && <UserDetailModal user={viewing} onClose={() => setViewing(null)} />}
      {summaryOpen && <SurveySummaryModal totalUsers={users.length} onClose={() => setSummaryOpen(false)} />}
    </div>
  );
}

function CreateUserModal({ act, onClose }: { act: Act; onClose: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const ok = await act({ action: 'create_user', name, email, password });
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title="Criar usuário" onClose={onClose}>
      <p className="text-xs text-slate-400 mb-3">A conta nasce com o teste normal de 7 dias. Liberar acesso pago é só do administrador principal.</p>
      <div className="space-y-3">
        <label className="block text-xs text-slate-400">Nome<input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block text-xs text-slate-400">E-mail<input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block text-xs text-slate-400">Senha provisória (mínimo 8 caracteres)<input className={inputCls} type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" /></label>
        <div className="flex justify-end gap-2 pt-2">
          <button className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary} onClick={save} disabled={busy}>Criar</button>
        </div>
      </div>
    </Modal>
  );
}

function EditUserModal({ user, act, isMaster, onClose }: { user: any; act: Act; isMaster: boolean; onClose: () => void }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [extend, setExtend] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    const ok = await act({
      action: 'update_user',
      targetUserId: user.id,
      name,
      email: isMaster ? email : undefined,
      extendTrialDays: isMaster ? extend || undefined : undefined,
      manualPassword: password || undefined,
    });
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title="Editar usuário" onClose={onClose}>
      <div className="space-y-3">
        <label className="block text-xs text-slate-400">Nome<input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></label>
        {isMaster ? (
          <>
            <label className="block text-xs text-slate-400">E-mail<input className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label className="block text-xs text-slate-400">Dar mais dias de teste (1 a 365)<input className={inputCls} type="number" min={1} max={365} value={extend} onChange={(e) => setExtend(e.target.value)} placeholder="Ex.: 7" /></label>
          </>
        ) : (
          <p className="text-[11px] text-slate-500">Trocar o e-mail da conta e dar dias de teste é só do administrador principal.</p>
        )}
        <label className="block text-xs text-slate-400">Nova senha (deixe em branco para não mudar)<input className={inputCls} type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete="off" /></label>
        <div className="flex justify-end gap-2 pt-2">
          <button className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary} onClick={save} disabled={busy}>Salvar</button>
        </div>
      </div>
    </Modal>
  );
}

function GrantModal({ user, act, onClose }: { user: any; act: Act; onClose: () => void }) {
  const [days, setDays] = useState('30');
  const [busy, setBusy] = useState(false);
  const presets: [string, string][] = [['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['365', '1 ano'], ['3650', 'Vitalício (10 anos)']];
  const go = async () => {
    setBusy(true);
    const ok = await act({ action: 'grant_access', targetUserId: user.id, days: Number(days) });
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title={`Acesso grátis para ${user.name}`} onClose={onClose}>
      <p className="text-xs text-slate-400 mb-3">O prazo é somado ao que a pessoa já tem pago e ela passa a constar como assinante, sem cobrança.</p>
      <div className="flex flex-wrap gap-2 mb-3">
        {presets.map(([v, l]) => (
          <button key={v} onClick={() => setDays(v)} className={`px-3 py-1.5 rounded-lg text-xs border ${days === v ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold' : 'border-[#30363d] text-slate-300'}`}>{l}</button>
        ))}
      </div>
      <label className="block text-xs text-slate-400">Ou informe os dias (1 a 3650)<input className={inputCls} type="number" min={1} max={3650} value={days} onChange={(e) => setDays(e.target.value)} /></label>
      <div className="flex justify-end gap-2 pt-4">
        <button className={btnGhost} onClick={onClose}>Cancelar</button>
        <button className={btnPrimary} onClick={go} disabled={busy}>Conceder</button>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Administradores (somente master)                                    */
/* ------------------------------------------------------------------ */

function PermissionPicker({ value, onChange, allowed }: { value: string[]; onChange: (v: string[]) => void; allowed?: string[] }) {
  const toggle = (k: string) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  // enviar notificações é só do master: não aparece para marcar em outro administrador
  const assignable = PERMISSIONS.filter((p) => !MASTER_ONLY.includes(p.key));
  const options = allowed ? assignable.filter((p) => allowed.includes(p.key)) : assignable;
  const limit = (list: string[]) => (allowed ? list.filter((k) => allowed.includes(k)) : list);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {PERMISSION_TEMPLATES.map((t) => (
          <button key={t.id} type="button" onClick={() => onChange(limit([...t.permissions]))} className="px-3 py-1 rounded-lg text-xs border border-[#30363d] text-slate-300 hover:bg-[#21262d]">
            Modelo: {t.label}
          </button>
        ))}
        <button type="button" onClick={() => onChange([])} className="px-3 py-1 rounded-lg text-xs border border-[#30363d] text-slate-500 hover:bg-[#21262d]">Limpar</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        {options.map((p) => (
          <label key={p.key} className={`flex gap-3 rounded-xl border p-3 cursor-pointer ${value.includes(p.key) ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-[#30363d]'}`}>
            <input type="checkbox" checked={value.includes(p.key)} onChange={() => toggle(p.key)} className="mt-1 accent-emerald-500" />
            <span>
              <span className="block text-sm font-semibold">{p.label}</span>
              <span className="block text-[11px] text-slate-400">{p.description}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="text-[11px] text-slate-500 mt-2">{allowed ? 'Você só pode dar as permissões que você mesmo tem.' : 'Alterar ou remover administradores é exclusivo do master e não pode ser concedido.'}</p>
    </div>
  );
}

function AdminsTab({ admins, invites, act, me, isMaster, myPerms, officialIds }: { admins: any[]; invites: any[]; act: Act; me: number; isMaster: boolean; myPerms: string[]; officialIds: number[] }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const allowed = isMaster ? undefined : myPerms.filter((p) => p !== 'admins_manage');
  const [perms, setPerms] = useState<string[]>(['overview', 'users_view'].filter((p) => !allowed || allowed.includes(p)));
  const [editing, setEditing] = useState<number | null>(null);
  const [editPerms, setEditPerms] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    const ok = await act({ action: 'create_admin', name: form.name, email: form.email, password: form.password, permissions: perms });
    setBusy(false);
    if (ok) setForm({ name: '', email: '', password: '' });
  };

  return (
    <div className="space-y-8">
      <section className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
        <h2 className="font-bold flex items-center gap-2"><UserCog className="w-4 h-4 text-emerald-400" /> Cadastrar e-mail como administrador</h2>
        <ul className="text-xs text-slate-400 mt-2 mb-4 space-y-1 list-disc pl-4">
          <li>Se o e-mail <strong className="text-slate-200">já tem conta</strong> no Ritmo, ela vira administradora na hora (a senha não muda).</li>
          <li>Se <strong className="text-slate-200">ainda não tem conta</strong>, deixe a senha em branco: o e-mail fica cadastrado e a pessoa entra como administradora assim que criar a conta com ele.</li>
          <li>Ou defina uma senha provisória (mín. 8) para criar a conta agora e enviar a ela por um canal seguro.</li>
        </ul>
        <div className="grid sm:grid-cols-3 gap-3 mb-4">
          <input className={inputCls} placeholder="E-mail *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={inputCls} placeholder="Nome (se for criar a conta agora)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} placeholder="Senha provisória (opcional)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="off" />
        </div>
        <PermissionPicker value={perms} onChange={setPerms} allowed={allowed} />
        <div className="flex justify-end mt-4">
          <button className={btnPrimary} onClick={create} disabled={busy || !form.email}>Cadastrar como administrador</button>
        </div>
      </section>

      {invites.length > 0 && (
        <section>
          <h2 className="font-bold mb-3 flex items-center gap-2"><Mail className="w-4 h-4 text-amber-300" /> E-mails aguardando cadastro ({invites.length})</h2>
          <div className="space-y-2">
            {invites.map((iv) => (
              <div key={iv.email} className="bg-[#161b22] border border-dashed border-amber-500/40 rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{iv.email}</div>
                  <div className="text-[11px] text-slate-500">Cadastrado por {iv.invitedBy} em {dateBR(iv.createdAt)} · vira administrador ao criar a conta</div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {iv.permissions.length === 0 ? <span className="text-[11px] text-slate-500">Sem nenhuma permissão</span> : iv.permissions.map((p: string) => <span key={p} className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300">{PERM_LABEL[p] || p}</span>)}
                  </div>
                </div>
                <button className="text-rose-400 hover:underline text-sm" onClick={() => confirm(`Cancelar o cadastro de ${iv.email} como administrador?`) && act({ action: 'cancel_admin_invite', email: iv.email })}>Cancelar</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-bold mb-3">Administradores ({admins.length})</h2>
        <div className="space-y-3">
          {admins.map((a) => (
            <div key={a.id} className="bg-[#161b22] border border-[#30363d] rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{a.name} {a.isMaster && <span className="text-[10px] text-amber-300 ml-1">MASTER</span>} {a.suspended && <span className="text-[10px] text-rose-300 ml-1">DESATIVADO</span>}</div>
                  <div className="text-xs text-slate-500">{a.email}</div>
                </div>
                {!a.isMaster && isMaster && (
                  <div className="flex flex-wrap gap-3 text-sm">
                    <button className="text-emerald-400 hover:underline" onClick={() => { setEditing(editing === a.id ? null : a.id); setEditPerms(a.permissions.filter((p: string) => p !== 'admins_manage')); }}>Permissões</button>
                    {a.suspended ? (
                      <button className="text-emerald-300 hover:underline" onClick={() => act({ action: 'set_user_active', targetUserId: a.id, active: true })}>Reativar</button>
                    ) : (
                      a.id !== me && <button className="text-amber-300 hover:underline" onClick={() => confirm(`Desativar ${a.name}?`) && act({ action: 'set_user_active', targetUserId: a.id, active: false })}>Desativar</button>
                    )}
                    <button className="text-rose-400 hover:underline" onClick={() => confirm(`Remover o perfil de administrador de ${a.name}? A conta continua existindo como usuário comum.`) && act({ action: 'remove_admin', targetUserId: a.id })}>Remover admin</button>
                  </div>
                )}
              </div>
              <label className={`mt-3 flex items-start gap-3 rounded-xl border p-3 ${officialIds.includes(a.id) ? 'border-sky-500/60 bg-sky-500/5' : 'border-[#30363d]'} ${isMaster ? 'cursor-pointer' : 'opacity-70'}`}>
                <input
                  type="checkbox"
                  className="mt-1 accent-sky-500"
                  checked={officialIds.includes(a.id)}
                  disabled={!isMaster}
                  onChange={(e) => act({ action: 'set_official', targetUserId: a.id, on: e.target.checked })}
                />
                <span>
                  <span className="block text-sm font-semibold">Conta oficial (fundador)</span>
                  <span className="block text-[11px] text-slate-400">Todo mundo segue esta conta (quem já tem conta e quem entrar) e recebe aviso no celular de cada publicação dela no Feed.</span>
                </span>
              </label>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {a.isMaster ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">Todas as permissões + gerenciar administradores</span>
                ) : a.permissions.length === 0 ? (
                  <span className="text-[11px] text-slate-500">Sem nenhuma permissão</span>
                ) : (
                  a.permissions.map((p: string) => <span key={p} className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300">{PERM_LABEL[p] || p}</span>)
                )}
              </div>
              {editing === a.id && (
                <div className="mt-4 border-t border-[#30363d] pt-4">
                  <PermissionPicker value={editPerms} onChange={setEditPerms} />
                  <div className="flex justify-end gap-2 mt-4">
                    <button className={btnGhost} onClick={() => setEditing(null)}>Cancelar</button>
                    <button className={btnPrimary} onClick={async () => (await act({ action: 'set_admin_permissions', targetUserId: a.id, permissions: editPerms })) && setEditing(null)}>Salvar permissões</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vendas e estornos                                                   */
/* ------------------------------------------------------------------ */

const PAY_LABEL: Record<string, string> = { paid: 'Pago', pending: 'Pendente', failed: 'Falhou', refunded: 'Reembolsado' };

function SalesTab({ finance, teamsFinance, payments, act, canRefund }: { finance: any; teamsFinance?: any; payments: any[]; act: Act; canRefund: boolean }) {
  const [status, setStatus] = useState('todos');
  const [real, setReal] = useState(true);
  const [refunding, setRefunding] = useState<any>(null);
  const [revoke, setRevoke] = useState(true);
  const rows = payments.filter((p) => (status === 'todos' || p.status === status) && (!real || !p.isSimulated));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Receita total (reais)" value={brl(finance.revenueTotalCents)} tone="text-emerald-300" />
        <Card label="Últimos 30 dias" value={brl(finance.revenue30dCents)} />
        <Card label="Ticket médio" value={brl(finance.averageTicketCents)} />
        <Card label="Reembolsado" value={brl(finance.refundedCents)} tone="text-rose-300" />
      </div>
      {teamsFinance && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="text-sm font-bold text-amber-300">Ritus (marketplace)</div>
          <div className="mt-2 grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div><div className="text-xs text-slate-400">Vendas</div><div className="font-bold">{teamsFinance.salesCount}</div></div>
            <div><div className="text-xs text-slate-400">Valor vendido</div><div className="font-bold">{brl(teamsFinance.grossCents)}</div></div>
            <div><div className="text-xs text-slate-400">Comissão da plataforma (40%)</div><div className="font-bold text-emerald-300">{brl(teamsFinance.platformFeeCents)}</div></div>
            <div><div className="text-xs text-slate-400">Repassado aos criadores (60%)</div><div className="font-bold">{brl(teamsFinance.ownerCents)}</div></div>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Vendas de Ritus aparecem na lista abaixo como pagamentos comuns; um estorno também reverte o repasse do criador e remove o acesso comprado.</p>
        </div>
      )}
      <div className="flex flex-wrap gap-3 items-center">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm">
          <option value="todos">Todos os status</option>
          {Object.entries(PAY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="text-sm text-slate-300 flex items-center gap-2"><input type="checkbox" checked={real} onChange={(e) => setReal(e.target.checked)} className="accent-emerald-500" /> Esconder vendas de teste (simuladas)</label>
      </div>
      <Table>
        <Thead cols={['Data', 'Cliente', 'Pedido', 'Valor', 'Cupom', 'Status', ...(canRefund ? ['Ações'] : [])]} />
        <tbody>
          {rows.length === 0 && <Empty cols={7} text="Nenhum pagamento encontrado." />}
          {rows.map((p) => (
            <tr key={p.id} className="border-t border-[#30363d]">
              <td className={`${td} text-slate-400`}>{dateTimeBR(p.paidAt || p.createdAt)}</td>
              <td className={td}>{p.userName}<div className="text-[11px] text-slate-500">{p.userEmail}</div></td>
              <td className={`${td} font-mono text-[11px] text-slate-400`}>{p.orderReference}{p.isSimulated && <div className="text-amber-300">simulado</div>}</td>
              <td className={td}>{brl(p.amountCents)}{p.discountCents > 0 && <div className="text-[11px] text-slate-500">desconto {brl(p.discountCents)}</div>}</td>
              <td className={`${td} text-slate-400`}>{p.couponCode || '—'}</td>
              <td className={td}>{PAY_LABEL[p.status] || p.status}</td>
              {canRefund && (
                <td className={td}>
                  {p.status === 'paid' && <button className="text-rose-400 hover:underline" onClick={() => setRefunding(p)}>Estornar</button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>

      {refunding && (
        <Modal title="Estornar pedido" onClose={() => setRefunding(null)}>
          <p className="text-sm text-slate-300">{refunding.userName} · {brl(refunding.amountCents)}</p>
          <p className="text-xs text-slate-400 mt-2">O estorno reverte as comissões deste pedido (níveis 1 a 4) e marca o pagamento como reembolsado.</p>
          <p className="text-xs text-amber-300 mt-2">Isto não devolve o dinheiro ao cliente: faça o reembolso também no painel do Mercado Pago.</p>
          <label className="flex items-center gap-2 text-sm mt-4"><input type="checkbox" checked={revoke} onChange={(e) => setRevoke(e.target.checked)} className="accent-emerald-500" /> Encerrar também o acesso desta pessoa</label>
          <div className="flex justify-end gap-2 pt-4">
            <button className={btnGhost} onClick={() => setRefunding(null)}>Cancelar</button>
            <button className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm" onClick={async () => (await act({ action: 'refund_order', orderReference: refunding.orderReference, revokeAccess: revoke })) && setRefunding(null)}>Confirmar estorno</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cupons                                                              */
/* ------------------------------------------------------------------ */

function CouponsTab({ coupons, act }: { coupons: any[]; act: Act }) {
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<'percent' | 'fixed'>('percent');
  const [amount, setAmount] = useState('');
  const [maxUses, setMaxUses] = useState('100');
  const [expiresAt, setExpiresAt] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    const n = Number(amount.replace(',', '.'));
    const ok = await act({
      action: 'create_coupon',
      code,
      discountPercent: kind === 'percent' ? n : 0,
      discountCents: kind === 'fixed' ? Math.round(n * 100) : 0,
      maxUses,
      expiresAt: expiresAt || undefined,
    });
    setBusy(false);
    if (ok) { setCode(''); setAmount(''); setExpiresAt(''); }
  };

  return (
    <div className="space-y-6">
      <section className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5">
        <h2 className="font-bold mb-3">Novo cupom de desconto</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="text-xs text-slate-400">Código<input className={inputCls} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="BEMVINDO10" /></label>
          <label className="text-xs text-slate-400">Tipo
            <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as any)}>
              <option value="percent">Porcentagem (%)</option>
              <option value="fixed">Valor fixo (R$)</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">{kind === 'percent' ? 'Desconto (1 a 100)' : 'Desconto em R$'}<input className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder={kind === 'percent' ? '20' : '10,00'} /></label>
          <label className="text-xs text-slate-400">Limite de usos<input className={inputCls} type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} /></label>
          <label className="text-xs text-slate-400">Vale até (opcional)<input className={inputCls} type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} /></label>
        </div>
        <div className="flex justify-end mt-4"><button className={btnPrimary} onClick={create} disabled={busy || !code || !amount}>Criar cupom</button></div>
      </section>

      <Table>
        <Thead cols={['Código', 'Desconto', 'Usos', 'Validade', 'Situação', 'Ações']} />
        <tbody>
          {coupons.length === 0 && <Empty cols={6} text="Nenhum cupom criado." />}
          {coupons.map((c) => {
            const off = !c.active || c.isExpired || c.isExhausted;
            return (
              <tr key={c.id} className="border-t border-[#30363d]">
                <td className={`${td} font-mono font-semibold`}>{c.code}</td>
                <td className={td}>{c.discountPercent > 0 ? `${c.discountPercent}%` : brl(c.discountCents)}</td>
                <td className={td}>{c.usedCount || 0} / {c.maxUses}</td>
                <td className={`${td} text-slate-400`}>{c.expiresAt ? dateBR(c.expiresAt + 'T12:00:00') : 'Sem validade'}</td>
                <td className={td}>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${off ? 'bg-slate-500/20 text-slate-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                    {c.isExpired ? 'Expirado' : c.isExhausted ? 'Esgotado' : c.active ? 'Ativo' : 'Desativado'}
                  </span>
                </td>
                <td className={`${td} space-x-3 whitespace-nowrap`}>
                  <button className="text-amber-300 hover:underline" onClick={() => act({ action: 'toggle_coupon', couponId: c.id, active: !c.active })}>{c.active ? 'Desativar' : 'Ativar'}</button>
                  <button className="text-rose-400 hover:underline" onClick={() => confirm(`Excluir o cupom ${c.code}?`) && act({ action: 'delete_coupon', couponId: c.id })}>Excluir</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Afiliados e saques                                                  */
/* ------------------------------------------------------------------ */

function AffiliatesTab({ affiliates }: { affiliates: any[] }) {
  return (
    <div>
      <Table>
        <Thead cols={['Afiliado', 'Indicados diretos', 'Rede (níveis 2 a 4)', 'Comissões geradas', 'Estornadas', 'Já sacado', 'Saldo']} />
        <tbody>
          {affiliates.length === 0 && <Empty cols={7} text="Ainda não há afiliados com indicações." />}
          {affiliates.map((a) => (
            <tr key={a.id} className="border-t border-[#30363d]">
              <td className={td}>{a.name}<div className="text-[11px] text-slate-500">{a.email} · {a.referralCode}</div>{a.referredByName && <div className="text-[11px] text-slate-500">veio de {a.referredByName}</div>}</td>
              <td className={td}>{a.directReferrals}</td>
              <td className={td}>{a.networkReferrals}</td>
              <td className={`${td} text-emerald-300`}>{brl(a.generatedCents)}</td>
              <td className={`${td} text-rose-300`}>{brl(a.reversedCents)}</td>
              <td className={td}>{brl(a.withdrawnCents)}</td>
              <td className={`${td} font-semibold`}>{brl(a.balanceCents)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <p className="text-[11px] text-slate-500 mt-3">Saldo = comissões geradas (aprovadas ou pagas) − saques já pedidos ou pagos.</p>
    </div>
  );
}

function WithdrawalsTab({ withdrawals, act, onError }: { withdrawals: any[]; act: Act; onError: (m: string) => void }) {
  const label: Record<string, string> = { pending: 'Aguardando Pix', approved: 'Aprovado', paid: 'Pago', rejected: 'Recusado' };
  const tone: Record<string, string> = { pending: 'bg-amber-500/15 text-amber-300', approved: 'bg-sky-500/15 text-sky-300', paid: 'bg-emerald-500/15 text-emerald-300', rejected: 'bg-rose-500/15 text-rose-300' };
  const PIX_LABEL: Record<string, string> = { cpf: 'CPF', email: 'E-mail', telefone: 'Telefone', aleatoria: 'Chave aleatória', cnpj: 'CNPJ' };
  const todayBR = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const current = payoutCycle(new Date());
  const [filter, setFilter] = useState<'abertos' | 'pagos' | 'todos'>('abertos');
  const [copied, setCopied] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<any | null>(null);
  const [attachFor, setAttachFor] = useState<any | null>(null);

  // Regra: pedidos até quarta 23:59 (Brasília) são pagos na quinta e na sexta da mesma semana.
  const open = withdrawals
    .filter((w) => w.status === 'pending' || w.status === 'approved')
    .map((w) => ({ w, cycle: payoutCycle(new Date(w.requestedAt)) }));
  const dueNow = open.filter((x) => x.cycle.thursday <= current.thursday);
  const dueNowTotal = dueNow.reduce((a, x) => a + x.w.amountCents, 0);
  const list = withdrawals.filter((w) => (filter === 'todos' ? true : filter === 'pagos' ? w.status === 'paid' : w.status === 'pending' || w.status === 'approved'));

  const copyPix = async (w: any) => {
    try {
      await navigator.clipboard.writeText(w.pixKey);
      setCopied(w.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      onError('Não foi possível copiar. Selecione a chave e copie manualmente.');
    }
  };
  const reject = async (w: any) => {
    const notes = prompt('Motivo da recusa (o afiliado verá):');
    if (!notes) return;
    await act({ action: 'process_withdrawal', withdrawalId: w.id, status: 'rejected', notes });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-800/50 bg-emerald-950/20 p-4 text-sm">
        <div className="font-bold text-emerald-300">Ciclo de pagamento desta semana: {payoutDatesText(current)}</div>
        <div className="text-slate-300 mt-1">
          Para pagar agora: <strong>{dueNow.length}</strong> pedido(s), total <strong>{brl(dueNowTotal)}</strong>.
          Prazo dos afiliados: quarta 23:59 (Brasília). Você faz o Pix pelo seu banco, marca <strong>“Pix feito”</strong> e anexa o comprovante: o afiliado vê na hora.
        </div>
      </div>

      <div className="flex gap-2">
        {(['abertos', 'pagos', 'todos'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${filter === f ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'border-[#30363d] text-slate-300'}`}>
            {f === 'abertos' ? `Para pagar (${open.length})` : f === 'pagos' ? 'Pagos' : 'Todos'}
          </button>
        ))}
      </div>

      {list.length === 0 && <div className="rounded-2xl border border-dashed border-[#30363d] p-8 text-center text-sm text-slate-500">Nenhuma solicitação aqui.</div>}

      <div className="grid md:grid-cols-2 gap-3">
        {list.map((w) => {
          const isOpen = w.status === 'pending' || w.status === 'approved';
          const cycle = payoutCycle(new Date(w.requestedAt));
          const overdue = isOpen && cycle.friday < todayBR;
          return (
            <div key={w.id} className={`rounded-2xl border p-4 bg-[#161b22] ${isOpen ? (overdue ? 'border-rose-500/50' : 'border-amber-500/40') : 'border-[#30363d]'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold truncate">{w.affiliateName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{w.affiliateEmail} · pedido em {dateTimeBR(w.requestedAt)}</div>
                </div>
                <span className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full ${tone[w.status] || ''}`}>{label[w.status] || w.status}</span>
              </div>

              <div className="mt-3 text-3xl font-extrabold tabular-nums text-emerald-300">{brl(w.amountCents)}</div>

              <div className="mt-3 rounded-xl bg-[#0d1117] border border-[#30363d] p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Chave Pix · {PIX_LABEL[w.pixKeyType] || w.pixKeyType}</div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="font-mono text-sm break-all select-all">{w.pixKey}</span>
                  <button onClick={() => copyPix(w)} className="shrink-0 inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"><Copy className="w-3.5 h-3.5" />{copied === w.id ? 'Copiada!' : 'Copiar'}</button>
                </div>
              </div>

              <div className={`mt-2 text-xs ${overdue ? 'text-rose-300' : 'text-slate-400'}`}>
                {isOpen ? (overdue ? `Atrasado: era para ${shortDateBR(cycle.thursday)}/${shortDateBR(cycle.friday)}` : `Pagar em ${payoutDatesText(cycle)}`) : w.status === 'paid' ? `Pago em ${dateTimeBR(w.processedAt)}` : w.notes ? `Motivo: ${w.notes}` : ''}
              </div>

              {isOpen && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/40 cursor-pointer text-sm font-semibold text-emerald-300">
                    <input type="checkbox" className="w-4 h-4 accent-emerald-500" checked={false} onChange={() => setConfirming(w)} />
                    Pix feito
                  </label>
                  <button className="text-rose-400 hover:underline text-sm" onClick={() => reject(w)}>Recusar</button>
                </div>
              )}

              {w.status === 'paid' && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold"><CheckCircle2 className="w-4 h-4" /> Pix feito</span>
                  {w.receiptUrl ? (
                    <a href={w.receiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-emerald-400 hover:underline"><FileText className="w-4 h-4" /> Ver comprovante</a>
                  ) : (
                    <span className="text-amber-300 text-xs">Sem comprovante</span>
                  )}
                  <button className="inline-flex items-center gap-1 text-slate-300 hover:underline text-xs" onClick={() => setAttachFor(w)}><Paperclip className="w-3.5 h-3.5" />{w.receiptUrl ? 'Trocar comprovante' : 'Anexar comprovante'}</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-500">O Pix é enviado por você, manualmente, pelo seu banco; aqui você registra o pagamento e anexa o comprovante. Nenhum pagamento é feito automaticamente.</p>

      {confirming && (
        <ReceiptModal
          title="Confirmar Pix feito"
          w={confirming}
          requireConfirm
          onClose={() => setConfirming(null)}
          onSubmit={async (receiptUrl, ref) => {
            const ok = await act({ action: 'process_withdrawal', withdrawalId: confirming.id, status: 'paid', receiptUrl: receiptUrl || undefined, receiptReference: ref || undefined });
            if (ok) setConfirming(null);
          }}
        />
      )}
      {attachFor && (
        <ReceiptModal
          title="Anexar comprovante do Pix"
          w={attachFor}
          onClose={() => setAttachFor(null)}
          onSubmit={async (receiptUrl) => {
            if (!receiptUrl) return onError('Escolha o arquivo do comprovante.');
            const ok = await act({ action: 'attach_withdrawal_receipt', withdrawalId: attachFor.id, receiptUrl });
            if (ok) setAttachFor(null);
          }}
        />
      )}
    </div>
  );
}

function ReceiptModal({ title, w, requireConfirm, onClose, onSubmit }: { title: string; w: any; requireConfirm?: boolean; onClose: () => void; onSubmit: (receiptUrl: string | null, ref: string) => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [ref, setRef] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(!requireConfirm);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    setErr('');
    const r = await uploadFile(f, 'receipt');
    setBusy(false);
    if (r.ok) {
      setReceiptUrl(r.url);
      setFileName(f.name);
    } else setErr(r.error);
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <div className="rounded-xl bg-[#0d1117] border border-[#30363d] p-3">
          <div className="font-semibold">{w.affiliateName} · <span className="text-emerald-300">{brl(w.amountCents)}</span></div>
          <div className="font-mono text-xs text-slate-400 break-all">Pix: {w.pixKey}</div>
        </div>
        <div>
          <input ref={input} type="file" accept="image/*,application/pdf" className="hidden" onChange={pick} />
          <button type="button" className={btnGhost} onClick={() => input.current?.click()} disabled={busy}>
            <Paperclip className="inline w-4 h-4 mr-1" />{busy ? 'Enviando...' : receiptUrl ? 'Trocar arquivo' : 'Escolher comprovante (foto ou PDF)'}
          </button>
          {fileName && <div className="mt-2 text-xs text-emerald-300 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {fileName} anexado</div>}
          {err && <div className="mt-2 text-xs text-rose-300">{err}</div>}
        </div>
        {requireConfirm && (
          <>
            <input className={inputCls} placeholder="ID da transação do Pix (opcional)" value={ref} onChange={(e) => setRef(e.target.value)} />
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-emerald-500" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
              <span>Confirmo que fiz o Pix de <strong>{brl(w.amountCents)}</strong> para a chave acima.</span>
            </label>
            {!receiptUrl && <p className="text-[11px] text-amber-300">Dá para confirmar sem o comprovante e anexar depois, mas o ideal é anexar agora.</p>}
          </>
        )}
        <div className="flex justify-end gap-2">
          <button className={btnGhost} onClick={onClose}>Cancelar</button>
          <button className={btnPrimary} disabled={busy || !checked || (!requireConfirm && !receiptUrl)} onClick={() => onSubmit(receiptUrl, ref)}>
            {requireConfirm ? 'Marcar como pago' : 'Salvar comprovante'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Moderação do Feed e equipes                                         */
/* ------------------------------------------------------------------ */

const SR_ALVO: Record<string, string> = { pessoa: 'Pessoa', anuncio: 'Anúncio', postagem: 'Vitória', topico: 'Tópico', comentario: 'Comentário', comunidade: 'Comunidade' };

/* Seu Ritmo (app novo): números do uso, Simples × Completo e o que está publicado na parte social */
function SeuRitmoTab({ data, act, canModerate }: { data: any; act: Act; canModerate: boolean }) {
  if (!data) return <p className="text-sm text-slate-400">Não foi possível carregar o Seu Ritmo. Ele precisa do banco de dados configurado.</p>;
  const n = data.numeros;
  const remover = (alvo: string, nome: string) => confirm(`Remover “${nome}” do Seu Ritmo? A pessoa deixa de ver e ninguém mais acessa.`) && act({ action: 'sr_moderar_conteudo', alvo, acao: 'remover' });
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-sm font-bold text-slate-300 mb-3">Uso do app</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card label="Contas que abriram o Seu Ritmo" value={n.contas} hint={`${n.ativos7} usaram nos últimos 7 dias`} />
          <Card label="No Simples (grátis)" value={n.simples} tone="text-sky-300" />
          <Card label="No Completo" value={n.completo} hint="Teste em dia, pagantes, fundadores e admins" tone="text-emerald-300" />
          <Card label="Conexões de amizade" value={n.conexoes} />
        </div>
      </section>
      <section>
        <h2 className="text-sm font-bold text-slate-300 mb-3">Parte social (pessoas reais)</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card label="Vitórias em 7 dias" value={n.vitorias7} />
          <Card label="Comunidades" value={n.comunidades} hint={`${n.topicos7} tópico(s) novos em 7 dias`} />
          <Card label="Anúncios no Marketplace" value={n.anuncios} />
          <Card label="Mensagens privadas em 7 dias" value={n.mensagens7} />
          <Card label="Denúncias abertas" value={n.denunciasAbertas} tone={n.denunciasAbertas ? 'text-amber-300' : ''} hint="Análise na aba Moderação" />
        </div>
      </section>
      <section>
        <h2 className="font-bold mb-3">Comunidades ({data.comunidades.length})</h2>
        <Table>
          <Thead cols={['Comunidade', 'Dono', 'Membros', 'Tópicos', 'Criada em', canModerate ? 'Ações' : '']} />
          <tbody>
            {data.comunidades.length === 0 && <Empty cols={6} text="Nenhuma comunidade criada ainda." />}
            {data.comunidades.map((c: any) => (
              <tr key={c.id} className="border-t border-[#30363d]">
                <td className={td}>{c.nome}<div className="text-[11px] text-slate-500">{c.categoria}</div></td>
                <td className={td}>{c.dono}<div className="text-[11px] text-slate-500">{c.email}</div></td>
                <td className={td}>{c.membros}</td>
                <td className={td}>{c.topicos}</td>
                <td className={td}>{dateTimeBR(c.criadoEm)}</td>
                <td className={td}>{canModerate && <button className="text-rose-400 hover:underline" onClick={() => remover(c.id, c.nome)}>Remover</button>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
      <section>
        <h2 className="font-bold mb-3">Marketplace ({data.anuncios.length})</h2>
        <Table>
          <Thead cols={['Anúncio', 'Tipo', 'Preço', 'Quem anunciou', 'Interessados', canModerate ? 'Ações' : '']} />
          <tbody>
            {data.anuncios.length === 0 && <Empty cols={6} text="Nenhum anúncio ainda." />}
            {data.anuncios.map((a: any) => (
              <tr key={a.id} className="border-t border-[#30363d]">
                <td className={td}>{a.titulo}<div className="text-[11px] text-slate-500">{dateTimeBR(a.criadoEm)}</div></td>
                <td className={td}>{({ servico: 'Serviço', produto: 'Produto', empresa: 'Empresa', outros: 'Outros' } as Record<string, string>)[a.tipo] || a.tipo}</td>
                <td className={td}>{a.preco || '—'}</td>
                <td className={td}>{a.vendedor}<div className="text-[11px] text-slate-500">{a.email}</div></td>
                <td className={td}>{a.interessados}</td>
                <td className={td}>{canModerate && <button className="text-rose-400 hover:underline" onClick={() => remover(a.id, a.titulo)}>Remover</button>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </div>
  );
}

function ModerationTab({ data, act }: { data: any; act: Act }) {
  if (!data) return <p className="text-sm text-slate-400">Não foi possível carregar a moderação. Ela precisa do banco de dados configurado.</p>;
  const moderate = (r: any, moderation: 'hide' | 'restore' | 'dismiss' | 'delete') => {
    if (moderation === 'delete' && !confirm('Excluir definitivamente este conteúdo?')) return;
    return act({ action: 'moderate_content', targetType: r.targetType, targetId: r.targetId, moderation });
  };
  const sr = data.seuRitmo;
  return (
    <div className="space-y-8">
      {sr && (
        <section>
          <h2 className="font-bold mb-1">Seu Ritmo — denúncias abertas ({sr.denuncias.length})</h2>
          <p className="text-xs text-slate-500 mb-3">Juntos, Praça (comunidades), Marketplace e perfis. Quem denunciou acompanha o andamento no app (Eu → Geral → Ajuda e segurança).</p>
          <div className="space-y-3">
            {sr.denuncias.length === 0 && <div className="rounded-2xl border border-dashed border-[#30363d] p-6 text-center text-sm text-slate-500">Nenhuma denúncia aberta no Seu Ritmo.</div>}
            {sr.denuncias.map((d: any) => (
              <div key={d.id} className="rounded-2xl border border-[#30363d] bg-[#161b22] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {SR_ALVO[d.alvoTipo] || d.alvoTipo} · {d.alvoRotulo || d.alvoId} · <b className={d.status === 'em análise' ? 'text-sky-300' : 'text-amber-300'}>{d.status}</b>
                    {d.removido ? <b className="text-rose-300"> · removido</b> : null}
                  </span>
                  <span>{dateTimeBR(d.criadoEm)}</span>
                </div>
                <p className="mt-2 text-sm"><b>Motivo:</b> {d.motivo}{d.detalhe ? ` — ${d.detalhe}` : ''}</p>
                {d.conteudo && <p className="mt-2 text-sm whitespace-pre-wrap break-words rounded-xl bg-[#0d1117] p-3">{d.conteudo}</p>}
                {d.foto && <img src={d.foto} alt="Foto denunciada" className="mt-2 max-h-64 rounded-xl border border-[#30363d]" />}
                <p className="mt-1 text-xs text-slate-500">
                  Denunciado por {d.denunciante}
                  {d.alvo ? ` · Autor: ${d.alvo.nome} · ${d.alvo.email}${d.alvo.silenciado ? ' · silenciado' : ''}` : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {d.alvoId && !/^u\d+$/.test(d.alvoId) && (
                    d.removido
                      ? <button className="text-emerald-400 hover:underline" onClick={() => act({ action: 'sr_moderar_conteudo', alvo: d.alvoId, acao: 'restaurar' })}>Restaurar conteúdo</button>
                      : <button className="text-rose-400 hover:underline" onClick={() => confirm('Remover este conteúdo do Seu Ritmo?') && act({ action: 'sr_moderar_conteudo', alvo: d.alvoId, acao: 'remover' })}>Remover conteúdo</button>
                  )}
                  {d.alvo && (
                    <button className="text-sky-300 hover:underline" onClick={() => act({ action: 'set_user_muted', targetUserId: d.alvo.id, muted: !d.alvo.silenciado })}>
                      {d.alvo.silenciado ? 'Liberar autor' : 'Silenciar autor'}
                    </button>
                  )}
                  {d.status !== 'em análise' && <button className="text-slate-300 hover:underline" onClick={() => act({ action: 'sr_denuncia', id: d.id, status: 'em análise' })}>Marcar em análise</button>}
                  <button className="text-emerald-300 hover:underline" onClick={() => act({ action: 'sr_denuncia', id: d.id, status: 'resolvida', acao: d.removido ? 'conteúdo removido' : 'analisada' })}>Resolver</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-bold mb-1">Feed antigo — denúncias abertas ({data.reports.length})</h2>
        <p className="text-xs text-slate-500 mb-3">Quando 3 pessoas diferentes denunciam, o conteúdo é escondido automaticamente até a sua análise.</p>
        <div className="space-y-3">
          {data.reports.length === 0 && <div className="rounded-2xl border border-dashed border-[#30363d] p-6 text-center text-sm text-slate-500">Nenhuma denúncia aberta.</div>}
          {data.reports.map((r: any) => (
            <div key={`${r.targetType}-${r.targetId}`} className="rounded-2xl border border-[#30363d] bg-[#161b22] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>{r.targetType === 'post' ? 'Publicação' : r.targetType === 'story' ? 'Story' : 'Comentário'} #{r.targetId}{r.teamId ? ' (Ritus)' : ''} · {r.reportCount} denúncia(s) · {r.status === 'hidden' ? <b className="text-amber-300">escondido</b> : 'visível'}</span>
                <span>{dateTimeBR(r.lastReportAt)}</span>
              </div>
              <p className="mt-2 text-sm whitespace-pre-wrap break-words">{r.body || '(sem texto)'}</p>
              {r.imageUrl && <img src={r.imageUrl} alt="Foto denunciada" className="mt-2 max-h-64 rounded-xl border border-[#30363d]" />}
              <p className="mt-1 text-xs text-slate-500">Autor: {r.author.name} · {r.author.email}{r.author.muted ? ' · silenciado' : ''}</p>
              {r.reasons.length > 0 && <p className="mt-1 text-xs text-slate-500">Motivos: {r.reasons.join(' · ')}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                {r.status === 'hidden' ? <button className="text-emerald-400 hover:underline" onClick={() => moderate(r, 'restore')}>Restaurar</button> : <button className="text-amber-300 hover:underline" onClick={() => moderate(r, 'hide')}>Esconder</button>}
                <button className="text-slate-300 hover:underline" onClick={() => moderate(r, 'dismiss')}>Ignorar denúncias</button>
                <button className="text-rose-400 hover:underline" onClick={() => moderate(r, 'delete')}>Excluir</button>
                <button className="text-sky-300 hover:underline" onClick={() => act({ action: 'set_user_muted', targetUserId: r.author.id, muted: !r.author.muted })}>{r.author.muted ? 'Liberar autor' : 'Silenciar autor'}</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-bold mb-3">Ritus ({data.teams.length})</h2>
        <Table>
          <Thead cols={['Ritus', 'Criador', 'Preço', 'Assinantes', 'Vendas', 'Plataforma (40%)', 'Situação', 'Ações']} />
          <tbody>
            {data.teams.length === 0 && <Empty cols={8} text="Nenhum Ritus criado." />}
            {data.teams.map((t: any) => (
              <tr key={t.id} className="border-t border-[#30363d]">
                <td className={td}>{t.name}<div className="text-[11px] text-slate-500 font-mono">{t.code}</div></td>
                <td className={td}>{t.ownerName}<div className="text-[11px] text-slate-500">{t.ownerEmail}</div></td>
                <td className={td}>{t.priceCents ? `${brl(t.priceCents)}${t.periodDays ? ` / ${t.periodDays}d` : ''}` : 'Grátis'}</td>
                <td className={td}>{t.membersCount}</td>
                <td className={td}>{t.salesCount} · {brl(t.grossCents)}</td>
                <td className={`${td} text-emerald-300`}>{brl(t.platformFeeCents)}</td>
                <td className={td}>{t.active ? 'Ativa' : <span className="text-rose-300">Suspensa</span>}</td>
                <td className={td}>
                  <button className={t.active ? 'text-rose-400 hover:underline' : 'text-emerald-400 hover:underline'} onClick={() => (t.active ? confirm(`Suspender o Ritus ${t.name}? Os assinantes perdem o acesso até ele ser reativado.`) : true) && act({ action: 'set_team_active', teamId: t.id, active: !t.active })}>
                    {t.active ? 'Suspender' : 'Reativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Planilhas e auditoria                                               */
/* ------------------------------------------------------------------ */

const EXPORTS: { kind: string; label: string; description: string; needs: string }[] = [
  { kind: 'users', label: 'Usuários', description: 'Todos os cadastros, situação, acesso, indicação e uso.', needs: 'users_view' },
  { kind: 'survey', label: 'Pesquisa de gostos', description: 'Respostas da pesquisa do cadastro: idade, estado, renda, esportes, música e interesses.', needs: 'users_view' },
  { kind: 'signups', label: 'Cadastros por dia', description: 'Novos cadastros dos últimos 30 dias.', needs: 'overview' },
  { kind: 'payments', label: 'Vendas e pagamentos', description: 'Todos os pedidos com valor, cupom, status e se foi simulado.', needs: 'finance' },
  { kind: 'commissions', label: 'Comissões', description: 'Cada comissão gerada: nível, percentual, valor e status.', needs: 'finance' },
  { kind: 'affiliates', label: 'Afiliados', description: 'Ranking com indicados, rede, comissões e saldo.', needs: 'affiliates' },
  { kind: 'withdrawals', label: 'Saques', description: 'Pedidos de saque dos afiliados.', needs: 'withdrawals' },
  { kind: 'coupons', label: 'Cupons', description: 'Cupons, usos, limites e validade.', needs: 'coupons' },
  { kind: 'audit', label: 'Auditoria', description: 'Histórico das ações dos administradores.', needs: 'audit' },
];

function ExportsTab({ can }: { can: (p: string) => boolean }) {
  const items = EXPORTS.filter((e) => can(e.needs));
  return (
    <div>
      <p className="text-sm text-slate-400 mb-4">As planilhas abrem direto no Excel ou no Google Planilhas (formato CSV com ponto e vírgula, em português). Cada download fica registrado na auditoria.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((e) => (
          <a key={e.kind} href={`/api/admin?export=${e.kind}`} download className="block bg-[#161b22] border border-[#30363d] hover:border-emerald-500/60 rounded-2xl p-5">
            <div className="flex items-center gap-2 font-bold"><Download className="w-4 h-4 text-emerald-400" /> {e.label}</div>
            <p className="text-xs text-slate-400 mt-1">{e.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

function AuditTab({ audit }: { audit: any[] }) {
  const detail = (d?: string | null) => {
    if (!d) return '';
    try {
      return Object.entries(JSON.parse(d)).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' · ');
    } catch {
      return d;
    }
  };
  return (
    <Table>
      <Thead cols={['Quando', 'Administrador', 'Ação', 'Alvo', 'Detalhes']} />
      <tbody>
        {audit.length === 0 && <Empty cols={5} text="Nenhuma ação registrada ainda." />}
        {audit.map((a) => (
          <tr key={a.id} className="border-t border-[#30363d]">
            <td className={`${td} text-slate-400 whitespace-nowrap`}>{dateTimeBR(a.createdAt)}</td>
            <td className={td}>{a.adminEmail}</td>
            <td className={`${td} font-mono text-xs`}>{a.action}</td>
            <td className={`${td} text-slate-400`}>{[a.targetType, a.targetId].filter(Boolean).join(' #')}</td>
            <td className={`${td} text-xs text-slate-400`}>{detail(a.details)}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
