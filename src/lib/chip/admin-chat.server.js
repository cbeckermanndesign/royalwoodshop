/**
 * Runs one turn of admin Chip: stores the user's message, calls the model with
 * the admin tools, runs any tool calls, and repeats until Chip answers without
 * a tool call (at most MAX_STEPS model calls per turn).
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { asc, eq } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { chipConversations, chipMessages } from '../../db/schema.js'
import { chat } from '../ai/claude.server.js'
import { ADMIN_TOOLS, runAdminTool } from './admin-tools.server.js'

export const MAX_STEPS = 15

/** The admin prompt, followed by the refusal rules (which always apply). */
export async function loadAdminPrompt() {
  const dir = join(process.cwd(), 'src/lib/chip/prompts')
  const [prompt, refusals] = await Promise.all([
    readFile(join(dir, 'admin.md'), 'utf8'),
    readFile(join(dir, 'refusals.md'), 'utf8'),
  ])
  return `${prompt.trim()}\n\n${refusals.trim()}\n`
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
  return rows.map((r) => ({ role: r.role, content: r.content }))
}

async function store(conversationId, role, content) {
  const db = await getDb()
  await db.insert(chipMessages).values({ conversationId, role, content })
}

/**
 * Runs the turn. `emit` receives events: {type:'text', text}, {type:'tool', name},
 * {type:'stopped', reason}. Resolves when Chip has answered or the step limit is reached.
 */
export async function runAdminTurn({ conversation, userId, userText, emit }) {
  const system = await loadAdminPrompt()
  const messages = await loadHistory(conversation.id)
  const userBlocks = [{ type: 'text', text: userText }]
  messages.push({ role: 'user', content: userBlocks })
  await store(conversation.id, 'user', userBlocks)

  const ctx = { conversationId: conversation.id, userId }
  for (let step = 0; step < MAX_STEPS; step++) {
    const res = await chat({
      surface: 'admin',
      system,
      messages,
      tools: ADMIN_TOOLS,
      userId,
      conversationId: conversation.id,
      onText: (text) => emit({ type: 'text', text }),
    })
    const content = JSON.parse(JSON.stringify(res.content))
    await store(conversation.id, 'assistant', content)
    messages.push({ role: 'assistant', content })

    if (res.stopReason !== 'tool_use') return { steps: step + 1 }

    const results = []
    for (const block of content.filter((b) => b.type === 'tool_use')) {
      emit({ type: 'tool', name: block.name })
      const out = await runAdminTool(block.name, block.input, ctx)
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
