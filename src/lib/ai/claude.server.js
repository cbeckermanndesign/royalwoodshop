/**
 * Claude for Chip: chat, reasoning and tool use. Streams text as it arrives.
 *
 *   const result = await chat({
 *     surface: 'admin', system, messages, tools,
 *     onText: (delta) => ...,   // optional, called for each text fragment
 *   })
 *   // result: { text, content, stopReason, inputTokens, outputTokens, costCents }
 *
 * Every call runs checkBudget() first and recordUsage() afterwards. A call
 * that fails after the request was sent is still recorded, with the tokens the
 * SDK reports (zero if none arrived).
 */

import Anthropic from '@anthropic-ai/sdk'
import { models, claudeCostCents } from './config.server.js'
import { checkBudget, recordUsage } from './usage.server.js'

const DEFAULT_MAX_TOKENS = 1024

let client = null
function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim()
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set')
  client ??= new Anthropic({ apiKey })
  return client
}

/** Worst-case input tokens: characters / 3 overstates tokens, which is the safe direction. */
function estimateInputTokens({ system, messages, tools }) {
  const chars = (system?.length ?? 0) + JSON.stringify(messages ?? []).length + JSON.stringify(tools ?? []).length
  return Math.ceil(chars / 3)
}

export async function chat({
  surface = 'admin',
  system,
  messages,
  tools,
  model,
  maxTokens = DEFAULT_MAX_TOKENS,
  onText,
  userId = null,
  conversationId = null,
}) {
  const modelName = model ?? (surface === 'customer' ? models().customerChat : models().adminChat)

  // Client first: a missing key fails here, before anything is sent or billed.
  const sdk = getClient()
  const estimateCents = claudeCostCents(modelName, estimateInputTokens({ system, messages, tools }), maxTokens)
  await checkBudget({ surface, estimateCents })

  let message = null
  let sent = false
  try {
    sent = true
    const stream = sdk.messages.stream({
      model: modelName,
      max_tokens: maxTokens,
      ...(system ? { system } : {}),
      messages,
      ...(tools?.length ? { tools } : {}),
    })
    if (onText) stream.on('text', (delta) => onText(delta))
    message = await stream.finalMessage()
    return {
      text: message.content.filter((b) => b.type === 'text').map((b) => b.text).join(''),
      content: message.content,
      stopReason: message.stop_reason,
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
      costCents: claudeCostCents(modelName, message.usage.input_tokens, message.usage.output_tokens),
    }
  } finally {
    if (sent) {
      const inputTokens = message?.usage?.input_tokens ?? 0
      const outputTokens = message?.usage?.output_tokens ?? 0
      await recordUsage({
      provider: 'anthropic', model: modelName, surface,
      inputTokens, outputTokens,
        costCents: message ? claudeCostCents(modelName, inputTokens, outputTokens) : 0,
        userId, conversationId,
      })
    }
  }
}
