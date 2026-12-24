import { pgTable, serial, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  subscriptionStatus: text("subscription_status").notNull().default("trial"), // 'trial' | 'active' | 'expired' | 'suspended'
  trialEndsAt: timestamp("trial_ends_at"),
  subscriptionRenewalDate: text("subscription_renewal_date"),
  pixKey: text("pix_key"),
  pixKeyType: text("pix_key_type").default("cpf"), // 'cpf' | 'email' | 'telefone' | 'aleatoria'
  timezone: text("timezone").notNull().default("America/Sao_Paulo"),
  themePreference: text("theme_preference").notNull().default("dark"),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: text("referred_by"),
  whatsappPhone: text("whatsapp_phone"),
  adminPermissions: text("admin_permissions"), // JSON com as permissões do administrador; vazio = administrador antigo (acesso operacional completo)
  feedMuted: boolean("feed_muted").notNull().default(false), // silenciado pela moderação: não publica nem comenta
  avatarUrl: text("avatar_url"), // foto de perfil (/api/media?k=...)
  bio: text("bio"), // frase curta do perfil (até 160 caracteres), visível para outros membros
  assistantName: text("assistant_name"), // nome que a pessoa deu ao secretário (vazio = ainda não batizou)
  signupSource: text("signup_source"), // de onde veio no cadastro (utm_source, indicação, Ritus ou direto)
  leagueTier: integer("league_tier").notNull().default(0), // liga semanal: 0 Bronze ... 5 Diamante
  seasonTier: integer("season_tier").notNull().default(0),
  leagueOptOut: boolean("league_opt_out").notNull().default(false), // não aparece nas ligas
  pushOptOut: boolean("push_opt_out").notNull().default(false), // desligou as notificações de propósito (padrão: ligadas)
  xpTotal: integer("xp_total").notNull().default(0), // Pontos de Ritmo (cópia do cálculo, para o Feed)
  level: integer("level").notNull().default(1), // nível atual (1 a 12), define a moldura da foto
  autofill: boolean("autofill").notNull().default(true), // preenchimento automático entre agenda, quadros, finanças e lembretes
  weekKey: text("week_key"), // segunda-feira da semana dos pontos abaixo (ranking entre amigos)
  weekXp: integer("week_xp").notNull().default(0),
  storyAuto: boolean("story_auto").notNull().default(false), // publica sozinho nos stories as conquistas e o "ao vivo"
  socialSeenAt: timestamp("social_seen_at"), // última vez que abriu a Atividade do Feed (curtidas, comentários, seguidores)
  founder: boolean("founder").notNull().default(false), // Fundador: um dos 50 primeiros, acesso vitalício sem pagar
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const focusCycles = pgTable("focus_cycles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  mainGoal: text("main_goal").notNull(),
  secondaryGoals: text("secondary_goals").default("[]"),
  durationDays: integer("duration_days").notNull(), // 7, 21, 40, 90
  startDate: text("start_date").notNull(), // YYYY-MM-DD
  endDate: text("end_date").notNull(), // YYYY-MM-DD
  routineLevel: text("routine_level").notNull().default("equilibrado"), // leve, equilibrado, intensivo
  preferredTimes: text("preferred_times").default(""),
  digitalLimits: text("digital_limits").default(""),
  status: text("status").notNull().default("active"), // active, completed, paused
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cycleId: integer("cycle_id").references(() => focusCycles.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  category: text("category").notNull().default("geral"), // trabalho, estudo, saude, financas, pessoal
  priority: text("priority").notNull().default("media"), // baixa, media, alta
  date: text("date").notNull(), // YYYY-MM-DD
  startTime: text("start_time").default(""),
  estimatedMinutes: integer("estimated_minutes").default(30),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  isRecurring: boolean("is_recurring").notNull().default(false),
  recurrenceRule: text("recurrence_rule").default(""), // daily, weekdays, weekly
  timeBlock: text("time_block").default("Manhã"), // Manhã, Tarde, Noite, Flexível
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cycleId: integer("cycle_id").references(() => focusCycles.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  category: text("category").notNull().default("geral"), // movimento, estudo, mente, sono, hidratacao, desconexao, personalizado
  targetFrequency: text("target_frequency").notNull().default("diario"),
  notes: text("notes").default(""),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habitLogs = pgTable("habit_logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id").notNull().references(() => habits.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // YYYY-MM-DD
  completed: boolean("completed").notNull().default(true),
  value: text("value").default(""),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const focusSessions = pgTable("focus_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cycleId: integer("cycle_id").references(() => focusCycles.id, { onDelete: "set null" }),
  focusTopic: text("focus_topic").default(""),
  durationMinutes: integer("duration_minutes").notNull(),
  sessionType: text("session_type").notNull().default("custom"), // 25_5, 50_10, custom
  status: text("status").notNull().default("completed"), // completed, interrupted
  date: text("date").notNull(), // YYYY-MM-DD
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  cycleId: integer("cycle_id").references(() => focusCycles.id, { onDelete: "set null" }),
  date: text("date").notNull(), // YYYY-MM-DD
  entryType: text("entry_type").notNull().default("daily_checkin"), // daily_checkin, weekly_review
  energyScore: integer("energy_score").default(3), // 1..5
  moodScore: integer("mood_score").default(3), // 1..5
  focusScore: integer("focus_score").default(3), // 1..5
  workedWell: text("worked_well").default(""),
  nextStep: text("next_step").default(""),
  difficulties: text("difficulties").default(""),
  notes: text("notes").default(""),
  reflectionEasier: text("reflection_easier").default(""), // "O que fiz hoje que tornou minha vida mais fácil?"
  reflectionAvoid: text("reflection_avoid").default(""), // "O que fiz hoje que não devo repetir?"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const financeTransactions = pgTable("finance_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // 'income' | 'expense'
  description: text("description").notNull(),
  amountCents: integer("amount_cents").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  category: text("category").notNull().default("outros"),
  paymentMethod: text("payment_method").default("pix"),
  accountWallet: text("account_wallet").notNull().default("Principal"),
  isRecurring: boolean("is_recurring").notNull().default(false),
  recurrenceInterval: text("recurrence_interval").default("mensal"),
  isInstallment: boolean("is_installment").notNull().default(false),
  currentInstallment: integer("current_installment").default(1),
  totalInstallments: integer("total_installments").default(1),
  status: text("status").notNull().default("paid"), // paid, pending, received, overdue
  dueDate: text("due_date"),
  notes: text("notes").default(""),
  source: text("source").notNull().default("web"), // web, whatsapp, api
  syncedToSheets: boolean("synced_to_sheets").notNull().default(false),
  sheetsRowId: text("sheets_row_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const financeBudgets = pgTable("finance_budgets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  monthYear: text("month_year").notNull(), // YYYY-MM
  budgetLimitCents: integer("budget_limit_cents").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const integrationsConfig = pgTable("integrations_config", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  whatsappPhone: text("whatsapp_phone"),
  whatsappStatus: text("whatsapp_status").notNull().default("disconnected"),
  sheetsStatus: text("sheets_status").notNull().default("disconnected"),
  sheetsSpreadsheetId: text("sheets_spreadsheet_id"),
  sheetsSpreadsheetName: text("sheets_spreadsheet_name").default("Ritmo - Finanças Pessoais"),
  sheetsAutoSync: boolean("sheets_auto_sync").notNull().default(true),
  remindersConfig: text("reminders_config").default('{"tasks":true,"habits":true,"financeDue":true,"weeklyReview":true}'),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const affiliateReferrals = pgTable("affiliate_referrals", {
  id: serial("id").primaryKey(),
  affiliateUserId: integer("affiliate_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  referredUserId: integer("referred_user_id").references(() => users.id, { onDelete: "set null" }),
  referralCode: text("referral_code").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  clickCount: integer("click_count").notNull().default(1),
  status: text("status").notNull().default("active"), // active, converted, fraud_blocked
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const affiliateCommissions = pgTable("affiliate_commissions", {
  id: serial("id").primaryKey(),
  affiliateUserId: integer("affiliate_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  referredUserId: integer("referred_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  orderReference: text("order_reference").notNull(),
  baseAmountCents: integer("base_amount_cents").notNull(),
  commissionRatePercent: integer("commission_rate_percent").notNull().default(25),
  level: integer("level").notNull().default(1), // 1 = indicação direta; 2 a 4 = rede
  commissionCents: integer("commission_cents").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, paid, refunded, reversed
  payoutReference: text("payout_reference"),
  payoutStatus: text("payout_status").notNull().default("manual"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const affiliateSettings = pgTable("affiliate_settings", {
  id: serial("id").primaryKey(),
  commissionRatePercent: integer("commission_rate_percent").notNull().default(35),
  attributionWindowDays: integer("attribution_window_days").notNull().default(60),
  minPayoutCents: integer("min_payout_cents").notNull().default(2394), // R$ 23,94 (valor mínimo para saque)
  terms: text("terms").notNull().default("Comissão total de 35% sobre pagamentos recorrentes elegíveis: 25% para quem indica diretamente (nível 1) e 10% distribuídos até o quarto nível da rede (5% no nível 2, 3% no nível 3 e 2% no nível 4). Resgate via chave PIX."),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  attempts: integer("attempts").notNull().default(0), // tentativas erradas: 5 e o código é invalidado
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().default("pro_monthly"),
  amountCents: integer("amount_cents").notNull().default(3990),
  status: text("status").notNull().default("trial"), // trial, active, past_due, canceled, expired
  provider: text("provider").notNull().default("pix_mercadopago"),
  renewalDate: text("renewal_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  orderReference: text("order_reference").notNull().unique(),
  amountCents: integer("amount_cents").notNull(),
  discountCents: integer("discount_cents").notNull().default(0),
  couponCode: text("coupon_code"),
  status: text("status").notNull().default("pending"), // pending, paid, failed, refunded
  paymentMethod: text("payment_method").notNull().default("pix"), // pix, credit_card
  paidAt: timestamp("paid_at"),
  pixQrCode: text("pix_qr_code"),
  pixCopiaECola: text("pix_copia_e_cola"),
  invoiceUrl: text("invoice_url"),
  providerPaymentId: text("provider_payment_id"), // ID do pagamento no Mercado Pago, quando real
  isSimulated: boolean("is_simulated").notNull().default(true), // false quando confirmado via Mercado Pago real
  createdAt: timestamp("created_at").defaultNow().notNull(),
  kind: text("kind").notNull().default("subscription"), // subscription | team
  teamId: integer("team_id"), // preenchido quando o pagamento é a compra de acesso a uma equipe
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountPercent: integer("discount_percent").default(0),
  discountCents: integer("discount_cents").default(0),
  active: boolean("active").notNull().default(true),
  maxUses: integer("max_uses").notNull().default(100),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: text("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// ROTEIRO DE METAS — marcos de cada ciclo de foco
// ---------------------------------------------------------------------------
export const cycleMilestones = pgTable("cycle_milestones", {
  id: serial("id").primaryKey(),
  cycleId: integer("cycle_id").notNull().references(() => focusCycles.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  targetDay: integer("target_day").notNull(), // dia do ciclo (1..duração)
  done: boolean("done").notNull().default(false),
  doneAt: timestamp("done_at"),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// KANBAN BOARDS ("Quadros") — módulo de organização visual estilo Trello
// ---------------------------------------------------------------------------
export const boards = pgTable("boards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  color: text("color").notNull().default("emerald"),
  position: integer("position").notNull().default(0),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const boardLists = pgTable("board_lists", {
  id: serial("id").primaryKey(),
  boardId: integer("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  position: integer("position").notNull().default(0),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const boardCards = pgTable("board_cards", {
  id: serial("id").primaryKey(),
  listId: integer("list_id").notNull().references(() => boardLists.id, { onDelete: "cascade" }),
  boardId: integer("board_id").notNull().references(() => boards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  priority: text("priority").notNull().default("media"), // baixa, media, alta
  labels: text("labels").default("[]"), // JSON string[]
  assignee: text("assignee").default(""), // campo livre (app não tem times/multiusuário)
  dueDate: text("due_date"), // YYYY-MM-DD
  position: integer("position").notNull().default(0),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const boardChecklistItems = pgTable("board_checklist_items", {
  id: serial("id").primaryKey(),
  cardId: integer("card_id").notNull().references(() => boardCards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  done: boolean("done").notNull().default(false),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const boardCardComments = pgTable("board_card_comments", {
  id: serial("id").primaryKey(),
  cardId: integer("card_id").notNull().references(() => boardCards.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const affiliateWithdrawals = pgTable("affiliate_withdrawals", {
  id: serial("id").primaryKey(),
  affiliateUserId: integer("affiliate_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amountCents: integer("amount_cents").notNull(),
  pixKey: text("pix_key").notNull(),
  pixKeyType: text("pix_key_type").notNull().default("cpf"), // cpf, email, telefone, aleatoria
  status: text("status").notNull().default("pending"), // pending, approved, paid, rejected
  notes: text("notes"),
  receiptReference: text("receipt_reference"),
  receiptUrl: text("receipt_url"), // comprovante do Pix anexado pelo admin (/api/media?k=...)
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

// ---------------------------------------------------------------------------
// AUDITORIA DO PAINEL ADMINISTRATIVO — quem fez o quê e quando
// ---------------------------------------------------------------------------
export const adminAuditLog = pgTable("admin_audit_log", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id"),
  adminEmail: text("admin_email").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// FEED SOCIAL, EQUIPES PAGAS E REPASSES
// ---------------------------------------------------------------------------
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  ownerUserId: integer("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  code: text("code").notNull(), // único (índice na migração); usado no link da equipe
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  priceCents: integer("price_cents").notNull().default(0),
  periodDays: integer("period_days").notNull().default(0), // 0 = acesso único; 30 = renova a cada 30 dias
  freeForReferred: boolean("free_for_referred").notNull().default(true),
  membersCanPost: boolean("members_can_post").notNull().default(false),
  active: boolean("active").notNull().default(true),
  listed: boolean("listed").notNull().default(true), // aparece em "Achar Ritus"
  viewCount: integer("view_count").notNull().default(0), // acessos à página do Ritus (ranking dos mais acessados)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  source: text("source").notNull().default("purchase"), // owner | referral | purchase | free
  status: text("status").notNull().default("active"), // active | removed
  expiresAt: text("expires_at"), // YYYY-MM-DD; vazio = sem prazo
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teamEarnings = pgTable("team_earnings", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => teams.id, { onDelete: "cascade" }),
  ownerUserId: integer("owner_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  buyerUserId: integer("buyer_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  orderReference: text("order_reference").notNull(), // único (índice na migração)
  grossCents: integer("gross_cents").notNull(),
  platformFeeCents: integer("platform_fee_cents").notNull(),
  ownerCents: integer("owner_cents").notNull(),
  status: text("status").notNull().default("approved"), // approved | refunded | reversed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedPosts = pgTable("feed_posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  teamId: integer("team_id"), // vazio = feed geral; preenchido = só para membros da equipe
  kind: text("kind").notNull().default("text"), // text | achievement
  body: text("body").notNull().default(""),
  payload: text("payload"), // JSON da conquista (validado no servidor)
  imageUrl: text("image_url"), // foto da publicação (/api/media?k=... ou /ritus/... das publicações iniciais)
  status: text("status").notNull().default("visible"), // visible | hidden
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedLikes = pgTable("feed_likes", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => feedPosts.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedComments = pgTable("feed_comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => feedPosts.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  imageUrl: text("image_url"), // foto opcional no comentário
  status: text("status").notNull().default("visible"), // visible | hidden
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedReports = pgTable("feed_reports", {
  id: serial("id").primaryKey(),
  targetType: text("target_type").notNull(), // post | comment
  targetId: integer("target_id").notNull(),
  reporterUserId: integer("reporter_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason").notNull().default(""),
  status: text("status").notNull().default("open"), // open | dismissed | actioned
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// ARQUIVOS (fotos do Feed e comprovantes de Pix), CONVITES DE ADMIN E NOTIFICAÇÕES
// ---------------------------------------------------------------------------
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(), // 32 caracteres hex, impossível de adivinhar
  ownerUserId: integer("owner_user_id").references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull().default("feed"), // feed | receipt
  mime: text("mime").notNull(),
  data: text("data").notNull(), // base64
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminInvites = pgTable("admin_invites", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  permissions: text("permissions"),
  invitedBy: text("invited_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  perDay: integer("per_day").notNull().default(3), // 1, 2 ou 3 notificações por dia
  hours: text("hours"), // horários escolhidos pela pessoa, ex.: "7,12,21" (vazio = 8h, 13h, 19h)
  lastSentAt: timestamp("last_sent_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Treinos com GPS (corrida, caminhada, pedal, trilha) ou lançados à mão.
export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sport: text("sport").notNull(), // corrida, caminhada, bike, trilha
  title: text("title").notNull(),
  notes: text("notes").notNull().default(""),
  startedAt: timestamp("started_at").notNull(),
  movingS: integer("moving_s").notNull(), // tempo em movimento (sem as pausas)
  elapsedS: integer("elapsed_s").notNull(), // tempo total do início ao fim
  distanceM: integer("distance_m").notNull(),
  elevationGainM: integer("elevation_gain_m"),
  route: text("route").notNull().default(""), // rota completa (polyline do Google, 5 casas)
  splits: text("splits").notNull().default("[]"), // JSON: parciais por km
  source: text("source").notNull().default("gps"), // gps | manual
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Lembretes do secretário: tocam no celular (Web Push) e no app na hora marcada.
export const reminders = pgTable("reminders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  remindAt: timestamp("remind_at").notNull(),
  taskId: integer("task_id"), // compromisso da agenda ligado ao lembrete (opcional)
  repeat: text("repeat"), // 'daily' | 'weekly:1,3' | 'monthly:10' (null = uma vez só)
  sentAt: timestamp("sent_at"),
  doneAt: timestamp("done_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Consentimentos da LGPD (termos, dados de saúde, GPS, voz), com a versão aceita e a data.
export const consents = pgTable("consents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // termos | saude | gps | voz
  version: text("version").notNull(),
  grantedAt: timestamp("granted_at").defaultNow().notNull(),
  revokedAt: timestamp("revoked_at"),
});

// Dias em que cada pessoa usou o app (um registro por pessoa por dia). Base da retenção no painel.
export const userActivity = pgTable("user_activity", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: text("day").notNull(), // YYYY-MM-DD no horário de Brasília
});

// Erros capturados no navegador e no servidor (aba Erros do painel).
export const errorLogs = pgTable("error_logs", {
  id: serial("id").primaryKey(),
  fingerprint: text("fingerprint").notNull(), // agrupa erros iguais
  source: text("source").notNull(), // navegador | servidor
  message: text("message").notNull(),
  stack: text("stack").notNull().default(""),
  url: text("url").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  userId: integer("user_id"),
  count: integer("count").notNull().default(1),
  firstSeen: timestamp("first_seen").defaultNow().notNull(),
  lastSeen: timestamp("last_seen").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
  notifiedAt: timestamp("notified_at"),
});

// Baú das missões: um por pessoa por dia, aberto quando as 3 missões do dia são cumpridas.
export const missionDays = pgTable("mission_days", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: text("day").notNull(),
  reward: text("reward").notNull(), // xp | descanso
  xp: integer("xp").notNull().default(0),
  openedAt: timestamp("opened_at").defaultNow().notNull(),
});

// Ligas semanais: pontos da semana de cada pessoa no seu grupo (até 20 pessoas da mesma liga).
export const leagueWeeks = pgTable("league_weeks", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  week: text("week").notNull(), // segunda-feira da semana (YYYY-MM-DD)
  tier: integer("tier").notNull(),
  groupNo: integer("group_no").notNull(),
  xp: integer("xp").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Seguir pessoas no Feed: quem segue (follower) → quem é seguido (followee).
export const follows = pgTable("follows", {
  followerId: integer("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followeeId: integer("followee_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Pesquisa de perfil (gostos e momento de vida): uma por pessoa. Respostas em JSON com códigos fixos
// (ver src/lib/survey.ts), prontas para análise e, no futuro, recomendação de conteúdos.
export const profileSurveys = pgTable("profile_surveys", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  answers: text("answers").notNull().default("{}"),
  version: integer("version").notNull().default(1),
  completedAt: timestamp("completed_at"),
  dismissedAt: timestamp("dismissed_at"),
  dismissCount: integer("dismiss_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Temporada mensal (competição com divisões): pontos do mês de cada pessoa no seu grupo.
export const seasonMonths = pgTable("season_months", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  month: text("month").notNull(), // YYYY-MM
  tier: integer("tier").notNull(), // divisão (0 = Bronze ... 7 = Lenda), ver src/lib/season.ts
  groupNo: integer("group_no").notNull(),
  xp: integer("xp").notNull().default(0),
  /** como a pessoa chegou nesta divisão no começo do mês: up | down | stay | new */
  cameFrom: text("came_from").notNull().default("new"),
  /** posição final no mês anterior (para a comemoração) */
  prevRank: integer("prev_rank"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Desafios em dupla ou trio (ver src/lib/challenges.ts).
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  creatorId: integer("creator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // treino | habito | foco | tarefa | diario | pontos
  target: integer("target").notNull(),
  days: integer("days").notNull(),
  startDay: text("start_day").notNull(), // YYYY-MM-DD
  endDay: text("end_day").notNull(),
  title: text("title").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const challengeMembers = pgTable("challenge_members", {
  challengeId: integer("challenge_id").notNull().references(() => challenges.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("invited"), // invited | active | declined | left
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Quantas notificações automáticas cada pessoa recebeu no dia (teto de 4; ver canSendAuto em nudges.ts).
export const pushLog = pgTable("push_log", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  day: text("day").notNull(), // YYYY-MM-DD no fuso da pessoa
  count: integer("count").notNull().default(0),
  kinds: text("kinds").notNull().default(""), // tipos enviados no dia, separados por vírgula
});

// Preenchimento automático: itens ligados entre si (compromisso, card, provisão e lembretes).
// Itens com o mesmo "grp" andam juntos: concluir, mudar a data ou apagar um mexe nos outros.
export const itemLinks = pgTable("item_links", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  grp: text("grp").notNull(),
  kind: text("kind").notNull(), // task | tx | card | reminder
  itemId: integer("item_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Conquistas compartilhadas (Stories, WhatsApp): o link /c/<slug> mostra a conquista e leva ao cadastro
// com o código de indicação de quem compartilhou. "image" é a prévia em JPEG (base64) para o WhatsApp.
export const shareCards = pgTable("share_cards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  kind: text("kind").notNull(),
  emoji: text("emoji").notNull().default(""),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  image: text("image"),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Baú semanal: missões cumpridas em 5 dias da semana. Um por pessoa e semana (segunda-feira).
export const weekChests = pgTable("week_chests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  week: text("week").notNull(),
  day: text("day").notNull(),
  xp: integer("xp").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Stories dentro do app (somem em 24 h). "live" = acontecendo agora (treinando, em foco).
export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  emoji: text("emoji").notNull().default(""),
  tag: text("tag").notNull().default(""),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  big: text("big"),
  bigLabel: text("big_label"),
  color: text("color").notNull().default("#34d399"),
  live: boolean("live").notNull().default(false),
  auto: boolean("auto").notNull().default(false),
  imageUrl: text("image_url"), // story com foto (enviada em /api/media)
  hidden: boolean("hidden").notNull().default(false), // escondido pela moderação (3 denúncias ou admin)
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Quem viu cada story (e quem aplaudiu).
export const storyViews = pgTable("story_views", {
  storyId: integer("story_id").notNull().references(() => stories.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  clapped: boolean("clapped").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Lista de espera: quem chegou depois que as vagas da fase de lançamento acabaram.
export const waitlist = pgTable("waitlist", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default(""),
  email: text("email").notNull().unique(),
  source: text("source"),
  notifiedAt: timestamp("notified_at"), // marcado pelo admin quando avisou a pessoa
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Horas (UTC, "AAAA-MM-DDTHH") em que o banco foi usado — base da estimativa de créditos do painel.
export const dbHours = pgTable("db_hours", {
  hour: text("hour").primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Seu Ritmo (v217): estado do aplicativo de cada pessoa, um registro por conta.
// "version" sobe a cada gravação: o servidor só grava se a versão que o aparelho leu ainda é a atual
// (troca atômica numa operação só), para duas abas/aparelhos nunca se sobrescreverem em silêncio.
export const appStates = pgTable("app_states", {
  userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
