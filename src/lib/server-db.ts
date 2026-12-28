import crypto from 'crypto';
import { eq, ne, desc, and, sql, gte } from 'drizzle-orm';
import { computeAccess, nextRenewalDate } from './access.js';
import { db } from '../../db/index.js';
import * as schema from '../../db/schema.js';
import {
  FocusCycle,
  TaskItem,
  HabitItem,
  HabitLogItem,
  FocusSessionItem,
  JournalEntryItem,
  FinanceTransactionItem,
  IntegrationsConfigItem,
  AffiliateCommissionItem,
  AffiliateReferralItem,
  BoardItem,
  BoardListItem,
  BoardCardItem,
  BoardChecklistItemType,
  BoardCardCommentItem,
  CycleMilestone,
} from './types.js';
import { generateRoadmap } from './roadmap.js';
import { validatePix } from './pix.js';
import { runSchemaSync } from './schema-sync.js';
import { invalidateSessionCache } from './session-cache.js';
import { effectivePermissions, isMasterAdmin, isMasterEmail, normalizePermissions, serializePermissions } from './admin-permissions.js';
import {
  COMMISSION_DIRECT_PERCENT,
  COMMISSION_TOTAL_PERCENT,
  MAX_COMMISSION_LEVELS,
  MIN_PAYOUT_CENTS,
  PLAN_PRICE_CENTS,
  brl,
  calculateCommissionChain,
} from './commission-plan.js';
import {
  isMercadoPagoConfigured,
  createRealPixPayment,
  createCardCheckoutPreference,
  fetchMercadoPagoPayment,
} from './mercadopago.js';
import { sendPaymentConfirmationEmail } from './email.js';

// In-memory fallback store if database is offline or in provisioning
const nowIso = new Date().toISOString();
const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const memStore = {
  users: [
    {
      id: 1,
      name: 'Carlos Silveira',
      email: 'carlos@ritmofoco.com.br',
      passwordHash: '$2a$10$wT6w14E6cIom1R/U6R8VTuS3j9gE26iF92rBqN81U2wG5Vl1fN06S', // hashed 'senha123'
      role: 'user',
      subscriptionStatus: 'trial',
      trialEndsAt: sevenDaysLater,
      subscriptionRenewalDate: null,
      pixKey: 'carlos@ritmofoco.com.br',
      pixKeyType: 'email',
      timezone: 'America/Sao_Paulo',
      themePreference: 'dark',
      referralCode: 'RITMO-CARLOS',
      referredBy: null,
      whatsappPhone: '11987654321',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      name: 'Administrador Ritmo',
      email: 'admin@ritmofoco.com.br',
      passwordHash: '$2a$10$wT6w14E6cIom1R/U6R8VTuS3j9gE26iF92rBqN81U2wG5Vl1fN06S', // hashed 'senha123'
      role: 'admin',
      subscriptionStatus: 'active',
      trialEndsAt: null,
      subscriptionRenewalDate: thirtyDaysLater,
      pixKey: 'admin@ritmofoco.com.br',
      pixKeyType: 'email',
      timezone: 'America/Sao_Paulo',
      themePreference: 'dark',
      referralCode: 'RITMO-ADMIN',
      referredBy: null,
      whatsappPhone: '11999998888',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 3,
      name: 'Mariana Duarte',
      email: 'mariana.duarte@email.com',
      passwordHash: '$2a$10$wT6w14E6cIom1R/U6R8VTuS3j9gE26iF92rBqN81U2wG5Vl1fN06S',
      role: 'user',
      subscriptionStatus: 'active',
      trialEndsAt: null,
      subscriptionRenewalDate: thirtyDaysLater,
      pixKey: '12345678909',
      pixKeyType: 'cpf',
      timezone: 'America/Sao_Paulo',
      themePreference: 'dark',
      referralCode: 'RITMO-MARI',
      referredBy: 'RITMO-CARLOS',
      whatsappPhone: '21988887777',
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      updatedAt: nowIso,
    },
    {
      id: 4,
      name: 'Lucas Ferreira',
      email: 'lucas.dev@email.com',
      passwordHash: '$2a$10$wT6w14E6cIom1R/U6R8VTuS3j9gE26iF92rBqN81U2wG5Vl1fN06S',
      role: 'user',
      subscriptionStatus: 'trial',
      trialEndsAt: new Date(Date.now() + 3 * 86400000).toISOString(),
      subscriptionRenewalDate: null,
      pixKey: null,
      pixKeyType: 'cpf',
      timezone: 'America/Sao_Paulo',
      themePreference: 'dark',
      referralCode: 'RITMO-LUCAS',
      referredBy: 'RITMO-CARLOS',
      whatsappPhone: null,
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      updatedAt: nowIso,
    },
  ] as any[],
  cycles: [] as any[],
  tasks: [] as any[],
  habits: [] as any[],
  habitLogs: [] as any[],
  focusSessions: [] as any[],
  journalEntries: [] as any[],
  financeTransactions: [] as any[],
  financeBudgets: [] as any[],
  integrations: [] as any[],
  cycleMilestones: [] as any[],
  boards: [] as any[],
  boardLists: [] as any[],
  boardCards: [] as any[],
  boardChecklistItems: [] as any[],
  boardCardComments: [] as any[],
  affiliateReferrals: [
    {
      id: 1,
      affiliateUserId: 1,
      referredUserId: 3,
      referralCode: 'RITMO-CARLOS',
      clickCount: 14,
      status: 'converted',
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    },
    {
      id: 2,
      affiliateUserId: 1,
      referredUserId: 4,
      referralCode: 'RITMO-CARLOS',
      clickCount: 8,
      status: 'active',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
  ] as any[],
  affiliateCommissions: [
    {
      id: 1,
      affiliateUserId: 1,
      referredUserId: 3,
      orderReference: 'ORD-RTM-INIT-01',
      baseAmountCents: 3990,
      commissionRatePercent: 25,
      level: 1,
      commissionCents: 997, // 25% de R$ 39,90 (arredondado para baixo)
      status: 'approved',
      payoutReference: null,
      payoutStatus: 'manual',
      notes: 'Indicação convertida em assinatura PRO',
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    },
  ] as any[],
  affiliateSettings: {
    commissionRatePercent: 35,
    attributionWindowDays: 60,
    minPayoutCents: 2394,
    terms: 'Comissão total de 35% sobre pagamentos recorrentes elegíveis: 25% para quem indica diretamente (nível 1) e 10% distribuídos até o quarto nível da rede (5% no nível 2, 3% no nível 3 e 2% no nível 4). Resgate via chave PIX.',
  },
  passwordResetTokens: [] as any[],
  subscriptions: [
    {
      id: 1,
      userId: 2,
      plan: 'pro_monthly',
      amountCents: 3990,
      status: 'active',
      provider: 'pix_mercadopago',
      renewalDate: thirtyDaysLater,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      userId: 3,
      plan: 'pro_monthly',
      amountCents: 3990,
      status: 'active',
      provider: 'pix_mercadopago',
      renewalDate: thirtyDaysLater,
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      updatedAt: nowIso,
    },
  ] as any[],
  payments: [
    {
      id: 1,
      userId: 3,
      orderReference: 'ORD-RTM-INIT-01',
      amountCents: 3990,
      discountCents: 0,
      couponCode: null,
      status: 'paid',
      paymentMethod: 'pix',
      paidAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      pixQrCode: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"></svg>',
      pixCopiaECola: '00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-426614174000520400005303986540539.905802BR5913Ritmo Foco6009Sao Paulo62070503***6304ABCD',
      invoiceUrl: '#fatura-01',
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    },
  ] as any[],
  coupons: [
    {
      id: 1,
      code: 'RITMO10',
      discountPercent: 10,
      discountCents: 0,
      active: true,
      maxUses: 100,
      usedCount: 12,
      expiresAt: '2026-12-31',
      createdAt: nowIso,
    },
    {
      id: 2,
      code: 'FOCO20',
      discountPercent: 20,
      discountCents: 0,
      active: true,
      maxUses: 50,
      usedCount: 7,
      expiresAt: '2026-12-31',
      createdAt: nowIso,
    },
    {
      id: 3,
      code: 'PRIMEIROMES',
      discountPercent: 0,
      discountCents: 1990, // R$ 19,90 de desconto no 1º mês
      active: true,
      maxUses: 200,
      usedCount: 23,
      expiresAt: '2026-12-31',
      createdAt: nowIso,
    },
  ] as any[],
  affiliateWithdrawals: [
    {
      id: 1,
      affiliateUserId: 1,
      amountCents: 2394,
      pixKey: 'carlos@ritmofoco.com.br',
      pixKeyType: 'email',
      status: 'pending',
      notes: 'Solicitação de saque de comissões',
      receiptReference: null,
      requestedAt: new Date(Date.now() - 86400000).toISOString(),
      processedAt: null,
    },
  ] as any[],
};

let dbAvailable: boolean | null = null;
let dbCheckedAt = 0;
let schemaReady: Promise<void> | null = null;

/**
 * Antes do primeiro uso do banco, deixa o esquema na versão atual (só acrescenta o que falta).
 * Assim publicar o código novo sobre qualquer versão antiga do banco funciona sem depender de migrações.
 */
function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      try {
        const r = await runSchemaSync((statement) => db.execute(sql.raw(statement)));
        if (r.failed.length) console.error('[schema-sync] algumas instruções falharam:', JSON.stringify(r.failed));
      } catch (e) {
        console.error('[schema-sync] erro inesperado:', e);
      }
    })();
  }
  return schemaReady;
}

// Marca a hora (UTC) em que o banco foi usado, para a aba "Créditos" do painel estimar
// as horas de banco acordado. No máximo 1 gravação por hora por servidor, sem esperar a resposta.
let markedHour = '';
function markDbHour() {
  const h = new Date().toISOString().slice(0, 13);
  if (h === markedHour) return;
  markedHour = h;
  db.execute(sql`INSERT INTO "db_hours" ("hour") VALUES (${h}) ON CONFLICT ("hour") DO NOTHING`).catch(() => {
    markedHour = '';
  });
}

export async function checkDb(): Promise<boolean> {
  // "banco indisponível" só vale por 20 segundos: uma falha passageira na partida do servidor
  // não pode mandar a instância inteira para a memória (onde os dados se perdem).
  if (dbAvailable === true) {
    markDbHour();
    return true;
  }
  if (dbAvailable === false && Date.now() - dbCheckedAt < 20_000) return false;
  try {
    await db.select({ count: sql`1` }).from(schema.users).limit(1);
    await ensureSchema();
    dbAvailable = true;
    dbCheckedAt = Date.now();
    markDbHour();
    return true;
  } catch (err) {
    dbAvailable = false;
    dbCheckedAt = Date.now();
    return false;
  }
}

// -------------------------------------------------------------
// USER OPERATIONS
// -------------------------------------------------------------
export async function findUserByEmail(email: string) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email.toLowerCase()));
      return user || null;
    } catch {
      // fallback
    }
  }
  return memStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function findUserById(id: number) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
      return user || null;
    } catch {
      // fallback
    }
  }
  return memStore.users.find((u) => u.id === id) || null;
}

export async function findUserByPhone(phone: string) {
  const cleanPhone = phone.replace(/\D/g, '');
  const isDb = await checkDb();
  if (isDb) {
    try {
      const allUsers = await db.select().from(schema.users);
      return allUsers.find((u) => u.whatsappPhone && u.whatsappPhone.replace(/\D/g, '') === cleanPhone) || null;
    } catch {
      // fallback
    }
  }
  return memStore.users.find((u) => u.whatsappPhone && u.whatsappPhone.replace(/\D/g, '') === cleanPhone) || null;
}

export async function createUserRecord(data: {
  email: string;
  name: string;
  passwordHash: string;
  role?: 'admin' | 'user';
  timezone?: string;
  themePreference?: 'dark' | 'light';
  referralCode: string;
  referredBy?: string | null;
  founder?: boolean;
}) {
  const trialDays = 7;
  const trialEndsAtDate = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000);
  // Administrador NUNCA é definido pelo texto do e-mail: só pelo e-mail master/ADMIN_EMAILS (api.auth) ou pelo painel.
  const userRole = data.role || 'user';

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [newUser] = await db
        .insert(schema.users)
        .values({
          email: data.email.toLowerCase(),
          name: data.name,
          passwordHash: data.passwordHash,
          role: userRole,
          subscriptionStatus: 'trial',
          trialEndsAt: trialEndsAtDate,
          timezone: data.timezone || 'America/Sao_Paulo',
          themePreference: data.themePreference || 'dark',
          referralCode: data.referralCode,
          referredBy: data.referredBy || null,
          founder: Boolean(data.founder),
        })
        .returning();
      return newUser;
    } catch (e) {
      console.error('Error inserting user to DB:', e);
    }
  }

  const id = memStore.users.length + 1;
  const newUser = {
    id,
    email: data.email.toLowerCase(),
    name: data.name,
    passwordHash: data.passwordHash,
    role: userRole,
    subscriptionStatus: 'trial',
    trialEndsAt: trialEndsAtDate.toISOString(),
    subscriptionRenewalDate: null,
    pixKey: null,
    pixKeyType: 'cpf',
    timezone: data.timezone || 'America/Sao_Paulo',
    themePreference: data.themePreference || 'dark',
    referralCode: data.referralCode,
    referredBy: data.referredBy || null,
    founder: Boolean(data.founder),
    whatsappPhone: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memStore.users.push(newUser);
  return newUser;
}

/** Qualquer mudança no usuário (pagamento, admin, desativação) vale na hora para a verificação de acesso das rotas. */
function forgetSession(userId: number) {
  invalidateSessionCache(userId);
}

export async function updateUserRecord(id: number, data: Partial<typeof schema.users.$inferInsert>) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [updated] = await db
        .update(schema.users)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(schema.users.id, id))
        .returning();
      forgetSession(id);
      return updated;
    } catch {
      // fallback
    }
  }
  const user = memStore.users.find((u) => u.id === id);
  if (user) {
    // campos não enviados (undefined) não apagam o que já existe
    const defined = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
    Object.assign(user, defined, { updatedAt: new Date().toISOString() });
    forgetSession(id);
    return user;
  }
  return null;
}

export async function deleteUserData(userId: number) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.users).where(eq(schema.users.id, userId));
      return true;
    } catch {
      // fallback
    }
  }
  memStore.users = memStore.users.filter((u) => u.id !== userId);
  memStore.cycles = memStore.cycles.filter((c) => c.userId !== userId);
  memStore.tasks = memStore.tasks.filter((t) => t.userId !== userId);
  memStore.habits = memStore.habits.filter((h) => h.userId !== userId);
  memStore.habitLogs = memStore.habitLogs.filter((l) => l.userId !== userId);
  memStore.focusSessions = memStore.focusSessions.filter((s) => s.userId !== userId);
  memStore.journalEntries = memStore.journalEntries.filter((j) => j.userId !== userId);
  memStore.financeTransactions = memStore.financeTransactions.filter((f) => f.userId !== userId);
  memStore.financeBudgets = memStore.financeBudgets.filter((b) => b.userId !== userId);
  memStore.integrations = memStore.integrations.filter((i) => i.userId !== userId);
  return true;
}

// -------------------------------------------------------------
// FOCUS CYCLES
// -------------------------------------------------------------
export async function getActiveFocusCycle(userId: number): Promise<FocusCycle | null> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [cycle] = await db
        .select()
        .from(schema.focusCycles)
        .where(and(eq(schema.focusCycles.userId, userId), eq(schema.focusCycles.status, 'active')))
        .orderBy(desc(schema.focusCycles.id))
        .limit(1);
      if (cycle) {
        return {
          ...cycle,
          secondaryGoals: JSON.parse(cycle.secondaryGoals || '[]'),
          durationDays: cycle.durationDays as any,
          routineLevel: cycle.routineLevel as any,
          status: cycle.status as any,
          notes: cycle.notes || undefined,
          createdAt: cycle.createdAt ? cycle.createdAt.toISOString() : undefined,
        };
      }
      return null;
    } catch {
      // fallback
    }
  }

  const cycle = memStore.cycles.find((c) => c.userId === userId && c.status === 'active');
  return cycle || null;
}

export async function getAllFocusCycles(userId: number): Promise<FocusCycle[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const cycles = await db
        .select()
        .from(schema.focusCycles)
        .where(eq(schema.focusCycles.userId, userId))
        .orderBy(desc(schema.focusCycles.id));
      return cycles.map((c) => ({
        ...c,
        secondaryGoals: JSON.parse(c.secondaryGoals || '[]'),
        durationDays: c.durationDays as any,
        routineLevel: c.routineLevel as any,
        status: c.status as any,
        notes: c.notes || undefined,
        createdAt: c.createdAt ? c.createdAt.toISOString() : undefined,
      }));
    } catch {
      // fallback
    }
  }
  return memStore.cycles.filter((c) => c.userId === userId);
}

export async function createFocusCycle(userId: number, data: Omit<FocusCycle, 'id' | 'userId'>): Promise<FocusCycle> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [created] = await db
        .insert(schema.focusCycles)
        .values({
          userId,
          title: data.title,
          mainGoal: data.mainGoal,
          secondaryGoals: JSON.stringify(data.secondaryGoals || []),
          durationDays: data.durationDays,
          startDate: data.startDate,
          endDate: data.endDate,
          routineLevel: data.routineLevel,
          preferredTimes: data.preferredTimes,
          digitalLimits: data.digitalLimits,
          status: data.status || 'active',
          notes: data.notes || '',
        })
        .returning();

      return {
        ...created,
        secondaryGoals: JSON.parse(created.secondaryGoals || '[]'),
        durationDays: created.durationDays as any,
        routineLevel: created.routineLevel as any,
        status: created.status as any,
        notes: created.notes || undefined,
        createdAt: created.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const id = memStore.cycles.length + 1;
  const newCycle: FocusCycle = {
    ...data,
    id,
    userId,
    secondaryGoals: data.secondaryGoals || [],
    createdAt: new Date().toISOString(),
  };
  memStore.cycles.push(newCycle);
  return newCycle;
}

