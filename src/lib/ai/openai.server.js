/**
 * OpenAI for Chip, used only to generate images. Claude requests an image as a
 * tool call and this module does the generation. There are no chat calls here.
 *
 *   const bytes = await generateImage({ prompt, size: '1536x1024' })
 *   // bytes: a Buffer with the image file contents, nothing else
 *
 * Runs checkBudget() before the call and recordUsage() after it, including when
 * the call fails after it was sent.
 */

import OpenAI from 'openai'
import { models, imageCostCents, IMAGE_SIZES_ALLOWED, IMAGE_QUALITY } from './config.server.js'
import { checkBudget, recordUsage } from './usage.server.js'

let client = null
function getClient() {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set')
  client ??= new OpenAI({ apiKey })
  return client
}

export async function generateImage({
  prompt,
  size = '1536x1024',
  surface = 'admin',
  userId = null,
  conversationId = null,
}) {
  if (!prompt?.trim()) throw new Error('prompt is required')
  if (!IMAGE_SIZES_ALLOWED.includes(size)) throw new Error(`size must be one of ${IMAGE_SIZES_ALLOWED.join(', ')}`)

  const model = models().image
  const costCents = imageCostCents(model, size, IMAGE_QUALITY)
  await checkBudget({ surface, estimateCents: costCents })

  // Client first: a missing key fails here, before anything is sent or billed.
  const sdk = getClient()
  let sent = false
  try {
    sent = true
    const res = await sdk.images.generate({
      model,
      prompt,
      size,
      quality: IMAGE_QUALITY,
      n: 1,
    })
    const b64 = res.data?.[0]?.b64_json
    if (!b64) throw new Error('OpenAI returned no image data')
    return Buffer.from(b64, 'base64')
  } finally {
    if (sent) {
      await recordUsage({
        provider: 'openai', model, surface,
        images: 1,
        costCents,
        userId, conversationId,
      })
    }
  }
}
