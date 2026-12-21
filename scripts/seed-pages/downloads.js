/**
 * Downloads, as sections. Seeded from src/pages/Downloads.jsx (S1.3).
 * Wording copied from the source file. The file list is the shared downloads
 * code block (the downloads slot), supplied by the route from src/data/downloads.
 */
export const slug = 'downloads'
export const title = 'Downloads'
export const seo = {
  seoTitle: 'Downloads',
  seoDescription: 'Download product catalogues and brochures from The Royal Wood Shop — Royal Woodworking and the Alexandria East Quick Ship range.',
}
export const sections = [
  {
    type: 'hero',
    breadcrumb: [{ label: 'Resources', href: '/resources' }, { label: 'Downloads' }],
    heading: 'Downloads',
    text: 'Product catalogues and brochures from the ranges we carry, free to download.',
  },
  {
    type: 'text',
    layout: 'downloads-list',
  },
  {
    type: 'cta',
    tone: 'parchment',
    heading: 'Looking for something that isn’t here?',
    text: 'Call us at [905-727-1387](tel:9057271387) or come into the showroom — we can usually put a catalogue in your hands.',
    spacedLinks: true,
    buttons: [{ label: 'Contact us', href: '/contact' }],
  },
]
