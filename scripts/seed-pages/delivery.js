/**
 * Delivery, as sections. Seeded from src/pages/services/Delivery.jsx (S1.3).
 * Wording copied from the source file. The icons are drawn by the renderer
 * (icon names: tag, shield, clipboard, truck). Other-services is a shared code block.
 */
export const slug = 'delivery'
export const title = 'Delivery Service'
export const seo = {
  seoTitle: 'Delivery Service',
  seoDescription: 'Flexible, reliable delivery of trim, mouldings and interior doors throughout York Region, the GTA and north.',
}
export const sections = [
  {
    type: 'hero',
    size: 'areas',
    breadcrumb: [{ label: 'Services' }, { label: 'Delivery Service' }],
    heading: 'We deliver as far north as Haliburton.',
    text: 'No matter which products or supplies you require for your project, we have your delivery logistics covered and guarantee your order will arrive safely and on time.',
    button: { label: 'Schedule a delivery', href: 'tel:9057271387' },
    areasLabel: 'Where we deliver',
    areas: ['York Region', 'Greater Toronto Area', 'Collingwood', 'Barrie', 'Muskoka', 'Haliburton'],
    extra: 'and more — just ask',
    note: 'Outside these areas? Call and we’ll tell you honestly whether we can reach you.',
  },
  {
    type: 'text',
    layout: 'promises',
    items: [
      { icon: 'tag', title: 'Cost-effective and convenient', body: 'One delivery charge, scheduled around your build.' },
      { icon: 'shield', title: 'Safe transportation', body: 'Loaded and secured so long trim arrives straight.' },
      { icon: 'clipboard', title: 'Quality assurance', body: 'Checked against your order before it leaves the yard.' },
      { icon: 'truck', title: 'Dedicated product driver', body: 'Someone who knows the material, not a courier.' },
    ],
  },
  {
    type: 'text',
    layout: 'quote',
    heading: 'Time is money. Let us take care of delivery while you focus on your craft.',
    text: 'To learn more, give us a call at [905-727-1387](tel:9057271387).',
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Need it on site by a date? Tell us the date.',
    text: 'Call [905-727-1387](tel:9057271387), or send us the details and we’ll come back to you.',
    buttons: [{ label: 'Contact us', href: '/contact' }],
    slotAfter: 'other-services',
  },
]
