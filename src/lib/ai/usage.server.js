/**
 * Monthly spending limit and usage log for Chip AI.
 *
 * checkBudget() runs before every paid call. It sums this calendar month's
 * cost (America/Toronto) across both providers. A call is refused when the
 * month's spend plus the call's worst-case estimate would exceed the limit,
 * so a limit of 1 cent refuses the next call rather than letting it overspend.
 *
 * recordUsage() runs after every call, including failed calls that were
 * billed. It never throws to the caller for a logging failure; a failed log is
 * reported on the server console.
 */

import { sql, eq, gte, sum } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { aiUsage, aiSettings } from '../../db/schema.js'

export class BudgetExceeded extends Error {
  constructor() {
    super("Chip has reached this month's AI limit")
    this.name = 'BudgetExceeded'
  }
}

const TORONTO = 'America/Toronto'

/** Settings row, created with defaults if it is missing. */
export async function getSettings() {
  const db = await getDb()
  await db.insert(aiSettings).values({ id: 1 }).onConflictDoNothing()
  const [row] = await db.select().from(aiSettings).where(eq(aiSettings.id, 1))
  return row
}

/** Start of the current calendar month in Toronto, as a timestamptz. */
const monthStart = sql`(date_trunc('month', now() AT TIME ZONE ${TORONTO}) AT TIME ZONE ${TORONTO})`

/** Cost in cents so far this calendar month, across both providers. */
export async function monthSpendCents() {
  const db = await getDb()
  const [row] = await db
    .select({ total: sum(aiUsage.costCents) })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, monthStart))
  return Number(row?.total ?? 0)
}

/**
 * Throws BudgetExceeded if the month's spend plus `estimateCents` (the worst
 * case for the call about to run) would go over the monthly limit.
 * Chip for admin is always on, so there is no on/off check.
 */
export async function checkBudget({ surface = 'admin', estimateCents = 0 } = {}) {
  const settings = await getSettings()
  const spent = await monthSpendCents()
  if (spent + estimateCents > settings.monthlyLimitCents) throw new BudgetExceeded()
  return { spentCents: spent, limitCents: settings.monthlyLimitCents }
}

/**
 * Writes one usage row. Costs are in US cents.
 * `surface` is 'admin' or 'customer'.
 */
export async function recordUsage({
  provider, model, surface,
  inputTokens = 0, outputTokens = 0, images = 0, costCents = 0,
  userId = null, conversationId = null,
}) {
  try {
    const db = await getDb()
    await db.insert(aiUsage).values({
      provider, model, surface,
      inputTokens, outputTokens, images,
      costCents: String(Number(costCents).toFixed(4)),
      userId, conversationId,
    })
  } catch (e) {
    // Never hide a provider result behind a logging failure, but say so.
    console.error('[ai] could not record usage:', e.message)
  }
}

/** This month's cost in cents, split by provider and surface. */
export async function monthBreakdown() {
  const db = await getDb()
  const rows = await db
    .select({ provider: aiUsage.provider, surface: aiUsage.surface, total: sum(aiUsage.costCents) })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, monthStart))
    .groupBy(aiUsage.provider, aiUsage.surface)
  return rows.map((r) => ({ provider: r.provider, surface: r.surface, cents: Number(r.total ?? 0) }))
}

/** Sets the monthly limit (whole cents, zero or more). Returns the previous value. */
export async function setMonthlyLimitCents(cents, userEmail) {
  const db = await getDb()
  const before = await getSettings()
  await db.update(aiSettings)
    .set({ monthlyLimitCents: cents, updatedBy: userEmail, updatedAt: sql`now()` })
    .where(eq(aiSettings.id, 1))
  return before.monthlyLimitCents
}

