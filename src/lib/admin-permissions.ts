// Permissões do painel de administração — lógica PURA (sem banco, sem React).
// Regras:
//  - O administrador MASTER (principal) é só o e-mail abaixo (decisão do João, 26 e 28/12/2026;
//    a variável MASTER_ADMIN_EMAIL não troca mais). Ele tem tudo e é o ÚNICO que:
//    envia notificações, libera pagamento (acesso grátis, dias de teste, saques, estornos),
//    troca o e-mail de uma conta e cadastra/gere outros administradores.
//  - Cada administrador comum tem só as permissões marcadas pelo master, dentro da
//    administração básica: moderar (apagar comentário), cupons, criar e editar usuários,
//    ver valores e vendas, afiliados, planilhas, auditoria e erros. Nada que mexa em dinheiro
//    ou na lógica do app.
//  - Administrador antigo (sem permissões salvas) mantém acesso operacional completo,
//    mas nunca gerencia administradores.

export const DEFAULT_MASTER_EMAIL = 'batistuth@live.com';

export const PERMISSIONS = [
  { key: 'overview', label: 'Visão geral', description: 'Ver número de usuários, assinantes, cadastros e engajamento.' },
  { key: 'finance', label: 'Valores e vendas', description: 'Ver receita, pagamentos, ticket médio e comissões geradas.' },
  { key: 'users_view', label: 'Ver usuários', description: 'Ver a lista de usuários e seus dados de cadastro.' },
  { key: 'users_manage', label: 'Gerir usuários', description: 'Criar usuário, editar nome, ativar/desativar e redefinir senha. (Acesso grátis, dias de teste e troca de e-mail são só do administrador principal.)' },
  { key: 'coupons', label: 'Cupons', description: 'Criar, ativar/desativar e excluir cupons de desconto.' },
  { key: 'affiliates', label: 'Afiliados', description: 'Ver o ranking de afiliados e a rede de indicações.' },
  { key: 'withdrawals', label: 'Saques', description: 'Aprovar, pagar ou recusar saques de afiliados. Só o administrador principal.' },
  { key: 'refunds', label: 'Estornos', description: 'Estornar pedidos (reverte as comissões e pode encerrar o acesso). Só o administrador principal.' },
  { key: 'exports', label: 'Planilhas', description: 'Baixar planilhas de dados (usuários, vendas, comissões...).' },
  { key: 'moderation', label: 'Moderação', description: 'Analisar denúncias do Seu Ritmo (Juntos, Praça, Marketplace) e do Feed antigo, remover conteúdo, silenciar usuários e suspender Ritus.' },
  { key: 'audit', label: 'Auditoria', description: 'Ver o histórico de tudo o que os administradores fizeram.' },
  { key: 'errors', label: 'Erros do sistema', description: 'Ver os erros que aconteceram no app e no servidor e marcar como resolvidos.' },
  { key: 'notifications', label: 'Enviar notificações', description: 'Mandar notificações para o celular: teste para si, para uma pessoa ou para todos. Só o administrador principal.' },
  { key: 'admins_create', label: 'Cadastrar administradores', description: 'Adicionar novos e-mails como administrador. Só o administrador principal.' },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]['key'];
export type AdminPermission = PermissionKey | 'admins_manage';

export const ALL_PERMISSION_KEYS: PermissionKey[] = PERMISSIONS.map((p) => p.key);

export const PERMISSION_TEMPLATES: { id: string; label: string; permissions: PermissionKey[] }[] = [
  { id: 'suporte', label: 'Suporte', permissions: ['overview', 'users_view', 'users_manage', 'moderation'] },
  { id: 'financeiro', label: 'Financeiro (só ver)', permissions: ['overview', 'finance', 'affiliates', 'exports'] },
  { id: 'marketing', label: 'Marketing', permissions: ['overview', 'coupons', 'affiliates'] },
  { id: 'total', label: 'Administração básica completa', permissions: ['overview', 'finance', 'users_view', 'users_manage', 'coupons', 'affiliates', 'exports', 'moderation', 'audit', 'errors'] },
];

const isKey = (v: unknown): v is PermissionKey => typeof v === 'string' && (ALL_PERMISSION_KEYS as string[]).includes(v);

/** Aceita lista, texto JSON ou vazio e devolve só permissões válidas e sem repetição. */
export function normalizePermissions(raw: unknown): PermissionKey[] {
  let list: unknown = raw;
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) return [];
  const out: PermissionKey[] = [];
  for (const v of list) if (isKey(v) && !out.includes(v)) out.push(v);
  return out;
}

