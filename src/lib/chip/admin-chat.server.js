/**
 * Runs one turn of admin Chip: stores the user's message, calls the model with
 * the admin tools, runs any tool calls, and repeats until Chip answers without
 * a tool call (at most MAX_STEPS model calls per turn).
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { asc, eq } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { chipConversations, chipMessages, pages } from '../../db/schema.js'
import { chat } from '../ai/claude.server.js'
import { ADMIN_TOOLS, runAdminTool } from './admin-tools.server.js'

export const MAX_STEPS = 15

/** The admin prompt, then the rules for new pages and the refusal rules (which always apply). */
export async function loadAdminPrompt() {
  const dir = join(process.cwd(), 'src/lib/chip/prompts')
  const [prompt, newPages, refusals] = await Promise.all([
    readFile(join(dir, 'admin.md'), 'utf8'),
    readFile(join(dir, 'new-pages.md'), 'utf8'),
    readFile(join(dir, 'refusals.md'), 'utf8'),
  ])
  return `${prompt.trim()}\n\n${newPages.trim()}\n\n${refusals.trim()}\n`
}

/** Opens the user's conversation, or starts a new one. Returns null if the id is not theirs. */
export async function openConversation({ userId, conversationId, pageId = null }) {
  const db = await getDb()
  if (conversationId) {
    const [row] = await db.select().from(chipConversations).where(eq(chipConversations.id, Number(conversationId)))
    return row && row.userId === userId ? row : null
  }
  const [row] = await db.insert(chipConversations)
    .values({ surface: 'admin', userId, pageId })
    .returning()
  return row
}

async function loadHistory(conversationId) {
  const db = await getDb()
  const rows = await db.select().from(chipMessages)
    .where(eq(chipMessages.conversationId, conversationId))
    .orderBy(asc(chipMessages.id))
  // Thinking blocks are signed for the exact system prompt they were made under.
  // Once the prompt changes, the API refuses them, so they are not sent back.
  const replayable = (c) => (Array.isArray(c) ? c.filter((b) => b.type !== 'thinking' && b.type !== 'redacted_thinking') : c)
  const messages = rows
    .map((r) => ({ role: r.role, content: replayable(r.content) }))
    .filter((m) => !Array.isArray(m.content) || m.content.length > 0)
  return repairToolResults(messages)
}

/**
 * Every tool call must be followed by its result. A reply that stopped early (for example
 * at the token limit) could leave calls with no result; those get an "interrupted" result,
 * so the conversation can continue.
 */
function repairToolResults(messages) {
  const out = []
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i]
    out.push(m)
    if (m.role !== 'assistant' || !Array.isArray(m.content)) continue
    const ids = m.content.filter((b) => b.type === 'tool_use').map((b) => b.id)
    if (!ids.length) continue
    const next = messages[i + 1]
    const have = new Set(Array.isArray(next?.content) ? next.content.filter((b) => b.type === 'tool_result').map((b) => b.tool_use_id) : [])
    const missing = ids.filter((id) => !have.has(id))
    if (!missing.length) continue
    const results = missing.map((id) => ({
      type: 'tool_result', tool_use_id: id, is_error: true,
      content: JSON.stringify({ ok: false, error: 'This step was interrupted before it finished. Nothing was changed.' }),
    }))
    if (next?.role === 'user' && Array.isArray(next.content)) {
      next.content = [...next.content.filter((b) => b.type === 'tool_result'), ...results]
    } else {
      out.push({ role: 'user', content: results })
    }
  }
  return out
}

async function store(conversationId, role, content) {
  const db = await getDb()
  await db.insert(chipMessages).values({ conversationId, role, content })
}

/**
 * Runs the turn. `emit` receives events: {type:'text', text}, {type:'tool', name},
 * {type:'stopped', reason}. Resolves when Chip has answered or the step limit is reached.
 */
export async function runAdminTurn({ conversation, userId, userText, images = [], emit }) {
  let system = await loadAdminPrompt()
  if (conversation.pageId) {
    const db = await getDb()
    const [page] = await db.select({ slug: pages.slug }).from(pages).where(eq(pages.id, conversation.pageId))
    if (page) system += `\n\nStaff are editing the page at /${page.slug}. Changes go to its open draft, and the staff member can see them in the editor.`
  }
  const messages = await loadHistory(conversation.id)
  // Stored as text only: screenshots are for this turn, and are not kept in the chat history.
  const note = images.length ? `\n\n[${images.length} screenshot${images.length === 1 ? '' : 's'} attached]` : ''
  const userBlocks = [{ type: 'text', text: `${userText}${note}` }]
  // What the model sees this turn: the screenshots, then the message.
  const modelBlocks = [
    ...images.map((img) => ({ type: 'image', source: { type: 'base64', media_type: img.mediaType, data: img.data } })),
    { type: 'text', text: userText },
  ]
  messages.push({ role: 'user', content: modelBlocks })
  await store(conversation.id, 'user', userBlocks)

  const ctx = { conversationId: conversation.id, userId }
  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await chat({
      surface: 'admin',
      system,
      messages,
      tools: ADMIN_TOOLS,
      // Room for the model's thinking and several tool calls in one step; the default
      // (1024) ran out before Chip could reply.
      maxTokens: 4096,
      userId,
      conversationId: conversation.id,
      onText: (text) => emit({ type: 'text', text }),
    })
    const content = JSON.parse(JSON.stringify(res.content))
    await store(conversation.id, 'assistant', content)
    messages.push({ role: 'assistant', content })

    // Run every tool call in the reply, whatever the stop reason, so no call is left without a result.
    const calls = content.filter((b) => b.type === 'tool_use')
    if (!calls.length) return { steps: step + 1 }

    const results = []
    for (const block of calls) {
      emit({ type: 'tool', name: block.name })
      const out = await runAdminTool(block.name, block.input, ctx)
      if (block.name === 'propose_page' && out.ok) {
        emit({ type: 'outline', outlineId: out.outlineId, title: out.title, slug: out.slug, pattern: out.pattern, sections: out.sections })
      }
      if (block.name === 'finish_draft' && out.ok) {
        emit({ type: 'draft', slug: block.input.slug, previewUrl: out.previewUrl, summary: out.summary })
      }
      results.push({
        type: 'tool_result',
        tool_use_id: block.id,
        content: JSON.stringify(out),
        ...(out.ok ? {} : { is_error: true }),
      })
    }
    messages.push({ role: 'user', content: results })
    await store(conversation.id, 'user', results)
  }
  emit({ type: 'stopped', reason: 'step limit' })
  return { steps: MAX_STEPS, stopped: true }
}
