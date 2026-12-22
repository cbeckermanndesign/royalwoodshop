/**
 * Landing page: one purpose, one short message, one action.
 * Shape taken from the Home page's text sections and the Contact page.
 */
export default {
  name: 'landingPage',
  label: 'Landing page',
  description:
    'Use for a page with one purpose, such as a campaign, an event or a single offer. ' +
    'Start with a hero that states the offer or purpose. Add one short plain text section of no more than two paragraphs ' +
    'that gives the reason to act. End with one centred call to action with a single button. Do not add lists or extra sections; ' +
    'a landing page is short on purpose.',
  sections: [
    { type: 'hero', size: 'standard', required: true, purpose: 'States the offer or purpose in the heading.' },
    { type: 'text', layout: 'plain', required: true, purpose: 'One or two short paragraphs giving the reason to act.' },
    { type: 'cta', tone: 'blue', layout: 'centred', required: true, purpose: 'The one action, with a single button.' },
  ],
  sample: [
    { type: 'hero', size: 'standard', heading: 'Sample offer', text: 'One sentence that states the offer.' },
    { type: 'text', layout: 'plain', paragraphs: ['A short paragraph that gives the reason to act now.'] },
    { type: 'cta', tone: 'blue', layout: 'centred', heading: 'Get in touch today', buttons: [{ label: 'Contact us', href: '/contact' }] },
  ],
}