export function serializePermissions(list: unknown): string {
  return JSON.stringify(normalizePermissions(list).filter((k) => !MASTER_ONLY.includes(k)));
}

/** Permissões que só o master tem (nunca vão para outro administrador). Decisão de 26/12/2026. */
export const MASTER_ONLY: PermissionKey[] = ['notifications', 'withdrawals', 'refunds', 'admins_create'];

/** E-mail master: fixo em DEFAULT_MASTER_EMAIL. A variável MASTER_ADMIN_EMAIL não troca mais o master
 *  (decisão de 26/12/2026: por enquanto, só esse e-mail é administrador de nascença). */
export function masterEmailList(_configured?: string | null): string[] {
  return [DEFAULT_MASTER_EMAIL.trim().toLowerCase()];
}

export function isMasterEmail(email: string | null | undefined, configured?: string | null): boolean {
  if (!email) return false;
  return masterEmailList(configured).includes(email.trim().toLowerCase());
}

export interface AdminLike {
  role?: string | null;
  email?: string | null;
  adminPermissions?: unknown;
}

export function isMasterAdmin(user: AdminLike, configured?: string | null): boolean {
  return user.role === 'admin' && isMasterEmail(user.email, configured);
}

/** Permissões efetivas de um usuário (vazio se não for administrador). */
export function effectivePermissions(user: AdminLike, configured?: string | null): AdminPermission[] {
  if (user.role !== 'admin') return [];
  if (isMasterEmail(user.email, configured)) return [...ALL_PERMISSION_KEYS, 'admins_manage'];
  // sem permissões salvas = administrador antigo: acesso operacional completo
  const base =
    user.adminPermissions === null || user.adminPermissions === undefined || user.adminPermissions === ''
      ? [...ALL_PERMISSION_KEYS]
      : normalizePermissions(user.adminPermissions);
  // o que é só do principal nunca vai para outro administrador
  return base.filter((k) => !MASTER_ONLY.includes(k));
}

export function can(perms: readonly string[], p: AdminPermission): boolean {
  return perms.includes(p);
}

/** Ação do painel → permissão exigida. Ação que não estiver aqui é negada. */
export const ACTION_PERMISSION: Record<string, AdminPermission> = {
  update_user: 'users_manage',
  set_user_active: 'users_manage',
  grant_access: 'admins_manage', // liberar acesso sem pagamento: só o principal
  create_user: 'users_manage',
  create_coupon: 'coupons',
  toggle_coupon: 'coupons',
  delete_coupon: 'coupons',
  process_withdrawal: 'withdrawals',
  refund_order: 'refunds',
  moderate_content: 'moderation',
  set_user_muted: 'moderation',
  sr_moderar_conteudo: 'moderation',
  sr_denuncia: 'moderation',
  set_team_active: 'moderation',
  create_admin: 'admins_create',
  cancel_admin_invite: 'admins_create',
  attach_withdrawal_receipt: 'withdrawals',
  set_admin_permissions: 'admins_manage',
  remove_admin: 'admins_manage',
  set_official: 'admins_manage',
};

/** Exportação → permissão exigida. */
export const EXPORT_PERMISSION: Record<string, AdminPermission> = {
  users: 'users_view',
  survey: 'users_view',
  signups: 'overview',
  payments: 'finance',
  commissions: 'finance',
  withdrawals: 'withdrawals',
  coupons: 'coupons',
  affiliates: 'affiliates',
  audit: 'audit',
};

/** Remove do painel tudo o que o administrador não tem permissão de ver (feito no SERVIDOR). */
export function filterDashboardByPermissions<T extends Record<string, any>>(data: T, perms: readonly string[]) {
  const out: Record<string, any> = { permissions: [...perms] };
  if (can(perms, 'overview')) {
    out.metrics = data.metrics;
    out.signupsByDay = data.signupsByDay;
  }
  if (can(perms, 'finance')) {
    out.finance = data.finance;
    out.payments = data.payments;
  }
  if (can(perms, 'users_view') || can(perms, 'users_manage')) out.users = data.users;
  if (can(perms, 'coupons')) out.coupons = data.coupons;
  if (can(perms, 'affiliates')) out.affiliates = data.affiliates;
  if (can(perms, 'withdrawals')) out.withdrawals = data.withdrawals;
  if (can(perms, 'audit')) out.audit = data.audit;
  if (can(perms, 'moderation')) out.moderation = data.moderation;
  if (can(perms, 'overview') || can(perms, 'moderation')) out.seuRitmo = data.seuRitmo;
  if (can(perms, 'admins_manage') || can(perms, 'admins_create')) out.admins = data.admins;
  return out;
}