// -------------------------------------------------------------
// TASKS
// -------------------------------------------------------------
export async function getTasks(userId: number, filterDate?: string): Promise<TaskItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const conditions = [eq(schema.tasks.userId, userId)];
      if (filterDate) {
        conditions.push(eq(schema.tasks.date, filterDate));
      }
      const items = await db
        .select()
        .from(schema.tasks)
        .where(and(...conditions))
        .orderBy(desc(schema.tasks.id));
      return items.map((t) => ({
        ...t,
        category: t.category as any,
        priority: t.priority as any,
        timeBlock: (t.timeBlock || 'Manhã') as any,
        completedAt: t.completedAt ? t.completedAt.toISOString() : null,
        notes: t.notes || undefined,
        description: t.description || undefined,
        startTime: t.startTime || undefined,
        estimatedMinutes: t.estimatedMinutes || 30,
        recurrenceRule: t.recurrenceRule || undefined,
        createdAt: t.createdAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }

  return memStore.tasks.filter((t) => t.userId === userId && (!filterDate || t.date === filterDate));
}

/** Uma tarefa da pessoa pelo id (usado pelo preenchimento automático). */
export async function getTaskById(userId: number, taskId: number): Promise<TaskItem | null> {
  if (!Number.isInteger(taskId)) return null;
  if (await checkDb()) {
    try {
      const [t] = await db.select().from(schema.tasks).where(and(eq(schema.tasks.id, taskId), eq(schema.tasks.userId, userId)));
      if (!t) return null;
      return {
        ...t,
        category: t.category as any,
        priority: t.priority as any,
        timeBlock: (t.timeBlock || 'Manhã') as any,
        completedAt: t.completedAt ? t.completedAt.toISOString() : null,
        estimatedMinutes: t.estimatedMinutes || 30,
        createdAt: t.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }
  return memStore.tasks.find((t) => t.id === taskId && t.userId === userId) || null;
}

export async function createTask(userId: number, data: Partial<TaskItem>): Promise<TaskItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [task] = await db
        .insert(schema.tasks)
        .values({
          userId,
          cycleId: data.cycleId || null,
          title: data.title!,
          description: data.description || '',
          category: data.category || 'geral',
          priority: data.priority || 'media',
          date: data.date || new Date().toISOString().split('T')[0],
          startTime: data.startTime || '',
          estimatedMinutes: data.estimatedMinutes || 30,
          completed: false,
          isRecurring: data.isRecurring || false,
          recurrenceRule: data.recurrenceRule || '',
          timeBlock: data.timeBlock || 'Manhã',
          notes: data.notes || '',
        })
        .returning();

      return {
        ...task,
        category: task.category as any,
        priority: task.priority as any,
        timeBlock: (task.timeBlock || 'Manhã') as any,
        estimatedMinutes: task.estimatedMinutes || 30,
        completedAt: task.completedAt ? task.completedAt.toISOString() : null,
        createdAt: task.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const id = memStore.tasks.length + 1;
  const newTask: TaskItem = {
    id,
    userId,
    cycleId: data.cycleId || null,
    title: data.title!,
    description: data.description || '',
    category: data.category || 'geral',
    priority: data.priority || 'media',
    date: data.date || new Date().toISOString().split('T')[0],
    startTime: data.startTime || '',
    estimatedMinutes: data.estimatedMinutes || 30,
    completed: false,
    completedAt: null,
    isRecurring: data.isRecurring || false,
    recurrenceRule: data.recurrenceRule || '',
    timeBlock: data.timeBlock || 'Manhã',
    notes: data.notes || '',
    createdAt: new Date().toISOString(),
  };
  memStore.tasks.push(newTask);
  return newTask;
}

/** Só estes campos de uma tarefa podem ser editados (o resto, como o dono, o id e as datas internas, nunca vem do pedido). */
function cleanTaskUpdates(raw: Partial<TaskItem>): Partial<TaskItem> {
  const r = (raw || {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  const str = (k: string, max: number) => { if (typeof r[k] === 'string') out[k] = (r[k] as string).slice(0, max); };
  if (typeof r.title === 'string' && r.title.trim()) out.title = r.title.trim().slice(0, 200);
  str('description', 2000);
  str('category', 40);
  str('priority', 20);
  str('startTime', 5);
  str('recurrenceRule', 500);
  str('timeBlock', 20);
  str('notes', 2000);
  if (typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date)) out.date = r.date;
  if (typeof r.completed === 'boolean') out.completed = r.completed;
  if (typeof r.isRecurring === 'boolean') out.isRecurring = r.isRecurring;
  if (r.estimatedMinutes !== undefined && Number.isFinite(Number(r.estimatedMinutes))) out.estimatedMinutes = Math.max(1, Math.min(1440, Math.round(Number(r.estimatedMinutes))));
  if (r.cycleId === null || (r.cycleId !== undefined && Number.isInteger(Number(r.cycleId)))) out.cycleId = r.cycleId === null ? null : Number(r.cycleId);
  return out as Partial<TaskItem>;
}

export async function updateTask(taskId: number, userId: number, rawUpdates: Partial<TaskItem>): Promise<TaskItem | null> {
  const updates = cleanTaskUpdates(rawUpdates);
  if (!Object.keys(updates).length) return getTaskById(userId, taskId);
  const isDb = await checkDb();
  if (isDb) {
    try {
      const patch: any = { ...updates };
      if (updates.completed !== undefined) {
        patch.completedAt = updates.completed ? new Date() : null;
      }
      const [updated] = await db
        .update(schema.tasks)
        .set(patch)
        .where(and(eq(schema.tasks.id, taskId), eq(schema.tasks.userId, userId)))
        .returning();

      if (!updated) return null;
      return {
        ...updated,
        category: updated.category as any,
        priority: updated.priority as any,
        timeBlock: (updated.timeBlock || 'Manhã') as any,
        estimatedMinutes: updated.estimatedMinutes || 30,
        completedAt: updated.completedAt ? updated.completedAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const task = memStore.tasks.find((t) => t.id === taskId && t.userId === userId);
  if (!task) return null;
  Object.assign(task, updates);
  if (updates.completed !== undefined) {
    task.completedAt = updates.completed ? new Date().toISOString() : null;
  }
  return task;
}

export async function deleteTask(taskId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.tasks).where(and(eq(schema.tasks.id, taskId), eq(schema.tasks.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  memStore.tasks = memStore.tasks.filter((t) => !(t.id === taskId && t.userId === userId));
  return true;
}

// -------------------------------------------------------------
// HABITS & HABIT LOGS
// -------------------------------------------------------------
export async function getHabits(userId: number): Promise<{ habits: HabitItem[]; logs: HabitLogItem[] }> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const habitList = await db
        .select()
        .from(schema.habits)
        .where(and(eq(schema.habits.userId, userId), eq(schema.habits.isActive, true)))
        .orderBy(schema.habits.id);

      const logsList = await db
        .select()
        .from(schema.habitLogs)
        .where(eq(schema.habitLogs.userId, userId))
        .orderBy(desc(schema.habitLogs.date));

      return {
        habits: habitList.map((h) => ({
          ...h,
          category: h.category as any,
          targetFrequency: h.targetFrequency as any,
          notes: h.notes || undefined,
          createdAt: h.createdAt.toISOString(),
        })),
        logs: logsList.map((l) => ({
          ...l,
          value: l.value || undefined,
          notes: l.notes || undefined,
          createdAt: l.createdAt.toISOString(),
        })),
      };
    } catch {
      // fallback
    }
  }

  return {
    habits: memStore.habits.filter((h) => h.userId === userId && h.isActive),
    logs: memStore.habitLogs.filter((l) => l.userId === userId),
  };
}

export async function createHabit(userId: number, data: Partial<HabitItem>): Promise<HabitItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [habit] = await db
        .insert(schema.habits)
        .values({
          userId,
          cycleId: data.cycleId || null,
          name: data.name!,
          category: data.category || 'geral',
          targetFrequency: data.targetFrequency || 'diario',
          notes: data.notes || '',
          isActive: true,
        })
        .returning();

      return {
        ...habit,
        category: habit.category as any,
        targetFrequency: habit.targetFrequency as any,
        createdAt: habit.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const id = memStore.habits.length + 1;
  const newHabit: HabitItem = {
    id,
    userId,
    cycleId: data.cycleId || null,
    name: data.name!,
    category: data.category || 'personalizado',
    targetFrequency: data.targetFrequency || 'diario',
    notes: data.notes || '',
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  memStore.habits.push(newHabit);
  return newHabit;
}

/** Edita nome, frequência ou notas de um hábito da própria pessoa. */
export async function updateHabit(userId: number, habitId: number, data: { name?: string; targetFrequency?: string; notes?: string }): Promise<HabitItem | null> {
  if (!Object.keys(data).length) return null;
  if (await checkDb()) {
    try {
      const [h] = await db
        .update(schema.habits)
        .set(data)
        .where(and(eq(schema.habits.id, habitId), eq(schema.habits.userId, userId)))
        .returning();
      if (!h) return null;
      return { ...h, category: h.category as any, targetFrequency: h.targetFrequency, createdAt: h.createdAt.toISOString() } as HabitItem;
    } catch (e) {
      console.error('[hábitos] editar', e);
    }
  }
  const h = memStore.habits.find((x) => x.id === habitId && x.userId === userId);
  if (!h) return null;
  Object.assign(h, data);
  return h;
}

export async function toggleHabitLog(userId: number, habitId: number, date: string, completed: boolean): Promise<HabitLogItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [existing] = await db
        .select()
        .from(schema.habitLogs)
        .where(
          and(
            eq(schema.habitLogs.userId, userId),
            eq(schema.habitLogs.habitId, habitId),
            eq(schema.habitLogs.date, date)
          )
        );

      if (existing) {
        const [updated] = await db
          .update(schema.habitLogs)
          .set({ completed })
          .where(eq(schema.habitLogs.id, existing.id))
          .returning();
        return {
          ...updated,
          value: updated.value || undefined,
          notes: updated.notes || undefined,
          createdAt: updated.createdAt.toISOString(),
        };
      } else {
        const [inserted] = await db
          .insert(schema.habitLogs)
          .values({
            userId,
            habitId,
            date,
            completed,
          })
          .returning();
        return {
          ...inserted,
          value: inserted.value || undefined,
          notes: inserted.notes || undefined,
          createdAt: inserted.createdAt.toISOString(),
        };
      }
    } catch {
      // fallback
    }
  }

  let log = memStore.habitLogs.find((l) => l.userId === userId && l.habitId === habitId && l.date === date);
  if (log) {
    log.completed = completed;
    return log;
  }
  const id = memStore.habitLogs.length + 1;
  const newLog: HabitLogItem = {
    id,
    userId,
    habitId,
    date,
    completed,
    createdAt: new Date().toISOString(),
  };
  memStore.habitLogs.push(newLog);
  return newLog;
}

// -------------------------------------------------------------
// FOCUS SESSIONS
// -------------------------------------------------------------
export async function getFocusSessions(userId: number): Promise<FocusSessionItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const list = await db
        .select()
        .from(schema.focusSessions)
        .where(eq(schema.focusSessions.userId, userId))
        .orderBy(desc(schema.focusSessions.id));
      return list.map((s) => ({
        ...s,
        sessionType: s.sessionType as any,
        status: s.status as any,
        focusTopic: s.focusTopic || '',
        createdAt: s.createdAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return memStore.focusSessions.filter((s) => s.userId === userId);
}

export async function createFocusSession(userId: number, data: Partial<FocusSessionItem>): Promise<FocusSessionItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [session] = await db
        .insert(schema.focusSessions)
        .values({
          userId,
          cycleId: data.cycleId || null,
          focusTopic: data.focusTopic || 'Sessão de Foco',
          durationMinutes: data.durationMinutes || 25,
          sessionType: data.sessionType || 'custom',
          status: data.status || 'completed',
          date: data.date || new Date().toISOString().split('T')[0],
        })
        .returning();

      return {
        ...session,
        sessionType: session.sessionType as any,
        status: session.status as any,
        focusTopic: session.focusTopic || '',
        createdAt: session.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const id = memStore.focusSessions.length + 1;
  const newSession: FocusSessionItem = {
    id,
    userId,
    cycleId: data.cycleId || null,
    focusTopic: data.focusTopic || 'Sessão de Foco',
    durationMinutes: data.durationMinutes || 25,
    sessionType: data.sessionType || 'custom',
    status: data.status || 'completed',
    date: data.date || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
  };
  memStore.focusSessions.push(newSession);
  return newSession;
}

// -------------------------------------------------------------
// JOURNAL ENTRIES
// -------------------------------------------------------------
export async function getJournalEntries(userId: number): Promise<JournalEntryItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const entries = await db
        .select()
        .from(schema.journalEntries)
        .where(eq(schema.journalEntries.userId, userId))
        .orderBy(desc(schema.journalEntries.date));
      return entries.map((e) => ({
        ...e,
        entryType: e.entryType as any,
        energyScore: e.energyScore || 3,
        moodScore: e.moodScore || 3,
        focusScore: e.focusScore || 3,
        workedWell: e.workedWell || '',
        nextStep: e.nextStep || '',
        difficulties: e.difficulties || undefined,
        notes: e.notes || undefined,
        reflectionEasier: e.reflectionEasier || undefined,
        reflectionAvoid: e.reflectionAvoid || undefined,
        createdAt: e.createdAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return memStore.journalEntries.filter((j) => j.userId === userId);
}

export async function upsertJournalEntry(userId: number, data: Partial<JournalEntryItem>): Promise<JournalEntryItem> {
  const date = data.date || new Date().toISOString().split('T')[0];
  const entryType = data.entryType || 'daily_checkin';

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [existing] = await db
        .select()
        .from(schema.journalEntries)
        .where(
          and(
            eq(schema.journalEntries.userId, userId),
            eq(schema.journalEntries.date, date),
            eq(schema.journalEntries.entryType, entryType)
          )
        );

      if (existing) {
        const [updated] = await db
          .update(schema.journalEntries)
          .set({
            energyScore: data.energyScore,
            moodScore: data.moodScore,
            focusScore: data.focusScore,
            workedWell: data.workedWell || '',
            nextStep: data.nextStep || '',
            difficulties: data.difficulties || '',
            notes: data.notes || '',
            reflectionEasier: data.reflectionEasier || '',
            reflectionAvoid: data.reflectionAvoid || '',
          })
          .where(eq(schema.journalEntries.id, existing.id))
          .returning();

        return {
          ...updated,
          entryType: updated.entryType as any,
          energyScore: updated.energyScore || 3,
          moodScore: updated.moodScore || 3,
          focusScore: updated.focusScore || 3,
          workedWell: updated.workedWell || '',
          nextStep: updated.nextStep || '',
          difficulties: updated.difficulties || undefined,
          notes: updated.notes || undefined,
          reflectionEasier: updated.reflectionEasier || undefined,
          reflectionAvoid: updated.reflectionAvoid || undefined,
          createdAt: updated.createdAt.toISOString(),
        };
      } else {
        const [created] = await db
          .insert(schema.journalEntries)
          .values({
            userId,
            cycleId: data.cycleId || null,
            date,
            entryType,
            energyScore: data.energyScore || 3,
            moodScore: data.moodScore || 3,
            focusScore: data.focusScore || 3,
            workedWell: data.workedWell || '',
            nextStep: data.nextStep || '',
            difficulties: data.difficulties || '',
            notes: data.notes || '',
            reflectionEasier: data.reflectionEasier || '',
            reflectionAvoid: data.reflectionAvoid || '',
          })
          .returning();

        return {
          ...created,
          entryType: created.entryType as any,
          energyScore: created.energyScore || 3,
          moodScore: created.moodScore || 3,
          focusScore: created.focusScore || 3,
          workedWell: created.workedWell || '',
          nextStep: created.nextStep || '',
          difficulties: created.difficulties || undefined,
          notes: created.notes || undefined,
          reflectionEasier: created.reflectionEasier || undefined,
          reflectionAvoid: created.reflectionAvoid || undefined,
          createdAt: created.createdAt.toISOString(),
        };
      }
    } catch {
      // fallback
    }
  }

  let entry = memStore.journalEntries.find(
    (j) => j.userId === userId && j.date === date && j.entryType === entryType
  );
  if (entry) {
    Object.assign(entry, data);
    return entry;
  }

  const id = memStore.journalEntries.length + 1;
  const newEntry: JournalEntryItem = {
    id,
    userId,
    cycleId: data.cycleId || null,
    date,
    entryType,
    energyScore: data.energyScore || 3,
    moodScore: data.moodScore || 3,
    focusScore: data.focusScore || 3,
    workedWell: data.workedWell || '',
    nextStep: data.nextStep || '',
    difficulties: data.difficulties || '',
    notes: data.notes || '',
    reflectionEasier: data.reflectionEasier || '',
    reflectionAvoid: data.reflectionAvoid || '',
    createdAt: new Date().toISOString(),
  };
  memStore.journalEntries.push(newEntry);
  return newEntry;
}

// -------------------------------------------------------------
// FINANCE TRANSACTIONS & BUDGETS
// -------------------------------------------------------------
export async function getFinanceTransactions(
  userId: number,
  filter?: { monthYear?: string; category?: string; type?: string; search?: string }
): Promise<FinanceTransactionItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const conditions = [eq(schema.financeTransactions.userId, userId)];
      const list = await db
        .select()
        .from(schema.financeTransactions)
        .where(and(...conditions))
        .orderBy(desc(schema.financeTransactions.date), desc(schema.financeTransactions.id));

      let results: FinanceTransactionItem[] = list.map((tx) => ({
        ...tx,
        type: tx.type as any,
        status: tx.status as any,
        source: tx.source as any,
        notes: tx.notes || undefined,
        dueDate: tx.dueDate || undefined,
        currentInstallment: tx.currentInstallment || undefined,
        totalInstallments: tx.totalInstallments || undefined,
        recurrenceInterval: tx.recurrenceInterval || undefined,
        sheetsRowId: tx.sheetsRowId || null,
        createdAt: tx.createdAt.toISOString(),
      }));

      if (filter?.monthYear) {
        results = results.filter((tx) => tx.date.startsWith(filter.monthYear!));
      }
      if (filter?.category && filter.category !== 'todas') {
        results = results.filter((tx) => tx.category === filter.category);
      }
      if (filter?.type && filter.type !== 'todos') {
        results = results.filter((tx) => tx.type === filter.type);
      }
      if (filter?.search) {
        const q = filter.search.toLowerCase();
        results = results.filter((tx) => tx.description.toLowerCase().includes(q));
      }

      return results;
    } catch {
      // fallback
    }
  }

  let list = memStore.financeTransactions.filter((tx) => tx.userId === userId);
  if (filter?.monthYear) {
    list = list.filter((tx) => tx.date.startsWith(filter.monthYear!));
  }
  if (filter?.category && filter.category !== 'todas') {
    list = list.filter((tx) => tx.category === filter.category);
  }
  if (filter?.type && filter.type !== 'todos') {
    list = list.filter((tx) => tx.type === filter.type);
  }
  if (filter?.search) {
    const q = filter.search.toLowerCase();
    list = list.filter((tx) => tx.description.toLowerCase().includes(q));
  }
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

export async function createFinanceTransaction(
  userId: number,
  data: Partial<FinanceTransactionItem>
): Promise<FinanceTransactionItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [tx] = await db
        .insert(schema.financeTransactions)
        .values({
          userId,
          type: data.type || 'expense',
          description: data.description!,
          amountCents: data.amountCents || 0,
          date: data.date || new Date().toISOString().split('T')[0],
          category: data.category || 'outros',
          paymentMethod: data.paymentMethod || 'pix',
          accountWallet: data.accountWallet || 'Principal',
          isRecurring: data.isRecurring || false,
          recurrenceInterval: data.recurrenceInterval || 'mensal',
          isInstallment: data.isInstallment || false,
          currentInstallment: data.currentInstallment || 1,
          totalInstallments: data.totalInstallments || 1,
          status: data.status || 'paid',
          dueDate: data.dueDate || null,
          notes: data.notes || '',
          source: data.source || 'web',
          syncedToSheets: false,
        })
        .returning();

      return {
        ...tx,
        type: tx.type as any,
        status: tx.status as any,
        source: tx.source as any,
        createdAt: tx.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const id = memStore.financeTransactions.length + 1;
  const newTx: FinanceTransactionItem = {
    id,
    userId,
    type: data.type || 'expense',
    description: data.description!,
    amountCents: data.amountCents || 0,
    date: data.date || new Date().toISOString().split('T')[0],
    category: data.category || 'outros',
    paymentMethod: data.paymentMethod || 'pix',
    accountWallet: data.accountWallet || 'Principal',
    isRecurring: data.isRecurring || false,
    recurrenceInterval: data.recurrenceInterval || 'mensal',
    isInstallment: data.isInstallment || false,
    currentInstallment: data.currentInstallment || 1,
    totalInstallments: data.totalInstallments || 1,
    status: data.status || 'paid',
    dueDate: data.dueDate,
    notes: data.notes || '',
    source: data.source || 'web',
    syncedToSheets: false,
    createdAt: new Date().toISOString(),
  };
  memStore.financeTransactions.push(newTx);
  return newTx;
}

/** Um lançamento da pessoa pelo id (usado pelo preenchimento automático). */
export async function getFinanceTransactionById(userId: number, txId: number): Promise<FinanceTransactionItem | null> {
  if (!Number.isInteger(txId)) return null;
  if (await checkDb()) {
    try {
      const [tx] = await db
        .select()
        .from(schema.financeTransactions)
        .where(and(eq(schema.financeTransactions.id, txId), eq(schema.financeTransactions.userId, userId)));
      if (!tx) return null;
      return { ...tx, type: tx.type as any, status: tx.status as any, source: tx.source as any, createdAt: tx.createdAt.toISOString() } as FinanceTransactionItem;
    } catch {
      // fallback
    }
  }
  return memStore.financeTransactions.find((t) => t.id === txId && t.userId === userId) || null;
}

/** Edita um lançamento da própria pessoa (datas, valores e situação livres). Só os campos permitidos. */
export async function updateFinanceTransaction(txId: number, userId: number, raw: Partial<FinanceTransactionItem>): Promise<FinanceTransactionItem | null> {
  const ymd = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
  const patch: Record<string, unknown> = {};
  if (raw.type === 'income' || raw.type === 'expense') patch.type = raw.type;
  if (typeof raw.description === 'string' && raw.description.trim()) patch.description = raw.description.trim().slice(0, 200);
  if (Number.isFinite(raw.amountCents) && Number(raw.amountCents) >= 0) patch.amountCents = Math.round(Number(raw.amountCents));
  if (ymd(raw.date)) patch.date = raw.date;
  if ('dueDate' in raw) patch.dueDate = ymd(raw.dueDate) || null;
  if (typeof raw.category === 'string' && raw.category) patch.category = raw.category;
  if (typeof raw.paymentMethod === 'string' && raw.paymentMethod) patch.paymentMethod = raw.paymentMethod;
  if (typeof raw.accountWallet === 'string') patch.accountWallet = raw.accountWallet.slice(0, 60);
  if (['paid', 'pending', 'overdue', 'received'].includes(String(raw.status))) patch.status = raw.status;
  if (typeof raw.isRecurring === 'boolean') patch.isRecurring = raw.isRecurring;
  if (typeof raw.notes === 'string') patch.notes = raw.notes.slice(0, 500);
  if (!Object.keys(patch).length) return null;
  if (await checkDb()) {
    try {
      const [tx] = await db
        .update(schema.financeTransactions)
        .set(patch)
        .where(and(eq(schema.financeTransactions.id, txId), eq(schema.financeTransactions.userId, userId)))
        .returning();
      if (!tx) return null;
      return { ...tx, type: tx.type as any, status: tx.status as any, source: tx.source as any, createdAt: tx.createdAt.toISOString() } as FinanceTransactionItem;
    } catch (e) {
      console.error('[finanças] editar', e);
    }
  }
  const tx = memStore.financeTransactions.find((t) => t.id === txId && t.userId === userId);
  if (!tx) return null;
  Object.assign(tx, patch);
  return tx;
}

export async function deleteFinanceTransaction(txId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db
        .delete(schema.financeTransactions)
        .where(
          and(
            eq(schema.financeTransactions.id, txId),
            eq(schema.financeTransactions.userId, userId)
          )
        );
      return true;
    } catch {
      // fallback
    }
  }
  memStore.financeTransactions = memStore.financeTransactions.filter(
    (tx) => !(tx.id === txId && tx.userId === userId)
  );
  return true;
}

// -------------------------------------------------------------
// AFFILIATE SYSTEM
// -------------------------------------------------------------
export async function getAffiliateData(userId: number, userReferralCode: string): Promise<{
  stats: any;
  commissions: AffiliateCommissionItem[];
  referrals: AffiliateReferralItem[];
  withdrawals: any[];
}> {
  const isDb = await checkDb();
  let referralsList: any[] = [];
  let commissionsList: any[] = [];

  if (isDb) {
    try {
      referralsList = await db
        .select()
        .from(schema.affiliateReferrals)
        .where(eq(schema.affiliateReferrals.affiliateUserId, userId));

      commissionsList = await db
        .select()
        .from(schema.affiliateCommissions)
        .where(eq(schema.affiliateCommissions.affiliateUserId, userId))
        .orderBy(desc(schema.affiliateCommissions.id));
    } catch {
      // fallback
    }
  } else {
    referralsList = memStore.affiliateReferrals.filter((r) => r.affiliateUserId === userId);
    commissionsList = memStore.affiliateCommissions.filter((c) => c.affiliateUserId === userId);
  }

  const totalClicks = referralsList.reduce((acc, r) => acc + (r.clickCount || 1), 0);
  const totalReferrals = referralsList.length;
  // assinaturas ativas = indicações DIRETAS (nível 1) com comissão aprovada/paga
  const activeSubscriptions = commissionsList.filter(
    (c) => (c.level ?? 1) === 1 && (c.status === 'approved' || c.status === 'paid')
  ).length;

  const pendingCommissionCents = commissionsList
    .filter((c) => c.status === 'pending')
    .reduce((acc, c) => acc + c.commissionCents, 0);

  const approvedCommissionCents = commissionsList
    .filter((c) => c.status === 'approved')
    .reduce((acc, c) => acc + c.commissionCents, 0);

  const paidCommissionCents = commissionsList
    .filter((c) => c.status === 'paid')
    .reduce((acc, c) => acc + c.commissionCents, 0);

  // Calculate withdrawals
  let userWithdrawals: any[] = [];
  if (isDb) {
    try {
      userWithdrawals = await db
        .select()
        .from(schema.affiliateWithdrawals)
        .where(eq(schema.affiliateWithdrawals.affiliateUserId, userId))
        .orderBy(desc(schema.affiliateWithdrawals.id));
    } catch {}
  } else {
    userWithdrawals = memStore.affiliateWithdrawals.filter((w) => w.affiliateUserId === userId);
  }

  const withdrawnOrPendingCents = userWithdrawals
    .filter((w) => w.status === 'pending' || w.status === 'approved' || w.status === 'paid')
    .reduce((acc, w) => acc + w.amountCents, 0);

  // Vendas de equipes (60% do criador) entram na mesma carteira das comissões.
  let teamEarningsCents = 0;
  try {
    const { getTeamEarningsTotal } = await import('./community-db.js');
    teamEarningsCents = await getTeamEarningsTotal(userId);
  } catch {
    teamEarningsCents = 0;
  }
  const availableBalanceCents = Math.max(0, approvedCommissionCents + teamEarningsCents - withdrawnOrPendingCents);

  return {
    stats: {
      referralCode: userReferralCode,
      referralLink: `/vendas?ref=${userReferralCode}`,
      totalClicks,
      totalReferrals,
      activeSubscriptions,
      commissionRatePercent: COMMISSION_DIRECT_PERCENT,
      commissionTotalPercent: COMMISSION_TOTAL_PERCENT,
      pendingCommissionCents,
      approvedCommissionCents,
      teamEarningsCents,
      paidCommissionCents,
      availableBalanceCents,
    },
    commissions: commissionsList.map((c) => ({
      ...c,
      status: c.status as any,
      payoutStatus: (c.payoutStatus || 'manual') as any,
      createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    })),
    referrals: referralsList.map((r) => ({
      ...r,
      status: r.status as any,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })),
    withdrawals: userWithdrawals.map((w) => ({
      ...w,
      requestedAt: w.requestedAt instanceof Date ? w.requestedAt.toISOString() : w.requestedAt,
      processedAt: w.processedAt instanceof Date ? w.processedAt.toISOString() : w.processedAt,
    })),
  };
}

export async function recordAffiliateClick(referralCode: string, ip?: string, ua?: string) {
  const code = referralCode.trim().toUpperCase();
  const isDb = await checkDb();
  let ownerId: number | null = null;

  if (isDb) {
    try {
      const [owner] = await db.select().from(schema.users).where(eq(schema.users.referralCode, code));
      if (owner) ownerId = owner.id;
    } catch {}
  } else {
    const owner = memStore.users.find((u) => u.referralCode === code);
    if (owner) ownerId = owner.id;
  }

  if (!ownerId) return false;

  if (isDb) {
    try {
      await db.insert(schema.affiliateReferrals).values({
        affiliateUserId: ownerId,
        referralCode: code,
        ipAddress: ip || null,
        userAgent: ua ? ua.slice(0, 200) : null,
        clickCount: 1,
        status: 'active',
      });
      return true;
    } catch {}
  }

  memStore.affiliateReferrals.push({
    id: memStore.affiliateReferrals.length + 1,
    affiliateUserId: ownerId,
    referralCode: code,
    ipAddress: ip || null,
    userAgent: ua ? ua.slice(0, 200) : null,
    clickCount: 1,
    status: 'active',
    createdAt: new Date().toISOString(),
  });
  return true;
}

// -------------------------------------------------------------
// INTEGRATIONS CONFIG
// -------------------------------------------------------------
export async function getIntegrationsConfig(userId: number): Promise<IntegrationsConfigItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [config] = await db
        .select()
        .from(schema.integrationsConfig)
        .where(eq(schema.integrationsConfig.userId, userId));
      if (config) {
        return {
          userId,
          whatsappPhone: config.whatsappPhone || undefined,
          whatsappStatus: config.whatsappStatus as any,
          sheetsStatus: config.sheetsStatus as any,
          sheetsSpreadsheetId: config.sheetsSpreadsheetId || undefined,
          sheetsSpreadsheetName: config.sheetsSpreadsheetName || 'Ritmo - Finanças Pessoais',
          sheetsAutoSync: config.sheetsAutoSync,
          remindersConfig: JSON.parse(config.remindersConfig || '{}'),
        };
      }
    } catch {}
  }

  const existing = memStore.integrations.find((i) => i.userId === userId);
  if (existing) return existing;

  const defaultConfig: IntegrationsConfigItem = {
    userId,
    whatsappStatus: 'disconnected',
    sheetsStatus: 'disconnected',
    sheetsSpreadsheetName: 'Ritmo - Finanças Pessoais',
    sheetsAutoSync: true,
    remindersConfig: {
      tasks: true,
      habits: true,
      financeDue: true,
      weeklyReview: true,
    },
  };
  memStore.integrations.push(defaultConfig);
  return defaultConfig;
}

