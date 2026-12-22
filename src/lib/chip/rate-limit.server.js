/**
 * Chip's message limit: each admin may send CHIP_MESSAGES_PER_HOUR messages in
 * any rolling hour. Counts only what the admin typed (text messages), not the
 * tool results that are stored alongside them.
 */
import { sql } from 'drizzle-orm'
import { getDb } from '../db.server.js'

export const CHIP_MESSAGES_PER_HOUR = 30

export async function chipMessagesLastHour(userId) {
  const db = await getDb()
  const { rows } = await db.execute(sql`
    select count(*)::int as n
    from chip_messages m
    join chip_conversations c on c.id = m.conversation_id
    where c.user_id = ${userId}
      and m.role = 'user'
      and jsonb_typeof(m.content) = 'array'
      and m.content->0->>'type' = 'text'
      and m.created_at > now() - interval '1 hour'`)
  return rows[0]?.n ?? 0
}

/** Null if the admin may send another message, otherwise the refusal to show. */
export async function chipRateProblem(userId) {
  const sent = await chipMessagesLastHour(userId)
  if (sent < CHIP_MESSAGES_PER_HOUR) return null
  return `You have reached the limit of ${CHIP_MESSAGES_PER_HOUR} messages to Chip in an hour. Try again later.`
}
