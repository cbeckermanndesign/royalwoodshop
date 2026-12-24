/**
 * Checks for screenshots staff attach to a chat message. Pure: used on the server
 * (the route) and in tests. Images are base64 without the data: prefix.
 */
export const IMAGE_LIMITS = { count: 3, bytesEach: 4 * 1024 * 1024 }
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

/** The decoded size of a base64 string, in bytes. */
export function base64Bytes(data) {
  const pad = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0
  return Math.floor((data.length * 3) / 4) - pad
}

/** Null if the images are acceptable, otherwise the reason they are not. */
export function imagesProblem(images) {
  if (images === undefined || images === null) return null
  if (!Array.isArray(images)) return 'Attachments must be a list.'
  if (images.length > IMAGE_LIMITS.count) return `Attach at most ${IMAGE_LIMITS.count} screenshots to one message.`
  for (const img of images) {
    if (!img || typeof img !== 'object') return 'An attachment could not be read.'
    if (!IMAGE_TYPES.includes(img.mediaType)) return 'Attach a PNG, JPEG, WebP or GIF screenshot.'
    if (typeof img.data !== 'string' || img.data.length === 0 || !/^[A-Za-z0-9+/]+=*$/.test(img.data)) return 'An attachment could not be read.'
    if (base64Bytes(img.data) > IMAGE_LIMITS.bytesEach) return 'Each screenshot must be 4 MB or smaller.'
  }
  return null
}