export async function updateIntegrationsConfig(userId: number, updates: Partial<IntegrationsConfigItem>) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const patch: any = { ...updates, updatedAt: new Date() };
      if (updates.remindersConfig) {
        patch.remindersConfig = JSON.stringify(updates.remindersConfig);
      }
      await db
        .insert(schema.integrationsConfig)
        .values({
          userId,
          whatsappPhone: updates.whatsappPhone,
          whatsappStatus: updates.whatsappStatus || 'disconnected',
          sheetsStatus: updates.sheetsStatus || 'disconnected',
          sheetsSpreadsheetId: updates.sheetsSpreadsheetId,
          sheetsSpreadsheetName: updates.sheetsSpreadsheetName || 'Ritmo - Finanças Pessoais',
          sheetsAutoSync: updates.sheetsAutoSync ?? true,
          remindersConfig: JSON.stringify(updates.remindersConfig || {}),
        })
        .onConflictDoUpdate({
          target: schema.integrationsConfig.userId,
          set: patch,
        });
    } catch {}
  }

  let existing = memStore.integrations.find((i) => i.userId === userId);
  if (!existing) {
    existing = {
      userId,
      whatsappStatus: 'disconnected',
      sheetsStatus: 'disconnected',
      sheetsSpreadsheetName: 'Ritmo - Finanças Pessoais',
      sheetsAutoSync: true,
      remindersConfig: {
        tasks: true,
        habits: true,
        financeDue: true,
        weeklyReview: true,
      },
      ...updates,
    };
    memStore.integrations.push(existing);
  } else {
    Object.assign(existing, updates);
  }
  return existing;
}

// -------------------------------------------------------------
// PASSWORD RECOVERY / RESET
// -------------------------------------------------------------
// Recuperação de senha: o código de 6 dígitos nunca é guardado em texto (só um hash ligado ao usuário),
// vale por 1 hora, só o código MAIS RECENTE funciona e 5 tentativas erradas o invalidam.
const RESET_TTL_MS = 60 * 60 * 1000;
const RESET_MAX_ATTEMPTS = 5;
const RESET_MAX_REQUESTS_PER_HOUR = 3;
const GENERIC_RESET_ERROR = 'Código inválido ou expirado. Solicite um novo código.';

function hashResetCode(userId: number, code: string): string {
  return crypto.createHash('sha256').update(`${userId}:${code}:${process.env.JWT_SECRET || ''}`).digest('hex');
}

/**
 * Cria um pedido de recuperação. NUNCA revela se o e-mail existe: para e-mail desconhecido ou
 * pedido em excesso devolve sucesso com `send: false` (nada é enviado).
 */
