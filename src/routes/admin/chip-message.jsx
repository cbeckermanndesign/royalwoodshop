import { requireAdmin } from '../../lib/auth.server'
import { openConversation, runAdminTurn } from '../../lib/chip/admin-chat.server.js'
import { chipRateProblem } from '../../lib/chip/rate-limit.server.js'
import { getPageBySlug } from '../../lib/pages.server.js'
import { imagesProblem } from '../../lib/chip/attachments.js'

const MAX_MESSAGE = 4000

/**
 * POST /admin/chip/message: one user message in, Chip's reply streamed back as
 * newline-delimited JSON events: {type:'text'}, {type:'tool'}, {type:'stopped'},
 * {type:'done', conversationId} or {type:'error'}.
 */
export async function action({ request }) {
  const user = await requireAdmin(request)
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const body = await request.json().catch(() => null)
  const text = String(body?.message ?? '').trim().slice(0, MAX_MESSAGE)
  if (!text) return Response.json({ error: 'Type a message first.' }, { status: 400 })
  // Screenshots are checked before anything else: type, count and size.
  const imageProblem = imagesProblem(body?.images)
  if (imageProblem) return Response.json({ error: imageProblem }, { status: 400 })
  const images = Array.isArray(body?.images) ? body.images : []

  const limited = await chipRateProblem(user.id)
  if (limited) return Response.json({ error: limited }, { status: 429, headers: { 'Retry-After': '3600' } })

  // The page editor sends the page it is open on, so Chip knows which page the staff member means.
  const editing = typeof body?.pageSlug === 'string' ? await getPageBySlug(body.pageSlug) : null
  const conversation = await openConversation({
    userId: user.id,
    conversationId: body?.conversationId,
    pageId: editing?.id ?? null,
  })
  if (!conversation) return Response.json({ error: 'That conversation is not available.' }, { status: 404 })

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
      try {
        await runAdminTurn({ conversation, userId: user.id, userText: text, images, emit })
        emit({ type: 'done', conversationId: conversation.id })
      } catch (err) {
        console.error('[chip] turn failed:', err)
        emit({ type: 'error', message: 'Chip could not finish that. Nothing was published; try again.' })
      } finally {
        controller.close()
      }
    },
  })
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } })
}
