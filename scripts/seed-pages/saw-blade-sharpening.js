/**
 * Saw Blade Sharpening, as sections. Seeded from src/pages/services/Sharpening.jsx (S1.3).
 * Wording copied from the source file. The closing band keeps its address and hours.
 */
export const slug = 'saw-blade-sharpening'
export const title = 'Saw Blade Sharpening'
export const seo = {
  seoTitle: 'Saw Blade Sharpening Service',
  seoDescription: 'Professional saw blade sharpening at The Royal Wood Shop — table saw, chop saw, dado blades, planer knives, router bits and more.',
}
export const sections = [
  {
    type: 'hero',
    size: 'aside',
    breadcrumb: [{ label: 'Services' }, { label: 'Saw Blade Sharpening' }],
    heading: 'Drop it off. Collect it sharp.',
    text: 'We sharpen all brands of knives and blades.',
    card: {
      eyebrow: 'Collection schedule',
      value: 'Twice per week',
      text: 'Our on-site technician drops off and picks up blades at FS Tool.',
    },
  },
  {
    type: 'text',
    layout: 'list-and-aside',
    heading: 'Blades and knives we sharpen',
    items: ["Table saw blades", "Chop saw blades", "Dado blades", "Planer knives", "Router bits", "Hand tools", "Band saw blades", "Moulder knives"],
    note: "Not on the list? Bring it in and we’ll tell you whether it can be sharpened.",
    aside: {
      heading: 'Why buy a quality FS Tool blade?',
      items: ["Application-specific geometry allows for excellent cut quality", "Heavier carbide tip allows for more sharpening, producing significant cost savings", "High-grade steel body reduces run out for greater cutting accuracy", "Superior carbide grade increases run time and extends blade life"],
    },
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Bring your blades to the showroom.',
    text: '18237 Woodbine Ave, East Gwillimbury. Open Monday to Friday 7:00am – 5:30pm, and Saturday 9:00am – 4:00pm. Call [905-727-1387](tel:9057271387) if you want to check we can take it.',
    buttons: [{ label: 'Get a Quote', href: '/get-a-quote' }],
    slotAfter: 'other-services',
  },
]