export async function createPasswordResetRequest(email: string) {
  const cleanEmail = email.toLowerCase().trim();
  const user = await findUserByEmail(cleanEmail);
  if (!user) return { success: true, send: false as const };

  const code = String(crypto.randomInt(100000, 1000000)); // aleatoriedade criptográfica
  const token = 'rst_' + crypto.randomBytes(12).toString('hex');
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);
  const row = { userId: user.id, email: cleanEmail, code: hashResetCode(user.id, code), token, expiresAt, used: false, attempts: 0 };

  const isDb = await checkDb();
  if (isDb) {
    try {
      const open = await db
        .select({ id: schema.passwordResetTokens.id })
        .from(schema.passwordResetTokens)
        .where(and(eq(schema.passwordResetTokens.userId, user.id), gte(schema.passwordResetTokens.expiresAt, new Date())));
      if (open.length >= RESET_MAX_REQUESTS_PER_HOUR) return { success: true, send: false as const };
      await db.update(schema.passwordResetTokens).set({ used: true }).where(and(eq(schema.passwordResetTokens.userId, user.id), eq(schema.passwordResetTokens.used, false)));
      await db.insert(schema.passwordResetTokens).values(row);
      return { success: true, send: true as const, code, email: cleanEmail, userName: user.name };
    } catch {
      // cai para a memória
    }
  }

  const live = memStore.passwordResetTokens.filter((t: any) => t.userId === user.id && new Date(t.expiresAt).getTime() > Date.now());
  if (live.length >= RESET_MAX_REQUESTS_PER_HOUR) return { success: true, send: false as const };
  for (const t of memStore.passwordResetTokens as any[]) if (t.userId === user.id) t.used = true;
  memStore.passwordResetTokens.push({ id: memStore.passwordResetTokens.length + 1, ...row, expiresAt: expiresAt.toISOString(), createdAt: new Date().toISOString() });
  return { success: true, send: true as const, code, email: cleanEmail, userName: user.name };
}

/** Troca a senha. Exige o E-MAIL e o código; erro sempre genérico (não diz se o e-mail existe). */
export async function resetPasswordWithToken(email: string, code: string, newPasswordHash: string) {
  const cleanEmail = String(email || '').toLowerCase().trim();
  const cleanCode = String(code || '').trim();
  const user = await findUserByEmail(cleanEmail);
  if (!user) return { success: false, error: GENERIC_RESET_ERROR };

  const isDb = await checkDb();
  let record: any = null;
  if (isDb) {
    try {
      const [r] = await db
        .select()
        .from(schema.passwordResetTokens)
        .where(and(eq(schema.passwordResetTokens.userId, user.id), eq(schema.passwordResetTokens.used, false)))
        .orderBy(desc(schema.passwordResetTokens.id))
        .limit(1);
      record = r || null;
    } catch {
      // cai para a memória
    }
  }
  const useMem = !isDb;
  if (useMem) {
    record = (memStore.passwordResetTokens as any[]).filter((t) => t.userId === user.id && !t.used).sort((a, b) => b.id - a.id)[0] || null;
  }
  if (!record) return { success: false, error: GENERIC_RESET_ERROR };

  const markUsed = async () => {
    if (isDb) {
      try {
        await db.update(schema.passwordResetTokens).set({ used: true }).where(eq(schema.passwordResetTokens.id, record.id));
      } catch {}
    }
    const m = (memStore.passwordResetTokens as any[]).find((t) => t.id === record.id);
    if (m) m.used = true;
  };

  if (new Date(record.expiresAt).getTime() < Date.now() || (record.attempts || 0) >= RESET_MAX_ATTEMPTS) {
    await markUsed();
    return { success: false, error: GENERIC_RESET_ERROR };
  }

  const expected = Buffer.from(String(record.code), 'utf8');
  const given = Buffer.from(hashResetCode(user.id, cleanCode), 'utf8');
  const match = expected.length === given.length && crypto.timingSafeEqual(expected, given);
  if (!match) {
    const attempts = (record.attempts || 0) + 1;
    if (isDb) {
      try {
        await db.update(schema.passwordResetTokens).set({ attempts, used: attempts >= RESET_MAX_ATTEMPTS }).where(eq(schema.passwordResetTokens.id, record.id));
      } catch {}
    }
    const m = (memStore.passwordResetTokens as any[]).find((t) => t.id === record.id);
    if (m) {
      m.attempts = attempts;
      if (attempts >= RESET_MAX_ATTEMPTS) m.used = true;
    }
    return { success: false, error: GENERIC_RESET_ERROR };
  }

  await updateUserRecord(user.id, { passwordHash: newPasswordHash });
  // invalida qualquer outro código pendente desta pessoa
  if (isDb) {
    try {
      await db.update(schema.passwordResetTokens).set({ used: true }).where(eq(schema.passwordResetTokens.userId, user.id));
    } catch {}
  }
  for (const t of memStore.passwordResetTokens as any[]) if (t.userId === user.id) t.used = true;
  return { success: true, message: 'Senha atualizada com sucesso!' };
}

// -------------------------------------------------------------
// CHECKOUT, SUBSCRIPTION & PAYMENTS
// -------------------------------------------------------------
export async function validateCoupon(code: string) {
  const cleanCode = code.trim().toUpperCase();
  const isDb = await checkDb();
  let coupon: any = null;

  if (isDb) {
    try {
      const [c] = await db
        .select()
        .from(schema.coupons)
        .where(and(eq(schema.coupons.code, cleanCode), eq(schema.coupons.active, true)));
      coupon = c;
    } catch {}
  } else {
    coupon = memStore.coupons.find((c) => c.code === cleanCode && c.active);
  }

  if (!coupon) {
    return { valid: false, error: 'Cupom inválido ou expirado.' };
  }
  const todayBR = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  if (coupon.expiresAt && String(coupon.expiresAt).slice(0, 10) < todayBR) {
    return { valid: false, error: 'Cupom expirado.' };
  }
  if (coupon.maxUses && (coupon.usedCount || 0) >= coupon.maxUses) {
    return { valid: false, error: 'Este cupom atingiu o limite de usos.' };
  }

  return {
    valid: true,
    code: coupon.code,
    discountPercent: coupon.discountPercent || 0,
    discountCents: coupon.discountCents || 0,
  };
}

export async function createCheckoutPayment(
  userId: number,
  paymentMethod: 'pix' | 'credit_card',
  couponCode?: string
) {
  const basePriceCents = 3990; // R$ 39,90
  let discountCents = 0;
  let appliedCoupon: string | null = null;

  if (couponCode) {
    const couponRes = await validateCoupon(couponCode);
    if (couponRes.valid) {
      appliedCoupon = couponRes.code || null;
      if (couponRes.discountPercent && couponRes.discountPercent > 0) {
        discountCents = Math.round((basePriceCents * couponRes.discountPercent) / 100);
      } else if (couponRes.discountCents && couponRes.discountCents > 0) {
        discountCents = couponRes.discountCents;
      }
    }
  }

  const finalAmountCents = Math.max(100, basePriceCents - discountCents);
  const orderReference = `ORD-RTM-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const user = await findUserById(userId);
  const payerEmail = user?.email || 'cliente@meu-ritmo.netlify.app';

  let pixQrCode: string | undefined;
  let pixCopiaECola: string | undefined;
  let invoiceUrl: string | undefined;
  let providerPaymentId: string | undefined;
  let isSimulated = true;

  if (isMercadoPagoConfigured()) {
    if (paymentMethod === 'pix') {
      const mp = await createRealPixPayment({
        orderReference,
        amountCents: finalAmountCents,
        description: 'Assinatura Ritmo PRO — mensal',
        payerEmail,
      });
      if (mp.success) {
        pixCopiaECola = mp.pixCopiaECola;
        pixQrCode = mp.pixQrCodeBase64 ? `data:image/png;base64,${mp.pixQrCodeBase64}` : undefined;
        providerPaymentId = mp.mpPaymentId;
        isSimulated = false;
      } else {
        console.error('[mercadopago] Falha ao criar pagamento Pix real, caindo para modo simulado:', mp.error);
      }
    } else {
      const appUrl = process.env.URL || process.env.DEPLOY_URL || 'http://localhost:3000';
      const mp = await createCardCheckoutPreference({
        orderReference,
        amountCents: finalAmountCents,
        description: 'Assinatura Ritmo PRO — mensal',
        payerEmail,
        successUrl: `${appUrl}/checkout?pagamento=sucesso`,
        failureUrl: `${appUrl}/checkout?pagamento=falha`,
      });
      if (mp.success) {
        invoiceUrl = mp.initPoint;
        providerPaymentId = mp.preferenceId;
        isSimulated = false;
      } else {
        console.error('[mercadopago] Falha ao criar preferência de checkout real, caindo para modo simulado:', mp.error);
      }
    }
  }

  // Modo simulado — só é usado quando o Mercado Pago não está configurado, ou
  // se a chamada real falhou. Sempre marcado com isSimulated=true para a
  // interface deixar isso visível ao usuário.
  if (isSimulated) {
    pixCopiaECola =
      pixCopiaECola ||
      `00020126580014br.gov.bcb.pix0136SIMULADO-${orderReference}5204000053039865405${(finalAmountCents / 100).toFixed(2)}5802BR5913Ritmo Foco6009Sao Paulo62140510${orderReference.slice(-10)}6304ABCD`;
    pixQrCode =
      pixQrCode ||
      `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220"><rect width="220" height="220" fill="white"/><text x="50%" y="40%" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#b45309" font-weight="bold">MODO DEMONSTRAÇÃO</text><text x="50%" y="55%" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#0f172a" font-weight="bold">PIX RITMO PRO</text><text x="50%" y="70%" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#10b981" font-weight="bold">R$ ${(finalAmountCents / 100).toFixed(2).replace('.', ',')}</text></svg>`;
    invoiceUrl = invoiceUrl || `#fatura-${orderReference}`;
  }

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [newPayment] = await db
        .insert(schema.payments)
        .values({
          userId,
          orderReference,
          amountCents: finalAmountCents,
          discountCents,
          couponCode: appliedCoupon,
          status: 'pending',
          paymentMethod,
          pixQrCode,
          pixCopiaECola,
          invoiceUrl,
          providerPaymentId,
          isSimulated,
        })
        .returning();
      return newPayment;
    } catch {}
  }

  const newPayment = {
    id: memStore.payments.length + 1,
    userId,
    orderReference,
    amountCents: finalAmountCents,
    discountCents,
    couponCode: appliedCoupon,
    status: 'pending',
    paymentMethod,
    paidAt: null,
    pixQrCode,
    pixCopiaECola,
    invoiceUrl,
    providerPaymentId,
    isSimulated,
    createdAt: new Date().toISOString(),
  };
  memStore.payments.push(newPayment);
  return newPayment;
}

// Confere o status real de um pagamento direto na API do Mercado Pago (chamado
// pelo webhook e pelo botão "Verificar pagamento" na tela de checkout).
// Só ativa a assinatura se o Mercado Pago confirmar 'approved' — nunca confia
// apenas no que o cliente/navegador envia.
export async function checkRealPaymentStatus(orderReference: string) {
  const isDb = await checkDb();
  let payment: any = null;

  if (isDb) {
    try {
      const [p] = await db.select().from(schema.payments).where(eq(schema.payments.orderReference, orderReference));
      payment = p;
    } catch {}
  } else {
    payment = memStore.payments.find((p) => p.orderReference === orderReference);
  }

  if (!payment) return { success: false, error: 'Pagamento não encontrado.' };
  if (payment.isSimulated) return { success: false, error: 'Este pedido é simulado — use a confirmação de demonstração.' };
  if (payment.status === 'paid') return { success: true, alreadyPaid: true, message: 'Pagamento já confirmado anteriormente.' };
  if (!payment.providerPaymentId) return { success: false, error: 'Pedido sem referência de pagamento no Mercado Pago.' };

  const mp = await fetchMercadoPagoPayment(payment.providerPaymentId);
  if (!mp.success) return { success: false, error: mp.error };

  if (mp.status === 'approved') {
    return confirmCheckoutPayment(orderReference);
  }

  return { success: false, pending: true, status: mp.status, message: 'Pagamento ainda não foi aprovado pelo Mercado Pago.' };
}

export async function confirmCheckoutPayment(orderReference: string) {
  const isDb = await checkDb();
  let payment: any = null;

  if (isDb) {
    try {
      const [p] = await db
        .select()
        .from(schema.payments)
        .where(eq(schema.payments.orderReference, orderReference));
      payment = p;
    } catch {}
  } else {
    payment = memStore.payments.find((p) => p.orderReference === orderReference);
  }

  if (!payment) {
    return { success: false, error: 'Pagamento não encontrado.' };
  }

  // Idempotência: webhook, polling e reenvios do Mercado Pago podem chegar juntos.
  // Só o primeiro que conseguir marcar como 'paid' segue; os demais retornam sem repetir nada
  // (evita assinatura duplicada e comissão duplicada).
  if (payment.status === 'paid') {
    return { success: true, alreadyPaid: true, message: 'Pagamento já confirmado anteriormente.', payment };
  }

  const now = new Date();

  // 1. Marca como pago de forma atômica (só se ainda não estiver pago)
  if (isDb) {
    try {
      const claimed = await db
        .update(schema.payments)
        .set({ status: 'paid', paidAt: now })
        .where(and(eq(schema.payments.orderReference, orderReference), ne(schema.payments.status, 'paid')))
        .returning();
      if (claimed.length === 0) {
        return { success: true, alreadyPaid: true, message: 'Pagamento já confirmado anteriormente.', payment };
      }
    } catch {}
  }
  payment.status = 'paid';
  payment.paidAt = now.toISOString();

  // Compra de acesso a uma equipe: libera o acesso e registra o repasse (40% plataforma / 60% criador).
  // Não mexe na assinatura do Ritmo nem gera comissão de afiliado.
  if (payment.kind === 'team') {
    const { finalizeTeamPurchase } = await import('./community-db.js');
    await finalizeTeamPurchase(payment);
    return { success: true, payment, message: 'Pagamento confirmado! Sua assinatura do Ritus foi liberada.' };
  }

  // Renovação: soma 30 dias ao que sobrou da assinatura (ou a partir de hoje se já venceu)
  const userBefore = await findUserById(payment.userId);
  const renewalDate = nextRenewalDate(userBefore?.subscriptionRenewalDate, now);

  // Cupom: contabiliza o uso só quando o pagamento é confirmado
  if (payment.couponCode) {
    const code = String(payment.couponCode).toUpperCase();
    if (isDb) {
      try {
        await db.update(schema.coupons).set({ usedCount: sql`${schema.coupons.usedCount} + 1` }).where(eq(schema.coupons.code, code));
      } catch {}
    } else {
      const c = memStore.coupons.find((x: any) => x.code === code);
      if (c) c.usedCount = (c.usedCount || 0) + 1;
    }
  }

  // 2. Activate user subscription
  const user = await findUserById(payment.userId);
  if (user) {
    await updateUserRecord(user.id, {
      subscriptionStatus: 'active',
      subscriptionRenewalDate: renewalDate,
    });

    // 3. Update or create subscriptions record
    if (isDb) {
      try {
        const [existingSub] = await db.select().from(schema.subscriptions).where(eq(schema.subscriptions.userId, user.id));
        if (existingSub) {
          await db
            .update(schema.subscriptions)
            .set({ status: 'active', amountCents: payment.amountCents, renewalDate, updatedAt: new Date() })
            .where(eq(schema.subscriptions.id, existingSub.id));
        } else {
          await db.insert(schema.subscriptions).values({
            userId: user.id,
            plan: 'pro_monthly',
            amountCents: payment.amountCents,
            status: 'active',
            provider: payment.paymentMethod === 'pix' ? 'pix_mercadopago' : 'card_mercadopago',
            renewalDate,
          });
        }
      } catch {}
    } else {
      const sub = memStore.subscriptions.find((s) => s.userId === user.id);
      if (sub) {
        sub.status = 'active';
        sub.renewalDate = renewalDate;
      } else {
        memStore.subscriptions.push({
          id: memStore.subscriptions.length + 1,
          userId: user.id,
          plan: 'pro_monthly',
          amountCents: payment.amountCents,
          status: 'active',
          provider: payment.paymentMethod === 'pix' ? 'pix_mercadopago' : 'card_mercadopago',
          renewalDate,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        });
      }
    }

    // 4. Comissões em rede: 25% nível 1 + 10% distribuídos até o nível 4 (ver commission-plan.ts)
    if (user.referredBy) {
      // sobe a cadeia de indicadores a partir de quem pagou (para ao achar ciclo ou código inexistente)
      const upline: number[] = [];
      const seen = new Set<number>([user.id]);
      let code: string | null | undefined = user.referredBy;
      for (let i = 0; i < MAX_COMMISSION_LEVELS && code; i++) {
        const ref: any = await findUserByReferralCode(code);
        if (!ref || seen.has(ref.id)) break;
        upline.push(ref.id);
        seen.add(ref.id);
        code = ref.referredBy;
      }

      const chain = calculateCommissionChain({
        payerUserId: user.id,
        baseAmountCents: payment.amountCents,
        upline,
      });

      for (const c of chain) {
        const notes =
          c.level === 1
            ? `Comissão de ${c.ratePercent}% (nível 1) gerada pela assinatura do indicado.`
            : `Comissão de ${c.ratePercent}% (nível ${c.level}) gerada pela rede.`;

        if (isDb) {
          try {
            await db.insert(schema.affiliateCommissions).values({
              affiliateUserId: c.affiliateUserId,
              referredUserId: user.id,
              orderReference: payment.orderReference,
              baseAmountCents: payment.amountCents,
              commissionRatePercent: c.ratePercent,
              level: c.level,
              commissionCents: c.commissionCents,
              status: 'approved',
              payoutStatus: 'manual',
              notes,
            });
          } catch {}
        }

        if (
          !memStore.affiliateCommissions.some(
            (x: any) => x.orderReference === payment.orderReference && x.affiliateUserId === c.affiliateUserId
          )
        )
          memStore.affiliateCommissions.push({
            id: memStore.affiliateCommissions.length + 1,
            affiliateUserId: c.affiliateUserId,
            referredUserId: user.id,
            orderReference: payment.orderReference,
            baseAmountCents: payment.amountCents,
            commissionRatePercent: c.ratePercent,
            level: c.level,
            commissionCents: c.commissionCents,
            status: 'approved',
            payoutStatus: 'manual',
            notes,
            createdAt: now.toISOString(),
          });
      }
    }
  }

  if (user) {
    sendPaymentConfirmationEmail(user.email, user.name, payment.amountCents, renewalDate).catch(() => {});
  }

  return {
    success: true,
    message: 'Pagamento confirmado com sucesso! Sua assinatura PRO está ativa por 30 dias.',
    payment,
    renewalDate,
  };
}

