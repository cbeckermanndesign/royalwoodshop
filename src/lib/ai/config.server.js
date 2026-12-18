/**
 * Chip AI configuration: model names and prices.
 *
 * Model names come from environment variables so they can change without a
 * code change. Prices are USD per million tokens (Claude) or per image
 * (OpenAI). They are used only to estimate cost for the monthly limit, so
 * they must be kept in step with the provider's pricing pages:
 *   Claude: https://platform.claude.com/docs/en/about-claude/pricing
 *   OpenAI: https://developers.openai.com/api/docs/models/gpt-image-2
 *
 * Keys are never read here. ANTHROPIC_API_KEY and OPENAI_API_KEY are read
 * only by claude.server.js and openai.server.js.
 */

const env = (name, fallback) => process.env[name]?.trim() || fallback

export function models() {
  return {
    adminChat: env('CHIP_ADMIN_MODEL', 'claude-sonnet-5-5'),
    customerChat: env('CHIP_CUSTOMER_MODEL', 'claude-haiku-5-5'),
    image: env('OPENAI_IMAGE_MODEL', 'gpt-image-2'),
  }
}

/** USD per million tokens. `longPrompt` applies to prompts over `longPromptTokens`. */
export const CLAUDE_PRICES = {
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-haiku-5-5': {
    input: 0.10, output: 0.50,
    longPromptTokens: 100_000, longInput: 0.50, longOutput: 2.50,
  },
}

/** USD per image, keyed by `model|size|quality`. Only combinations listed here
 *  can be generated, so every image has a known price. */
export const IMAGE_PRICES = {
  // gpt-image-2 at 1536x1024, medium quality. From third-party listings that
  // cite OpenAI's cost table; not yet checked against OpenAI's pricing page.
  'gpt-image-2|1536x1024|medium': 0.041,
}
export const IMAGE_SIZES_ALLOWED = ['1536x1024']
export const IMAGE_QUALITY = 'medium'

/** Cost in US cents of one Claude call. Unknown models throw, so a missing price
 *  can never silently count as free. */
export function claudeCostCents(model, inputTokens, outputTokens) {
  const p = CLAUDE_PRICES[model]
  if (!p) throw new Error(`No price configured for Claude model "${model}"`)
  const long = p.longPromptTokens && inputTokens > p.longPromptTokens
  const inRate = long ? p.longInput : p.input
  const outRate = long ? p.longOutput : p.output
  return (inputTokens * inRate + outputTokens * outRate) / 1_000_000 * 100
}

export function imageCostCents(model, size, quality = IMAGE_QUALITY) {
  const price = IMAGE_PRICES[`${model}|${size}|${quality}`]
  if (price == null) throw new Error(`No price configured for image ${model} ${size} ${quality}`)
  return price * 100
}
