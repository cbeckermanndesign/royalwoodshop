/**
 * Information page: explains a subject in plain text, in cards or tips, with a closing panel.
 * Shape taken from Environmental Commitment, The Royal Edge and Installation Tips.
 */
export default {
  name: 'infoPage',
  label: 'Information page',
  description:
    'Use to explain a subject to the reader: a commitment, a policy, how a product category works, or advice. ' +
    'Start with a standard or large hero that names the subject. Then add the body as one or more text sections: ' +
    'plain paragraphs for an introduction, cards for separate points, or tips for practical advice. ' +
    'End with a panel call to action. Do not add photo tiles or tables here; those belong to product or resource pages.',
  sections: [
    { type: 'hero', size: 'standard', required: true, purpose: 'Names the subject in the heading, with a short line under it.' },
    { type: 'text', layout: 'plain', required: false, heading: 'Introduction', purpose: 'Opening paragraphs that set the scene.' },
    { type: 'text', layout: 'card', required: true, purpose: 'One or more separate points, each a card with a heading and one or two paragraphs.' },
    { type: 'text', layout: 'tip', required: false, purpose: 'Practical advice, one tip per section, each with an anchor so it can be linked to.' },
    { type: 'cta', tone: 'blue', layout: 'panel', required: true, purpose: 'Closing panel that points to the next step, such as contacting us.' },
  ],
  sample: [
    { type: 'hero', size: 'standard', heading: 'Sample information page', text: 'One sentence that says what this page explains.' },
    { type: 'text', layout: 'plain', heading: 'Introduction', paragraphs: ['A short opening paragraph that sets out what the reader will learn.'] },
    { type: 'text', layout: 'card', heading: 'First point', paragraphs: ['A paragraph that explains the first point in plain words.'] },
    { type: 'text', layout: 'card', heading: 'Second point', paragraphs: ['A paragraph that explains the second point in plain words.'] },
    {
      type: 'cta', tone: 'blue', layout: 'panel', eyebrow: 'Next step',
      heading: 'Have a question about this?',
      buttons: [{ label: 'Contact us', href: '/contact' }],
    },
  ],
}