/**
 * Estorno: quando um pagamento é reembolsado ('refunded') ou contestado ('reversed' = chargeback),
 * reverte TODAS as comissões geradas por aquele pedido (nível 1 a 4). Idempotente: rodar de novo
 * não altera nada. Comissão já PAGA ao afiliado não muda de status, só recebe um aviso para o
 * administrador descontar de saques futuros.
 */
export async function reverseCommissionsForOrder(
  orderReference: string,
  newStatus: 'refunded' | 'reversed' = 'refunded'
): Promise<{ reversed: number; alreadyPaid: number }> {
  const isDb = await checkDb();
  const stamp = new Date().toISOString().slice(0, 10);
  const note =
    newStatus === 'refunded'
      ? `Estornada em ${stamp}: pagamento reembolsado.`
      : `Revertida em ${stamp}: pagamento contestado (chargeback).`;
  const paidWarning = 'ATENÇÃO: pagamento estornado após o pagamento desta comissão — descontar de saques futuros.';
  const join = (a?: string | null, b?: string) => [a, b].filter(Boolean).join(' ');

  let reversed = 0;
  let alreadyPaid = 0;
  let dbDone = false;

  if (isDb) {
    try {
      const rows = await db
        .select()
        .from(schema.affiliateCommissions)
        .where(eq(schema.affiliateCommissions.orderReference, orderReference));
      for (const r of rows) {
        if (r.status === 'pending' || r.status === 'approved') {
          await db
            .update(schema.affiliateCommissions)
            .set({ status: newStatus, notes: join(r.notes, note) })
            .where(eq(schema.affiliateCommissions.id, r.id));
          reversed++;
        } else if (r.status === 'paid') {
          alreadyPaid++;
          if (!r.notes?.includes('ATENÇÃO')) {
            await db
              .update(schema.affiliateCommissions)
              .set({ notes: join(r.notes, paidWarning) })
              .where(eq(schema.affiliateCommissions.id, r.id));
          }
        }
      }
      await db
        .update(schema.payments)
        .set({ status: 'refunded' })
        .where(eq(schema.payments.orderReference, orderReference));
      dbDone = true;
    } catch {
      // fallback para memória
    }
  }

  let memReversed = 0;
  let memPaid = 0;
  for (const c of memStore.affiliateCommissions as any[]) {
    if (c.orderReference !== orderReference) continue;
    if (c.status === 'pending' || c.status === 'approved') {
      c.status = newStatus;
      c.notes = join(c.notes, note);
      memReversed++;
    } else if (c.status === 'paid') {
      memPaid++;
      if (!String(c.notes || '').includes('ATENÇÃO')) c.notes = join(c.notes, paidWarning);
    }
  }
  const memPayment = (memStore.payments as any[]).find((p) => p.orderReference === orderReference);
  if (memPayment) memPayment.status = 'refunded';

  // Pedido de equipe: reverte também o repasse do criador e o acesso comprado.
  try {
    const { reverseTeamForOrder } = await import('./community-db.js');
    const t = await reverseTeamForOrder(orderReference, newStatus);
    reversed += t.reversed;
  } catch {
    /* sem banco ou sem equipes: nada a reverter */
  }

  if (!dbDone) {
    reversed = memReversed;
    alreadyPaid = memPaid;
  }
  return { reversed, alreadyPaid };
}

export async function findUserByReferralCode(code: string) {
  const cleanCode = code.trim().toUpperCase();
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [u] = await db.select().from(schema.users).where(eq(schema.users.referralCode, cleanCode));
      return u || null;
    } catch {}
  }
  return memStore.users.find((u) => u.referralCode === cleanCode) || null;
}

export async function getUserSubscriptionAndInvoices(userId: number) {
  const user = await findUserById(userId);
  if (!user) return null;

  const isDb = await checkDb();
  let invoices: any[] = [];
  let subscription: any = null;

  if (isDb) {
    try {
      invoices = await db
        .select()
        .from(schema.payments)
        .where(eq(schema.payments.userId, userId))
        .orderBy(desc(schema.payments.id));

      const [s] = await db
        .select()
        .from(schema.subscriptions)
        .where(eq(schema.subscriptions.userId, userId))
        .orderBy(desc(schema.subscriptions.id));
      subscription = s;
    } catch {}
  } else {
    invoices = memStore.payments.filter((p) => p.userId === userId);
    subscription = memStore.subscriptions.find((s) => s.userId === userId);
  }

  // Regras de acesso centralizadas (teste, assinatura em dia, cancelada, vencida)
  const access = computeAccess(user);
  const isExpired = !access.hasAccess && access.effectiveStatus === 'expired';
  const isTrialActive = access.effectiveStatus === 'trial' && access.hasAccess;
  const trialDaysRemaining = isTrialActive ? access.daysLeft : 0;

  return {
    subscriptionStatus: access.effectiveStatus,
    hasAccess: access.hasAccess,
    trialDaysRemaining,
    isTrialActive,
    isExpired,
    plan: 'Ritmo PRO Mensal (R$ 39,90/mês)',
    amountCents: 3990,
    renewalDate: user.subscriptionRenewalDate || (subscription ? subscription.renewalDate : null),
    invoices: invoices.map((inv) => ({
      ...inv,
      createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : inv.createdAt,
      paidAt: inv.paidAt instanceof Date ? inv.paidAt.toISOString() : inv.paidAt,
    })),
  };
}

// -------------------------------------------------------------
// AFFILIATE WITHDRAWALS & PIX SETTINGS
// -------------------------------------------------------------
export async function updateUserPixKey(
  userId: number,
  pixKey: string,
  pixKeyType: 'cpf' | 'email' | 'telefone' | 'aleatoria'
) {
  if (!['cpf', 'email', 'telefone', 'aleatoria'].includes(pixKeyType)) throw new Error('Tipo de chave Pix inválido.');
  const check = validatePix(pixKey, pixKeyType);
  if (!check.ok) throw new Error(check.error || 'Chave Pix inválida.');
  return updateUserRecord(userId, { pixKey: check.value, pixKeyType });
}

export async function requestAffiliateWithdrawal(userId: number, amountCents: number) {
  const user = await findUserById(userId);
  if (!user) return { success: false, error: 'Usuário não encontrado.' };
  // O pagamento sempre vai para a chave Pix CADASTRADA (não aceita chave enviada no pedido).
  if (!user.pixKey || !user.pixKeyType) {
    return { success: false, error: 'Cadastre sua chave Pix antes de solicitar o saque.' };
  }
  const pixKey: string = user.pixKey;
  const pixKeyType = user.pixKeyType as 'cpf' | 'email' | 'telefone' | 'aleatoria';
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    return { success: false, error: 'Informe um valor de saque válido.' };
  }

  const affData = await getAffiliateData(userId, user.referralCode);
  if (affData.stats.availableBalanceCents < amountCents) {
    return {
      success: false,
      error: `O valor de ${brl(amountCents)} ultrapassou o seu saldo liberado de ${brl(affData.stats.availableBalanceCents)}. Você só pode sacar até esse valor.`,
    };
  }

  if (amountCents < MIN_PAYOUT_CENTS) {
    return {
      success: false,
      error: `O valor mínimo para resgate de comissão é ${brl(MIN_PAYOUT_CENTS)}.`,
    };
  }

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [w] = await db
        .insert(schema.affiliateWithdrawals)
        .values({
          affiliateUserId: userId,
          amountCents,
          pixKey: pixKey.trim(),
          pixKeyType,
          status: 'pending',
          notes: 'Solicitação de saque de comissões',
        })
        .returning();
      return { success: true, withdrawal: w };
    } catch {}
  }

  const newWithdrawal = {
    id: memStore.affiliateWithdrawals.length + 1,
    affiliateUserId: userId,
    amountCents,
    pixKey: pixKey.trim(),
    pixKeyType,
    status: 'pending',
    notes: 'Solicitação de saque de comissões',
    receiptReference: null,
    requestedAt: new Date().toISOString(),
    processedAt: null,
  };
  memStore.affiliateWithdrawals.push(newWithdrawal);
  return { success: true, withdrawal: newWithdrawal };
}

// -------------------------------------------------------------
// ADMIN MANAGEMENT & METRICS
// -------------------------------------------------------------
// ---- Auditoria: quem fez o quê (nunca grave senhas aqui) ----
const adminAuditMem: any[] = [];

export async function logAdminAction(
  admin: { id: number; email: string },
  action: string,
  target?: { type?: string; id?: string | number },
  details?: Record<string, unknown>
) {
  const row = {
    adminUserId: admin.id,
    adminEmail: admin.email,
    action,
    targetType: target?.type || null,
    targetId: target?.id !== undefined ? String(target.id) : null,
    details: details ? JSON.stringify(details) : null,
  };
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.insert(schema.adminAuditLog).values(row);
      return;
    } catch {
      // fallback
    }
  }
  adminAuditMem.unshift({ id: adminAuditMem.length + 1, ...row, createdAt: new Date().toISOString() });
  if (adminAuditMem.length > 500) adminAuditMem.pop();
}

export async function getAdminAuditLog(limit = 200) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const rows = await db.select().from(schema.adminAuditLog).orderBy(desc(schema.adminAuditLog.id)).limit(limit);
      return rows.map((r) => ({ ...r, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt }));
    } catch {
      // fallback
    }
  }
  return adminAuditMem.slice(0, limit);
}

const brtDay = (d: Date | string) => new Date(new Date(d).getTime() - 3 * 3600 * 1000).toISOString().slice(0, 10);
const iso = (v: any) => (v instanceof Date ? v.toISOString() : v || null);

async function loadAdminRaw() {
  const isDb = await checkDb();
  const sinceActivity = brtDay(new Date(Date.now() - 7 * 86400000));
  const raw = {
    users: [] as any[],
    payments: [] as any[],
    withdrawals: [] as any[],
    coupons: [] as any[],
    commissions: [] as any[],
    audit: [] as any[],
    teamEarnings: new Map<number, number>(),
    activeIds: new Set<number>(),
  };
  const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };

  if (isDb) {
    raw.users = await safe(() => db.select().from(schema.users).orderBy(desc(schema.users.id)), memStore.users as any[]);
    raw.payments = await safe(() => db.select().from(schema.payments).orderBy(desc(schema.payments.id)), []);
    raw.withdrawals = await safe(() => db.select().from(schema.affiliateWithdrawals).orderBy(desc(schema.affiliateWithdrawals.id)), []);
    raw.coupons = await safe(() => db.select().from(schema.coupons).orderBy(desc(schema.coupons.id)), []);
    raw.commissions = await safe(() => db.select().from(schema.affiliateCommissions).orderBy(desc(schema.affiliateCommissions.id)), []);
    const teamRows = await safe(
      () =>
        db
          .select({ owner: schema.teamEarnings.ownerUserId, total: sql<number>`coalesce(sum(${schema.teamEarnings.ownerCents}),0)::int` })
          .from(schema.teamEarnings)
          .where(eq(schema.teamEarnings.status, 'approved'))
          .groupBy(schema.teamEarnings.ownerUserId),
      [] as { owner: number; total: number }[]
    );
    for (const r of teamRows) raw.teamEarnings.set(r.owner, r.total);
    const collect = async (rows: Promise<{ userId: number }[]>) => {
      for (const r of await safe(() => rows, [])) raw.activeIds.add(r.userId);
    };
    await collect(db.select({ userId: schema.tasks.userId }).from(schema.tasks).where(gte(schema.tasks.date, sinceActivity)));
    await collect(db.select({ userId: schema.habitLogs.userId }).from(schema.habitLogs).where(gte(schema.habitLogs.date, sinceActivity)));
    await collect(db.select({ userId: schema.journalEntries.userId }).from(schema.journalEntries).where(gte(schema.journalEntries.date, sinceActivity)));
    await collect(db.select({ userId: schema.focusSessions.userId }).from(schema.focusSessions).where(gte(schema.focusSessions.date, sinceActivity)));
  } else {
    raw.users = [...memStore.users];
    raw.payments = [...memStore.payments];
    raw.withdrawals = [...memStore.affiliateWithdrawals];
    raw.coupons = [...memStore.coupons];
    raw.commissions = [...memStore.affiliateCommissions];
    for (const list of [memStore.tasks, memStore.habitLogs, memStore.journalEntries, memStore.focusSessions] as any[][]) {
      for (const r of list) if (r.date && r.date >= sinceActivity) raw.activeIds.add(r.userId);
    }
  }
  raw.audit = await getAdminAuditLog(200);
  return raw;
}

type AdminRaw = Awaited<ReturnType<typeof loadAdminRaw>>;

