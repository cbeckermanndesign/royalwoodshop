/**
 * Environmental Commitment page, as sections. Seeded from src/pages/EnvironmentalCommitment.jsx (S1.3).
 * Wording copied from the source file. The three statistics are shown as a table.
 */
export const slug = 'environmental-commitment'
export const title = 'Environmental Commitment'
export const seo = {
  seoTitle: 'Environmental Commitment',
  seoDescription: 'FSC-certified and CARB-compliant products, paired with responsible recycling and material reuse practices.',
}
export const sections = [
  {
    type: 'hero',
    size: 'large',
    heading: 'Doing Our Part to Protect the Environment',
    text: 'Quality, Service & Selection since 1982 — specializing in trim, mouldings, and interior doors for Toronto, the GTA, and York Region, with a lasting commitment to responsible sourcing.',
  },
  {
    type: 'text',
    heading: "California Phase 2 Compliant",
    layout: 'card',
    paragraphs: ["Our MDF mouldings and dimensional boards comply with California Phase 2 standards under Federal Safety Regulations. These products contain no formaldehyde — a carcinogen that is harmful to breathe when cutting and installing product."],
  },
  {
    type: 'text',
    heading: "FSC Certification",
    layout: 'card',
    paragraphs: ["The Forest Stewardship Council (FSC) validates that lumber originates from responsibly managed forests meeting strict environmental and social criteria. Most products we carry that are not already certified can be certified by request, and we intend to achieve full FSC certification across all product lines."],
  },
  {
    type: 'text',
    heading: "Sustainable Forest Management",
    layout: 'card',
    paragraphs: ["Wood is a renewable resource. We support sustainable forestry practices that balance the demand for quality building materials with responsible, long-term stewardship of Canada’s forests."],
  },
  {
    type: 'text',
    band: 'parchment',
    heading: 'Canada’s Forests, By the Numbers',
    paragraphs: ['Growing trees produce more oxygen than mature ones, and harvest-and-regeneration cycles help lock in CO2 — sustainable forestry keeps this cycle working in everyone’s favour.'],
  },
  {
    type: 'spec_table',
    band: 'parchment',
    layout: 'stat-cards',
    columns: ['Figure', 'What it means'],
    rows: [["50+ Years", "Net forest growth has surpassed forest removals"], ["<0.5%", "Of Canada’s managed forests are harvested annually"], ["91%", "Of Canada’s original forest cover still remains — more than any other country"]],
  },
  {
    type: 'cta',
    heading: 'Questions about our sourcing or certifications?',
    buttons: [{ label: 'Contact Us', href: '/contact' }],
  },
]
