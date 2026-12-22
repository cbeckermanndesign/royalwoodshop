/**
 * Reference page: questions and answers, or terms and definitions.
 * Shape taken from the FAQ and Glossary pages.
 */
export default {
  name: 'referencePage',
  label: 'Reference page',
  description:
    'Use for a page that answers many short questions, or defines many terms. ' +
    'For questions, start with a standard hero, then one faq section with each question and its answer. ' +
    'For terms, start with the same hero, then a letter index, then one definitions section per letter. ' +
    'End with a centred call to action for anything the page does not answer. Do not use this shape for long articles.',
  sections: [
    { type: 'hero', size: 'standard', required: true, purpose: 'Names the subject, for example "Frequently asked questions".' },
    { type: 'faq', required: false, purpose: 'Questions to answer, each with one answer. Use this for questions. Alternative to the terms layout.' },
    { type: 'text', layout: 'letter-index', required: false, purpose: 'Letters that the terms are grouped under. Use this for terms, before the definitions.' },
    { type: 'text', layout: 'definitions', required: false, purpose: 'Terms for one letter, each with a definition. Repeat per letter. Use this for terms.' },
    { type: 'cta', tone: 'blue', layout: 'centred', required: true, purpose: 'What to do if the page does not answer the reader’s question.' },
  ],
  sample: [
    { type: 'hero', size: 'standard', heading: 'Sample questions', text: 'The questions people ask most, with short answers.' },
    {
      type: 'faq',
      items: [
        { question: 'A sample question?', answer: 'A short answer to the sample question.' },
        { question: 'Another sample question?', answer: 'A short answer to the second sample question.' },
      ],
    },
    {
      type: 'cta', tone: 'blue', layout: 'centred', heading: 'Did we miss your question?',
      buttons: [{ label: 'Contact us', href: '/contact' }],
    },
  ],
}