function buildAdminDashboard(raw: AdminRaw, masterConfigured?: string | null) {
  const now = Date.now();
  const DAY = 86400000;
  const { users: allUsers, payments: allPayments, withdrawals: allWithdrawals, coupons: allCoupons, commissions: allCommissions } = raw;

  const withAccess = allUsers.map((u) => ({
    u,
    access: computeAccess({ role: u.role, subscriptionStatus: u.subscriptionStatus, trialEndsAt: u.trialEndsAt, subscriptionRenewalDate: u.subscriptionRenewalDate, founder: (u as any).founder }),
  }));
  const customers = withAccess.filter((x) => x.u.role !== 'admin');
  const createdMs = (u: any) => new Date(u.createdAt).getTime();

  const realPaid = allPayments.filter((p) => p.status === 'paid' && !p.isSimulated);
  const payersEver = new Set(realPaid.map((p) => p.userId));
  const paidSubscribers = customers.filter((x) => x.access.hasAccess && x.access.effectiveStatus === 'active' && !x.access.lifetime).length;
  const trialUsers = customers.filter((x) => x.access.hasAccess && x.access.effectiveStatus === 'trial').length;
  const expiredUsers = customers.filter((x) => x.access.effectiveStatus === 'expired').length;
  const suspendedUsers = customers.filter((x) => x.u.subscriptionStatus === 'suspended').length;
  const canceledUsers = customers.filter((x) => x.u.subscriptionStatus === 'canceled').length;

  const metrics = {
    totalUsers: customers.length,
    adminsCount: allUsers.length - customers.length,
    paidSubscribers,
    trialUsers,
    expiredUsers,
    suspendedUsers,
    canceledUsers,
    activeUsers: paidSubscribers + trialUsers,
    newUsers7d: customers.filter((x) => now - createdMs(x.u) <= 7 * DAY).length,
    newUsers30d: customers.filter((x) => now - createdMs(x.u) <= 30 * DAY).length,
    payersEver: customers.filter((x) => payersEver.has(x.u.id)).length,
    conversionPercent: customers.length ? Math.round((customers.filter((x) => payersEver.has(x.u.id)).length / customers.length) * 1000) / 10 : 0,
    activeLast7d: customers.filter((x) => raw.activeIds.has(x.u.id)).length,
  };

  const days30 = Array.from({ length: 30 }, (_, i) => brtDay(new Date(now - (29 - i) * DAY)));
  const signupsByDay = days30.map((date) => ({ date, count: customers.filter((x) => brtDay(x.u.createdAt) === date).length }));
  const revenueByDay = days30.map((date) => ({
    date,
    cents: realPaid.filter((p) => p.paidAt && brtDay(p.paidAt) === date).reduce((a, p) => a + p.amountCents, 0),
  }));

  const sum = (rows: any[], f: (r: any) => number) => rows.reduce((a, r) => a + f(r), 0);
  const revenueTotalCents = sum(realPaid, (p) => p.amountCents);
  const commGenerated = sum(allCommissions.filter((c) => c.status === 'approved' || c.status === 'paid'), (c) => c.commissionCents);
  const finance = {
    mrrCents: paidSubscribers * PLAN_PRICE_CENTS,
    revenueTotalCents,
    revenue30dCents: sum(realPaid.filter((p) => p.paidAt && now - new Date(p.paidAt).getTime() <= 30 * DAY), (p) => p.amountCents),
    paidCount: realPaid.length,
    averageTicketCents: realPaid.length ? Math.round(revenueTotalCents / realPaid.length) : 0,
    refundedCents: sum(allPayments.filter((p) => p.status === 'refunded' && !p.isSimulated), (p) => p.amountCents),
    discountGivenCents: sum(realPaid, (p) => p.discountCents || 0),
    simulatedPaidCents: sum(allPayments.filter((p) => p.status === 'paid' && p.isSimulated), (p) => p.amountCents),
    simulatedPaidCount: allPayments.filter((p) => p.status === 'paid' && p.isSimulated).length,
    commissionsGeneratedCents: commGenerated,
    commissionsReversedCents: sum(allCommissions.filter((c) => c.status === 'refunded' || c.status === 'reversed'), (c) => c.commissionCents),
    pendingCommissionsCents: sum(allWithdrawals.filter((w) => w.status === 'pending' || w.status === 'approved'), (w) => w.amountCents),
    totalCommissionsPaidCents: sum(allWithdrawals.filter((w) => w.status === 'paid'), (w) => w.amountCents),
    netAfterCommissionsCents: revenueTotalCents - commGenerated,
    revenueByDay,
  };

  const nameByCode = new Map<string, string>(allUsers.map((u) => [u.referralCode, u.name]));
  const paymentsCountByUser = new Map<number, number>();
  for (const p of realPaid) paymentsCountByUser.set(p.userId, (paymentsCountByUser.get(p.userId) || 0) + 1);

  const users = withAccess.map(({ u, access }) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role || 'user',
    isMaster: isMasterAdmin(u, masterConfigured),
    subscriptionStatus: u.subscriptionStatus || 'trial',
    access,
    trialEndsAt: iso(u.trialEndsAt),
    subscriptionRenewalDate: u.subscriptionRenewalDate || null,
    referralCode: u.referralCode,
    referredBy: u.referredBy || null,
    referredByName: u.referredBy ? nameByCode.get(u.referredBy) || null : null,
    whatsappPhone: u.whatsappPhone || null,
    paymentsCount: paymentsCountByUser.get(u.id) || 0,
    active7d: raw.activeIds.has(u.id),
    createdAt: iso(u.createdAt),
  }));

  const payments = allPayments.map((p) => {
    const cust = allUsers.find((u) => u.id === p.userId);
    return {
      id: p.id,
      orderReference: p.orderReference,
      userId: p.userId,
      userName: cust ? cust.name : 'Cliente',
      userEmail: cust ? cust.email : '',
      amountCents: p.amountCents,
      discountCents: p.discountCents || 0,
      couponCode: p.couponCode || null,
      status: p.status,
      paymentMethod: p.paymentMethod,
      isSimulated: Boolean(p.isSimulated),
      createdAt: iso(p.createdAt),
      paidAt: iso(p.paidAt),
    };
  });

  const withdrawals = allWithdrawals.map((w) => {
    const aff = allUsers.find((u) => u.id === w.affiliateUserId);
    return {
      ...w,
      affiliateName: aff ? aff.name : 'Afiliado',
      affiliateEmail: aff ? aff.email : '',
      requestedAt: iso(w.requestedAt),
      processedAt: iso(w.processedAt),
    };
  });

  const todayBR = brtDay(new Date());
  const coupons = allCoupons.map((c) => ({
    ...c,
    createdAt: iso(c.createdAt),
    isExpired: Boolean(c.expiresAt && String(c.expiresAt).slice(0, 10) < todayBR),
    isExhausted: Boolean(c.maxUses && (c.usedCount || 0) >= c.maxUses),
  }));

  // Afiliados: indicados diretos, rede (níveis 2 a 4) e comissões
  const byCode = new Map<string, any>(allUsers.map((u) => [u.referralCode, u]));
  const children = new Map<string, any[]>();
  for (const u of allUsers) if (u.referredBy) children.set(u.referredBy, [...(children.get(u.referredBy) || []), u]);
  const networkSize = (code: string) => {
    let count = 0;
    let level = children.get(code) || [];
    for (let depth = 2; depth <= MAX_COMMISSION_LEVELS && level.length; depth++) {
      level = level.flatMap((c) => children.get(c.referralCode) || []);
      count += level.length;
    }
    return count;
  };
  const affiliates = allUsers
    .map((u) => {
      const direct = (children.get(u.referralCode) || []).length;
      const mine = allCommissions.filter((c) => c.affiliateUserId === u.id);
      const generated = sum(mine.filter((c) => c.status === 'approved' || c.status === 'paid'), (c) => c.commissionCents);
      const reversed = sum(mine.filter((c) => c.status === 'refunded' || c.status === 'reversed'), (c) => c.commissionCents);
      const withdrawn = sum(allWithdrawals.filter((w) => w.affiliateUserId === u.id && w.status !== 'rejected'), (w) => w.amountCents);
      const teamEarned = raw.teamEarnings.get(u.id) || 0;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        referralCode: u.referralCode,
        referredByName: u.referredBy ? byCode.get(u.referredBy)?.name || null : null,
        directReferrals: direct,
        networkReferrals: networkSize(u.referralCode),
        generatedCents: generated,
        reversedCents: reversed,
        withdrawnCents: withdrawn,
        teamEarningsCents: teamEarned,
        balanceCents: Math.max(0, generated + teamEarned - withdrawn),
      };
    })
    .filter((a) => a.directReferrals > 0 || a.generatedCents > 0 || a.reversedCents > 0 || a.teamEarningsCents > 0)
    .sort((a, b) => b.generatedCents - a.generatedCents || b.directReferrals - a.directReferrals)
    .slice(0, 200);

  const admins = allUsers
    .filter((u) => u.role === 'admin')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isMaster: isMasterAdmin(u, masterConfigured),
      suspended: u.subscriptionStatus === 'suspended',
      permissions: effectivePermissions(u, masterConfigured),
      createdAt: iso(u.createdAt),
    }));

  return { metrics, finance, signupsByDay, users, payments, withdrawals, coupons, affiliates, admins, audit: raw.audit };
}

export async function getAdminDashboardData(masterConfigured?: string | null) {
  return buildAdminDashboard(await loadAdminRaw(), masterConfigured);
}

// ---- Exportação em CSV (separador ";" e BOM: abre direto no Excel em português) ----
function csvCell(v: unknown): string {
  const t = v === null || v === undefined ? '' : String(v);
  // evita "injeção de fórmula" ao abrir no Excel
  const safe = /^[=+\-@]/.test(t) && isNaN(Number(t)) ? `'${t}` : t;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
export function rowsToCsv(rows: unknown[][]): string {
  return '\ufeff' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}
const money = (c: number) => (c / 100).toFixed(2).replace('.', ',');

export async function buildAdminExport(kind: string, masterConfigured?: string | null): Promise<{ filename: string; csv: string } | null> {
  const raw = await loadAdminRaw();
  const d = buildAdminDashboard(raw, masterConfigured);
  const stamp = brtDay(new Date());
  let rows: unknown[][] | null = null;
  switch (kind) {
    case 'users':
      rows = [
        ['ID', 'Nome', 'E-mail', 'Perfil', 'Status', 'Acesso', 'Dias restantes', 'Fim do teste', 'Pago até', 'Código de indicação', 'Indicado por', 'WhatsApp', 'Pagamentos reais', 'Ativo nos últimos 7 dias', 'Cadastro'],
        ...d.users.map((u) => [u.id, u.name, u.email, u.role, u.subscriptionStatus, u.access.hasAccess ? 'Sim' : 'Não', u.access.daysLeft, u.trialEndsAt || '', u.subscriptionRenewalDate || '', u.referralCode, u.referredByName || u.referredBy || '', u.whatsappPhone || '', u.paymentsCount, u.active7d ? 'Sim' : 'Não', u.createdAt || '']),
      ];
      break;
    case 'signups':
      rows = [['Dia', 'Cadastros'], ...d.signupsByDay.map((x) => [x.date, x.count])];
      break;
    case 'payments':
      rows = [
        ['ID', 'Pedido', 'Cliente', 'E-mail', 'Valor (R$)', 'Desconto (R$)', 'Cupom', 'Status', 'Método', 'Simulado', 'Criado em', 'Pago em'],
        ...d.payments.map((p) => [p.id, p.orderReference, p.userName, p.userEmail, money(p.amountCents), money(p.discountCents), p.couponCode || '', p.status, p.paymentMethod, p.isSimulated ? 'Sim' : 'Não', p.createdAt || '', p.paidAt || '']),
      ];
      break;
    case 'commissions': {
      const nameById = new Map<number, string>(raw.users.map((u) => [u.id, u.name]));
      rows = [
        ['ID', 'Afiliado', 'Indicado', 'Pedido', 'Nível', 'Percentual', 'Base (R$)', 'Comissão (R$)', 'Status', 'Criada em'],
        ...raw.commissions.map((c) => [c.id, nameById.get(c.affiliateUserId) || c.affiliateUserId, nameById.get(c.referredUserId) || c.referredUserId, c.orderReference, c.level || 1, `${c.commissionRatePercent}%`, money(c.baseAmountCents), money(c.commissionCents), c.status, iso(c.createdAt) || '']),
      ];
      break;
    }
    case 'withdrawals':
      rows = [
        ['ID', 'Afiliado', 'E-mail', 'Valor (R$)', 'Status', 'Solicitado em', 'Processado em', 'Comprovante'],
        ...d.withdrawals.map((w: any) => [w.id, w.affiliateName, w.affiliateEmail, money(w.amountCents), w.status, w.requestedAt || '', w.processedAt || '', w.receiptReference || '']),
      ];
      break;
    case 'coupons':
      rows = [
        ['ID', 'Código', 'Desconto %', 'Desconto fixo (R$)', 'Ativo', 'Usos', 'Limite', 'Expira em', 'Expirado', 'Esgotado'],
        ...d.coupons.map((c: any) => [c.id, c.code, c.discountPercent || 0, money(c.discountCents || 0), c.active ? 'Sim' : 'Não', c.usedCount || 0, c.maxUses, c.expiresAt || '', c.isExpired ? 'Sim' : 'Não', c.isExhausted ? 'Sim' : 'Não']),
      ];
      break;
    case 'affiliates':
      rows = [
        ['ID', 'Nome', 'E-mail', 'Código', 'Indicados diretos', 'Rede (níveis 2 a 4)', 'Comissões geradas (R$)', 'Estornadas (R$)', 'Sacado (R$)', 'Saldo (R$)'],
        ...d.affiliates.map((a) => [a.id, a.name, a.email, a.referralCode, a.directReferrals, a.networkReferrals, money(a.generatedCents), money(a.reversedCents), money(a.withdrawnCents), money(a.balanceCents)]),
      ];
      break;
    case 'audit':
      rows = [
        ['Quando', 'Administrador', 'Ação', 'Alvo', 'Detalhes'],
        ...d.audit.map((a: any) => [a.createdAt, a.adminEmail, a.action, [a.targetType, a.targetId].filter(Boolean).join(' #'), a.details || '']),
      ];
      break;
  }
  if (!rows) return null;
  return { filename: `ritmo-${kind}-${stamp}.csv`, csv: rowsToCsv(rows) };
}

export async function adminUpdateUser(
  userId: number,
  data: {
    name?: string;
    email?: string;
    role?: 'admin' | 'user';
    subscriptionStatus?: 'trial' | 'active' | 'expired' | 'suspended';
    extendTrialDays?: number;
    newPasswordHash?: string;
  }
) {
  const updates: any = {};
  if (data.name) updates.name = data.name;
  if (data.email) updates.email = data.email.toLowerCase();
  if (data.role) updates.role = data.role;
  if (data.subscriptionStatus) updates.subscriptionStatus = data.subscriptionStatus;
  if (data.newPasswordHash) updates.passwordHash = data.newPasswordHash;

  if (data.extendTrialDays && data.extendTrialDays > 0) {
    const newTrialDate = new Date(Date.now() + data.extendTrialDays * 24 * 60 * 60 * 1000);
    updates.trialEndsAt = newTrialDate;
    updates.subscriptionStatus = 'trial';
  }

  const updated = await updateUserRecord(userId, updates);
  return updated;
}

// ---- Ativar / desativar, acesso grátis, estorno e administradores ----

/** Desativa (suspende) ou reativa um usuário. Reativar volta ao estado que ele merece (assinante, teste ou expirado). */
export async function adminSetUserActive(userId: number, active: boolean) {
  const user = await findUserById(userId);
  if (!user) throw new Error('Usuário não encontrado.');
  if (!active) return updateUserRecord(userId, { subscriptionStatus: 'suspended' });

  const todayBR = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  let status: 'active' | 'trial' | 'expired' = 'expired';
  if (user.subscriptionRenewalDate && user.subscriptionRenewalDate >= todayBR) status = 'active';
  else if (user.trialEndsAt && new Date(user.trialEndsAt).getTime() > Date.now()) status = 'trial';
  return updateUserRecord(userId, { subscriptionStatus: status });
}

/** Dá acesso grátis por N dias (soma ao que a pessoa já tem pago). 3650 dias = acesso "vitalício". */
export async function adminGrantAccess(userId: number, days: number) {
  const user = await findUserById(userId);
  if (!user) throw new Error('Usuário não encontrado.');
  const n = Math.round(Number(days));
  if (!n || n < 1 || n > 3650) throw new Error('Informe de 1 a 3650 dias.');
  const todayBR = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const baseStr = user.subscriptionRenewalDate && user.subscriptionRenewalDate >= todayBR ? user.subscriptionRenewalDate : todayBR;
  const until = new Date(new Date(baseStr + 'T00:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10);
  return updateUserRecord(userId, { subscriptionStatus: 'active', subscriptionRenewalDate: until });
}

/**
 * Estorna um pedido no sistema: reverte as comissões (níveis 1 a 4), marca o pagamento como
 * reembolsado e, se pedido, encerra o acesso de quem pagou.
 * ATENÇÃO: isto NÃO devolve o dinheiro ao cliente — o reembolso é feito no painel do Mercado Pago.
 */
export async function adminRefundOrder(orderReference: string, revokeAccess: boolean) {
  const isDb = await checkDb();
  let payment: any = null;
  if (isDb) {
    try {
      const [p] = await db.select().from(schema.payments).where(eq(schema.payments.orderReference, orderReference));
      payment = p || null;
    } catch {
      // fallback
    }
  }
  if (!payment) payment = (memStore.payments as any[]).find((p) => p.orderReference === orderReference) || null;
  if (!payment) throw new Error('Pedido não encontrado.');
  if (payment.status !== 'paid' && payment.status !== 'refunded') throw new Error('Só é possível estornar pedidos pagos.');

  const result = await reverseCommissionsForOrder(orderReference, 'refunded');
  if (revokeAccess && payment.kind !== 'team') {
    const yesterday = new Date(Date.now() - 3 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);
    await updateUserRecord(payment.userId, { subscriptionStatus: 'expired', subscriptionRenewalDate: yesterday });
  }
  return { ...result, userId: payment.userId as number, accessRevoked: revokeAccess };
}

/**
 * Reembolso/contestação de uma ASSINATURA: encerra o acesso de quem pagou (a pessoa pode assinar de novo).
 * Pedido de equipe não passa por aqui (o acesso comprado já é removido no estorno da equipe).
 * Idempotente. Devolve true se encerrou o acesso.
 */
export async function revokeSubscriptionAccessForOrder(orderReference: string): Promise<boolean> {
  const isDb = await checkDb();
  let payment: any = null;
  if (isDb) {
    try {
      const [p] = await db.select().from(schema.payments).where(eq(schema.payments.orderReference, orderReference));
      payment = p || null;
    } catch {
      // fallback
    }
  }
  if (!payment) payment = (memStore.payments as any[]).find((p) => p.orderReference === orderReference) || null;
  if (!payment || payment.kind === 'team') return false;
  const user = await findUserById(payment.userId);
  if (!user || user.role === 'admin') return false; // nunca derruba conta de administrador
  const yesterday = new Date(Date.now() - 3 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);
  await updateUserRecord(payment.userId, { subscriptionStatus: 'expired', subscriptionRenewalDate: yesterday });
  return true;
}

function generateReferralCode() {
  return 'RITMO-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

/** Cria um administrador novo (ou promove uma conta existente) com as permissões escolhidas pelo master. */
export async function adminCreateAdmin(data: { name: string; email: string; passwordHash: string; permissions: unknown }) {
  const email = data.email.trim().toLowerCase();
  const permissions = serializePermissions(data.permissions);
  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.role === 'admin') throw new Error('Este e-mail já é de um administrador.');
    // conta que já existe: promove, sem trocar a senha da pessoa
    const updated = await updateUserRecord(existing.id, { role: 'admin', adminPermissions: permissions });
    return { user: updated, promoted: true };
  }
  const created = await createUserRecord({
    email,
    name: data.name.trim(),
    passwordHash: data.passwordHash,
    role: 'admin',
    referralCode: generateReferralCode(),
  });
  const updated = await updateUserRecord(created.id, { adminPermissions: permissions, subscriptionStatus: 'active' });
  return { user: updated, promoted: false };
}

/* ---- Convites de administrador: e-mail que ainda não tem conta vira admin assim que se cadastrar ---- */

export async function adminInviteAdmin(email: string, permissions: unknown, invitedBy: string) {
  if (!(await checkDb())) throw new Error('Convite de administrador precisa do banco de dados configurado.');
  const clean = email.trim().toLowerCase();
  await db
    .insert(schema.adminInvites)
    .values({ email: clean, permissions: serializePermissions(permissions), invitedBy })
    .onConflictDoUpdate({ target: schema.adminInvites.email, set: { permissions: serializePermissions(permissions), invitedBy, createdAt: new Date() } });
}

export async function listAdminInvites() {
  if (!(await checkDb())) return [];
  try {
    const rows = await db.select().from(schema.adminInvites).orderBy(desc(schema.adminInvites.id));
    return rows.map((r) => ({ email: r.email, permissions: normalizePermissions(r.permissions), invitedBy: r.invitedBy, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt }));
  } catch {
    return [];
  }
}

export async function cancelAdminInvite(email: string) {
  if (!(await checkDb())) return;
  await db.delete(schema.adminInvites).where(eq(schema.adminInvites.email, email.trim().toLowerCase()));
}

/** Se o e-mail tem convite pendente, devolve as permissões e apaga o convite. */
export async function consumeAdminInvite(email: string): Promise<string | null> {
  if (!(await checkDb())) return null;
  try {
    const [row] = await db.delete(schema.adminInvites).where(eq(schema.adminInvites.email, email.trim().toLowerCase())).returning();
    return row ? row.permissions || '[]' : null;
  } catch {
    return null;
  }
}

export async function adminSetAdminPermissions(userId: number, permissions: unknown, masterConfigured?: string | null) {
  const user = await findUserById(userId);
  if (!user || user.role !== 'admin') throw new Error('Administrador não encontrado.');
  if (isMasterEmail(user.email, masterConfigured)) throw new Error('O administrador master sempre tem todas as permissões.');
  return updateUserRecord(userId, { adminPermissions: serializePermissions(permissions) });
}

export async function adminRemoveAdmin(userId: number, masterConfigured?: string | null) {
  const user = await findUserById(userId);
  if (!user || user.role !== 'admin') throw new Error('Administrador não encontrado.');
  if (isMasterEmail(user.email, masterConfigured)) throw new Error('O administrador master não pode ser removido.');
  return updateUserRecord(userId, { role: 'user', adminPermissions: null });
}

export async function adminCreateCoupon(coupon: {
  code: string;
  discountPercent?: number;
  discountCents?: number;
  maxUses?: number;
  expiresAt?: string;
}) {
  const cleanCode = coupon.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(cleanCode)) {
    throw new Error('O código do cupom deve ter de 3 a 30 letras, números, hífen ou sublinhado (sem espaços).');
  }
  const percent = Math.round(Number(coupon.discountPercent) || 0);
  const cents = Math.round(Number(coupon.discountCents) || 0);
  if ((percent > 0) === (cents > 0)) {
    throw new Error('Informe o desconto em porcentagem OU em valor fixo (R$), apenas um dos dois.');
  }
  if (percent < 0 || percent > 100 || cents < 0) throw new Error('Desconto inválido: use de 1% a 100% ou um valor em R$ maior que zero.');
  const maxUses = Math.round(Number(coupon.maxUses) || 100);
  if (maxUses < 1 || maxUses > 1000000) throw new Error('O limite de usos deve ser de 1 a 1.000.000.');
  const expiresAt = coupon.expiresAt ? String(coupon.expiresAt).slice(0, 10) : null;
  if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) throw new Error('Data de validade inválida.');

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [dup] = await db.select().from(schema.coupons).where(eq(schema.coupons.code, cleanCode));
      if (dup) throw new Error('Já existe um cupom com este código.');
      const [newC] = await db
        .insert(schema.coupons)
        .values({ code: cleanCode, discountPercent: percent, discountCents: cents, maxUses, expiresAt, active: true })
        .returning();
      return newC;
    } catch (e: any) {
      if (e?.message?.startsWith('Já existe')) throw e;
      // fallback para memória
    }
  }

  if (memStore.coupons.some((c) => c.code === cleanCode)) throw new Error('Já existe um cupom com este código.');
  const newC = {
    id: memStore.coupons.length + 1,
    code: cleanCode,
    discountPercent: percent,
    discountCents: cents,
    active: true,
    maxUses,
    usedCount: 0,
    expiresAt,
    createdAt: new Date().toISOString(),
  };
  memStore.coupons.push(newC);
  return newC;
}

