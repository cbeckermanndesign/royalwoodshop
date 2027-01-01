import Page, { faqs } from '../pages/FAQ'
import { pageMeta } from '../seo'

export const meta = () => pageMeta({
  title: 'FAQ',
  description:
    'Common questions about trim, moulding, doors, and installation answered by the team at The Royal Wood Shop.',
  path: '/faq',
  // The same questions and answers the page shows, marked up for search.
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  },
})

export default function Route() { return <Page /> }
