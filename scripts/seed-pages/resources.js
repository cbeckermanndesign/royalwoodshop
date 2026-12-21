/**
 * Resources index, as sections. Seeded from src/pages/Resources.jsx and the Resources menu (S1.3).
 * Wording copied from the source file. Each card links to its page.
 */
export const slug = 'resources'
export const title = 'Resources'
export const seo = {
  seoTitle: 'Resources',
  seoDescription: 'Installation tips, a glossary of millwork terms, frequently asked questions and articles from the Royal Wood Shop journal.',
}
export const sections = [
  {
    type: 'hero',
    size: 'index',
    heading: 'Resources',
    text: "Installation tips, a glossary of millwork terms, answers to common questions, catalogues to download, and articles from our blog.",
  },
  {
    type: 'text',
    layout: 'link-card',
    heading: "Blog",
    paragraphs: ["Stories, trends, product highlights and practical guidance on trim, mouldings, interior doors and millwork."],
    link: { label: 'Open', href: "/blog" },
  },
  {
    type: 'text',
    layout: 'link-card',
    heading: "Downloads",
    paragraphs: ["Product catalogues and brochures: Royal Woodworking and the Alexandria East Quick Ship range."],
    link: { label: 'Open', href: "/resources/downloads" },
  },
  {
    type: 'text',
    layout: 'link-card',
    heading: "Glossary of Terms",
    paragraphs: ["A plain-language reference for the trim and millwork terms you will come across, from architrave to wainscoting."],
    link: { label: 'Open', href: "/glossary" },
  },
  {
    type: 'text',
    layout: 'link-card',
    heading: "FAQ",
    paragraphs: ["Common questions about trim, moulding, doors and installation, answered by our team."],
    link: { label: 'Open', href: "/faq" },
  },
  {
    type: 'text',
    layout: 'link-card',
    heading: "Installation Tips",
    paragraphs: ["Practical guidance for installing crown moulding and interior trim: nailing, cutting, materials and tools."],
    link: { label: 'Open', href: "/installation-tips" },
  },
]