export async function adminToggleCoupon(couponId: number, active: boolean) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.update(schema.coupons).set({ active }).where(eq(schema.coupons.id, couponId));
    } catch {}
  }
  const c = memStore.coupons.find((x) => x.id === couponId);
  if (c) c.active = active;
  return true;
}

export async function adminDeleteCoupon(couponId: number) {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.coupons).where(eq(schema.coupons.id, couponId));
    } catch {}
  }
  memStore.coupons = memStore.coupons.filter((x) => x.id !== couponId);
  return true;
}

export async function adminProcessWithdrawal(
  withdrawalId: number,
  status: 'approved' | 'paid' | 'rejected',
  notes?: string,
  receiptReference?: string,
  receiptUrl?: string
) {
  const isDb = await checkDb();
  const processedAt = new Date();

  if (isDb) {
    const [current] = await db.select().from(schema.affiliateWithdrawals).where(eq(schema.affiliateWithdrawals.id, withdrawalId));
    if (!current) throw new Error('Solicitação de saque não encontrada.');
    if (current.status === 'paid' && status !== 'paid') throw new Error('Este saque já foi pago e não pode mudar de situação.');
    if (current.status === 'rejected') throw new Error('Este saque já foi recusado.');
    await db
      .update(schema.affiliateWithdrawals)
      .set({
        status,
        notes: notes || undefined,
        receiptReference: receiptReference || undefined,
        receiptUrl: receiptUrl || undefined,
        processedAt,
      })
      .where(eq(schema.affiliateWithdrawals.id, withdrawalId));
    return true;
  }

  const w = memStore.affiliateWithdrawals.find((x) => x.id === withdrawalId);
  if (w) {
    w.status = status;
    if (notes) w.notes = notes;
    if (receiptReference) w.receiptReference = receiptReference;
    w.processedAt = processedAt.toISOString();
  }
  return true;
}


/** Anexa (ou troca) o comprovante do Pix de um saque já pago. */
export async function adminAttachWithdrawalReceipt(withdrawalId: number, receiptUrl: string) {
  if (!(await checkDb())) throw new Error('Comprovante precisa do banco de dados configurado.');
  const [current] = await db.select().from(schema.affiliateWithdrawals).where(eq(schema.affiliateWithdrawals.id, withdrawalId));
  if (!current) throw new Error('Solicitação de saque não encontrada.');
  await db.update(schema.affiliateWithdrawals).set({ receiptUrl }).where(eq(schema.affiliateWithdrawals.id, withdrawalId));
}

// ===============================================================
// KANBAN BOARDS ("Quadros") — CRUD completo com isolamento por usuário
// ===============================================================

const DEFAULT_BOARD_LISTS = ['A fazer', 'Em andamento', 'Concluído'];

function mapBoard(b: any): BoardItem {
  return {
    ...b,
    description: b.description || '',
    createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
    updatedAt: b.updatedAt instanceof Date ? b.updatedAt.toISOString() : b.updatedAt,
  };
}
function mapList(l: any): BoardListItem {
  return { ...l, createdAt: l.createdAt instanceof Date ? l.createdAt.toISOString() : l.createdAt };
}
function mapCard(c: any): BoardCardItem {
  let labels: string[] = [];
  try {
    labels = typeof c.labels === 'string' ? JSON.parse(c.labels) : c.labels || [];
  } catch {
    labels = [];
  }
  return {
    ...c,
    labels,
    description: c.description || '',
    assignee: c.assignee || '',
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    updatedAt: c.updatedAt instanceof Date ? c.updatedAt.toISOString() : c.updatedAt,
  };
}
function mapChecklistItem(i: any): BoardChecklistItemType {
  return { ...i, createdAt: i.createdAt instanceof Date ? i.createdAt.toISOString() : i.createdAt };
}
function mapComment(c: any): BoardCardCommentItem {
  return { ...c, createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt };
}

// ---- Boards ----
export async function getBoards(userId: number): Promise<BoardItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const rows = await db
        .select()
        .from(schema.boards)
        .where(and(eq(schema.boards.userId, userId), eq(schema.boards.archived, false)))
        .orderBy(schema.boards.position, schema.boards.id);
      return rows.map(mapBoard);
    } catch {
      // fallback
    }
  }
  return memStore.boards
    .filter((b) => b.userId === userId && !b.archived)
    .sort((a, b) => a.position - b.position || a.id - b.id)
    .map(mapBoard);
}

export async function createBoard(
  userId: number,
  data: { title: string; description?: string; color?: string }
): Promise<BoardItem> {
  const isDb = await checkDb();
  let board: BoardItem;

  if (isDb) {
    try {
      const existing = await db.select().from(schema.boards).where(eq(schema.boards.userId, userId));
      const [row] = await db
        .insert(schema.boards)
        .values({
          userId,
          title: data.title,
          description: data.description || '',
          color: data.color || 'emerald',
          position: existing.length,
        })
        .returning();
      board = mapBoard(row);
    } catch {
      board = createBoardInMemory(userId, data);
    }
  } else {
    board = createBoardInMemory(userId, data);
  }

  // Semeia as 3 colunas padrão (A fazer / Em andamento / Concluído)
  for (let i = 0; i < DEFAULT_BOARD_LISTS.length; i++) {
    await createList(board.id, userId, DEFAULT_BOARD_LISTS[i], i);
  }

  return board;
}

function createBoardInMemory(userId: number, data: { title: string; description?: string; color?: string }): BoardItem {
  const id = memStore.boards.length > 0 ? Math.max(...memStore.boards.map((b) => b.id)) + 1 : 1;
  const position = memStore.boards.filter((b) => b.userId === userId).length;
  const now = new Date().toISOString();
  const board = {
    id,
    userId,
    title: data.title,
    description: data.description || '',
    color: data.color || 'emerald',
    position,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };
  memStore.boards.push(board);
  return mapBoard(board);
}

export async function getBoardById(boardId: number, userId: number): Promise<BoardItem | null> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [row] = await db
        .select()
        .from(schema.boards)
        .where(and(eq(schema.boards.id, boardId), eq(schema.boards.userId, userId)));
      if (row) return mapBoard(row);
    } catch {
      // fallback
    }
  }
  const b = memStore.boards.find((x) => x.id === boardId && x.userId === userId);
  return b ? mapBoard(b) : null;
}

export async function updateBoard(
  boardId: number,
  userId: number,
  updates: { title?: string; description?: string; color?: string; archived?: boolean }
): Promise<BoardItem | null> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [updated] = await db
        .update(schema.boards)
        .set({ ...updates, updatedAt: new Date() })
        .where(and(eq(schema.boards.id, boardId), eq(schema.boards.userId, userId)))
        .returning();
      if (updated) return mapBoard(updated);
    } catch {
      // fallback
    }
  }
  const b = memStore.boards.find((x) => x.id === boardId && x.userId === userId);
  if (!b) return null;
  Object.assign(b, updates, { updatedAt: new Date().toISOString() });
  return mapBoard(b);
}

export async function duplicateBoard(boardId: number, userId: number): Promise<BoardItem | null> {
  const original = await getBoardById(boardId, userId);
  if (!original) return null;

  const { lists, cards, checklistItems } = await getBoardFullData(boardId, userId);
  const newBoard = await createBoardForDuplication(userId, `${original.title} (cópia)`, original.description || '', original.color);

  // remove as 3 colunas padrão criadas automaticamente — vamos recriar as colunas originais
  const autoLists = await getBoardLists(newBoard.id, userId);
  for (const l of autoLists) await deleteList(l.id, userId);

  const listIdMap = new Map<number, number>();
  for (const list of lists.sort((a, b) => a.position - b.position)) {
    const newList = await createList(newBoard.id, userId, list.title, list.position);
    listIdMap.set(list.id, newList.id);
  }

  for (const card of cards.filter((c) => !c.archived)) {
    const newListId = listIdMap.get(card.listId);
    if (!newListId) continue;
    const newCard = await createCard(newListId, userId, {
      title: card.title,
      description: card.description || '',
      priority: card.priority,
      labels: card.labels,
      assignee: card.assignee || '',
      dueDate: card.dueDate || undefined,
      position: card.position,
    });
    const items = checklistItems.filter((i) => i.cardId === card.id);
    for (const item of items) {
      await addChecklistItem(newCard.id, userId, item.text, item.done);
    }
  }

  return newBoard;
}

async function createBoardForDuplication(userId: number, title: string, description: string, color: string): Promise<BoardItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const existing = await db.select().from(schema.boards).where(eq(schema.boards.userId, userId));
      const [row] = await db
        .insert(schema.boards)
        .values({ userId, title, description, color, position: existing.length })
        .returning();
      return mapBoard(row);
    } catch {
      // fallback
    }
  }
  return createBoardInMemory(userId, { title, description, color });
}

export async function deleteBoard(boardId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.boards).where(and(eq(schema.boards.id, boardId), eq(schema.boards.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  const cardIds = memStore.boardCards.filter((c) => c.boardId === boardId && c.userId === userId).map((c) => c.id);
  memStore.boardCardComments = memStore.boardCardComments.filter((c) => !cardIds.includes(c.cardId));
  memStore.boardChecklistItems = memStore.boardChecklistItems.filter((i) => !cardIds.includes(i.cardId));
  memStore.boardCards = memStore.boardCards.filter((c) => !(c.boardId === boardId && c.userId === userId));
  memStore.boardLists = memStore.boardLists.filter((l) => !(l.boardId === boardId && l.userId === userId));
  memStore.boards = memStore.boards.filter((b) => !(b.id === boardId && b.userId === userId));
  return true;
}

// ---- Full board (lists + cards + checklist + comments) ----
export async function getBoardFullData(
  boardId: number,
  userId: number
): Promise<{ lists: BoardListItem[]; cards: BoardCardItem[]; checklistItems: BoardChecklistItemType[]; comments: BoardCardCommentItem[] }> {
  const lists = await getBoardLists(boardId, userId);
  const cards = await getBoardCards(boardId, userId);
  const cardIds = cards.map((c) => c.id);

  const isDb = await checkDb();
  if (isDb) {
    try {
      const checklistRows = cardIds.length
        ? await db.select().from(schema.boardChecklistItems).where(eq(schema.boardChecklistItems.userId, userId))
        : [];
      const commentRows = cardIds.length
        ? await db.select().from(schema.boardCardComments).where(eq(schema.boardCardComments.userId, userId))
        : [];
      return {
        lists,
        cards,
        checklistItems: checklistRows.filter((i) => cardIds.includes(i.cardId)).map(mapChecklistItem),
        comments: commentRows.filter((c) => cardIds.includes(c.cardId)).map(mapComment),
      };
    } catch {
      // fallback
    }
  }

  return {
    lists,
    cards,
    checklistItems: memStore.boardChecklistItems
      .filter((i) => cardIds.includes(i.cardId) && i.userId === userId)
      .map(mapChecklistItem),
    comments: memStore.boardCardComments.filter((c) => cardIds.includes(c.cardId) && c.userId === userId).map(mapComment),
  };
}

// ---- Lists ----
export async function getBoardLists(boardId: number, userId: number): Promise<BoardListItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const rows = await db
        .select()
        .from(schema.boardLists)
        .where(and(eq(schema.boardLists.boardId, boardId), eq(schema.boardLists.userId, userId), eq(schema.boardLists.archived, false)))
        .orderBy(schema.boardLists.position, schema.boardLists.id);
      return rows.map(mapList);
    } catch {
      // fallback
    }
  }
  return memStore.boardLists
    .filter((l) => l.boardId === boardId && l.userId === userId && !l.archived)
    .sort((a, b) => a.position - b.position || a.id - b.id)
    .map(mapList);
}

export async function createList(boardId: number, userId: number, title: string, position?: number): Promise<BoardListItem> {
  const isDb = await checkDb();
  const pos = position ?? (await getBoardLists(boardId, userId)).length;

  if (isDb) {
    try {
      const [row] = await db.insert(schema.boardLists).values({ boardId, userId, title, position: pos }).returning();
      return mapList(row);
    } catch {
      // fallback
    }
  }
  const id = memStore.boardLists.length > 0 ? Math.max(...memStore.boardLists.map((l) => l.id)) + 1 : 1;
  const list = { id, boardId, userId, title, position: pos, archived: false, createdAt: new Date().toISOString() };
  memStore.boardLists.push(list);
  return mapList(list);
}

export async function updateList(
  listId: number,
  userId: number,
  updates: { title?: string; position?: number; archived?: boolean }
): Promise<BoardListItem | null> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [updated] = await db
        .update(schema.boardLists)
        .set(updates)
        .where(and(eq(schema.boardLists.id, listId), eq(schema.boardLists.userId, userId)))
        .returning();
      if (updated) return mapList(updated);
    } catch {
      // fallback
    }
  }
  const l = memStore.boardLists.find((x) => x.id === listId && x.userId === userId);
  if (!l) return null;
  Object.assign(l, updates);
  return mapList(l);
}

export async function reorderLists(_boardId: number, userId: number, orderedListIds: number[]): Promise<boolean> {
  // a dona de cada lista é conferida em updateList (userId); o boardId só identifica o quadro na chamada
  for (let i = 0; i < orderedListIds.length; i++) {
    await updateList(orderedListIds[i], userId, { position: i });
  }
  return true;
}

export async function deleteList(listId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.boardLists).where(and(eq(schema.boardLists.id, listId), eq(schema.boardLists.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  const cardIds = memStore.boardCards.filter((c) => c.listId === listId && c.userId === userId).map((c) => c.id);
  memStore.boardCardComments = memStore.boardCardComments.filter((c) => !cardIds.includes(c.cardId));
  memStore.boardChecklistItems = memStore.boardChecklistItems.filter((i) => !cardIds.includes(i.cardId));
  memStore.boardCards = memStore.boardCards.filter((c) => !(c.listId === listId && c.userId === userId));
  memStore.boardLists = memStore.boardLists.filter((l) => !(l.id === listId && l.userId === userId));
  return true;
}

// ---- Cards ----
export async function getBoardCards(boardId: number, userId: number): Promise<BoardCardItem[]> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const rows = await db
        .select()
        .from(schema.boardCards)
        .where(and(eq(schema.boardCards.boardId, boardId), eq(schema.boardCards.userId, userId), eq(schema.boardCards.archived, false)))
        .orderBy(schema.boardCards.position, schema.boardCards.id);
      return rows.map(mapCard);
    } catch {
      // fallback
    }
  }
  return memStore.boardCards
    .filter((c) => c.boardId === boardId && c.userId === userId && !c.archived)
    .sort((a, b) => a.position - b.position || a.id - b.id)
    .map(mapCard);
}

