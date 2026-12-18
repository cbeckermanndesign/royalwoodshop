/**
 * Smoke test for Chip AI: one short Claude message, one small image, then the
 * usage rows they wrote.
 *
 *   npm run ai:smoke
 *
 * Needs ANTHROPIC_API_KEY and OPENAI_API_KEY in .env. Costs a fraction of a
 * cent for the Claude call and about 6 cents for the image. Stop the dev server
 * first: the embedded database allows one process at a time.
 */
import 'dotenv/config'
import { chat } from '../src/lib/ai/claude.server.js'
import { generateImage } from '../src/lib/ai/openai.server.js'
import { getDb } from '../src/lib/db.server.js'
import { aiUsage } from '../src/db/schema.js'
import { desc } from 'drizzle-orm'

async function step(label, fn) {
  try {
    const out = await fn()
    console.log(`ok   ${label}`)
    return out
  } catch (e) {
    console.log(`FAIL ${label}: ${e.name}: ${e.message}`)
    return null
  }
}

const claude = await step('Claude chat', () => chat({
  surface: 'admin',
  system: 'You are a test. Reply with one short sentence.',
  messages: [{ role: 'user', content: 'Say hello from the Royal Wood Shop smoke test.' }],
  maxTokens: 60,
}))
if (claude) console.log(`     reply: ${claude.text.trim()}`)

const image = await step('OpenAI image', () => generateImage({
  prompt: 'A simple flat icon of a wooden door on a plain light background.',
  size: '1536x1024',
}))
if (image) console.log(`     image bytes: ${image.length}`)

const db = await getDb()
const rows = await db.select().from(aiUsage).orderBy(desc(aiUsage.id)).limit(5)
console.log('\nlatest ai_usage rows:')
for (const r of rows.reverse()) {
  console.log(`  #${r.id} ${r.provider} ${r.model} ${r.surface} in=${r.inputTokens} out=${r.outputTokens} images=${r.images} cost=${r.costCents}c`)
}
process.exit(0)
