/**
 * Service page: a service we offer, with reasons to use it and a call to action.
 * Shape taken from Consultation, Delivery, Saw Blade Sharpening and Material Estimate.
 */
export default {
  name: 'servicePage',
  label: 'Service page',
  description:
    'Use for a service we offer (for example delivery, consultation or blade sharpening). ' +
    'Start with a hero that says what the service is and who it is for. Then say why someone should use it ' +
    'in one "reasons" or "promises" text section, and optionally explain how it works as numbered steps. ' +
    'End with a centred call to action that tells the reader how to get in touch. ' +
    'The Get a Quote form and the other-services list are added by the site, not written by Chip.',
  sections: [
    { type: 'hero', size: 'split', required: true, purpose: 'Says what the service is, in one sentence, with a photo and one button to contact us.' },
    { type: 'text', layout: 'reasons', required: true, purpose: 'Two to four reasons to use the service, each a title and one short paragraph.' },
    { type: 'text', layout: 'promises', required: false, purpose: 'Up to four icon-and-title promises (tag, shield, clipboard, truck), if the service is about delivery or care.' },
    { type: 'text', layout: 'steps', required: false, purpose: 'How it works, as numbered steps. Use when the reader needs to do something in order.' },
    { type: 'cta', tone: 'blue', layout: 'centred', required: true, purpose: 'Closing call to action with one or two buttons to the contact page.' },
  ],
  sample: [
    {
      type: 'hero', size: 'split', imageKey: 'assets/images/staff-photo-delivery-truck.jpg',
      alt: 'Sample photo for a service page',
      eyebrow: 'Sample service',
      heading: 'Sample service heading',
      text: 'One sentence that says what the service is and who it is for.',
      button: { label: 'Contact us', href: '/contact' },
    },
    {
      type: 'text', layout: 'reasons', heading: 'Why use this service',
      items: [
        { title: 'First reason', body: 'One short paragraph explaining the first reason.' },
        { title: 'Second reason', body: 'One short paragraph explaining the second reason.' },
      ],
    },
    {
      type: 'cta', tone: 'blue', layout: 'centred',
      heading: 'Ready to talk about your project?',
      text: 'Call [905-727-1387](tel:9057271387), or send us the details.',
      buttons: [{ label: 'Contact us', href: '/contact' }],
    },
  ],
}