/** Um card da pessoa pelo id (usado pelo preenchimento automático). */
export async function getCardById(userId: number, cardId: number): Promise<BoardCardItem | null> {
  if (!Number.isInteger(cardId)) return null;
  if (await checkDb()) {
    try {
      const [c] = await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)));
      return c ? mapCard(c) : null;
    } catch {
      // fallback
    }
  }
  const c = memStore.boardCards.find((x) => x.id === cardId && x.userId === userId);
  return c ? mapCard(c) : null;
}

export async function createCard(
  listId: number,
  userId: number,
  data: Partial<BoardCardItem> & { title: string }
): Promise<BoardCardItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [list] = await db.select().from(schema.boardLists).where(and(eq(schema.boardLists.id, listId), eq(schema.boardLists.userId, userId)));
      if (!list) throw new Error('Lista não encontrada ou não pertence ao usuário.');

      const existing = await db.select().from(schema.boardCards).where(eq(schema.boardCards.listId, listId));
      const [row] = await db
        .insert(schema.boardCards)
        .values({
          listId,
          boardId: list.boardId,
          userId,
          title: data.title,
          description: data.description || '',
          priority: data.priority || 'media',
          labels: JSON.stringify(data.labels || []),
          assignee: data.assignee || '',
          dueDate: data.dueDate || null,
          position: data.position ?? existing.length,
        })
        .returning();
      return mapCard(row);
    } catch {
      // fallback
    }
  }

  const list = memStore.boardLists.find((l) => l.id === listId && l.userId === userId);
  if (!list) throw new Error('Lista não encontrada ou não pertence ao usuário.');

  const id = memStore.boardCards.length > 0 ? Math.max(...memStore.boardCards.map((c) => c.id)) + 1 : 1;
  const position = data.position ?? memStore.boardCards.filter((c) => c.listId === listId).length;
  const now = new Date().toISOString();
  const card = {
    id,
    listId,
    boardId: list.boardId,
    userId,
    title: data.title,
    description: data.description || '',
    priority: data.priority || 'media',
    labels: JSON.stringify(data.labels || []),
    assignee: data.assignee || '',
    dueDate: data.dueDate || null,
    position,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };
  memStore.boardCards.push(card);
  return mapCard(card);
}

export async function updateCard(
  cardId: number,
  userId: number,
  updates: Partial<Pick<BoardCardItem, 'title' | 'description' | 'priority' | 'labels' | 'assignee' | 'dueDate' | 'archived'>>
): Promise<BoardCardItem | null> {
  const isDb = await checkDb();
  const patch: any = { ...updates, updatedAt: new Date() };
  if (updates.labels !== undefined) patch.labels = JSON.stringify(updates.labels);

  if (isDb) {
    try {
      const [updated] = await db
        .update(schema.boardCards)
        .set(patch)
        .where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)))
        .returning();
      if (updated) return mapCard(updated);
    } catch {
      // fallback
    }
  }
  const c = memStore.boardCards.find((x) => x.id === cardId && x.userId === userId);
  if (!c) return null;
  Object.assign(c, { ...updates, labels: updates.labels !== undefined ? JSON.stringify(updates.labels) : c.labels, updatedAt: new Date().toISOString() });
  return mapCard(c);
}

// Move um cartão para (possivelmente) outra lista, numa posição específica,
// reindexando as posições de forma estável na(s) lista(s) afetada(s).
export async function moveCard(cardId: number, userId: number, targetListId: number, targetPosition: number): Promise<boolean> {
  const isDb = await checkDb();

  if (isDb) {
    try {
      const [card] = await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)));
      if (!card) return false;
      const [targetList] = await db
        .select()
        .from(schema.boardLists)
        .where(and(eq(schema.boardLists.id, targetListId), eq(schema.boardLists.userId, userId)));
      if (!targetList) return false;

      const sourceListId = card.listId;
      await db.update(schema.boardCards).set({ listId: targetListId }).where(eq(schema.boardCards.id, cardId));

      const targetCards = (await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.listId, targetListId), eq(schema.boardCards.archived, false))))
        .filter((c) => c.id !== cardId)
        .sort((a, b) => a.position - b.position);
      const clampedPos = Math.max(0, Math.min(targetPosition, targetCards.length));
      targetCards.splice(clampedPos, 0, { ...card, listId: targetListId } as any);

      for (let i = 0; i < targetCards.length; i++) {
        await db.update(schema.boardCards).set({ position: i }).where(eq(schema.boardCards.id, targetCards[i].id));
      }

      if (sourceListId !== targetListId) {
        const sourceCards = (await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.listId, sourceListId), eq(schema.boardCards.archived, false))))
          .sort((a, b) => a.position - b.position);
        for (let i = 0; i < sourceCards.length; i++) {
          await db.update(schema.boardCards).set({ position: i }).where(eq(schema.boardCards.id, sourceCards[i].id));
        }
      }
      return true;
    } catch {
      // fallback
    }
  }

  const card = memStore.boardCards.find((c) => c.id === cardId && c.userId === userId);
  if (!card) return false;
  const targetList = memStore.boardLists.find((l) => l.id === targetListId && l.userId === userId);
  if (!targetList) return false;

  const sourceListId = card.listId;
  card.listId = targetListId;

  const targetCards = memStore.boardCards
    .filter((c) => c.listId === targetListId && c.id !== cardId && !c.archived)
    .sort((a, b) => a.position - b.position);
  const clampedPos = Math.max(0, Math.min(targetPosition, targetCards.length));
  targetCards.splice(clampedPos, 0, card);
  targetCards.forEach((c, i) => (c.position = i));

  if (sourceListId !== targetListId) {
    const sourceCards = memStore.boardCards
      .filter((c) => c.listId === sourceListId && !c.archived)
      .sort((a, b) => a.position - b.position);
    sourceCards.forEach((c, i) => (c.position = i));
  }
  return true;
}

export async function deleteCard(cardId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.boardCards).where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  memStore.boardCardComments = memStore.boardCardComments.filter((c) => c.cardId !== cardId);
  memStore.boardChecklistItems = memStore.boardChecklistItems.filter((i) => i.cardId !== cardId);
  memStore.boardCards = memStore.boardCards.filter((c) => !(c.id === cardId && c.userId === userId));
  return true;
}

// ---- Checklist items ----
export async function addChecklistItem(cardId: number, userId: number, text: string, done = false): Promise<BoardChecklistItemType> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [card] = await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)));
      if (!card) throw new Error('Cartão não encontrado ou não pertence ao usuário.');
      const existing = await db.select().from(schema.boardChecklistItems).where(eq(schema.boardChecklistItems.cardId, cardId));
      const [row] = await db
        .insert(schema.boardChecklistItems)
        .values({ cardId, userId, text, done, position: existing.length })
        .returning();
      return mapChecklistItem(row);
    } catch {
      // fallback
    }
  }
  const card = memStore.boardCards.find((c) => c.id === cardId && c.userId === userId);
  if (!card) throw new Error('Cartão não encontrado ou não pertence ao usuário.');
  const id = memStore.boardChecklistItems.length > 0 ? Math.max(...memStore.boardChecklistItems.map((i) => i.id)) + 1 : 1;
  const position = memStore.boardChecklistItems.filter((i) => i.cardId === cardId).length;
  const item = { id, cardId, userId, text, done, position, createdAt: new Date().toISOString() };
  memStore.boardChecklistItems.push(item);
  return mapChecklistItem(item);
}

export async function toggleChecklistItem(itemId: number, userId: number, done: boolean): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db
        .update(schema.boardChecklistItems)
        .set({ done })
        .where(and(eq(schema.boardChecklistItems.id, itemId), eq(schema.boardChecklistItems.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  const item = memStore.boardChecklistItems.find((i) => i.id === itemId && i.userId === userId);
  if (!item) return false;
  item.done = done;
  return true;
}

export async function updateChecklistItemText(itemId: number, userId: number, text: string): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db
        .update(schema.boardChecklistItems)
        .set({ text })
        .where(and(eq(schema.boardChecklistItems.id, itemId), eq(schema.boardChecklistItems.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  const item = memStore.boardChecklistItems.find((i) => i.id === itemId && i.userId === userId);
  if (!item) return false;
  item.text = text;
  return true;
}

export async function deleteChecklistItem(itemId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.boardChecklistItems).where(and(eq(schema.boardChecklistItems.id, itemId), eq(schema.boardChecklistItems.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  memStore.boardChecklistItems = memStore.boardChecklistItems.filter((i) => !(i.id === itemId && i.userId === userId));
  return true;
}

// ---- Comments / activity ----
export async function addComment(cardId: number, userId: number, authorName: string, text: string): Promise<BoardCardCommentItem> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      const [card] = await db.select().from(schema.boardCards).where(and(eq(schema.boardCards.id, cardId), eq(schema.boardCards.userId, userId)));
      if (!card) throw new Error('Cartão não encontrado ou não pertence ao usuário.');
      const [row] = await db.insert(schema.boardCardComments).values({ cardId, userId, authorName, text }).returning();
      return mapComment(row);
    } catch {
      // fallback
    }
  }
  const card = memStore.boardCards.find((c) => c.id === cardId && c.userId === userId);
  if (!card) throw new Error('Cartão não encontrado ou não pertence ao usuário.');
  const id = memStore.boardCardComments.length > 0 ? Math.max(...memStore.boardCardComments.map((c) => c.id)) + 1 : 1;
  const comment = { id, cardId, userId, authorName, text, createdAt: new Date().toISOString() };
  memStore.boardCardComments.push(comment);
  return mapComment(comment);
}

export async function deleteComment(commentId: number, userId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.boardCardComments).where(and(eq(schema.boardCardComments.id, commentId), eq(schema.boardCardComments.userId, userId)));
      return true;
    } catch {
      // fallback
    }
  }
  memStore.boardCardComments = memStore.boardCardComments.filter((c) => !(c.id === commentId && c.userId === userId));
  return true;
}

// Cancela a assinatura: o acesso continua até o fim do período já pago, e não há novas cobranças
// (como o pagamento é mensal e manual, cancelar = parar de lembrar/cobrar).
export async function cancelUserSubscription(userId: number) {
  const user = await findUserById(userId);
  if (!user) return { success: false, error: 'Usuário não encontrado.' };
  if (user.subscriptionStatus !== 'active') {
    return { success: false, error: 'Não há assinatura ativa para cancelar.' };
  }
  await updateUserRecord(userId, { subscriptionStatus: 'canceled' });

  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.update(schema.subscriptions).set({ status: 'canceled', updatedAt: new Date() }).where(eq(schema.subscriptions.userId, userId));
    } catch {}
  } else {
    const sub = memStore.subscriptions.find((x: any) => x.userId === userId);
    if (sub) sub.status = 'canceled';
  }
  return { success: true, accessUntil: user.subscriptionRenewalDate || null };
}

// Lista quem precisa de lembrete hoje (teste acabando ou assinatura vencendo) — usado pelo cron diário.
export async function getUsersNeedingReminder(now: Date = new Date()) {
  const data = await getAdminDashboardData();
  const out: { email: string; name: string; kind: 'trial' | 'subscription'; daysLeft: number }[] = [];
  for (const u of data.users) {
    if (u.role === 'admin') continue;
    const access = computeAccess(
      { role: u.role, subscriptionStatus: u.subscriptionStatus, trialEndsAt: u.trialEndsAt, subscriptionRenewalDate: u.subscriptionRenewalDate, founder: (u as any).founder },
      now
    );
    if (!access.hasAccess) continue;
    if (access.effectiveStatus === 'trial' && (access.daysLeft === 2 || access.daysLeft === 1)) {
      out.push({ email: u.email, name: u.name, kind: 'trial', daysLeft: access.daysLeft });
    }
    if (access.effectiveStatus === 'active' && (access.daysLeft === 3 || access.daysLeft === 1)) {
      out.push({ email: u.email, name: u.name, kind: 'subscription', daysLeft: access.daysLeft });
    }
  }
  return out;
}


// ===============================================================
// ROTEIRO DE METAS (marcos do ciclo de foco)
// ===============================================================
function mapMilestone(m: any): CycleMilestone {
  return {
    ...m,
    description: m.description || '',
    doneAt: m.doneAt instanceof Date ? m.doneAt.toISOString() : m.doneAt || null,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  };
}

// Confere que o ciclo pertence ao usuário (nunca confiar no cycleId vindo do navegador).
async function userOwnsCycle(userId: number, cycleId: number): Promise<FocusCycle | null> {
  const cycles = await getAllFocusCycles(userId);
  return cycles.find((c) => c.id === cycleId) || null;
}

export async function getMilestones(userId: number, cycleId: number): Promise<CycleMilestone[]> {
  if (!(await userOwnsCycle(userId, cycleId))) return [];
  const isDb = await checkDb();
  if (isDb) {
    try {
      const rows = await db
        .select()
        .from(schema.cycleMilestones)
        .where(and(eq(schema.cycleMilestones.cycleId, cycleId), eq(schema.cycleMilestones.userId, userId)))
        .orderBy(schema.cycleMilestones.targetDay, schema.cycleMilestones.position, schema.cycleMilestones.id);
      return rows.map(mapMilestone);
    } catch {}
  }
  return memStore.cycleMilestones
    .filter((m) => m.cycleId === cycleId && m.userId === userId)
    .sort((a, b) => a.targetDay - b.targetDay || a.position - b.position || a.id - b.id)
    .map(mapMilestone);
}

export async function createMilestone(
  userId: number,
  cycleId: number,
  data: { title: string; description?: string; targetDay: number }
): Promise<CycleMilestone | null> {
  const cycle = await userOwnsCycle(userId, cycleId);
  if (!cycle) return null;
  const targetDay = Math.max(1, Math.min(cycle.durationDays, Math.round(Number(data.targetDay) || 1)));
  const existing = await getMilestones(userId, cycleId);
  const position = existing.length;

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [row] = await db
        .insert(schema.cycleMilestones)
        .values({ cycleId, userId, title: data.title, description: data.description || '', targetDay, position })
        .returning();
      return mapMilestone(row);
    } catch {}
  }
  const id = memStore.cycleMilestones.length > 0 ? Math.max(...memStore.cycleMilestones.map((m) => m.id)) + 1 : 1;
  const m = { id, cycleId, userId, title: data.title, description: data.description || '', targetDay, done: false, doneAt: null, position, createdAt: new Date().toISOString() };
  memStore.cycleMilestones.push(m);
  return mapMilestone(m);
}

export async function updateMilestone(
  userId: number,
  milestoneId: number,
  updates: { title?: string; description?: string; targetDay?: number; done?: boolean }
): Promise<CycleMilestone | null> {
  const patch: any = {};
  if (updates.title !== undefined) patch.title = updates.title;
  if (updates.description !== undefined) patch.description = updates.description;
  if (updates.targetDay !== undefined) patch.targetDay = Math.max(1, Math.round(Number(updates.targetDay) || 1));
  if (updates.done !== undefined) {
    patch.done = Boolean(updates.done);
    patch.doneAt = updates.done ? new Date() : null;
  }

  const isDb = await checkDb();
  if (isDb) {
    try {
      const [row] = await db
        .update(schema.cycleMilestones)
        .set(patch)
        .where(and(eq(schema.cycleMilestones.id, milestoneId), eq(schema.cycleMilestones.userId, userId)))
        .returning();
      if (row) return mapMilestone(row);
    } catch {}
  }
  const m = memStore.cycleMilestones.find((x) => x.id === milestoneId && x.userId === userId);
  if (!m) return null;
  Object.assign(m, patch, patch.doneAt !== undefined ? { doneAt: patch.doneAt ? patch.doneAt.toISOString() : null } : {});
  return mapMilestone(m);
}

export async function deleteMilestone(userId: number, milestoneId: number): Promise<boolean> {
  const isDb = await checkDb();
  if (isDb) {
    try {
      await db.delete(schema.cycleMilestones).where(and(eq(schema.cycleMilestones.id, milestoneId), eq(schema.cycleMilestones.userId, userId)));
      return true;
    } catch {}
  }
  memStore.cycleMilestones = memStore.cycleMilestones.filter((m) => !(m.id === milestoneId && m.userId === userId));
  return true;
}

// Gera o roteiro sugerido do ciclo. Sem `force`, só cria se o ciclo ainda não tiver marcos
// (seguro para ser chamado mais de uma vez). Com `force`, apaga os marcos atuais e recria.
export async function generateRoadmapForCycle(userId: number, cycleId: number, force = false): Promise<CycleMilestone[]> {
  const cycle = await userOwnsCycle(userId, cycleId);
  if (!cycle) return [];

  const existing = await getMilestones(userId, cycleId);
  if (existing.length > 0 && !force) return existing;
  if (existing.length > 0 && force) {
    for (const m of existing) await deleteMilestone(userId, m.id);
  }

  const drafts = generateRoadmap({
    mainGoal: cycle.mainGoal,
    secondaryGoals: cycle.secondaryGoals,
    durationDays: cycle.durationDays,
    routineLevel: cycle.routineLevel,
  });
  for (const d of drafts) {
    await createMilestone(userId, cycleId, d);
  }
  return getMilestones(userId, cycleId);
}
