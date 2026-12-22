import { requireAdmin } from '../../lib/auth.server'
import { getDb } from '../../lib/db.server'
import { chipOutlines } from '../../db/schema'
import { and, eq } from 'drizzle-orm'

/**
 * POST /admin/chip/outline: staff press Approve on an outline Chip proposed.
 * Only this route approves an outline; Chip has no tool that does.
 */
export async function action({ request }) {
  const user = await requireAdmin(request)
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const body = await request.json().catch(() => null)
  const outlineId = Number(body?.outlineId)
  if (!Number.isInteger(outlineId) || outlineId < 1) return Response.json({ error: 'Choose an outline to approve.' }, { status: 400 })

  const db = await getDb()
  const [row] = await db.update(chipOutlines)
    .set({ status: 'approved', approvedAt: new Date() })
    .where(and(eq(chipOutlines.id, outlineId), eq(chipOutlines.userId, user.id), eq(chipOutlines.status, 'proposed')))
    .returning({ id: chipOutlines.id })
  if (!row) return Response.json({ error: 'That outline cannot be approved (it may already be approved or used).' }, { status: 409 })
  return Response.json({ ok: true, outlineId: row.id })
}
