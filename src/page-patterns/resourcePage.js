/**
 * Resource index: a page that lists other pages (guides, glossaries, downloads).
 * Shape taken from the Resources page.
 */
export default {
  name: 'resourcePage',
  label: 'Resource index',
  description:
    'Use for a page that lists other pages a reader can open: a set of guides, a section of the site, or a group of articles. ' +
    'Start with an index hero that says what the list contains. Then add one link-card text section for each item, ' +
    'each with a heading, one short paragraph and a link. Use a centred call to action only if the reader should be ' +
    'sent somewhere after browsing.',
  sections: [
    { type: 'hero', size: 'index', required: true, purpose: 'Says what the resources are, in one sentence.' },
    { type: 'text', layout: 'link-card', required: true, purpose: 'One card per linked page: heading, one paragraph, and the link. Repeat as needed.' },
    { type: 'cta', tone: 'blue', layout: 'centred', required: false, purpose: 'Optional closing call to action, for example to contact us with a question.' },
  ],
  sample: [
    { type: 'hero', size: 'index', heading: 'Sample resources', text: 'What these resources cover, in one sentence.' },
    { type: 'text', layout: 'link-card', heading: 'First guide', paragraphs: ['One sentence describing what the first guide covers.'], link: { label: 'Open', href: '/contact' } },
    { type: 'text', layout: 'link-card', heading: 'Second guide', paragraphs: ['One sentence describing what the second guide covers.'], link: { label: 'Open', href: '/contact' } },
  ],
}
